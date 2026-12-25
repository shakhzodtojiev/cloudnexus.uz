from django.core.validators import RegexValidator
from django.db import models
from django.utils import timezone

from config.text import normalize, unique_slug

SLUG_HELP = "Sahifa manzili. Bo'sh qoldirilsa, sarlavhadan yasaladi."
MARKDOWN_HELP = "Markdown formatida yoziladi."


class ServiceQuerySet(models.QuerySet):
    def published(self):
        return self.filter(is_published=True)


class Service(models.Model):
    title = models.CharField("nomi", max_length=200)
    slug = models.SlugField(
        "manzil", max_length=200, unique=True, blank=True, help_text=SLUG_HELP
    )
    summary = models.CharField(
        "qisqacha", max_length=300, help_text="Ro'yxatda va qidiruv tizimida ko'rinadi."
    )
    body = models.TextField("to'liq matn", blank=True, help_text=MARKDOWN_HELP)
    order = models.PositiveSmallIntegerField(
        "tartib", default=0, help_text="Kichik raqam yuqorida turadi."
    )
    is_published = models.BooleanField("saytda ko'rinsin", default=False)

    objects = ServiceQuerySet.as_manager()

    class Meta:
        ordering = ["order", "title"]
        verbose_name = "xizmat"
        verbose_name_plural = "xizmatlar"

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        self.slug = self.slug or unique_slug(self, self.title, "xizmat")
        super().save(*args, **kwargs)


class Tag(models.Model):
    name = models.CharField("nomi", max_length=50, unique=True)
    slug = models.SlugField(
        "manzil", max_length=60, unique=True, blank=True, help_text=SLUG_HELP
    )

    class Meta:
        ordering = ["name"]
        verbose_name = "teg"
        verbose_name_plural = "teglar"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        self.slug = self.slug or unique_slug(self, self.name, "teg")
        super().save(*args, **kwargs)


class PostQuerySet(models.QuerySet):
    def published(self):
        return self.filter(is_published=True, published_at__lte=timezone.now())

    def search(self, query):
        """So'rovdagi har bir so'z maqolada uchrashi kerak."""
        posts = self
        for word in normalize(query).split():
            posts = posts.filter(search_text__contains=word)
        return posts


class Post(models.Model):
    title = models.CharField("sarlavha", max_length=200)
    slug = models.SlugField(
        "manzil", max_length=200, unique=True, blank=True, help_text=SLUG_HELP
    )
    summary = models.CharField(
        "qisqacha", max_length=300, help_text="Ro'yxatda va qidiruv tizimida ko'rinadi."
    )
    body = models.TextField("matn", help_text=MARKDOWN_HELP)
    tags = models.ManyToManyField(
        Tag, related_name="posts", blank=True, verbose_name="teglar"
    )
    is_published = models.BooleanField("chop etilsin", default=False)
    published_at = models.DateTimeField(
        "chop etish vaqti",
        null=True,
        blank=True,
        help_text="Bo'sh qoldirilsa, chop etilgan payt qo'yiladi. "
        "Kelajakdagi vaqt berilsa, maqola o'sha paytda chiqadi.",
    )
    updated_at = models.DateTimeField("yangilangan", auto_now=True)
    search_text = models.TextField(editable=False)

    objects = PostQuerySet.as_manager()

    class Meta:
        ordering = ["-published_at", "-pk"]
        verbose_name = "maqola"
        verbose_name_plural = "maqolalar"

    def __str__(self):
        return self.title

    @property
    def is_live(self):
        return self.is_published and self.published_at <= timezone.now()

    def save(self, *args, **kwargs):
        self.slug = self.slug or unique_slug(self, self.title, "maqola")
        if self.is_published and self.published_at is None:
            self.published_at = timezone.now()
        self.search_text = normalize(f"{self.title}\n{self.summary}\n{self.body}")
        super().save(*args, **kwargs)


class SiteSettings(models.Model):
    """Butun sayt uchun yagona qator. Bo'sh maydon saytda ko'rsatilmaydi."""

    about = models.TextField(
        "Biz haqimizda sahifasi", blank=True, help_text=MARKDOWN_HELP
    )
    email = models.EmailField("email", blank=True)
    phone = models.CharField(
        "telefon", max_length=30, blank=True, help_text="Masalan: +998 90 123 45 67"
    )
    telegram = models.CharField(
        "Telegram",
        max_length=33,
        blank=True,
        help_text="Foydalanuvchi yoki kanal nomi, masalan: @nomi",
        validators=[
            RegexValidator(
                r"^@?[A-Za-z0-9_]{4,32}\Z",
                "Havola emas, faqat nomini yozing, masalan: @nomi",
            )
        ],
    )
    address = models.CharField("manzil", max_length=200, blank=True)

    class Meta:
        verbose_name = "sayt ma'lumotlari"
        verbose_name_plural = "sayt ma'lumotlari"

    def __str__(self):
        return "Sayt ma'lumotlari"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        return cls.objects.first() or cls()
