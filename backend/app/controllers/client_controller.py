from sqlalchemy.orm import Session
from uuid import UUID

from app.models.user import User
from app.schemas.client_schema import ClientCreate, ClientUpdate
from app.services import client_service
from app.services.agency_service import get_agency_by_owner


def create_client(db: Session, current_user: User, data: ClientCreate):
    agency = get_agency_by_owner(db, current_user.id)
    return client_service.create_client(db, agency.id, data)


def list_clients(db: Session, current_user: User, page: int, per_page: int):
    agency = get_agency_by_owner(db, current_user.id)
    return client_service.get_clients(db, agency.id, page, per_page)


def get_client(db: Session, current_user: User, client_id: UUID):
    agency = get_agency_by_owner(db, current_user.id)
    return client_service.get_client(db, agency.id, client_id)


def update_client(db: Session, current_user: User, client_id: UUID, data: ClientUpdate):
    agency = get_agency_by_owner(db, current_user.id)
    client = client_service.get_client(db, agency.id, client_id)
    return client_service.update_client(db, client, data)


def delete_client(db: Session, current_user: User, client_id: UUID):
    agency = get_agency_by_owner(db, current_user.id)
    client = client_service.get_client(db, agency.id, client_id)
    client_service.delete_client(db, client)


def invite_client(db: Session, current_user: User, client_id: UUID):
    agency = get_agency_by_owner(db, current_user.id)
    client = client_service.get_client(db, agency.id, client_id)
    _, temp_password = client_service.invite_client(db, client)
    return {"message": "Client invited successfully", "temp_password": temp_password}
