(function () {
  'use strict';

  function showInitializationError(error) {
    const app = document.getElementById('ff-app');
    const actions = document.getElementById('ff-step-actions');
    if (!app) return;
    app.replaceChildren();
    const section = document.createElement('section');
    section.className = 'ff-step';
    section.setAttribute('role', 'alert');
    const title = document.createElement('h1');
    title.className = 'ff-step__title';
    title.textContent = 'No se pudo iniciar el formulario';
    const message = document.createElement('p');
    message.className = 'ff-step__intro';
    message.textContent = 'Recargue la página para intentarlo de nuevo. No se ha conservado ninguna respuesta.';
    section.append(title, message);
    app.append(section);
    if (actions) actions.replaceChildren();
    if (window.console && typeof window.console.error === 'function') {
      window.console.error('Error de inicialización del formulario:', error);
    }
  }

  try {
    if (!window.FormularioData || !window.FormularioState ||
        !window.FormularioValidation || !window.FormularioSteps ||
        !window.FormularioPdf || !window.FormularioShare ||
        !window.PDFLib || !window.fontkit) {
      throw new Error('No se cargaron todos los componentes locales.');
    }
    const store = window.FormularioState.createStore(window.FormularioData);
    window.FormularioSteps.createWizard({
      schema: window.FormularioData,
      store,
      document,
      window,
      pdf: window.FormularioPdf,
      sharing: window.FormularioShare
    });
  } catch (error) {
    showInitializationError(error);
  }
}());
