"""
Importing app.models (or any submodule within it) must register every ORM
model with the shared Base, since SQLAlchemy resolves relationship() string
references lazily against the mapper registry. Without this, importing e.g.
app.models.quiz on its own can raise InvalidRequestError for relationships
that point at a model (like QuestionPaper) nobody imported yet.
"""
from app.models.user import User, UserRole  # noqa: F401
from app.models.document import Document  # noqa: F401
from app.models.quiz import Quiz  # noqa: F401
from app.models.question import QuizQuestion, PaperQuestion  # noqa: F401
from app.models.question_paper import QuestionPaper  # noqa: F401
from app.models.proctor_log import ProctorLog  # noqa: F401
