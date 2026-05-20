from sqlalchemy.orm import Session
from uuid import UUID

from app.models.user import User, UserRole
from app.schemas.invoice_schema import InvoiceCreate, InvoiceUpdate
from app.services import invoice_service
from app.services.agency_service import get_agency_by_owner


def create_invoice(db: Session, current_user: User, data: InvoiceCreate):
    agency = get_agency_by_owner(db, current_user.id)
    return invoice_service.create_invoice(db, agency.id, data)


def list_invoices(db: Session, current_user: User, page: int, per_page: int):
    if current_user.role == UserRole.CLIENT:
        return invoice_service.get_client_invoices(db, current_user.id)
    agency = get_agency_by_owner(db, current_user.id)
    return invoice_service.get_invoices(db, agency.id, page, per_page)


def get_invoice(db: Session, current_user: User, invoice_id: UUID):
    if current_user.role == UserRole.CLIENT:
        return invoice_service.get_invoice(db, invoice_id)
    agency = get_agency_by_owner(db, current_user.id)
    return invoice_service.get_invoice(db, invoice_id, agency.id)


def update_invoice(db: Session, current_user: User, invoice_id: UUID, data: InvoiceUpdate):
    agency = get_agency_by_owner(db, current_user.id)
    invoice = invoice_service.get_invoice(db, invoice_id, agency.id)
    return invoice_service.update_invoice(db, invoice, data)


def delete_invoice(db: Session, current_user: User, invoice_id: UUID):
    agency = get_agency_by_owner(db, current_user.id)
    invoice = invoice_service.get_invoice(db, invoice_id, agency.id)
    db.delete(invoice)
    db.commit()


def create_payment_link(db: Session, current_user: User, invoice_id: UUID):
    agency = get_agency_by_owner(db, current_user.id)
    invoice = invoice_service.get_invoice(db, invoice_id, agency.id)
    url = invoice_service.create_payment_link(db, invoice)
    return {"payment_url": url}
