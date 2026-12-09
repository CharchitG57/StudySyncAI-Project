"""
Proctoring Router — Exam Identity Verification endpoints.
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.schemas.proctor import (
    ProctorStartRequest,
    ProctorVerifyRequest,
    ProctorVerifyResponse,
    ProctorStatusResponse,
    ProctorReviewRequest,
    FlaggedAttemptOut,
)
from app.utils.security import get_current_user, require_teacher
from app.services import proctor_service

router = APIRouter(tags=["Proctoring"])


@router.post("/quiz/{quiz_id}/proctor/start", response_model=ProctorStatusResponse)
def start_exam_proctoring(
    quiz_id: int,
    payload: ProctorStartRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """
    Captures and registers student's initial reference face snapshot at exam start.
    Stores reference securely tied to this assessment session only.
    """
    try:
        quiz = proctor_service.start_proctoring(
            db=db,
            quiz_id=quiz_id,
            user=user,
            reference_snapshot=payload.reference_snapshot,
            enabled=payload.proctoring_enabled if payload.proctoring_enabled is not None else True,
        )
        return {
            "quiz_id": quiz.id,
            "proctoring_enabled": bool(quiz.proctoring_enabled),
            "status": quiz.proctoring_status,
            "consecutive_mismatches": quiz.consecutive_mismatches,
            "max_mismatches": proctor_service.MAX_CONSECUTIVE_MISMATCHES,
            "flagged_reason": quiz.flagged_reason,
            "flagged_at": quiz.flagged_at.isoformat() if quiz.flagged_at else None,
            "has_reference_snapshot": bool(quiz.reference_snapshot),
        }
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))


@router.post("/quiz/{quiz_id}/proctor/verify", response_model=ProctorVerifyResponse)
def verify_exam_frame(
    quiz_id: int,
    payload: ProctorVerifyRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """
    Periodically called (every 20-30s) during exam to compare current webcam frame
    with the student's initial reference snapshot.
    If mismatch or absence persists for > threshold checks, terminates the exam immediately.
    """
    try:
        return proctor_service.verify_frame(
            db=db,
            quiz_id=quiz_id,
            user=user,
            frame_snapshot=payload.frame_snapshot,
            is_sim_mismatch=bool(payload.is_simulation_mismatch),
            is_sim_no_face=bool(payload.is_simulation_no_face),
            is_answer_attempt=bool(payload.is_answer_attempt),
            reason_override=payload.reason,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))


@router.get("/quiz/{quiz_id}/proctor/status", response_model=ProctorStatusResponse)
def get_exam_proctor_status(
    quiz_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Returns current identity verification status for the student's attempt."""
    try:
        return proctor_service.get_proctor_status(db=db, quiz_id=quiz_id, user=user)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/quiz/{quiz_id}/proctor/flag", response_model=ProctorVerifyResponse)
def flag_exam_attempt(
    quiz_id: int,
    payload: ProctorVerifyRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Explicitly triggers cheating violation termination."""
    try:
        reason = payload.reason or "Cheating in the assessment: Unauthorized person attempted to answer quiz questions."
        return proctor_service.flag_cheating(
            db=db,
            quiz_id=quiz_id,
            user=user,
            frame_snapshot=payload.frame_snapshot or "",
            reason=reason,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


# -------------------------------------------------------------------------
# Teacher / Admin Dashboard Proctor Review Endpoints
# -------------------------------------------------------------------------
@router.get("/teacher/proctor/flagged-attempts", response_model=List[FlaggedAttemptOut])
def list_flagged_exam_attempts(
    db: Session = Depends(get_db),
    teacher: User = Depends(require_teacher),
):
    """Lists all exam attempts flagged for identity mismatches or unverified presence."""
    return proctor_service.list_flagged_attempts(db)


@router.post("/teacher/proctor/review/{quiz_id}")
def review_exam_violation(
    quiz_id: int,
    payload: ProctorReviewRequest,
    db: Session = Depends(get_db),
    teacher: User = Depends(require_teacher),
):
    """Instructor review action: UPHOLD violation or DISMISS flag to permit retake."""
    try:
        quiz = proctor_service.review_flagged_attempt(
            db=db, quiz_id=quiz_id, action=payload.action, notes=payload.notes
        )
        return {
            "quiz_id": quiz.id,
            "status": quiz.proctoring_status,
            "flagged_reason": quiz.flagged_reason,
            "message": f"Review action '{payload.action}' successfully applied.",
        }
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
