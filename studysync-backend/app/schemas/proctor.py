"""
Pydantic schemas for exam identity proctoring.
"""
from typing import Optional, List
from pydantic import BaseModel


class ProctorStartRequest(BaseModel):
    reference_snapshot: str  # Base64 data URL (e.g. data:image/jpeg;base64,...)
    proctoring_enabled: Optional[bool] = True


class ProctorVerifyRequest(BaseModel):
    frame_snapshot: str      # Base64 data URL of current webcam frame
    is_simulation_mismatch: Optional[bool] = False
    is_simulation_no_face: Optional[bool] = False
    is_answer_attempt: Optional[bool] = False
    reason: Optional[str] = None


class ProctorVerifyResponse(BaseModel):
    quiz_id: int
    face_detected: bool
    is_match: bool
    similarity: float
    consecutive_mismatches: int
    max_mismatches: int
    action: str  # "CONTINUE", "WARNING", "TERMINATE"
    status: str  # "ACTIVE", "FLAGGED_MISMATCH", "FLAGGED_NO_FACE"
    message: str


class ProctorStatusResponse(BaseModel):
    quiz_id: int
    proctoring_enabled: bool
    status: str
    consecutive_mismatches: int
    max_mismatches: int
    flagged_reason: Optional[str] = None
    flagged_at: Optional[str] = None
    has_reference_snapshot: bool


class ProctorReviewRequest(BaseModel):
    action: str  # "UPHOLD", "DISMISS"
    notes: Optional[str] = None


class FlaggedAttemptOut(BaseModel):
    quiz_id: int
    user_id: int
    student_name: str
    student_email: str
    document_title: str
    status: str
    flagged_reason: Optional[str] = None
    flagged_at: Optional[str] = None
    consecutive_mismatches: int
    reference_snapshot: Optional[str] = None
    last_snapshot: Optional[str] = None
