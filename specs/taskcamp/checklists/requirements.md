# Checklist: Validación de requisitos de TaskCampus MVP

**Purpose**: Evaluar la calidad, claridad y cobertura de los requisitos escritos para el MVP de TaskCampus.
**Created**: 2026-05-26
**Feature**: `spec.md`

## Requirement Completeness

- [ ] CHK001 - ¿Están definidos todos los requisitos funcionales para crear, listar, filtrar, editar, eliminar y resumir tareas? [Completeness, Spec §Requisitos]
- [ ] CHK002 - ¿Están documentados los criterios de éxito específicos para creación, filtrado, edición, eliminación y resumen de tareas? [Completeness, Spec §Criterios de éxito]
- [ ] CHK003 - ¿Están los requisitos de plataforma y persistencia del MVP claros y completos para la aplicación web con backend Python y almacenamiento JSON? [Completeness, Plan > Contexto técnico]
- [ ] CHK004 - ¿Están los requisitos de filtrado completos para estado, prioridad y asignatura, incluyendo casos sin coincidencias? [Completeness, Spec §Historia de usuario 2]

## Requirement Clarity

- [ ] CHK005 - ¿Se define claramente qué se entiende por "prioridad alta" y cómo debe contarse en el resumen? [Clarity, Spec §RF-006]
- [ ] CHK006 - ¿Se especifica el comportamiento esperado cuando se crea o edita una tarea con una fecha de entrega en el pasado? [Clarity, Spec §Casos límite]
- [ ] CHK007 - ¿Se describe con precisión si la lista de tareas debe soportar paginación, ordenación o un límite de elementos visibles? [Ambiguity, Spec §RF-002]
- [ ] CHK008 - ¿Se especifica el resultado exacto al filtrar por estado, prioridad o asignatura en términos de tareas devueltas? [Clarity, Spec §Historia de usuario 2]

## Requirement Consistency

- [ ] CHK009 - ¿Son consistentes los requisitos funcionales con el supuesto de un solo usuario sin autenticación? [Consistency, Spec §Supuestos]
- [ ] CHK010 - ¿Coinciden los requisitos de la API REST del plan con los requisitos funcionales de filtrado y resumen del spec? [Consistency, Spec §RF-003, Plan > Resumen de la API]
- [ ] CHK011 - ¿Es coherente la suposición de persistencia JSON con los criterios de éxito y los casos límite definidos? [Consistency, Spec §Supuestos]

## Acceptance Criteria Quality

- [ ] CHK012 - ¿Son las condiciones de aceptación mensurables y verificables, o están redactadas de forma vaga con "puede" y sin criterios cuantitativos? [Measurability, Spec §Criterios de éxito]
- [ ] CHK013 - ¿Se define el resumen de tareas con contadores específicos y no solo con descripciones generales de información? [Measurability, Spec §RF-006]

## Scenario Coverage

- [ ] CHK014 - ¿Se abordan los escenarios de lista vacía y resumen sin tareas en los requisitos? [Coverage, Edge Case, Spec §Casos límite]
- [ ] CHK015 - ¿Se definen escenarios alternativos para editar o eliminar una tarea que ya no existe? [Coverage, Exception Flow, Spec §Casos límite]
- [ ] CHK016 - ¿Se documenta el comportamiento cuando el filtrado no produce coincidencias? [Coverage, Gap, Spec §Historia de usuario 2]

## Edge Case Coverage

- [ ] CHK017 - ¿Están definidos los requisitos para la creación de tareas sin campos obligatorios? [Edge Case, Gap, Spec §Casos límite]
- [ ] CHK018 - ¿Se cubre el caso límite de fecha de entrega en el pasado en requisitos y aceptación? [Edge Case, Gap, Spec §Casos límite]
- [ ] CHK019 - ¿Están documentados los requisitos de resiliencia frente a fallos de persistencia JSON o datos corruptos? [Edge Case, Gap, Plan > Almacenamiento]

## Dependencies & Assumptions

- [ ] CHK020 - ¿Está documentada la suposición de que el MVP no requiere autenticación y sus implicaciones en seguridad y alcance? [Assumption, Spec §Supuestos]
- [ ] CHK021 - ¿Están claramente identificadas las dependencias entre el frontend TypeScript, el backend Python y la persistencia JSON? [Dependency, Plan > Contexto técnico]
- [ ] CHK022 - ¿Se reconoce y documenta la dependencia de la API REST para la interfaz web en el plan y el spec? [Dependency, Spec §Requisitos, Plan > Resumen]

## Ambiguities & Conflicts

- [ ] CHK023 - ¿Se define de forma consistente qué valores puede tomar el campo "estado" de una tarea? [Ambiguity, Spec §RF-001]
- [ ] CHK024 - ¿Hay alguna contradicción entre el alcance sin autenticación y la arquitectura descrita para frontend y backend? [Conflict, Spec §Supuestos, Plan > Contexto técnico]
- [ ] CHK025 - ¿Se ha aclarado si la aplicación debe manejar varios usuarios o permanecer como una solución de un solo usuario en el MVP? [Ambiguity, Spec §Supuestos]

## Notes

- Utilice esta lista para revisar los requisitos escritos, no para validar la implementación técnica.
- Agregue comentarios en el archivo si alguna pregunta requiere aclaración adicional.
