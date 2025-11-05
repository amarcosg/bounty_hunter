from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models.models import Solution, Bounty, Review, BountyStatus, Attachment
from pydantic import BaseModel
from datetime import datetime
import uuid
from services.file_service import save_upload_file

router = APIRouter(tags=["solutions"])


class SolutionResponse(BaseModel):
    id: str
    bounty_id: str
    hunter_id: str
    explanation: str
    merge_request_url: Optional[str]
    tested_and_working: bool
    submitted_at: datetime
    attachments: List[dict]

    class Config:
        from_attributes = True


class ReviewRequest(BaseModel):
    status: str  # approved, needs_adjustments, rejected
    feedback: Optional[str] = None


@router.post("/bounties/{bounty_id}/solutions", response_model=SolutionResponse)
async def submit_solution(
    bounty_id: str,
    hunter_id: str = Form(...),
    explanation: str = Form(...),
    merge_request_url: Optional[str] = Form(None),
    tested_and_working: bool = Form(...),
    attachments: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")

    if bounty.status != BountyStatus.ASSIGNED:
        raise HTTPException(status_code=400, detail="Bounty is not assigned")

    solution_id = str(uuid.uuid4())

    solution = Solution(
        id=solution_id,
        bounty_id=bounty_id,
        hunter_id=hunter_id,
        explanation=explanation,
        merge_request_url=merge_request_url,
        tested_and_working=tested_and_working,
    )

    db.add(solution)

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
                solution_id=solution_id,
            )
            db.add(attachment)

    # Update bounty status
    bounty.status = BountyStatus.REVIEWING
    bounty.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(solution)

    return solution


@router.get("/bounties/{bounty_id}/solutions", response_model=List[SolutionResponse])
def get_solutions(bounty_id: str, db: Session = Depends(get_db)):
    solutions = db.query(Solution).filter(Solution.bounty_id == bounty_id).all()
    return solutions


@router.post("/bounties/{bounty_id}/solutions/{solution_id}/review")
def review_solution(
    bounty_id: str,
    solution_id: str,
    request: ReviewRequest,
    reviewer_id: str = Form(...),
    db: Session = Depends(get_db),
):
    solution = db.query(Solution).filter(Solution.id == solution_id).first()
    if not solution:
        raise HTTPException(status_code=404, detail="Solution not found")

    bounty = db.query(Bounty).filter(Bounty.id == bounty_id).first()
    if not bounty:
        raise HTTPException(status_code=404, detail="Bounty not found")

    review = Review(
        id=str(uuid.uuid4()),
        bounty_id=bounty_id,
        solution_id=solution_id,
        reviewer_id=reviewer_id,
        status=request.status,
        feedback=request.feedback,
    )

    db.add(review)

    # Update bounty status based on review
    if request.status == "approved":
        bounty.status = BountyStatus.COMPLETED
    elif request.status == "rejected":
        bounty.status = BountyStatus.REJECTED
    else:  # needs_adjustments
        bounty.status = BountyStatus.ASSIGNED

    bounty.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(review)

    return review
