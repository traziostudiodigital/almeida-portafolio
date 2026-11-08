# AGENTS.md — Micro-proyecto blog-conceptual

## Reglas de contenido (Cero Invención)
1. **Sin respaldo → [VERIFICAR]**: ningún dato (fecha, nombre, cifra, ley, obra, premio) sin documento en fuentes. Sin respaldo → `[VERIFICAR]`.
2. **Etiquetas obligatorias**: `[DICHO]` lo expresó Luis · `[RECONSTRUIDO]` inferido de transcripción confusa · `[VERIFICAR]` falta documento · `[PENDIENTE]` falta preguntar · `[SUGERENCIA]` aporte tuyo · `[NICHO]` hipótesis tuya · `[DAVID]` dato que David recuerda de haber oído a su padre (es pista, no hecho, hasta que Luis lo confirme). Lo inferido nunca va en columnas de hechos sin etiqueta.
3. **Semáforo de publicación**: VERDE = publicable con datos (exige documento en mano) · AMARILLO = genérico/anonimizado o con fuente pública · ROJO = no publicar. Un ROJO jamás entra en kit ni calendario.
4. **Nombres nunca**: jamás publicar nombres de herederos, familias o personas implicadas en litigios sin consentimiento escrito.
5. **Nunca el "cómo" completo**: el trabajo pericial detallado queda en artículos de pago/encargo; en el blog solo explicadores de principio, nunca paso a paso. El Cómo = procedimiento aplicado paso a paso (criterios, comparables, ajustes) con que se llega a un valor o atribución concreta. Nunca se publica. Sí se publica: qué es, por qué importa, marcos legales, etapas generales y errores comunes.
6. **Idioma**: español cubano neutro, tuteo. Prohibido el voseo (vos, -ás/-és).
7. **Herramientas gratis**: solo herramientas gratis u open source. Asumir que cualquier servicio puede estar bloqueado en Cuba (VPN/OFAC).
8. **Hablantes**: etiquetas "Participante 1/2" en transcripciones no son fiables; confiar en el contenido, no en la rotulación.

## Ahorro de tokens
9. **Al iniciar sesión**: leer SOLO `AGENTS.md`, `TASKS.md`, `PLAN-EJECUCION.md` y el archivo que la tarea nombre. Nunca leer el repositorio raíz completo.
10. **Referenciar por ruta**: citar archivos externos (`docs/data/01-estructurado/experiencia.md`) sin duplicar contenido. Si la tarea no nombra un archivo, asumir que no se necesita.
11. **Una tarea por sesión**: salir en archivos; respuesta en chat máx. 10 líneas con qué creaste y qué falta.
12. **Cambios pequeños**: edición puntual de filas o líneas; nunca reescribir un archivo entero.
13. **No duplicar contenido**: referencia por ID (C01, V-012, T-004).

## Estructura del micro-proyecto
14. **Carpetas sagradas**: `fuentes/` = solo lectura (nunca editar). Todo lo demás dentro de `blog-conceptual/` es editable por esta tarea.
15. **Fuera de alcance**: `web/`, `cotizador/`, `scripts/`, `.opencode/` — no tocar. Simbiosis por separación de carpetas + registro en `project.json`.