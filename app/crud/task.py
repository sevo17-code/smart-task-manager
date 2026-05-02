from sqlalchemy import asc, desc, select
from sqlalchemy.orm import Session

from app.models.task import Task, TaskStatus
from app.schemas.task import OrderType, SortByType, TaskCreate, TaskUpdate


def create_task(db: Session, user_id: int, task_in: TaskCreate) -> Task:
    task = Task(owner_id=user_id, **task_in.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def get_tasks_for_user(
    db: Session,
    user_id: int,
    status: TaskStatus | None = None,
    category_id: int | None = None,
    skip: int = 0,
    limit: int = 100,
    sort_by: SortByType = "created_at",
    order: OrderType = "desc",
    search: str | None = None,
) -> list[Task]:
    statement = select(Task).where(Task.owner_id == user_id)

    if status is not None:
        statement = statement.where(Task.status == status)
    if category_id is not None:
        statement = statement.where(Task.category_id == category_id)
    if search:
        like_value = f"%{search}%"
        statement = statement.where((Task.title.ilike(like_value)) | (Task.description.ilike(like_value)))

    sort_column = getattr(Task, sort_by)
    sort_direction = asc if order == "asc" else desc
    statement = statement.order_by(sort_direction(sort_column)).offset(skip).limit(limit)

    return list(db.scalars(statement))


def get_task_for_user(db: Session, task_id: int, user_id: int) -> Task | None:
    return db.scalar(select(Task).where(Task.id == task_id, Task.owner_id == user_id))


def update_task(db: Session, db_task: Task, task_in: TaskUpdate) -> Task:
    updates = task_in.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(db_task, key, value)

    db.commit()
    db.refresh(db_task)
    return db_task


def delete_task(db: Session, db_task: Task) -> None:
    db.delete(db_task)
    db.commit()

