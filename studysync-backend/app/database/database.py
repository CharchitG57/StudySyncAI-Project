"""SQLAlchemy engine + declarative base."""
from pathlib import Path
from urllib.parse import urlparse

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base

from app.config.settings import BACKEND_DIR, settings


def _prepare_database_url(url: str) -> str:
    if not url.startswith("sqlite:"):
        return url
    parsed = urlparse(url)
    raw_path = parsed.path
    # sqlite:///relative.db is represented by urlparse as /relative.db, while
    # sqlite:////absolute/path.db is represented as //absolute/path.db.
    if raw_path.startswith("//"):
        db_path = Path("/" + raw_path.lstrip("/"))
    else:
        db_path = BACKEND_DIR / raw_path.lstrip("/")
    db_path.parent.mkdir(parents=True, exist_ok=True)
    return f"sqlite:///{db_path.resolve().as_posix()}"

database_url = _prepare_database_url(settings.database_url)
connect_args = {"check_same_thread": False, "timeout": 30} if database_url.startswith("sqlite:") else {}
engine = create_engine(database_url, connect_args=connect_args)
Base = declarative_base()


def init_db():
    """Create all tables on startup."""
    import app.models  # noqa: F401
    Base.metadata.create_all(bind=engine)
    if database_url.startswith("sqlite:"):
        from sqlalchemy import text
        with engine.connect() as conn:
            columns_to_add = [
                ("proctoring_enabled", "INTEGER DEFAULT 0"),
                ("proctoring_status", "VARCHAR(50) DEFAULT 'NOT_REQUIRED'"),
                ("flagged_reason", "TEXT"),
                ("flagged_at", "DATETIME"),
                ("consecutive_mismatches", "INTEGER DEFAULT 0"),
                ("reference_snapshot", "TEXT"),
                ("last_snapshot", "TEXT"),
            ]
            for col_name, col_type in columns_to_add:
                try:
                    conn.execute(text(f"ALTER TABLE quizzes ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass
