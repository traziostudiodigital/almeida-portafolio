(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FormularioValidation = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function allFields(schema) {
    return schema.questions.reduce((fields, question) => fields.concat(question.fields), []);
  }

  function evaluateCondition(condition, values) {
    if (!condition) return true;
    if (Array.isArray(condition.all)) {
      return condition.all.every((child) => evaluateCondition(child, values));
    }
    if (Array.isArray(condition.any)) {
      return condition.any.some((child) => evaluateCondition(child, values));
    }

    const value = values[condition.field];
    switch (condition.operator) {
      case 'equals':
        return value === condition.value;
      case 'includes':
        return Array.isArray(value) && value.includes(condition.value);
      case 'in':
        return Array.isArray(condition.value) && condition.value.includes(value);
      default:
        return false;
    }
  }

  function isVisible(field, values) {
    return evaluateCondition(field.visibleWhen, values);
  }

  function isRequired(field, values) {
    return field.required || Boolean(field.requiredWhen && evaluateCondition(field.requiredWhen, values));
  }

  function applyOptionSelection(field, currentValue, optionId, shouldSelect) {
    if (field.type === 'radio-group') {
      if (!shouldSelect && currentValue !== optionId) return currentValue;
      return shouldSelect ? optionId : '';
    }
    if (field.type !== 'checkbox-group') {
      throw new TypeError('La selección de opciones solo aplica a grupos.');
    }

    const current = Array.isArray(currentValue) ? currentValue : [];
    let next = current.filter((value) => value !== optionId);
    if (!shouldSelect) return next;

    const validation = field.validation || {};
    const exclusiveIds = validation.exclusiveOptionIds || [];
    if (exclusiveIds.includes(optionId)) return [optionId];

    next = next.filter((value) => !exclusiveIds.includes(value));
    (validation.mutuallyExclusivePairs || []).forEach((pair) => {
      if (pair.includes(optionId)) {
        const conflictingId = pair[0] === optionId ? pair[1] : pair[0];
        next = next.filter((value) => value !== conflictingId);
      }
    });
    next.push(optionId);

    return field.options
      .map((option) => option.id)
      .filter((id) => next.includes(id));
  }

  function message(schema, key, fallback) {
    return (schema.messages && schema.messages[key]) || fallback;
  }

  function isValidDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return false;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day;
  }

  function validateField(schema, field, values) {
    if (!isVisible(field, values)) return null;
    const value = values[field.id];
    const required = isRequired(field, values);
    const rules = field.validation || {};

    if (field.type === 'checkbox-group' || field.type === 'radio-group') {
      const selections = field.type === 'radio-group'
        ? (typeof value === 'string' && value ? [value] : [])
        : (Array.isArray(value) ? value : []);
      const minSelections = Number.isInteger(rules.minSelections) ? rules.minSelections : 0;
      const maxSelections = Number.isInteger(rules.maxSelections) ? rules.maxSelections : Infinity;

      if (selections.length < minSelections || (required && selections.length === 0)) {
        if (field.id === 'q11.condiciones') {
          return message(schema, 'allConditions', 'Debe aceptar todas las condiciones.');
        }
        if (field.type === 'radio-group' || maxSelections === 1) {
          return message(schema, 'exactlyOne', 'Seleccione exactamente una opción.');
        }
        return message(schema, 'minSelections', 'Seleccione al menos una opción.');
      }
      if (selections.length > maxSelections || (field.type === 'radio-group' && selections.length !== 1 && required)) {
        return field.type === 'radio-group'
          ? message(schema, 'exactlyOne', 'Seleccione exactamente una opción.')
          : `Seleccione como máximo ${maxSelections} opciones.`;
      }

      const exclusiveIds = rules.exclusiveOptionIds || [];
      if (selections.length > 1 && selections.some((id) => exclusiveIds.includes(id))) {
        return message(schema, 'exclusive', 'La opción seleccionada no puede combinarse con las demás.');
      }
      const hasConflict = (rules.mutuallyExclusivePairs || []).some((pair) => {
        return selections.includes(pair[0]) && selections.includes(pair[1]);
      });
      if (hasConflict) return message(schema, 'exclusive', 'Las opciones seleccionadas no pueden combinarse.');
      return null;
    }

    const text = typeof value === 'string' ? value : '';
    const normalized = rules.trim ? text.trim() : text;
    if (required && normalized.length === 0) {
      return message(schema, 'required', 'Complete este campo obligatorio.');
    }
    if (normalized.length === 0) return null;
    if (Number.isInteger(rules.minLength) && normalized.length < rules.minLength) {
      return `Escriba al menos ${rules.minLength} caracteres.`;
    }
    if (Number.isInteger(rules.maxLength) && text.length > rules.maxLength) {
      return message(schema, 'maxLength', 'El texto supera la longitud máxima permitida.');
    }
    if (rules.format === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      return message(schema, 'email', 'Introduzca un correo electrónico válido.');
    }
    if (rules.format === 'iso-date' && !isValidDate(normalized)) {
      return message(schema, 'date', 'Introduzca una fecha válida.');
    }
    return null;
  }

  function validateQuestions(schema, questions, values) {
    const errors = {};
    questions.forEach((question) => {
      question.fields.forEach((field) => {
        const error = validateField(schema, field, values);
        if (error) errors[field.id] = error;
      });
    });
    return errors;
  }

  function validateStep(schema, stepNumber, values) {
    const step = schema.steps.find((item) => item.number === stepNumber);
    if (!step || step.kind !== 'questions') return {};
    const questions = step.questionIds.map((questionId) => {
      return schema.questions.find((question) => question.id === questionId);
    });
    return validateQuestions(schema, questions, values);
  }

  function validateAll(schema, values) {
    return validateQuestions(schema, schema.questions, values);
  }

  function sanitizeHiddenValues(schema, values) {
    const fields = allFields(schema);
    const next = {};
    Object.keys(values).forEach((key) => {
      next[key] = Array.isArray(values[key]) ? values[key].slice() : values[key];
    });
    const cleared = new Set();
    let changed = true;

    while (changed) {
      changed = false;
      fields.forEach((field) => {
        if (isVisible(field, next) || field.clearWhenHidden !== true) return;
        const value = next[field.id];
        const hasValue = Array.isArray(value) ? value.length > 0 : value !== '' && value !== undefined && value !== null;
        if (!hasValue) return;
        next[field.id] = field.type === 'checkbox-group' ? [] : '';
        cleared.add(field.id);
        changed = true;
      });
    }

    return { values: next, clearedFieldIds: Array.from(cleared) };
  }

  function getActiveHelpRules(schema, values) {
    return (schema.helpRules || []).filter((rule) => evaluateCondition(rule.when, values));
  }

  return Object.freeze({
    allFields,
    evaluateCondition,
    isVisible,
    isRequired,
    isValidDate,
    applyOptionSelection,
    validateField,
    validateStep,
    validateAll,
    sanitizeHiddenValues,
    getActiveHelpRules
  });
}));
