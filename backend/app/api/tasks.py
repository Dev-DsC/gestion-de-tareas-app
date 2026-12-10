from math import ceil

from flask import Blueprint, jsonify, request
from flask_login import current_user, login_required

from ..schemas import TaskCreate, TaskOut, TaskQuery, TaskUpdate
from ..services import tasks as task_service
from .utils import json_body

bp = Blueprint("tasks", __name__)


def _out(task) -> dict:
    return TaskOut.model_validate(task).model_dump(mode="json")


@bp.get("")
@login_required
def list_tasks():
    query = TaskQuery.model_validate(request.args.to_dict())
    items, total = task_service.list_tasks(current_user.id, query)
    return jsonify(
        {
            "items": [_out(t) for t in items],
            "page": query.page,
            "per_page": query.per_page,
            "total": total,
            "pages": ceil(total / query.per_page) if total else 0,
        }
    )


@bp.get("/summary")
@login_required
def summary():
    return jsonify(task_service.summary(current_user.id))


@bp.post("")
@login_required
def create_task():
    task = task_service.create_task(current_user.id, json_body(TaskCreate))
    return jsonify(_out(task)), 201


@bp.get("/<int:task_id>")
@login_required
def get_task(task_id: int):
    return jsonify(_out(task_service.get_task(current_user.id, task_id)))


@bp.patch("/<int:task_id>")
@login_required
def update_task(task_id: int):
    task = task_service.update_task(current_user.id, task_id, json_body(TaskUpdate))
    return jsonify(_out(task))


@bp.delete("/<int:task_id>")
@login_required
def delete_task(task_id: int):
    task_service.delete_task(current_user.id, task_id)
    return "", 204
