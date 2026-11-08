# SEO-conceptos.md — Estrategia SEO (solo conceptos)

> Estado: **conceptos**, sin implementar. SEO técnico se concreta en T9 (paquete de traspaso a Astro). Investigación de palabras clave **después del lanzamiento**, con Search Console.

---

## 1. Intención de búsqueda por artículo

Cada artículo lleva `intencion_busqueda` en `articulos.csv`:

- **informacional**: el lector quiere entender ("qué es una tasación", "cómo se autentica una obra").
- **transaccional**: el lector quiere contratar o resolver ("necesito tasar mis obras", "qué papeles pide un perito").
- **navegacional**: el lector busca al perito o al sitio ("Luis Manuel Almeida perito").

Regla: la plantilla del artículo define el `keyword_principal` y la intención; la intención manda sobre el CTA.

## 2. Páginas hub y enlaces internos

- **Páginas hub** = secciones (SEC-) y etiquetas transversales (ETQ-) con página propia.
- **Cada pieza de actualidad (ETQ-005) enlaza a 2 pilares** de sección (los más afines al hecho comentado).
- Enlazado interno base: artículos de una misma serie se enlazan entre sí; cada artículo enlaza a su hub de sección; el hub lista sus artículos.
- Los enlaces internos se declaran en el frontmatter/`esquema-articulo.md` (T3) y se validan en T9.

## 3. SEO técnico para T9 (Astro)

- **Mapa del sitio** (`sitemap.xml`) automático.
- **Canonical** por artículo (evita duplicados; incluye resúmenes en inglés).
- **hreflang** para ES/EN (fase 2, campo `lang` y `translation_key` ya previstos).
- **Datos estructurados JSON-LD**: `Article`, `FAQPage` (cuando `faq=si`), `Person` (perito), `BreadcrumbList`.
- **Open Graph** + Twitter Card por artículo.
- **RSS** del blog.

## 4. Señales de confianza (SEO + E-E-A-T)

- Bio del autor (`/sobre-el-perito/`) y firma en cada artículo.
- Fuentes citadas y bloque "Fuentes y verificación".
- Fecha de publicación y **fecha de revisión** (`fecha_revision`, `revisar_en` en `articulos.csv`).
- Política editorial y de correcciones enlazada.

## 5. Investigación de palabras clave (post-lanzamiento)

- Se hace **después del lanzamiento**, con **Search Console** (cuentas desde España).
- No se inventan volúmenes antes de tener datos: se parte de consultas reales.
- Se refina `keyword_principal` por artículo con los términos que realmente traen tráfico.
- Regla de Cero Invención aplica también aquí: no se declaran volúmenes de búsqueda sin fuente.
