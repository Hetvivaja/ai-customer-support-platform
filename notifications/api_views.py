from rest_framework import permissions
from rest_framework.exceptions import NotFound
from rest_framework.response import Response
from rest_framework.views import APIView

from notifications import services


def _data(n):
    return {
        "id": n.id,
        "message": n.message,
        "ticket": n.ticket_id,
        "is_read": n.is_read,
        "created_at": n.created_at,
    }


class NotificationListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response({
            "unread": services.unread_count(request.user),
            "results": [_data(n) for n in services.list_for_user(request.user)],
        })


class NotificationReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        if not services.mark_read(request.user, pk):
            raise NotFound("Notification not found.")
        return Response({"detail": "Marked as read."})


class NotificationReadAllView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        services.mark_all_read(request.user)
        return Response({"detail": "All marked as read."})