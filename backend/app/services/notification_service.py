from sqlalchemy.orm import Session
from uuid import UUID

from app.models.notification import Notification, NotificationType
from app.utils.pagination_utils import paginate


def create_notification(db: Session, user_id: UUID, type: NotificationType, title: str, content: str = None, link: str = None):
    notification = Notification(
        user_id=user_id, type=type, title=title, content=content, link=link
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification


def get_notifications(db: Session, user_id: UUID, page: int = 1, per_page: int = 20):
    query = db.query(Notification).filter(Notification.user_id == user_id).order_by(Notification.created_at.desc())
    return paginate(query, page, per_page)


def mark_read(db: Session, notification_id: UUID, user_id: UUID):
    notification = db.query(Notification).filter(
        Notification.id == notification_id, Notification.user_id == user_id
    ).first()
    if notification:
        notification.is_read = True
        db.commit()


def mark_all_read(db: Session, user_id: UUID):
    db.query(Notification).filter(
        Notification.user_id == user_id, Notification.is_read == False
    ).update({"is_read": True})
    db.commit()


def get_unread_count(db: Session, user_id: UUID) -> int:
    return db.query(Notification).filter(
        Notification.user_id == user_id, Notification.is_read == False
    ).count()
