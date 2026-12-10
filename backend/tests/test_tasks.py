from datetime import date, timedelta

import pytest

XSS = "<img src=x onerror=alert(1)>"


def test_tasks_require_authentication(api):
    assert api.get("/api/tasks").status_code == 401
    assert api.get("/api/tasks/summary").status_code == 401
    assert api.get("/api/tasks/1").status_code == 401
    assert api.post("/api/tasks", {"title": "x"}).status_code == 401


def test_create_task_defaults(alice):
    resp = alice.post("/api/tasks", {"title": "  Read chapter 3  "})
    assert resp.status_code == 201
    task = resp.get_json()
    assert task["title"] == "Read chapter 3"
    assert task["priority"] == "medium"
    assert task["status"] == "todo"
    assert task["due_date"] is None
    assert task["created_at"]


def test_task_crud_roundtrip(alice):
    created = alice.create_task(
        title="Essay", subject="History", due_date="2030-01-15", priority="high"
    ).get_json()
    url = f"/api/tasks/{created['id']}"
    assert alice.get(url).get_json()["subject"] == "History"
    patched = alice.patch(url, {"status": "in_progress", "description": "Draft"}).get_json()
    assert patched["status"] == "in_progress"
    assert patched["description"] == "Draft"
    assert patched["title"] == "Essay"
    assert alice.patch(url, {"due_date": None}).get_json()["due_date"] is None
    assert alice.delete(url).status_code == 204
    assert alice.get(url).status_code == 404


@pytest.mark.parametrize(
    ("payload", "field"),
    [
        ({"title": ""}, "title"),
        ({"title": "   "}, "title"),
        ({"title": "x" * 201}, "title"),
        ({"title": "ok", "description": "x" * 2001}, "description"),
        ({"title": "ok", "subject": "x" * 101}, "subject"),
        ({"title": "ok", "priority": "urgent"}, "priority"),
        ({"title": "ok", "status": "pendiente"}, "status"),
        ({"title": "ok", "due_date": "15/01/2030"}, "due_date"),
        ({"title": "ok", "due_date": "2030-02-31"}, "due_date"),
        ({"title": "ok", "due_date": 1893456000}, "due_date"),
        ({"title": 123}, "title"),
        ({}, "title"),
    ],
)
def test_create_validation_errors(alice, payload, field):
    resp = alice.post("/api/tasks", payload)
    assert resp.status_code == 422
    assert field in resp.get_json()["error"]["details"]


@pytest.mark.parametrize(
    "extra",
    [
        {"id": 999},
        {"user_id": 2},
        {"created_at": "2000-01-01T00:00:00Z"},
        {"updated_at": "2000-01-01T00:00:00Z"},
        {"is_admin": True},
    ],
)
def test_mass_assignment_is_rejected_on_create_and_update(alice, extra):
    resp = alice.post("/api/tasks", {"title": "x", **extra})
    assert resp.status_code == 422
    assert next(iter(extra)) in resp.get_json()["error"]["details"]
    task_id = alice.create_task().get_json()["id"]
    resp = alice.patch(f"/api/tasks/{task_id}", {"title": "y", **extra})
    assert resp.status_code == 422
    assert alice.get(f"/api/tasks/{task_id}").get_json()["title"] == "Task"


def test_patch_rejects_empty_and_null_required(alice):
    task_id = alice.create_task().get_json()["id"]
    url = f"/api/tasks/{task_id}"
    assert alice.patch(url, {}).status_code == 422
    assert alice.patch(url, {"title": None}).status_code == 422
    assert alice.patch(url, {"status": None}).status_code == 422


def test_xss_payload_is_stored_and_returned_as_plain_data(alice):
    created = alice.create_task(title=XSS, description=XSS, subject=XSS).get_json()
    resp = alice.get(f"/api/tasks/{created['id']}")
    assert resp.mimetype == "application/json"
    assert resp.get_json()["title"] == XSS
    assert resp.headers["X-Content-Type-Options"] == "nosniff"


def test_non_json_content_type_is_rejected(alice):
    resp = alice.post("/api/tasks", data="title=x", headers={"Content-Type": "text/plain"})
    assert resp.status_code == 415


def test_users_cannot_access_each_others_tasks(alice, bob):
    task_id = alice.create_task(title="Alice secret").get_json()["id"]
    url = f"/api/tasks/{task_id}"
    assert bob.get(url).status_code == 404
    assert bob.patch(url, {"title": "hacked"}).status_code == 404
    assert bob.delete(url).status_code == 404
    assert bob.get("/api/tasks").get_json()["items"] == []
    assert bob.get("/api/tasks/summary").get_json()["total"] == 0
    assert bob.get("/api/tasks?q=secret").get_json()["total"] == 0
    assert alice.get(url).get_json()["title"] == "Alice secret"
    # Same response as a task that never existed.
    assert bob.get(url).get_json() == bob.get("/api/tasks/99999").get_json()


def test_bob_cannot_reassign_task_ownership(alice, bob):
    bob_task = bob.create_task().get_json()["id"]
    resp = bob.patch(f"/api/tasks/{bob_task}", {"user_id": 1})
    assert resp.status_code == 422
    assert alice.get("/api/tasks").get_json()["total"] == 0


def test_pagination(alice):
    for i in range(25):
        alice.create_task(title=f"Task {i:02d}")
    page1 = alice.get("/api/tasks?per_page=10&sort=title").get_json()
    assert page1["total"] == 25
    assert page1["pages"] == 3
    assert len(page1["items"]) == 10
    assert page1["items"][0]["title"] == "Task 00"
    page3 = alice.get("/api/tasks?per_page=10&page=3&sort=title").get_json()
    assert [t["title"] for t in page3["items"]] == [f"Task {i}" for i in range(20, 25)]
    assert alice.get("/api/tasks?page=9").get_json()["items"] == []


@pytest.mark.parametrize("query", ["per_page=0", "per_page=101", "page=0", "page=abc", "sort=id"])
def test_invalid_query_params(alice, query):
    assert alice.get(f"/api/tasks?{query}").status_code == 422


def test_unknown_query_param_is_rejected(alice):
    assert alice.get("/api/tasks?user_id=2").status_code == 422


def _seed(alice):
    today = date.today()
    rows = [
        ("Math homework", "Math", "high", "todo", today - timedelta(days=2)),
        ("Math exam", "Math", "high", "in_progress", today + timedelta(days=5)),
        ("History essay", "History", "low", "done", today - timedelta(days=10)),
        ("Read novel", "Literature", "medium", "todo", None),
    ]
    for title, subject, priority, status, due in rows:
        alice.create_task(
            title=title,
            subject=subject,
            priority=priority,
            status=status,
            due_date=due.isoformat() if due else None,
        )
    return today


def _titles(resp):
    return sorted(t["title"] for t in resp.get_json()["items"])


def test_filters(alice):
    today = _seed(alice)
    assert _titles(alice.get("/api/tasks?status=todo")) == ["Math homework", "Read novel"]
    assert _titles(alice.get("/api/tasks?priority=high")) == ["Math exam", "Math homework"]
    assert _titles(alice.get("/api/tasks?subject=math")) == ["Math exam", "Math homework"]
    assert _titles(alice.get("/api/tasks?overdue=true")) == ["Math homework"]
    frm = (today - timedelta(days=3)).isoformat()
    to = (today + timedelta(days=6)).isoformat()
    assert _titles(alice.get(f"/api/tasks?due_from={frm}&due_to={to}")) == [
        "Math exam",
        "Math homework",
    ]
    assert _titles(alice.get("/api/tasks?status=todo&priority=high")) == ["Math homework"]
    assert alice.get(f"/api/tasks?due_from={to}&due_to={frm}").status_code == 422


def test_search_matches_title_description_subject_and_escapes_wildcards(alice):
    _seed(alice)
    alice.create_task(title="Lab", description="Bring 100% of the notes")
    assert _titles(alice.get("/api/tasks?q=essay")) == ["History essay"]
    assert _titles(alice.get("/api/tasks?q=literature")) == ["Read novel"]
    assert _titles(alice.get("/api/tasks?q=100%25")) == ["Lab"]
    assert alice.get("/api/tasks?q=%25").get_json()["total"] == 1
    assert alice.get("/api/tasks?q=_").get_json()["total"] == 0


def test_sorting(alice):
    _seed(alice)

    def order(sort):
        return [t["title"] for t in alice.get(f"/api/tasks?sort={sort}").get_json()["items"]]

    assert order("title")[0] == "History essay"
    assert order("-title")[0] == "Read novel"
    assert order("due_date")[:3] == ["History essay", "Math homework", "Math exam"]
    assert order("due_date")[-1] == "Read novel"
    assert order("-due_date")[-1] == "Read novel"
    assert order("priority")[0] == "History essay"
    assert order("-priority")[-1] == "History essay"
    assert order("-created_at")[0] == "Read novel"
    assert order("created_at")[0] == "Math homework"


def test_summary(alice):
    _seed(alice)
    assert alice.get("/api/tasks/summary").get_json() == {
        "total": 4,
        "by_status": {"todo": 2, "in_progress": 1, "done": 1},
        "overdue": 1,
    }


def test_summary_empty(alice):
    assert alice.get("/api/tasks/summary").get_json() == {
        "total": 0,
        "by_status": {"todo": 0, "in_progress": 0, "done": 0},
        "overdue": 0,
    }
