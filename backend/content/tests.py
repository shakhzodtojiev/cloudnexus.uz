from datetime import timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone

from .models import Post, Service, SiteSettings, Tag


def make_post(title="Maqola", **kwargs):
    kwargs.setdefault("is_published", True)
    kwargs.setdefault("summary", "Qisqacha")
    kwargs.setdefault("body", "Matn")
    return Post.objects.create(title=title, **kwargs)


class SiteTests(TestCase):
    def test_empty_database(self):
        site = self.client.get("/api/site/").json()
        self.assertEqual(
            site,
            {
                "about_html": "",
                "email": "",
                "phone": "",
                "telegram": "",
                "address": "",
                "has_services": False,
            },
        )
        self.assertEqual(self.client.get("/api/services/").json(), [])
        self.assertEqual(self.client.get("/api/tags/").json(), [])
        self.assertEqual(
            self.client.get("/api/posts/").json(),
            {"count": 0, "page": 1, "pages": 1, "results": []},
        )

    def test_site_settings_singleton(self):
        SiteSettings(phone="1").save()
        SiteSettings(phone="2").save()
        self.assertEqual(SiteSettings.objects.count(), 1)
        self.assertEqual(self.client.get("/api/site/").json()["phone"], "2")

    def test_unpublished_service_hidden(self):
        Service.objects.create(title="Tayyor emas", summary="x", is_published=False)
        self.assertFalse(self.client.get("/api/site/").json()["has_services"])
        self.assertEqual(self.client.get("/api/services/").json(), [])
        self.assertEqual(
            self.client.get("/api/services/tayyor-emas/").status_code, 404
        )

    def test_sitemap_lists_only_public_pages(self):
        make_post("Ochiq")
        make_post("Qoralama", is_published=False)
        make_post("Ertaga", published_at=timezone.now() + timedelta(days=1))
        Service.objects.create(title="Bor", summary="x", is_published=True)
        Service.objects.create(title="Yoq", summary="x")
        sitemap = self.client.get("/api/sitemap/").json()
        self.assertEqual(sitemap["services"], ["bor"])
        self.assertEqual([p["slug"] for p in sitemap["posts"]], ["ochiq"])
        self.assertIn("updated_at", sitemap["posts"][0])

    def test_published_service(self):
        Service.objects.create(
            title="Server sozlash", summary="x", body="**Matn**", is_published=True
        )
        self.assertTrue(self.client.get("/api/site/").json()["has_services"])
        service = self.client.get("/api/services/server-sozlash/").json()
        self.assertIn("<strong>Matn</strong>", service["body_html"])


class PostTests(TestCase):
    def titles(self, **params):
        data = self.client.get("/api/posts/", params).json()
        return [post["title"] for post in data["results"]]

    def test_draft_and_future_posts_hidden(self):
        tag = Tag.objects.create(name="Linux")
        draft = make_post("Qoralama", is_published=False)
        future = make_post("Ertaga", published_at=timezone.now() + timedelta(days=1))
        for post in (draft, future):
            post.tags.add(tag)
            response = self.client.get(f"/api/posts/{post.slug}/")
            self.assertEqual(response.status_code, 404)
        self.assertEqual(self.titles(), [])
        self.assertEqual(self.client.get("/api/tags/").json(), [])

    def test_search_ignores_apostrophe_and_case(self):
        make_post("Oʻzbek tilida bulut")
        make_post("Маълумот қидируви")
        for query in ("o'zbek", "oʻzbek", "O‘ZBEK", "o`zbek", "BULUT o'zbek"):
            self.assertEqual(self.titles(q=query), ["Oʻzbek tilida bulut"], query)
        self.assertEqual(self.titles(q="ҚИДИРУВ"), ["Маълумот қидируви"])
        self.assertEqual(self.titles(q="yoq narsa"), [])

    def test_search_treats_wildcards_literally(self):
        make_post("Oddiy")
        self.assertEqual(self.titles(q="%"), [])

    def test_nul_byte_in_query_does_not_crash(self):
        make_post("Oddiy")
        self.assertEqual(self.titles(q="odd\x00iy"), ["Oddiy"])
        self.assertEqual(self.titles(tag="a\x00b"), [])

    def test_publish_date_is_set_when_draft_goes_live(self):
        post = make_post(is_published=False)
        self.assertIsNone(post.published_at)
        post.is_published = True
        post.save()
        self.assertAlmostEqual(
            post.published_at, timezone.now(), delta=timedelta(seconds=5)
        )
        self.assertEqual(self.titles(), ["Maqola"])

    def test_headings_in_body_start_below_page_title(self):
        # Muallif qaysi darajadan boshlasa ham, maqola bo'limlari <h2> bo'ladi.
        cases = {
            "# A\n\n## B": ("<h2>A</h2>", "<h3>B</h3>"),
            "## A\n\n### B": ("<h2>A</h2>", "<h3>B</h3>"),
            "### B\n\n## A": ("<h3>B</h3>", "<h2>A</h2>"),
            "```\n<h1>x</h1>\n```\n\n## A": ("&lt;h1&gt;x&lt;/h1&gt;", "<h2>A</h2>"),
        }
        for body, expected in cases.items():
            post = make_post(body=body)
            html = self.client.get(f"/api/posts/{post.slug}/").json()["body_html"]
            for part in expected:
                self.assertIn(part, html)

    def test_cyrillic_and_duplicate_titles_get_unique_slugs(self):
        self.assertEqual(make_post("Ўзбек шрифти").slug, "ozbek-shrifti")
        self.assertEqual(make_post("Ўзбек шрифти").slug, "ozbek-shrifti-2")
        self.assertEqual(make_post("???").slug, "maqola")
        self.assertEqual(Tag.objects.create(name="C++").slug, "c")
        self.assertEqual(Tag.objects.create(name="C#").slug, "c-2")
        long = [make_post("a" * 200).slug for _ in range(2)]
        self.assertNotEqual(*long)

    def test_script_in_body_is_removed(self):
        post = make_post(
            body="Salom <script>alert(1)</script> [x](javascript:alert(1))\n\n```\nls\n```"
        )
        html = self.client.get(f"/api/posts/{post.slug}/").json()["body_html"]
        self.assertNotIn("script", html)
        self.assertIn("<code>ls", html)

    def test_long_code_can_be_scrolled_with_keyboard(self):
        post = make_post(body="```\nls\n```")
        html = self.client.get(f"/api/posts/{post.slug}/").json()["body_html"]
        self.assertIn('<pre tabindex="0"><code>ls', html)

    def test_tag_filter(self):
        tag = Tag.objects.create(name="Linux")
        make_post("Birinchi").tags.add(tag)
        make_post("Ikkinchi")
        self.assertEqual(self.titles(tag="linux"), ["Birinchi"])
        self.assertEqual(self.titles(tag="yoq"), [])
        self.assertEqual(
            self.client.get("/api/tags/").json(), [{"name": "Linux", "slug": "linux"}]
        )

    def test_bad_page_number_is_clamped(self):
        for i in range(11):
            make_post(f"Maqola {i}")
        self.assertEqual(len(self.titles()), 10)
        for page, expected in (("2", 2), ("abc", 1), ("999", 2), ("-1", 2)):
            data = self.client.get("/api/posts/", {"page": page}).json()
            self.assertEqual((data["page"], data["pages"]), (expected, 2), page)

    def test_admin_preview_of_draft(self):
        user = get_user_model().objects.create_superuser("admin", password="x")
        self.client.force_login(user)
        post = make_post(body="**qalin**", is_published=False)
        response = self.client.get(f"/admin/content/post/{post.pk}/change/")
        self.assertContains(response, "<strong>qalin</strong>")
        self.assertNotContains(response, f"/blog/{post.slug}")
        for page in ("post", "service", "tag", "sitesettings"):
            response = self.client.get(f"/admin/content/{page}/", follow=True)
            self.assertEqual(response.status_code, 200, page)
