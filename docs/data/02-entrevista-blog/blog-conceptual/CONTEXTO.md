# CONTEXTO.md — Sección 2: Contexto del micro-proyecto blog-conceptual

## Personas
- **David (hijo)**: contador, administra lo editorial, técnico y comercial. Vive en Cuba con datos móviles limitados y VPN; se muda a España ~inicio de 2027.
- **Luis (padre)**: perito tasador, profesor y especialista en patrimonio cultural, Cuba. Aporta conocimiento y verifica. Escribe él mismo el artículo base, técnico y detallado (escrito, o hablado y transcrito). NUNCA hará la versión comercial: la hace David con plantillas. Luis no domina títulos atractivos ni la proyección del blog: lo ve local, para captar clientes.
- **Circuito**: base técnico de Luis → adaptación comercial con plantilla por tipo → verificación de Luis (hechos, no estilo) → edición final de David.

## Proyecto
- La web del padre ya está terminada: 6 nichos de servicio + chat IA (Cloudflare Worker + Groq). Los 6 nichos NO son las secciones del blog. Blog y portafolio se enlazan entre sí en varios puntos.
- **Públicos**: clientes cubanos con capacidad de pago; extranjeros y diáspora; colegas y estudiantes; instituciones que contratan clases y conferencias. Corte internacional.
- **Monetización a 6–18 meses**: contratos directos; luego libros, suscripciones y publicidad/patrocinios desde España.
- **Contenido sensible**: leyes, tráfico ilícito que genera debate. El padre tiene material para años: se suelta lo bueno poco a poco.

## Estado de las entrevistas
- **Sesión 1 hecha** (bloques 0–4). Audios iniciales ilegibles: B0 lo escribió David. Faltan: Tarjeta A (audio perdido), 1.6, 2.1–2.4, 2.9, 3.5–3.8 y varios nombres ilegibles.
- **Sesión 2 próxima**: repetirá lo perdido y sigue desde el bloque 5. Llegarán nuevas extracciones por bloque.

## Decisiones técnicas cerradas (no contradir)
- Astro estático solo para el blog, repo independiente, contenido en Markdown con frontmatter, Cloudflare Pages gratis. Ruta bajo el dominio de la web del padre (subdominio o /blog/ por confirmar).
- Comentarios: Pages Function + D1 + Turnstile, con moderación previa obligatoria (riesgo de difamación).
- Newsletter: Brevo o MailerLite (plan free), con lista propia guardada en D1 y doble opt-in (RGPD); cuentas idealmente abiertas desde España (riesgo OFAC).
- IA: Groq con respaldo (Gemini, OpenRouter), sin rotar cuentas. Respuestas a comentarios: borrador de IA aprobado por humano, nunca automático en temas legales.
- Publicidad/patrocinio: espacios apagados por flag desde el diseño, solo en el blog, con política de independencia; sin comisiones por referir clientes a casas de subasta o galerías.
- Buscador: Pagefind. Analítica sin cookies: Cloudflare Web Analytics + contadores propios en D1 (más leídos, cuestionarios, suscripciones) + campo oculto "origen" en formularios. Search Console después, desde España.

## Decisiones editoriales cerradas
- **Ritmo**: 4 artículos/mes (2 pesados + 2 ligeros), nunca menos de 2. Kit de lanzamiento de 8–12 artículos, mínimo 3 por sección. Colchón de 6–8 semanas de artículos terminados.
- **Secciones fijas (4–6)**: por propósito del lector: quien investiga y estudia; quien necesita valorar o tasar; instituciones y formación; internacional. Los temas viven como series o etiquetas y se promueven a sección con ~10 artículos.
- **Candidato a sección**: ≥8 títulos distintos, ≥2 casos o documentos de respaldo y ≥2 públicos.
- **Taxonomía de 3 niveles**: secciones (navegación) → series (página propia al llegar a ~10) → etiquetas libres (descubrimiento lateral).
- **Polémicos**: con fuente verificable o rotulados como opinión; críticos con el sistema, no con personas; desde el mes 2–3; nunca dos seguidos.
- **Casos**: confidenciales se rotulan "basado en hechos reales, detalles modificados"; con nombre solo con consentimiento escrito o si son públicos. De cada caso salen varios artículos (historia, lecciones, mito, explicador legal, piezas cortas).
- **Idea base**: todos los públicos preguntan "¿cuánto vale / cómo se llega a un valor?". Hipótesis a probar: pilar de captación con "el valor depende del destino".