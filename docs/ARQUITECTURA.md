# Arquitectura

```
backend/
  app/
    __init__.py      create_app (config, extensions, handlers, blueprints)
    config.py        perfiles por APP_ENV; valida SECRET_KEY
    extensions.py    db, migrate, login_manager, csrf, limiter
    models.py        User, Task (SQLAlchemy 2)
    schemas.py       esquemas pydantic v2 (extra="forbid")
    errors.py        formato de error JSON y handlers
    security.py      cabeceras de seguridad
    api/             blueprints: auth, tasks, health
    services/        auth (argon2) y tasks (consultas, filtros)
  migrations/        Alembic (Flask-Migrate)
  tests/             pytest (cliente de pruebas de Flask, SQLite en memoria)
frontend/
  src/api.ts         cliente tipado, token CSRF, reintento
  src/dom.ts         constructor DOM (sin innerHTML)
  src/views/         auth, app, formulario, lista, resumen
  nginx.conf         SPA + proxy /api + CSP
docker-compose.yml   db (postgres:17), api (gunicorn), web (nginx)
```

Flujo: navegador -> nginx (mismo origen) -> `/api` -> gunicorn/Flask -> PostgreSQL. La API no publica puerto en el host. Sin CORS.

Capas del API: blueprint (parseo con pydantic, respuesta) -> servicio (reglas y consultas, siempre filtradas por `user_id`) -> modelos.
