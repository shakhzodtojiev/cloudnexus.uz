"""O'zbekcha matn bilan ishlash: qidiruv, manzil (slug) va Markdown."""

import markdown
import nh3
from django.utils.text import slugify

# Bir xil harf turli klaviaturada turlicha yoziladi: o' oʻ o‘ o’ o`
_APOSTROPHES = "'`´ʻʼʹ‘’‛′＇"
_REMOVE = str.maketrans("", "", _APOSTROPHES + "\x00")

_CYRILLIC = str.maketrans(
    {
        "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "yo",
        "ж": "j", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m",
        "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
        "ф": "f", "х": "x", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "sh", "ъ": "",
        "ы": "i", "ь": "", "э": "e", "ю": "yu", "я": "ya", "ў": "o", "қ": "q",
        "ғ": "g", "ҳ": "h",
    }
)  # fmt: skip


def normalize(text: str) -> str:
    """Qidiruv uchun matn: kichik harf, tutuq belgisiz."""
    return text.translate(_REMOVE).lower()


def unique_slug(instance, source: str, fallback: str) -> str:
    """Sarlavhadan takrorlanmas manzil yasaydi: "Ўзбек" -> "ozbek", "ozbek-2"."""
    model = type(instance)
    room_for_suffix = 6
    max_length = model._meta.get_field("slug").max_length - room_for_suffix
    base = slugify(normalize(source).translate(_CYRILLIC))[:max_length] or fallback

    others = model.objects.exclude(pk=instance.pk)
    slug, number = base, 2
    while others.filter(slug=slug).exists():
        slug, number = f"{base}-{number}", number + 1
    return slug


def render_markdown(text: str) -> str:
    """Markdown'ni xavfsiz HTML'ga aylantiradi."""
    html = markdown.markdown(
        text,
        extensions=["fenced_code", "tables", "sane_lists", "toc"],
        # Sahifa sarlavhasi <h1>, shuning uchun matndagi "#" <h2> dan boshlanadi.
        extension_configs={"toc": {"baselevel": 2, "marker": ""}},
    )
    return nh3.clean(html)
