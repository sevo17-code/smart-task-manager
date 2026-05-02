from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_active_user
from app.crud.category import (
    create_category,
    delete_category,
    get_categories_for_user,
    get_category_for_user,
    update_category,
)
from app.db.database import get_db
from app.models.user import User as UserModel
from app.schemas.category import Category, CategoryCreate, CategoryUpdate

router = APIRouter(prefix="/categories", tags=["categories"])


@router.post("", response_model=Category, status_code=status.HTTP_201_CREATED)
def create_new_category(
    category_in: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
) -> Category:
    return create_category(db, current_user.id, category_in)


@router.get("", response_model=list[Category])
def list_categories(
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
) -> list[Category]:
    return get_categories_for_user(db, current_user.id)


@router.put("/{category_id}", response_model=Category)
def edit_category(
    category_id: int,
    category_in: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
) -> Category:
    category = get_category_for_user(db, category_id, current_user.id)
    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    return update_category(db, category, category_in)


@router.delete("/{category_id}")
def remove_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
) -> dict[str, str]:
    category = get_category_for_user(db, category_id, current_user.id)
    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    delete_category(db, category)
    return {"message": "Category deleted successfully"}

