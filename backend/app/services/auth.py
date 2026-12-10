import contextlib

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from flask import current_app
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from ..errors import ApiError
from ..extensions import db
from ..models import User


def _hasher() -> PasswordHasher:
    ext = current_app.extensions
    if "taskcampus_hasher" not in ext:
        hasher = PasswordHasher(**current_app.config["ARGON2_PARAMS"])
        ext["taskcampus_hasher"] = hasher
        # Used to spend the same time on unknown emails as on wrong passwords.
        ext["taskcampus_dummy_hash"] = hasher.hash("not-a-real-password")
    return ext["taskcampus_hasher"]


def register_user(email: str, password: str) -> User:
    hasher = _hasher()
    if db.session.scalar(select(User.id).where(User.email == email)):
        raise ApiError(409, "email_taken", "An account with this email already exists")
    user = User(email=email, password_hash=hasher.hash(password))
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        raise ApiError(409, "email_taken", "An account with this email already exists") from None
    return user


def authenticate(email: str, password: str) -> User | None:
    hasher = _hasher()
    user = db.session.scalar(select(User).where(User.email == email))
    if user is None:
        with contextlib.suppress(VerificationError):
            hasher.verify(current_app.extensions["taskcampus_dummy_hash"], password)
        return None
    try:
        hasher.verify(user.password_hash, password)
    except (VerificationError, InvalidHashError):
        return None
    if hasher.check_needs_rehash(user.password_hash):
        user.password_hash = hasher.hash(password)
        db.session.commit()
    return user
