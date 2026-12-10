from datetime import date

from sqlalchemy import Select, case, func, or_, select

from ..enums import Status
from ..errors import ApiError
from ..extensions import db
from ..models import Task
from ..schemas import TaskCreate, TaskQuery, TaskUpdate


def _like_escape(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", r"\%").replace("_", r"\_")


def _order(sort: str):
    desc = sort.startswith("-")
    name = sort.lstrip("-")
    if name == "priority":
        column = case((Task.priority == "high", 3), (Task.priority == "medium", 2), else_=1)
    else:
        column = getattr(Task, name)
    ordered = column.desc() if desc else column.asc()
    if name == "due_date":
        ordered = ordered.nulls_last()
    return [ordered, Task.id.desc()]


def _filtered(user_id: int, f: TaskQuery) -> Select:
    stmt = select(Task).where(Task.user_id == user_id)
    if f.status:
        stmt = stmt.where(Task.status == f.status.value)
    if f.priority:
        stmt = stmt.where(Task.priority == f.priority.value)
    if f.subject:
        stmt = stmt.where(Task.subject.ilike(f"%{_like_escape(f.subject)}%", escape="\\"))
    if f.due_from:
        stmt = stmt.where(Task.due_date >= f.due_from)
    if f.due_to:
        stmt = stmt.where(Task.due_date <= f.due_to)
    if f.overdue:
        stmt = stmt.where(Task.due_date < date.today(), Task.status != Status.DONE.value)
    if f.q:
        pattern = f"%{_like_escape(f.q)}%"
        stmt = stmt.where(
            or_(
                Task.title.ilike(pattern, escape="\\"),
                Task.description.ilike(pattern, escape="\\"),
                Task.subject.ilike(pattern, escape="\\"),
            )
        )
    return stmt


def list_tasks(user_id: int, f: TaskQuery) -> tuple[list[Task], int]:
    base = _filtered(user_id, f)
    total = db.session.scalar(select(func.count()).select_from(base.subquery())) or 0
    items = db.session.scalars(
        base.order_by(*_order(f.sort)).limit(f.per_page).offset((f.page - 1) * f.per_page)
    ).all()
    return list(items), total


def get_task(user_id: int, task_id: int) -> Task:
    # Ownership is part of the query: another user's task is indistinguishable from a missing one.
    task = db.session.scalar(select(Task).where(Task.id == task_id, Task.user_id == user_id))
    if task is None:
        raise ApiError(404, "not_found", "Task not found")
    return task


def create_task(user_id: int, data: TaskCreate) -> Task:
    task = Task(
        user_id=user_id,
        title=data.title,
        description=data.description,
        subject=data.subject,
        due_date=data.due_date,
        priority=data.priority.value,
        status=data.status.value,
    )
    db.session.add(task)
    db.session.commit()
    return task


def update_task(user_id: int, task_id: int, data: TaskUpdate) -> Task:
    task = get_task(user_id, task_id)
    for field in data.model_fields_set:
        value = getattr(data, field)
        setattr(task, field, getattr(value, "value", value))
    db.session.commit()
    return task


def delete_task(user_id: int, task_id: int) -> None:
    db.session.delete(get_task(user_id, task_id))
    db.session.commit()


def summary(user_id: int) -> dict:
    rows = db.session.execute(
        select(Task.status, func.count()).where(Task.user_id == user_id).group_by(Task.status)
    ).all()
    by_status = {s.value: 0 for s in Status}
    by_status.update({status: count for status, count in rows})
    overdue = (
        db.session.scalar(
            select(func.count()).where(
                Task.user_id == user_id,
                Task.due_date < date.today(),
                Task.status != Status.DONE.value,
            )
        )
        or 0
    )
    return {"total": sum(by_status.values()), "by_status": by_status, "overdue": overdue}
