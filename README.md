# TaskCampus MVP

TaskCampus es una aplicación web para gestionar tareas académicas con un frontend en TypeScript, HTML y Tailwind y un backend en Python con persistencia en JSON.

## Estructura del proyecto

- `backend/`: servidor Python y persistencia JSON.
- `frontend/`: interfaz web con TypeScript, Vite y Tailwind.
- `specs/taskcamp/`: documentación de especificación, plan, tareas y contratos.
- `tests/backend/`: pruebas unitarias del backend.

## Requisitos previos

- Python 3.11+
- Node.js 18+ y npm
- Git

## Ejecutar el backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

El backend quedará disponible en `http://localhost:5000`.

## Ejecutar el frontend

```bash
cd frontend
npm install
npm run dev
```

Abrir el navegador en `http://localhost:5173` o en la URL que muestre Vite.

## Funcionalidades disponibles

- Crear tareas con título, descripción, asignatura, fecha de entrega, prioridad y estado.
- Listar todas las tareas.
- Filtrar tareas por estado, prioridad o asignatura.
- Editar tareas existentes.
- Eliminar tareas.
- Consultar un resumen con total de tareas, pendientes, finalizadas y prioridad alta.

## Notas

- El backend guarda las tareas en `backend/data/tareas.json`.
- El frontend consume la API REST en `http://localhost:5000/api/tareas`.
