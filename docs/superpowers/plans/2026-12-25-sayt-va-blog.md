# Sayt va blog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cloud Nexus kompaniya sayti va blogi: xizmatlar, maqolalar, ariza formasi va Telegram xabarnomasi.

**Architecture:** `backend/` — Django: admin panel va ichki JSON API. `frontend/` — Next.js: sayt yuzi, ma'lumotni server tomonda API'dan oladi. Caddy ikkalasini bitta domenga birlashtiradi; hammasi bitta `docker-compose.yml` da.

**Tech Stack:** Python 3.13, Django 6.1, Django REST Framework, PostgreSQL 18, Next.js 16 (App Router, TypeScript), Caddy 2, Docker Compose.

**Spec:** docs/superpowers/specs/2026-12-25-sayt-va-blog-design.md

## Global Constraints

- Interfeys matni o'zbek tilida (lotin), frontendda bitta faylda: `frontend/lib/uz.ts`.
- Sirlar faqat muhit o'zgaruvchilarida; `.env` commit qilinmaydi.
- To'qilgan mijoz, raqam, sharh yoki aloqa ma'lumoti yo'q. Kiritilmagan ma'lumot ko'rsatilmaydi.
- API tashqariga ochilmaydi. Ro'yxatdan o'tish, to'lov, izoh, forum yo'q.

## Review Focus

1. Qidiruvda o' / oʻ / o‘ va katta-kichik harf (kirill ham) farq qilmasligi kerak (Task 1).
2. Telegram o'chiq, sekin yoki sozlanmagan bo'lsa ham ariza saqlanadi va mijoz tasdiq ko'radi (Task 2).
3. Kirillcha yoki bir xil sarlavhali maqola saqlanadi va ochiladi (Task 1).
4. Bo'sh baza: har bir sahifa 200 qaytaradi, bo'sh bo'lim ko'rinmaydi (Task 3).
5. Maqoladagi `<script>` bajarilmaydi (Task 1).

---

### Task 1: Backend: kontent, admin, API

**Files:** `backend/{pyproject.toml,manage.py}`, `backend/config/{settings,urls,wsgi,text}.py`, `backend/content/{models,admin,serializers,views,urls,tests}.py`

**Produces (API, JSON):**
- `GET /api/site/` → `{about_html, email, phone, telegram, address, has_services}`
- `GET /api/services/` → `[{title, slug, summary}]`; `GET /api/services/<slug>/` → `+ body_html`
- `GET /api/posts/?q=&tag=&page=` → `{count, page, pages, results: [{title, slug, summary, published_at, tags: [{name, slug}]}]}`; `GET /api/posts/<slug>/` → `+ body_html, updated_at`
- `GET /api/tags/` → faqat chop etilgan maqolasi bor teglar
- `GET /api/sitemap/` → `{services: [slug], posts: [{slug, updated_at}]}`
- `config.text`: `normalize(text) -> str`, `unique_slug(instance, source, fallback) -> str`, `render_markdown(text) -> str`

- [x] **Step 1: Testlar.** `test_empty_database`; `test_unpublished_service_hidden`; `test_draft_and_future_posts_hidden`; `test_search_ignores_apostrophe_and_case`; `test_cyrillic_and_duplicate_titles_get_unique_slugs`; `test_script_in_body_is_removed`; `test_tag_filter`; `test_bad_page_number_is_clamped`; `test_site_settings_singleton`; `test_admin_preview_of_draft`
- [x] **Step 2:** `uv run manage.py test content` — FAIL
- [x] **Step 3:** Implementatsiya; `SECRET_KEY` yo'q bo'lsa `ImproperlyConfigured`; sahifada 10 ta maqola.
- [x] **Step 4:** `uv run manage.py test content` — PASS
- [x] **Step 5:** Commit

### Task 2: Backend: ariza va Telegram

**Files:** `backend/leads/{models,admin,serializers,telegram,views,urls,tests}.py`

**Produces:** `POST /api/leads/` `{name, contact, message}` → 201 `{}` yoki 400 `{field: [xato]}`; `telegram.notify(lead) -> bool` (exception tashlamaydi, timeout 5 s); muhit: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`

- [x] **Step 1: Testlar.** `test_lead_saved_and_notified`; `test_lead_saved_when_telegram_fails`; `test_notify_sends_plain_text`; `test_missing_contact_is_400`; `test_token_not_logged_on_failure`
- [x] **Step 2:** `uv run manage.py test leads` — FAIL
- [x] **Step 3:** Implementatsiya. Admin: arizalar faqat o'qiladi, "Telegram'ga qayta yuborish" amali bor.
- [x] **Step 4:** `uv run manage.py test` — PASS
- [x] **Step 5:** Commit

### Task 3: Frontend

**Files:** `frontend/lib/{api,uz,date}.ts`, `frontend/app/**`, `frontend/app/globals.css`

**Consumes:** Task 1 va 2 API'si, `API_URL`, `SITE_URL`. **Produces:** `/`, `/xizmatlar`, `/xizmatlar/[slug]`, `/blog`, `/blog/[slug]`, `/biz-haqimizda`, `/boglanish`, `/sitemap.xml`, `/robots.txt`

- [x] **Step 1:** Next.js loyihasi, dizayn (o'zimizda saqlanadigan shriftlar), sahifalar.
- [x] **Step 2:** Forma: server action, yashirin honeypot maydoni, xatoda kiritilgan matn saqlanadi, API o'chiq bo'lsa tushunarli xato.
- [x] **Step 3:** `npm run build` va `tsc --noEmit` — xatosiz
- [x] **Step 4:** Commit

### Task 4: Docker va to'liq tekshiruv

**Files:** `docker-compose.yml`, `Caddyfile`, `backend/Dockerfile`, `frontend/Dockerfile`, `.env.example`, `README.md`, `e2e/check.mjs`

- [x] **Step 1:** `docker compose up --build` — to'rtta konteyner ishlaydi, migratsiya avtomatik.
- [x] **Step 2:** `e2e/check.mjs`: bo'sh bazada hamma sahifa 200 va bo'sh bo'lim yo'q; kontent bilan qidiruv, teg, maqola; ariza bazaga tushadi; noma'lum manzil 404; `/api/` tashqaridan ochilmaydi.
- [x] **Step 3:** Skrinshot: kompyuter va telefon.
- [x] **Step 4:** README va commit
