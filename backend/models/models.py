from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, Enum, Boolean, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from database import Base


class Priority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class BountyStatus(str, enum.Enum):
    AVAILABLE = "available"
    ASSIGNED = "assigned"
    REVIEWING = "reviewing"
    COMPLETED = "completed"
    REJECTED = "rejected"
    PAUSED = "paused"
    ABANDONED = "abandoned"


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    gitlab_username = Column(String, unique=True, nullable=False, index=True)
    email = Column(String, unique=True, nullable=True)
    avatar = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    created_bounties = relationship("Bounty", back_populates="creator", foreign_keys="Bounty.created_by_id")
    assigned_bounties = relationship("Bounty", back_populates="assignee", foreign_keys="Bounty.assigned_to_id")
    solutions = relationship("Solution", back_populates="hunter")
    reviews = relationship("Review", back_populates="reviewer")


class Bounty(Base):
    __tablename__ = "bounties"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    how_to_reproduce = Column(Text, nullable=True)
    priority = Column(Enum(Priority), nullable=False, default=Priority.MEDIUM)
    status = Column(Enum(BountyStatus), nullable=False, default=BountyStatus.AVAILABLE)
    tags = Column(JSON, nullable=False, default=list)

    created_by_id = Column(String, ForeignKey("users.id"), nullable=False)
    assigned_to_id = Column(String, ForeignKey("users.id"), nullable=True)

    estimated_time = Column(Integer, nullable=True)  # in minutes
    actual_time = Column(Integer, nullable=True)  # in minutes

    gitlab_issue_url = Column(String, nullable=True)
    gitlab_issue_id = Column(Integer, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    creator = relationship("User", back_populates="created_bounties", foreign_keys=[created_by_id])
    assignee = relationship("User", back_populates="assigned_bounties", foreign_keys=[assigned_to_id])
    attachments = relationship("Attachment", back_populates="bounty", cascade="all, delete-orphan")
    solutions = relationship("Solution", back_populates="bounty", cascade="all, delete-orphan")


class Attachment(Base):
    __tablename__ = "attachments"

    id = Column(String, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    url = Column(String, nullable=False)
    file_type = Column(String, nullable=False)  # image, video, other
    size = Column(Integer, nullable=False)
    thumbnail_url = Column(String, nullable=True)

    bounty_id = Column(String, ForeignKey("bounties.id"), nullable=True)
    solution_id = Column(String, ForeignKey("solutions.id"), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    bounty = relationship("Bounty", back_populates="attachments")
    solution = relationship("Solution", back_populates="attachments")


class Solution(Base):
    __tablename__ = "solutions"

    id = Column(String, primary_key=True, index=True)
    bounty_id = Column(String, ForeignKey("bounties.id"), nullable=False)
    hunter_id = Column(String, ForeignKey("users.id"), nullable=False)

    explanation = Column(Text, nullable=False)
    merge_request_url = Column(String, nullable=True)
    tested_and_working = Column(Boolean, nullable=False, default=False)

    submitted_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    bounty = relationship("Bounty", back_populates="solutions")
    hunter = relationship("User", back_populates="solutions")
    attachments = relationship("Attachment", back_populates="solution", cascade="all, delete-orphan")
    review = relationship("Review", back_populates="solution", uselist=False)


class Review(Base):
    __tablename__ = "reviews"

    id = Column(String, primary_key=True, index=True)
    bounty_id = Column(String, ForeignKey("bounties.id"), nullable=False)
    solution_id = Column(String, ForeignKey("solutions.id"), nullable=False)
    reviewer_id = Column(String, ForeignKey("users.id"), nullable=False)

    status = Column(String, nullable=False)  # approved, needs_adjustments, rejected
    feedback = Column(Text, nullable=True)

    reviewed_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    solution = relationship("Solution", back_populates="review")
    reviewer = relationship("User", back_populates="reviews")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)

    type = Column(String, nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    bounty_id = Column(String, nullable=True)
    read = Column(Boolean, default=False)
    action_url = Column(String, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
