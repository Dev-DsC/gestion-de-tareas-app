import pytest

from app.extensions import db
from app.models import User
from tests.conftest import PASSWORD


def test_register_creates_session_and_hashes_password(api, app):
    resp = api.register("Alice@Example.com ")
    assert resp.status_code == 201
    assert resp.get_json()["user"]["email"] == "alice@example.com"
    assert "password" not in str(resp.get_json())
    assert api.get("/api/auth/me").status_code == 200
    with app.app_context():
        user = db.session.query(User).one()
        assert user.password_hash.startswith("$argon2id$")
        assert PASSWORD not in user.password_hash


def test_register_duplicate_email_is_case_insensitive(alice):
    resp = alice.register("ALICE@example.com")
    assert resp.status_code == 409
    assert resp.get_json()["error"]["code"] == "email_taken"


@pytest.mark.parametrize(
    ("email", "password", "field"),
    [
        ("alice@example.com", "short", "password"),
        ("not-an-email", PASSWORD, "email"),
        ("alice@example.com", "x" * 129, "password"),
    ],
)
def test_register_validation(api, email, password, field):
    resp = api.register(email, password)
    assert resp.status_code == 422
    body = resp.get_json()["error"]
    assert body["code"] == "validation_error"
    assert field in body["details"]


def test_register_rejects_unknown_fields(api):
    resp = api.post(
        "/api/auth/register",
        {"email": "a@example.com", "password": PASSWORD, "is_admin": True},
    )
    assert resp.status_code == 422
    assert resp.get_json()["error"]["details"]["is_admin"] == "Unknown field"


def test_login_success_and_me(api):
    api.register()
    api.post("/api/auth/logout")
    resp = api.login("ALICE@example.com")
    assert resp.status_code == 200
    me = api.get("/api/auth/me")
    assert me.get_json()["user"]["email"] == "alice@example.com"


def test_login_errors_are_identical_for_unknown_email_and_wrong_password(api):
    api.register()
    api.post("/api/auth/logout")
    wrong_password = api.login("alice@example.com", "wrong-password-123")
    unknown_email = api.login("nobody@example.com", "wrong-password-123")
    assert wrong_password.status_code == unknown_email.status_code == 401
    assert wrong_password.get_json() == unknown_email.get_json()
    assert wrong_password.get_json()["error"]["code"] == "invalid_credentials"


def test_me_requires_authentication(api):
    resp = api.get("/api/auth/me")
    assert resp.status_code == 401
    assert resp.get_json()["error"]["code"] == "unauthorized"


def test_logout_ends_session(alice):
    assert alice.post("/api/auth/logout").status_code == 200
    assert alice.get("/api/auth/me").status_code == 401


def test_login_replaces_session_cookie(app):
    client = app.test_client()
    first = client.get("/api/auth/csrf")
    anonymous_cookie = first.headers["Set-Cookie"].split(";")[0]
    from tests.conftest import ApiClient

    api = ApiClient(client)
    api.register()
    api.post("/api/auth/logout")
    resp = api.login()
    assert resp.headers["Set-Cookie"].split(";")[0] != anonymous_cookie


def test_session_cookie_flags(api):
    resp = api.register()
    cookie = resp.headers["Set-Cookie"]
    assert "HttpOnly" in cookie
    assert "SameSite=Lax" in cookie


def test_malformed_credentials_body(api):
    resp = api.post("/api/auth/login", None)
    assert resp.status_code in (400, 415)
    resp = api.post(
        "/api/auth/login", data="not json", headers={"Content-Type": "application/json"}
    )
    assert resp.status_code == 400
    resp = api.post("/api/auth/login", data="[]", headers={"Content-Type": "application/json"})
    assert resp.status_code == 400


def test_password_rehash_on_login(app, api):
    api.register()
    api.post("/api/auth/logout")
    with app.app_context():
        from argon2 import PasswordHasher

        user = db.session.query(User).one()
        user.password_hash = PasswordHasher(time_cost=1, memory_cost=8, parallelism=1).hash(
            PASSWORD
        )
        old = user.password_hash
        db.session.commit()
    app.config["ARGON2_PARAMS"] = {"time_cost": 2, "memory_cost": 8, "parallelism": 1}
    app.extensions.pop("taskcampus_hasher")
    assert api.login().status_code == 200
    with app.app_context():
        assert db.session.query(User).one().password_hash != old
