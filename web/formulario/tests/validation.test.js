'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const schema = require('../assets/js/formulario-data.js');
const validation = require('../assets/js/validation.js');
const { createStore, todayLocalISO } = require('../assets/js/state.js');

function getField(fieldId) {
  const field = validation.allFields(schema).find((item) => item.id === fieldId);
  assert.ok(field, `Debe existir ${fieldId}`);
  return field;
}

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

test('el estado se inicializa en memoria con todos los campos y la fecha local de hoy', () => {
  const store = createStore(schema);
  const values = store.getState();
  assert.equal(Object.keys(values).length, validation.allFields(schema).length);
  assert.deepEqual(values['q1.solicitante'], []);
  assert.equal(values['q1.nombre'], '');
  assert.equal(values['q11.fecha'], todayLocalISO());
  assert.match(values['q11.fecha'], /^\d{4}-\d{2}-\d{2}$/);
});

test('el estado emite cambios, permite cancelar la suscripción y protege sus copias', () => {
  const store = createStore(schema);
  const events = [];
  const unsubscribe = store.subscribe((event) => events.push(event));
  store.setValue('q1.solicitante', ['propietario_heredero']);
  assert.equal(events.length, 1);
  assert.equal(events[0].type, 'change');
  assert.equal(events[0].fieldId, 'q1.solicitante');
  assert.deepEqual(events[0].state['q1.solicitante'], ['propietario_heredero']);

  const selected = store.getValue('q1.solicitante');
  selected.push('otro');
  assert.deepEqual(store.getValue('q1.solicitante'), ['propietario_heredero']);
  const snapshot = store.getState();
  snapshot['q1.solicitante'].length = 0;
  assert.deepEqual(store.getValue('q1.solicitante'), ['propietario_heredero']);

  unsubscribe();
  store.setValue('q1.nombre', 'Nuevo nombre');
  assert.equal(events.length, 1);
});

test('el estado valida tipos, campos y opciones sin usar almacenamiento persistente', () => {
  const store = createStore(schema);
  assert.throws(() => store.setValue('campo.inexistente', 'x'), /Campo desconocido/);
  assert.throws(() => store.setValue('q1.solicitante', 'otro'), /requiere una lista/);
  assert.throws(() => store.setValue('q1.solicitante', ['inventada']), /Opción no válida/);
  assert.throws(() => store.setValue('q1.residencia', 'otro_planeta'), /Opción no válida/);
});

test('clearFields, clear y reset vacían el estado y reset restaura los valores iniciales', () => {
  const store = createStore(schema);
  store.setValues({ 'q1.nombre': 'Cliente', 'q3.tipos': ['pintura'] });
  store.clearFields(['q1.nombre', 'q3.tipos']);
  assert.equal(store.getValue('q1.nombre'), '');
  assert.deepEqual(store.getValue('q3.tipos'), []);

  store.setValue('q1.nombre', 'Cliente');
  store.clear();
  assert.equal(store.getValue('q1.nombre'), '');
  assert.equal(store.getValue('q11.fecha'), '');

  store.setValue('q1.nombre', 'Cliente');
  store.reset();
  assert.equal(store.getValue('q1.nombre'), '');
  assert.equal(store.getValue('q11.fecha'), todayLocalISO());
});

test('las condiciones equals, includes, in, all y any se evalúan correctamente', () => {
  const values = validValues({
    'q1.residencia': 'fuera_cuba',
    'q2.ubicacion': ['fuera_cuba'],
    'q4.volumen': 'mas_50',
    'q6.documentacion': ['ninguna']
  });
  assert.equal(validation.evaluateCondition({ field: 'q1.residencia', operator: 'equals', value: 'fuera_cuba' }, values), true);
  assert.equal(validation.evaluateCondition({ field: 'q2.ubicacion', operator: 'includes', value: 'fuera_cuba' }, values), true);
  assert.equal(validation.evaluateCondition({ field: 'q4.volumen', operator: 'in', value: ['de_21_a_50', 'mas_50'] }, values), true);
  assert.equal(validation.evaluateCondition({ all: [schema.helpRules[1].when.all[0], schema.helpRules[1].when.all[1]] }, values), true);
  assert.equal(validation.evaluateCondition(schema.helpRules[0].when, values), true);
  assert.equal(validation.evaluateCondition({ all: [schema.helpRules[1].when.all[0], { field: 'q4.volumen', operator: 'equals', value: 'una' }] }, values), false);
});

test('los campos condicionales cambian su visibilidad y obligatoriedad', () => {
  const other = getField('q1.solicitante_otro');
  assert.equal(validation.isVisible(other, validValues()), false);
  assert.equal(validation.isRequired(other, validValues()), false);
  const withOther = validValues({ 'q1.solicitante': ['otro'] });
  assert.equal(validation.isVisible(other, withOther), true);
  assert.equal(validation.isRequired(other, withOther), true);

  const represented = getField('q1.representado');
  assert.equal(validation.isVisible(represented, validValues({ 'q1.actua_tercero': 'si' })), true);
  assert.equal(validation.isVisible(represented, validValues({ 'q1.actua_tercero': 'no' })), false);
});

test('la limpieza elimina inmediatamente todos los valores que quedaron ocultos', () => {
  const dirty = validValues({
    'q1.solicitante_otro': 'Dato obsoleto',
    'q1.representado': 'Dato obsoleto',
    'q1.pais_exterior': 'Dato obsoleto',
    'q2.provincia': 'Dato obsoleto',
    'q2.pais_ciudad': 'Dato obsoleto',
    'q3.tipo_otro': 'Dato obsoleto',
    'q5.motivo_otro': 'Dato obsoleto',
    'q7.autor_detalle': 'Dato obsoleto',
    'q8.fecha': '2026-12-31',
    'q9.monto_rango': 'Dato obsoleto'
  });
  const result = validation.sanitizeHiddenValues(schema, dirty);
  const expected = [
    'q1.solicitante_otro', 'q1.representado', 'q1.pais_exterior',
    'q2.provincia', 'q2.pais_ciudad', 'q3.tipo_otro', 'q5.motivo_otro',
    'q7.autor_detalle', 'q8.fecha', 'q9.monto_rango'
  ];
  assert.deepEqual(result.clearedFieldIds.sort(), expected.sort());
  expected.forEach((fieldId) => assert.equal(result.values[fieldId], ''));
  assert.equal(dirty['q1.representado'], 'Dato obsoleto', 'La función no muta el objeto original');
});

test('NINGUNA documentación es excluyente en ambos sentidos', () => {
  const field = getField('q6.documentacion');
  assert.deepEqual(
    validation.applyOptionSelection(field, ['factura_recibo'], 'ninguna', true),
    ['ninguna']
  );
  assert.deepEqual(
    validation.applyOptionSelection(field, ['ninguna'], 'factura_recibo', true),
    ['factura_recibo']
  );
  assert.match(
    validation.validateField(schema, field, validValues({ 'q6.documentacion': ['ninguna', 'factura_recibo'] })),
    /no puede combinarse/
  );
});

test('proceso ordinario excluye urgencia y fecha, pero urgencia y fecha pueden coexistir', () => {
  const field = getField('q8.plazo');
  assert.deepEqual(
    validation.applyOptionSelection(field, ['urgente', 'fecha_inaplazable'], 'ordinario', true),
    ['ordinario']
  );
  assert.deepEqual(
    validation.applyOptionSelection(field, ['ordinario'], 'urgente', true),
    ['urgente']
  );
  assert.deepEqual(
    validation.applyOptionSelection(field, ['urgente'], 'fecha_inaplazable', true),
    ['urgente', 'fecha_inaplazable']
  );
  assert.match(
    validation.validateField(schema, field, validValues({ 'q8.plazo': ['ordinario', 'urgente'] })),
    /combinarse/
  );
});

test('cada paso exige sus obligatorios sin bloquear por campos de otros pasos', () => {
  const empty = {};
  const errors = validation.validateStep(schema, 1, empty);
  ['q1.solicitante', 'q1.nombre', 'q1.residencia', 'q1.email', 'q1.actua_tercero'].forEach((fieldId) => {
    assert.ok(errors[fieldId], `Falta error para ${fieldId}`);
  });
  assert.equal(errors['q2.ubicacion'], undefined);
  assert.equal(errors['q1.solicitante_otro'], undefined);
  assert.deepEqual(validation.validateStep(schema, 0, empty), {});
  assert.deepEqual(validation.validateStep(schema, 8, empty), {});
});

test('los radios exigen exactamente una opción y los grupos al menos una', () => {
  assert.match(
    validation.validateField(schema, getField('q4.volumen'), validValues({ 'q4.volumen': '' })),
    /exactamente una/
  );
  assert.match(
    validation.validateField(schema, getField('q3.tipos'), validValues({ 'q3.tipos': [] })),
    /al menos una/
  );
});

test('los detalles condicionales solo son obligatorios cuando su condición está activa', () => {
  const cases = [
    ['q1.solicitante_otro', { 'q1.solicitante': ['otro'] }],
    ['q1.pais_exterior', { 'q1.residencia': 'fuera_cuba' }],
    ['q1.representado', { 'q1.actua_tercero': 'si' }],
    ['q2.provincia', { 'q2.ubicacion': ['otra_provincia'] }],
    ['q2.pais_ciudad', { 'q2.ubicacion': ['fuera_cuba'] }],
    ['q3.tipo_otro', { 'q3.tipos': ['otro'] }],
    ['q5.motivo_otro', { 'q5.motivo': 'otro' }],
    ['q7.autor_detalle', { 'q7.conoce_autor': 'si' }],
    ['q8.fecha', { 'q8.plazo': ['fecha_inaplazable'] }],
    ['q9.monto_rango', { 'q9.cifra_previa': 'si' }]
  ];
  cases.forEach(([fieldId, overrides]) => {
    const error = validation.validateField(schema, getField(fieldId), validValues(overrides));
    assert.ok(error, `${fieldId} debe ser obligatorio cuando está visible`);
    assert.equal(validation.validateField(schema, getField(fieldId), validValues()), null);
  });
});

test('correos, longitudes y fechas se validan sintácticamente', () => {
  assert.match(
    validation.validateField(schema, getField('q1.email'), validValues({ 'q1.email': 'correo-invalido' })),
    /correo electrónico válido/
  );
  assert.equal(validation.validateField(schema, getField('q1.email'), validValues({ 'q1.email': '  cliente@example.com  ' })), null);
  assert.match(
    validation.validateField(schema, getField('q1.nombre'), validValues({ 'q1.nombre': 'A' })),
    /al menos 2 caracteres/
  );
  assert.match(
    validation.validateField(schema, getField('q1.nombre'), validValues({ 'q1.nombre': 'A'.repeat(201) })),
    /longitud máxima/
  );
  assert.equal(validation.isValidDate('2024-02-29'), true);
  assert.equal(validation.isValidDate('2023-02-29'), false);
  assert.equal(validation.isValidDate('2026-13-01'), false);
  assert.equal(validation.isValidDate('31/12/2026'), false);
});

test('las cuatro aceptaciones, la fecha y la identificación son indispensables', () => {
  const values = validValues({
    'q11.condiciones': ['evaluacion_previa', 'sin_porcentaje', 'inspeccion_fisica'],
    'q11.fecha': '',
    'q11.firma': ''
  });
  const errors = validation.validateStep(schema, 7, values);
  assert.match(errors['q11.condiciones'], /cuatro condiciones/);
  assert.ok(errors['q11.fecha']);
  assert.ok(errors['q11.firma']);
});

test('un cuestionario completo y coherente supera la validación global', () => {
  assert.deepEqual(validation.validateAll(schema, validValues()), {});
  assert.deepEqual(validation.validateStep(schema, 7, validValues()), {});
});

test('las ayudas dinámicas se activan solo con sus reglas y nunca incluyen filtros internos', () => {
  assert.deepEqual(validation.getActiveHelpRules(schema, validValues()), []);
  assert.deepEqual(
    validation.getActiveHelpRules(schema, validValues({ 'q1.residencia': 'fuera_cuba' })).map((rule) => rule.id),
    ['inspeccion_fuera_cuba']
  );
  assert.deepEqual(
    validation.getActiveHelpRules(schema, validValues({
      'q6.documentacion': ['ninguna'],
      'q4.volumen': 'de_21_a_50'
    })).map((rule) => rule.id),
    ['investigacion_sin_documentos']
  );
  assert.deepEqual(
    validation.getActiveHelpRules(schema, validValues({ 'q5.motivo': 'tasacion_hipotetica' })).map((rule) => rule.id),
    ['detalle_dano_hipotesis']
  );
  assert.deepEqual(
    validation.getActiveHelpRules(schema, validValues({
      'q6.documentacion': ['ninguna'],
      'q4.volumen': 'una'
    })),
    []
  );
});
