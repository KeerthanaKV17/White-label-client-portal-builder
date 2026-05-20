from sqlalchemy.orm import Session
from app.schemas.auth_schema import UserCreate, UserLogin, TokenRefresh, AgencyRegister
from app.services import auth_service


def register_agency(db: Session, data: AgencyRegister):
    return auth_service.register_agency(db, data)


def register_user(db: Session, data: UserCreate):
    return auth_service.register_user(db, data)


def login(db: Session, data: UserLogin):
    return auth_service.login_user(db, data)


def refresh(db: Session, data: TokenRefresh):
    return auth_service.refresh_tokens(db, data.refresh_token)


def get_me(current_user):
    return current_user
