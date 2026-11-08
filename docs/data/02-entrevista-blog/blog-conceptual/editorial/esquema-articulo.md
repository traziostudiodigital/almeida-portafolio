# esquema-articulo.md — Esquema maestro de artículo (T3a)
> Frontmatter YAML 1:1 con columnas de `matriz/articulos.csv` (35 campos). Vocabularios controlados entre corchetes. Lo no decidido → `[PENDIENTE]`.

## Frontmatter (YAML)
```yaml
art_id: "ART-0nn"                    # ID estable, nn = número de TIT original (sin ART-020)
titulo_trabajo: ""                   # Título de trabajo (de titulos.csv)
estado: "idea"                       # [idea|ficha|base_luis|adaptado|verificado|editado|programado|publicado|actualizado|archivado]
tipo: ""                             # [comentario|lectura|nota_breve|mito_realidad|explicador_legal|caso_real|polemico|serie|guia_proceso|comparativa]
funcion: ""                          # [atraer|confianza|convertir]
seccion_id: ""                       # [SEC-001|SEC-002|SEC-003|SEC-004|SEC-005]
serie_id: ""                         # [SER-001] o vacío
tema_id: ""                          # [TEM-001…TEM-048]
caso_ids: ""                         # IDs caso separados por espacio (ej. "C09 C13") o vacío
doc_ids: ""                          # IDs documento separados por espacio o vacío
publico_primario: ""                 # [clientes|diáspora|estudiantes|instituciones|abogados|aseguradoras|coleccionistas|familias]
publico_secundario: ""               # mismo vocabulario, separado por |
emocion_lector: ""                   # [curiosidad|miedo_a_perder|duda|orgullo|urgencia|confianza]
pregunta_que_responde: ""            # Pregunta concreta que resuelve el artículo
creencia_vs_realidad: ""             # Para mito_realidad: creencia común vs. realidad pericial
semaforo: ""                         # [VERDE|AMARILLO|ROJO]
polémico: "no"                       # [si|no]
verificar_ids: ""                    # V-ids de verificar.md separados por espacio
origen_idea: ""                      # [luis|david|lector|datos]
cta: ""                              # Solo suscripción o contacto general (D6); sin precios (D5)
fecha_prevista: ""                   # YYYY-MM-DD
fecha_publicada: ""                  # YYYY-MM-DD
slug: ""                             # URL slug final
lang: "es"                           # [es|en]
translation_key: "ART-0nn"           # = art_id
notas: "TIT-0nn"                     # Trazabilidad al título origen
keyword_principal: ""                # Palabra clave SEO principal
intencion_busqueda: ""               # [informacional|transaccional|navegacional]
faq: "no"                            # [si|no]
fecha_revision: ""                   # YYYY-MM-DD
revisar_en: ""                       # YYYY-MM-DD (próxima revisión programada)
fuente_primaria_url: ""              # URL fuente primaria si aplica
evento_fecha: ""                     # YYYY-MM-DD si el artículo cubre evento fechado
urgencia: ""                         # [alta|media|baja]
opinion: "hecho"                     # [hecho|opinion|mixto]
```

## Tipos de artículo (vocabulario controlado `tipo`)
| Tipo | Función | Peso | Descripción |
|------|---------|------|-------------|
| `mito_realidad` | atraer | pesado | Desmonta creencia popular con evidencia pericial |
| `explicador_legal` | atraer | pesado | Explica norma/procedimiento en lenguaje llano |
| `caso_real` | confianza | pesado | Historia anonimizada con lecciones y semáforo del caso |
| `polemico` | confianza | pesado | Opinión fundamentada con rótulo "Opinión" + caja "Hechos y fuentes" |
| `serie` | atraer/confianza | pesado | Entrega de serie educativa larga |
| `guia_proceso` | convertir | ligero | Checklist/etapas para que el lector actúe |
| `comparativa` | convertir | ligero | Errores costosos vs. buenas prácticas (tabla) |
| `comentario` | atraer | ligero | 300–600 pal., reacción a noticia/hecho reciente |
| `lectura` | confianza | ligero | Lectura comentada: cita breve + enlace + análisis pericial |
| `nota_breve` | atraer | ligero | 100–200 pal., hecho puntual (premio, fallo, publicación) |

## Cuerpo mínimo del artículo (Markdown)
### 1. Pregunta que responde
> *Una frase: la duda concreta que resuelve el artículo.*
### 2. Resumen (2 líneas)
> *Dos líneas máximas: qué cubre y para quién sirve.*
### 3. Desarrollo
> *Según plantilla por tipo (ver `editorial/plantillas/` en T3b). Nunca el "cómo" completo (regla 5 AGENTS.md).*
### 4. Fuentes y verificación
> *Lista de afirmaciones verificables con V-ids o enlaces a documentos. Cada dato sin documento → `[VERIFICAR]`.*
### 5. Rótulo de caso u opinión (si aplica)
> - Caso real: `> **Basado en hechos reales.** Detalles modificados para confidencialidad. Semáforo del caso: [VERDE|AMARILLO].`
> - Opinión: `> **Opinión del perito.** Hechos y fuentes en la caja adjunta.`
### 6. Descargo legal
> *No constituye tasación ni asesoría legal. Para valoraciones oficiales, contactar al perito.*
### 7. CTA (Call to Action)
> *Solo suscripción (`/suscríbete/`) o contacto general (`/pregunta-al-perito/`). Sin precios, monedas ni formas de cobro (D5, D6).*

## Notas de implementación (T3b/T9)
- Frontmatter → `CONTENT-SCHEMA.md` para Astro (T9).
- Plantillas por tipo en `editorial/plantillas/` (T3b).
- `politica-editorial.md` con reglas de tono, Cero Invención, semáforo, anonimización (T3b).
- `documentos.csv` para trazabilidad documental (T3b).