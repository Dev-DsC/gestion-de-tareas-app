# Estado del proyecto

## Hecho (v2, rama feat/v2)
- Backend Flask (factory + blueprints + servicios), SQLAlchemy 2, Alembic, pydantic v2.
- Cuentas: registro, login, logout, me. Argon2, sesion Flask-Login, CSRF (Flask-WTF), rate limit (Flask-Limiter), cabeceras de seguridad, errores JSON.
- Tareas por usuario con filtros, busqueda, orden, paginacion y resumen.
- Frontend TS + Vite + Tailwind sin framework; todo el contenido de usuario via DOM/textContent.
- Tests: backend 70 (98% cobertura), frontend 43 (~98%). Ruff y tsc limpios.
- Docker Compose (postgres:17 en 127.0.0.1:5442, api, web nginx con CSP), CI en GitHub Actions.
- README en ingles con seccion Security; docs/API.md y docs/ARQUITECTURA.md.
- Limpieza: specs, .specify, .github/agents y prompts, tareas.json, copilot-instructions eliminados.
- Verificacion con curl contra Docker: CSRF, aislamiento A/B (404), XSS como dato, rate limit.

## Decisiones
- Cookie de sesion + CSRF en lugar de JWT (mismo origen).
- Sin CORS: proxy de Vite en dev, nginx en Docker.
- PATCH solo para actualizar. `extra="forbid"` contra mass assignment.
- Un worker de gunicorn con hilos porque el rate limit es en memoria.
- Registro devuelve 409 si el email existe (enumeracion aceptada y limitada por rate limit).
- Sin CAPTCHA ni verificacion de email.

## Problemas conocidos / pendientes
- Rate limit en memoria: usar Redis (`RATELIMIT_STORAGE_URI`) para varios workers.
- El `.env` local antiguo tiene `MONGO_URI`, ya no se usa; reemplazarlo con `.env.example`.
- Por defecto en Docker las cookies no son `Secure` (HTTP). Poner `COOKIE_SECURE=true` tras HTTPS.
- Sin tests E2E ni pruebas de la UI en navegador real en CI.
- La rama `feat/v2` no se ha subido (push pendiente).
