# Especificación de la funcionalidad: TaskCampus MVP

**Rama de funcionalidad**: `[000-taskcamp-mvp]`

**Creado**: 2026-05-25

**Estado**: Borrador

**Entrada**: Descripción del usuario: "Funcionalidades mínimas del sistema TaskCampus: Registrar tarea con título, descripción, asignatura, fecha de entrega, prioridad y estado. Listar todas las tareas registradas. Filtrar tareas por estado, prioridad o asignatura. Editar una tarea existente. Eliminar una tarea. Mostrar resumen con total de tareas, pendientes, finalizadas y de alta prioridad."

## Escenarios de usuario y pruebas _(obligatorio)_

### Historia de usuario 1 - Registrar y ver tareas (Prioridad: P1)

Una estudiante puede registrar una nueva tarea académica con todos los campos obligatorios y verla en la lista de tareas.

**Por qué esta prioridad**: Es la base del sistema; sin registro y visualización de tareas no hay valor para el usuario.

**Prueba independiente**: Crear una tarea desde la interfaz o la API y validar que aparece en la lista con los datos completos.

**Escenarios de aceptación**:

1. **Dado** que la estudiante está en la página de crear tarea, **cuando** completa título, descripción, asignatura, fecha de entrega, prioridad y estado, **entonces** la tarea se guarda y aparece en la lista.
2. **Dado** que existen tareas registradas, **cuando** la estudiante abre la lista de tareas, **entonces** todas las tareas existentes se muestran con título, asignatura, fecha de entrega, prioridad y estado.

---

### Historia de usuario 2 - Filtrar tareas (Prioridad: P1)

La estudiante puede filtrar la lista de tareas por estado, prioridad o asignatura para encontrar lo que necesita rápidamente.

**Por qué esta prioridad**: El filtrado es clave para manejar múltiples tareas académicas sin perder visibilidad.

**Prueba independiente**: Aplicar filtros en la lista de tareas y verificar que solo las tareas que coinciden se muestran.

**Escenarios de aceptación**:

1. **Dado** varias tareas con diferentes estados, **cuando** filtra por estado "pendiente", **entonces** se muestran solo las tareas pendientes.
2. **Dado** varias tareas con diferentes prioridades y asignaturas, **cuando** filtra por prioridad "alta" o asignatura "Matemáticas", **entonces** la lista se ajusta al criterio seleccionado.

---

### Historia de usuario 3 - Editar y eliminar tareas (Prioridad: P2)

La estudiante puede actualizar los detalles de una tarea existente y también eliminar tareas que ya no necesite.

**Por qué esta prioridad**: Permite mantener la información de tareas actualizada y eliminar elementos irrelevantes.

**Prueba independiente**: Modificar una tarea existente y confirmar los cambios; eliminar otra tarea y confirmar que desaparece de la lista.

**Escenarios de aceptación**:

1. **Dado** una tarea existente, **cuando** la estudiante modifica su estado o fecha de entrega, **entonces** los cambios se guardan y se reflejan en la lista.
2. **Dado** una tarea existente, **cuando** la estudiante elimina la tarea, **entonces** la tarea se elimina del almacenamiento y ya no aparece en la lista.

---

### Historia de usuario 4 - Resumen de tareas (Prioridad: P2)

La estudiante puede ver un resumen con el total de tareas, tareas pendientes, tareas finalizadas y tareas de prioridad alta.

**Por qué esta prioridad**: Proporciona una vista rápida del progreso académico y las tareas urgentes.

**Prueba independiente**: Consultar el resumen y validar los contadores frente a las tareas registradas en el sistema.

**Escenarios de aceptación**:

1. **Dado** que el sistema contiene tareas con diferentes estados y prioridades, **cuando** la estudiante abre el resumen, **entonces** se muestran los totales correctos para todas las tareas, pendientes, finalizadas y de alta prioridad.

---

### Casos límite

- ¿Qué ocurre cuando se intenta crear una tarea sin un campo obligatorio?
- ¿Cómo responde el sistema si se edita una tarea que ya fue eliminada?
- ¿Qué sucede si no hay tareas en el sistema y el usuario consulta la lista o el resumen?
- ¿Cómo se maneja una fecha de entrega en el pasado?

## Requisitos _(obligatorio)_

### Requisitos funcionales

- **RF-001**: El sistema DEBE permitir registrar una tarea con título, descripción, asignatura, fecha de entrega, prioridad y estado.
- **RF-002**: El sistema DEBE listar todas las tareas registradas.
- **RF-003**: El sistema DEBE permitir filtrar tareas por estado, prioridad o asignatura.
- **RF-004**: El sistema DEBE permitir editar una tarea existente y guardar los cambios.
- **RF-005**: El sistema DEBE permitir eliminar una tarea existente.
- **RF-006**: El sistema DEBE mostrar un resumen con total de tareas, tareas pendientes, tareas finalizadas y tareas de alta prioridad.

### Entidades clave _(incluir si la funcionalidad involucra datos)_

- **Tarea**: representa una actividad académica. Atributos: `titulo`, `descripcion`, `asignatura`, `fecha_entrega`, `prioridad`, `estado`.

## Criterios de éxito _(obligatorio)_

### Resultados medibles

- **CE-001**: El usuario puede crear y ver una tarea con todos los campos obligatorios en la lista.
- **CE-002**: El usuario puede filtrar tareas correctamente por estado, prioridad y asignatura.
- **CE-003**: El usuario puede editar una tarea existente y ver los cambios aplicados.
- **CE-004**: El usuario puede eliminar una tarea existente y confirmar que ya no aparece en la lista.
- **CE-005**: El sistema muestra un resumen con contadores correctos para todas las tareas, pendientes, finalizadas y alta prioridad.

## Supuestos

- El sistema es de un solo usuario y no requiere autenticación para el MVP.
- La aplicación se ejecuta en un navegador web y consume una API del backend para persistencia.
- La persistencia puede ser local en JSON o similar durante el desarrollo inicial.
- No se almacenará información de identificación personal; el alcance es únicamente académico.
- La interfaz debe usar términos en español relevantes para estudiantes: tareas, entregas, estado, prioridad.
