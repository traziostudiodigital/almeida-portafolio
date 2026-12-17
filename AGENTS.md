# Router: Blog de Almeida
Este directorio contiene varios proyectos. Si la tarea es del BLOG (blog.almeidaarte.com), lee PRIMERO, en este orden:
1. D:\Desarrollo Web\almeida-portafolio\blog\AGENTS.md
2. D:\Desarrollo Web\almeida-portafolio\blog\ROADMAP.md
3. D:\Desarrollo Web\almeida-portafolio\blog\DECISIONES.md
Si la tarea toca contenido editorial o el pipeline de artículos, lee además D:\Desarrollo Web\almeida-portafolio\docs\data\02-entrevista-blog\blog-conceptual\AGENTS.md y PENDIENTES.md.
Para las demás carpetas (web\, cotizador\, docs\ fuera del blog) no apliques las reglas del blog salvo que se indique.

# Router: Formulario de Tasación
Si la tarea afecta a `web/formulario/`, `docs/formulario-tasacion/` o `scripts/sync_formulario_web.js`, lee primero `docs/formulario-tasacion/PLAN.md` y `docs/formulario-tasacion/README.md`.

- La fuente canónica ejecutable es `docs/formulario-tasacion/formulario-tasacion.schema.json`.
- No edites manualmente `web/formulario/assets/js/formulario-data.js` ni `web/formulario/assets/pdf/formulario-tasacion-carta.pdf`: son salidas generadas.
- Tras cambiar el esquema o la plantilla PDF, ejecuta `node scripts/sync_formulario_web.js` desde la raíz y verifica con `node scripts/sync_formulario_web.js --check`.
- Mantén el subproyecto aislado del portafolio, sin backend, sin almacenamiento persistente y sin indexación.
