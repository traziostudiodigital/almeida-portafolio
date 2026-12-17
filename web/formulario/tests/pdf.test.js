'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const PDFLib = require('../assets/vendor/pdf-lib.min.js');
const fontkit = require('../assets/vendor/fontkit.min.js');
const schema = require('../assets/js/formulario-data.js');
const pdf = require('../assets/js/pdf.js');

const templateBytes = fs.readFileSync(path.join(__dirname, '../assets/pdf/formulario-tasacion-carta.pdf'));
const bodyFontBytes = fs.readFileSync(path.join(__dirname, '../assets/fonts/source-serif-4.ttf'));
const signatureFontBytes = fs.readFileSync(path.join(__dirname, '../assets/fonts/alex-brush.ttf'));

function validValues(overrides) {
  return Object.assign({
    'q1.solicitante': ['propietario_heredero'],
    'q1.solicitante_otro': '',
    'q1.nombre': 'Cliente de prueba',
    'q1.residencia': 'cuba',
    'q1.pais_exterior': '',
    'q1.email': 'cliente@example.com',
    'q1.actua_tercero': 'no',
    'q1.representado': '',
    'q2.ubicacion': ['domicilio_oficina'],
    'q2.provincia': '',
    'q2.pais_ciudad': '',
    'q3.tipos': ['pintura'],
    'q3.tipo_otro': '',
    'q4.volumen': 'una',
    'q5.motivo': 'herencia',
    'q5.motivo_otro': '',
    'q6.documentacion': ['factura_recibo'],
    'q7.procedencia': 'Herencia familiar documentada.',
    'q7.conoce_autor': 'no',
    'q7.autor_detalle': '',
    'q8.plazo': ['ordinario'],
    'q8.fecha': '',
    'q9.cifra_previa': 'no',
    'q9.monto_rango': '',
    'q10.observaciones': '',
    'q11.condiciones': ['evaluacion_previa', 'sin_porcentaje', 'inspeccion_fisica', 'confidencialidad'],
    'q11.fecha': '2026-12-16',
    'q11.firma': 'Cliente de prueba'
  }, overrides || {});
}

function assets(values) {
  return {
    schema,
    values,
    templateBytes,
    bodyFontBytes,
    signatureFontBytes,
    PDFLib,
    fontkit,
    now: new Date('2026-12-16T12:00:00Z')
  };
}

function saveArtifact(name, bytes) {
  const directory = process.env.FORMULARIO_PDF_ARTIFACT_DIR;
  if (!directory) return;
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, name), bytes);
}

test('las fechas y los textos se normalizan para el documento', () => {
  assert.equal(pdf.formatFieldValue({ type: 'date', validation: {} }, '2026-12-16'), '16/12/2026');
  assert.equal(pdf.formatFieldValue({ type: 'textarea', validation: { trim: true } }, '  Primera\r\nSegunda\tlínea  '), 'Primera\nSegunda    línea');
});

test('el ajuste de líneas respeta el ancho y conserva palabras extensas', async () => {
  const document = await PDFLib.PDFDocument.create();
  document.registerFontkit(fontkit);
  const font = await document.embedFont(bodyFontBytes, { subset: true });
  const lines = pdf.wrapText('Texto con Supercalifragilisticoexpialidoso y una palabra descomunal.', font, 8, 70);
  assert.ok(lines.length > 1);
  lines.forEach((line) => assert.ok(font.widthOfTextAtSize(line, 8) <= 70));
  assert.match(lines.join(''), /Supercalifragilisticoexpialidoso/);
  assert.deepEqual(pdf.wrapText('Uno\n\nDos', font, 8, 100), ['Uno', '', 'Dos']);

  const fitted = pdf.fitSingleLine('A'.repeat(200), font, 45, 7.2, 5.5);
  assert.equal(fitted.overflow, true);
  assert.deepEqual(fitted.lines, ['Ver anexo']);
});

test('el PDF básico conserva las dos páginas Carta y dibuja todas las respuestas', async () => {
  const values = validValues({
    'q1.solicitante': ['propietario_heredero', 'coleccionista_inversionista', 'abogado_notario_albacea', 'entidad_museo_iglesia', 'aseguradora_broker', 'otro'],
    'q1.solicitante_otro': 'Gestor',
    'q1.actua_tercero': 'si',
    'q1.representado': 'Titular',
    'q2.ubicacion': ['domicilio_oficina', 'museo_galeria', 'otra_provincia', 'fuera_cuba', 'deposito_judicial', 'varias_ubicaciones'],
    'q2.provincia': 'La Habana',
    'q2.pais_ciudad': 'Madrid, España',
    'q3.tipos': ['pintura', 'documentos_libros', 'escultura', 'muebles_artes', 'dibujo_grabado', 'orfebreria_joyeria', 'arte_sacro', 'numismatica', 'fotografia', 'textil_tapices', 'arqueologico_etnografico', 'otro'],
    'q3.tipo_otro': 'Instrumento musical histórico',
    'q5.motivo': 'otro',
    'q5.motivo_otro': 'Donación futura',
    'q6.documentacion': ['factura_recibo', 'fotos_notas', 'certificado_dictamen', 'notarial_judicial', 'catalogo_bibliografia'],
    'q7.conoce_autor': 'si',
    'q7.autor_detalle': 'Firma ilegible, hacia 1920',
    'q8.plazo': ['urgente', 'fecha_inaplazable'],
    'q8.fecha': '2027-01-15',
    'q9.cifra_previa': 'si',
    'q9.monto_rango': '100–200 USD',
    'q10.observaciones': 'Entrega coordinada previamente.'
  });
  const result = await pdf.composePdf(assets(values));
  assert.ok(result.bytes instanceof Uint8Array);
  assert.equal(result.pageCount, 2);
  assert.equal(result.annexPageCount, 0);
  assert.equal(result.checkboxMarkCount, 41);
  assert.ok(result.textFieldCount >= 12);
  saveArtifact('formulario-basico.pdf', result.bytes);

  const generated = await PDFLib.PDFDocument.load(result.bytes);
  assert.equal(generated.getPageCount(), 2);
  generated.getPages().forEach((page) => {
    assert.equal(page.getWidth(), 612);
    assert.equal(page.getHeight(), 792);
  });
});

test('los desbordes y el país exterior generan anexos Carta sin descartar texto', async () => {
  const longProvenance = 'Procedencia familiar con traslados, compras y documentación histórica detallada. '.repeat(50).slice(0, 3900);
  const longNotes = 'Observación extensa sobre conservación, inspección y coordinación del encargo. '.repeat(50).slice(0, 3900);
  const result = await pdf.composePdf(assets(validValues({
    'q1.residencia': 'fuera_cuba',
    'q1.pais_exterior': 'España',
    'q1.actua_tercero': 'si',
    'q1.representado': 'Nombre del representado extraordinariamente extenso '.repeat(5).slice(0, 200),
    'q7.procedencia': longProvenance,
    'q10.observaciones': longNotes
  })));

  assert.ok(result.pageCount > 3);
  assert.ok(result.annexPageCount >= 2);
  assert.deepEqual(result.annexFieldIds, [
    'q1.pais_exterior', 'q1.representado', 'q7.procedencia', 'q10.observaciones'
  ]);
  saveArtifact('formulario-anexos.pdf', result.bytes);
  const generated = await PDFLib.PDFDocument.load(result.bytes);
  generated.getPages().forEach((page) => {
    assert.equal(page.getWidth(), 612);
    assert.equal(page.getHeight(), 792);
  });
});

test('la composición rechaza respuestas incompletas en lugar de exportar un formulario inválido', async () => {
  await assert.rejects(
    pdf.composePdf(assets(validValues({ 'q11.firma': '' }))),
    /campos pendientes o no válidos/
  );
});
