from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException
from uuid import UUID
from datetime import datetime

from app.models.project import Project
from app.models.milestone import Milestone
from app.models.deliverable import Deliverable, DeliverableStatus
from app.schemas.project_schema import (
    ProjectCreate, ProjectUpdate, MilestoneCreate, MilestoneUpdate,
    DeliverableCreate, DeliverableUpdate
)
from app.utils.pagination_utils import paginate


def create_project(db: Session, agency_id: UUID, data: ProjectCreate) -> Project:
    project = Project(agency_id=agency_id, **data.model_dump())
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def get_projects(db: Session, agency_id: UUID, page: int = 1, per_page: int = 20, client_id: UUID = None):
    query = db.query(Project).filter(Project.agency_id == agency_id)
    if client_id:
        query = query.filter(Project.client_id == client_id)
    return paginate(query.options(joinedload(Project.milestones)), page, per_page)


def get_project(db: Session, project_id: UUID, agency_id: UUID = None) -> Project:
    query = db.query(Project).filter(Project.id == project_id)
    if agency_id:
        query = query.filter(Project.agency_id == agency_id)
    project = query.options(
        joinedload(Project.milestones).joinedload(Milestone.deliverables)
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


def update_project(db: Session, project: Project, data: ProjectUpdate) -> Project:
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(project, field, value)
    db.commit()
    db.refresh(project)
    return project


def delete_project(db: Session, project: Project):
    db.delete(project)
    db.commit()


def create_milestone(db: Session, project_id: UUID, data: MilestoneCreate) -> Milestone:
    milestone = Milestone(project_id=project_id, **data.model_dump())
    db.add(milestone)
    db.commit()
    db.refresh(milestone)
    return milestone


def update_milestone(db: Session, milestone_id: UUID, project_id: UUID, data: MilestoneUpdate) -> Milestone:
    milestone = db.query(Milestone).filter(Milestone.id == milestone_id, Milestone.project_id == project_id).first()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(milestone, field, value)
    db.commit()
    db.refresh(milestone)
    return milestone


def delete_milestone(db: Session, milestone_id: UUID, project_id: UUID):
    milestone = db.query(Milestone).filter(Milestone.id == milestone_id, Milestone.project_id == project_id).first()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    db.delete(milestone)
    db.commit()


def create_deliverable(db: Session, milestone_id: UUID, data: DeliverableCreate) -> Deliverable:
    deliverable = Deliverable(milestone_id=milestone_id, **data.model_dump())
    db.add(deliverable)
    db.commit()
    db.refresh(deliverable)
    return deliverable


def update_deliverable(db: Session, deliverable_id: UUID, data: DeliverableUpdate) -> Deliverable:
    deliverable = db.query(Deliverable).filter(Deliverable.id == deliverable_id).first()
    if not deliverable:
        raise HTTPException(status_code=404, detail="Deliverable not found")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(deliverable, field, value)
    if data.status == DeliverableStatus.SUBMITTED:
        deliverable.submitted_at = datetime.utcnow()
    elif data.status == DeliverableStatus.APPROVED:
        deliverable.approved_at = datetime.utcnow()
    db.commit()
    db.refresh(deliverable)
    return deliverable


def get_client_projects(db: Session, client_user_id: UUID):
    from app.models.client import Client
    client = db.query(Client).filter(Client.user_id == client_user_id).first()
    if not client:
        return []
    return db.query(Project).filter(Project.client_id == client.id).options(
        joinedload(Project.milestones).joinedload(Milestone.deliverables)
    ).all()
