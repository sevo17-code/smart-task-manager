from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_active_user
from app.crud.category import get_category_for_user
from app.crud.task import create_task, delete_task, get_task_for_user, get_tasks_for_user, update_task
from app.db.database import get_db
from app.models.task import TaskStatus
from app.models.user import User as UserModel
from app.schemas.task import OrderType, SortByType, Task, TaskCreate, TaskUpdate

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.post("", response_model=Task, status_code=status.HTTP_201_CREATED)
def create_new_task(
    task_in: TaskCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
) -> Task:
    if task_in.category_id is not None:
        category = get_category_for_user(db, task_in.category_id, current_user.id)
        if category is None:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid category_id")
    return create_task(db, current_user.id, task_in)


@router.get("", response_model=list[Task])
def list_tasks(
    status_filter: TaskStatus | None = Query(default=None, alias="status"),
    category_id: int | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=200),
    sort_by: SortByType = Query(default="created_at"),
    order: OrderType = Query(default="desc"),
    search: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
) -> list[Task]:
    return get_tasks_for_user(
        db=db,
        user_id=current_user.id,
        status=status_filter,
        category_id=category_id,
        skip=skip,
        limit=limit,
        sort_by=sort_by,
        order=order,
        search=search,
    )


@router.get("/{task_id}", response_model=Task)
def read_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
) -> Task:
    task = get_task_for_user(db, task_id, current_user.id)
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


@router.put("/{task_id}", response_model=Task)
def edit_task(
    task_id: int,
    task_in: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
) -> Task:
    task = get_task_for_user(db, task_id, current_user.id)
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    if task_in.category_id is not None:
        category = get_category_for_user(db, task_in.category_id, current_user.id)
        if category is None:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid category_id")

    return update_task(db, task, task_in)


@router.delete("/{task_id}")
def remove_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
) -> dict[str, str]:
    task = get_task_for_user(db, task_id, current_user.id)
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    delete_task(db, task)
    return {"message": "Task deleted successfully"}

