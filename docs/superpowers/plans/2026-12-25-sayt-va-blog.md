# Sayt va blog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cloud Nexus kompaniya sayti va blogi: xizmatlar, maqolalar, ariza formasi va Telegram xabarnomasi.

**Architecture:** Bitta Django loyihasi, uchta app: `pages` (bosh sahifa, xizmatlar, biz haqimizda, sayt sozlamalari), `blog` (maqola, teg, qidiruv), `leads` (ariza, Telegram). Server tomonda chiziladigan shablonlar, bitta CSS fayl, JS'siz.

**Tech Stack:** Python 3.13, Django 6.1, SQLite, markdown + nh3, whitenoise, gunicorn, uv.

**Spec:** docs/superpowers/specs/2026-12-25-sayt-va-blog-design.md

## Global Constraints

- Interfeys matni o'zbek tilida (lotin), `{% translate %}` / `gettext_lazy` ichida.
- Sirlar faqat muhit o'zgaruvchilarida; `.env` va baza commit qilinmaydi.
- To'qilgan mijoz, raqam, sharh yoki aloqa ma'lumoti yo'q. Kiritilmagan ma'lumot ko'rsatilmaydi.
- Ro'yxatdan o'tish, to'lov, izoh, forum yo'q.

## Review Focus

1. Qidiruvda o' / oʻ / o‘ va katta-kichik harf (kirill ham) farq qilmasligi kerak (Task 2).
2. Telegram o'chiq, sekin yoki sozlanmagan bo'lsa ham ariza saqlanadi va mijoz tasdiq ko'radi (Task 3).
3. Kirillcha yoki bir xil sarlavhali maqola saqlanadi va ochiladi: slug bo'sh yoki takror bo'lmaydi (Task 2).
4. Bo'sh baza: har bir sahifa 200 qaytaradi, bo'sh bo'lim ko'rinmaydi (Task 1, 2).
5. Maqoladagi `<script>` bajarilmaydi (Task 2).

---

### Task 1: Loyiha asosi va sahifalar

**Files:** Create `pyproject.toml`, `manage.py`, `config/{settings,urls,wsgi}.py`, `pages/{models,admin,views,urls,context_processors}.py`, `templates/base.html`, `templates/pages/*.html`, `static/css/site.css`, `.env.example`; Test `pages/tests.py`

**Interfaces — Produces:**
- `config.text.normalize(text: str) -> str`, `unique_slug(instance, source: str, fallback: str) -> str`, `render_markdown(text: str) -> SafeString`
- `Service(title, slug, summary, body, order, is_published)`, `get_absolute_url()`; `Service.objects.published()`
- `SiteSettings.load() -> SiteSettings` (yagona qator: `about, email, phone, telegram, address`)
- Shablon konteksti: `site`, `has_services`. URL nomlari: `home`, `services`, `service`, `about`

- [ ] **Step 1: Testlar.** `test_empty_site_pages_return_200` (`/`, `/xizmatlar/`, `/biz-haqimizda/`); `test_home_hides_services_when_none`; `test_unpublished_service_is_404_and_not_listed`; `test_contact_details_shown_only_when_filled`; `test_settings_is_singleton`
- [ ] **Step 2:** `uv run manage.py test pages` — FAIL
- [ ] **Step 3:** Modellar, view'lar va shablonlar. `DEBUG` standart holatda `False`; `SECRET_KEY` yo'q va `DEBUG` o'chiq bo'lsa `ImproperlyConfigured`.
- [ ] **Step 4:** `uv run manage.py test pages` — PASS
- [ ] **Step 5:** Commit

### Task 2: Blog

**Files:** Create `blog/{models,admin,views,urls,sitemaps}.py`, `templates/blog/*.html`; Modify `config/urls.py`, `pages/views.py` (so'nggi 3 maqola); Test `blog/tests.py`

**Interfaces — Consumes:** `config.text`. **Produces:** `Tag(name, slug)`, `Post(title, slug, summary, body, tags, is_published, published_at, search_text)`, `Post.objects.published()`, `Post.objects.search(q: str)`. URL: `blog`, `tag`, `post`, `/sitemap.xml`, `/robots.txt`

- [ ] **Step 1: Testlar.** `test_draft_and_future_posts_hidden` (404, ro'yxat va sitemap'da yo'q); `test_staff_can_preview_draft`; `test_search_ignores_apostrophe_and_case` (`o'zbek`, `oʻzbek`, `O‘ZBEK`, `ҚИДИРУВ`); `test_cyrillic_and_duplicate_titles_get_unique_slugs`; `test_script_in_body_is_removed`; `test_tag_page_filters`; `test_bad_page_number_does_not_500`; `test_home_shows_latest_posts`
- [ ] **Step 2:** `uv run manage.py test blog` — FAIL
- [ ] **Step 3:** Implementatsiya. `search_text` = `normalize(title + summary + body)`, `save()` ichida; sahifada 10 ta maqola.
- [ ] **Step 4:** `uv run manage.py test` — PASS
- [ ] **Step 5:** Commit

### Task 3: Ariza va Telegram

**Files:** Create `leads/{models,forms,telegram,admin,views,urls}.py`, `templates/leads/*.html`; Test `leads/tests.py`

**Interfaces — Produces:** `Lead(name, contact, message, created_at, notified)`; `telegram.notify(lead: Lead) -> bool` (hech qachon exception tashlamaydi, timeout 5 s); URL: `contact`, `contact_done`; muhit: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`

- [ ] **Step 1: Testlar.** `test_valid_lead_saved_notified_and_redirected`; `test_lead_saved_when_telegram_fails` (URLError, `ok: false`, sozlanmagan); `test_notify_sends_plain_text_payload`; `test_honeypot_not_saved`; `test_missing_contact_shows_error_and_keeps_input`; `test_token_not_logged_on_failure`
- [ ] **Step 2:** `uv run manage.py test leads` — FAIL
- [ ] **Step 3:** Implementatsiya. Admin: arizalar faqat o'qiladi, "Telegram'ga qayta yuborish" amali bor.
- [ ] **Step 4:** `uv run manage.py test` — PASS
- [ ] **Step 5:** Commit

### Task 4: Production tekshiruvi va README

- [ ] **Step 1:** README: lokal ishga tushirish, muhit o'zgaruvchilari, Telegram sozlash, serverga joylash.
- [ ] **Step 2:** `DEBUG=0` bilan gunicorn; `check --deploy`; CSS va barcha sahifalar 200, noma'lum manzil 404.
- [ ] **Step 3:** Brauzerda kompyuter va telefon o'lchamida ko'rish, ariza yuborish, admin orqali maqola qo'shish.
- [ ] **Step 4:** Commit
