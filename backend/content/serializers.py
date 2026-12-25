from rest_framework import serializers

from config.text import render_markdown

from .models import Post, Service, SiteSettings, Tag


class MarkdownField(serializers.CharField):
    def to_representation(self, value):
        return render_markdown(value)


class SiteSerializer(serializers.ModelSerializer):
    about_html = MarkdownField(source="about")
    has_services = serializers.SerializerMethodField()

    class Meta:
        model = SiteSettings
        fields = ["about_html", "email", "phone", "telegram", "address", "has_services"]

    def get_has_services(self, _):
        return Service.objects.published().exists()


class ServiceSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ["title", "slug", "summary"]


class ServiceSerializer(ServiceSummarySerializer):
    body_html = MarkdownField(source="body")

    class Meta(ServiceSummarySerializer.Meta):
        fields = [*ServiceSummarySerializer.Meta.fields, "body_html"]


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ["name", "slug"]


class PostSummarySerializer(serializers.ModelSerializer):
    tags = TagSerializer(many=True)

    class Meta:
        model = Post
        fields = ["title", "slug", "summary", "published_at", "tags"]


class PostSerializer(PostSummarySerializer):
    body_html = MarkdownField(source="body")

    class Meta(PostSummarySerializer.Meta):
        fields = [*PostSummarySerializer.Meta.fields, "body_html", "updated_at"]
