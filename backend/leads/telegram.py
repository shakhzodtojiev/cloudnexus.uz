"""Yangi ariza haqida Telegram xabari."""

import json
import logging
from http.client import HTTPException
from urllib.request import Request, urlopen

from django.conf import settings

logger = logging.getLogger(__name__)

# Soniya, tarmoqning har bir qadami uchun: mijoz shu vaqt forma javobini kutadi.
TIMEOUT = 5


def notify(lead) -> bool:
    """Xabar yetib borsa True. Hech qachon xato tashlamaydi: ariza bazada bor."""
    if not (settings.TELEGRAM_BOT_TOKEN and settings.TELEGRAM_CHAT_ID):
        logger.warning("Telegram sozlanmagan, ariza #%s faqat bazada", lead.pk)
        return False

    lines = ["Yangi ariza", "", f"Ism: {lead.name}", f"Aloqa: {lead.contact}"]
    if lead.message:
        lines += ["", lead.message]
    payload = {"chat_id": settings.TELEGRAM_CHAT_ID, "text": "\n".join(lines)}

    try:
        request = Request(
            f"https://api.telegram.org/bot{settings.TELEGRAM_BOT_TOKEN}/sendMessage",
            data=json.dumps(payload).encode(),
            headers={"Content-Type": "application/json"},
        )
        with urlopen(request, timeout=TIMEOUT) as response:
            sent = json.load(response).get("ok") is True
        reason = "rad etildi"
    except (OSError, ValueError, HTTPException) as error:
        # Xato matnida bot tokeni bo'lishi mumkin, shuning uchun faqat turi yoziladi.
        sent = False
        reason = f"{type(error).__name__} {getattr(error, 'code', '')}".strip()

    if not sent:
        logger.error("Ariza #%s Telegram'ga yuborilmadi: %s", lead.pk, reason)
    return sent
