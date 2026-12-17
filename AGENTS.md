# Router: Formulario de Tasación
Si la tarea afecta a `web/formulario/`, `docs/formulario-tasacion/` o `scripts/sync_formulario_web.js`, lee primero `docs/formulario-tasacion/PLAN.md` y `docs/formulario-tasacion/README.md`.

- La fuente canónica ejecutable es `docs/formulario-tasacion/formulario-tasacion.schema.json`.
- No edites manualmente `web/formulario/assets/js/formulario-data.js` ni `web/formulario/assets/pdf/formulario-tasacion-carta.pdf`: son salidas generadas.
- Tras cambiar el esquema o la plantilla PDF, ejecuta `node scripts/sync_formulario_web.js` desde la raíz y verifica con `node scripts/sync_formulario_web.js --check`.
- Mantén el subproyecto aislado del portafolio, sin backend, sin almacenamiento persistente y sin indexación.
