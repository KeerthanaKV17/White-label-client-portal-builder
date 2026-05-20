import stripe
from fastapi import HTTPException
from uuid import UUID
from decimal import Decimal

from app.config import settings

stripe.api_key = settings.STRIPE_SECRET_KEY


def create_payment_intent(amount: Decimal, currency: str, metadata: dict = None):
    try:
        intent = stripe.PaymentIntent.create(
            amount=int(amount * 100),
            currency=currency.lower(),
            metadata=metadata or {},
            automatic_payment_methods={"enabled": True},
        )
        return intent
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


def create_customer(email: str, name: str):
    try:
        return stripe.Customer.create(email=email, name=name)
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


def create_invoice(customer_id: str, line_items: list, due_date: int = None):
    try:
        for item in line_items:
            stripe.InvoiceItem.create(
                customer=customer_id,
                amount=int(item["amount"] * 100),
                currency="usd",
                description=item["description"],
            )
        invoice = stripe.Invoice.create(
            customer=customer_id,
            collection_method="send_invoice",
            days_until_due=30 if not due_date else None,
            due_date=due_date,
            auto_advance=True,
        )
        finalized = stripe.Invoice.finalize_invoice(invoice.id)
        return finalized
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


def construct_webhook_event(payload: bytes, sig_header: str):
    try:
        return stripe.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
    except (ValueError, stripe.error.SignatureVerificationError) as e:
        raise HTTPException(status_code=400, detail=str(e))


def create_checkout_session(invoice_id: str, amount: Decimal, currency: str, success_url: str, cancel_url: str):
    try:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{
                "price_data": {
                    "currency": currency.lower(),
                    "product_data": {"name": f"Invoice #{invoice_id}"},
                    "unit_amount": int(amount * 100),
                },
                "quantity": 1,
            }],
            mode="payment",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={"invoice_id": str(invoice_id)},
        )
        return session
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))
