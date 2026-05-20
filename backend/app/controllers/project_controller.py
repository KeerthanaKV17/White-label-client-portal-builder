from sqlalchemy.orm import Session
from uuid import UUID
from typing import Optional

from app.models.user import User, UserRole
from app.schemas.project_schema import (
    ProjectCreate, ProjectUpdate,
    MilestoneCreate, MilestoneUpdate,
    DeliverableCreate, DeliverableUpdate,
)
from app.services import project_service
from app.services.agency_service import get_agency_by_owner


def create_project(db: Session, current_user: User, data: ProjectCreate):
    agency = get_agency_by_owner(db, current_user.id)
    return project_service.create_project(db, agency.id, data)


def list_projects(db: Session, current_user: User, page: int, per_page: int, client_id: Optional[UUID]):
    if current_user.role == UserRole.CLIENT:
        return project_service.get_client_projects(db, current_user.id)
    agency = get_agency_by_owner(db, current_user.id)
    return project_service.get_projects(db, agency.id, page, per_page, client_id)


def get_project(db: Session, current_user: User, project_id: UUID):
    if current_user.role == UserRole.CLIENT:
        return project_service.get_project(db, project_id)
    agency = get_agency_by_owner(db, current_user.id)
    return project_service.get_project(db, project_id, agency.id)


def update_project(db: Session, current_user: User, project_id: UUID, data: ProjectUpdate):
    agency = get_agency_by_owner(db, current_user.id)
    project = project_service.get_project(db, project_id, agency.id)
    return project_service.update_project(db, project, data)


def delete_project(db: Session, current_user: User, project_id: UUID):
    agency = get_agency_by_owner(db, current_user.id)
    project = project_service.get_project(db, project_id, agency.id)
    project_service.delete_project(db, project)


def add_milestone(db: Session, current_user: User, project_id: UUID, data: MilestoneCreate):
    agency = get_agency_by_owner(db, current_user.id)
    project_service.get_project(db, project_id, agency.id)
    return project_service.create_milestone(db, project_id, data)


def update_milestone(db: Session, project_id: UUID, milestone_id: UUID, data: MilestoneUpdate):
    return project_service.update_milestone(db, milestone_id, project_id, data)


def delete_milestone(db: Session, project_id: UUID, milestone_id: UUID):
    project_service.delete_milestone(db, milestone_id, project_id)


def add_deliverable(db: Session, milestone_id: UUID, data: DeliverableCreate):
    return project_service.create_deliverable(db, milestone_id, data)


def update_deliverable(db: Session, deliverable_id: UUID, data: DeliverableUpdate):
    return project_service.update_deliverable(db, deliverable_id, data)
