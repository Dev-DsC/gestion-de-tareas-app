# Modelo de datos: TaskCampus

## Entidad principal

### Tarea

Representa una actividad académica registrada por el estudiante.

#### Atributos

- `id` (string): Identificador único de la tarea, generado en el backend.
- `titulo` (string): Título breve de la tarea.
- `descripcion` (string): Descripción detallada de la tarea.
- `asignatura` (string): Nombre de la asignatura asociada.
- `fecha_entrega` (string): Fecha de entrega en formato ISO 8601 (`YYYY-MM-DD`).
- `prioridad` (string): Nivel de prioridad. Valores permitidos: `baja`, `media`, `alta`.
- `estado` (string): Estado de la tarea. Valores permitidos: `pendiente`, `en proceso`, `finalizada`.

## Campos derivados

- `es_urgente` (boolean): Derivado de `prioridad === 'alta'`.
- `esta_completada` (boolean): Derivado de `estado === 'finalizada'`.

## Validaciones

- `titulo`, `descripcion`, `asignatura`, `fecha_entrega`, `prioridad` y `estado` son obligatorios.
- `prioridad` debe ser uno de: `baja`, `media`, `alta`.
- `estado` debe ser uno de: `pendiente`, `en proceso`, `finalizada`.
- `fecha_entrega` debe tener un formato de fecha válido (`YYYY-MM-DD`).

## Resumen

El backend calculará un resumen de tareas a partir de la colección de tareas almacenadas:

- `total_tareas`: número total de tareas registradas.
- `tareas_pendientes`: número de tareas con estado `pendiente`.
- `tareas_finalizadas`: número de tareas con estado `finalizada`.
- `tareas_prioridad_alta`: número de tareas con prioridad `alta`.

## Relaciones

- No hay relaciones entre entidades en el MVP. La aplicación está centrada en la entidad `Tarea`.

## Estado y transiciones

- Las tareas pueden cambiar libremente entre los estados `pendiente`, `en proceso` y `finalizada`.
- No se requiere un control de transición estricto para el MVP, pero la interfaz debe reflejar el estado actual.
