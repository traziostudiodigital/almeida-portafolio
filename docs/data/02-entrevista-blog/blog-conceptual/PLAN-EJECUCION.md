# PLAN-EJECUCION.md — Micro-proyecto blog-conceptual

## Estado actual (2026-11-08)
- Entrevista 1 rectificada + Entrevista 2 (bloques 5–10) completadas e incorporadas.
- Respuestas de David (`respuestas-david.md`) procesadas en T7 (2ª pasada).
- T1, T2 y T7 completadas.
- **T2 ejecutada**: 5 secciones provisionales (SEC-001 Heredar, SEC-002 Coleccionar, SEC-003 Tasación, SEC-004 Ley y fronteras, SEC-005 Aula) en `editorial/taxonomia.md`; 48 temas con `padre_id`; 31 títulos con `seccion_id` único.
- 18 casos identificados C01–C18 en `matriz/banco-casos.csv` (casos sin documento en mano pasaron a AMARILLO según regla 7.11).
- 36 temas de Tarjeta A + 12 nichos en `matriz/matriz-temas.csv` con IDs estables (TEM-001…TEM-048).
- `matriz/titulos.csv` con 31 títulos (fuente y sugeridos) + columna `seccion_id`.
- `verificar/verificar.md` actualizado con 48 V-ids y sección de 10 Contradicciones.
- Creado `BACKLOG-CONTENIDO.md` con R15–R18 y preguntas de documentos (DOC-01…06).
- Fuentes en `fuentes/` son solo lectura; nunca se editan.
- **T2b/T2c en Fase C**: T2b ✅ (ajustes de matriz); T2c ✅ (sincronización y verificaciones).
- SEO-conceptos.md y CATALOGO-FUNCIONES.md **congelados hasta T6, no leer**.

## Decisiones tomadas
1. Zona conceptual: `docs/data/02-entrevista-blog/blog-conceptual/` (micro-proyecto independiente, solo lectura Fuentes, decisiones en AGENTS.md/DECISIONS.md/TASKS.md).
2. Zona desarrollo: `/blog/` raíz reservada para Astro estático, repo independiente a futuro. No tocar `web/` ni `project.json` existentes.
3. Simbiosis por carpetas separadas + registro en `project.json` (entrada `blog` al final).
4. T1 completada y T7 (Fase B) ejecutada con rectificación de Entrevista 1 y bloques 5–10 de Entrevista 2.
5. Etiqueta `[DAVID]` introducida en `AGENTS.md` para memorias/pistas del hijo hasta confirmación de Luis.
6. Semáforo VERDE exige documento en mano (los casos sin documento disponible se mantienen en AMARILLO).

## Plan de fases
- **Fase A (completada)**: crear estructura micro-proyecto + T1.
- **Fase B (completada)**: T7 — incorporar nuevas extracciones de rectificación e2-b5-b10, reestructurar matrices, actualizar banco-casos, verificar.md, titulos.csv y LEEME.md.
- **Fase C (en curso)**: T2 ✅ (estructura secciones provisionales) → T3 (tipos de artículo + plantillas + esquema + artículos.csv + documentos.csv + política editorial) → T4 (ficha y manual del padre) → PILOTO (artículo piloto) → T5 (kit lanzamiento + calendario 3 meses) → T6 (funciones apoyo por fases F1/F2/F3) → T8 (agentes editoriales) → T9 (paquete traspaso Astro + regla de parada).

## Regla de ahorro de tokens (IMPORTANTE)
En cada sesión nueva de blog, **leer SOLO**:
1. `PLAN-EJECUCION.md` (este archivo)
2. `AGENTS.md` (reglas de contenido y token)
3. `TASKS.md` (casillas T1–T8)
4. El archivo que la tarea nombre explícitamente

*Excepción:* En T7 y T2 se permiten hasta 8 archivos por sesión si la tarea los nombra explícitamente.

Nunca leer el repositorio raíz completo (`web/`, `cotizador/`, `scripts/`, `docs/ARCHITECTURE.md`, etc.). Referenciar archivos externos por ruta sin duplicar contenido. Si la tarea no nombra un archivo, asumir que no se necesita.

## Archivos generados / actualizados
- `docs/data/02-entrevista-blog/blog-conceptual/AGENTS.md` (etiqueta [DAVID] + regla VERDE)
- `docs/data/02-entrevista-blog/blog-conceptual/matriz/matriz-temas.csv` (36 temas + 12 nichos, 15 columnas)
- `docs/data/02-entrevista-blog/blog-conceptual/matriz/titulos.csv` (nuevo, 31 títulos)
- `docs/data/02-entrevista-blog/blog-conceptual/matriz/LEEME.md` (nuevo, diccionario)
- `docs/data/02-entrevista-blog/blog-conceptual/matriz/banco-casos.csv` (C01–C18, semáforos ajustados)
- `docs/data/02-entrevista-blog/blog-conceptual/verificar/verificar.md` (48 V-ids + Contradicciones)
- `docs/data/02-entrevista-blog/blog-conceptual/PLAN-EJECUCION.md`
- `docs/data/02-entrevista-blog/blog-conceptual/TASKS.md`
- `docs/data/02-entrevista-blog/blog-conceptual/DECISIONS.md`

## Próximo punto de ejecución
Ejecutar **T3b · Plantillas, política editorial y documentos** (plantillas en `editorial/plantillas/`, `politica-editorial.md`, `matriz/documentos.csv`) — tras PILOTO con borrador real de Luis. T3a ✅ completada (articulos.csv + esquema-articulo.md).

---
*Este archivo persiste entre chats. Al iniciar una nueva sesión de blog, leer solo los 4 archivos superiores + el que la tarea nombre. No releer el megaproyecto.*
