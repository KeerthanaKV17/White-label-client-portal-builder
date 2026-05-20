from sqlalchemy.orm import Session

from app.models.user import User
from app.services import analytics_service
from app.services.agency_service import get_agency_by_owner


def get_analytics(db: Session, current_user: User):
    agency = get_agency_by_owner(db, current_user.id)
    return analytics_service.get_agency_analytics(db, agency.id)
