from rest_framework.decorators import api_view
from rest_framework.response import Response

from . import telegram
from .serializers import LeadSerializer


@api_view(["POST"])
def create_lead(request):
    serializer = LeadSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    lead = serializer.save()
    if telegram.notify(lead):
        lead.notified = True
        lead.save(update_fields=["notified"])
    return Response({}, status=201)
