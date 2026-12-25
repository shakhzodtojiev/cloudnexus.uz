from django.urls import path

from . import views

urlpatterns = [
    path("site/", views.site),
    path("services/", views.service_list),
    path("services/<slug:slug>/", views.service_detail),
    path("posts/", views.post_list),
    path("posts/<slug:slug>/", views.post_detail),
    path("tags/", views.tag_list),
    path("sitemap/", views.sitemap),
]
