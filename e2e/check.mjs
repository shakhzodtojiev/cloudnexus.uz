/**
 * Butun tizimni toza bazada ko'tarib tekshiradi: node e2e/check.mjs
 *
 * Alohida "cloudnexus-e2e" loyihasida ishlaydi, asosiy bazaga tegmaydi va
 * oxirida o'zidan keyin hamma narsani o'chiradi.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { setTimeout } from "node:timers/promises";

const PORT = process.env.E2E_PORT ?? "8099";
const SITE = `http://localhost:${PORT}`;
const env = {
  ...process.env,
  SITE_URL: SITE,
  HTTP_PORT: PORT,
  HTTPS_PORT: String(Number(PORT) + 1),
  PROXY_PORT: PORT,
  SECRET_KEY: randomBytes(32).toString("hex"),
  POSTGRES_PASSWORD: randomBytes(32).toString("hex"),
  // Sinov arizalari haqiqiy chatga ketmasligi uchun.
  TELEGRAM_BOT_TOKEN: "",
  TELEGRAM_CHAT_ID: "",
};

const compose = (...args) =>
  execFileSync("docker", ["compose", "-p", "cloudnexus-e2e", ...args], {
    env,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });

const django = (code) =>
  compose("exec", "-T", "backend", "python", "manage.py", "shell", "-v0", "-c", code).trim();

async function page(path, status = 200) {
  const response = await fetch(SITE + path, { redirect: "manual" });
  assert.equal(response.status, status, `${path} -> ${response.status}`);
  return response.text();
}

const checks = {
  async "bo'sh bazada hamma sahifa ochiladi"() {
    for (const path of ["/", "/xizmatlar", "/blog", "/blog?q=x", "/boglanish", "/biz-haqimizda"]) {
      await page(path);
    }
    const home = await page("/");
    assert.doesNotMatch(home, /href="\/xizmatlar"/, "xizmat yo'q, havola bor");
    assert.doesNotMatch(home, /href="\/biz-haqimizda"/, "matn yo'q, havola bor");
    assert.doesNotMatch(home, /class="posts/, "maqola yo'q, bo'lim bor");
  },

  async "yo'q manzil 404"() {
    for (const path of ["/yoq", "/blog/yoq", "/xizmatlar/yoq", "/naqsh/yoq/x"]) {
      await page(path, 404);
    }
  },

  async "API tashqaridan yopiq, admin panel ochiq"() {
    for (const path of ["/api/site/", "/api/leads/", "/api/posts/"]) {
      // Next.js avval oxiridagi "/" ni olib tashlaydi, keyin 404 beradi.
      assert.equal((await fetch(SITE + path)).status, 404, path);
    }
    await page("/admin/", 302);
    assert.match(await page("/admin/login/"), /csrfmiddlewaretoken/);
    await page("/static/admin/css/base.css");
  },

  async "admin paneldagi kontent saytda chiqadi"() {
    django(`
from content.models import *
SiteSettings(phone="+998 90 000 00 00", about="**Matn**").save()
Service.objects.create(title="Server sozlash", summary="Qisqacha", is_published=True)
Service.objects.create(title="Tayyor emas", summary="Qisqacha")
tag = Tag.objects.create(name="Linux")
post = Post.objects.create(title="Oʻzbekcha maqola", summary="Qisqacha", body="## Bo'lim\\n<script>alert(1)</script>", is_published=True)
post.tags.add(tag)
Post.objects.create(title="Qoralama", summary="Qisqacha", body="x")
`);
    const home = await page("/");
    for (const text of ["Server sozlash", "Oʻzbekcha maqola", "+998 90 000 00 00"]) {
      assert.ok(home.includes(text), `bosh sahifada yo'q: ${text}`);
    }
    assert.doesNotMatch(home, /Tayyor emas|Qoralama/);
    await page("/blog/qoralama", 404);
    await page("/xizmatlar/tayyor-emas", 404);

    const post = await page("/blog/ozbekcha-maqola");
    assert.match(post, /<h2>Bo'lim<\/h2>/);
    assert.doesNotMatch(post, /alert\(1\)/);
    assert.match(post, /property="og:image"/, "ulashilganda rasm chiqmaydi");
    const sitemap = await page("/sitemap.xml");
    assert.ok(sitemap.includes(`<loc>${SITE}/blog/ozbekcha-maqola</loc>`));
    assert.doesNotMatch(sitemap, /qoralama|tayyor-emas/);
  },

  async "qidiruv tutuq belgisini farqlamaydi"() {
    for (const query of ["o'zbekcha", "oʻzbekcha", "O‘ZBEKCHA"]) {
      const found = await page(`/blog?q=${encodeURIComponent(query)}`);
      assert.match(found, /href="\/blog\/ozbekcha-maqola"/, query);
    }
    assert.doesNotMatch(await page("/blog?q=boshqa"), /href="\/blog\/ozbekcha-maqola"/);
    assert.match(await page("/blog?tag=linux"), /href="\/blog\/ozbekcha-maqola"/);
  },

  async "ariza bazaga tushadi"() {
    // Brauzer JavaScript'siz yuborgandek: yashirin maydonlar bilan oddiy POST.
    const html = await page("/boglanish");
    const form = html.match(/<form class="form"[\s\S]*?<\/form>/)[0];
    const body = new FormData();
    for (const [input] of form.matchAll(/<input type="hidden"[^>]*>/g)) {
      const attribute = (name) =>
        (input.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? "")
          .replaceAll("&quot;", '"')
          .replaceAll("&amp;", "&");
      body.append(attribute("name"), attribute("value"));
    }
    body.append("name", "Oʻtkir");
    body.append("contact", "+998 90 111 22 33");
    body.append("message", "Server kerak");
    const response = await fetch(`${SITE}/boglanish`, {
      method: "POST",
      headers: { Origin: SITE },
      body,
      redirect: "manual",
    });
    assert.equal(response.status, 303);
    assert.match(response.headers.get("location"), /\/boglanish\/yuborildi$/);
    const saved = django(`
from leads.models import Lead
print(*Lead.objects.values_list("name", "contact", "message", "notified"))
`);
    assert.equal(saved, "('Oʻtkir', '+998 90 111 22 33', 'Server kerak', False)");
  },

  // Oxirgi tekshiruv: Caddy'ni nginx rejimiga o'tkazadi.
  async "HTTPS belgisiga faqat nginx rejimida ishoniladi"() {
    django(`
from django.contrib.auth.models import User
User.objects.create_superuser("admin", password="sinov-paroli")
`);
    // nginx Caddy'ga oddiy HTTP bilan ulanadi, asl sxemani esa shu sarlavhada aytadi.
    const https = { "X-Forwarded-Proto": "https" };
    const login = async () => {
      const form = await fetch(`${SITE}/admin/login/`, { headers: https });
      const token = (await form.text()).match(/name="csrfmiddlewaretoken" value="([^"]+)"/)[1];
      const response = await fetch(`${SITE}/admin/login/`, {
        method: "POST",
        headers: {
          ...https,
          Origin: SITE.replace("http:", "https:"),
          Cookie: form.headers.getSetCookie()[0].split(";")[0],
        },
        body: new URLSearchParams({
          csrfmiddlewaretoken: token,
          username: "admin",
          password: "sinov-paroli",
        }),
        redirect: "manual",
      });
      return response.status;
    };
    assert.equal(await login(), 403, "oddiy rejimda tashqi sarlavhaga ishonildi");

    const files = ["-f", "docker-compose.yml", "-f", "docker-compose.nginx.yml"];
    compose(...files, "up", "--detach", "--no-deps", "--wait", "caddy");
    // Almashgan konteynerga eski ulanish orqali so'rov ketmasligi uchun.
    await setTimeout(100);
    assert.equal(await login(), 302, "nginx orqali admin panelga kirib bo'lmadi");
    await page("/");
  },
};

let failed = 0;
try {
  compose("up", "--detach", "--build", "--wait");
  for (const [name, check] of Object.entries(checks)) {
    try {
      await check();
      console.log(`ok    ${name}`);
    } catch (error) {
      failed += 1;
      console.log(`XATO  ${name}\n      ${error.message}`, error.cause ?? "");
    }
  }
  if (failed) console.log(compose("logs", "--tail", "40"));
} finally {
  compose("down", "--volumes", "--rmi", "local", "--timeout", "3");
}
process.exit(failed ? 1 : 0);
