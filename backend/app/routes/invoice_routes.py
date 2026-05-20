from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from uuid import UUID

from app.database import get_db
from app.schemas.invoice_schema import InvoiceCreate, InvoiceUpdate, InvoiceResponse, PaymentIntent
from app.services import invoice_service
from app.services.agency_service import get_agency_by_owner
from app.dependencies.auth_dependency import get_current_user, require_admin
from app.models.user import User, UserRole

router = APIRouter(prefix="/invoices", tags=["Invoices"])


@router.post("/", response_model=InvoiceResponse, status_code=201)
def create_invoice(data: InvoiceCreate, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    return invoice_service.create_invoice(db, agency.id, data)


@router.get("/")
def list_invoices(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role == UserRole.CLIENT:
        return invoice_service.get_client_invoices(db, current_user.id)
    agency = get_agency_by_owner(db, current_user.id)
    return invoice_service.get_invoices(db, agency.id, page, per_page)


@router.get("/{invoice_id}", response_model=InvoiceResponse)
def get_invoice(invoice_id: UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == UserRole.CLIENT:
        return invoice_service.get_invoice(db, invoice_id)
    agency = get_agency_by_owner(db, current_user.id)
    return invoice_service.get_invoice(db, invoice_id, agency.id)


@router.put("/{invoice_id}", response_model=InvoiceResponse)
def update_invoice(invoice_id: UUID, data: InvoiceUpdate, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    invoice = invoice_service.get_invoice(db, invoice_id, agency.id)
    return invoice_service.update_invoice(db, invoice, data)


@router.post("/{invoice_id}/payment-link")
def create_payment_link(invoice_id: UUID, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    invoice = invoice_service.get_invoice(db, invoice_id, agency.id)
    url = invoice_service.create_payment_link(db, invoice)
    return {"payment_url": url}
