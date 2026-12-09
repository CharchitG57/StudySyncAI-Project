"""
Knowledge Gap Analyzer — aggregates quiz performance by topic using plain
Python arithmetic. Deliberately does NOT call the LLM: this is a factual
calculation from the student's actual answers, not something to be
"generated" or interpreted by a model.
"""
from typing import Dict, List

from sqlalchemy.orm import Session

from app.models.question import QuizQuestion
from app.models.user import User
from app.services.quiz_service import get_quiz_owned


def _status_for_percentage(pct: float) -> str:
    if pct >= 80:
        return "Strong"
    elif pct >= 60:
        return "Good"
    elif pct >= 40:
        return "Weak"
    else:
        return "Very Weak"


def analyze_knowledge_gap(db: Session, quiz_id: int, user: User) -> Dict:
    get_quiz_owned(db, quiz_id, user)  # ownership check; raises if not found/owned

    questions = db.query(QuizQuestion).filter(QuizQuestion.quiz_id == quiz_id).all()

    topic_totals: Dict[str, int] = {}
    topic_correct: Dict[str, int] = {}

    for q in questions:
        topic = q.topic or "General"
        topic_totals[topic] = topic_totals.get(topic, 0) + 1
        if q.is_correct:
            topic_correct[topic] = topic_correct.get(topic, 0) + 1

    topics: List[Dict] = []
    weak_topics: List[str] = []

    for topic, total in topic_totals.items():
        correct = topic_correct.get(topic, 0)
        pct = round((correct / total) * 100, 1) if total else 0.0
        status = _status_for_percentage(pct)
        topics.append({"topic": topic, "percentage": pct, "status": status})
        if status in ("Weak", "Very Weak"):
            weak_topics.append(topic)

    topics.sort(key=lambda t: t["percentage"])  # weakest first

    return {"quiz_id": quiz_id, "topics": topics, "weak_topics": weak_topics}
