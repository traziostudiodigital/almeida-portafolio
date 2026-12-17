(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./validation.js'));
  } else {
    root.FormularioSteps = factory(root.FormularioValidation);
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function (validation) {
  'use strict';

  function element(doc, tagName, className, text) {
    const node = doc.createElement(tagName);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function domId(fieldId) {
    return `ff-${fieldId.replace(/\./g, '-')}`;
  }

  function createWizard(options) {
    const schema = options.schema;
    const store = options.store;
    const doc = options.document;
    const win = options.window;
    const pdf = options.pdf;
    const sharing = options.sharing;
    if (!schema || !store || !doc || !win || !pdf || !sharing) {
      throw new TypeError('Faltan dependencias para iniciar el asistente.');
    }

    const generator = pdf.createBrowserGenerator({ schema, window: win });
    const delivery = sharing.createDelivery({
      window: win,
      document: doc,
      filenamePattern: schema.delivery.filenamePattern
    });
    const app = doc.getElementById('ff-app');
    const form = doc.getElementById('ff-form');
    const actions = doc.getElementById('ff-step-actions');
    const progress = doc.getElementById('ff-progress-bar');
    const progressStep = doc.getElementById('ff-progress-step');
    const progressCount = doc.getElementById('ff-progress-count');
    const status = doc.getElementById('ff-status');
    const fields = validation.allFields(schema);
    const attemptedSteps = new Set();
    let currentStep = 0;
    let helpSignature = '';
    let generatedFile = null;
    let generatedResult = null;
    let generationError = '';
    let deliveryMessage = '';
    let isGenerating = false;
    let generationVersion = 0;

    function clearGeneratedDocument() {
      generatedFile = null;
      generatedResult = null;
      delivery.clear();
    }

    function currentDefinition() {
      return schema.steps.find((step) => step.number === currentStep);
    }

    function currentQuestions() {
      const step = currentDefinition();
      if (!step || step.kind !== 'questions') return [];
      return step.questionIds.map((questionId) => {
        return schema.questions.find((question) => question.id === questionId);
      });
    }

    function requiredMarker() {
      const marker = element(doc, 'span', 'ff-required', ' *');
      marker.setAttribute('aria-hidden', 'true');
      marker.dataset.requiredMarker = '';
      return marker;
    }

    function errorNode(fieldId) {
      const error = element(doc, 'p', 'ff-error');
      error.id = `${domId(fieldId)}-error`;
      error.dataset.errorFor = fieldId;
      error.hidden = true;
      return error;
    }

    function createHeading(step) {
      const eyebrow = element(doc, 'p', 'ff-eyebrow',
        step.number === 0 ? schema.title : `Paso ${step.number} de 8 · Evaluación preliminar`);
      const title = element(doc, 'h1', 'ff-step__title', step.title);
      title.id = 'ff-step-title';
      title.tabIndex = -1;
      return [eyebrow, title];
    }

    function createIntro(step) {
      const section = element(doc, 'section', 'ff-step');
      section.dataset.step = String(step.number);
      section.setAttribute('aria-labelledby', 'ff-step-title');
      createHeading(step).forEach((node) => section.append(node));
      section.append(element(doc, 'p', 'ff-step__intro',
        'Responda un cuestionario guiado para preparar la evaluación preliminar de su encargo. Al finalizar podrá generar un documento PDF en tamaño Carta con las respuestas proporcionadas.'));

      const notice = element(doc, 'div', 'ff-notice');
      notice.setAttribute('role', 'note');
      notice.setAttribute('aria-labelledby', 'ff-privacy-title');
      const noticeTitle = element(doc, 'h2', 'ff-notice__title', 'Sus datos permanecen en esta sesión');
      noticeTitle.id = 'ff-privacy-title';
      const list = element(doc, 'ul', 'ff-privacy-list');
      [
        'Las respuestas se conservan únicamente en la memoria de esta página; no se envían ni se almacenan en un servidor.',
        'Si cierra o recarga la página, los datos se eliminarán y deberá comenzar de nuevo.'
      ].forEach((text) => list.append(element(doc, 'li', '', text)));
      const delivery = element(doc, 'li');
      delivery.append('Al terminar, descargue el documento y envíelo preferiblemente por correo a ');
      delivery.append(element(doc, 'strong', '', schema.delivery.email));
      delivery.append(' o por WhatsApp, si ya tiene el contacto de Almeida. La web no realiza envíos automáticos.');
      list.append(delivery);
      notice.append(noticeTitle, list);
      section.append(notice);
      return section;
    }

    function createGroup(field) {
      const fieldset = element(doc, 'fieldset', 'ff-field');
      fieldset.dataset.fieldContainer = field.id;
      const legend = element(doc, 'legend');
      legend.append(element(doc, 'span', '', field.label), requiredMarker());
      fieldset.append(legend);

      const options = element(doc, 'div', 'ff-options');
      const compact = field.type === 'radio-group' && field.options.length <= 3 &&
        field.options.every((option) => option.label.length <= 16);
      if (compact) options.classList.add('ff-options--compact');
      else if (field.options.length > 2 && field.id !== 'q11.condiciones') {
        options.classList.add('ff-options--two-columns');
      }

      const value = store.getValue(field.id);
      field.options.forEach((option) => {
        const label = element(doc, 'label', 'ff-option');
        label.htmlFor = `${domId(field.id)}-${option.id}`;
        const input = element(doc, 'input');
        input.type = field.type === 'radio-group' ? 'radio' : 'checkbox';
        input.id = label.htmlFor;
        input.name = field.id;
        input.value = option.id;
        input.dataset.fieldId = field.id;
        input.dataset.optionId = option.id;
        input.dataset.group = 'true';
        input.checked = field.type === 'radio-group' ? value === option.id : value.includes(option.id);
        input.setAttribute('aria-describedby', `${domId(field.id)}-error`);
        label.append(input, element(doc, 'span', '', option.label));
        options.append(label);
      });
      fieldset.append(options, errorNode(field.id));
      return fieldset;
    }

    function createInput(field) {
      const container = element(doc, 'div', 'ff-field');
      container.dataset.fieldContainer = field.id;
      const inputId = domId(field.id);
      const label = element(doc, 'label', 'ff-label');
      label.htmlFor = inputId;
      label.append(element(doc, 'span', '', field.label), requiredMarker());
      const input = element(doc, field.type === 'textarea' ? 'textarea' : 'input', 'ff-input');
      input.id = inputId;
      input.name = field.id;
      input.dataset.fieldId = field.id;
      input.setAttribute('aria-describedby', `${inputId}-error`);
      if (field.type !== 'textarea') input.type = field.type;
      if (field.type === 'email') {
        input.inputMode = 'email';
        input.spellcheck = false;
      }
      if (field.type === 'textarea') input.rows = field.id === 'q7.procedencia' ? 6 : 5;
      if (Number.isInteger(field.validation.maxLength)) input.maxLength = field.validation.maxLength;
      input.value = store.getValue(field.id);
      container.append(label, input, errorNode(field.id));
      return container;
    }

    function createQuestion(question) {
      const container = element(doc, 'section', 'ff-question');
      container.setAttribute('aria-labelledby', `ff-question-${question.id}`);
      const title = element(doc, 'h2', 'ff-question__title', `${question.number}. ${question.title}`);
      title.id = `ff-question-${question.id}`;
      container.append(title);
      if (question.hint) container.append(element(doc, 'p', 'ff-question__hint', question.hint));
      question.fields.forEach((field) => {
        container.append(field.type.endsWith('-group') ? createGroup(field) : createInput(field));
      });
      return container;
    }

    function createHelpRegion() {
      const region = element(doc, 'div', 'ff-dynamic-help');
      region.dataset.helpList = '';
      region.setAttribute('aria-live', 'polite');
      region.setAttribute('aria-atomic', 'true');
      return region;
    }

    function createQuestionsStep(step) {
      const section = element(doc, 'section', 'ff-step');
      section.dataset.step = String(step.number);
      section.setAttribute('aria-labelledby', 'ff-step-title');
      createHeading(step).forEach((node) => section.append(node));
      const intro = step.number === 7
        ? 'Lea y acepte cada condición. La identificación escrita sustituye a la firma manuscrita en esta versión digital.'
        : 'Complete los campos obligatorios. Sus respuestas se conservarán al retroceder dentro de esta misma sesión.';
      section.append(element(doc, 'p', 'ff-step__intro', intro));
      const summary = element(doc, 'div', 'ff-alert ff-alert--error ff-validation-summary');
      summary.dataset.validationSummary = '';
      summary.setAttribute('role', 'alert');
      summary.hidden = true;
      section.append(summary);
      currentQuestions().forEach((question) => section.append(createQuestion(question)));
      section.append(createHelpRegion());
      return section;
    }

    function formatDate(value) {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
    }

    function formatValue(field, value) {
      if (field.type === 'checkbox-group') {
        if (!Array.isArray(value) || value.length === 0) return 'Sin respuesta';
        return field.options.filter((option) => value.includes(option.id)).map((option) => option.label).join('; ');
      }
      if (field.type === 'radio-group') {
        const option = field.options.find((item) => item.id === value);
        return option ? option.label : 'Sin respuesta';
      }
      if (!value) return field.type === 'textarea' && !field.required ? 'Sin observaciones' : 'Sin respuesta';
      return field.type === 'date' ? formatDate(value) : value;
    }

    function questionSummary(question, values) {
      return question.fields
        .filter((field) => validation.isVisible(field, values))
        .map((field) => `${field.label}: ${formatValue(field, values[field.id])}`)
        .join('\n');
    }

    function createReview(step) {
      const section = element(doc, 'section', 'ff-step');
      section.dataset.step = String(step.number);
      section.setAttribute('aria-labelledby', 'ff-step-title');
      createHeading(step).forEach((node) => section.append(node));
      section.append(element(doc, 'p', 'ff-step__intro',
        'Compruebe sus respuestas antes de generar el documento. Puede volver a cualquier paso con los botones «Editar».'));

      const values = store.getState();
      const errors = validation.validateAll(schema, values);
      const errorCount = Object.keys(errors).length;
      if (errorCount > 0) {
        section.append(element(doc, 'div', 'ff-alert ff-alert--error',
          `Hay ${errorCount} ${errorCount === 1 ? 'campo pendiente' : 'campos pendientes'}. Use «Editar» para completarlos antes de continuar.`));
      }

      const summary = element(doc, 'dl', 'ff-summary');
      schema.questions.forEach((question) => {
        const row = element(doc, 'div', 'ff-summary__row');
        row.append(element(doc, 'dt', '', `${question.number}. ${question.title}`));
        row.append(element(doc, 'dd', 'ff-summary__value', questionSummary(question, values)));
        const controls = element(doc, 'dd', 'ff-summary__edit');
        const edit = element(doc, 'button', 'ff-button ff-button--secondary ff-button--small', 'Editar');
        edit.type = 'button';
        edit.disabled = isGenerating;
        edit.dataset.action = 'edit';
        edit.dataset.step = String(question.step);
        edit.setAttribute('aria-label', `Editar paso ${question.step}: ${question.title}`);
        controls.append(edit);
        row.append(controls);
        summary.append(row);
      });
      section.append(summary, createHelpRegion());

      const generationNote = element(doc, 'div', 'ff-notice ff-generation-note');
      generationNote.id = 'ff-generation-note';
      generationNote.setAttribute('role', 'note');
      const generationTitle = isGenerating
        ? 'Componiendo el documento en este dispositivo'
        : (generatedFile ? 'Documento generado localmente' : 'Cuestionario listo para generar el documento');
      generationNote.append(element(doc, 'h2', 'ff-notice__title', generationTitle));

      if (generatedFile && generatedResult) {
        const annexText = generatedResult.annexPageCount === 1
          ? '1 página de anexo'
          : `${generatedResult.annexPageCount} páginas de anexo`;
        const pagesText = `${generatedResult.pageCount} ${generatedResult.pageCount === 1 ? 'página' : 'páginas'} Carta`;
        generationNote.append(element(doc, 'p', 'ff-generation-note__text',
          `${generatedFile.name} · ${pagesText}${generatedResult.annexPageCount ? ` · ${annexText}` : ''}.`));
        const finalNotice = element(doc, 'div', 'ff-alert ff-final-notice');
        finalNotice.append(
          element(doc, 'h3', 'ff-final-notice__title', 'Documento no enviado'),
          element(doc, 'p', 'ff-final-notice__text', schema.delivery.finalNotice)
        );
        generationNote.append(finalNotice);

        const documentActions = element(doc, 'div', 'ff-document-actions');
        [
          { action: 'open-document', label: 'Ver / Abrir PDF', primary: false },
          { action: 'download-document', label: 'Descargar PDF', primary: true },
          { action: 'share-document', label: 'Compartir PDF', primary: false }
        ].forEach((definition) => {
          const control = button(definition.label, definition.primary);
          control.type = 'button';
          control.dataset.action = definition.action;
          documentActions.append(control);
        });
        generationNote.append(documentActions);
      } else {
        generationNote.append(element(doc, 'p', 'ff-generation-note__text',
          isGenerating
            ? 'No cierre ni recargue la página. La composición se realiza únicamente en la memoria de esta sesión.'
            : 'El PDF se compondrá en este dispositivo. Después podrá abrirlo, descargarlo o compartirlo; ninguna respuesta se enviará automáticamente.'));
      }

      if (generationError) {
        const error = element(doc, 'p', 'ff-alert ff-alert--error', generationError);
        error.setAttribute('role', 'alert');
        generationNote.append(error);
      }
      const deliveryStatus = element(doc, 'p', 'ff-delivery-status', deliveryMessage);
      deliveryStatus.dataset.deliveryMessage = '';
      deliveryStatus.hidden = !deliveryMessage;
      deliveryStatus.setAttribute('role', 'status');
      generationNote.append(deliveryStatus);
      section.append(generationNote);
      return section;
    }

    function button(text, primary) {
      const control = element(doc, 'button',
        `ff-button ${primary ? 'ff-button--primary' : 'ff-button--secondary'}`, text);
      return control;
    }

    function renderActions(step) {
      actions.replaceChildren();
      if (step.number > 0) {
        const previous = button('Anterior', false);
        previous.type = 'button';
        previous.disabled = isGenerating;
        previous.dataset.action = 'previous';
        actions.append(previous);
      }

      if (step.number < 8) {
        const labels = { 0: 'Comenzar', 7: 'Revisar respuestas' };
        const next = button(labels[step.number] || 'Continuar', true);
        next.type = 'submit';
        actions.append(next);
      } else {
        const generate = button(
          isGenerating ? 'Generando documento…' : (generatedFile ? 'Generar de nuevo' : 'Generar documento'),
          true
        );
        generate.type = 'button';
        generate.dataset.action = 'generate-document';
        const pending = Object.keys(validation.validateAll(schema, store.getState())).length > 0;
        generate.disabled = isGenerating || pending;
        generate.setAttribute('aria-describedby', 'ff-generation-note');
        actions.append(generate);
      }
    }

    function updateProgress(step) {
      progress.value = step.number;
      progress.textContent = `${step.number} de 8`;
      progressStep.textContent = step.title;
      progressCount.textContent = `Paso ${step.number} de 8`;
    }

    function setFieldError(fieldId, error) {
      const container = app.querySelector(`[data-field-container="${fieldId}"]`);
      const errorElement = app.querySelector(`[data-error-for="${fieldId}"]`);
      if (!container || !errorElement) return;
      errorElement.textContent = error || '';
      errorElement.hidden = !error;
      container.querySelectorAll('input, textarea').forEach((input) => {
        if (error) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      });
    }

    function renderErrors(errors, options) {
      const settings = Object.assign({ focus: false, announce: false }, options);
      currentQuestions().forEach((question) => {
        question.fields.forEach((field) => setFieldError(field.id, errors[field.id] || null));
      });
      const entries = Object.entries(errors);
      const summary = app.querySelector('[data-validation-summary]');
      if (summary) {
        summary.hidden = entries.length === 0;
        summary.textContent = entries.length > 0
          ? `Revise ${entries.length === 1 ? 'el campo señalado' : `los ${entries.length} campos señalados`} antes de continuar.`
          : '';
      }
      if (entries.length === 0) return true;

      if (settings.announce) {
        status.textContent = `No se puede continuar: ${entries.length} ${entries.length === 1 ? 'campo requiere' : 'campos requieren'} atención.`;
      }
      if (settings.focus) {
        const firstContainer = app.querySelector(`[data-field-container="${entries[0][0]}"]`);
        const firstInput = firstContainer && firstContainer.querySelector('input, textarea');
        if (firstInput) firstInput.focus();
      }
      return false;
    }

    function syncControls(values) {
      app.querySelectorAll('[data-field-id]').forEach((input) => {
        const fieldId = input.dataset.fieldId;
        const value = values[fieldId];
        if (input.dataset.group === 'true') {
          input.checked = Array.isArray(value) ? value.includes(input.value) : value === input.value;
        } else if (input.value !== value) {
          input.value = value || '';
        }
      });
    }

    function updateHelp(values) {
      const region = app.querySelector('[data-help-list]');
      if (!region) return;
      const rules = validation.getActiveHelpRules(schema, values);
      const signature = rules.map((rule) => rule.id).join('|');
      if (signature === helpSignature) return;
      helpSignature = signature;
      region.replaceChildren();
      rules.forEach((rule) => {
        const note = element(doc, 'p', 'ff-alert', rule.text);
        note.setAttribute('role', 'note');
        region.append(note);
      });
    }

    function updateDynamicUI() {
      const values = store.getState();
      syncControls(values);
      fields.forEach((field) => {
        const container = app.querySelector(`[data-field-container="${field.id}"]`);
        if (!container) return;
        const visible = validation.isVisible(field, values);
        const required = validation.isRequired(field, values);
        container.hidden = !visible;
        container.setAttribute('aria-required', String(required));
        const marker = container.querySelector('[data-required-marker]');
        if (marker) marker.hidden = !required;
        container.querySelectorAll('input, textarea').forEach((input) => {
          if (input.dataset.group !== 'true') input.required = visible && required;
        });
        if (!visible) setFieldError(field.id, null);
      });
      updateHelp(values);
      if (attemptedSteps.has(currentStep)) {
        renderErrors(validation.validateStep(schema, currentStep, values));
      }
    }

    function render() {
      const step = currentDefinition();
      helpSignature = null;
      app.replaceChildren();
      let section;
      if (step.kind === 'intro') section = createIntro(step);
      else if (step.kind === 'review') section = createReview(step);
      else section = createQuestionsStep(step);
      app.append(section);
      renderActions(step);
      updateProgress(step);
      updateDynamicUI();
    }

    function goToStep(stepNumber, shouldFocus) {
      if (!schema.steps.some((step) => step.number === stepNumber)) return;
      if (stepNumber !== 8) {
        generationVersion += 1;
        isGenerating = false;
        generationError = '';
        deliveryMessage = '';
        clearGeneratedDocument();
      }
      currentStep = stepNumber;
      render();
      win.scrollTo({ top: 0, behavior: 'auto' });
      if (shouldFocus) {
        const title = doc.getElementById('ff-step-title');
        if (title) title.focus({ preventScroll: true });
        status.textContent = `Paso ${stepNumber} de 8: ${currentDefinition().title}`;
      }
    }

    function nextStep() {
      const step = currentDefinition();
      if (step.kind === 'review') return;
      if (step.kind === 'questions') {
        attemptedSteps.add(currentStep);
        const errors = validation.validateStep(schema, currentStep, store.getState());
        if (!renderErrors(errors, { focus: true, announce: true })) return;
      }
      goToStep(currentStep + 1, true);
    }

    function commitValue(fieldId, value) {
      store.setValue(fieldId, value);
      const sanitized = validation.sanitizeHiddenValues(schema, store.getState());
      if (sanitized.clearedFieldIds.length > 0) store.clearFields(sanitized.clearedFieldIds);
    }

    function announceDelivery(message) {
      deliveryMessage = message;
      status.textContent = message;
      const region = app.querySelector('[data-delivery-message]');
      if (region) {
        region.textContent = message;
        region.hidden = !message;
      }
    }

    async function generateDocument() {
      if (isGenerating) return;
      const sanitized = validation.sanitizeHiddenValues(schema, store.getState());
      if (sanitized.clearedFieldIds.length > 0) store.clearFields(sanitized.clearedFieldIds);
      const errors = validation.validateAll(schema, store.getState());
      if (Object.keys(errors).length > 0) {
        generationError = 'Complete los campos pendientes antes de generar el documento.';
        render();
        return;
      }

      const values = store.getState();
      const version = ++generationVersion;
      isGenerating = true;
      generationError = '';
      deliveryMessage = '';
      clearGeneratedDocument();
      render();
      status.textContent = 'Componiendo el PDF localmente. No cierre ni recargue la página.';

      try {
        const result = await generator.generate(values);
        if (version !== generationVersion) return;
        generatedResult = {
          pageCount: result.pageCount,
          annexPageCount: result.annexPageCount
        };
        generatedFile = delivery.createFile(result.bytes);
        status.textContent = `Documento generado: ${result.pageCount} páginas Carta. Documento no enviado.`;
      } catch (error) {
        if (version !== generationVersion) return;
        generatedResult = null;
        generatedFile = null;
        generationError = 'No se pudo generar el PDF. Inténtelo de nuevo sin recargar la página; sus respuestas permanecen en esta sesión.';
        status.textContent = generationError;
        if (win.console && typeof win.console.error === 'function') {
          win.console.error('Error de composición local del PDF:', error);
        }
      } finally {
        if (version === generationVersion) {
          isGenerating = false;
          render();
        }
      }
    }

    async function shareDocument(control) {
      if (!generatedFile) return;
      control.disabled = true;
      try {
        const result = await delivery.share(generatedFile);
        const messages = {
          shared: 'Se abrió la acción de compartir. La web no confirma el envío ni la recepción del documento.',
          cancelled: 'Compartición cancelada. El documento sigue disponible para descargar o compartir.',
          'download-fallback': 'Este navegador no pudo compartir el archivo. Se inició la descarga para enviarlo manualmente.'
        };
        announceDelivery(messages[result.status] || schema.delivery.finalNotice);
      } catch (error) {
        announceDelivery('No se pudo compartir ni descargar el documento. Use «Ver / Abrir PDF» o inténtelo de nuevo.');
      } finally {
        control.disabled = false;
      }
    }

    function onSubmit(event) {
      event.preventDefault();
      nextStep();
    }

    function onClick(event) {
      const control = event.target.closest('button[data-action]');
      if (!control || !form.contains(control)) return;
      const action = control.dataset.action;
      if (action === 'previous') goToStep(Math.max(0, currentStep - 1), true);
      if (action === 'edit') goToStep(Number(control.dataset.step), true);
      if (action === 'generate-document') generateDocument();
      if (action === 'open-document' && generatedFile) {
        announceDelivery(delivery.open()
          ? 'Se solicitó abrir el PDF en una nueva pestaña. Documento no enviado.'
          : 'El navegador bloqueó la nueva pestaña. Permita ventanas emergentes o use «Descargar PDF».');
      }
      if (action === 'download-document' && generatedFile) {
        try {
          delivery.download(generatedFile.name);
          announceDelivery(`Descarga iniciada: ${generatedFile.name}. Documento no enviado.`);
        } catch (error) {
          announceDelivery('No se pudo iniciar la descarga. Use «Ver / Abrir PDF» o inténtelo de nuevo.');
        }
      }
      if (action === 'share-document') shareDocument(control);
    }

    function onInput(event) {
      const input = event.target;
      if (!input.dataset || !input.dataset.fieldId || input.dataset.group === 'true') return;
      commitValue(input.dataset.fieldId, input.value);
    }

    function onChange(event) {
      const input = event.target;
      if (!input.dataset || input.dataset.group !== 'true') return;
      const field = fields.find((item) => item.id === input.dataset.fieldId);
      const nextValue = validation.applyOptionSelection(
        field,
        store.getValue(field.id),
        input.dataset.optionId,
        input.checked
      );
      commitValue(field.id, nextValue);
    }

    const unsubscribe = store.subscribe((event) => {
      if (event.type === 'reset') {
        generationVersion += 1;
        isGenerating = false;
        generationError = '';
        deliveryMessage = '';
        clearGeneratedDocument();
        attemptedSteps.clear();
        currentStep = 0;
        render();
        return;
      }
      updateDynamicUI();
    });

    form.addEventListener('submit', onSubmit);
    form.addEventListener('click', onClick);
    form.addEventListener('input', onInput);
    form.addEventListener('change', onChange);
    render();

    return Object.freeze({
      goToStep(stepNumber) {
        goToStep(stepNumber, true);
      },
      getCurrentStep() {
        return currentStep;
      },
      destroy() {
        generationVersion += 1;
        delivery.dispose();
        unsubscribe();
        form.removeEventListener('submit', onSubmit);
        form.removeEventListener('click', onClick);
        form.removeEventListener('input', onInput);
        form.removeEventListener('change', onChange);
      }
    });
  }

  return Object.freeze({ createWizard });
}));
