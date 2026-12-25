from django.core.paginator import Paginator
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Post, Service, SiteSettings, Tag
from .serializers import (
    PostSerializer,
    PostSummarySerializer,
    ServiceSerializer,
    ServiceSummarySerializer,
    SiteSerializer,
    TagSerializer,
)

POSTS_PER_PAGE = 10
MAX_QUERY_LENGTH = 100


@api_view()
def site(request):
    return Response(SiteSerializer(SiteSettings.load()).data)


@api_view()
def service_list(request):
    services = Service.objects.published()
    return Response(ServiceSummarySerializer(services, many=True).data)


@api_view()
def service_detail(request, slug):
    service = get_object_or_404(Service.objects.published(), slug=slug)
    return Response(ServiceSerializer(service).data)


@api_view()
def post_list(request):
    posts = Post.objects.published().prefetch_related("tags")
    posts = posts.search(request.GET.get("q", "")[:MAX_QUERY_LENGTH])
    if tag := request.GET.get("tag", "").replace("\x00", ""):
        posts = posts.filter(tags__slug=tag)
    page = Paginator(posts, POSTS_PER_PAGE).get_page(request.GET.get("page"))
    return Response(
        {
            "count": page.paginator.count,
            "page": page.number,
            "pages": page.paginator.num_pages,
            "results": PostSummarySerializer(page, many=True).data,
        }
    )


@api_view()
def post_detail(request, slug):
    post = get_object_or_404(Post.objects.published(), slug=slug)
    return Response(PostSerializer(post).data)


@api_view()
def tag_list(request):
    tags = Tag.objects.filter(posts__in=Post.objects.published()).distinct()
    return Response(TagSerializer(tags, many=True).data)


@api_view()
def sitemap(request):
    """Barcha ochiq sahifalar bitta so'rovda, sitemap.xml uchun."""
    return Response(
        {
            "services": Service.objects.published().values_list("slug", flat=True),
            "posts": Post.objects.published().values("slug", "updated_at"),
        }
    )
