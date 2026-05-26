# Tareas: TaskCampus MVP

**Input**: Documentos de diseño en `/specs/taskcamp/`

## Fase 1: Configuración (Infraestructura compartida)

- [x] T001 Crear la estructura del proyecto en `backend/`, `frontend/`, `tests/backend/`, `tests/frontend/` y `specs/taskcamp/`
- [x] T002 [P] Crear `backend/app.py`, `backend/requirements.txt`, `backend/data/tareas.json` y la carpeta `backend/data/`
- [x] T003 [P] Crear `frontend/index.html`, `frontend/package.json`, `frontend/src/app.ts` y `frontend/styles/styles.css`
- [x] T004 [P] Crear `README.md` con instrucciones básicas de instalación y ejecución

---

## Fase 2: Fundamentos (Bloqueo previo)

- [x] T005 Implementar helpers de carga y guardado de JSON en `backend/app.py`
- [x] T006 Implementar los endpoints REST básicos en `backend/app.py`: `GET /api/tareas`, `POST /api/tareas`, `PUT /api/tareas/{id}`, `DELETE /api/tareas/{id}`
- [x] T007 Implementar el endpoint de resumen en `backend/app.py`: `GET /api/tareas/resumen`
- [x] T008 Configurar la lógica de la API frontend en `frontend/src/app.ts` para consumir la API backend
- [x] T009 Configurar Tailwind en `frontend/package.json` y `frontend/styles/styles.css`

---

## Fase 3: Historia de usuario 1 - Registrar y ver tareas (Prioridad: P1)

**Objetivo**: Permitir crear una tarea y verla inmediatamente en la lista.

**Prueba independiente**: Crear una tarea nueva y validar que aparece en la lista con todos sus campos.

- [x] T010 [US1] Implementar formulario de creación de tarea en `frontend/index.html`
- [x] T011 [US1] Implementar la vista de lista de tareas en `frontend/index.html`
- [x] T012 [US1] Conectar el formulario con `POST /api/tareas` y la lista con `GET /api/tareas` en `frontend/src/app.ts`
- [x] T013 [US1] Validar los campos obligatorios de la tarea en `frontend/src/app.ts`

---

## Fase 4: Historia de usuario 2 - Filtrar tareas (Prioridad: P1)

**Objetivo**: Permitir filtrar la lista por estado, prioridad o asignatura.

**Prueba independiente**: Aplicar filtros y verificar que solo se muestran las tareas que coinciden.

- [x] T014 [P] [US2] Implementar controles de filtro de estado, prioridad y asignatura en `frontend/index.html`
- [x] T015 [P] [US2] Implementar lógica de filtrado en la UI en `frontend/src/app.ts`
- [x] T016 [US2] Extender `GET /api/tareas` en `backend/app.py` para aceptar filtros `estado`, `prioridad` y `asignatura`

---

## Fase 5: Historia de usuario 3 - Editar y eliminar tareas (Prioridad: P2)

**Objetivo**: Permitir actualizar y eliminar tareas existentes.

**Prueba independiente**: Editar una tarea y verificar los cambios; eliminar otra tarea y confirmar que desaparece.

- [x] T017 [US3] Implementar edición de tarea en UI con formulario prellenado en `frontend/index.html`
- [x] T018 [US3] Implementar la lógica de actualización con `PUT /api/tareas/{id}` en `frontend/src/app.ts`
- [x] T019 [US3] Implementar `PUT /api/tareas/{id}` en `backend/app.py`
- [x] T020 [US3] Implementar la eliminación de tarea en la UI y el consumo de `DELETE /api/tareas/{id}` en `frontend/src/app.ts`

---

## Fase 6: Historia de usuario 4 - Resumen de tareas (Prioridad: P2)

**Objetivo**: Mostrar contadores de total, pendientes, finalizadas y alta prioridad.

**Prueba independiente**: Consultar el resumen y validar los totales frente a las tareas registradas.

- [x] T021 [US4] Implementar el endpoint `GET /api/tareas/resumen` en `backend/app.py`
- [x] T022 [US4] Consumir `GET /api/tareas/resumen` desde `frontend/src/app.ts`
- [x] T023 [US4] Mostrar los contadores de resumen en `frontend/index.html`

---

## Fase final: Pulido y cruces

- [x] T024 [P] Mejorar estilos y accesibilidad en `frontend/styles/styles.css` y `frontend/index.html`
- [x] T025 [P] Añadir pruebas básicas de backend en `tests/backend/test_api.py`
- [x] T026 [P] Verificar que `README.md` documenta el setup y uso del backend y frontend
- [x] T027 [P] Confirmar que `specs/taskcamp/spec.md`, `specs/taskcamp/plan.md` y `specs/taskcamp/tasks.md` están alineados con la implementación

---

## Dependencias y orden de ejecución

- Fase 1: Configuración puede comenzar inmediatamente.
- Fase 2: Fundamentos debe completarse antes de las historias de usuario.
- Fase 3 y Fase 4 pueden iniciarse después de Fase 2; las tareas marcadas `[P]` pueden realizarse en paralelo.
- Fase 5 y Fase 6 pueden iniciarse después de Fase 2; se recomienda completar la historia P1 antes de P2 si el equipo es pequeño.
- Fase final depende de al menos una historia de usuario funcional.

## Oportunidades de paralelismo

- T002 y T003 en Fase 1 son paralelizables.
- T014 y T015 en Fase 4 son paralelizables con T016.
- T024, T025, T026 y T027 en la fase final son tareas de pulido que pueden ejecutarse en paralelo.

## Estrategia de entrega incremental

1. Completar Fase 1 y Fase 2 como base estable.
2. Entregar la Historia de usuario 1 primero como MVP funcional.
3. Añadir filtros y resumen para ampliar la utilidad.
4. Implementar edición y eliminación para cerrar el ciclo de gestión de tareas.
5. Pulir estilos, documentación y pruebas al final.
