# Formulario de Tasación y Encargo Pericial

Paquete independiente para la captura de datos preliminares de tasación pericial.

## Archivos

| Archivo | Descripción |
|---|---|
| `formulario-tasacion.html` | Formulario maquetado (3 páginas A4) con inputs editables en el navegador. Identidad visual Almeida. |
| `formulario-tasacion.pdf` | PDF compilado desde el HTML (3 páginas continuas: P1-P2 Español, P3 Inglés). |
| `formulario-tasacion.md` | Fuente de verdad estructurada (spec de contenido y checklists internos). |
| `README.md` | Este archivo. |

## Regenerar el PDF

```powershell
python scripts/generate_pdf.py
```

Requiere Microsoft Edge o Google Chrome instalado. El script compila el HTML a PDF con salida A4 exacta y fuentes incrustadas.

## Identidad Visual

- **Fondo**: `#EAE7E2` (papel sobrio)
- **Texto**: `#2E3238`
- **Acento**: `#B08D57`
- **Firma**: `Alex Brush` (fonts/AlexBrush-Regular.ttf)
- **Cuerpo**: `Source Serif 4` (fonts/SourceSerif4-Variable.ttf)
