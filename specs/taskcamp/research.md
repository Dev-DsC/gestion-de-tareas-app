# Investigación de diseño: TaskCampus MVP

## Decisiones principales

- Implementar el backend en Python 3.11+ usando Flask como servidor HTTP ligero.
- Persistir las tareas en un archivo JSON (`backend/data/tareas.json`) para cumplir la restricción de almacenamiento simple.
- Implementar el frontend como una aplicación ligera en HTML, TypeScript y Tailwind CSS.
- Exponer una API REST con endpoints CRUD para tareas y un endpoint de resumen.
- Permitir filtrado en la API por `estado`, `prioridad` y `asignatura`.

## Racional

- Flask ofrece una capa mínima de servidor web sin agregar complejidad innecesaria, lo que coincide con la constitución de una arquitectura mantenible y simple.
- La persistencia en JSON facilita el desarrollo local, la inspección manual de datos y la entrega rápida de un MVP sin base de datos.
- Un frontend en TypeScript y Tailwind permite una interfaz moderna y accesible sin introducir un framework de UI pesado.
- La API REST garantiza una separación clara entre frontend y backend, lo que facilita pruebas, mantenimiento y futuras mejoras.

## Alternativas consideradas

- Usar FastAPI para una API más estructurada y con documentación automática. Se descartó porque añade más dependencias y complejidad para el alcance MVP.
- Usar SQLite o una base de datos relacional. Se descartó porque la petición explícita es persistencia en archivo JSON y el alcance actual no requiere un motor de base de datos.
- Usar React/Vite u otro framework SPA. Se descartó a favor de una implementación más ligera en TS + Tailwind para mantener la simplicidad y acelerar la entrega.

## Conclusión

Continuar con una arquitectura de aplicación web compuesta por:

- Backend Python + Flask con persistencia en JSON.
- Frontend estático en HTML + TypeScript + Tailwind.
- API REST para todas las operaciones de tarea y el resumen.

No quedan clarificaciones pendientes para esta fase inicial.
