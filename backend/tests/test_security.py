def test_state_changing_request_without_csrf_is_rejected(alice):
    for method, url in [
        ("post", "/api/tasks"),
        ("post", "/api/auth/logout"),
        ("post", "/api/auth/login"),
        ("post", "/api/auth/register"),
    ]:
        resp = alice.http.post(url, json={"title": "x"})
        assert resp.status_code == 403, (method, url)
        assert resp.get_json()["error"]["code"] == "csrf_error"


def test_patch_and_delete_without_csrf_are_rejected(alice):
    task_id = alice.create_task().get_json()["id"]
    assert alice.http.patch(f"/api/tasks/{task_id}", json={"title": "x"}).status_code == 403
    assert alice.http.delete(f"/api/tasks/{task_id}").status_code == 403
    assert alice.get(f"/api/tasks/{task_id}").get_json()["title"] == "Task"


def test_invalid_csrf_token_is_rejected(alice):
    resp = alice.http.post("/api/tasks", json={"title": "x"}, headers={"X-CSRFToken": "forged"})
    assert resp.status_code == 403


def test_csrf_token_rotates_on_login(api):
    api.register()
    old_token = api.token
    api.post("/api/auth/logout")
    api.login()
    assert api.token != old_token
    resp = api.http.post("/api/tasks", json={"title": "x"}, headers={"X-CSRFToken": old_token})
    assert resp.status_code == 403


def test_csrf_token_from_another_session_is_rejected(app, alice):
    other = app.test_client()
    foreign = other.get("/api/auth/csrf").get_json()["csrf_token"]
    resp = alice.http.post("/api/tasks", json={"title": "x"}, headers={"X-CSRFToken": foreign})
    assert resp.status_code == 403


def test_login_is_rate_limited(api_limited):
    api_limited.register()
    api_limited.post("/api/auth/logout")
    codes = [api_limited.login(password="wrong-password-123").status_code for _ in range(5)]
    assert codes[:3] == [401, 401, 401]
    assert codes[3:] == [429, 429]
    body = api_limited.login().get_json()
    assert body["error"]["code"] == "rate_limited"


def test_security_headers(api):
    resp = api.get("/api/health")
    assert resp.headers["X-Content-Type-Options"] == "nosniff"
    assert resp.headers["X-Frame-Options"] == "DENY"
    assert resp.headers["Referrer-Policy"] == "no-referrer"
    assert "frame-ancestors 'none'" in resp.headers["Content-Security-Policy"]
    assert resp.headers["Cache-Control"] == "no-store"


def test_no_cors_headers(api):
    resp = api.http.get("/api/health", headers={"Origin": "https://evil.example"})
    assert "Access-Control-Allow-Origin" not in resp.headers


def test_json_errors_for_unknown_routes_and_methods(api):
    not_found = api.get("/api/nope")
    assert not_found.status_code == 404
    assert not_found.get_json()["error"]["code"] == "not_found"
    wrong_method = api.http.put("/api/health")
    assert wrong_method.status_code == 405
    assert wrong_method.get_json()["error"]["code"] == "method_not_allowed"


def test_oversized_body_is_rejected(alice):
    resp = alice.post("/api/tasks", {"title": "x", "description": "a" * 70_000})
    assert resp.status_code == 413


def test_unhandled_exception_returns_generic_json(app, alice, monkeypatch):
    def boom(*args, **kwargs):
        raise RuntimeError("secret internal detail")

    monkeypatch.setattr("app.api.tasks.task_service.summary", boom)
    app.config["PROPAGATE_EXCEPTIONS"] = False
    resp = alice.get("/api/tasks/summary")
    assert resp.status_code == 500
    assert "secret" not in resp.get_data(as_text=True)
    assert resp.get_json()["error"]["code"] == "internal_error"


def test_health(api):
    resp = api.get("/api/health")
    assert resp.status_code == 200
    assert resp.get_json() == {"status": "ok"}


def test_health_reports_db_failure(api, monkeypatch):
    from app.extensions import db

    def broken(*a, **k):
        raise RuntimeError("db down")

    monkeypatch.setattr(db.session, "execute", broken)
    assert api.get("/api/health").status_code == 503
