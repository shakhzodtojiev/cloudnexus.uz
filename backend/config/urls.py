from django.contrib import admin
from django.urls import include, path

admin.site.site_header = admin.site.site_title = "Cloud Nexus"
admin.site.index_title = "Boshqaruv"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("content.urls")),
    path("api/", include("leads.urls")),
]
