from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryUpdate


def get_categories_for_user(db: Session, user_id: int) -> list[Category]:
    statement = select(Category).where(Category.owner_id == user_id).order_by(Category.name.asc())
    return list(db.scalars(statement))


def get_category_for_user(db: Session, category_id: int, user_id: int) -> Category | None:
    return db.scalar(select(Category).where(Category.id == category_id, Category.owner_id == user_id))


def create_category(db: Session, user_id: int, category_in: CategoryCreate) -> Category:
    category = Category(name=category_in.name, owner_id=user_id)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


def update_category(db: Session, db_category: Category, category_in: CategoryUpdate) -> Category:
    db_category.name = category_in.name
    db.commit()
    db.refresh(db_category)
    return db_category


def delete_category(db: Session, db_category: Category) -> None:
    db.delete(db_category)
    db.commit()

