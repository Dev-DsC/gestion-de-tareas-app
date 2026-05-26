# Plan de implementación: TaskCampus MVP

**Rama**: `001-taskcamp-mvp` | **Fecha**: 2026-05-25 | **Especificación**: `spec.md`

**Entrada**: Especificación de la funcionalidad desde `/specs/taskcamp/spec.md`

## Resumen

TaskCampus MVP entregará una aplicación web para gestionar tareas académicas con un backend Python que expone una API REST y un frontend ligero en TypeScript, HTML y Tailwind CSS. El backend persistirá tareas en un archivo JSON y ofrecerá operaciones CRUD, filtros por estado/prioridad/asignatura y un endpoint de resumen. El frontend consumirá esta API para mostrar la lista de tareas, habilitar edición y eliminación, y presentar métricas de progreso.

## Contexto técnico

**Lenguaje/Versión**: Python 3.11+, TypeScript 5.x, HTML5, Tailwind CSS 3.x

**Dependencias principales**: Flask para el backend, Tailwind CSS para estilos, TypeScript para la lógica del frontend.

**Almacenamiento**: Archivo JSON local (`backend/data/tareas.json`).

**Pruebas**: pytest para backend, pruebas de integración manual para frontend/API.

**Plataforma objetivo**: Aplicación web local que se ejecuta en navegador moderno y servidor Python.

**Tipo de proyecto**: Aplicación web (frontend + backend).

**Metas de rendimiento**: respuesta local < 200ms en operaciones CRUD básicas; carga de UI rápida y accesible.

**Restricciones**:

- Persistencia en archivo JSON, sin base de datos relacional.
- Frontend debe usar TypeScript y Tailwind.
- Backend debe ser Python y exponer API REST.
- No se requiere autenticación en MVP.

**Escala/alcance**: solución de bajo volumen para un solo usuario o grupo pequeño de estudiantes, centrada en gestión académica básica de tareas.

## Verificación de la constitución

La solución propuesta cumple con la constitución de TaskCampus:

- frontend en TypeScript, HTML y Tailwind,
- backend en Python con persistencia en JSON,
- API REST para CRUD y resumen,
- documentación de README y flujo de GitHub.

No se identificaron violaciones de constitución en esta fase.

## Estructura del proyecto

### Documentación de la característica

```text
specs/taskcamp/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api.md
└── spec.md
```

### Código fuente (repositorio raíz)

```text
backend/
├── app.py
├── data/
│   └── tareas.json
└── requirements.txt

frontend/
├── index.html
├── src/
│   └── app.ts
├── styles/
│   └── styles.css
└── package.json

tests/
├── backend/
└── frontend/
```

**Decisión de estructura**: se selecciona una aplicación web con `backend/` y `frontend/` separados para mantener una frontera clara entre la API Python y la interfaz TypeScript. Esta estructura es coherente con los requisitos y permite un desarrollo incremental con pruebas específicas de cada capa.

## Seguimiento de complejidad

No se requieren justificaciones adicionales: el diseño permanece dentro de una única arquitectura de aplicación web simple, sin proyectos adicionales ni patrones de complejidad innecesaria.
