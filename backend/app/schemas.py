"""Pydantic v2 schemas. Only the fields listed here can ever reach the database."""

from datetime import date, datetime
from typing import Annotated, Literal, Self

from email_validator import EmailNotValidError, validate_email
from pydantic import (
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    StringConstraints,
    field_validator,
    model_validator,
)

from .enums import Priority, Status


def _strict_iso_date(value: object) -> object:
    if value is None or isinstance(value, date):
        return value
    if not isinstance(value, str):
        raise ValueError("Must be an ISO date string (YYYY-MM-DD)")
    try:
        return date.fromisoformat(value)
    except ValueError as exc:
        raise ValueError("Must be a valid ISO date (YYYY-MM-DD)") from exc


IsoDate = Annotated[date, BeforeValidator(_strict_iso_date)]
Trimmed = StringConstraints(strip_whitespace=True)


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Credentials(StrictModel):
    email: str
    password: str = Field(max_length=128)

    @field_validator("email")
    @classmethod
    def _normalize_email(cls, value: str) -> str:
        try:
            result = validate_email(value, check_deliverability=False)
        except EmailNotValidError as exc:
            raise ValueError("Enter a valid email address") from exc
        return result.normalized.lower()


class RegisterIn(Credentials):
    password: str = Field(min_length=10, max_length=128)


class LoginIn(Credentials):
    # No minimum length on login: it must not reveal the password policy or errors early.
    password: str = Field(min_length=1, max_length=128)


class TaskCreate(StrictModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=2000)
    subject: str = Field(default="", max_length=100)
    due_date: IsoDate | None = None
    priority: Priority = Priority.MEDIUM
    status: Status = Status.TODO


class TaskUpdate(StrictModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    subject: str | None = Field(default=None, max_length=100)
    due_date: IsoDate | None = None
    priority: Priority | None = None
    status: Status | None = None

    @model_validator(mode="after")
    def _not_empty(self) -> Self:
        if not self.model_fields_set:
            raise ValueError("Provide at least one field to update")
        for required in ("title", "description", "subject", "priority", "status"):
            if required in self.model_fields_set and getattr(self, required) is None:
                raise ValueError(f"{required} cannot be null")
        return self


SortField = Literal[
    "created_at", "-created_at", "due_date", "-due_date", "priority", "-priority", "title", "-title"
]


class TaskQuery(StrictModel):
    status: Status | None = None
    priority: Priority | None = None
    subject: str | None = Field(default=None, max_length=100)
    due_from: IsoDate | None = None
    due_to: IsoDate | None = None
    overdue: bool | None = None
    q: str | None = Field(default=None, max_length=100)
    sort: SortField = "-created_at"
    page: int = Field(default=1, ge=1, le=100_000)
    per_page: int = Field(default=10, ge=1, le=100)

    @model_validator(mode="after")
    def _range(self) -> Self:
        if self.due_from and self.due_to and self.due_from > self.due_to:
            raise ValueError("due_from must not be after due_to")
        return self


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    subject: str
    due_date: date | None
    priority: Priority
    status: Status
    created_at: datetime
    updated_at: datetime


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    created_at: datetime
