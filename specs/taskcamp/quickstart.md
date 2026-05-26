# Quickstart: TaskCampus MVP

## Requisitos previos

- Python 3.11 o superior
- Node.js 18+ y npm (para compilar el frontend en TypeScript y Tailwind)
- Git

## Iniciar el backend

1. Abrir un terminal en la raíz del repositorio.
2. Navegar a la carpeta del backend:

```bash
cd backend
```

3. Crear y activar un entorno virtual:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

4. Instalar dependencias:

```powershell
pip install -r requirements.txt
```

5. Ejecutar el servidor backend:

```powershell
python app.py
```

6. El backend quedará disponible en `http://localhost:5000`.

## Iniciar el frontend

1. En una terminal nueva, navegar a la carpeta del frontend:

```bash
cd frontend
```

2. Instalar dependencias:

```bash
npm install
```

3. Iniciar el servidor de desarrollo:

```bash
npm run dev
```

4. Abrir el navegador y acceder a `http://localhost:5173` o la URL que muestre el servidor.

## Uso básico

- Crear tareas desde la interfaz.
- Ver la lista completa de tareas.
- Filtrar tareas por estado, prioridad o asignatura.
- Editar o eliminar tareas existentes.
- Consultar el resumen de tareas en la interfaz.

## Notas de implementación

- El frontend consume la API REST expuesta por el backend en `http://localhost:5000/api/tareas`.
- El backend persiste las tareas en un archivo JSON local.
