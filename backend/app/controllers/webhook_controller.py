from sqlalchemy.orm import Session
from fastapi import Request, HTTPException

from app.services.stripe_service import construct_webhook_event
from app.services.invoice_service import get_invoice, mark_paid


async def handle_stripe_webhook(request: Request, db: Session):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    if not sig_header:
        raise HTTPException(status_code=400, detail="Missing Stripe signature")

    event = construct_webhook_event(payload, sig_header)

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        invoice_id = session.get("metadata", {}).get("invoice_id")
        if invoice_id:
            try:
                from uuid import UUID
                invoice = get_invoice(db, UUID(invoice_id))
                mark_paid(db, invoice)
            except Exception:
                pass

    return {"received": True}
