(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./validation.js'));
  } else {
    root.FormularioPdf = factory(root.FormularioValidation);
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function (validation) {
  'use strict';

  const DEFAULT_BODY_FONT_SIZE = 7.2;
  const MIN_BODY_FONT_SIZE = 5.5;
  const SIGNATURE_FONT_SIZE = 11;
  const MIN_SIGNATURE_FONT_SIZE = 7;
  const ANNEX_CONTENT_BOTTOM = 736;

  function normalizeText(value, trim) {
    const text = String(value === undefined || value === null ? '' : value)
      .replace(/\r\n?/g, '\n')
      .replace(/\t/g, '    ');
    return trim ? text.trim() : text;
  }

  function formatDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
  }

  function formatFieldValue(field, value) {
    if (field.type === 'date') return formatDate(value || '');
    return normalizeText(value, Boolean(field.validation && field.validation.trim));
  }

  function textWidth(font, text, size) {
    return font.widthOfTextAtSize(text, size);
  }

  function breakWord(word, font, size, maxWidth) {
    const fragments = [];
    let fragment = '';
    Array.from(word).forEach((character) => {
      const candidate = fragment + character;
      if (fragment && textWidth(font, candidate, size) > maxWidth) {
        fragments.push(fragment);
        fragment = character;
      } else {
        fragment = candidate;
      }
    });
    if (fragment || fragments.length === 0) fragments.push(fragment);
    return fragments;
  }

  function wrapParagraph(paragraph, font, size, maxWidth) {
    if (paragraph === '') return [''];
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [''];

    const lines = [];
    let current = '';
    words.forEach((word) => {
      const fragments = textWidth(font, word, size) > maxWidth
        ? breakWord(word, font, size, maxWidth)
        : [word];

      fragments.forEach((fragment) => {
        const candidate = current ? `${current} ${fragment}` : fragment;
        if (current && textWidth(font, candidate, size) > maxWidth) {
          lines.push(current);
          current = fragment;
        } else {
          current = candidate;
        }
      });
    });
    if (current) lines.push(current);
    return lines;
  }

  function wrapText(text, font, size, maxWidth) {
    if (!font || !Number.isFinite(size) || size <= 0 || !Number.isFinite(maxWidth) || maxWidth <= 0) {
      throw new TypeError('Se requieren fuente, tamaño y ancho válidos para ajustar el texto.');
    }
    return normalizeText(text, false).split('\n').reduce((lines, paragraph) => {
      return lines.concat(wrapParagraph(paragraph, font, size, maxWidth));
    }, []);
  }

  function ellipsize(line, font, size, maxWidth) {
    const characters = Array.from(line);
    while (characters.length > 0) {
      const candidate = `${characters.join('').trimEnd()}…`;
      if (textWidth(font, candidate, size) <= maxWidth) return candidate;
      characters.pop();
    }
    return '…';
  }

  function fitSingleLine(text, font, maxWidth, initialSize, minimumSize) {
    let size = initialSize;
    while (size > minimumSize && textWidth(font, text, size) > maxWidth) {
      size = Math.max(minimumSize, size - 0.2);
    }
    if (textWidth(font, text, size) <= maxWidth) {
      return { lines: [text], fontSize: size, overflow: false };
    }
    return { lines: ['Ver anexo'], fontSize: minimumSize, overflow: true };
  }

  function layoutFieldText(field, value, bodyFont, signatureFont, defaultStyle) {
    const isSignature = field.id === 'q11.firma';
    const font = isSignature ? signatureFont : bodyFont;
    const configuredSize = isSignature
      ? SIGNATURE_FONT_SIZE
      : (field.pdf.fontSize || defaultStyle.fontSize || DEFAULT_BODY_FONT_SIZE);
    const maximumSizeForHeight = (field.pdf.rect[3] - 0.4) / font.heightAtSize(1);
    const initialSize = Math.min(configuredSize, maximumSizeForHeight);
    const maxWidth = field.pdf.rect[2] - 2;

    if (field.pdf.maxLines === 1) {
      return Object.assign({ font, lineHeight: field.pdf.lineHeight || defaultStyle.lineHeight || 9 },
        fitSingleLine(value, font, maxWidth, initialSize,
          isSignature ? MIN_SIGNATURE_FONT_SIZE : MIN_BODY_FONT_SIZE));
    }

    const lines = wrapText(value, font, initialSize, maxWidth);
    const visibleLines = lines.slice(0, field.pdf.maxLines);
    const overflow = lines.length > field.pdf.maxLines;
    if (overflow) {
      visibleLines[visibleLines.length - 1] = ellipsize(
        visibleLines[visibleLines.length - 1], font, initialSize, maxWidth
      );
    }
    return {
      font,
      fontSize: initialSize,
      lineHeight: field.pdf.lineHeight || defaultStyle.lineHeight || 9,
      lines: visibleLines,
      overflow
    };
  }

  function colorFromHex(PDFLib, hex) {
    const match = /^#([0-9a-f]{6})$/i.exec(hex || '');
    if (!match) throw new TypeError(`Color hexadecimal no válido: ${hex}`);
    const number = Number.parseInt(match[1], 16);
    return PDFLib.rgb(
      ((number >> 16) & 255) / 255,
      ((number >> 8) & 255) / 255,
      (number & 255) / 255
    );
  }

  function drawFieldLines(page, field, layout, pageHeight, color) {
    const [x, y, width, height] = field.pdf.rect;
    const bottom = pageHeight - y - height;
    const lineCount = field.pdf.maxLines;
    const fontHeight = layout.font.heightAtSize(layout.fontSize);
    const availableLineHeight = lineCount > 1
      ? (height - 0.6 - fontHeight) / (lineCount - 1)
      : layout.lineHeight;
    const lineHeight = Math.min(layout.lineHeight, availableLineHeight);
    const textBlockHeight = fontHeight + (lineCount - 1) * lineHeight;
    const bottomPadding = (height - textBlockHeight) / 2;
    const descent = layout.fontSize * (field.id === 'q11.firma' ? 0.425 : 0.335);

    layout.lines.forEach((line, index) => {
      const baseline = bottom + bottomPadding + descent + (lineCount - index - 1) * lineHeight;
      page.drawText(line, {
        x: x + 1,
        y: baseline,
        font: layout.font,
        size: layout.fontSize,
        color,
        maxWidth: width - 2
      });
    });
  }

  function drawPageFooters(pdfDoc, bodyFont, colors, schema) {
    const pageCount = pdfDoc.getPageCount();
    const hasAnnex = pageCount > schema.pdf.templatePages.length;
    const labels = [
      `Página 1 de ${pageCount} (Continúa en Pág. 2)`,
      hasAnnex
        ? `Página 2 de ${pageCount} (Continúa en el anexo)`
        : `Página 2 de ${pageCount} (Fin versión español)`
    ];
    const rect = [466, 763, 112, 10];
    const [x, y, width, height] = rect;
    const bottom = schema.pdf.pageSize.height - y - height;

    pdfDoc.getPages().slice(0, 2).forEach((page, index) => {
      page.drawRectangle({
        x: x - 2, y: bottom - 1, width: width + 4, height: height + 2,
        color: colors.paper
      });
      const fit = fitSingleLine(labels[index], bodyFont, width, 6.2, 5.5);
      if (fit.overflow) throw new Error('No se pudo ajustar la numeración del pie de página.');
      const size = fit.fontSize;
      const fontHeight = bodyFont.heightAtSize(size);
      const baseline = bottom + (height - fontHeight) / 2 + size * 0.335;
      page.drawText(labels[index], {
        x: x + width - textWidth(bodyFont, labels[index], size),
        y: baseline,
        font: bodyFont,
        size,
        color: colors.muted
      });
    });
  }

  function clearDatePlaceholder(page, field, pageHeight, colors) {
    const [x, y, width, height] = field.pdf.rect;
    const bottom = pageHeight - y - height;
    page.drawRectangle({
      x: x - 0.5,
      y: bottom - 0.5,
      width: width + 1,
      height: height + 1,
      color: colors.paper
    });
    page.drawLine({
      start: { x, y: bottom + 0.25 },
      end: { x: x + width, y: bottom + 0.25 },
      thickness: 0.45,
      color: colors.accent,
      dashArray: [1, 2]
    });
  }

  function drawCheckbox(page, option, character, font, style, pageHeight, color) {
    const [x, y, width, height] = option.pdf.rect;
    const size = style.fontSize;
    const markWidth = textWidth(font, character, size);
    page.drawText(character, {
      x: x + (width - markWidth) / 2,
      y: pageHeight - y - height + (height - size) / 2,
      font,
      size,
      color
    });
  }

  function annexHeader(page, PDFLib, fonts, colors, annexNumber, schema) {
    const { width, height } = page.getSize();
    page.drawRectangle({ x: 0, y: 0, width, height, color: colors.paper });
    page.drawRectangle({
      x: 34, y: height - 91, width: width - 68, height: 55,
      borderColor: colors.accent, borderWidth: 0.8, color: colors.header
    });

    const name = 'Luis Manuel Almeida';
    const nameSize = 22;
    page.drawText(name, {
      x: (width - textWidth(fonts.signature, name, nameSize)) / 2,
      y: height - 64,
      font: fonts.signature,
      size: nameSize,
      color: colors.text
    });

    const role = 'PERITO TASADOR Y VALUADOR DE ARTE';
    const roleSize = 6.5;
    page.drawText(role, {
      x: (width - textWidth(fonts.body, role, roleSize)) / 2,
      y: height - 80,
      font: fonts.body,
      size: roleSize,
      color: colors.accentDark
    });

    const title = schema.pdf.annex.title;
    const titleSize = 10.5;
    page.drawText(title, {
      x: (width - textWidth(fonts.body, title, titleSize)) / 2,
      y: height - 112,
      font: fonts.body,
      size: titleSize,
      color: colors.text
    });
    page.drawLine({
      start: { x: 34, y: height - 120 }, end: { x: width - 34, y: height - 120 },
      thickness: 0.6, color: colors.accent
    });

    const footer = `Anexo ${annexNumber} · Documento generado localmente`;
    page.drawText(footer, {
      x: (width - textWidth(fonts.body, footer, 7)) / 2,
      y: 24,
      font: fonts.body,
      size: 7,
      color: colors.muted
    });
  }

  function buildAnnexes(pdfDoc, entries, PDFLib, fonts, colors, schema) {
    let context = null;

    function newPage() {
      const page = pdfDoc.addPage([schema.pdf.pageSize.width, schema.pdf.pageSize.height]);
      const number = pdfDoc.getPageCount() - schema.pdf.templatePages.length;
      annexHeader(page, PDFLib, fonts, colors, number, schema);
      context = { page, top: 136 };
    }

    function ensureSpace(requiredHeight) {
      if (!context || context.top + requiredHeight > ANNEX_CONTENT_BOTTOM) newPage();
    }

    function drawHeading(text, continuation) {
      const heading = continuation ? `${text} (continuación)` : text;
      const lines = wrapText(heading, fonts.body, 8.5, 540);
      lines.forEach((line) => {
        ensureSpace(12);
        context.page.drawText(line, {
          x: 36, y: schema.pdf.pageSize.height - context.top - 8.5,
          font: fonts.body, size: 8.5, color: colors.accentDark
        });
        context.top += 12;
      });
    }

    entries.forEach((entry) => {
      const heading = entry.reason === 'dedicated' ? entry.label : `${entry.label} (texto completo)`;
      const headingLines = wrapText(heading, fonts.body, 8.5, 540);
      ensureSpace(headingLines.length * 12 + 12);
      drawHeading(heading, false);

      const bodyLines = wrapText(entry.text, fonts.body, 8.5, 540);
      let continued = false;
      bodyLines.forEach((line) => {
        if (!context || context.top + 12 > ANNEX_CONTENT_BOTTOM) {
          newPage();
          drawHeading(heading, true);
          continued = true;
        }
        context.page.drawText(line, {
          x: 36, y: schema.pdf.pageSize.height - context.top - 8.5,
          font: fonts.body, size: 8.5, color: colors.text
        });
        context.top += 12;
      });
      context.top += continued ? 10 : 12;
    });
  }

  async function composePdf(options) {
    const { schema, PDFLib, fontkit } = options;
    if (!schema || !PDFLib || !fontkit || !validation) {
      throw new TypeError('Faltan dependencias para componer el PDF.');
    }
    const values = validation.sanitizeHiddenValues(schema, options.values || {}).values;
    const errors = validation.validateAll(schema, values);
    const errorCount = Object.keys(errors).length;
    if (errorCount > 0) {
      throw new Error(`El cuestionario tiene ${errorCount} campos pendientes o no válidos.`);
    }

    const pdfDoc = await PDFLib.PDFDocument.load(options.templateBytes);
    if (pdfDoc.getPageCount() !== schema.pdf.templatePageCount) {
      throw new Error('La plantilla PDF no tiene el número de páginas declarado.');
    }
    while (pdfDoc.getPageCount() > schema.pdf.templatePages.length) {
      pdfDoc.removePage(pdfDoc.getPageCount() - 1);
    }

    pdfDoc.registerFontkit(fontkit);
    const [bodyFont, signatureFont] = await Promise.all([
      pdfDoc.embedFont(options.bodyFontBytes, { subset: true }),
      pdfDoc.embedFont(options.signatureFontBytes, { subset: true })
    ]);
    const fonts = { body: bodyFont, signature: signatureFont };
    const colors = {
      text: colorFromHex(PDFLib, schema.pdf.defaultTextStyle.color),
      paper: colorFromHex(PDFLib, '#EAE7E2'),
      header: colorFromHex(PDFLib, '#FAF8F5'),
      accent: colorFromHex(PDFLib, '#B08D57'),
      accentDark: colorFromHex(PDFLib, '#80653D'),
      muted: colorFromHex(PDFLib, '#5B6067')
    };
    const pages = pdfDoc.getPages();
    pages.forEach((page) => {
      const { width, height } = page.getSize();
      if (Math.abs(width - schema.pdf.pageSize.width) > 0.01 ||
          Math.abs(height - schema.pdf.pageSize.height) > 0.01) {
        throw new Error('La plantilla contiene una página que no tiene tamaño Carta exacto.');
      }
    });

    const annexEntries = [];
    let checkboxMarkCount = 0;
    let textFieldCount = 0;

    schema.questions.forEach((question) => {
      question.fields.forEach((field) => {
        if (!validation.isVisible(field, values)) return;
        const value = values[field.id];

        if (field.type === 'checkbox-group' || field.type === 'radio-group') {
          const selected = Array.isArray(value) ? value : [value];
          field.options.forEach((option) => {
            if (!selected.includes(option.id)) return;
            const page = pages[option.pdf.page - schema.pdf.pageNumberBase];
            drawCheckbox(page, option, schema.pdf.checkboxMark.character, bodyFont,
              schema.pdf.checkboxMark, schema.pdf.pageSize.height,
              colorFromHex(PDFLib, schema.pdf.checkboxMark.color));
            checkboxMarkCount += 1;
          });
          return;
        }

        const text = formatFieldValue(field, value);
        if (!text) return;
        if (field.pdf.mode === 'annex') {
          annexEntries.push({ fieldId: field.id, label: field.label, text, reason: 'dedicated' });
          return;
        }

        let layout;
        try {
          layout = layoutFieldText(field, text, bodyFont, signatureFont, schema.pdf.defaultTextStyle);
        } catch (error) {
          throw new Error(`No se pudo componer el campo ${field.id}: ${error.message}`);
        }
        const page = pages[field.pdf.page - schema.pdf.pageNumberBase];
        if (field.type === 'date') {
          clearDatePlaceholder(page, field, schema.pdf.pageSize.height, colors);
        }
        drawFieldLines(page, field, layout, schema.pdf.pageSize.height, colors.text);
        textFieldCount += 1;
        if (layout.overflow) {
          annexEntries.push({ fieldId: field.id, label: field.label, text, reason: 'overflow' });
        }
      });
    });

    if (annexEntries.length > 0) {
      if (!schema.pdf.annex.enabled) throw new Error('Hay texto que requiere anexo y el anexo está deshabilitado.');
      buildAnnexes(pdfDoc, annexEntries, PDFLib, fonts, colors, schema);
    }
    drawPageFooters(pdfDoc, bodyFont, colors, schema);

    const now = options.now || new Date();
    pdfDoc.setTitle(schema.title);
    pdfDoc.setAuthor('Luis Manuel Almeida');
    pdfDoc.setSubject('Solicitud de tasación y encargo pericial');
    pdfDoc.setCreator('Asistente web privado Almeida');
    pdfDoc.setLanguage('es');
    pdfDoc.setCreationDate(now);
    pdfDoc.setModificationDate(now);

    const bytes = await pdfDoc.save();
    return {
      bytes,
      pageCount: pdfDoc.getPageCount(),
      annexPageCount: pdfDoc.getPageCount() - schema.pdf.templatePages.length,
      annexFieldIds: annexEntries.map((entry) => entry.fieldId),
      checkboxMarkCount,
      textFieldCount
    };
  }

  function createBrowserGenerator(options) {
    const schema = options.schema;
    const win = options.window;
    if (!schema || !win || typeof win.fetch !== 'function') {
      throw new TypeError('Faltan el esquema o las capacidades del navegador para generar el PDF.');
    }
    const base = options.assetBase || '/assets';
    let assetsPromise = null;

    function fetchBytes(path) {
      return win.fetch(path, { credentials: 'same-origin' }).then((response) => {
        if (!response.ok) throw new Error(`No se pudo cargar ${path} (${response.status}).`);
        return response.arrayBuffer();
      }).then((buffer) => new Uint8Array(buffer));
    }

    function loadAssets() {
      if (!assetsPromise) {
        assetsPromise = Promise.all([
          fetchBytes(`${base}/pdf/formulario-tasacion-carta.pdf`),
          fetchBytes(`${base}/fonts/source-serif-4.ttf`),
          fetchBytes(`${base}/fonts/alex-brush.ttf`)
        ]).catch((error) => {
          assetsPromise = null;
          throw error;
        });
      }
      return assetsPromise;
    }

    return Object.freeze({
      async generate(values) {
        if (!win.PDFLib || !win.fontkit) {
          throw new Error('No se cargaron las bibliotecas locales de PDF.');
        }
        const [templateBytes, bodyFontBytes, signatureFontBytes] = await loadAssets();
        return composePdf({
          schema,
          values,
          templateBytes,
          bodyFontBytes,
          signatureFontBytes,
          PDFLib: win.PDFLib,
          fontkit: win.fontkit,
          now: new Date()
        });
      }
    });
  }

  return Object.freeze({
    composePdf,
    createBrowserGenerator,
    formatFieldValue,
    wrapText,
    fitSingleLine
  });
}));
