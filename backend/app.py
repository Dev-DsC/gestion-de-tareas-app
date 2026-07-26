from __future__ import annotations

import json
import os
import re
import uuid
from datetime import datetime
from pathlib import Path

from flask import Flask, jsonify, request
from flask_cors import CORS

# Optional MongoDB support
from pymongo import MongoClient
from dotenv import load_dotenv

# Cargar .env desde la raíz del proyecto
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
MONGO_DB = os.getenv("MONGO_DB", "taskcampus")
MONGO_COLLECTION = os.getenv("MONGO_COLLECTION", "tareas")
USE_MONGO = bool(MONGO_URI)
client = None
collection = None


def init_mongo() -> None:
    global client, collection, USE_MONGO
    if not MONGO_URI:
        USE_MONGO = False
        return

    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
        client.admin.command("ping")
        db = client[MONGO_DB]
        collection = db[MONGO_COLLECTION]
        USE_MONGO = True
        print("MongoDB conectado a:", MONGO_URI)
    except Exception as e:
        USE_MONGO = False
        client = None
        collection = None
        print("MongoDB no disponible, usando almacenamiento JSON:", e)


init_mongo()

DATA_FILE = Path(__file__).resolve().parent / "data" / "tareas.json"
DATA_FILE.parent.mkdir(parents=True, exist_ok=True)

ALLOWED_PRIORIDADES = {"baja", "media", "alta"}
ALLOWED_ESTADOS = {"pendiente", "en proceso", "finalizada"}
REQUIRED_FIELDS = [
    "titulo",
    "descripcion",
    "asignatura",
    "fecha_entrega",
    "prioridad",
    "estado",
]
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app)

    @app.route("/api/tareas", methods=["GET"])
    def obtener_tareas() -> tuple[dict, int]:
        estado = request.args.get("estado", type=str)
        prioridad = request.args.get("prioridad", type=str)
        asignatura = request.args.get("asignatura", type=str)

        if USE_MONGO:
            query = {}
            if estado:
                query["estado"] = estado
            if prioridad:
                query["prioridad"] = prioridad
            if asignatura:
                query["asignatura"] = asignatura
            cursor = collection.find(query, {"_id": 0})
            tareas = list(cursor)
            return jsonify(tareas), 200

        tareas = load_tareas()
        if estado:
            tareas = [t for t in tareas if t["estado"].lower() == estado.lower()]
        if prioridad:
            tareas = [t for t in tareas if t["prioridad"].lower() == prioridad.lower()]
        if asignatura:
            tareas = [
                t for t in tareas if t["asignatura"].lower() == asignatura.lower()
            ]

        return jsonify(tareas), 200

    @app.route("/api/tareas", methods=["POST"])
    def crear_tarea() -> tuple[dict, int]:
        payload = request.get_json(force=True, silent=True)
        if not payload:
            return jsonify({"error": "JSON inválido"}), 400

        errors = validate_task_payload(payload)
        if errors:
            return jsonify({"error": "Payload inválido", "details": errors}), 400

        tarea = {**payload, "id": str(uuid.uuid4())}
        if USE_MONGO:
            result = collection.insert_one(tarea)
            print("Inserted id:", result.inserted_id)
            return jsonify(tarea), 201

        tareas = load_tareas()
        tareas.append(tarea)
        save_tareas(tareas)
        return jsonify(tarea), 201

    @app.route("/api/tareas/<string:tarea_id>", methods=["PUT"])
    def actualizar_tarea(tarea_id: str) -> tuple[dict, int]:
        payload = request.get_json(force=True, silent=True)
        if not payload:
            return jsonify({"error": "JSON inválido"}), 400

        errors = validate_task_payload(payload, require_all=False)
        if errors:
            return jsonify({"error": "Payload inválido", "details": errors}), 400

        if USE_MONGO:
            existing = collection.find_one({"id": tarea_id}, {"_id": 0})
            if not existing:
                return jsonify({"error": "Tarea no encontrada"}), 404
            tarea_actualizada = {**existing, **payload}
            errors = validate_task_payload(tarea_actualizada)
            if errors:
                return jsonify({"error": "Payload inválido", "details": errors}), 400
            collection.update_one({"id": tarea_id}, {"$set": payload})
            updated = collection.find_one({"id": tarea_id}, {"_id": 0})
            return jsonify(updated), 200

        tareas = load_tareas()
        index = next((i for i, t in enumerate(tareas) if t["id"] == tarea_id), None)
        if index is None:
            return jsonify({"error": "Tarea no encontrada"}), 404

        tarea_actualizada = {**tareas[index], **payload}
        errors = validate_task_payload(tarea_actualizada)
        if errors:
            return jsonify({"error": "Payload inválido", "details": errors}), 400

        tareas[index] = tarea_actualizada
        save_tareas(tareas)
        return jsonify(tarea_actualizada), 200

    @app.route("/api/tareas/<string:tarea_id>", methods=["DELETE"])
    def borrar_tarea(tarea_id: str) -> tuple[dict, int]:
        if USE_MONGO:
            result = collection.delete_one({"id": tarea_id})
            if result.deleted_count == 0:
                return jsonify({"error": "Tarea no encontrada"}), 404
            return jsonify({"message": "Tarea eliminada"}), 200

        tareas = load_tareas()
        nuevas_tareas = [t for t in tareas if t["id"] != tarea_id]
        if len(nuevas_tareas) == len(tareas):
            return jsonify({"error": "Tarea no encontrada"}), 404

        save_tareas(nuevas_tareas)
        return jsonify({"message": "Tarea eliminada"}), 200

    @app.route("/api/tareas/resumen", methods=["GET"])
    def resumen_tareas() -> tuple[dict, int]:
        if USE_MONGO:
            total = int(collection.count_documents({}))
            pendientes = int(collection.count_documents({"estado": "pendiente"}))
            finalizadas = int(collection.count_documents({"estado": "finalizada"}))
            alta_prioridad = int(collection.count_documents({"prioridad": "alta"}))

            return (
                jsonify(
                    {
                        "total_tareas": total,
                        "tareas_pendientes": pendientes,
                        "tareas_finalizadas": finalizadas,
                        "tareas_prioridad_alta": alta_prioridad,
                    }
                ),
                200,
            )

        tareas = load_tareas()
        total = len(tareas)
        pendientes = sum(1 for t in tareas if t["estado"] == "pendiente")
        finalizadas = sum(1 for t in tareas if t["estado"] == "finalizada")
        alta_prioridad = sum(1 for t in tareas if t["prioridad"] == "alta")

        return (
            jsonify(
                {
                    "total_tareas": total,
                    "tareas_pendientes": pendientes,
                    "tareas_finalizadas": finalizadas,
                    "tareas_prioridad_alta": alta_prioridad,
                }
            ),
            200,
        )

    return app


def load_tareas() -> list[dict]:
    if not DATA_FILE.exists():
        return []

    try:
        with DATA_FILE.open("r", encoding="utf-8") as archivo:
            return json.load(archivo)
    except json.JSONDecodeError:
        return []


def save_tareas(tareas: list[dict]) -> None:
    with DATA_FILE.open("w", encoding="utf-8") as archivo:
        json.dump(tareas, archivo, indent=2, ensure_ascii=False)


def valid_date(value: str) -> bool:
    if not DATE_PATTERN.match(value):
        return False
    try:
        datetime.fromisoformat(value)
        return True
    except ValueError:
        return False


def validate_task_payload(payload: dict, require_all: bool = True) -> list[str]:
    errors: list[str] = []
    if require_all:
        for field in REQUIRED_FIELDS:
            if not payload.get(field):
                errors.append(f"Falta el campo '{field}'")

    if "prioridad" in payload and payload.get("prioridad") not in ALLOWED_PRIORIDADES:
        errors.append(f"Prioridad inválida: {payload.get('prioridad')}")

    if "estado" in payload and payload.get("estado") not in ALLOWED_ESTADOS:
        errors.append(f"Estado inválido: {payload.get('estado')}")

    if "fecha_entrega" in payload and not valid_date(
        str(payload.get("fecha_entrega", ""))
    ):
        errors.append("Fecha de entrega inválida, se espera YYYY-MM-DD")

    return errors


if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
