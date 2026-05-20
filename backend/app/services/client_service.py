from sqlalchemy.orm import Session
from fastapi import HTTPException
from uuid import UUID
import secrets
import string

from app.models.client import Client
from app.models.user import User, UserRole
from app.schemas.client_schema import ClientCreate, ClientUpdate
from app.utils.password_utils import hash_password
from app.utils.pagination_utils import paginate


def create_client(db: Session, agency_id: UUID, data: ClientCreate) -> Client:
    client = Client(agency_id=agency_id, **data.model_dump())
    db.add(client)
    db.commit()
    db.refresh(client)
    return client


def get_clients(db: Session, agency_id: UUID, page: int = 1, per_page: int = 20):
    query = db.query(Client).filter(Client.agency_id == agency_id)
    return paginate(query, page, per_page)


def get_client(db: Session, agency_id: UUID, client_id: UUID) -> Client:
    client = db.query(Client).filter(Client.id == client_id, Client.agency_id == agency_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return client


def update_client(db: Session, client: Client, data: ClientUpdate) -> Client:
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(client, field, value)
    db.commit()
    db.refresh(client)
    return client


def delete_client(db: Session, client: Client):
    db.delete(client)
    db.commit()


def invite_client(db: Session, client: Client):
    temp_password = "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(12))
    existing_user = db.query(User).filter(User.email == client.email).first()
    if existing_user:
        client.user_id = existing_user.id
    else:
        user = User(
            email=client.email,
            password_hash=hash_password(temp_password),
            full_name=client.contact_name,
            role=UserRole.CLIENT,
        )
        db.add(user)
        db.flush()
        client.user_id = user.id
    db.commit()
    db.refresh(client)
    return client, temp_password
