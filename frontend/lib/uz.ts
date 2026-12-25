/** Saytdagi barcha matnlar. Yangi til qo'shilganda shu fayl nusxalanadi. */
export const uz = {
  brand: "Cloud Nexus",
  description:
    "Cloud Nexus IT kompaniyasi: server, dasturlash va bulut texnologiyalari haqida oʻzbek tilida.",

  nav: {
    label: "Asosiy menyu",
    skip: "Matnga oʻtish",
    services: "Xizmatlar",
    blog: "Blog",
    about: "Biz haqimizda",
    contact: "Bogʻlanish",
  },

  home: {
    title: "Bulut texnologiyalari oʻzbek tilida",
    intro:
      "Cloud Nexus IT kompaniyasi server, dasturlash va bulut haqida yozadi. Savolingiz yoki loyihangiz boʻlsa, bizga yozing.",
    readBlog: "Blogni oʻqish",
    pattern:
      "Naqshning nomi abr, forschada “bulut” degani. Atlas va adras shu naqsh bilan toʻqiladi.",
    latest: "Soʻnggi maqolalar",
  },

  services: {
    title: "Xizmatlar",
    description: "Cloud Nexus xizmatlari.",
    empty: "Xizmatlar roʻyxati hali eʼlon qilinmagan. Nima kerakligini yozib qoldiring.",
    all: "Barcha xizmatlar",
  },

  blog: {
    title: "Blog",
    description: "Server, dasturlash va bulut texnologiyalari haqida maqolalar.",
    search: "Maqola qidirish",
    submit: "Qidirish",
    tags: "Mavzular",
    allTags: "Hammasi",
    all: "Barcha maqolalar",
    empty: "Hali maqola chop etilmagan.",
    nothing: "Hech narsa topilmadi. Boshqa soʻz bilan qidirib koʻring.",
    found: (count: number) => `${count} ta maqola topildi`,
    pages: "Sahifalar",
    page: (page: number, pages: number) => `${page} / ${pages}`,
    newer: "Yangiroq",
    older: "Eskiroq",
  },

  about: {
    title: "Biz haqimizda",
  },

  contact: {
    title: "Ariza qoldirish",
    intro:
      "Savolingiz yoki loyihangizni yozing. Siz qoldirgan raqam yoki manzil orqali javob beramiz.",
    name: "Ismingiz",
    contact: "Telefon, Telegram yoki email",
    message: "Nima kerakligini yozing (ixtiyoriy)",
    trap: "Bu maydonni toʻldirmang",
    submit: "Arizani yuborish",
    pending: "Yuborilmoqda…",
    failed:
      "Ariza yuborilmadi: server javob bermadi. Birozdan keyin qayta urinib koʻring, yozganlaringiz saqlanib turibdi.",
    sentTitle: "Arizangiz yuborildi",
    sent: "Siz qoldirgan raqam yoki manzil orqali javob beramiz.",
    phone: "Telefon",
    telegram: "Telegram",
    email: "Email",
    address: "Manzil",
  },

  footer: {
    title: "Savolingiz yoki loyihangiz bormi?",
  },

  notFound: {
    title: "Bunday sahifa yoʻq",
    text: "Manzil oʻzgargan yoki xato yozilgan boʻlishi mumkin.",
    home: "Bosh sahifa",
  },

  error: {
    title: "Sahifa ochilmadi",
    text: "Server javob bermadi. Birozdan keyin qayta urinib koʻring.",
    retry: "Qayta urinish",
  },
};
