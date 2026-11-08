# TASKS.md — Micro-proyecto blog-conceptual (T1–T8)

- [x] **T1 · Normalizar fuentes** (COMPLETADA)
  - `matriz/banco-casos.csv` creado con C01–C18
  - `verificar/verificar.md` creado con V-001…V-048 y sección Contradicciones
  - `matriz/matriz-temas.csv` estructurado con 36 temas Tarjeta A + 12 nichos
  - `matriz/titulos.csv` y `matriz/LEEME.md` creados

- [x] **T2 · Estructura del blog** (COMPLETADA — 2026-11-07, provisional)
  - 5 secciones por propósito del lector: SEC-001 Heredar, SEC-002 Coleccionar, SEC-003 Tasación, SEC-004 Ley y fronteras, SEC-005 Aula
  - `editorial/taxonomia.md` entregado con SEC-/SER-/ETQ-, páginas fijas, reglas de crecimiento y tabla de conteo (umbral ≥8 respaldados, ≥2 casos, ≥2 públicos)
  - `matriz-temas.csv` actualizado con `padre_id` (48 temas asignados, ninguno sin destino)
  - `matriz/titulos.csv` con `seccion_id` único y semáforos corregidos (TIT-012, TIT-017, TIT-025 pasados a AMARILLO por depender de C03)
  - Pendiente: validar con Luis los nombres de navegación
  - [T2b] ✅ Ajustes de titulos.csv: TIT-030 "aplicada", TIT-020 excluido, remoción caso_id TIT-014/017/018; TIT-032..043 origen=sugerido + columna fuente_bloque
  - [T2c] ✅ Sincronización taxonomía, LEEME.md y TASKS.md

- [x] **T3a · Registro y esquema de artículos** (COMPLETADA — 2026-11-08)
  - `matriz/articulos.csv` creado con 42 filas (una por título no excluido) y 35 columnas (26 base + 9 T2b), sembrado desde titulos.csv con estado=idea
  - `editorial/esquema-articulo.md` creado (≤80 líneas): frontmatter YAML 1:1 con columnas, vocabularios controlados, tipos provisionales, cuerpo mínimo

- [ ] **T3b · Plantillas, política editorial y documentos** (tras PILOTO con borrador real de Luis)
  - Tipos por función: ATRAER (mito vs. realidad, explicador legal) / CONFIANZA (caso real anonimizado, polémico/opinión, serie educativa larga) / CONVERTIR (guía de proceso, comparativa de errores costosos)
  - **Tipos nuevos de formato** (T2b): `comentario` (300–600 pal.), `lectura` (lectura comentada con cita breve y enlace, sin republicar), `nota_breve` (hecho puntual 100–200 pal.)
  - Cada tipo nuevo lleva plantilla propia en `editorial/plantillas/`
  - `editorial/politica-editorial.md` borrador
  - `matriz/documentos.csv` (doc_id, tipo, ubicacion, derechos, publicable, art_ids)
  - Columnas de articulos.csv: `art_id` (ART-001…), `titulo_trabajo`, `estado` (idea|ficha|base_luis|adaptado|verificado|editado|programado|publicado|actualizado|archivado), `tipo` (comentario|lectura|nota_breve), `funcion` (atraer|confianza|convertir), `seccion_id`, `serie_id`, `tema_id`, `caso_ids`, `doc_ids`, `publico_primario`, `publico_secundario`, `emocion_lector` (curiosidad|miedo_a_perder|duda|orgullo|urgencia|confianza), `pregunta_que_responde`, `creencia_vs_realidad`, `semaforo`, `polémico` (si|no), `verificar_ids`, `origen_idea` (luis|david|lector|datos), `cta`, `fecha_prevista`, `fecha_publicada`, `slug`, `lang`, `translation_key`, `notas`.
  - **Columnas nuevas T2b (al final)**: `keyword_principal`, `intencion_busqueda` (informacional|transaccional|navegacional), `faq` (si|no), `fecha_revision`, `revisar_en`, `fuente_primaria_url`, `evento_fecha`, `urgencia` (alta|media|baja), `opinion` (hecho|opinion|mixto).
  - **Actualidad**: solo como etiqueta transversal `ETQ-005` / `/la-mirada-del-perito/`, no como tipo de artículo propio. Activable en el mes 2–3 con ~10 piezas para promover a sección.
  - Reglas: IDs estables; nunca se borran filas (estado archivado); columnas nuevas solo al final y documentadas.

- [ ] **T4 · Ficha y manual del padre**
  - `editorial/ficha-aporte.md` (5 campos + ejemplo VERDE)
  - `editorial/guia-padre.md` (máx. 2 páginas)

- [ ] **PILOTO · Artículo piloto**
  - Un tema real recorre el circuito completo antes de afinar agentes.

- [ ] **T5 · Kit de lanzamiento y calendario**
  - `planificacion/kit-lanzamiento.md` (8–12 artículos) — **ordenar por preparación (material respaldado), no por el orden del menú**; el kit se apoya en Coleccionar y Tasación, con 3 piezas sólidas de Heredar
  - `planificacion/calendario-3-meses.md` (4/mes)
  - Nota: Heredar va primera en el menú (navegación), pero el orden del kit es por preparación de fuentes

- [ ] **T6 · Funciones de apoyo por fases**
  - `planificacion/funciones-apoyo-fases.md` (F1/F2/F3)

- [x] **T7 · Incorporar nuevos bloques** (COMPLETADA — Fase B y 2ª pasada)
  - Guardados en `fuentes/` sin editar (rectificación e1 y e2 bloques 5–10)
  - Actualizados fila a fila: `matriz-temas.csv`, `banco-casos.csv`, `verificar.md`, `DECISIONS.md`
  - Incorporadas respuestas de David (`respuestas-david.md`) y creado `BACKLOG-CONTENIDO.md` (R15–R18)

- [ ] **T8 · Agentes editoriales** (tras cerrar T3 y T4)
  - Un prompt por agente para procesar los borradores de Luis: adaptador (borrador técnico → plantilla comercial por tipo), verificador de hechos (extrae afirmaciones, exige fuente, devuelve lista VERIFICAR para Luis), títulos (variantes gancho sin afirmar nada no respaldado), etiquetado/SEO (taxonomía, series, enlaces internos, frontmatter), casos (semáforo, anonimización, rótulo "basado en hechos reales"), revisor final (español neutro, Cero Invención).
  - Entregable: `editorial/agentes/*.md` + flujo de uso.

- [ ] **T9 · Paquete de traspaso a Astro** (tras T8)
  - `CONTENT-SCHEMA.md` derivado de `esquema-articulo.md`
  - Reglas de nombres y carpetas
  - Taxonomía exportada en JSON
  - Lista de páginas y componentes necesarios (de T6)
  - *Regla de parada:* tras T9, no se amplía infraestructura hasta tener 8–12 artículos publicados.
