from sqlalchemy.orm import Session
from fastapi import HTTPException
from uuid import UUID
from datetime import datetime
from decimal import Decimal

from app.models.invoice import Invoice, InvoiceStatus
from app.schemas.invoice_schema import InvoiceCreate, InvoiceUpdate
from app.utils.pagination_utils import paginate
from app.services import stripe_service
from app.config import settings


def generate_invoice_number(db: Session) -> str:
    count = db.query(Invoice).count()
    return f"INV-{datetime.utcnow().year}-{str(count + 1).zfill(4)}"


def create_invoice(db: Session, agency_id: UUID, data: InvoiceCreate) -> Invoice:
    line_items = [item.model_dump() for item in data.line_items]
    subtotal = sum(item["amount"] for item in line_items)
    tax_amount = subtotal * (data.tax_rate or 0) / 100
    total = subtotal + tax_amount

    invoice = Invoice(
        invoice_number=generate_invoice_number(db),
        agency_id=agency_id,
        client_id=data.client_id,
        project_id=data.project_id,
        due_date=data.due_date,
        notes=data.notes,
        tax_rate=data.tax_rate or 0,
        tax_amount=tax_amount,
        currency=data.currency,
        line_items=line_items,
        subtotal=subtotal,
        total=total,
    )
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice


def get_invoices(db: Session, agency_id: UUID, page: int = 1, per_page: int = 20):
    query = db.query(Invoice).filter(Invoice.agency_id == agency_id)
    return paginate(query, page, per_page)


def get_invoice(db: Session, invoice_id: UUID, agency_id: UUID = None) -> Invoice:
    query = db.query(Invoice).filter(Invoice.id == invoice_id)
    if agency_id:
        query = query.filter(Invoice.agency_id == agency_id)
    invoice = query.first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return invoice


def update_invoice(db: Session, invoice: Invoice, data: InvoiceUpdate) -> Invoice:
    for field, value in data.model_dump(exclude_none=True).items():
        if field == "line_items" and value:
            value = [item.model_dump() for item in value]
        setattr(invoice, field, value)
    if data.line_items:
        subtotal = sum(item["amount"] for item in invoice.line_items)
        tax_amount = subtotal * float(invoice.tax_rate or 0) / 100
        invoice.subtotal = subtotal
        invoice.tax_amount = tax_amount
        invoice.total = subtotal + tax_amount
    db.commit()
    db.refresh(invoice)
    return invoice


def create_payment_link(db: Session, invoice: Invoice) -> str:
    session = stripe_service.create_checkout_session(
        invoice_id=str(invoice.id),
        amount=invoice.total,
        currency=invoice.currency,
        success_url=f"{settings.FRONTEND_URL}/invoices/{invoice.id}?paid=true",
        cancel_url=f"{settings.FRONTEND_URL}/invoices/{invoice.id}",
    )
    invoice.payment_url = session.url
    db.commit()
    return session.url


def mark_paid(db: Session, invoice: Invoice) -> Invoice:
    invoice.status = InvoiceStatus.PAID
    invoice.paid_at = datetime.utcnow()
    db.commit()
    db.refresh(invoice)
    return invoice


def get_client_invoices(db: Session, client_user_id: UUID):
    from app.models.client import Client
    client = db.query(Client).filter(Client.user_id == client_user_id).first()
    if not client:
        return []
    return db.query(Invoice).filter(Invoice.client_id == client.id).all()
