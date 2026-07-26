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

## Usar MongoDB en el backend (opcional)

Para ejecutar el backend con MongoDB en lugar de almacenamiento JSON, exporta la variable de entorno `MONGO_URI` apuntando a tu servidor Mongo.

Ejemplo para Linux / macOS:

```bash
export MONGO_URI="mongodb://localhost:27017"
export MONGO_DB="taskcampus"
export MONGO_COLLECTION="tareas"
python app.py
```

Ejemplo para PowerShell (Windows):

```powershell
$env:MONGO_URI = "mongodb://localhost:27017"
$env:MONGO_DB = "taskcampus"
$env:MONGO_COLLECTION = "tareas"
python app.py
```

Si `MONGO_URI` está presente, el backend dirigirá todas las operaciones CRUD y el resumen contra la colección Mongo indicada. Si no está presente, se mantiene el comportamiento por defecto con el archivo JSON (`backend/data/tareas.json`).

## Conectar con Mongo Compass (Mongo local)

Si ya tienes MongoDB instalado y usas Mongo Compass, puedes conectar el backend directamente a tu instancia local sin Docker.

1. Abre MongoDB Compass y conéctate a `mongodb://localhost:27017`.
2. En Compass crea (si no existe) la base de datos `taskcampus` y la colección `tareas`.
3. En PowerShell exporta las variables de entorno y ejecuta la app:

```powershell
$env:MONGO_URI = "mongodb://localhost:27017"
$env:MONGO_DB = "taskcampus"
$env:MONGO_COLLECTION = "tareas"
python backend/app.py
```

4. Prueba la API con `Invoke-RestMethod` (PowerShell) o `curl`:

PowerShell:
```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/tareas -ContentType "application/json" -Body (@{titulo='Prueba'; descripcion='desde PowerShell'; estado='pendiente'; prioridad='media'; asignatura='X'} | ConvertTo-Json)
```

curl (bash):
```bash
curl -X POST http://localhost:5000/api/tareas \
	-H "Content-Type: application/json" \
	-d '{"titulo":"Prueba","descripcion":"desde curl","estado":"pendiente","prioridad":"media","asignatura":"X"}'
```

Si tu servidor Mongo requiere autenticación, usa un `MONGO_URI` con credenciales o configura un usuario desde Compass y sigue las buenas prácticas para no commitear credenciales (ver sección "No pongas tus credenciales en el repositorio").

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
