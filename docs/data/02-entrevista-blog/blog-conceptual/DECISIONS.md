# DECISIONS.md — Log fechado de decisiones del micro-proyecto blog-conceptual

## 2026-11-05 — Fase A ejecutada
1. Zona conceptual creada en `docs/data/02-entrevista-blog/blog-conceptual/`.
2. Zona desarrollo reservada en `/blog/` y registrada en `project.json`.
3. T1 parcial ejecutada con C01–C15 y 10 nichos iniciales.

## 2026-11-07 — Fase B (T7) ejecutada
1. Incorporada rectificación entrevista 1 y bloques 5–10 entrevista 2.
2. `AGENTS.md` actualizado con etiqueta `[DAVID]` y semáforo VERDE (exige documento).
3. `matriz-temas.csv` reestructurada con 36 temas de Tarjeta A + 12 nichos.
4. Creados `matriz/titulos.csv` (31 títulos) y `matriz/LEEME.md` (diccionario).
5. `banco-casos.csv` ampliado con C16–C18; 6 casos pasados a AMARILLO (regla 7.11).
6. `verificar.md` actualizado con V-034…V-048 y sección de 10 Contradicciones.
7. `PLAN-EJECUCION.md` y `TASKS.md` actualizados (T1 y T7 completadas; T8 añadida).

## 2026-11-07 — T7 2ª pasada (respuestas de David)
1. D1 Idioma: ES al lanzamiento; campos lang, translation_key y rutas /en/ preparadas.
2. D2 Dominio: `blog.almeidaarte.com` [VERIFICAR], Cloudflare Pages y analítica propios.
3. D3 El blog no publica valor mínimo de obra; triaje en formulario.
4. D4 "Pregunta al perito": sección editorial, ≤1 respuesta pública/semana.
5. D5 Finanzas: blog no publica formas de cobro, monedas ni precios.
6. D6 Legal fuera de Cuba pendiente; CTA limitados a suscripción y contacto general.
7. D7 Contenido: sin pago al lanzamiento. Definición estricta del Cómo.
8. D8 Patrocinio: sin limitaciones comerciales de Luis; propuesta de Claude (rotulado "Patrocinado", separado, sin casas de subasta/galerías).

## 2026-11-08 — T2b (ajuste menor de arquitectura y contenidos)
1. Sincronizado `matriz/titulos.csv` con los 42 respaldados de `taxonomia.md`: añadidos TIT-032…TIT-043 (origen=fuente, [DICHO]); tabla de conteo actualizada.
2. Creada ETQ-005 "Actualidad" (hub `/la-mirada-del-perito/`): oculta hasta 3 piezas, se activa mes 2–3, se promueve a sección con ~10 piezas and ritmo estable.
3. `editorial/protocolo-actualidad.md`: formatos, circuito corto de 72 h y líneas rojas (rótulo "Opinión" + caja "Hechos y fuentes").
4. T3 ampliada: tipos nuevos `actualidad`, `lectura`, `nota_breve`; 9 columnas nuevas al final de `articulos.csv`.
5. `planificacion/SEO-conceptos.md` y `planificacion/CATALOGO-FUNCIONES.md` (FN-001…FN-035) creados como conceptos.
6. Idioma: traducción con IA + glosario ES–EN (`editorial/glosario-es-en.md`) + etiqueta "Traducido con ayuda de IA. El original en español prevalece".
7. Actualidad como corriente transversal (ETQ-005), activable en el mes 2–3; T5 ordena el kit por preparación de fuentes, no por el menú.

## 2026-11-08 — T2c (limpieza y sincronización matrices)
1. titulos.csv: correcciones TIT-030/020/014/017/018; TIT-032..043 origen=sugerido + columna fuente_bloque.
2. taxonomia.md: recálculo casos por sección, fix typo "si→se", limpieza nota SEC-005.
3. TASKS.md: T2b/T2c ✅; T3 tipos = comentario|lectura|nota_breve; Actualidad solo ETQ-005.
4. PLAN-EJECUCION.md: fecha, Fase C, SEO-conceptos.md y CATALOGO-FUNCIONES.md congelados hasta T6.
5. LEEME.md: documentada columna fuente_bloque y regla "seccion_id del título manda".

## 2026-11-08 — T2d (cierre de T2c)
1. Verificación B-ref TIT-032..043 en fuentes/ → todos OK (tabla en chat).
2. Comparación padre_id (matriz-temas.csv) vs taxonomía §1/§7 → sin diferencias.
3. Fuente_bloque rellenado en TIT-001..031 con B-ref de taxonomía §6.
4. Recálculo casos por sección desde caso_id → SEC-001=3, SEC-002=4, SEC-003=2, SEC-004=4, SEC-005=1 ✅.
5. BACKLOG: añadidos R19 [SUGERENCIA] (inventario material → documentos.csv) y R20 [SUGERENCIA] (Mapa Heredar).

## 2026-11-08 — T3a (registro y esquema de artículos)
1. `matriz/articulos.csv` creado: 42 filas (una por título no excluido), 35 columnas (26 base + 9 T2b), sembrado desde titulos.csv con estado=idea.
2. `editorial/esquema-articulo.md` creado (78 líneas ≤80): frontmatter YAML 1:1 con columnas, vocabularios controlados, 10 tipos provisionales, cuerpo mínimo con 7 secciones (pregunta, resumen, desarrollo, fuentes, rótulo caso/opinión, descargo, CTA).
3. Validación: 42 filas, 35 columnas cada una, 42 art_ids únicos (ART-001..019, ART-021..043), CSV sin errores.
4. T3a marcada ✅ en TASKS.md; "Próximo punto" actualizado en PLAN-EJECUCION.md a T3b (tras PILOTO).
