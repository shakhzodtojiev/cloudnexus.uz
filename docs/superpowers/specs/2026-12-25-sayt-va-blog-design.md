# Cloud Nexus, 1-bosqich: kompaniya sayti va blog

Holat: tasdiqlangan (2026-12-25)

## Maqsad

Cloud Nexus kelajakda bitta brend ostida to'rt yo'nalishni birlashtiradi: IT
kompaniya sayti, blog, hamjamiyat va hosting/bulut xizmati. Birinchi bosqich
brendni tanitadi, qidiruvdan odam olib keladi va mijozdan ariza qabul qiladi.

## Bosqichlar

1. Kompaniya sayti va blog (shu hujjat)
2. Hamjamiyat: blog o'quvchi yig'gandan keyin
3. Hosting va bulut: server, to'lov, shaxsiy kabinet

Har bir keyingi bosqich alohida dizayn hujjati bilan boshlanadi.

## Nima quriladi

- Bosh sahifa: kimmiz, nima qilamiz, "Bog'lanish" tugmasi
- Xizmatlar: ro'yxat va har bir xizmat uchun alohida sahifa
- Blog: maqolalar, teglar, qidiruv
- Biz haqimizda
- Bog'lanish: ariza formasi

Qoidalar:

- Ariza bazaga saqlanadi va egasiga Telegram orqali darhol yuboriladi.
  Telegram ishlamasa ham ariza yo'qolmaydi.
- Maqola va xizmatlar kod yozmasdan, admin paneldan boshqariladi.
- Sayt o'zbek tilida; tuzilma keyin rus va ingliz tillarini qo'shishga imkon beradi.

## Bu bosqichga kirmaydi

Ro'yxatdan o'tish, shaxsiy kabinet, to'lov, forum, izohlar, hosting sotuvi,
rus va ingliz tarjimalari.

## Nima bo'lmasligi kerak

- Hali yo'q xizmat tayyordek ko'rsatilmaydi.
- To'qilgan mijozlar, raqamlar, sharhlar yoki aloqa ma'lumotlari qo'yilmaydi.

## Yondashuvlar

- **Django (tanlandi).** Admin paneli tayyor; hamjamiyat va shaxsiy kabinet
  keyin shu asosga qo'shiladi. Evaziga server kerak bo'ladi.
- **Statik sayt generatori.** Arzon va tez, lekin admin panel yo'q va keyingi
  bosqichlarda qayta yozishga to'g'ri keladi.
- **FastAPI va alohida frontend.** Moslashuvchan, lekin admin, forma va
  shablonlarni qo'lda qurish kerak; bu bosqich uchun ortiqcha.

## Ijrochining taxminlari (egasi o'zgartirishi mumkin)

- "Birinchi oyda tashrifchi nima qilsin?" degan savol ochiq qolgan. Hozircha
  bosh sahifada avval xizmatlar va ariza, keyin so'nggi maqolalar turadi.
  Xizmat kiritilmagan bo'lsa, u bo'lim ko'rinmaydi va blog oldinga chiqadi.
- Sirlar (Django kaliti, Telegram tokeni) faqat muhit o'zgaruvchilarida; repo ochiq.
- Hosting joyi hali tanlanmagan; bu bosqichda sayt lokal ishga tushadi va
  serverga joylashga tayyor bo'ladi.
