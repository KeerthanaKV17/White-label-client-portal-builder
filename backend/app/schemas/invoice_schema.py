from pydantic import BaseModel
from typing import Optional, List, Any
from uuid import UUID
from datetime import datetime
from decimal import Decimal
from app.models.invoice import InvoiceStatus


class LineItem(BaseModel):
    description: str
    quantity: float
    unit_price: float
    amount: float


class InvoiceCreate(BaseModel):
    client_id: UUID
    project_id: Optional[UUID] = None
    due_date: Optional[datetime] = None
    notes: Optional[str] = None
    tax_rate: Optional[Decimal] = None
    currency: str = "USD"
    line_items: List[LineItem] = []


class InvoiceUpdate(BaseModel):
    status: Optional[InvoiceStatus] = None
    due_date: Optional[datetime] = None
    notes: Optional[str] = None
    tax_rate: Optional[Decimal] = None
    line_items: Optional[List[LineItem]] = None


class InvoiceResponse(BaseModel):
    id: UUID
    invoice_number: str
    agency_id: UUID
    client_id: UUID
    project_id: Optional[UUID] = None
    status: InvoiceStatus
    subtotal: Decimal
    tax_rate: Optional[Decimal] = None
    tax_amount: Optional[Decimal] = None
    total: Decimal
    currency: str
    due_date: Optional[datetime] = None
    paid_at: Optional[datetime] = None
    notes: Optional[str] = None
    line_items: List[Any] = []
    payment_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PaymentIntent(BaseModel):
    invoice_id: UUID
