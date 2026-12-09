"""
Business logic for registration and login, kept out of the API route handlers.
"""
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate
from app.utils.security import hash_password, verify_password, create_access_token
from app.models.user import UserRole
from app.config.settings import settings


def register_user(db: Session, user_in: UserCreate) -> User:
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise ValueError("Email already registered")

    if user_in.role == UserRole.TEACHER and settings.teacher_registration_code:
        if user_in.teacher_registration_code != settings.teacher_registration_code:
            raise ValueError("A valid teacher registration code is required")
    elif user_in.role == UserRole.TEACHER and not settings.teacher_registration_code:
        # Demo-friendly default: teacher registration remains open unless a code is configured.
        pass

    user = User(
        name=user_in.name,
        email=user_in.email,
        password=hash_password(user_in.password),
        role=user_in.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User:
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.password):
        raise ValueError("Incorrect email or password")
    return user


def create_token_for_user(user: User) -> str:
    return create_access_token(data={"sub": str(user.id), "role": user.role.value})
