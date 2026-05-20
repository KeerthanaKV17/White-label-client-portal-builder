from sqlalchemy.orm import Session
from fastapi import UploadFile
from uuid import UUID

from app.models.user import User, UserRole
from app.services import file_service
from app.services.agency_service import get_agency_by_owner
from app.services.project_service import get_project


async def upload_file(db: Session, current_user: User, project_id: UUID, file: UploadFile):
    if current_user.role != UserRole.CLIENT:
        agency = get_agency_by_owner(db, current_user.id)
        get_project(db, project_id, agency.id)
    return await file_service.upload_project_file(db, project_id, current_user.id, file)


def list_files(db: Session, current_user: User, project_id: UUID, page: int, per_page: int):
    if current_user.role != UserRole.CLIENT:
        agency = get_agency_by_owner(db, current_user.id)
        get_project(db, project_id, agency.id)
    return file_service.get_project_files(db, project_id, page, per_page)


async def delete_file(db: Session, current_user: User, project_id: UUID, file_id: UUID):
    agency = get_agency_by_owner(db, current_user.id)
    get_project(db, project_id, agency.id)
    await file_service.delete_project_file(db, file_id, project_id)
