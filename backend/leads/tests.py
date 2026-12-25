import json
from io import BytesIO
from unittest.mock import patch
from urllib.error import HTTPError, URLError

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings

from . import telegram
from .models import Lead

URLOPEN = "leads.telegram.urlopen"
CONFIGURED = override_settings(
    TELEGRAM_BOT_TOKEN="123:SECRET", TELEGRAM_CHAT_ID="-100500"
)
VALID = {"name": "Ali", "contact": "+998901234567", "message": "Server kerak"}


def reply(**body):
    return BytesIO(json.dumps(body).encode())


@CONFIGURED
class LeadApiTests(TestCase):
    def submit(self, **changes):
        return self.client.post(
            "/api/leads/", VALID | changes, content_type="application/json"
        )

    def test_lead_saved_and_notified(self):
        with patch(URLOPEN, return_value=reply(ok=True)) as urlopen:
            response = self.submit()
        self.assertEqual(response.status_code, 201)
        urlopen.assert_called_once()
        lead = Lead.objects.get()
        self.assertEqual(
            (lead.name, lead.contact, lead.message, lead.notified),
            ("Ali", "+998901234567", "Server kerak", True),
        )

    def test_lead_saved_when_telegram_fails(self):
        failures = {
            "tarmoq yo'q": {"side_effect": URLError("down")},
            "sekin": {"side_effect": TimeoutError()},
            "rad etildi": {"return_value": reply(ok=False)},
            "JSON emas": {"return_value": BytesIO(b"<html>")},
            "403": {"side_effect": HTTPError("u", 403, "Forbidden", {}, None)},
        }
        for number, (name, failure) in enumerate(failures.items(), start=1):
            with self.subTest(name), patch(URLOPEN, **failure):
                with self.assertLogs("leads.telegram", "ERROR"):
                    self.assertEqual(self.submit().status_code, 201)
                self.assertEqual(Lead.objects.filter(notified=False).count(), number)

    @override_settings(TELEGRAM_BOT_TOKEN="", TELEGRAM_CHAT_ID="")
    def test_lead_saved_when_telegram_not_configured(self):
        with patch(URLOPEN) as urlopen:
            self.assertEqual(self.submit().status_code, 201)
        urlopen.assert_not_called()
        self.assertFalse(Lead.objects.get().notified)

    def test_message_is_optional(self):
        with patch(URLOPEN, return_value=reply(ok=True)):
            self.assertEqual(self.submit(message="").status_code, 201)

    def test_invalid_input_is_400_with_uzbek_errors(self):
        cases = {
            "name": ["", "   ", "a" * 101],
            "contact": ["", "123", "a" * 101, "+99890\x001234567"],
            "message": ["a" * 3001],
        }
        for field, values in cases.items():
            for value in values:
                with self.subTest(field=field, value=value[:10]):
                    response = self.submit(**{field: value})
                    self.assertEqual(response.status_code, 400)
                    self.assertEqual(list(response.json()), [field])
        self.assertEqual(self.submit(name="").json()["name"], ["Ismingizni yozing."])
        self.assertFalse(Lead.objects.exists())


@CONFIGURED
class TelegramTests(TestCase):
    def setUp(self):
        self.lead = Lead.objects.create(
            name="<b>Ali_*", contact="@ali_dev", message="Salom\nServer kerak"
        )

    def test_notify_sends_plain_text(self):
        with patch(URLOPEN, return_value=reply(ok=True)) as urlopen:
            self.assertTrue(telegram.notify(self.lead))
        request = urlopen.call_args.args[0]
        body = json.loads(request.data)
        self.assertEqual(
            request.full_url, "https://api.telegram.org/bot123:SECRET/sendMessage"
        )
        self.assertEqual(body["chat_id"], "-100500")
        # Formatlash yoqilmagan: ismdagi "<" yoki "_" xabarni buzmaydi.
        self.assertNotIn("parse_mode", body)
        for text in ("<b>Ali_*", "@ali_dev", "Salom\nServer kerak"):
            self.assertIn(text, body["text"])
        self.assertLessEqual(urlopen.call_args.kwargs["timeout"], 5)

    def test_longest_lead_fits_telegram_limit(self):
        self.lead.name = self.lead.contact = "a" * 100
        self.lead.message = "a" * 3000
        with patch(URLOPEN, return_value=reply(ok=True)) as urlopen:
            telegram.notify(self.lead)
        body = json.loads(urlopen.call_args.args[0].data)
        self.assertLessEqual(len(body["text"]), 4096)

    def test_token_not_logged_on_failure(self):
        url = "https://api.telegram.org/bot123:SECRET/sendMessage"
        for error in (HTTPError(url, 401, "x", {}, None), URLError(url)):
            with patch(URLOPEN, side_effect=error):
                with self.assertLogs("leads.telegram", "ERROR") as logs:
                    self.assertFalse(telegram.notify(self.lead))
            self.assertNotIn("SECRET", "\n".join(logs.output))

    @override_settings(TELEGRAM_BOT_TOKEN="123:SECRET\nx")
    def test_malformed_token_neither_raises_nor_leaks(self):
        with self.assertLogs("leads.telegram", "ERROR") as logs:
            self.assertFalse(telegram.notify(self.lead))
        self.assertNotIn("SECRET", "\n".join(logs.output))


@CONFIGURED
class LeadAdminTests(TestCase):
    def setUp(self):
        user = get_user_model().objects.create_superuser("admin", password="x")
        self.client.force_login(user)
        self.lead = Lead.objects.create(name="Ali", contact="+998901234567")

    def test_leads_are_read_only(self):
        self.assertEqual(self.client.get("/admin/leads/lead/add/").status_code, 403)
        page = self.client.get(f"/admin/leads/lead/{self.lead.pk}/change/")
        self.assertContains(page, "+998901234567")
        self.assertNotContains(page, 'name="_save"')

    def test_resend_action(self):
        data = {"action": "resend", "_selected_action": [self.lead.pk]}
        with patch(URLOPEN, return_value=reply(ok=True)) as urlopen:
            self.client.post("/admin/leads/lead/", data)
        urlopen.assert_called_once()
        self.lead.refresh_from_db()
        self.assertTrue(self.lead.notified)
