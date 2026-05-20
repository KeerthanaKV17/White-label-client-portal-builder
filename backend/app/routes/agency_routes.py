from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.agency_schema import AgencyUpdate, AgencyBrandingUpdate, AgencyResponse
from app.services import agency_service, file_service
from app.dependencies.auth_dependency import get_current_user, require_admin
from app.models.user import User

router = APIRouter(prefix="/agency", tags=["Agency"])


@router.get("/", response_model=AgencyResponse)
def get_agency(current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    return agency_service.get_agency_by_owner(db, current_user.id)


@router.put("/", response_model=AgencyResponse)
def update_agency(data: AgencyUpdate, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = agency_service.get_agency_by_owner(db, current_user.id)
    return agency_service.update_agency(db, agency, data)


@router.put("/branding", response_model=AgencyResponse)
def update_branding(data: AgencyBrandingUpdate, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = agency_service.get_agency_by_owner(db, current_user.id)
    return agency_service.update_branding(db, agency, data)


@router.post("/logo", response_model=AgencyResponse)
async def upload_logo(file: UploadFile = File(...), current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = agency_service.get_agency_by_owner(db, current_user.id)
    logo_url = await file_service.upload_agency_logo(file, agency.id)
    return agency_service.update_logo(db, agency, logo_url)


@router.get("/public/{slug}", response_model=AgencyResponse)
def get_public_agency(slug: str, db: Session = Depends(get_db)):
    return agency_service.get_agency_by_slug(db, slug)
