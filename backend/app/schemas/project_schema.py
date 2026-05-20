from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime
from decimal import Decimal
from app.models.project import ProjectStatus
from app.models.milestone import MilestoneStatus
from app.models.deliverable import DeliverableStatus


class MilestoneCreate(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    order: int = 0


class MilestoneUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    status: Optional[MilestoneStatus] = None
    order: Optional[int] = None


class DeliverableCreate(BaseModel):
    title: str
    description: Optional[str] = None


class DeliverableUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[DeliverableStatus] = None
    feedback: Optional[str] = None


class DeliverableResponse(BaseModel):
    id: UUID
    milestone_id: UUID
    title: str
    description: Optional[str] = None
    status: DeliverableStatus
    file_url: Optional[str] = None
    feedback: Optional[str] = None
    submitted_at: Optional[datetime] = None
    approved_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class MilestoneResponse(BaseModel):
    id: UUID
    project_id: UUID
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    status: MilestoneStatus
    order: int
    deliverables: List[DeliverableResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True


class ProjectCreate(BaseModel):
    client_id: UUID
    name: str
    description: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    budget: Optional[Decimal] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[ProjectStatus] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    budget: Optional[Decimal] = None


class ProjectResponse(BaseModel):
    id: UUID
    agency_id: UUID
    client_id: UUID
    name: str
    description: Optional[str] = None
    status: ProjectStatus
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    budget: Optional[Decimal] = None
    cover_image_url: Optional[str] = None
    milestones: List[MilestoneResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True
