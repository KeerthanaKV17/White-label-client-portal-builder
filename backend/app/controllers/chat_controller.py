from sqlalchemy.orm import Session
from uuid import UUID

from app.models.user import User, UserRole
from app.schemas.chat_schema import MessageCreate
from app.services import chat_service
from app.services.agency_service import get_agency_by_owner
from app.services.project_service import get_project


def send_message(db: Session, current_user: User, project_id: UUID, data: MessageCreate):
    if current_user.role != UserRole.CLIENT:
        agency = get_agency_by_owner(db, current_user.id)
        get_project(db, project_id, agency.id)
    return chat_service.send_message(db, project_id, current_user.id, data)


def get_messages(db: Session, current_user: User, project_id: UUID, page: int, per_page: int):
    if current_user.role != UserRole.CLIENT:
        agency = get_agency_by_owner(db, current_user.id)
        get_project(db, project_id, agency.id)
    chat_service.mark_messages_read(db, project_id, current_user.id)
    return chat_service.get_messages(db, project_id, page, per_page)
