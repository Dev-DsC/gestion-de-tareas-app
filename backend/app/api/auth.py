from flask import Blueprint, current_app, g, jsonify, session
from flask_login import current_user, login_required, login_user, logout_user
from flask_wtf.csrf import generate_csrf

from ..errors import ApiError
from ..extensions import limiter
from ..schemas import LoginIn, RegisterIn, UserOut
from ..services import auth as auth_service
from .utils import json_body

bp = Blueprint("auth", __name__)


def _fresh_csrf_token() -> str:
    # The session was just replaced, so the old token (and any cached copy) is invalid.
    g.pop("csrf_token", None)
    return generate_csrf()


def _start_session(user):
    session.clear()
    login_user(user, remember=False)
    session.permanent = True


def _user_payload(user) -> dict:
    return {
        "user": UserOut.model_validate(user).model_dump(mode="json"),
        "csrf_token": _fresh_csrf_token(),
    }


@bp.get("/csrf")
def csrf_token():
    return jsonify({"csrf_token": generate_csrf()})


@bp.post("/register")
@limiter.limit(lambda: current_app.config["REGISTER_RATE_LIMIT"])
def register():
    data = json_body(RegisterIn)
    user = auth_service.register_user(data.email, data.password)
    _start_session(user)
    return jsonify(_user_payload(user)), 201


@bp.post("/login")
@limiter.limit(lambda: current_app.config["LOGIN_RATE_LIMIT"])
def login():
    data = json_body(LoginIn)
    user = auth_service.authenticate(data.email, data.password)
    if user is None:
        raise ApiError(401, "invalid_credentials", "Invalid email or password")
    _start_session(user)
    return jsonify(_user_payload(user))


@bp.post("/logout")
def logout():
    logout_user()
    session.clear()
    return jsonify({"csrf_token": _fresh_csrf_token()})


@bp.get("/me")
@login_required
def me():
    return jsonify({"user": UserOut.model_validate(current_user).model_dump(mode="json")})
