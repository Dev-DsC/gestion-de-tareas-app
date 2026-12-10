"""Configuration loaded from the environment.

APP_ENV selects the profile: development (default), testing or production.
Any other value is treated as production, so a typo cannot weaken security.
"""

import os
import secrets
from datetime import timedelta

MIN_SECRET_LENGTH = 32


def _bool(value: str | None, default: bool) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def normalize_env(value: str | None) -> str:
    value = (value or "development").strip().lower()
    return value if value in {"development", "testing"} else "production"


def build_config(env: str) -> dict:
    is_prod = env == "production"
    cfg: dict = {
        "APP_ENV": env,
        "SQLALCHEMY_DATABASE_URI": os.environ.get("DATABASE_URL", "sqlite:///taskcampus-dev.db"),
        "SQLALCHEMY_ENGINE_OPTIONS": {"pool_pre_ping": True},
        "SESSION_COOKIE_HTTPONLY": True,
        "SESSION_COOKIE_SAMESITE": "Lax",
        "SESSION_COOKIE_SECURE": _bool(os.environ.get("COOKIE_SECURE"), is_prod),
        "SESSION_COOKIE_NAME": "taskcampus_session",
        "PERMANENT_SESSION_LIFETIME": timedelta(days=7),
        "MAX_CONTENT_LENGTH": 64 * 1024,
        "WTF_CSRF_TIME_LIMIT": 60 * 60 * 8,
        "WTF_CSRF_CHECK_DEFAULT": True,
        "RATELIMIT_STORAGE_URI": os.environ.get("RATELIMIT_STORAGE_URI", "memory://"),
        "RATELIMIT_HEADERS_ENABLED": True,
        "LOGIN_RATE_LIMIT": os.environ.get("LOGIN_RATE_LIMIT", "10 per minute"),
        "REGISTER_RATE_LIMIT": os.environ.get("REGISTER_RATE_LIMIT", "5 per hour"),
        "PROXY_COUNT": int(os.environ.get("PROXY_COUNT", "0")),
        "HSTS_ENABLED": is_prod and _bool(os.environ.get("COOKIE_SECURE"), True),
        "ARGON2_PARAMS": {},
        "PASSWORD_MIN_LENGTH": 10,
    }
    secret = os.environ.get("SECRET_KEY")
    if secret:
        cfg["SECRET_KEY"] = secret
    elif env in {"development", "testing"}:
        # Ephemeral key: sessions do not survive a restart, nothing is hardcoded.
        cfg["SECRET_KEY"] = secrets.token_hex(32)
    if env == "testing":
        cfg["SQLALCHEMY_DATABASE_URI"] = os.environ.get("TEST_DATABASE_URL", "sqlite://")
        # Cheap Argon2 parameters so the test suite stays fast.
        cfg["ARGON2_PARAMS"] = {"time_cost": 1, "memory_cost": 8, "parallelism": 1}
        cfg["RATELIMIT_ENABLED"] = False
        cfg["TESTING"] = True
    return cfg


def validate_config(cfg: dict) -> None:
    if cfg["APP_ENV"] == "production":
        secret = cfg.get("SECRET_KEY")
        if not secret or len(secret) < MIN_SECRET_LENGTH:
            raise RuntimeError(
                f"SECRET_KEY must be set to at least {MIN_SECRET_LENGTH} characters in production"
            )
