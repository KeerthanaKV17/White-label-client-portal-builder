from sqlalchemy import Column, String, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum

from app.database import Base


class AgencyPlan(str, enum.Enum):
    FREE = "free"
    STARTER = "starter"
    PROFESSIONAL = "professional"
    ENTERPRISE = "enterprise"


class Agency(Base):
    __tablename__ = "agencies"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    slug = Column(String, unique=True, index=True, nullable=False)
    logo_url = Column(String, nullable=True)
    favicon_url = Column(String, nullable=True)
    primary_color = Column(String, default="#6366f1")
    secondary_color = Column(String, default="#8b5cf6")
    accent_color = Column(String, default="#f59e0b")
    custom_domain = Column(String, nullable=True, unique=True)
    website = Column(String, nullable=True)
    description = Column(String, nullable=True)
    plan = Column(Enum(AgencyPlan), default=AgencyPlan.FREE)
    stripe_customer_id = Column(String, nullable=True)
    stripe_subscription_id = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    owner = relationship("User", back_populates="agency")
    clients = relationship("Client", back_populates="agency", cascade="all, delete-orphan")
    projects = relationship("Project", back_populates="agency", cascade="all, delete-orphan")
    invoices = relationship("Invoice", back_populates="agency")
