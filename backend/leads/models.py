from django.db import models


class Lead(models.Model):
    name = models.CharField("ism", max_length=100)
    contact = models.CharField("aloqa", max_length=100)
    message = models.TextField("xabar", max_length=3000, blank=True)
    created_at = models.DateTimeField("kelgan vaqti", auto_now_add=True)
    notified = models.BooleanField("Telegram'ga yuborildi", default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "ariza"
        verbose_name_plural = "arizalar"

    def __str__(self):
        return f"{self.name}, {self.contact}"
