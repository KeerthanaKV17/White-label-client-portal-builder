from sqlalchemy.orm import Session
from fastapi import HTTPException
from uuid import UUID

from app.models.agency import Agency
from app.models.user import User
from app.schemas.agency_schema import AgencyUpdate, AgencyBrandingUpdate


def get_agency_by_owner(db: Session, owner_id: UUID) -> Agency:
    agency = db.query(Agency).filter(Agency.owner_id == owner_id).first()
    if not agency:
        raise HTTPException(status_code=404, detail="Agency not found")
    return agency


def get_agency_by_slug(db: Session, slug: str) -> Agency:
    agency = db.query(Agency).filter(Agency.slug == slug).first()
    if not agency:
        raise HTTPException(status_code=404, detail="Agency not found")
    return agency


def update_agency(db: Session, agency: Agency, data: AgencyUpdate) -> Agency:
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(agency, field, value)
    db.commit()
    db.refresh(agency)
    return agency


def update_branding(db: Session, agency: Agency, data: AgencyBrandingUpdate) -> Agency:
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(agency, field, value)
    db.commit()
    db.refresh(agency)
    return agency


def update_logo(db: Session, agency: Agency, logo_url: str) -> Agency:
    agency.logo_url = logo_url
    db.commit()
    db.refresh(agency)
    return agency


def update_favicon(db: Session, agency: Agency, favicon_url: str) -> Agency:
    agency.favicon_url = favicon_url
    db.commit()
    db.refresh(agency)
    return agency
