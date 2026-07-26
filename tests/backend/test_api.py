import importlib
import json
from pathlib import Path

import pytest

import backend.app as app_module
from backend.app import DATA_FILE, create_app


@pytest.fixture
def client(tmp_path, monkeypatch):
    temp_file = tmp_path / "tareas.json"
    temp_file.write_text("[]", encoding="utf-8")
    monkeypatch.setattr("backend.app.DATA_FILE", temp_file)
    app = create_app()
    with app.test_client() as client:
        yield client


def test_get_empty_tareas(client):
    response = client.get("/api/tareas")
    assert response.status_code == 200
    assert response.json == []


def test_create_and_list_tarea(client):
    payload = {
        "titulo": "Prueba",
        "descripcion": "Tarea de prueba",
        "asignatura": "Historia",
        "fecha_entrega": "2026-06-01",
        "prioridad": "alta",
        "estado": "pendiente",
    }

    create_response = client.post("/api/tareas", json=payload)
    assert create_response.status_code == 201
    assert create_response.json["titulo"] == "Prueba"
    assert "id" in create_response.json

    list_response = client.get("/api/tareas")
    assert list_response.status_code == 200
    assert len(list_response.json) == 1
    assert list_response.json[0]["descripcion"] == "Tarea de prueba"


def test_update_tarea(client):
    payload = {
        "titulo": "Editar",
        "descripcion": "Tarea a editar",
        "asignatura": "Matemáticas",
        "fecha_entrega": "2026-06-02",
        "prioridad": "media",
        "estado": "pendiente",
    }
    response = client.post("/api/tareas", json=payload)
    tarea_id = response.json["id"]

    update_payload = {
        "titulo": "Editar actualizado",
        "descripcion": "Nueva descripción",
        "asignatura": "Matemáticas",
        "fecha_entrega": "2026-06-03",
        "prioridad": "alta",
        "estado": "en proceso",
    }
    update_response = client.put(f"/api/tareas/{tarea_id}", json=update_payload)
    assert update_response.status_code == 200
    assert update_response.json["titulo"] == "Editar actualizado"
    assert update_response.json["prioridad"] == "alta"


def test_delete_tarea(client):
    payload = {
        "titulo": "Eliminar",
        "descripcion": "Tarea a borrar",
        "asignatura": "Ciencias",
        "fecha_entrega": "2026-06-04",
        "prioridad": "baja",
        "estado": "pendiente",
    }
    response = client.post("/api/tareas", json=payload)
    tarea_id = response.json["id"]

    delete_response = client.delete(f"/api/tareas/{tarea_id}")
    assert delete_response.status_code == 200
    assert delete_response.json["message"] == "Tarea eliminada"

    list_response = client.get("/api/tareas")
    assert list_response.json == []


def test_resumen(client):
    tasks = [
        {
            "titulo": "T1",
            "descripcion": "Desc 1",
            "asignatura": "Matemáticas",
            "fecha_entrega": "2026-06-05",
            "prioridad": "alta",
            "estado": "pendiente",
        },
        {
            "titulo": "T2",
            "descripcion": "Desc 2",
            "asignatura": "Historia",
            "fecha_entrega": "2026-06-06",
            "prioridad": "media",
            "estado": "finalizada",
        },
    ]
    for tarea in tasks:
        client.post("/api/tareas", json=tarea)

    resumen_response = client.get("/api/tareas/resumen")
    assert resumen_response.status_code == 200
    assert resumen_response.json["total_tareas"] == 2
    assert resumen_response.json["tareas_pendientes"] == 1
    assert resumen_response.json["tareas_finalizadas"] == 1
    assert resumen_response.json["tareas_prioridad_alta"] == 1


def test_falls_back_to_json_when_mongo_is_unavailable(monkeypatch, tmp_path):
    temp_file = tmp_path / "tareas.json"
    temp_file.write_text(
        json.dumps(
            [
                {
                    "titulo": "Persistida",
                    "descripcion": "Desde JSON",
                    "asignatura": "Historia",
                    "fecha_entrega": "2026-06-07",
                    "prioridad": "media",
                    "estado": "pendiente",
                    "id": "test-id",
                }
            ]
        ),
        encoding="utf-8",
    )

    monkeypatch.setenv("MONGO_URI", "mongodb://localhost:27017")

    class BrokenMongoClient:
        def __init__(self, *args, **kwargs):
            raise RuntimeError("Mongo no disponible")

    monkeypatch.setattr("pymongo.MongoClient", BrokenMongoClient)

    reloaded_module = importlib.reload(app_module)
    monkeypatch.setattr(reloaded_module, "DATA_FILE", temp_file)

    app = reloaded_module.create_app()
    with app.test_client() as client:
        response = client.get("/api/tareas")

    assert response.status_code == 200
    assert response.json[0]["titulo"] == "Persistida"
