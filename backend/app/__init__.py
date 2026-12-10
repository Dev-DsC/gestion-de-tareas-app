import os

from flask import Flask
from werkzeug.middleware.proxy_fix import ProxyFix

from .api import register_blueprints
from .config import build_config, normalize_env, validate_config
from .errors import register_error_handlers
from .extensions import csrf, db, limiter, login_manager, migrate
from .security import register_security_headers


def create_app(env: str | None = None, overrides: dict | None = None) -> Flask:
    env = normalize_env(env or os.environ.get("APP_ENV"))
    app = Flask(__name__)
    cfg = build_config(env)
    cfg.update(overrides or {})
    validate_config(cfg)
    app.config.update(cfg)

    if app.config["PROXY_COUNT"] > 0:
        n = app.config["PROXY_COUNT"]
        app.wsgi_app = ProxyFix(app.wsgi_app, x_for=n, x_proto=n, x_host=n)  # type: ignore[method-assign]

    db.init_app(app)
    migrate.init_app(app, db)
    csrf.init_app(app)
    limiter.init_app(app)
    login_manager.init_app(app)
    login_manager.session_protection = "strong"

    from .models import User

    @login_manager.user_loader
    def _load_user(user_id: str):
        try:
            return db.session.get(User, int(user_id))
        except ValueError:
            return None

    @login_manager.unauthorized_handler
    def _unauthorized():
        from .errors import error_response

        return error_response(401, "unauthorized", "Authentication required")

    register_error_handlers(app)
    register_security_headers(app)
    register_blueprints(app)

    return app
