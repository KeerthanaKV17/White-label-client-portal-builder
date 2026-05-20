from pydantic import BaseModel, HttpUrl
from typing import Optional
from uuid import UUID
from datetime import datetime
from app.models.agency import AgencyPlan


class AgencyCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    website: Optional[str] = None


class AgencyUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    accent_color: Optional[str] = None
    custom_domain: Optional[str] = None


class AgencyBrandingUpdate(BaseModel):
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    accent_color: Optional[str] = None
    custom_domain: Optional[str] = None


class AgencyResponse(BaseModel):
    id: UUID
    owner_id: UUID
    name: str
    slug: str
    logo_url: Optional[str] = None
    favicon_url: Optional[str] = None
    primary_color: str
    secondary_color: str
    accent_color: str
    custom_domain: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None
    plan: AgencyPlan
    created_at: datetime

    class Config:
        from_attributes = True
