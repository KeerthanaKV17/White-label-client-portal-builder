from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.services import analytics_service
from app.services.agency_service import get_agency_by_owner
from app.dependencies.auth_dependency import require_agency_admin
from app.models.user import User

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/")
def get_analytics(current_user: User = Depends(require_agency_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    return analytics_service.get_agency_analytics(db, agency.id)
