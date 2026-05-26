# Checklist: Cumplimiento de la rúbrica de TaskCampus

**Purpose**: Evaluar si la documentación y el plan del proyecto cubren los requisitos mínimos de la rúbrica de TaskCampus para un sistema simple de gestión de tareas académicas.
**Created**: 2026-05-25
**Feature**: `spec.md`

## Requirement Completeness

- [ ] CHK001 - ¿La especificación describe claramente el problema, el objetivo, los usuarios, las historias de usuario y los requisitos funcionales esperados? [Completeness, Spec §Escenarios de usuario y pruebas]
- [ ] CHK002 - ¿La especificación incluye requisitos no funcionales o supuestos sobre el uso de frontend en TypeScript + HTML + Tailwind y backend en Python con persistencia JSON? [Completeness, Spec §Supuestos, Plan > Contexto técnico]
- [ ] CHK003 - ¿El plan técnico documenta un conjunto de fases de implementación que cubran el desarrollo y entrega del MVP? [Completeness, Plan > Resumen]
- [ ] CHK004 - ¿La lista de tareas cubre los entregables esperados para frontend, backend, documentación y pruebas básicas? [Completeness, tasks.md]
- [ ] CHK005 - ¿Los requisitos funcionales incluyen explícitamente registrar, listar, filtrar, editar, eliminar tareas y mostrar resumen? [Completeness, Spec §Requisitos funcionales]
- [ ] CHK006 - ¿La documentación del proyecto especifica la estructura del repositorio y los artefactos mínimos (specs/, frontend/, backend/, README.md, .gitignore)? [Gap, Spec §Supuestos]

## Requirement Clarity

- [ ] CHK007 - ¿Se define con claridad qué endpoints REST son necesarios para la interacción entre frontend y backend? [Clarity, Spec §Requisitos funcionales, contracts/api.md]
- [ ] CHK008 - ¿Las fases de la implementación están descritas con suficiente detalle para distinguir el alcance de cada etapa? [Clarity, Plan > Resumen]
- [ ] CHK009 - ¿Se establece qué evidencia de control de versiones se espera como parte de la entrega (commits, ramas, pull requests)? [Clarity, Gap]
- [ ] CHK010 - ¿Se describe qué debe incluir el README del proyecto para considerarse completo y útil? [Clarity, Gap]

## Requirement Consistency

- [ ] CHK011 - ¿Los requisitos del spec, plan y tareas son consistentes entre sí respecto a las funcionalidades mínimas del MVP? [Consistency, Spec §Requisitos, Plan > Resumen, tasks.md]
- [ ] CHK012 - ¿El plan técnico está alineado con la tecnología declarada en la especificación y el modelo de datos? [Consistency, Spec §Supuestos, Plan > Contexto técnico, data-model.md]
- [ ] CHK013 - ¿La lista de tareas refleja las fases y prioridades establecidas en el plan técnico? [Consistency, Plan > Resumen, tasks.md]

## Acceptance Criteria Quality

- [ ] CHK014 - ¿Los criterios de éxito definidos son medibles y abarcan los resultados funcionales y de documentación esperados? [Measurability, Spec §Criterios de éxito]
- [ ] CHK015 - ¿La rúbrica de entrega incluye criterios de aceptación para la funcionalidad del backend, la consumición de API REST y la organización del repositorio? [Measurability, Gap]

## Scenario Coverage

- [ ] CHK016 - ¿Se documenta el comportamiento del sistema para los casos de uso principales y los casos límite relevantes del MVP? [Coverage, Spec §Casos límite]
- [ ] CHK017 - ¿Se especifica la experiencia esperada al filtrar tareas y al mostrar un resumen con contadores? [Coverage, Spec §Historia de usuario 2, Historia de usuario 4]
- [ ] CHK018 - ¿Los entregables de la lista de tareas incluyen tanto el frontend como el backend y la coordinación entre ellos? [Coverage, tasks.md]

## Edge Case Coverage

- [ ] CHK019 - ¿Se documenta qué debe ocurrir cuando la lista de tareas está vacía o cuando no existen coincidencias de filtro? [Edge Case, Spec §Casos límite]
- [ ] CHK020 - ¿Se explicita cómo debe comportar el sistema ante datos corruptos o errores de persistencia JSON? [Edge Case, Gap, Plan > Contexto técnico]

## Dependencies & Assumptions

- [ ] CHK021 - ¿Están identificadas las dependencias entre frontend, backend, persistencia JSON y la API REST? [Dependency, Plan > Contexto técnico]
- [ ] CHK022 - ¿Se documenta el supuesto de un solo usuario sin autenticación y su impacto en el alcance del MVP? [Assumption, Spec §Supuestos]

## Ambiguities & Conflicts

- [ ] CHK023 - ¿Se resuelven ambigüedades sobre los nombres y ubicaciones de los documentos principales esperados en la rúbrica? [Ambiguity, Gap]
- [ ] CHK024 - ¿Existen contradicciones entre el alcance declarado del MVP y la estructura de fases reportada en el plan? [Conflict, Plan > Resumen]

## Notes

- Esta lista está diseñada para revisar la documentación y los requisitos del proyecto frente a la rúbrica solicitada, no para validar código o comportamiento en ejecución.
- Añada comentarios en el archivo si alguna pregunta requiere aclaración adicional.
