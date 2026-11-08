# PROMPT · Micro-proyecto `blog-conceptual/` (OpenCode)

## 0. Misión
Dentro del proyecto general, crea la carpeta `blog-conceptual/` y úsala como micro-proyecto SOLO conceptual y editorial del blog profesional de Luis Manuel Almeida Luis (perito tasador, profesor y especialista en patrimonio cultural, Cuba). No toques el resto del proyecto ni escribas código del blog (eso será otro repositorio, más adelante).
Objetivo: convertir las entrevistas en una base de datos editorial que decida: secciones, series y etiquetas; tipos de artículo y plantillas; ficha y manual para el padre; kit de lanzamiento y calendario; plan de funciones de apoyo por fases.

## 1. Primer paso (antes de cualquier tarea)
1. Crea la estructura de la sección 6.
2. Copia (no muevas) a `fuentes/` los archivos que David ya puso en la carpeta: cuestionario, extracción B0–B2 y extracción B3–B4. Las fuentes son de solo lectura: nunca las edites.
3. Localiza en el proyecto general `experiencia.md`, `habilidades.md` y `habilidades-inferidas.md` del padre y registra su ruta en `CONTEXTO.md` (no los dupliques).
4. Escribe `AGENTS.md` (máx. 60 líneas: reglas de las secciones 3, 4 y 8 resumidas), `CONTEXTO.md` (sección 2), `DECISIONS.md` y `TASKS.md` (con T1–T7 como casillas).
5. Responde en máx. 10 líneas y espera la orden de tarea (T1, T2…).

## 2. Contexto (volcar en CONTEXTO.md)
**Personas**
- David (hijo): contador, administra lo editorial, técnico y comercial. Vive en Cuba con datos móviles limitados y VPN; se muda a España ~inicio de 2027.
- Luis (padre): aporta conocimiento y verifica. Escribe él mismo el artículo base, técnico y detallado (escrito, o hablado y transcrito). NUNCA hará la versión comercial: la hace David con plantillas. Luis no domina títulos atractivos ni la proyección del blog: lo ve local, para captar clientes.
- Circuito: base técnico de Luis → adaptación comercial con plantilla por tipo → verificación de Luis (hechos, no estilo) → edición final de David.

**Proyecto**
- La web del padre ya está terminada: 6 nichos de servicio + chat IA (Cloudflare Worker + Groq). Los 6 nichos NO son las secciones del blog. Blog y portafolio se enlazan entre sí en varios puntos.
- Públicos: clientes cubanos con capacidad de pago; extranjeros y diáspora; colegas y estudiantes; instituciones que contratan clases y conferencias. Corte internacional.
- Monetización a 6–18 meses: contratos directos; luego libros, suscripciones y publicidad/patrocinios desde España.
- Contenido sensible (leyes, tráfico ilícito) que genera debate. El padre tiene material para años: se suelta lo bueno poco a poco.

**Estado de las entrevistas**
- Sesión 1 hecha (bloques 0–4). Audios iniciales ilegibles: B0 lo escribió David. Faltan: Tarjeta A (audio perdido), 1.6, 2.1–2.4, 2.9, 3.5–3.8 y varios nombres ilegibles.
- Sesión 2 próxima: repite lo perdido y sigue desde el bloque 5. Llegarán nuevas extracciones por bloque.

**Decisiones técnicas cerradas (no las contradigas)**
- Astro estático solo para el blog, repo independiente, contenido en Markdown con frontmatter, Cloudflare Pages gratis. Ruta bajo el dominio de la web del padre (subdominio o /blog/ por confirmar).
- Comentarios: Pages Function + D1 + Turnstile, con moderación previa obligatoria (riesgo de difamación).
- Newsletter: Brevo o MailerLite (plan free), con lista propia guardada en D1 y doble opt-in (RGPD); cuentas idealmente abiertas desde España (riesgo OFAC).
- IA: Groq con respaldo (Gemini, OpenRouter), sin rotar cuentas. Respuestas a comentarios: borrador de IA aprobado por humano, nunca automático en temas legales.
- Publicidad/patrocinio: espacios apagados por flag desde el diseño, solo en el blog, con política de independencia; sin comisiones por referir clientes a casas de subasta o galerías.
- Buscador: Pagefind. Analítica sin cookies: Cloudflare Web Analytics + contadores propios en D1 (más leídos, cuestionarios, suscripciones) + campo oculto "origen" en formularios. Search Console después, desde España.

**Decisiones editoriales cerradas**
- Ritmo: 4 artículos/mes (2 pesados + 2 ligeros), nunca menos de 2. Kit de lanzamiento de 8–12 artículos, mínimo 3 por sección. Colchón de 6–8 semanas de artículos terminados.
- Secciones fijas (4–6) por propósito del lector: quien investiga y estudia; quien necesita valorar o tasar; instituciones y formación; internacional. Los temas viven como series o etiquetas y se promueven a sección con ~10 artículos. Las secciones se deciden con la matriz y luego con datos de visitas.
- Candidato a sección: ≥8 títulos distintos, ≥2 casos o documentos de respaldo y ≥2 públicos.
- Taxonomía de 3 niveles: secciones (navegación) → series (página propia al llegar a ~10) → etiquetas libres (descubrimiento lateral).
- Polémicos: con fuente verificable o rotulados como opinión; críticos con el sistema, no con personas; desde el mes 2–3; nunca dos seguidos.
- Casos: confidenciales se rotulan "basado en hechos reales, detalles modificados"; con nombre solo con consentimiento escrito o si son públicos. De cada caso salen varios artículos (historia, lecciones, mito, explicador legal, piezas cortas).
- Idea base: todos los públicos preguntan "¿cuánto vale / cómo se llega a un valor?". Hipótesis a probar: pilar de captación con "el valor depende del destino".

## 3. Reglas de contenido (AGENTS.md)
1. Cero Invención: ningún dato (fecha, nombre, cifra, ley, obra, premio) sin respaldo en las fuentes. Sin respaldo → `[VERIFICAR]`.
2. Etiquetas obligatorias: `[DICHO]` lo expresó Luis · `[RECONSTRUIDO]` inferido de transcripción confusa · `[VERIFICAR]` falta documento · `[PENDIENTE]` falta preguntar · `[SUGERENCIA]` aporte tuyo · `[NICHO]` hipótesis tuya. David autorizó inferir y proponer contenido y nichos, pero lo inferido nunca va en columnas de hechos sin etiqueta.
3. Semáforo de publicación por caso o dato: VERDE publicable con datos · AMARILLO genérico/anonimizado o con fuente pública · ROJO no publicar. Un ROJO jamás entra en kit ni calendario.
4. Nunca propongas publicar nombres de herederos, familias o personas implicadas en litigios.
5. Nunca el "cómo" completo del trabajo pericial en artículos gratuitos.
6. Idioma: español cubano neutro, tuteo. Prohibido el voseo (vos, -ás/-és).
7. Solo herramientas gratis u open source. Asume que cualquier servicio puede estar bloqueado en Cuba (VPN/OFAC).
8. Etiquetas de hablante ("Participante 1/2") en las transcripciones no son fiables.

## 4. Convenciones de trabajo y ahorro de tokens
- Al iniciar lee solo `AGENTS.md`, `TASKS.md` y los archivos que la tarea necesite; no releas todo.
- Una tarea por sesión. Salida en archivos; respuesta en el chat de máx. 10 líneas con qué creaste y qué falta.
- Cambios pequeños: edición puntual de filas o líneas, nunca reescribir un archivo entero.
- No dupliques contenido: referencia por ID (C01, V-012, T-004).
- Cada tarea termina actualizando `TASKS.md` y añadiendo una línea fechada en `DECISIONS.md`.

## 5. Tareas (en orden)
**T1 · Normalizar fuentes**
- Crear `matriz/banco-casos.csv` con C01–C15 (columnas: id, resumen, bloque, semáforo, ángulos de artículo, verificar, pendiente).
- Crear `verificar/verificar.md`: registro único de todo `[VERIFICAR]` y `[PENDIENTE]` con id (V-001…), bloque, pregunta, descripción, estado y respuesta.
- Crear `matriz/matriz-temas.csv`: una fila por tema. Columnas: tema, nivel propuesto, calificación 0–3 (vacía hasta repetir la Tarjeta A), títulos_fuente, títulos_sugeridos, casos (ids), públicos, prueba documental, semáforo, verificar, bloque, estado. Los títulos de fuente y los sugeridos se cuentan por separado.

**T2 · Estructura del blog**
- Proponer 4–6 secciones por propósito del lector, con series y etiquetas, aplicando los criterios de la sección 2 y la prueba de los 10 títulos. Marcar qué cumple con fuente y qué solo con sugerencias.
- Entregar `editorial/taxonomia.md`: secciones, series, etiquetas, reglas de promoción de serie a sección y cómo agregar secciones en el futuro sin rediseñar.
- No decidas lo definitivo sin la Tarjeta A y los bloques 5–10: marca lo provisional.

**T3 · Tipos de artículo y plantillas**
- Tipos por función: ATRAER (mito vs. realidad, explicador legal) · CONFIANZA (caso real anonimizado, polémico/opinión, serie educativa larga) · CONVERTIR (guía de proceso, comparativa de errores costosos). Puedes proponer más.
- Una plantilla por tipo en `editorial/plantillas/`: estructura, extensión orientativa (pesado o ligero), CTA, qué NO revelar, bloque "Fuentes y verificación", rótulo de caso si aplica, lista de campos de frontmatter.
- Más `editorial/politica-editorial.md` (borrador: independencia, correcciones, fuentes, polémicos, casos, publicidad).

**T4 · Ficha y manual del padre**
- `editorial/ficha-aporte.md`: 5 campos (tema, a quién sirve, creencia vs. realidad, caso, fuente), con ejemplo ya lleno a partir de un caso VERDE.
- `editorial/guia-padre.md`: máx. 2 páginas, lenguaje simple. Cómo redactar su base técnica a partir de un "pie" que le da David; matriz de desglose "1 tema → 5 ángulos" (historia, lección, mito, explicador legal, pieza corta); qué NO tiene que hacer (títulos, SEO, CTA); checklist de verificación de hechos.

**T5 · Kit de lanzamiento y calendario**
- `planificacion/kit-lanzamiento.md`: 8–12 artículos, mínimo 3 por sección, solo con material VERDE o AMARILLO verificable, sin polémicos. Candidatos ya señalados: coleccionismo novato y procedencia/Necrópolis.
- `planificacion/calendario-3-meses.md`: 4/mes (2 pesados + 2 ligeros), polémicos desde el mes 2–3 y nunca consecutivos. Calcular cuántos artículos terminados hacen falta para el colchón de 6–8 semanas antes del lanzamiento.

**T6 · Funciones de apoyo por fases**
- `planificacion/funciones-apoyo-fases.md`. Fases F1 (lanzamiento), F2, F3. Para cada función: valor, costo humano de mantenimiento (quién responde), riesgo legal/RGPD, dependencia de volumen de visitas.
- Funciones: captación (suscripción con regalo, "Pregunta al perito" anónimo u opcional, "Sobre el perito"); interacción (cuestionarios con resultados agregados que alimenten artículos de datos, encuestas de un clic, reacciones, votación mensual de tema, etiqueta "Pediste, publicamos"; sin mostrar conteos hasta un umbral mínimo de votos); descubrimiento (buscador, más leídos, relacionados, páginas de serie, glosario A-Z, "Empieza aquí" por perfil, biblioteca de recursos); video (videoteca de clips del padre desde su YouTube, con transcripción y carga al clic); comunidad (voces invitadas con control editorial del padre y autorización firmada, entrevistas); confianza (política editorial y de correcciones, bloque "Fuentes y verificación", "Cómo citar este artículo", resumen en inglés en artículos clave, barómetro anual); biblioteca con plantillas gratis a cambio de suscripción y libros digitales de pago más adelante (pasarela desde España).
- Evaluar un asistente IA en el blog limitado a artículos publicados, sin criterio pericial ni valoraciones, y coherente con el chat del portafolio.

**T7 · Incorporar nuevos bloques (reutilizable)**
Cuando David pegue una nueva extracción: guardarla en `fuentes/` sin editar; actualizar fila por fila `matriz-temas.csv`, `banco-casos.csv` y `verificar.md`; cerrar V-ids resueltos; registrar en `DECISIONS.md` qué cambió en la propuesta de secciones y avisar solo de lo que cambia (máx. 10 líneas).

## 6. Estructura a crear
```
blog-conceptual/
├─ AGENTS.md          reglas cortas
├─ CONTEXTO.md        sección 2
├─ DECISIONS.md       log fechado
├─ TASKS.md           T1–T7
├─ fuentes/           solo lectura
├─ matriz/            matriz-temas.csv, banco-casos.csv
├─ verificar/         verificar.md
├─ editorial/         taxonomia.md, politica-editorial.md, ficha-aporte.md, guia-padre.md, plantillas/
└─ planificacion/     kit-lanzamiento.md, calendario-3-meses.md, funciones-apoyo-fases.md
```

## 7. Prohibido
- Inventar hechos o completar nombres ilegibles sin etiqueta.
- Editar fuentes. Tocar archivos fuera de `blog-conceptual/`.
- Proponer herramientas de pago o servicios que requieran cuenta bloqueada para Cuba sin alternativa.
- Respuestas largas en el chat o releer todo el proyecto en cada sesión.

## 8. Empieza ahora
Ejecuta solo el "Primer paso" (sección 1) y espera mi orden para T1.