from fastapi import APIRouter, Request, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.stripe_service import construct_webhook_event
from app.services.invoice_service import get_invoice, mark_paid

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])


@router.post("/stripe")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    if not sig_header:
        raise HTTPException(status_code=400, detail="Missing Stripe signature")

    event = construct_webhook_event(payload, sig_header)

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        invoice_id = session.get("metadata", {}).get("invoice_id")
        if invoice_id:
            invoice = db.query(__import__("app.models.invoice", fromlist=["Invoice"]).Invoice).filter_by(id=invoice_id).first()
            if invoice:
                mark_paid(db, invoice)

    elif event["type"] == "payment_intent.succeeded":
        payment_intent = event["data"]["object"]
        invoice_id = payment_intent.get("metadata", {}).get("invoice_id")
        if invoice_id:
            from app.models.invoice import Invoice
            invoice = db.query(Invoice).filter_by(stripe_payment_intent_id=payment_intent["id"]).first()
            if invoice:
                mark_paid(db, invoice)

    return {"status": "ok"}
