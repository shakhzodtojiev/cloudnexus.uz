from django.conf import settings
from django.contrib import admin
from django.shortcuts import redirect
from django.utils.safestring import mark_safe

from config.text import render_markdown

from .models import Post, Service, SiteSettings, Tag


class WritingAdmin(admin.ModelAdmin):
    class Media:
        css = {"all": ["content/admin.css"]}


class PreviewAdmin(WritingAdmin):
    """Saqlangan matn saytda qanday chiqishini tahrirlash sahifasida ko'rsatadi."""

    readonly_fields = ["preview"]

    @admin.display(description="Ko'rinishi (saqlangandan keyin)")
    def preview(self, obj):
        # render_markdown xavfli teglarni olib tashlaydi.
        return mark_safe(render_markdown(obj.body)) or "-"


@admin.register(Post)
class PostAdmin(PreviewAdmin):
    fields = [
        "title",
        "summary",
        "body",
        "preview",
        "tags",
        "is_published",
        "published_at",
        "slug",
    ]
    list_display = ["title", "is_published", "published_at"]
    list_filter = ["is_published", "tags"]
    search_fields = ["title", "search_text"]
    filter_horizontal = ["tags"]

    def view_on_site(self, obj):
        return f"{settings.SITE_URL}/blog/{obj.slug}" if obj.is_live else None


@admin.register(Service)
class ServiceAdmin(PreviewAdmin):
    fields = ["title", "summary", "body", "preview", "order", "is_published", "slug"]
    list_display = ["title", "order", "is_published"]
    list_editable = ["order"]

    def view_on_site(self, obj):
        return f"{settings.SITE_URL}/xizmatlar/{obj.slug}" if obj.is_published else None


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    search_fields = ["name"]


@admin.register(SiteSettings)
class SiteSettingsAdmin(WritingAdmin):
    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        SiteSettings.objects.get_or_create(pk=1)
        return redirect("admin:content_sitesettings_change", 1)
