from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime


class MessageCreate(BaseModel):
    content: str
    attachment_url: Optional[str] = None
    attachment_name: Optional[str] = None


class MessageResponse(BaseModel):
    id: UUID
    project_id: UUID
    sender_id: UUID
    content: str
    attachment_url: Optional[str] = None
    attachment_name: Optional[str] = None
    is_read: bool
    created_at: datetime
    sender_name: Optional[str] = None
    sender_avatar: Optional[str] = None

    class Config:
        from_attributes = True
