# LEEME.md — Diccionario y reglas de la Matriz de Contenidos

## 1. Archivos de la Matriz
- `matriz-temas.csv`: inventario único de temas de la Tarjeta A + nichos detectados.
- `titulos.csv`: banco de títulos y variantes (fuente y sugeridos).
- `banco-casos.csv`: registro de casos reales con semáforo y V-ids.

## 2. Diccionario de Columnas (`matriz-temas.csv`)
- `tema_id`: identificador estable (TEM-001…). Nunca se reasigna ni reutiliza.
- `tema`: nombre descriptivo del tema o nicho.
- `nivel`: jerarquía taxonómica (`seccion` | `serie` | `etiqueta` | `nicho` | `tema`).
- `padre_id`: ID del tema superior (vacío hasta T2).
- `calificacion_A`: 0, 1, 2, 3 (escala Tarjeta A de Luis; en blanco si pendiente).
- `casos_ids`: IDs de casos afines separados por espacio (ej. `C01 C09`).
- `publicos`: segmentos a los que se dirige separados por `|` (`clientes|diáspora|estudiantes|instituciones|abogados|aseguradoras|coleccionistas|familias`).
- `titulos_fuente_n`: conteo automático/manual de títulos en `titulos.csv` con `origen=fuente`.
- `titulos_sugeridos_n`: conteo en `titulos.csv` con `origen=sugerido`.
- `prueba_doc`: documentos de respaldo conocidos o requeridos.
- `semaforo`: `VERDE` (doc en mano) | `AMARILLO` (genérico/fuente pública) | `ROJO` (no publicar).
- `estado`: `candidato` | `propuesto` | `activo` | `archivado`.
- `bloque_origen`: sección/pregunta de la entrevista donde surgió (ej. `B1.1`, `B3.7`).
- `fuente_bloque`: bloque de entrevista (Bx.y) de donde surge el ángulo; vacío si sugerido sin respaldo directo; se añade al final de cada fila en `titulos.csv`.
- `notas`: observaciones técnicas o de verificación.

## 4. Discrepancias seccion_id vs padre_id
Algunos títulos tienen `seccion_id` distinto al `padre_id` de su tema asociado. En estos casos, **el seccion_id del título manda** para efectos de navegación y menú. Los títulos afectados son: TIT-001, TIT-005, TIT-007, TIT-008.

## 3. Reglas de Crecimiento
1. **Crecer por filas, nunca por columnas**: para nuevos temas o títulos se añaden filas.
2. **Nuevos temas**: asigna `TEM-xxx` consecutivo, nivel `nicho` o `tema`, y registra el `bloque_origen`.
3. **Nuevos títulos**: asigna `TIT-xxx` consecutivo en `titulos.csv`, vincula `tema_id` y `caso_id` (si aplica), e incrementa el conteo `titulos_*_n` correspondiente en `matriz-temas.csv`.
4. **Cero invención**: ningún tema pasa a VERDE sin documento comprobatorio registrado en `prueba_doc`.
