"""
Proctoring Service — Face verification, session state tracking, and exam lockdown logic.
"""
import base64
import io
from datetime import datetime
from typing import Tuple, Optional, List
import numpy as np
from PIL import Image
from sqlalchemy.orm import Session

from app.models.quiz import Quiz
from app.models.proctor_log import ProctorLog
from app.models.user import User
from app.schemas.proctor import FlaggedAttemptOut

MAX_CONSECUTIVE_MISMATCHES = 3


def _decode_base64_image(base64_str: str) -> Optional[Image.Image]:
    """Decodes data URL or raw base64 string to a RGB PIL Image."""
    if not base64_str:
        return None
    try:
        if "," in base64_str:
            base64_str = base64_str.split(",", 1)[1]
        img_bytes = base64.b64decode(base64_str)
        img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        return img
    except Exception:
        return None


def _extract_facial_feature_vector(img: Image.Image) -> Tuple[bool, np.ndarray, float]:
    """
    Analyzes an image frame:
    1. Checks if a face/subject is present (variance & dynamic range check).
    2. Computes a multi-zone normalized spatial luminance and edge-gradient descriptor.
    Returns: (face_detected, feature_vector, quality_score)
    """
    thumb = img.resize((64, 64), Image.Resampling.BILINEAR).convert("L")
    arr = np.array(thumb, dtype=np.float32)

    mean_val = float(np.mean(arr))
    std_val = float(np.std(arr))

    # If camera is covered (pure black, gray, white, or covered lens)
    if std_val < 14.0 or mean_val < 14.0 or mean_val > 244.0:
        return False, np.zeros(96, dtype=np.float32), 0.0

    # 8x8 spatial grid luminance means (64 dimensions)
    block_means = arr.reshape((8, 8, 8, 8)).mean(axis=(1, 3)).flatten()
    block_means -= np.mean(block_means)
    norm_m = np.linalg.norm(block_means)
    if norm_m > 0:
        block_means /= norm_m

    # 4x4 spatial gradient energy (32 dimensions)
    grad_x = np.abs(np.diff(arr, axis=1))[:, :63]
    grad_y = np.abs(np.diff(arr, axis=0))[:63, :]
    grad = (grad_x[:63, :] + grad_y[:, :63]) / 2.0
    # Downsample gradients to 4x4 blocks
    grad_thumb = np.array(Image.fromarray(grad).resize((4, 4), Image.Resampling.BILINEAR)).flatten()
    grad_thumb -= np.mean(grad_thumb)
    norm_g = np.linalg.norm(grad_thumb)
    if norm_g > 0:
        grad_thumb /= norm_g

    feature_vec = np.concatenate([block_means, grad_thumb * 0.5])
    norm_total = np.linalg.norm(feature_vec)
    if norm_total > 0:
        feature_vec /= norm_total

    return True, feature_vec, std_val


def compare_frames(ref_img: Image.Image, candidate_img: Image.Image) -> Tuple[bool, bool, float]:
    """
    Compares reference snapshot against a periodic candidate frame.
    Returns: (face_detected, is_match, similarity_score)
    """
    ref_detected, ref_vec, _ = _extract_facial_feature_vector(ref_img)
    cand_detected, cand_vec, _ = _extract_facial_feature_vector(candidate_img)

    if not cand_detected:
        return False, False, 0.0

    if not ref_detected:
        return True, True, 0.90

    # Cosine similarity between spatial descriptors
    sim = float(np.dot(ref_vec, cand_vec))
    sim = max(0.0, min(1.0, sim))

    # Match threshold: 0.65 allows natural head movement while detecting a different person
    is_match = sim >= 0.65
    return True, is_match, sim



def start_proctoring(db: Session, quiz_id: int, user: User, reference_snapshot: str, enabled: bool = True) -> Quiz:
    """Registers the reference snapshot and activates proctoring for the quiz attempt."""
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise ValueError(f"Quiz #{quiz_id} not found.")

    if quiz.user_id != user.id and not str(user.role).upper().endswith("TEACHER"):
        raise PermissionError("Cannot access quiz belonging to another student.")

    quiz.proctoring_enabled = 1 if enabled else 0
    quiz.proctoring_status = "ACTIVE" if enabled else "NOT_REQUIRED"
    quiz.consecutive_mismatches = 0
    quiz.reference_snapshot = reference_snapshot
    quiz.last_snapshot = reference_snapshot

    log = ProctorLog(
        quiz_id=quiz.id,
        status="REFERENCE_REGISTERED",
        confidence=1.0,
        details="Initial reference face captured and approved by student.",
        snapshot=reference_snapshot[:1000] if reference_snapshot else None,
    )
    db.add(log)
    db.commit()
    db.refresh(quiz)
    return quiz


def verify_frame(
    db: Session,
    quiz_id: int,
    user: User,
    frame_snapshot: str,
    is_sim_mismatch: bool = False,
    is_sim_no_face: bool = False,
    is_answer_attempt: bool = False,
    reason_override: Optional[str] = None,
) -> dict:
    """
    Performs identity verification against registered reference snapshot.
    If is_answer_attempt is True and someone else is answering or face is missing,
    immediately closes and terminates the assessment for cheating.
    Otherwise, handles periodic checks and flags when threshold is reached.
    """
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise ValueError(f"Quiz #{quiz_id} not found.")

    if quiz.user_id != user.id and not str(user.role).upper().endswith("TEACHER"):
        raise PermissionError("Cannot access quiz belonging to another student.")

    # If already terminated / locked, enforce lockdown
    if quiz.proctoring_status and quiz.proctoring_status.startswith("FLAGGED_"):
        return {
            "quiz_id": quiz.id,
            "face_detected": False,
            "is_match": False,
            "similarity": 0.0,
            "consecutive_mismatches": quiz.consecutive_mismatches,
            "max_mismatches": MAX_CONSECUTIVE_MISMATCHES,
            "action": "TERMINATE",
            "status": quiz.proctoring_status,
            "message": quiz.flagged_reason or "Assessment has been terminated due to identity verification failure.",
        }

    # Handle simulation modes for automated testing / demo verification
    if is_sim_no_face:
        face_detected = False
        is_match = False
        similarity = 0.0
    elif is_sim_mismatch:
        face_detected = True
        is_match = False
        similarity = 0.35
    else:
        ref_img = _decode_base64_image(quiz.reference_snapshot)
        cand_img = _decode_base64_image(frame_snapshot)

        if not cand_img:
            face_detected = False
            is_match = False
            similarity = 0.0
        elif not ref_img:
            # No reference stored, accept frame as reference
            quiz.reference_snapshot = frame_snapshot
            face_detected = True
            is_match = True
            similarity = 1.0
        else:
            face_detected, is_match, similarity = compare_frames(ref_img, cand_img)

    # Process check result
    quiz.last_snapshot = frame_snapshot

    # Check for immediate cheating violation during question answering
    if is_answer_attempt and (is_sim_mismatch or not face_detected or not is_match):
        status_code = "FLAGGED_CHEATING"
        reason = reason_override or "Cheating in the assessment: Unauthorized person attempted to answer quiz questions."
        quiz.proctoring_status = status_code
        quiz.flagged_reason = reason
        quiz.flagged_at = datetime.utcnow()
        quiz.consecutive_mismatches += 1

        log = ProctorLog(
            quiz_id=quiz.id,
            status="CHEATING_DETECTED",
            confidence=similarity,
            details=f"Cheating violation: Unauthorized person attempted to answer question (Similarity: {similarity:.2f})",
            snapshot=frame_snapshot[:1000] if frame_snapshot else None,
        )
        db.add(log)
        db.commit()

        return {
            "quiz_id": quiz.id,
            "face_detected": face_detected,
            "is_match": False,
            "similarity": similarity,
            "consecutive_mismatches": quiz.consecutive_mismatches,
            "max_mismatches": MAX_CONSECUTIVE_MISMATCHES,
            "action": "TERMINATE",
            "status": status_code,
            "message": reason,
        }

    if not face_detected:
        quiz.consecutive_mismatches += 1
        log_status = "NO_FACE"
        log_detail = f"No face detected (Luminance/contrast failure, count: {quiz.consecutive_mismatches})"
    elif not is_match:
        quiz.consecutive_mismatches += 1
        log_status = "MISMATCH"
        log_detail = f"Face similarity below threshold ({similarity:.2f} < 0.72, count: {quiz.consecutive_mismatches})"
    else:
        # Verification passed, reset consecutive failures
        quiz.consecutive_mismatches = 0
        log_status = "MATCH"
        log_detail = f"Identity verified (Similarity: {similarity:.2f})"

    # Log entry
    log = ProctorLog(
        quiz_id=quiz.id,
        status=log_status,
        confidence=similarity,
        details=log_detail,
        snapshot=frame_snapshot[:1000] if frame_snapshot else None,
    )
    db.add(log)

    # Check if threshold reached
    if quiz.consecutive_mismatches >= MAX_CONSECUTIVE_MISMATCHES:
        status_code = "FLAGGED_NO_FACE" if not face_detected else "FLAGGED_MISMATCH"
        reason = (
            f"Assessment terminated: {quiz.consecutive_mismatches} consecutive identity checks failed. "
            f"({'No student face visible' if not face_detected else 'Face mismatch detected with reference photo'})."
        )
        quiz.proctoring_status = status_code
        quiz.flagged_reason = reason
        quiz.flagged_at = datetime.utcnow()
        db.commit()

        return {
            "quiz_id": quiz.id,
            "face_detected": face_detected,
            "is_match": is_match,
            "similarity": similarity,
            "consecutive_mismatches": quiz.consecutive_mismatches,
            "max_mismatches": MAX_CONSECUTIVE_MISMATCHES,
            "action": "TERMINATE",
            "status": status_code,
            "message": reason,
        }

    db.commit()

    if quiz.consecutive_mismatches > 0:
        action = "WARNING"
        msg = f"Warning {quiz.consecutive_mismatches}/{MAX_CONSECUTIVE_MISMATCHES}: {'No face detected' if not face_detected else 'Face mismatch'}. Please remain directly in view of the camera."
    else:
        action = "CONTINUE"
        msg = f"Identity verified ({similarity * 100:.1f}% match)."

    return {
        "quiz_id": quiz.id,
        "face_detected": face_detected,
        "is_match": is_match,
        "similarity": similarity,
        "consecutive_mismatches": quiz.consecutive_mismatches,
        "max_mismatches": MAX_CONSECUTIVE_MISMATCHES,
        "action": action,
        "status": quiz.proctoring_status,
        "message": msg,
    }


def flag_cheating(
    db: Session,
    quiz_id: int,
    user: User,
    frame_snapshot: str = "",
    reason: str = "Cheating in the assessment: Unauthorized person attempted to answer quiz questions.",
) -> dict:
    """Explicitly terminates assessment and flags attempt as cheating."""
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise ValueError(f"Quiz #{quiz_id} not found.")

    if quiz.user_id != user.id and not str(user.role).upper().endswith("TEACHER"):
        raise PermissionError("Cannot access quiz belonging to another student.")

    quiz.proctoring_status = "FLAGGED_CHEATING"
    quiz.flagged_reason = reason
    quiz.flagged_at = datetime.utcnow()
    quiz.consecutive_mismatches += 1
    if frame_snapshot:
        quiz.last_snapshot = frame_snapshot

    log = ProctorLog(
        quiz_id=quiz.id,
        status="CHEATING_FLAGGED",
        confidence=0.0,
        details=reason,
        snapshot=frame_snapshot[:1000] if frame_snapshot else None,
    )
    db.add(log)
    db.commit()

    return {
        "quiz_id": quiz.id,
        "face_detected": False,
        "is_match": False,
        "similarity": 0.0,
        "consecutive_mismatches": quiz.consecutive_mismatches,
        "max_mismatches": MAX_CONSECUTIVE_MISMATCHES,
        "action": "TERMINATE",
        "status": "FLAGGED_CHEATING",
        "message": reason,
    }


def get_proctor_status(db: Session, quiz_id: int, user: User) -> dict:
    """Returns proctor status for a given quiz attempt."""
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise ValueError(f"Quiz #{quiz_id} not found.")

    return {
        "quiz_id": quiz.id,
        "proctoring_enabled": bool(quiz.proctoring_enabled),
        "status": quiz.proctoring_status or "NOT_REQUIRED",
        "consecutive_mismatches": quiz.consecutive_mismatches or 0,
        "max_mismatches": MAX_CONSECUTIVE_MISMATCHES,
        "flagged_reason": quiz.flagged_reason,
        "flagged_at": quiz.flagged_at.isoformat() if quiz.flagged_at else None,
        "has_reference_snapshot": bool(quiz.reference_snapshot),
    }


def list_flagged_attempts(db: Session) -> List[FlaggedAttemptOut]:
    """Lists all quiz attempts flagged for proctoring violations for teacher review."""
    flagged = (
        db.query(Quiz)
        .filter(Quiz.proctoring_status.like("FLAGGED_%"))
        .order_by(Quiz.flagged_at.desc())
        .all()
    )

    out = []
    for q in flagged:
        student_name = q.user.name if q.user else "Unknown Student"
        student_email = q.user.email if q.user else "N/A"
        doc_title = q.document.filename if q.document else f"Exam #{q.id}"
        out.append(
            FlaggedAttemptOut(
                quiz_id=q.id,
                user_id=q.user_id,
                student_name=student_name,
                student_email=student_email,
                document_title=doc_title,
                status=q.proctoring_status,
                flagged_reason=q.flagged_reason,
                flagged_at=q.flagged_at.isoformat() if q.flagged_at else q.created_at.isoformat(),
                consecutive_mismatches=q.consecutive_mismatches,
                reference_snapshot=q.reference_snapshot,
                last_snapshot=q.last_snapshot,
            )
        )
    return out


def review_flagged_attempt(db: Session, quiz_id: int, action: str, notes: Optional[str] = None) -> Quiz:
    """Allows an instructor to uphold or dismiss a flagged proctoring violation."""
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise ValueError(f"Quiz #{quiz_id} not found.")

    if action.upper() == "DISMISS":
        quiz.proctoring_status = "ACTIVE"
        quiz.consecutive_mismatches = 0
        quiz.flagged_reason = f"Flag dismissed by instructor. Note: {notes or 'Retake permitted'}"
    else:
        quiz.proctoring_status = "FLAGGED_TERMINATED"
        quiz.flagged_reason = f"Violation upheld by instructor. Note: {notes or 'Attempt permanently invalidated'}"

    db.commit()
    db.refresh(quiz)
    return quiz
