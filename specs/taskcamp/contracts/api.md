# Contrato de API REST: TaskCampus

## Endpoints principales

### `GET /api/tareas`

Retorna la lista de tareas.

**Query params opcionales**:

- `estado` — filtra por estado (`pendiente`, `en proceso`, `finalizada`).
- `prioridad` — filtra por prioridad (`baja`, `media`, `alta`).
- `asignatura` — filtra por asignatura exacta.

**Respuesta**:

```json
[
  {
    "id": "123",
    "titulo": "Estudiar álgebra",
    "descripcion": "Resolver ejercicios de la unidad 3",
    "asignatura": "Matemáticas",
    "fecha_entrega": "2026-06-10",
    "prioridad": "alta",
    "estado": "pendiente"
  }
]
```

### `POST /api/tareas`

Crea una nueva tarea.

**Cuerpo**:

```json
{
  "titulo": "Escribir informe",
  "descripcion": "Resumen del proyecto de historia",
  "asignatura": "Historia",
  "fecha_entrega": "2026-06-12",
  "prioridad": "media",
  "estado": "pendiente"
}
```

**Respuesta**:

```json
{
  "id": "124",
  "titulo": "Escribir informe",
  "descripcion": "Resumen del proyecto de historia",
  "asignatura": "Historia",
  "fecha_entrega": "2026-06-12",
  "prioridad": "media",
  "estado": "pendiente"
}
```

### `PUT /api/tareas/{id}`

Actualiza una tarea existente por su `id`.

**Cuerpo**:

```json
{
  "titulo": "Escribir informe",
  "descripcion": "Resumen del proyecto de historia actualizado",
  "asignatura": "Historia",
  "fecha_entrega": "2026-06-13",
  "prioridad": "alta",
  "estado": "en proceso"
}
```

**Respuesta**:

```json
{
  "id": "124",
  "titulo": "Escribir informe",
  "descripcion": "Resumen del proyecto de historia actualizado",
  "asignatura": "Historia",
  "fecha_entrega": "2026-06-13",
  "prioridad": "alta",
  "estado": "en proceso"
}
```

### `DELETE /api/tareas/{id}`

Elimina una tarea existente.

**Respuesta**:

```json
{
  "message": "Tarea eliminada"
}
```

### `GET /api/tareas/resumen`

Retorna métricas de resumen sobre las tareas.

**Respuesta**:

```json
{
  "total_tareas": 10,
  "tareas_pendientes": 4,
  "tareas_finalizadas": 3,
  "tareas_prioridad_alta": 2
}
```
