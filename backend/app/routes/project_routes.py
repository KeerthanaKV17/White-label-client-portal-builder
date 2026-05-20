from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from uuid import UUID
from typing import Optional

from app.database import get_db
from app.schemas.project_schema import (
    ProjectCreate, ProjectUpdate, ProjectResponse,
    MilestoneCreate, MilestoneUpdate, MilestoneResponse,
    DeliverableCreate, DeliverableUpdate, DeliverableResponse
)
from app.services import project_service
from app.services.agency_service import get_agency_by_owner
from app.dependencies.auth_dependency import get_current_user, require_agency_admin, require_admin
from app.models.user import User, UserRole

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.post("/", response_model=ProjectResponse, status_code=201)
def create_project(data: ProjectCreate, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    return project_service.create_project(db, agency.id, data)


@router.get("/")
def list_projects(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    client_id: Optional[UUID] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role == UserRole.CLIENT:
        return project_service.get_client_projects(db, current_user.id)
    agency = get_agency_by_owner(db, current_user.id)
    return project_service.get_projects(db, agency.id, page, per_page, client_id)


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == UserRole.CLIENT:
        return project_service.get_project(db, project_id)
    agency = get_agency_by_owner(db, current_user.id)
    return project_service.get_project(db, project_id, agency.id)


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(project_id: UUID, data: ProjectUpdate, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    project = project_service.get_project(db, project_id, agency.id)
    return project_service.update_project(db, project, data)


@router.delete("/{project_id}", status_code=204)
def delete_project(project_id: UUID, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    project = project_service.get_project(db, project_id, agency.id)
    project_service.delete_project(db, project)


@router.post("/{project_id}/milestones", response_model=MilestoneResponse, status_code=201)
def add_milestone(project_id: UUID, data: MilestoneCreate, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agency = get_agency_by_owner(db, current_user.id)
    project_service.get_project(db, project_id, agency.id)
    return project_service.create_milestone(db, project_id, data)


@router.put("/{project_id}/milestones/{milestone_id}", response_model=MilestoneResponse)
def update_milestone(project_id: UUID, milestone_id: UUID, data: MilestoneUpdate, current_user: User = Depends(require_agency_admin), db: Session = Depends(get_db)):
    return project_service.update_milestone(db, milestone_id, project_id, data)


@router.delete("/{project_id}/milestones/{milestone_id}", status_code=204)
def delete_milestone(project_id: UUID, milestone_id: UUID, current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    project_service.delete_milestone(db, milestone_id, project_id)


@router.post("/{project_id}/milestones/{milestone_id}/deliverables", response_model=DeliverableResponse, status_code=201)
def add_deliverable(project_id: UUID, milestone_id: UUID, data: DeliverableCreate, current_user: User = Depends(require_agency_admin), db: Session = Depends(get_db)):
    return project_service.create_deliverable(db, milestone_id, data)


@router.put("/deliverables/{deliverable_id}", response_model=DeliverableResponse)
def update_deliverable(deliverable_id: UUID, data: DeliverableUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return project_service.update_deliverable(db, deliverable_id, data)
