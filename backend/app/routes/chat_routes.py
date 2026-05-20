from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from uuid import UUID

from app.database import get_db
from app.schemas.chat_schema import MessageCreate, MessageResponse
from app.services import chat_service
from app.dependencies.auth_dependency import get_current_user
from app.models.user import User

router = APIRouter(prefix="/projects/{project_id}/messages", tags=["Chat"])


@router.post("/", status_code=201)
def send_message(project_id: UUID, data: MessageCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return chat_service.send_message(db, project_id, current_user.id, data)


@router.get("/")
def get_messages(project_id: UUID, page: int = Query(1, ge=1), per_page: int = Query(50, ge=1, le=100), current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return chat_service.get_messages(db, project_id, page, per_page)


@router.post("/read")
def mark_read(project_id: UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    chat_service.mark_messages_read(db, project_id, current_user.id)
    return {"message": "Messages marked as read"}
