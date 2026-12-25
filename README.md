# cloudnexus.uz

Cloud Nexus sayti: xizmatlar, blog va mijozlardan ariza qabul qilish.

- `backend/`: Django. Admin panel va ichki JSON API.
- `frontend/`: Next.js. Saytning o'zi.
- PostgreSQL: baza.
- Caddy: HTTPS va manzillarni taqsimlash. `/admin` Django'ga, qolgani Next.js'ga boradi. API internetga ochilmagan.

## Ishga tushirish

Docker 25 yoki yangirog'i kerak (Docker Compose bilan). Avval sozlamalar faylini yarating:

```bash
cp .env.example .env
```

`.env` ichida `SECRET_KEY` va `POSTGRES_PASSWORD` ni to'ldiring. Har biriga alohida qiymat yarating:

```bash
openssl rand -hex 32
```

Saytni ko'taring:

```bash
docker compose up -d --build --wait
```

Admin panel uchun foydalanuvchi yarating:

```bash
docker compose exec backend python manage.py createsuperuser
```

Sayt: http://localhost, admin panel: http://localhost/admin/

## Kontent

Hammasi admin panelda:

- **Maqolalar**: matn Markdown'da yoziladi. "Chop etilsin" belgilanmaguncha faqat admin panelda ko'rinadi. Chop etish vaqti kelajakda bo'lsa, maqola o'sha paytda chiqadi.
- **Xizmatlar**: birorta xizmat chop etilmaguncha bo'lim saytda ko'rinmaydi.
- **Sayt ma'lumotlari**: telefon, Telegram, email, manzil va "Biz haqimizda" matni. Bo'sh maydon saytda ko'rsatilmaydi.
- **Arizalar**: mijozlar yuborgan arizalar.

Menyu, tugmalar va bosh sahifadagi matnlar `frontend/lib/uz.ts` faylida.

## Telegram xabarnomasi

1. [@BotFather](https://t.me/BotFather) orqali bot yarating, tokenini `.env` dagi `TELEGRAM_BOT_TOKEN` ga yozing.
2. Botga istalgan xabar yuboring (guruh bo'lsa, botni guruhga qo'shib, guruhga yozing).
3. `https://api.telegram.org/bot<TOKEN>/getUpdates` sahifasini oching va `chat` ichidagi `id` ni `TELEGRAM_CHAT_ID` ga yozing.
4. Qayta ishga tushiring:

```bash
docker compose up -d
```

Telegram ishlamay qolsa ham ariza bazada saqlanadi. Uni admin panelda "Telegram'ga qayta yuborish" amali bilan yuborish mumkin.

## Serverga joylash

Kamida 2 GB xotirali Linux server kerak: sayt serverning o'zida yig'iladi.

Serverda allaqachon nginx va boshqa saytlar ishlayotgan bo'lsa, quyidagi [alohida bo'limga](#serverda-nginx-va-boshqa-saytlar-bolsa) o'ting.

1. Domenning A yozuvini server IP manziliga yo'naltiring, 80 va 443-portlarni oching.
2. Serverda repozitoriyni klonlab, yuqoridagidek `.env` yarating va unda `SITE_URL=https://cloudnexus.uz` deb yozing.
3. Saytni ko'taring va admin foydalanuvchi yarating (buyruqlar yuqorida). Sertifikatni Caddy o'zi oladi va yangilaydi.

Admin panel internetga ochiq, shuning uchun uzun va boshqa joyda ishlatilmagan parol qo'ying.

`www.cloudnexus.uz` ham ishlashi uchun unga ham A yozuvi qo'shing va `Caddyfile` oxiriga yozing:

```
www.cloudnexus.uz {
	redir https://cloudnexus.uz{uri} permanent
}
```

Yangilash (`Caddyfile` o'zgargan bo'lsa ham shu buyruq yetadi):

```bash
git pull && docker compose up -d --build --wait && docker compose restart caddy
```

### Serverda nginx va boshqa saytlar bo'lsa

Bu holda 80 va 443-portlar band. Sayt server ichidagi 8200-portda turadi, HTTPS bilan sertifikatni serverdagi nginx va certbot ta'minlaydi. Hammasini `ops/server.sh` bajaradi. U nginx'ga faqat bitta fayl qo'shadi, boshqa saytlarga tegmaydi.

1. Domenning `@` va `www` nomlariga server IP manzili bilan A yozuvi qo'shing.
2. Serverda `sudo` huquqi bor foydalanuvchi bilan kodni yuklab oling va skriptni ishga tushiring:

```bash
sudo install -d -o "$USER" /var/www/cloudnexus.uz
```

```bash
git clone https://github.com/shakhzodtojiev/cloudnexus.uz.git /var/www/cloudnexus.uz
```

```bash
bash /var/www/cloudnexus.uz/ops/server.sh
```

3. Admin panel uchun foydalanuvchi yarating:

```bash
cd /var/www/cloudnexus.uz && docker compose exec backend python manage.py createsuperuser
```

Skript biror joyda to'xtasa, sababini aytadi. Uni tuzatib, skriptni qayta ishga tushirish xavfsiz.

Yangilash:

```bash
cd /var/www/cloudnexus.uz && git pull && bash ops/server.sh
```

Saytni internetdan olib qo'yish (konteynerlar va baza joyida qoladi, qaytarish uchun skriptni qayta ishga tushiring):

```bash
sudo rm /etc/nginx/sites-enabled/cloudnexus.uz && sudo systemctl reload nginx
```

Konteynerlarni ham o'chirmoqchi bo'lsangiz, avval zaxira oling: serverdagi avtomatik tozalash ishlatilmayotgan bazani o'chirib yuborishi mumkin.

### Zaxira

Bazadan zaxira nusxa olish:

```bash
docker compose exec -T db pg_dump -U cloudnexus -Fc cloudnexus > zaxira.dump
```

Zaxiradan tiklash (hozirgi ma'lumot zaxiradagisi bilan almashadi):

```bash
docker compose exec -T db pg_restore -U cloudnexus -d cloudnexus --clean --if-exists < zaxira.dump
```

## Ishlab chiqish

Backend ([uv](https://docs.astral.sh/uv/) kerak) va test bazasi:

```bash
docker run -d --name cloudnexus-dev-db -p 127.0.0.1:5432:5432 -e POSTGRES_USER=cloudnexus -e POSTGRES_PASSWORD=dev postgres:18-alpine
```

```bash
cd backend && export DEBUG=1 SECRET_KEY=dev POSTGRES_PASSWORD=dev SITE_URL=http://localhost:3000 && uv run manage.py migrate && uv run manage.py runserver
```

Frontend, boshqa terminalda (http://localhost:3000):

```bash
cd frontend && npm install && npm run dev
```

`frontend/AGENTS.md` faylini `next dev` o'zi yaratadi va yangilab turadi.

Testlar:

```bash
cd backend && SECRET_KEY=dev POSTGRES_PASSWORD=dev uv run manage.py test
```

Butun tizimni alohida toza bazada ko'tarib tekshirish (Docker va Node.js kerak, asosiy bazaga tegmaydi):

```bash
node e2e/check.mjs
```

## Hujjatlar

- [Dizayn](docs/superpowers/specs/2026-12-25-sayt-va-blog-design.md)
- [Ish rejasi](docs/superpowers/plans/2026-12-25-sayt-va-blog.md)

Shrift: [Commissioner](https://github.com/kosbarts/Commissioner), SIL Open Font License (`frontend/app/fonts/OFL.txt`).
