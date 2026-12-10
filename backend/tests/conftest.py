import pytest

from app import create_app
from app.extensions import db, limiter

PASSWORD = "correct-horse-battery"


class ApiClient:
    """Test client that behaves like the SPA: fetches a CSRF token and sends it back."""

    def __init__(self, flask_client):
        self.http = flask_client
        self.token: str | None = None

    def refresh_csrf(self) -> str:
        self.token = self.http.get("/api/auth/csrf").get_json()["csrf_token"]
        return self.token

    def _headers(self, with_csrf: bool) -> dict:
        if with_csrf and self.token is None:
            self.refresh_csrf()
        return {"X-CSRFToken": self.token} if with_csrf and self.token else {}

    def _send(self, method: str, url: str, with_csrf: bool = True, **kwargs):
        headers = {**self._headers(with_csrf), **kwargs.pop("headers", {})}
        resp = getattr(self.http, method)(url, headers=headers, **kwargs)
        body = resp.get_json(silent=True)
        if isinstance(body, dict) and "csrf_token" in body:
            self.token = body["csrf_token"]
        return resp

    def get(self, url, **kw):
        return self._send("get", url, with_csrf=False, **kw)

    def post(self, url, json=None, **kw):
        return self._send("post", url, json=json, **kw)

    def patch(self, url, json=None, **kw):
        return self._send("patch", url, json=json, **kw)

    def delete(self, url, **kw):
        return self._send("delete", url, **kw)

    def register(self, email="alice@example.com", password=PASSWORD):
        return self.post("/api/auth/register", {"email": email, "password": password})

    def login(self, email="alice@example.com", password=PASSWORD):
        return self.post("/api/auth/login", {"email": email, "password": password})

    def create_task(self, **fields):
        return self.post("/api/tasks", {"title": "Task", **fields})


def _make_app(overrides: dict | None = None):
    app = create_app("testing", overrides)
    if app.config.get("RATELIMIT_ENABLED") is True:
        limiter.reset()
    with app.app_context():
        db.create_all()
    return app


@pytest.fixture
def app():
    app = _make_app()
    yield app
    with app.app_context():
        db.session.remove()
        db.drop_all()
        db.engine.dispose()


@pytest.fixture
def limited_app():
    app = _make_app({"RATELIMIT_ENABLED": True, "LOGIN_RATE_LIMIT": "3 per minute"})
    yield app
    with app.app_context():
        db.session.remove()
        db.drop_all()
        db.engine.dispose()


@pytest.fixture
def api(app):
    return ApiClient(app.test_client())


@pytest.fixture
def api_limited(limited_app):
    return ApiClient(limited_app.test_client())


@pytest.fixture
def alice(api):
    assert api.register("alice@example.com").status_code == 201
    return api


@pytest.fixture
def bob(app):
    client = ApiClient(app.test_client())
    assert client.register("bob@example.com").status_code == 201
    return client
