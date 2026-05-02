from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate


def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.get(User, user_id)


def get_user_by_username(db: Session, username: str) -> User | None:
    return db.scalar(select(User).where(User.username == username))


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == email))


def get_user_by_email_or_username(db: Session, identifier: str) -> User | None:
    return db.scalar(select(User).where(or_(User.email == identifier, User.username == identifier)))


def create_user(db: Session, user_in: UserCreate) -> User:
    user = User(
        username=user_in.username,
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        is_active=user_in.is_active,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def update_user(db: Session, db_user: User, user_in: UserUpdate) -> User:
    updates = user_in.model_dump(exclude_unset=True)
    if "password" in updates and updates["password"]:
        updates["hashed_password"] = get_password_hash(updates.pop("password"))

    for key, value in updates.items():
        setattr(db_user, key, value)

    db.commit()
    db.refresh(db_user)
    return db_user

