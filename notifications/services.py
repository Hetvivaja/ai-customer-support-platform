from notifications.models import Notification

LIST_LIMIT = 30

def notify(user, message, ticket=None):
    """Create a notification. Does nothing if there is no recipient."""
    if user is None:
        return None
    return Notification.objects.create(
        user=user, ticket=ticket, message=message[:255]
    )

def list_for_user(user, limit=LIST_LIMIT):
    return Notification.objects.filter(user=user)[:limit]

def unread_count(user):
    return Notification.objects.filter(user=user, is_read=False).count()

def mark_read(user, notification_id):
    """Only the owner can mark a notification. Returns False if not found."""
    return bool(
        Notification.objects.filter(id=notification_id, user=user)
        .update(is_read=True)
    )

def mark_all_read(user):
    Notification.objects.filter(user=user, is_read=False).update(is_read=True)