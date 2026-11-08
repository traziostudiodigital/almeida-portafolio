# taxonomía.md — Estructura de navegación del blog (PROVISIONAL — T2)

> Estado: **provisional**. Pendiente de validación con Luis (¿le resultan claros los nombres de navegación?).
> Todo ID citado existe en los CSV: TEM-001…048, TIT-001…043, C01…C18, V-001…048.

---

## 1. Secciones (SEC-)

| seccion_id | botón | título de lector | propósito | temas | público primario |
|---|---|---|---|---|---|
| SEC-001 | Heredar | "Heredé obras de arte: ¿y ahora qué?" | atraer → convertir | TEM-009, TEM-010 | familias, herederos |
| SEC-002 | Coleccionar | "Comprar y coleccionar sin que te engañen" | atraer → confianza | TEM-002, 003, 004, 005, 006, 007, 008, 016, 017, 021, 023, 024, 033 | coleccionistas, novatos |
| SEC-003 | Tasación | "Tasar bien: qué es, qué papeles y cómo se llega a un valor" | confianza → convertir | TEM-001, 028, 039, 040, 044 | quien necesita valorar |
| SEC-004 | Ley y fronteras | "Patrimonio, aduanas y leyes" | confianza | SER-001 + TEM-011, 012, 013, 014, 015, 034, 041, 042 | abogados, diáspora, instituciones |
| SEC-005 | Aula | "Estudiar y formarse en tasación y patrimonio" | atraer → confianza | TEM-018, 019, 020, 022, 026, 027, 029, 030, 031, 032, 035, 036, 037, 038, 043, 045, 046, 047, 048 | estudiantes, investigadores, formación |

**Nota SEC-003**: solo conceptos; nunca el Cómo (regla 5 de AGENTS.md).

---

## 2. Series (SER-)

| serie_id | nombre | sección padre | temas | nota |
|---|---|---|---|---|
| SER-001 | Pecios y arqueología subacuática | SEC-004 | TEM-025 (C03, C04, C06) | Serie dentro de Ley y fronteras, no sección aparte |

**Promoción serie → sección**: una serie se promueve a sección cuando acumule ≥8 títulos respaldados con [DICHO] y ≥2 casos publicables (AMARILLO/VERDE) propios, y lo proponga Luis. Mientras tanto, vive como serie dentro de su sección padre.

---

## 3. Etiquetas transversales (ETQ-) con página hub

| etiqueta_id | nombre | hub | nota |
|---|---|---|---|
| ETQ-001 | Casos reales | /casos-reales/ | "Basado en hechos reales", anonimizado, semáforo del caso |
| ETQ-002 | Internacional | /internacional/ | Mundo hispano + diáspora; inglés solo resúmenes fase 2 |
| ETQ-003 | Arte cubano | /arte-cubano/ | Transversal a todas las secciones |
| ETQ-004 | Patrimonio | /patrimonio/ | Transversal |
| ETQ-005 | Actualidad | /la-mirada-del-perito/ | Hub "La mirada del perito". **Oculta hasta tener 3 piezas**; se activa en el mes 2–3; se promueve a sección con ~10 piezas y ritmo estable. Cada pieza lleva `seccion_id` + etiqueta ETQ-005. Protocolo en `editorial/protocolo-actualidad.md` |

"Casos reales" e "Internacional" NO son secciones: son etiquetas con página hub que listan artículos etiquetados.

---

## 4. Páginas fijas

| página | ruta | contenido |
|---|---|---|
| Sobre el perito | /sobre-el-perito/ | TEM-046 (trayectoria, avales [VERIFICAR], premios [DAVID] sin diploma no) |
| Pregunta al perito | /pregunta-al-perito/ | Sección editorial, ≤1 respuesta pública/semana elegida por David (D8) |
| Biblioteca | /biblioteca/ | TEM-045, TEM-048 (recursos, diccionarios, guías) |
| Suscríbete | /suscríbete/ | CTA principal (suscripción); contacto general sin oferta de tasación (D2, D6) |
| Buscar | /buscar/ | Búsqueda del sitio |

---

## 5. Reglas de crecimiento

1. **Añadir una sección sin rediseñar**: nueva SEC- con botón + título de lector, ≥8 títulos respaldados [DICHO] y ≥2 casos publicables; se cuelga del menú principal y se enlaza desde hubs. No requiere tocar otras secciones.
2. **Un título pertenece a UNA sección** (`seccion_id` en titulos.csv); el resto va por etiquetas ETQ-.
3. **IDs estables**: SEC-, SER-, ETQ- nunca se reasignan ni reutilizan.
4. **Todo provisional hasta validar con Luis** los nombres de navegación.

---

## 6. Tabla de conteo exacto por sección (umbral: ≥8 títulos respaldados, ≥2 casos publicables, ≥2 públicos)

| sección | títulos respaldados [DICHO] | títulos sugeridos sin respaldo | casos publicables (AMARILLO/VERDE) | públicos | ¿pasa umbral? |
|---|---|---|---|---|---|
| SEC-001 Heredar | 8 (TIT-002 B1.6, TIT-014 B3.10, TIT-032 B2.1 Q3, TIT-033 B5.7, TIT-034 B3.10 C09, TIT-035 B4.1 C14, TIT-036 B4.1 C13, TIT-037 B1.6) | 0 | C09, C13, C14 (C01 ROJO no cuenta) = 3 | familias, abogados, herederos exterior | **SÍ** |
| SEC-002 Coleccionar | 9 (TIT-010 B5.8, TIT-016 B3.13, TIT-017 B3.2, TIT-018 B1.1, TIT-021 B10.2, TIT-022 B3.11, TIT-027 B3.13, TIT-028 B3.5, TIT-030 B3.5) | 0 | C02, C07, C10, C11, C16 = 5 | coleccionistas, novatos, familias | **SÍ** |
| SEC-003 Tasación | 8 (TIT-001 B2.2, TIT-005 B2.1 Q5, TIT-007 B2.3, TIT-008 B10.3, TIT-019 B4.9, TIT-025 B2.2, TIT-038 B2.1 Q16, TIT-039 B2.1 Q7; TIT-020 no cuenta, C08 ROJO) | 0 | C04, C18 = 2 | clientes, estudiantes, aseguradoras | **SÍ** |
| SEC-004 Ley y fronteras | 8 (TIT-003 B8.F2, TIT-004 B3.7, TIT-011 B5.18, TIT-012 B3.2, TIT-015 B3.7, TIT-024 B1.4/B5.17, TIT-029 B8.F2/B5.17, TIT-040 B8.F7) | 0 | C03, C04, C05, C06, C07, C17 = 6 (C08 ROJO no cuenta) | abogados, diáspora, instituciones, policía | **SÍ** |
| SEC-005 Aula | 9 (TIT-006 B2.1 Q15, TIT-009 B6.2, TIT-013 B5.3, TIT-023 B1.4/B10.3, TIT-026 B1.1, TIT-031 B3.8, TIT-041 B2.1 Q22, TIT-042 B2.1 Q24, TIT-043 B1.5) | 0 | C18 = 1 | estudiantes, investigadores, instituciones, peritos | **Títulos SÍ, casos NO (1<2)** — declarado, no inflado |

### Ángulos nuevos generados desde [DICHO] (para llegar a 8 respaldados)

**SEC-001 (+6)**: B2.1 Q3 "reparto de herencia con obras" · B5.7 "herencia, el trámite que más complica" · B3.10 C09 "unión estable y herencia" · B4.1 C14 "divorcio franco-cubano con bienes" · B4.1 C13 "herencia internacional, artista en Francia" · B1.6 "herencias familiares, uno de los más candentes".

**SEC-003 (+2)**: B2.1 Q16 "diferencia entre tasación, peritaje y autenticación" · B2.1 Q7 "¿cuánto tarda una tasación?".

**SEC-004 (+1)**: B8.F7 "tres instituciones intervienen en Cuba: aduana, policía y patrimonio".

**SEC-005 (+3)**: B2.1 Q22 "bibliografía confiable" · B2.1 Q24 "cómo iniciarse en el oficio" · B1.5 "baja de un bien del inventario de un museo" · B6.1 "cursos en San Jerónimo y UH".

---

## 7. Asignación de los 48 temas (ninguno sin destino)

Ver `matriz-temas.csv` columna `padre_id`:
- SEC-001: TEM-009, TEM-010
- SEC-002: TEM-002, 003, 004, 005, 006, 007, 008, 016, 017, 021, 023, 024, 033
- SEC-003: TEM-001, 028, 039, 040, 044
- SEC-004: SER-001 (TEM-025), TEM-011, 012, 013, 014, 015, 034, 041, 042
- SEC-005: TEM-018, 019, 020, 022, 026, 027, 029, 030, 031, 032, 035, 036, 037, 038, 043, 045, 046, 047, 048

Cobertura verificada: conservación/restauración (TEM-007→SEC-002), seguros (TEM-016→SEC-002), mercado/subastas (TEM-002, 003→SEC-002).

---

## 8. Semáforo de títulos (corregido)

VERDE solo si **no depende de casos ni de nombres** y usa solo fuentes públicas ya en mano. Si depende de un caso (aunque sea AMARILLO) o de un nombre → AMARILLO.

---

## 9. Preguntas pendientes a Luis

Solo una: **¿le resultan claros estos nombres de navegación (Heredar, Coleccionar, Tasación, Ley y fronteras, Aula)?**
Las preguntas de documentos (Ley 155 en mano, dictámenes de pecios/tribunales) van a `BACKLOG-CONTENIDO.md`, no bloquean T2.
