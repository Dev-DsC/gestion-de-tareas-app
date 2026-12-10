"""Consistent JSON error format: {"error": {"code", "message", "details"?}}."""

from flask import Flask, jsonify
from flask_limiter.errors import RateLimitExceeded
from flask_wtf.csrf import CSRFError
from pydantic import ValidationError
from werkzeug.exceptions import HTTPException

STATUS_CODES = {
    400: "bad_request",
    401: "unauthorized",
    403: "forbidden",
    404: "not_found",
    405: "method_not_allowed",
    409: "conflict",
    413: "payload_too_large",
    415: "unsupported_media_type",
    422: "validation_error",
    429: "rate_limited",
}


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str, details: dict | None = None):
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.details = details


def error_response(status: int, code: str, message: str, details: dict | None = None):
    body: dict = {"code": code, "message": message}
    if details:
        body["details"] = details
    return jsonify({"error": body}), status


def validation_details(exc: ValidationError) -> dict[str, str]:
    details: dict[str, str] = {}
    for err in exc.errors():
        field = ".".join(str(p) for p in err["loc"]) or "_"
        if err["type"] == "extra_forbidden":
            message = "Unknown field"
        else:
            message = str(err["msg"]).removeprefix("Value error, ")
        details.setdefault(field, message)
    return details


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(ApiError)
    def _api_error(exc: ApiError):
        return error_response(exc.status, exc.code, exc.message, exc.details)

    @app.errorhandler(ValidationError)
    def _validation(exc: ValidationError):
        return error_response(
            422, "validation_error", "Request validation failed", validation_details(exc)
        )

    @app.errorhandler(CSRFError)
    def _csrf(exc: CSRFError):
        return error_response(403, "csrf_error", "Missing or invalid CSRF token")

    @app.errorhandler(RateLimitExceeded)
    def _rate(exc: RateLimitExceeded):
        return error_response(429, "rate_limited", "Too many requests, try again later")

    @app.errorhandler(HTTPException)
    def _http(exc: HTTPException):
        status = exc.code or 500
        code = STATUS_CODES.get(status, "http_error")
        message = "Resource not found" if status == 404 else (exc.description or exc.name)
        return error_response(status, code, message)

    @app.errorhandler(Exception)
    def _unhandled(exc: Exception):
        app.logger.exception("Unhandled error")
        return error_response(500, "internal_error", "Internal server error")
