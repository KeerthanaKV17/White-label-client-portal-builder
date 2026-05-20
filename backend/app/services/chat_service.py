from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException
from uuid import UUID

from app.models.message import Message
from app.models.user import User
from app.schemas.chat_schema import MessageCreate, MessageResponse


def send_message(db: Session, project_id: UUID, sender_id: UUID, data: MessageCreate) -> Message:
    message = Message(
        project_id=project_id,
        sender_id=sender_id,
        content=data.content,
        attachment_url=data.attachment_url,
        attachment_name=data.attachment_name,
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


def get_messages(db: Session, project_id: UUID, page: int = 1, per_page: int = 50):
    offset = (page - 1) * per_page
    messages = (
        db.query(Message)
        .filter(Message.project_id == project_id)
        .options(joinedload(Message.sender))
        .order_by(Message.created_at.asc())
        .offset(offset)
        .limit(per_page)
        .all()
    )
    result = []
    for msg in messages:
        result.append({
            "id": msg.id,
            "project_id": msg.project_id,
            "sender_id": msg.sender_id,
            "content": msg.content,
            "attachment_url": msg.attachment_url,
            "attachment_name": msg.attachment_name,
            "is_read": msg.is_read,
            "created_at": msg.created_at,
            "sender_name": msg.sender.full_name if msg.sender else None,
            "sender_avatar": msg.sender.avatar_url if msg.sender else None,
        })
    return result


def mark_messages_read(db: Session, project_id: UUID, user_id: UUID):
    db.query(Message).filter(
        Message.project_id == project_id,
        Message.sender_id != user_id,
        Message.is_read == False,
    ).update({"is_read": True})
    db.commit()
