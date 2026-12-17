# Plan de Implementación: Asistente Web Privado de Tasación y Encargo Pericial

- **Subproyecto**: Formulario interactivo y generador local de PDF de tasación.
- **Ubicación en repositorio**: `web/formulario/`
- **Subdominio de publicación**: `formulario.almeidaarte.com`
- **Fuente de control editorial**: `docs/formulario-tasacion/`
- **Estado**: Fases 1–5 implementadas y verificadas en producción (2026-12-17). En la revisión posterior se actualiza el contacto oficial a `contacto@almeidaarte.com`, se admite WhatsApp como vía alternativa y se refuerza visualmente el aviso de entrega manual. Documento maestro para ejecución modular en distintas sesiones.

---

## 1. Ficha del Proyecto y Requisitos Confirmados

### 1.1 Propósito
Crear un asistente web privado por pasos para capturar los datos de encargo pericial de clientes potenciales. Disminuye la fricción de venta ofreciendo un flujo limpio y guiado que al finalizar genera un documento Carta completado (fidelidad visual con `formulario-tasacion.pdf`) listo para descargar o compartir por WhatsApp/correo.

### 1.2 Principios de Operación
1. **Sin backend ni base de datos**: Cero almacenamiento persistente en servidor.
2. **Estado en memoria local (RAM)**: Los datos viven únicamente en la sesión activa de JavaScript. Si se cierra o recarga la página, los datos se eliminan.
3. **No indexado / Privado**: No figurará en menús públicos, sitemap ni buscadores (`noindex`, `X-Robots-Tag`). Acceso exclusivo mediante enlace directo (sin contraseña).
4. **Validación progresiva completa**: No se avanza si faltan obligatorios. Validaciones sintácticas y reglas de exclusividad activas.
5. **No muestra la plantilla Carta durante el llenado**: El cuestionario se responde mediante pantallas por pasos. La plantilla Carta se compone y exporta únicamente tras pulsar **«Generar documento»**.
6. **Descarga / Compartir local**: El cliente descarga el PDF o usa `navigator.share` (si el navegador móvil lo admite). La web no realiza envíos automáticos ni confirma recepción.

---

## 2. Arquitectura aislada (`web/formulario/`)

### 2.1 Estructura de Archivos
```text
web/formulario/
├── index.html                        # Interfaz principal por pasos (estática, sin includes)
├── 404.html                          # Página de error aislada
├── _headers                          # Cabeceras X-Robots-Tag y CSP estrictas
├── robots.txt                        # Permite rastreo para procesar noindex (sin sitemap)
├── README.md                         # Guía técnica de la app, build y deploy
├── assets/
│   ├── css/
│   │   └── formulario.css            # Estilos aislados con clases prefijadas (ff-)
│   ├── fonts/
│   │   ├── alex-brush.woff2          # Tipografía de firma para la interfaz
│   │   ├── alex-brush.ttf            # Firma incrustada en el PDF
│   │   └── source-serif-4.ttf        # Cuerpo incrustado en el PDF
│   ├── pdf/
│   │   └── formulario-tasacion-carta.pdf  # Plantilla base Carta (2 páginas español)
│   ├── js/
│   │   ├── formulario-data.js        # Configuración compilada desde schema.json (JS estático)
│   │   ├── state.js                  # Gestor de estado en memoria (RAM)
│   │   ├── validation.js             # Motor de reglas de validación y condicionales
│   │   ├── steps.js                  # Renderizado y navegación entre pantallas
│   │   ├── pdf.js                    # Motor local de composición PDF (pdf-lib)
│   │   ├── share.js                  # Manejador de Web Share API y descargas
│   │   └── app.js                    # Orquestador e inicialización defer
│   └── vendor/
│       ├── pdf-lib.min.js            # Biblioteca local de manipulación PDF
│       └── fontkit.min.js            # Motor local de incrustación de fuentes
└── tests/
    ├── validation.test.js            # Estado, reglas y condicionales
    ├── pdf.test.js                   # Composición, tamaño Carta y anexos
    └── share.test.js                 # Blobs, descargas y Web Share
```

### 2.2 Garantías de No Regresión al Portafolio
- **Exclusión en Tailwind**: Se añadirá `./formulario/**` a las exclusiones en `web/tailwind.config.js` para evitar que las clases de la app modifiquen `web/output.css`.
- **Aislamiento JS/CSS**: La app NO cargará `app.js`, `i18n-core.js`, `chat-ia.js`, Google Analytics, Formspree ni componentes compartidos de `web/componentes/`.
- **Compilador intacto**: `web/compilar.js` no procesará esta carpeta. `index.html` en `web/formulario/` es el archivo final.

---

## 3. Fuente de Verdad y Sincronización

### 3.1 Jerarquía Documental
- `docs/formulario-tasacion/formulario-tasacion.md`: Fuente de verdad editorial y spec conceptual.
- `docs/formulario-tasacion/formulario-tasacion.html`: Maqueta de referencia de maquetación impresa.
- `docs/formulario-tasacion/formulario-tasacion.pdf`: Salida oficial impresa Carta.
- `docs/formulario-tasacion/formulario-tasacion.schema.json`: Especificación canónica ejecutable para la web.

### 3.2 Script de Sincronización (`scripts/sync_formulario_web.js`)
Script de Node.js ejecutable desde la raíz del repositorio que:
1. Lee `docs/formulario-tasacion/formulario-tasacion.schema.json`.
2. Valida sintaxis, tipos y coherencia de IDs.
3. Copia la plantilla PDF maestra a `web/formulario/assets/pdf/formulario-tasacion-carta.pdf`.
4. Emite `web/formulario/assets/js/formulario-data.js` congelado (`Object.freeze`).

---

## 4. Flujo UX y Pasos del Cuestionario

### 4.1 Pantallas de Navegación
- **Pantalla Introductoria (Paso 0)**: Explicación confidencial, aviso de que los datos viven solo en la sesión activa y advertencia de guardar el PDF al finalizar.
- **Paso 1: Solicitante y contacto** (Pregunta 1).
- **Paso 2: Ubicación física de los bienes** (Pregunta 2).
- **Paso 3: Caracterización de bienes y volumen** (Preguntas 3 y 4).
- **Paso 4: Motivo principal y documentación** (Preguntas 5 y 6).
- **Paso 5: Historial y procedencia** (Pregunta 7).
- **Paso 6: Plazos, estimaciones anteriores y observaciones** (Preguntas 8, 9 y 10).
- **Paso 7: Condiciones del servicio e identificación** (Pregunta 11).
- **Paso 8: Revisión final de respuestas** (Resumen editable, sin plantilla Carta aún).
- **Generación y Acciones**: Tras pulsar **«Generar documento»**, se compone el PDF Carta y se habilitan los botones **Ver/Abrir**, **Descargar** y **Compartir**.

---

## 5. Reglas de Validación y Lógica Condicional

### 5.1 Reglas por Pregunta

| Pregunta | Tipo de Control | Regla de Selección / Validación |
|---|---|---|
| **Q1. Solicitante** | Checkbox múltiple | Al menos una opción. Nombre, residencia, email y actuación por tercero obligatorios. Sintaxis de email validada. |
| **Q1 (Otro)** | Texto | Obligatorio solo si se marca «Otro». |
| **Q1 (Representado)** | Texto | Obligatorio solo si «¿Actúa por un tercero?» = Sí. |
| **Q1 (País exterior)** | Texto | Obligatorio solo si Residencia = «Fuera de Cuba». |
| **Q2. Ubicación** | Checkbox múltiple | Al menos una opción. Permite múltiple por «varias ubicaciones». |
| **Q2 (Detalles)** | Texto | Campos «Provincia» o «País/Ciudad» obligatorios si se activan sus casillas. |
| **Q3. Tipos de bienes** | Checkbox múltiple | Al menos una opción. Detalle obligatorio si se marca «Otro». |
| **Q4. Volumen** | Radio (excluyente) | Exactamente una opción seleccionada. |
| **Q5. Motivo principal** | Radio (excluyente) | Exactamente una opción (el impreso solicita el prioritario). Detalle obligatorio si «Otro fin». |
| **Q6. Documentación** | Checkbox múltiple | Al menos una opción. «NINGUNA» es estrictamente excluyente del resto. |
| **Q7. Procedencia** | Textarea multilínea + Radio | Texto de procedencia obligatorio. Radio «¿Conoce autor?» (Sí/No) obligatorio. Detalle de autor obligatorio si Sí. |
| **Q8. Plazo / Urgencia** | Checkbox con reglas | Al menos una opción. «Proceso ordinario» excluye urgente/fecha inaplazable. Urgente y Fecha inaplazable pueden coexistir. |
| **Q8 (Fecha judicial)** | Fecha (DD/MM/AAAA) | Obligatorio si se marca «Fecha judicial o fiscal inaplazable». |
| **Q9. Cifra previa** | Radio (Sí/No) + Texto | Radio obligatorio. Campo de monto/rango obligatorio si Sí. |
| **Q10. Notas libres** | Textarea multilínea | Opcional. |
| **Q11. Condiciones** | 4 Checkboxes + Fecha + Texto | Las 4 aceptaciones marcadas obligatoriamente. Fecha prellenada editable obligatoria. Firma/Identificación escrita obligatoria (sin canvas de dibujo). |

### 5.2 Limpieza de Datos Ocultos
Al desmarcar una opción condicional o cambiar un radio de Sí a No, la aplicación ocultará la casilla y borrará inmediatamente el valor en memoria para evitar volcar datos obsoletos al PDF.

### 5.3 Ayudas Dinámicas
- **Residencia u orden fuera de Cuba**: Nota sobre coordinación de inspección física.
- **Sin documentación + Volumen > 20 piezas**: Nota sobre necesidad de estudio documental e investigación previa.
- **Motivos de daño / tasación hipotética**: Indicación de detallar fecha del siniestro o escenario en notas.
- **Sin filtro interno visible**: En ningún caso se mostrarán al cliente alertas de descarte, precios ni diagnósticos deontológicos automáticos.

---

## 6. Generación del Documento Carta (PDF Local)

### 6.1 Motor Compositivo
- **Biblioteca**: `pdf-lib` + `fontkit` servidos localmente en `web/formulario/assets/vendor/`.
- **Formato**: Carta exacto (`215.9 × 279.4 mm`).
- **Base visual**: Carga las dos primeras páginas (español) de `formulario-tasacion-carta.pdf`.
- **Superposición**:
  - Dibuja marcas `✓` en las casillas seleccionadas según coordenadas XY mapeadas en `formulario-data.js`.
  - Escribe el texto del cliente en las líneas correspondientes.
  - Incrusta tipografía `Source Serif 4` / `Alex Brush` mediante subset local.
  - Ajusta el texto por ancho y altura tipográfica real, limpia visualmente los marcadores de fecha de la plantilla y actualiza el pie al número total de páginas.
- **Anexo de continuación**: Si la procedencia (Q7) u observaciones (Q10) superan el área física de la plantilla, el motor generará automáticamente una hoja de anexo Carta con el encabezado de marca, sin cortar texto silenciosamente. Los textos de una línea que no puedan ajustarse de forma legible se remiten también al anexo con la indicación «Ver anexo».

### 6.2 Flujo de Entrega
1. Botón **«Generar documento»** compone el PDF en memoria (`Uint8Array` / `Blob`).
2. Genera un objeto `File` con nombre `formulario-tasacion-YYYY-MM-DD.pdf`.
3. Ofrece tres acciones:
   - **Ver / Abrir PDF**: Abre el blob en nueva pestaña/visor.
   - **Descargar PDF**: Descarga directa mediante elemento `<a>` con atributo `download`.
   - **Compartir PDF**: Invoca `navigator.share({ files: [file] })` con fallback a descarga si no se admite.
4. Aviso final persistente y destacado en carbón con texto dorado: *«Documento no enviado. Descárguelo y envíelo preferiblemente por correo a contacto@almeidaarte.com o por WhatsApp, si ya tiene el contacto de Almeida»*.
5. Al volver a cualquier paso de edición, el PDF anterior se invalida y su URL local se revoca; al generar de nuevo se sustituye el archivo temporal anterior.

---

## 7. Privacidad, Seguridad y No Indexación

### 7.1 Meta Etiquetas e Headers (`web/formulario/_headers`)
```text
/*
  X-Robots-Tag: noindex, nofollow, nosnippet, max-image-preview:none
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; frame-src 'self' blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
```

### 7.2 Configuración de Rastreo
- `index.html` incluye `<meta name="robots" content="noindex, nofollow, nosnippet, max-image-preview:none">`.
- `web/formulario/robots.txt` especifica `User-agent: * Allow: /` para garantizar que los motores puedan leer la cabecera `noindex` sin quedar bloqueados en la fase de rastreo.
- Excluido totalmente de `sitemap.xml`.

---

## 8. Despliegue en Cloudflare Pages

### 8.1 Proyecto Pages Independiente
- **Nombre configurado**: `formulario-almeida`.
- **Root directory**: raíz del repositorio (valor predeterminado).
- **Build command**: (vacío)
- **Build output directory**: `web/formulario`
- **Custom domain**: `formulario.almeidaarte.com`

Esta configuración publica directamente la carpeta estática sin compilar. Es equivalente a usar `web/formulario` como raíz y `.` como salida, pero debe mantenerse una sola de las dos combinaciones para que Cloudflare localice el directorio correctamente.

### 8.2 Redirección en Proyecto Principal (`web/_redirects`)
Se añadirá en la raíz del proyecto principal `web/` el archivo `_redirects` con:
```text
/formulario   https://formulario.almeidaarte.com/         302
/formulario/* https://formulario.almeidaarte.com/:splat   302
```
Esto redirige cualquier intento de acceso directo por ruta en la web principal hacia el subdominio dedicado, manteniendo `302` durante la fase de validación.

---

## 9. Fases de Implementación Numeradas (para ejecución entre chats)

### FASE 1: Fuente Canónica y Script de Sincronización
- **1.1**: Crear `docs/formulario-tasacion/formulario-tasacion.schema.json` con el inventario completo de preguntas, validaciones, condicionales y coordenadas PDF.
- **1.2**: Crear `scripts/sync_formulario_web.js` para compilar la spec a `web/formulario/assets/js/formulario-data.js` y copiar la plantilla PDF.
- **1.3**: Actualizar `docs/formulario-tasacion/README.md`, `project.json` y `AGENTS.md` del repositorio.

### FASE 2: Estructura Aislada y Estilos Base
- **2.1**: Crear la carpeta `web/formulario/` con `index.html`, `404.html`, `_headers` y `robots.txt`.
- **2.2**: Crear `web/formulario/assets/css/formulario.css` con estilos prefijados (`ff-`), diseño móvil primero y paleta de la marca.
- **2.3**: Excluir `./formulario/**` en `web/tailwind.config.js`.

### FASE 3: Lógica de Estado, Pasos y Validación UI
- **3.1**: Implementar `state.js` (gestor de RAM con eventos de actualización y vaciado).
- **3.2**: Implementar `validation.js` (motor de reglas, dependencias condicionales y exclusividades).
- **3.3**: Implementar `steps.js` (renderizado dinámico de pantallas 0 a 8, foco accesible y resumen).
- **3.4**: Crear `web/formulario/tests/validation.test.js` y ejecutar `node --test`.

### FASE 4: Composición PDF, Descarga y Web Share
- **4.1**: Copiar `pdf-lib.min.js` y `fontkit.min.js` a `assets/vendor/`.
- **4.2**: Implementar `pdf.js` (superposición de casillas, ajuste de líneas, incrustación de fuentes y anexos si hay desborde).
- **4.3**: Implementar `share.js` (gestión de `navigator.share`, blobs y descargas en iOS/Android).
- **4.4**: Probar la generación local y renderizar las páginas compuestas como imágenes para verificación técnica.

### FASE 5: Integración, QA y Protocolo de Despliegue
- **5.1 — Completada localmente (2026-12-16)**: Recorrido integral superado en Chrome de escritorio y con emulación móvil de 390 px y 320 px. Se verificaron validación progresiva, condicionales y exclusividades, revisión/edición, generación, apertura y descarga real de PDF Carta, invalidación al editar, borrado al recargar, ausencia de excepciones JavaScript y de peticiones externas. Las pruebas automatizadas (26) y las comprobaciones sintácticas también pasan. Queda la comprobación en dispositivos móviles físicos tras el despliegue.
- **5.2 — Completada (2026-12-16)**: Creado `web/_redirects` con las redirecciones `302` previstas. `node compilar.js` y `node validar-html.js` terminan con 0 errores; el hash SHA-256 de `web/output.css` no cambia y el compilador no modifica `web/formulario/index.html`.
- **5.3 — Completada (2026-12-17)**: Despliegue de `95ab7e9` en Cloudflare Pages `formulario-almeida` y dominio `formulario.almeidaarte.com` activo. Se verificaron HTTPS 200, TLS 1.3 y certificado autorizado, cabeceras CSP y `noindex`, `robots.txt`, 404 personalizado, redirecciones `302` desde la web principal y disponibilidad del portafolio y del chat de IA.

---

## 10. Protocolo de Verificación y Criterios de Aceptación

1. `node validar-html.js` en `web/` reporta 0 errores en las páginas públicas.
2. `node --check` sobre todos los JS de `web/formulario/assets/js/` pasa sin advertencias sintácticas.
3. `node --test web/formulario/tests/validation.test.js web/formulario/tests/share.test.js web/formulario/tests/pdf.test.js` confirma las reglas, la entrega local, la composición Carta y los anexos.
4. Búsqueda con `grep` en `web/formulario/assets/js/` confirma la ausencia de `fetch` a endpoints de datos, `localStorage`, `sessionStorage` o analítica.
5. El hash del archivo de salida de CSS del portafolio (`web/output.css`) no cambia tras compilar.
6. El PDF generado en tamaño Carta contiene todas las marcas y textos escritos, sin solapamientos ni cortes.
7. Al acceder a `https://formulario.almeidaarte.com/`, las cabeceras HTTP incluyen `X-Robots-Tag: noindex, nofollow, nosnippet`.
