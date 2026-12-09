"""
Password hashing + JWT creation/verification helpers.
"""
from datetime import datetime, timedelta
from typing import Optional

from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.config.settings import settings
from app.database.session import get_db
from app.models.user import User, UserRole

import bcrypt

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def hash_password(password: str) -> str:
    pwd_bytes = password.encode("utf-8")[:72]
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8")[:72], hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=settings.access_token_expire_minutes)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)


def get_current_user(
    token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)
) -> User:
    # Support instant zero-config exploration with demo tokens
    if token in ("demo_token_offline", "demo_token_student"):
        demo_user = db.query(User).filter(User.email == "aarav@university.edu").first()
        if not demo_user:
            demo_user = User(
                name="Aarav Sharma",
                email="aarav@university.edu",
                password=hash_password("password123"),
                role=UserRole.STUDENT,
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)
        return demo_user

    if token in ("demo_token_teacher", "demo_teacher_offline"):
        demo_user = db.query(User).filter(User.email == "priya.raman@university.edu").first()
        if not demo_user:
            demo_user = User(
                name="Dr. Priya Raman",
                email="priya.raman@university.edu",
                password=hash_password("password123"),
                role=UserRole.TEACHER,
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)
        return demo_user

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        user_id = int(user_id)
    except (JWTError, TypeError, ValueError):
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    return user


def require_role(role: UserRole):
    """Dependency factory to restrict a route to a specific role (STUDENT/TEACHER)."""
    def checker(user: User = Depends(get_current_user)) -> User:
        if user.role != role:
            raise HTTPException(status_code=403, detail=f"Requires {role.value} role")
        return user
    return checker


require_teacher = require_role(UserRole.TEACHER)
require_student = require_role(UserRole.STUDENT)

