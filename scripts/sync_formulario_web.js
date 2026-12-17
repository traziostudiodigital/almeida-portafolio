#!/usr/bin/env node
'use strict';

/**
 * Compila la especificación canónica del formulario web y copia su plantilla PDF.
 * Solo utiliza módulos nativos de Node.js; no requiere instalación de dependencias.
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SCHEMA_PATH = path.join(ROOT, 'docs', 'formulario-tasacion', 'formulario-tasacion.schema.json');
const PDF_SOURCE_PATH = path.join(ROOT, 'docs', 'formulario-tasacion', 'formulario-tasacion.pdf');
const JS_OUTPUT_PATH = path.join(ROOT, 'web', 'formulario', 'assets', 'js', 'formulario-data.js');
const PDF_OUTPUT_PATH = path.join(ROOT, 'web', 'formulario', 'assets', 'pdf', 'formulario-tasacion-carta.pdf');
const EXPECTED_TEMPLATE_SOURCE = 'docs/formulario-tasacion/formulario-tasacion.pdf';
const GROUP_TYPES = new Set(['checkbox-group', 'radio-group']);
const FIELD_TYPES = new Set([...GROUP_TYPES, 'text', 'email', 'textarea', 'date']);
const ID_PATTERN = /^[a-z][a-z0-9_]*$/;

function invariant(condition, location, message) {
  if (!condition) {
    throw new Error(`${location}: ${message}`);
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateRect(pdf, context, schema, expectedPage) {
  invariant(isObject(pdf), context, 'debe contener una asignación PDF.');
  invariant(Number.isInteger(pdf.page), context, 'pdf.page debe ser un número entero.');
  invariant(schema.pdf.templatePages.includes(pdf.page), context, `la página ${pdf.page} no está habilitada para superposición.`);
  invariant(pdf.page === expectedPage, context, `la coordenada debe pertenecer a la página ${expectedPage} de la pregunta.`);
  invariant(Array.isArray(pdf.rect) && pdf.rect.length === 4, context, 'pdf.rect debe tener el formato [x, y, width, height].');

  const [x, y, width, height] = pdf.rect;
  invariant(pdf.rect.every((value) => typeof value === 'number' && Number.isFinite(value)), context, 'las coordenadas PDF deben ser números finitos.');
  invariant(x >= 0 && y >= 0 && width > 0 && height > 0, context, 'las coordenadas y dimensiones PDF deben ser positivas; x e y pueden ser cero.');
  invariant(x + width <= schema.pdf.pageSize.width, context, 'el área PDF excede el ancho Carta.');
  invariant(y + height <= schema.pdf.pageSize.height, context, 'el área PDF excede el alto Carta.');
}

function validateCondition(condition, context, fieldMap) {
  invariant(isObject(condition), context, 'la condición debe ser un objeto.');

  const combinators = ['all', 'any'].filter((key) => Object.hasOwn(condition, key));
  if (combinators.length > 0) {
    invariant(combinators.length === 1 && Object.keys(condition).length === 1, context, 'use únicamente un combinador all o any.');
    const combinator = combinators[0];
    invariant(Array.isArray(condition[combinator]) && condition[combinator].length > 0, context, `${combinator} debe contener condiciones.`);
    condition[combinator].forEach((child, index) => validateCondition(child, `${context}.${combinator}[${index}]`, fieldMap));
    return;
  }

  invariant(isNonEmptyString(condition.field), context, 'falta field en la condición.');
  invariant(fieldMap.has(condition.field), context, `el campo dependiente ${condition.field} no existe.`);
  invariant(['equals', 'includes', 'in'].includes(condition.operator), context, `operador no admitido: ${condition.operator}.`);

  const target = fieldMap.get(condition.field).field;
  const options = new Set((target.options || []).map((option) => option.id));

  if (condition.operator === 'includes') {
    invariant(target.type === 'checkbox-group', context, 'includes solo puede aplicarse a un checkbox-group.');
    invariant(isNonEmptyString(condition.value) && options.has(condition.value), context, `la opción ${condition.value} no existe en ${condition.field}.`);
  } else if (condition.operator === 'in') {
    invariant(target.type === 'radio-group', context, 'in solo puede aplicarse a un radio-group.');
    invariant(Array.isArray(condition.value) && condition.value.length > 0, context, 'in requiere una lista de opciones no vacía.');
    condition.value.forEach((value) => invariant(options.has(value), context, `la opción ${value} no existe en ${condition.field}.`));
  } else {
    invariant(isNonEmptyString(condition.value), context, 'equals requiere un valor de texto.');
    if (GROUP_TYPES.has(target.type)) {
      invariant(target.type === 'radio-group', context, 'equals sobre opciones solo puede aplicarse a un radio-group.');
      invariant(options.has(condition.value), context, `la opción ${condition.value} no existe en ${condition.field}.`);
    }
  }
}

function validateSchema(schema) {
  invariant(isObject(schema), 'schema', 'la raíz debe ser un objeto JSON.');
  invariant(schema.schemaVersion === '1.0.0', 'schemaVersion', 'versión de esquema no admitida.');
  invariant(isNonEmptyString(schema.formId), 'formId', 'debe ser un texto no vacío.');
  invariant(schema.language === 'es', 'language', 'esta especificación debe estar en español (es).');
  invariant(isObject(schema.sources), 'sources', 'deben declararse las fuentes editorial, de maquetación y PDF.');
  invariant(['editorial', 'layout', 'template'].every((key) => isNonEmptyString(schema.sources[key])), 'sources', 'las rutas de las fuentes deben ser textos no vacíos.');
  invariant(schema.sources.template === EXPECTED_TEMPLATE_SOURCE, 'sources.template', `debe ser ${EXPECTED_TEMPLATE_SOURCE}.`);

  invariant(schema.privacy.backend === false, 'privacy.backend', 'el formulario no puede tener backend.');
  invariant(schema.privacy.persistentStorage === false, 'privacy.persistentStorage', 'no se permite almacenamiento persistente.');
  invariant(schema.privacy.state === 'memory-only' && schema.privacy.clearOnReload === true, 'privacy', 'el estado debe existir solo en memoria y borrarse al recargar.');
  invariant(schema.privacy.indexable === false, 'privacy.indexable', 'el formulario debe permanecer no indexable.');
  invariant(schema.behavior.clearWhenHidden === true, 'behavior.clearWhenHidden', 'los campos ocultos deben limpiarse.');
  invariant(schema.behavior.showInternalFilters === false, 'behavior.showInternalFilters', 'los filtros internos no pueden mostrarse al cliente.');
  invariant(schema.delivery.automaticSubmission === false, 'delivery.automaticSubmission', 'no se permite el envío automático.');

  invariant(isObject(schema.pdf), 'pdf', 'falta la configuración PDF.');
  invariant(schema.pdf.pageSize.width === 612 && schema.pdf.pageSize.height === 792, 'pdf.pageSize', 'el tamaño debe ser Carta: 612 × 792 pt.');
  invariant(schema.pdf.pageNumberBase === 1, 'pdf.pageNumberBase', 'las páginas del esquema se numeran desde 1.');
  invariant(Array.isArray(schema.pdf.templatePages) && schema.pdf.templatePages.join(',') === '1,2', 'pdf.templatePages', 'solo se superponen las páginas españolas 1 y 2.');
  invariant(schema.pdf.templatePageCount === 3, 'pdf.templatePageCount', 'la plantilla maestra debe declarar 3 páginas.');
  invariant(schema.pdf.coordinateSpace.origin === 'top-left', 'pdf.coordinateSpace.origin', 'las coordenadas deben usar origen superior izquierdo.');
  invariant(schema.pdf.coordinateSpace.units === 'pt' && schema.pdf.pageSize.units === 'pt', 'pdf', 'las coordenadas deben expresarse en puntos.');
  invariant(schema.pdf.annex.enabled === true, 'pdf.annex.enabled', 'el anexo de continuación debe estar habilitado.');

  invariant(Array.isArray(schema.questions) && schema.questions.length === 11, 'questions', 'el inventario debe contener exactamente 11 preguntas.');
  invariant(Array.isArray(schema.steps) && schema.steps.length === 9, 'steps', 'el flujo debe contener los pasos 0 a 8.');

  const fieldMap = new Map();
  const questionMap = new Map();
  const checkboxCoordinates = new Set();
  const conditionalFields = [];

  schema.questions.forEach((question, questionIndex) => {
    const questionContext = `questions[${questionIndex}]`;
    const expectedId = `q${questionIndex + 1}`;
    invariant(isObject(question), questionContext, 'debe ser un objeto.');
    invariant(question.id === expectedId && question.number === questionIndex + 1, questionContext, `debe tener id ${expectedId} y numeración correlativa.`);
    invariant(ID_PATTERN.test(question.id), questionContext, 'ID de pregunta no válido.');
    invariant(!questionMap.has(question.id), questionContext, 'ID de pregunta duplicado.');
    invariant(Number.isInteger(question.step) && question.step >= 1 && question.step <= 7, questionContext, 'step debe estar entre 1 y 7.');
    invariant(schema.pdf.templatePages.includes(question.templatePage), questionContext, 'templatePage debe ser 1 o 2.');
    invariant(isNonEmptyString(question.title), questionContext, 'falta el título.');
    invariant(Array.isArray(question.fields) && question.fields.length > 0, questionContext, 'debe contener campos.');
    questionMap.set(question.id, question);

    question.fields.forEach((field, fieldIndex) => {
      const context = `${questionContext}.fields[${fieldIndex}] (${field.id || 'sin ID'})`;
      invariant(isObject(field), context, 'debe ser un objeto.');
      invariant(isNonEmptyString(field.id) && field.id.startsWith(`${question.id}.`), context, `el ID debe comenzar por ${question.id}.`);
      invariant(/^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/.test(field.id), context, 'ID de campo no válido.');
      invariant(!fieldMap.has(field.id), context, 'ID de campo duplicado.');
      invariant(FIELD_TYPES.has(field.type), context, `tipo de campo no admitido: ${field.type}.`);
      invariant(isNonEmptyString(field.label), context, 'falta label.');
      invariant(typeof field.required === 'boolean', context, 'required debe ser booleano.');
      invariant(isObject(field.validation), context, 'falta validation.');
      invariant(GROUP_TYPES.has(field.type) || isObject(field.pdf), context, 'falta la asignación PDF.');
      fieldMap.set(field.id, { field, question });

      if (field.visibleWhen !== undefined || field.requiredWhen !== undefined) {
        conditionalFields.push(field);
      }
      if (field.visibleWhen !== undefined) {
        invariant(field.clearWhenHidden === true, context, 'un campo condicional debe limpiar su valor al ocultarse.');
      }

      if (GROUP_TYPES.has(field.type)) {
        invariant(Array.isArray(field.options) && field.options.length > 0, context, 'debe contener opciones.');
        const optionIds = new Set();
        const { minSelections, maxSelections } = field.validation;
        invariant(Number.isInteger(minSelections) && minSelections >= 0, context, 'minSelections debe ser un entero no negativo.');
        invariant(Number.isInteger(maxSelections) && maxSelections >= minSelections, context, 'maxSelections debe ser un entero mayor o igual que minSelections.');
        invariant(maxSelections <= field.options.length, context, 'maxSelections supera el número de opciones.');
        if (field.required) invariant(minSelections >= 1, context, 'un grupo obligatorio requiere al menos una selección.');
        if (field.type === 'radio-group') {
          invariant(minSelections === 1 && maxSelections === 1, context, 'un radio-group debe exigir exactamente una selección.');
        }

        field.options.forEach((option, optionIndex) => {
          const optionContext = `${context}.options[${optionIndex}] (${option.id || 'sin ID'})`;
          invariant(isObject(option) && ID_PATTERN.test(option.id), optionContext, 'ID de opción no válido.');
          invariant(!optionIds.has(option.id), optionContext, 'ID de opción duplicado.');
          invariant(isNonEmptyString(option.label), optionContext, 'falta label.');
          validateRect(option.pdf, optionContext, schema, question.templatePage);
          optionIds.add(option.id);

          const coordinateKey = `${option.pdf.page}:${option.pdf.rect.join(',')}`;
          invariant(!checkboxCoordinates.has(coordinateKey), optionContext, 'la casilla PDF duplica las coordenadas de otra opción.');
          checkboxCoordinates.add(coordinateKey);
        });

        invariant(field.validation.exclusiveOptionIds === undefined || Array.isArray(field.validation.exclusiveOptionIds), context, 'exclusiveOptionIds debe ser una lista.');
        invariant(field.validation.mutuallyExclusivePairs === undefined || Array.isArray(field.validation.mutuallyExclusivePairs), context, 'mutuallyExclusivePairs debe ser una lista.');
        for (const optionId of field.validation.exclusiveOptionIds || []) {
          invariant(optionIds.has(optionId), context, `la opción excluyente ${optionId} no existe.`);
        }
        for (const pair of field.validation.mutuallyExclusivePairs || []) {
          invariant(Array.isArray(pair) && pair.length === 2 && pair[0] !== pair[1], context, 'cada exclusión debe ser un par de opciones distintas.');
          invariant(optionIds.has(pair[0]) && optionIds.has(pair[1]), context, `la exclusión ${pair} contiene una opción inexistente.`);
        }
      } else {
        invariant(field.options === undefined, context, 'un campo que no es de selección no puede tener options.');
        if (field.pdf.mode === 'annex') {
          invariant(field.id === 'q1.pais_exterior', context, 'solo el país exterior puede usar una asignación PDF exclusiva al anexo.');
        } else {
          validateRect(field.pdf, context, schema, question.templatePage);
          invariant(Number.isInteger(field.pdf.maxLines) && field.pdf.maxLines >= 1, context, 'pdf.maxLines debe ser un entero positivo.');
        }

        if (['text', 'email', 'textarea'].includes(field.type)) {
          const { minLength, maxLength } = field.validation;
          invariant(maxLength === undefined || (Number.isInteger(maxLength) && maxLength > 0), context, 'maxLength debe ser un entero positivo.');
          invariant(minLength === undefined || (Number.isInteger(minLength) && minLength >= 0), context, 'minLength debe ser un entero no negativo.');
          if (minLength !== undefined && maxLength !== undefined) invariant(minLength <= maxLength, context, 'minLength no puede superar maxLength.');
          if (field.required) invariant(minLength >= 1, context, 'un texto obligatorio requiere minLength >= 1.');
        }
        if (field.type === 'email') invariant(field.validation.format === 'email', context, 'el correo requiere validation.format = email.');
        if (field.type === 'date') {
          invariant(field.validation.format === 'iso-date', context, 'la fecha debe validarse en formato ISO.');
          invariant(field.validation.pdfDateFormat === 'dd/mm/yyyy', context, 'la fecha del PDF debe usar dd/mm/yyyy.');
        }
        if (field.pdf.overflow !== undefined) {
          invariant(field.pdf.overflow === 'annex', context, 'el único desborde admitido es annex.');
          invariant(['q7.procedencia', 'q10.observaciones'].includes(field.id), context, 'el desborde automático al anexo solo está habilitado para Q7 y Q10.');
        }
      }
    });
  });

  // El país exterior no tiene línea propia en la plantilla actual y se vuelca al anexo.
  const annexOnlyField = fieldMap.get('q1.pais_exterior');
  invariant(annexOnlyField && annexOnlyField.field.pdf.mode === 'annex', 'q1.pais_exterior', 'debe asignarse al anexo mientras la plantilla no tenga línea propia.');

  conditionalFields.forEach((field) => {
    if (field.visibleWhen !== undefined) validateCondition(field.visibleWhen, `${field.id}.visibleWhen`, fieldMap);
    if (field.requiredWhen !== undefined) validateCondition(field.requiredWhen, `${field.id}.requiredWhen`, fieldMap);
  });

  const assignedQuestions = new Set();
  const stepNumbers = new Set();
  const stepIds = new Set();
  schema.steps.forEach((step, index) => {
    const context = `steps[${index}]`;
    invariant(isObject(step) && ID_PATTERN.test(step.id), context, 'debe tener un ID válido.');
    invariant(!stepIds.has(step.id), context, 'ID de paso duplicado.');
    stepIds.add(step.id);
    invariant(Number.isInteger(step.number) && step.number >= 0 && step.number <= 8, context, 'el número de paso debe estar entre 0 y 8.');
    invariant(!stepNumbers.has(step.number), context, 'número de paso duplicado.');
    stepNumbers.add(step.number);
    invariant(['intro', 'questions', 'review'].includes(step.kind), context, 'tipo de paso no admitido.');
    invariant(Array.isArray(step.questionIds), context, 'questionIds debe ser una lista.');
    step.questionIds.forEach((questionId) => {
      invariant(questionMap.has(questionId), context, `la pregunta ${questionId} no existe.`);
      invariant(!assignedQuestions.has(questionId), context, `la pregunta ${questionId} está asignada a más de un paso.`);
      invariant(step.kind === 'questions' && questionMap.get(questionId).step === step.number, context, `la pregunta ${questionId} no coincide con su paso declarado.`);
      assignedQuestions.add(questionId);
    });
  });
  invariant(stepNumbers.size === 9, 'steps', 'deben existir todos los pasos del 0 al 8.');
  invariant(assignedQuestions.size === schema.questions.length, 'steps', 'todas las preguntas deben estar asignadas a un paso.');

  const helpRuleIds = new Set();
  invariant(Array.isArray(schema.helpRules), 'helpRules', 'debe ser una lista.');
  schema.helpRules.forEach((rule, index) => {
    const context = `helpRules[${index}]`;
    invariant(isObject(rule) && ID_PATTERN.test(rule.id), context, 'ID de ayuda no válido.');
    invariant(!helpRuleIds.has(rule.id), context, 'ID de ayuda duplicado.');
    invariant(isNonEmptyString(rule.text), context, 'falta el texto de ayuda.');
    validateCondition(rule.when, `${context}.when`, fieldMap);
    helpRuleIds.add(rule.id);
  });

  invariant(Array.isArray(schema.pdf.annex.overflowFields), 'pdf.annex.overflowFields', 'debe ser una lista de campos.');
  invariant(Array.isArray(schema.pdf.annex.dedicatedFields), 'pdf.annex.dedicatedFields', 'debe ser una lista de campos.');
  const overflowFields = schema.pdf.annex.overflowFields;
  const dedicatedFields = schema.pdf.annex.dedicatedFields;
  overflowFields.forEach((fieldId) => {
    invariant(fieldMap.has(fieldId), 'pdf.annex.overflowFields', `el campo ${fieldId} no existe.`);
    invariant(fieldMap.get(fieldId).field.pdf.overflow === 'annex', 'pdf.annex.overflowFields', `${fieldId} no declara overflow = annex.`);
  });
  dedicatedFields.forEach((fieldId) => {
    invariant(fieldMap.has(fieldId), 'pdf.annex.dedicatedFields', `el campo ${fieldId} no existe.`);
    invariant(fieldMap.get(fieldId).field.pdf.mode === 'annex', 'pdf.annex.dedicatedFields', `${fieldId} no declara mode = annex.`);
  });

  return {
    questions: schema.questions.length,
    fields: fieldMap.size,
    options: checkboxCoordinates.size,
    helpRules: schema.helpRules.length
  };
}

function buildJavaScript(schema) {
  return `/* ARCHIVO GENERADO AUTOMÁTICAMENTE. NO EDITAR.\n` +
    ` * Fuente: docs/formulario-tasacion/formulario-tasacion.schema.json\n` +
    ` * Sincronizar: node scripts/sync_formulario_web.js\n` +
    ` */\n` +
    `(function (root, factory) {\n` +
    `  'use strict';\n` +
    `  if (typeof module === 'object' && module.exports) {\n` +
    `    module.exports = factory();\n` +
    `  } else {\n` +
    `    root.FormularioData = factory();\n` +
    `  }\n` +
    `}(typeof globalThis !== 'undefined' ? globalThis : this, function () {\n` +
    `  'use strict';\n` +
    `  function deepFreeze(value) {\n` +
    `    if (value && typeof value === 'object' && !Object.isFrozen(value)) {\n` +
    `      Object.keys(value).forEach(function (key) { deepFreeze(value[key]); });\n` +
    `      Object.freeze(value);\n` +
    `    }\n` +
    `    return value;\n` +
    `  }\n` +
    `  return deepFreeze(${JSON.stringify(schema, null, 2)});\n` +
    `}));\n`;
}

function readPdf() {
  invariant(fs.existsSync(PDF_SOURCE_PATH), 'PDF', `no existe la plantilla ${PDF_SOURCE_PATH}.`);
  const buffer = fs.readFileSync(PDF_SOURCE_PATH);
  invariant(buffer.subarray(0, 5).toString('ascii') === '%PDF-', 'PDF', 'la plantilla no tiene una cabecera PDF válida.');
  return buffer;
}

function loadSchema() {
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
  } catch (error) {
    throw new Error(`No se pudo leer o interpretar ${SCHEMA_PATH}: ${error.message}`);
  }
  const stats = validateSchema(parsed);
  return { schema: parsed, stats };
}

function sameFileContent(filePath, expected) {
  return fs.existsSync(filePath) && fs.readFileSync(filePath).equals(expected);
}

function checkOutputs(expectedJs, expectedPdf) {
  const stale = [];
  if (!sameFileContent(JS_OUTPUT_PATH, expectedJs)) stale.push(path.relative(ROOT, JS_OUTPUT_PATH));
  if (!sameFileContent(PDF_OUTPUT_PATH, expectedPdf)) stale.push(path.relative(ROOT, PDF_OUTPUT_PATH));
  invariant(stale.length === 0, '--check', `salidas ausentes o desactualizadas: ${stale.join(', ')}. Ejecute node scripts/sync_formulario_web.js.`);
}

function writeOutput(filePath, content, label) {
  if (sameFileContent(filePath, content)) {
    console.log(`= ${label} ya está sincronizado: ${path.relative(ROOT, filePath)}`);
    return;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
  console.log(`+ ${label} generado: ${path.relative(ROOT, filePath)}`);
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const unknownArguments = process.argv.slice(2).filter((argument) => argument !== '--check');
  invariant(unknownArguments.length === 0, 'argumentos', `argumentos no admitidos: ${unknownArguments.join(', ')}.`);

  const { schema, stats } = loadSchema();
  const pdf = readPdf();
  const javascript = Buffer.from(buildJavaScript(schema), 'utf8');

  if (checkOnly) {
    checkOutputs(javascript, pdf);
    console.log(`✓ Esquema válido y salidas sincronizadas (${stats.questions} preguntas, ${stats.fields} campos, ${stats.options} casillas, ${stats.helpRules} ayudas).`);
    return;
  }

  writeOutput(JS_OUTPUT_PATH, javascript, 'JavaScript');
  writeOutput(PDF_OUTPUT_PATH, pdf, 'PDF');
  console.log(`✓ Sincronización completada (${stats.questions} preguntas, ${stats.fields} campos, ${stats.options} casillas, ${stats.helpRules} ayudas).`);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(`Error de sincronización: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = {
  buildJavaScript,
  loadSchema,
  validateSchema,
  paths: {
    root: ROOT,
    schema: SCHEMA_PATH,
    pdfSource: PDF_SOURCE_PATH,
    jsOutput: JS_OUTPUT_PATH,
    pdfOutput: PDF_OUTPUT_PATH
  }
};
