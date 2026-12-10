# API

Base: `/api`. JSON en ambos sentidos. Las peticiones que cambian estado (POST, PATCH, DELETE) requieren la cabecera `X-CSRFToken` con el valor de `GET /api/auth/csrf`. El token cambia al hacer login/logout: el cuerpo de esas respuestas incluye el nuevo `csrf_token`.

## Errores

```json
{"error": {"code": "validation_error", "message": "Request validation failed", "details": {"title": "..."}}}
```

Codigos: `bad_request` 400, `unauthorized` 401, `csrf_error` 403, `not_found` 404, `email_taken` 409, `payload_too_large` 413, `unsupported_media_type` 415, `validation_error` 422, `rate_limited` 429, `internal_error` 500.

## Auth

| Ruta | Cuerpo | Respuesta |
| --- | --- | --- |
| `GET /auth/csrf` | | `{csrf_token}` |
| `POST /auth/register` | `{email, password}` (password 10-128) | 201 `{user, csrf_token}` |
| `POST /auth/login` | `{email, password}` | 200 `{user, csrf_token}`; 401 generico |
| `POST /auth/logout` | `{}` | 200 `{csrf_token}` |
| `GET /auth/me` | | `{user}` o 401 |

Limites: login 10/min, registro 5/hora por IP.

## Tareas (siempre del usuario actual)

Campos: `title` (1-200), `description` (<=2000), `subject` (<=100), `due_date` (YYYY-MM-DD o null), `priority` (`low|medium|high`), `status` (`todo|in_progress|done`). Campos desconocidos -> 422.

| Ruta | Descripcion |
| --- | --- |
| `GET /tasks` | Query: `status, priority, subject, due_from, due_to, overdue, q, sort, page, per_page` (max 100). Respuesta `{items, page, per_page, total, pages}` |
| `POST /tasks` | Crea; 201 |
| `GET /tasks/summary` | `{total, by_status, overdue}` |
| `GET /tasks/<id>` | 404 si no existe o es de otro usuario |
| `PATCH /tasks/<id>` | Actualizacion parcial |
| `DELETE /tasks/<id>` | 204 |

`sort`: `created_at`, `due_date`, `priority`, `title`, con prefijo `-` para descendente (por defecto `-created_at`).

## Health

`GET /health` -> `{"status":"ok"}` o 503.
