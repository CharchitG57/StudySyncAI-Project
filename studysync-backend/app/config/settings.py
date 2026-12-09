"""Central application configuration.

Paths are resolved relative to the backend project so the app behaves the same
whether it is started from backend/, the repository root, or an IDE.
"""
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    database_url: str = f"sqlite:///{(BACKEND_DIR / 'database' / 'studysync.db').as_posix()}"

    secret_key: str = "dev-secret-key-change-me"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    ollama_host: str = "http://localhost:11434"
    ollama_model: str = "llama3.1"
    ollama_embed_model: str = "nomic-embed-text"

    chroma_persist_dir: str = str(BACKEND_DIR / "chroma_db")
    upload_dir: str = str(BACKEND_DIR / "uploads")
    max_upload_size_mb: int = 20

    # A registration code can optionally be required for teacher accounts.
    # Leave empty to preserve the original demo behaviour.
    teacher_registration_code: str = ""

    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", extra="ignore")


settings = Settings()


def _resolve_backend_path(value: str) -> str:
    path = Path(value)
    return str(path if path.is_absolute() else (BACKEND_DIR / path).resolve())


settings.chroma_persist_dir = _resolve_backend_path(settings.chroma_persist_dir)
settings.upload_dir = _resolve_backend_path(settings.upload_dir)
