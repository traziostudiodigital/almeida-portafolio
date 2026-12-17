(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FormularioState = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function todayLocalISO() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }

  function emptyValue(field) {
    return field.type === 'checkbox-group' ? [] : '';
  }

  function initialValue(field) {
    if (field.defaultValue === 'today') return todayLocalISO();
    return emptyValue(field);
  }

  function copyValue(value) {
    return Array.isArray(value) ? value.slice() : value;
  }

  function sameValue(left, right) {
    if (Array.isArray(left) || Array.isArray(right)) {
      return Array.isArray(left) && Array.isArray(right) &&
        left.length === right.length && left.every((value, index) => value === right[index]);
    }
    return left === right;
  }

  function createStore(schema) {
    if (!schema || !Array.isArray(schema.questions)) {
      throw new TypeError('Se requiere un esquema válido para crear el estado.');
    }

    const fields = new Map();
    schema.questions.forEach((question) => {
      question.fields.forEach((field) => fields.set(field.id, field));
    });

    let values = Object.create(null);
    const listeners = new Set();

    function normalizeValue(fieldId, value) {
      const field = fields.get(fieldId);
      if (!field) throw new RangeError(`Campo desconocido: ${fieldId}`);

      if (field.type === 'checkbox-group') {
        if (!Array.isArray(value)) throw new TypeError(`${fieldId} requiere una lista de opciones.`);
        const allowed = new Set(field.options.map((option) => option.id));
        value.forEach((optionId) => {
          if (!allowed.has(optionId)) throw new RangeError(`Opción no válida para ${fieldId}: ${optionId}`);
        });
        return Array.from(new Set(value));
      }

      if (typeof value !== 'string') throw new TypeError(`${fieldId} requiere un valor de texto.`);
      if (field.type === 'radio-group' && value !== '') {
        const allowed = new Set(field.options.map((option) => option.id));
        if (!allowed.has(value)) throw new RangeError(`Opción no válida para ${fieldId}: ${value}`);
      }
      return value;
    }

    function publicValues() {
      const snapshot = {};
      fields.forEach((field, fieldId) => {
        snapshot[fieldId] = copyValue(values[fieldId]);
      });
      return snapshot;
    }

    function notify(event) {
      const detail = Object.assign({ state: publicValues() }, event);
      listeners.forEach((listener) => listener(detail));
    }

    function setValues(changes, eventType) {
      if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
        throw new TypeError('Los cambios deben ser un objeto de campos y valores.');
      }

      const fieldIds = Object.keys(changes);
      const normalized = {};
      fieldIds.forEach((fieldId) => {
        normalized[fieldId] = normalizeValue(fieldId, changes[fieldId]);
      });

      const changedIds = fieldIds.filter((fieldId) => !sameValue(values[fieldId], normalized[fieldId]));
      if (changedIds.length === 0) return false;

      changedIds.forEach((fieldId) => {
        values[fieldId] = copyValue(normalized[fieldId]);
      });
      notify({
        type: eventType || 'change',
        fieldId: changedIds.length === 1 ? changedIds[0] : null,
        fieldIds: changedIds
      });
      return true;
    }

    function reset() {
      values = Object.create(null);
      fields.forEach((field, fieldId) => {
        values[fieldId] = initialValue(field);
      });
      notify({ type: 'reset', fieldId: null, fieldIds: Array.from(fields.keys()) });
    }

    fields.forEach((field, fieldId) => {
      values[fieldId] = initialValue(field);
    });

    return Object.freeze({
      getValue(fieldId) {
        if (!fields.has(fieldId)) throw new RangeError(`Campo desconocido: ${fieldId}`);
        return copyValue(values[fieldId]);
      },
      getState: publicValues,
      setValue(fieldId, value) {
        const changes = {};
        changes[fieldId] = value;
        return setValues(changes, 'change');
      },
      setValues(changes) {
        return setValues(changes, 'change');
      },
      clearFields(fieldIds) {
        if (!Array.isArray(fieldIds)) throw new TypeError('fieldIds debe ser una lista.');
        const changes = {};
        fieldIds.forEach((fieldId) => {
          const field = fields.get(fieldId);
          if (!field) throw new RangeError(`Campo desconocido: ${fieldId}`);
          changes[fieldId] = emptyValue(field);
        });
        return setValues(changes, 'clear-fields');
      },
      clear() {
        const changes = {};
        fields.forEach((field, fieldId) => {
          changes[fieldId] = emptyValue(field);
        });
        return setValues(changes, 'clear');
      },
      reset,
      subscribe(listener) {
        if (typeof listener !== 'function') throw new TypeError('El listener debe ser una función.');
        listeners.add(listener);
        return function unsubscribe() {
          listeners.delete(listener);
        };
      }
    });
  }

  return Object.freeze({ createStore, todayLocalISO });
}));
