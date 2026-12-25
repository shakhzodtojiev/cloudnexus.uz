from rest_framework import serializers

from .models import Lead

NAME = "Ismingizni yozing."
CONTACT = "Telefon raqamingiz, Telegram yoki email manzilingizni yozing."


class LeadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = ["name", "contact", "message"]
        extra_kwargs = {
            "name": {
                "error_messages": {
                    "required": NAME,
                    "blank": NAME,
                    "max_length": "Ism 100 ta belgidan oshmasin.",
                }
            },
            "contact": {
                "min_length": 5,
                "error_messages": {
                    "required": CONTACT,
                    "blank": CONTACT,
                    "min_length": CONTACT,
                    "max_length": "Aloqa ma'lumoti 100 ta belgidan oshmasin.",
                },
            },
            "message": {
                "error_messages": {"max_length": "Xabar 3000 ta belgidan oshmasin."}
            },
        }
