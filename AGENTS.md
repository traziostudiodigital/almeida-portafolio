# Mapa de Repositorios (3 repos git independientes, NO mezclar)
- `RAIZ` = `.` (`web/`, `src/`, `tools/`, `assets/`, `fonts/`)
- `BLOG` = `./blog/` (repo `blog-almeida`; ver `blog/AGENTS.md`)
- `PRIV` = `../almeida-trabajo-privado/` (`docs/`, `cotizador/`, `archive/`, `fotos/`, `scripts/`)

# Router: Blog de Almeida
Si la tarea es del BLOG (blog.almeidaarte.com), lee en orden: `blog/AGENTS.md`, `blog/ROADMAP.md`, `blog/DECISIONES.md`.
Si toca contenido editorial/pipeline, lee además `../almeida-trabajo-privado/docs/data/02-entrevista-blog/blog-conceptual/AGENTS.md`.
Para `web/`, `src/` y `tools/` no apliques reglas del blog salvo que se indique.

# Router: Formulario de Tasación
Si la tarea afecta a `web/formulario/` o sus fuentes en `PRIV`, lee `../almeida-trabajo-privado/docs/formulario-tasacion/PLAN.md` y `README.md`.

- Fuente canónica: `../almeida-trabajo-privado/docs/formulario-tasacion/formulario-tasacion.schema.json`.
- No edites manualmente `web/formulario/assets/js/formulario-data.js` ni `web/formulario/assets/pdf/formulario-tasacion-carta.pdf`: son salidas generadas.
- Tras cambiar el esquema o PDF, ejecuta desde `PRIV` (o `RAIZ`): `node ../almeida-trabajo-privado/scripts/sync_formulario_web.js` y `--check`.
- Mantén el subproyecto aislado del portafolio, sin backend, sin almacenamiento persistente y sin indexación.
