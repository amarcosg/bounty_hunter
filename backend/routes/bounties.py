from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models.models import Bounty, User, BountyStatus, Priority, Attachment
from pydantic import BaseModel
from datetime import datetime
import uuid
import json
from services.file_service import save_upload_file

router = APIRouter(prefix="/bounties", tags=["bounties"])


class BountyCreate(BaseModel):
    title: str
    description: str
    how_to_reproduce: Optional[str] = None
    priority: Priority
    tags: List[str] = []
    gitlab_issue_url: Optional[str] = None
    gitlab_issue_id: Optional[int] = None


class BountyResponse(BaseModel):
    id: str
    title: str
    description: str
    how_to_reproduce: Optional[str]
    priority: Priority
    status: BountyStatus
    tags: List[str]
    created_by: dict
    assigned_to: Optional[dict]
    created_at: datetime
    updated_at: datetime
    estimated_time: Optional[int]
    actual_time: Optional[int]
    gitlab_issue_url: Optional[str]
    gitlab_issue_id: Optional[int]
    attachments: List[dict]

    class Config:
        from_attributes = True


class TakeBountyRequest(BaseModel):
    estimated_time: int
    note: Optional[str] = None


@router.get("/", response_model=List[BountyResponse])
def get_all_bounties(db: Session = Depends(get_db)):
    bounties = db.query(Bounty).all()
    return bounties


@router.get("/{bounty_id}", response_model=BountyResponse)
def get_bounty(bounty_id: str, db: Session = Depends(get_db)):
    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")
    return bounty


@router.post("/", response_model=BountyResponse)
async def create_bounty(
    title: str = Form(...),
    description: str = Form(...),
    how_to_reproduce: Optional[str] = Form(None),
    priority: str = Form(...),
    tags: str = Form("[]"),
    created_by_id: str = Form(...),
    gitlab_issue_url: Optional[str] = Form(None),
    gitlab_issue_id: Optional[int] = Form(None),
    attachments: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    bounty_id = str(uuid.uuid4())

    # Parse tags
    tags_list = json.loads(tags) if tags else []

    # Create bounty
    bounty = Bounty(
        id=bounty_id,
        title=title,
        description=description,
        how_to_reproduce=how_to_reproduce,
        priority=Priority(priority),
        tags=tags_list,
        created_by_id=created_by_id,
        gitlab_issue_url=gitlab_issue_url,
        gitlab_issue_id=gitlab_issue_id,
    )

    db.add(bounty)

    # Save attachments
    if attachments:
        for file in attachments:
            file_url = await save_upload_file(file)
            attachment = Attachment(
                id=str(uuid.uuid4()),
                filename=file.filename,
                url=file_url,
                file_type="image" if file.content_type.startswith("image/") else "video" if file.content_type.startswith("video/") else "other",
                size=file.size or 0,
                bounty_id=bounty_id,
            )
            db.add(attachment)

    db.commit()
    db.refresh(bounty)

    return bounty


@router.patch("/{bounty_id}", response_model=BountyResponse)
def update_bounty(
    bounty_id: str,
    updates: dict,
    db: Session = Depends(get_db),
):
    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")

    for key, value in updates.items():
        if hasattr(bounty, key):
            setattr(bounty, key, value)

    bounty.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(bounty)

    return bounty


@router.delete("/{bounty_id}")
def delete_bounty(bounty_id: str, db: Session = Depends(get_db)):
    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")

    db.delete(bounty)
    db.commit()

    return {"message": "Bounty deleted successfully"}


@router.post("/{bounty_id}/take", response_model=BountyResponse)
def take_bounty(
    bounty_id: str,
    request: TakeBountyRequest,
    user_id: str = Form(...),
    db: Session = Depends(get_db),
):
    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")

    if bounty.status != BountyStatus.AVAILABLE:
        raise HTTPException(status_code=400, detail="Bounty is not available")

    bounty.assigned_to_id = user_id
    bounty.status = BountyStatus.ASSIGNED
    bounty.estimated_time = request.estimated_time
    bounty.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(bounty)

    return bounty


@router.post("/{bounty_id}/abandon", response_model=BountyResponse)
def abandon_bounty(bounty_id: str, db: Session = Depends(get_db)):
    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")

    bounty.assigned_to_id = None
    bounty.status = BountyStatus.AVAILABLE
    bounty.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(bounty)

    return bounty


@router.post("/{bounty_id}/pause", response_model=BountyResponse)
def pause_bounty(bounty_id: str, db: Session = Depends(get_db)):
    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")

    if bounty.status != BountyStatus.ASSIGNED:
        raise HTTPException(status_code=400, detail="Bounty is not assigned")

    bounty.status = BountyStatus.PAUSED
    bounty.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(bounty)

    return bounty


@router.post("/{bounty_id}/resume", response_model=BountyResponse)
def resume_bounty(bounty_id: str, db: Session = Depends(get_db)):
    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")

    if bounty.status != BountyStatus.PAUSED:
        raise HTTPException(status_code=400, detail="Bounty is not paused")

    bounty.status = BountyStatus.ASSIGNED
    bounty.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(bounty)

    return bounty
