from django.contrib import admin, messages

from . import telegram
from .models import Lead


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ["name", "contact", "created_at", "notified"]
    list_filter = ["notified", "created_at"]
    search_fields = ["name", "contact", "message"]
    actions = ["resend"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    @admin.action(description="Telegram'ga qayta yuborish")
    def resend(self, request, leads):
        failed = 0
        for lead in leads:
            if telegram.notify(lead):
                lead.notified = True
                lead.save(update_fields=["notified"])
            else:
                failed += 1
        if failed:
            self.message_user(
                request,
                f"{failed} ta ariza yuborilmadi. Bot sozlamalarini tekshiring.",
                messages.ERROR,
            )
        else:
            self.message_user(request, "Yuborildi.", messages.SUCCESS)
