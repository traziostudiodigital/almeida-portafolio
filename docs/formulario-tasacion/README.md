# Formulario de Tasación y Encargo Pericial

Paquete independiente para la captura preliminar de datos de tasación pericial y la generación local del documento Carta. La arquitectura y las fases están definidas en [`PLAN.md`](PLAN.md).

## Jerarquía de fuentes

| Archivo | Función |
|---|---|
| `formulario-tasacion.md` | Fuente de verdad editorial y especificación conceptual. |
| `formulario-tasacion.schema.json` | **Fuente canónica ejecutable de la web**: preguntas, pasos, validaciones, condicionales, ayudas y coordenadas PDF. |
| `formulario-tasacion.html` | Maqueta de referencia para la maquetación impresa. |
| `formulario-tasacion.pdf` | Plantilla oficial de 3 páginas Carta: P1–P2 en español y P3 en inglés. |
| `PLAN.md` | Documento maestro de arquitectura, fases y criterios de aceptación. |

Las modificaciones funcionales de la aplicación deben partir de `formulario-tasacion.schema.json`. Si cambia el contenido editorial, deben mantenerse coherentes también el Markdown y la maqueta de referencia.

## Sincronizar la aplicación web

Desde la raíz del repositorio:

```powershell
node scripts/sync_formulario_web.js
```

El script utiliza únicamente módulos nativos de Node.js. Antes de escribir valida la sintaxis JSON, los tipos, los IDs, las referencias condicionales, las reglas de selección y los límites de las coordenadas. Después genera:

- `web/formulario/assets/js/formulario-data.js`: datos compilados y congelados recursivamente con `Object.freeze`.
- `web/formulario/assets/pdf/formulario-tasacion-carta.pdf`: copia exacta de la plantilla maestra.

Ambos archivos son **salidas generadas; no se editan manualmente**. El JavaScript generado expone `FormularioData` en el navegador y también admite `require()` para pruebas con Node.js.

Para comprobar que el esquema es válido y que las salidas no están desactualizadas:

```powershell
node scripts/sync_formulario_web.js --check
```

## Coordenadas PDF

- Páginas numeradas desde `1`; el generador local utilizará las páginas `1` y `2` (español).
- Tamaño Carta: `612 × 792 pt` (`215.9 × 279.4 mm`).
- Origen en la esquina superior izquierda.
- Rectángulos con formato `[x, y, width, height]` en puntos.
- Conversión para `pdf-lib`: `yPdfLib = pageHeight - y - height`.
- Q7 y Q10 pueden continuar en un anexo si desbordan su área.
- El país de residencia fuera de Cuba (`q1.pais_exterior`) se asigna al anexo porque la plantilla impresa actual no contiene una línea específica para ese dato.

## Composición y entrega local

- `pdf.js` utiliza las copias locales de `pdf-lib` 1.17.1 y `@pdf-lib/fontkit` 1.1.1. No utiliza CDN ni servicios externos; todos los recursos se sirven desde el propio subdominio.
- Las fuentes `source-serif-4.ttf` y `alex-brush.ttf` se incrustan mediante subset. La versión WOFF2 de Alex Brush se reserva para la interfaz.
- Solo se incorporan las páginas españolas 1 y 2 de la plantilla. El pie se actualiza al total real de páginas, incluidos los anexos.
- Q7 y Q10 continúan en anexos Carta cuando desbordan. Si un campo de una línea no puede reducirse de forma legible, se marca «Ver anexo» y su texto completo se conserva allí.
- Las zonas con marcadores impresos de fecha se cubren antes de escribir el valor digital para evitar superposiciones.
- `share.js` crea un `File` denominado `formulario-tasacion-YYYY-MM-DD.pdf`, administra URLs `blob:` temporales y permite abrir, descargar o compartir. Si Web Share no está disponible o falla, la alternativa es la descarga; cancelar la acción no fuerza una descarga.
- Volver a editar invalida el documento anterior y revoca su URL. La aplicación no realiza envíos automáticos ni confirma recepción.
- El aviso final usa fondo carbón y texto dorado de alto contraste. Indica como vía preferente el correo `contacto@almeidaarte.com` y admite WhatsApp únicamente si el cliente ya dispone del contacto de Almeida.

## Pruebas

Desde la raíz del repositorio:

```powershell
node --test web/formulario/tests/validation.test.js web/formulario/tests/share.test.js web/formulario/tests/pdf.test.js
```

Las pruebas cubren validación y estado, ajuste tipográfico, páginas Carta, marcas, anexos con texto íntegro, nombres de archivo, revocación de URLs y los resultados de Web Share. Si se define la variable de entorno `FORMULARIO_PDF_ARTIFACT_DIR`, `pdf.test.js` guarda además los PDF básico y con anexos en ese directorio para su renderizado e inspección técnica.

## Regenerar la plantilla PDF desde HTML

```powershell
python scripts/generate_pdf.py
```

Requiere Microsoft Edge o Google Chrome. El script compila el HTML a PDF Carta de 3 páginas. Después de regenerar o sustituir la plantilla debe ejecutarse nuevamente la sincronización web.

## Identidad visual

- **Fondo**: `#EAE7E2` (papel sobrio).
- **Texto**: `#2E3238`.
- **Acento**: `#B08D57`.
- **Firma**: `Alex Brush` (`fonts/AlexBrush-Regular.ttf`).
- **Cuerpo**: `Source Serif 4` (`fonts/SourceSerif4-Variable.ttf`).
