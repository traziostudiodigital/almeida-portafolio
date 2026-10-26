const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { getProjectScope } = require('./scope');

const projectName = process.argv[2];
const project = getProjectScope(projectName);

if (projectName !== 'web') {
  console.log(`QA Check no aplica para proyecto tipo "${project.tipo}". Saltando.`);
  process.exit(0);
}

const scopePath = path.join(__dirname, '..', project.scope);

console.log(`Iniciando QA Web en: ${scopePath}`);

// 1. Detección dominio viejo (bloqueante)
// Excluir líneas de chat.js
const chatJsPath = path.join(scopePath, 'functions/api/chat.js');
const chatJsContent = fs.readFileSync(chatJsPath, 'utf8');
const allowedOriginLines = chatJsContent.split('\n').slice(7, 12).join('\n'); // Lineas 8-11 son los ALLOWED_ORIGINS

// Función auxiliar para obtener archivos recursivamente
function getFiles(dir) {
  const files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Ignorar node_modules y directorios ocultos
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      files.push(...getFiles(fullPath));
    } else {
      if (entry.name.endsWith('.html') || entry.name.endsWith('.js')) {
        files.push(fullPath);
      }
    }
  }
  return files;
}

const files = getFiles(scopePath);

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('almeidatasacion.com')) {
    if (file.endsWith('chat.js') && content.includes(allowedOriginLines)) {
      continue;
    }
    console.error(`BLOQUEANTE: Dominio viejo encontrado en ${file}`);
    process.exit(1);
  }
}

// 2. Rutas relativas en meta (bloqueante)
const metaRegex = /(?:og:url|og:image|canonical|twitter:url|twitter:image)"\s*content="\.\//;
for (const file of files.filter(f => f.endsWith('.html'))) {
  const content = fs.readFileSync(file, 'utf8');
  if (metaRegex.test(content)) {
    console.error(`BLOQUEANTE: Ruta relativa en metatag encontrada en ${file}`);
    process.exit(1);
  }
}

// 3. Compilación (bloqueante)
try {
  execSync('node compilar.js', { cwd: scopePath, stdio: 'inherit' });
} catch (e) {
  console.error('BLOQUEANTE: Error en la compilación web.');
  process.exit(1);
}

// Parser ligero de HTML para detectar texto visible sin data-i18n
// 1. Ignora contenido de <script>, <style>, <svg>, <DOCTYPE> y comentarios HTML <!-- -->
// 2. No marca un nodo de texto si el propio elemento o algún antepaso tiene data-i18n
// 3. Ignora atributos técnicos (class, id, href, src, style) — solo texto visible cuenta
// 4. Si un archivo no tiene texto visible real, no genera advertencia
// 5. Filtra elementos con aria-hidden="true" (contenido no visible para usuarios)
// 6. Filtra texto puro de puntuación/iconos (✕, /, ·) y números decorativos (01, 02)
// 7. Filtra contenido de marca (cite, select-none, wordmark, firma, sr-only)
function encontrarTextoNoI18n(html) {
  let cleaned = html.replace(/<!DOCTYPE[^>]*>/gi, '');
  cleaned = cleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  cleaned = cleaned.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  cleaned = cleaned.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '');
  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');

  const issues = [];
  const stack = [];

  const tagRegex = /<\/?\s*([a-zA-Z][a-zA-Z0-9-]*)\s*([^>]*)>/gi;
  let lastIndex = 0;
  let match;

  while ((match = tagRegex.exec(cleaned)) !== null) {
    const fullMatch = match[0];
    const tagName = match[1].toLowerCase();
    const attrs = match[2] || '';

    const textBefore = cleaned.substring(lastIndex, match.index);
    const trimmed = textBefore.trim();
    if (trimmed) {
      const hasI18nAncestor = stack.some(item => item.hasDataI18n);
      const isInAriaHidden = stack.some(item => item.hasAriaHidden);
      const isInNonTranslatable = stack.some(item => item.nonTranslatable);
      if (!hasI18nAncestor && !isInAriaHidden && !isInNonTranslatable) {
        const isPunctuationOnly = !/\w/.test(trimmed);
        const isNumericOnly = /^\d+\s*[\u2014\u2013-]?\s*$/.test(trimmed);
        if (!isPunctuationOnly && !isNumericOnly) {
          issues.push({ tag: stack[stack.length - 1]?.tag || '(root)', text: trimmed });
        }
      }
    }

    const isClosing = fullMatch.startsWith('</');
    const isSelfClosing = attrs.trim().endsWith('/');
    const voidElements = new Set([
      'br', 'img', 'hr', 'input', 'meta', 'link', 'path', 'area',
      'base', 'col', 'embed', 'source', 'track', 'wbr'
    ]);

    if (isClosing) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tagName) {
          stack.splice(i, 1);
          break;
        }
      }
    } else if (!isSelfClosing && !voidElements.has(tagName)) {
      const hasDataI18n = /\bdata-i18n/.test(attrs);
      const hasAriaHidden = /\baria-hidden\s*=\s*["']?\s*true\s*["']?\s*/i.test(attrs) || /\baria-hidden\s*=\s*["']hidden["']?\s*/i.test(attrs);
      const classMatch = /class\s*=\s*("([^"]*)"|'([^']*)')/i.exec(attrs);
      const classValue = classMatch ? (classMatch[2] || classMatch[3] || '') : '';
      const nonTranslatable = tagName === 'cite' ||
        (tagName !== 'body' && tagName !== 'html' && /select-none|sr-only|wordmark|firma|word-mark/.test(classValue));
      stack.push({ tag: tagName, hasDataI18n, hasAriaHidden, nonTranslatable });
    }

    lastIndex = match.index + fullMatch.length;
  }

  const textAfter = cleaned.substring(lastIndex);
  const trimmedAfter = textAfter.trim();
  if (trimmedAfter) {
    const hasI18nAncestor = stack.some(item => item.hasDataI18n);
    const isInAriaHidden = stack.some(item => item.hasAriaHidden);
    const isInNonTranslatable = stack.some(item => item.nonTranslatable);
    if (!hasI18nAncestor && !isInAriaHidden && !isInNonTranslatable) {
      const isPunctuationOnly = !/\w/.test(trimmedAfter);
      const isNumericOnly = /^\d+\s*[\u2014\u2013-]?\s*$/.test(trimmedAfter);
      if (!isPunctuationOnly && !isNumericOnly) {
        issues.push({ tag: stack[stack.length - 1]?.tag || '(root)', text: trimmedAfter });
      }
    }
  }

  return issues;
}

// 4. Advertencias (Warnings)
// - Falta data-i18n
// - Imágenes no webp
// - Imágenes sin loading lazy
// - Archivos > 300 lineas
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.html')) {
    const issues = encontrarTextoNoI18n(content);
    if (issues.length > 0) {
      issues.forEach(({ tag, text }) => {
        console.warn(`WARNING: Texto sin data-i18n en <${tag}> (${file}): "${text.substring(0, 80)}"`);
      });
    }
  }
  if (content.match(/\.(png|jpg|jpeg)["']/)) {
    console.warn(`WARNING: Imagen no .webp en ${file}`);
  }
}

console.log('QA finalizado con éxito (posibles advertencias listadas arriba).');
