from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from uuid import UUID

from app.database import get_db
from app.schemas.client_schema import ClientCreate, ClientUpdate, ClientResponse, ClientInvite
from app.services import client_service
from app.services.agency_service import get_agency_by_owner
from app.dependencies.auth_dependency import require_admin, require_agency_admin
from app.models.user import User

router = APIRouter(prefix="/clients", tags=["Clients"])


@router.post("/", response_model=ClientResponse, status_code=201)
def create_client(data: ClientCreate, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    return client_service.create_client(db, agency.id, data)


@router.get("/")
def list_clients(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: User = Depends(require_agency_admin),
    db: Session = Depends(get_db),
):
    agency = get_agency_by_owner(db, current_user.id)
    return client_service.get_clients(db, agency.id, page, per_page)


@router.get("/{client_id}", response_model=ClientResponse)
def get_client(client_id: UUID, current_user: User = Depends(require_agency_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    return client_service.get_client(db, agency.id, client_id)


@router.put("/{client_id}", response_model=ClientResponse)
def update_client(client_id: UUID, data: ClientUpdate, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    client = client_service.get_client(db, agency.id, client_id)
    return client_service.update_client(db, client, data)


@router.delete("/{client_id}", status_code=204)
def delete_client(client_id: UUID, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    client = client_service.get_client(db, agency.id, client_id)
    client_service.delete_client(db, client)


@router.post("/{client_id}/invite")
def invite_client(client_id: UUID, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    client = client_service.get_client(db, agency.id, client_id)
    _, temp_password = client_service.invite_client(db, client)
    return {"message": "Client invited", "temp_password": temp_password}
