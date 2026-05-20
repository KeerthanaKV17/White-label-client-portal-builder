from sqlalchemy.orm import Session
from fastapi import UploadFile
from uuid import UUID

from app.models.user import User
from app.schemas.agency_schema import AgencyUpdate, AgencyBrandingUpdate
from app.services import agency_service, file_service


def get_agency(db: Session, current_user: User):
    return agency_service.get_agency_by_owner(db, current_user.id)


def update_agency(db: Session, current_user: User, data: AgencyUpdate):
    agency = agency_service.get_agency_by_owner(db, current_user.id)
    return agency_service.update_agency(db, agency, data)


def update_branding(db: Session, current_user: User, data: AgencyBrandingUpdate):
    agency = agency_service.get_agency_by_owner(db, current_user.id)
    return agency_service.update_branding(db, agency, data)


async def upload_logo(db: Session, current_user: User, file: UploadFile):
    agency = agency_service.get_agency_by_owner(db, current_user.id)
    logo_url = await file_service.upload_agency_logo(file, agency.id)
    return agency_service.update_logo(db, agency, logo_url)


def get_public_agency(db: Session, slug: str):
    return agency_service.get_agency_by_slug(db, slug)
