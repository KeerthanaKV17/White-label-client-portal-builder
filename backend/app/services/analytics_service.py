from sqlalchemy.orm import Session
from sqlalchemy import func
from uuid import UUID
from datetime import datetime, timedelta

from app.models.project import Project, ProjectStatus
from app.models.client import Client
from app.models.invoice import Invoice, InvoiceStatus
from app.models.message import Message


def get_agency_analytics(db: Session, agency_id: UUID) -> dict:
    total_clients = db.query(Client).filter(Client.agency_id == agency_id).count()
    total_projects = db.query(Project).filter(Project.agency_id == agency_id).count()
    active_projects = db.query(Project).filter(
        Project.agency_id == agency_id, Project.status == ProjectStatus.ACTIVE
    ).count()
    completed_projects = db.query(Project).filter(
        Project.agency_id == agency_id, Project.status == ProjectStatus.COMPLETED
    ).count()

    total_revenue = db.query(func.sum(Invoice.total)).filter(
        Invoice.agency_id == agency_id, Invoice.status == InvoiceStatus.PAID
    ).scalar() or 0

    pending_revenue = db.query(func.sum(Invoice.total)).filter(
        Invoice.agency_id == agency_id, Invoice.status == InvoiceStatus.SENT
    ).scalar() or 0

    now = datetime.utcnow()
    monthly_revenue = []
    for i in range(6):
        month_start = (now.replace(day=1) - timedelta(days=30 * i)).replace(day=1)
        month_end = (month_start + timedelta(days=32)).replace(day=1)
        revenue = db.query(func.sum(Invoice.total)).filter(
            Invoice.agency_id == agency_id,
            Invoice.status == InvoiceStatus.PAID,
            Invoice.paid_at >= month_start,
            Invoice.paid_at < month_end,
        ).scalar() or 0
        monthly_revenue.append({
            "month": month_start.strftime("%b %Y"),
            "revenue": float(revenue),
        })

    project_by_status = db.query(
        Project.status, func.count(Project.id)
    ).filter(Project.agency_id == agency_id).group_by(Project.status).all()

    return {
        "total_clients": total_clients,
        "total_projects": total_projects,
        "active_projects": active_projects,
        "completed_projects": completed_projects,
        "total_revenue": float(total_revenue),
        "pending_revenue": float(pending_revenue),
        "monthly_revenue": list(reversed(monthly_revenue)),
        "project_by_status": [{"status": s.value, "count": c} for s, c in project_by_status],
    }
