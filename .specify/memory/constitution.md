<!--
Informe de impacto de sincronización
- Cambio de versión: 1.0.2 → 1.1.0
- Principios modificados: ampliado el enfoque estudiantil, añadidas expectativas explícitas de persistencia REST/API y documentación
- Secciones añadidas: persistencia JSON, requisito de frontend con Tailwind, README y requisitos de evidencia en GitHub
- Secciones eliminadas: ninguna
- Plantillas revisadas: ✅ .specify/templates/constitution-template.md, ✅ .specify/templates/plan-template.md, ✅ .specify/templates/spec-template.md, ✅ .specify/templates/tasks-template.md
- Seguimiento pendiente: ninguno
-->

# Constitución de TaskCampus

## Principios fundamentales

### 1. Claridad centrada en el estudiante

TaskCampus DEBE priorizar una gestión de tareas clara y accesible para estudiantes. Cada pantalla, formulario y flujo DEBE reducir la fricción para registrar tareas, seguir fechas de entrega y revisar el avance.

### 2. Desarrollo guiado por especificaciones

Toda funcionalidad DEBE estar respaldada por especificaciones explícitas antes de implementarse. Las características, criterios de aceptación y modelos de datos DEBEN documentarse en los artefactos de Spec Kit para que el desarrollo permanezca alineado con el objetivo de gestión académica de tareas.

### 3. Integridad confiable de CRUD y avance

Las operaciones de crear, leer, actualizar y eliminar DEBEN preservar la precisión de las tareas y la consistencia del estado. Los registros de tareas DEBEN incluir título, descripción, asignatura, fecha de entrega, prioridad y estado, y la aplicación DEBE evitar pérdidas silenciosas de datos.

### 4. Arquitectura web mínima y mantenible

El sistema DEBE mantenerse simple y mantenible. El frontend DEBE usar TypeScript, HTML y Tailwind CSS, y el backend DEBE usar Python con persistencia en archivo JSON. Las decisiones de implementación DEBEN favorecer la claridad, bajo costo operativo y facilidad de cambio sobre la complejidad prematura.

### 5. Retroalimentación continua y progreso medible

El proyecto DEBE entregar valor visible temprano y mejorar de forma continua. Cada iteración DEBE incluir un recorrido de usuario comprobable para creación de tareas, filtrado, edición, eliminación y revisión de resumen, con progreso registrado en código, documentación e historial de commits.

## Restricciones adicionales

- La aplicación DEBE soportar un flujo de trabajo web para gestionar tareas académicas, entregas y fechas de entrega.
- El frontend DEBE implementarse en TypeScript, HTML y Tailwind CSS.
- El backend DEBE implementarse en Python y persistir tareas en un archivo JSON.
- El frontend DEBE consumir la API REST del backend para las operaciones CRUD de tareas y los métricos de resumen.
- El producto DEBE permitir registrar tareas con título, descripción, asignatura, fecha de entrega, prioridad (baja, media, alta) y estado (pendiente, en proceso, finalizada).
- El producto DEBE permitir listar todas las tareas, filtrar por estado, prioridad o asignatura, editar tareas existentes, eliminar tareas y mostrar un resumen con totales de todas las tareas, pendientes, finalizadas y de alta prioridad.
- El repositorio DEBE incluir un README con instrucciones de configuración, uso y flujo de desarrollo.
- GitHub DEBE usarse para control de versiones, gestión de ramas, revisiones de pull request y evidencia de las fases de implementación.
- El historial de commits DEBE reflejar las fases del proyecto: configuración del repositorio, especificación, planificación, implementación del backend, implementación del frontend, pruebas, documentación y publicación.
- El producto DEBE almacenar solo los datos necesarios para la gestión académica de tareas; los datos personales sensibles DEBEN permanecer fuera de alcance.
- Las decisiones técnicas DEBEN alinearse con el objetivo de ayudar a los estudiantes a organizar actividades académicas, no con la construcción de características amplias de gestión de proyectos.
- La terminología de cara al usuario DEBE reflejar los conceptos académicos de tareas: tareas, entregas, estado y fechas de entrega.

## Flujo de trabajo de desarrollo

- Los cambios en el producto DEBEN comenzar en los artefactos de Spec Kit: spec.md, plan.md y tasks.md.
- Cada funcionalidad DEBE tener una historia de usuario correspondiente en Spec Kit que pueda probarse de forma independiente.
- La disciplina de ramas y PR en GitHub DEBE seguirse; las ramas DEBEN nombrarse claramente y los PR DEBEN incluir el artefacto de Spec Kit relacionado.
- Los PR DEBEN incluir una breve justificación que vincule el cambio con la constitución, el artefacto de Spec Kit relevante y cualquier decisión arquitectónica que afecte la pila TypeScript/Python.
- Las revisiones DEBEN verificar que el trabajo nuevo no viola el principio de mantener TaskCampus simple, enfocado en el estudiante y guiado por especificaciones.
- La documentación del README DEBE existir antes de la publicación final y actualizarse por cualquier cambio en el backend o frontend.
- Los pull requests DEBEN hacer referencia a la constitución y demostrar cómo el trabajo implementa los principios fundamentales del proyecto.

## Gobernanza

- Esta constitución es la fuente de la verdad para las decisiones del proyecto y las expectativas de calidad.
- Las enmiendas requieren una justificación documentada en los artefactos de Spec Kit y la aprobación de revisión del responsable del desarrollo o líder del proyecto.
- Los incrementos de versión siguen versionado semántico:
  - MAJOR para cambios de gobernanza o principios que alteren la disciplina del proyecto,
  - MINOR para añadir nuevos principios, restricciones tecnológicas obligatorias o expectativas de flujo de trabajo,
  - PATCH para aclaraciones y mejoras de redacción.
- Cada PR que afecte la arquitectura, el flujo de trabajo o el alcance del producto DEBE referenciar esta constitución y notar el cumplimiento en la descripción.
- Los pull requests de GitHub, el historial de ramas y la documentación del README son los mecanismos principales de revisión de cumplimiento constitucional.

**Versión**: 1.1.0 | **Ratificada**: 2026-05-25 | **Última enmienda**: 2026-05-25
