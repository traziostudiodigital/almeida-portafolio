# CATALOGO-FUNCIONES.md — Catálogo de funciones (solo conceptos)

> Estado: **concepto** (ninguna implementada). Cada función: `id`, nombre, qué es, valor, dependencias, riesgo, fase tentativa (F1/F2/F3), estado=concepto. Fases según `TASKS.md` T6. No confundir con `funciones-apoyo-fases.md` (T6 entregable operativo); este catálogo es el inventario de conceptos.

Leyenda de fase: **F1** = lanzamiento · **F2** = crecimiento · **F3** = consolidación. `riesgo` = legal/RGPD/técnico/carga humana.

## A. Descubrimiento

| id | nombre | qué es | valor | dependencias | riesgo | fase | estado |
|---|---|---|---|---|---|---|---|
| FN-001 | Buscador con Pagefind y filtros | Búsqueda estática del sitio con filtros por sección/etiqueta | Encuentro rápido de contenido | Pagefind, taxonomía | bajo | F1 | concepto |
| FN-002 | Más leídos | Lista de artículos más visitados | Descubrimiento social | Contadores en D1 | bajo | F1 | concepto |
| FN-003 | Relacionados por tema y etiquetas | Sugerencias al pie del artículo | Sesiones más largas | Taxonomía, enlaces internos | bajo | F1 | concepto |
| FN-004 | Banners contextuales al final del artículo | Bloque con relación al tema leído | Puente a otra pieza | Frontmatter, enlaces internos | bajo | F1 | concepto |
| FN-005 | Páginas de serie | Página propia al llegar a ~10 piezas | Navegación temática | SER- en taxonomía | bajo | F2 | concepto |
| FN-006 | "Empieza aquí" por perfil | Ruta de entrada según perfil del lector | Onboarding | Públicos definidos | bajo | F1 | concepto |
| FN-007 | Glosario A–Z | Términos periciales explicados | SEO + confianza | Corpus de términos | bajo | F2 | concepto |
| FN-008 | Biblioteca (plantillas, guía, bibliografía comentada) | Recursos descargables y reseñas | Captación + autoridad | Documentos, derechos | medio (derechos) | F2 | concepto |

## B. Participación

| id | nombre | qué es | valor | dependencias | riesgo | fase | estado |
|---|---|---|---|---|---|---|---|
| FN-009 | Comentarios moderados | Comentarios con moderación previa | Comunidad | Pages Function + D1 + Turnstile | alto (difamación) | F2 | concepto |
| FN-010 | "¿Te fue útil?" y reacciones de 1 clic | Feedback mínimo | Señal de calidad | Contadores D1 | bajo | F1 | concepto |
| FN-011 | Encuestas de 1 clic | Sondeo rápido | Interacción | D1 | bajo | F2 | concepto |
| FN-012 | Votación mensual de tema | Elige el próximo tema; conteos tras umbral | Co-creación | D1, umbral mínimo | bajo | F2 | concepto |
| FN-013 | Quizzes con resultados agregados | Cuestionarios que alimentan artículos de datos | Contenido + interacción | D1, anonimización | medio | F2 | concepto |
| FN-014 | Pregunta al perito | Preguntas del público, ≤1 respuesta pública/semana | Captación + confianza | Moderación, criterio Luis | medio | F1 | concepto |
| FN-015 | "Pediste, publicamos" | Aviso cuando se publica el tema pedido | Fidelización | Votación mensual | bajo | F2 | concepto |

## C. Captación

| id | nombre | qué es | valor | dependencias | riesgo | fase | estado |
|---|---|---|---|---|---|---|---|
| FN-016 | Suscripción con regalo | Newsletter con recurso de bienvenida | Retención | Brevo/MailerLite + D1, doble opt-in | medio (RGPD/OFAC) | F1 | concepto |
| FN-017 | Newsletter propia en D1 | Lista propia de correos | Soberanía del dato | D1, RGPD | medio | F1 | concepto |
| FN-018 | Canal de avisos por WhatsApp/Telegram | Avisos de nuevos artículos | Alcance directo | Servicio gratuito, Cuba/VPN | medio | F2 | concepto |
| FN-019 | Botón compartir por WhatsApp | Compartir un artículo | Propagación | ninguno | bajo | F1 | concepto |

## D. Idioma

| id | nombre | qué es | valor | dependencias | riesgo | fase | estado |
|---|---|---|---|---|---|---|---|
| FN-020 | Selector de idioma solo donde hay traducción | Cambio ES/EN si existe versión | UX internacional | hreflang, translation_key | bajo | F2 | concepto |
| FN-021 | Traducción con IA + glosario ES–EN | Traducción asistida con glosario | Alcance en inglés | `editorial/glosario-es-en.md`, `lang`/`translation_key` | medio (calidad) | F2 | concepto |
| FN-022 | Etiqueta "Traducido con ayuda de IA" | Aviso de traducción IA; prevalece el original ES | Transparencia | FN-021 | bajo | F2 | concepto |

## E. Confianza

| id | nombre | qué es | valor | dependencias | riesgo | fase | estado |
|---|---|---|---|---|---|---|---|
| FN-023 | Bloque "Fuentes y verificación" | Fuentes y estado de verificación por artículo | Credibilidad | `esquema-articulo.md` | bajo | F1 | concepto |
| FN-024 | Fecha de revisión | Muestra cuándo se revisó | Frescura | `fecha_revision`, `revisar_en` | bajo | F1 | concepto |
| FN-025 | Fe de erratas | Registro público de correcciones | Transparencia | Política editorial | bajo | F2 | concepto |
| FN-026 | "Cómo citar este artículo" | Formato de cita académica | Uso por estudiantes | datos del artículo | bajo | F1 | concepto |

## F. Acceso

| id | nombre | qué es | valor | dependencias | riesgo | fase | estado |
|---|---|---|---|---|---|---|---|
| FN-027 | Modo ahorro de datos | Versión ligera para móvil/datos limitados | Acceso Cuba | CSS/imágenes optimizadas | bajo | F1 | concepto |
| FN-028 | Lectura sin conexión | Caché/offline de artículos | Acceso intermitente | Service worker | bajo | F2 | concepto |
| FN-029 | Versión imprimible / PDF | Exportar artículo a PDF | Uso profesional | CSS print | bajo | F2 | concepto |

## G. Video

| id | nombre | qué es | valor | dependencias | riesgo | fase | estado |
|---|---|---|---|---|---|---|---|
| FN-030 | Videoteca conectada a YouTube con carga al clic | Clips del canal de Luis, carga diferida | Multimedia + alcance | Canal YouTube (BACKLOG), transcripción | medio (bloqueo YouTube Cuba) | F2 | concepto |
| FN-031 | Transcripción de video | Texto de cada clip | SEO + accesibilidad | FN-030 | bajo | F2 | concepto |

## H. Comunidad

| id | nombre | qué es | valor | dependencias | riesgo | fase | estado |
|---|---|---|---|---|---|---|---|
| FN-032 | Voces invitadas con autorización | Firma de autorización + control editorial | Autoridad externa | Consentimiento firmado | medio | F3 | concepto |
| FN-033 | Entrevistas | Entrevistas a colegas/instituciones | Contenido original | Coordinación, autorización | medio | F3 | concepto |

## I. Otros

| id | nombre | qué es | valor | dependencias | riesgo | fase | estado |
|---|---|---|---|---|---|---|---|
| FN-034 | Asistente IA limitado a artículos publicados | Responde solo con contenido publicado; sin criterio pericial | Autoservicio | Groq/backup, coherencia con chat del portafolio | medio (alucinación) | F3 | concepto |
| FN-035 | Panel de 5 indicadores | Métricas internas (visitas, suscripciones, más leídos…) | Gestión | Contadores en D1 | bajo | F2 | concepto |
