from fastapi import APIRouter, Depends, UploadFile, File, Query
from sqlalchemy.orm import Session
from uuid import UUID

from app.database import get_db
from app.services import file_service
from app.dependencies.auth_dependency import get_current_user
from app.models.user import User

router = APIRouter(prefix="/projects/{project_id}/files", tags=["Files"])


@router.post("/", status_code=201)
async def upload_file(project_id: UUID, file: UploadFile = File(...), current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return await file_service.upload_project_file(db, project_id, current_user.id, file)


@router.get("/")
def list_files(project_id: UUID, page: int = Query(1, ge=1), per_page: int = Query(20, ge=1, le=100), current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return file_service.get_project_files(db, project_id, page, per_page)


@router.delete("/{file_id}", status_code=204)
async def delete_file(project_id: UUID, file_id: UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    await file_service.delete_project_file(db, file_id, project_id)
