from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException
from uuid import UUID

from app.models.file import File
from app.services.storage_service import upload_file, delete_file
from app.utils.pagination_utils import paginate


async def upload_project_file(db: Session, project_id: UUID, uploader_id: UUID, file: UploadFile) -> File:
    result = await upload_file(file, folder=f"projects/{project_id}")
    db_file = File(
        project_id=project_id,
        uploader_id=uploader_id,
        filename=result["filename"],
        original_filename=result["filename"],
        file_url=result["url"],
        file_size=result["size"],
        mime_type=result["mime_type"],
        storage_path=result["storage_path"],
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    return db_file


def get_project_files(db: Session, project_id: UUID, page: int = 1, per_page: int = 20):
    query = db.query(File).filter(File.project_id == project_id)
    return paginate(query, page, per_page)


async def delete_project_file(db: Session, file_id: UUID, project_id: UUID):
    file = db.query(File).filter(File.id == file_id, File.project_id == project_id).first()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    if file.storage_path:
        await delete_file(file.storage_path)
    db.delete(file)
    db.commit()


async def upload_agency_logo(file: UploadFile, agency_id: UUID) -> str:
    result = await upload_file(file, folder=f"agencies/{agency_id}/logo")
    return result["url"]
