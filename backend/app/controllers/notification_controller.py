from sqlalchemy.orm import Session
from uuid import UUID

from app.models.user import User
from app.services import notification_service


def list_notifications(db: Session, current_user: User, page: int, per_page: int):
    return notification_service.get_notifications(db, current_user.id, page, per_page)


def get_unread_count(db: Session, current_user: User):
    count = notification_service.get_unread_count(db, current_user.id)
    return {"unread_count": count}


def mark_notification_read(db: Session, current_user: User, notification_id: UUID):
    notification_service.mark_read(db, notification_id, current_user.id)
    return {"message": "Notification marked as read"}


def mark_all_notifications_read(db: Session, current_user: User):
    notification_service.mark_all_read(db, current_user.id)
    return {"message": "All notifications marked as read"}
