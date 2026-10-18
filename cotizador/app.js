/* ====================================================================================
 * Cotizador Pericial v3.0 — Luis Manuel Almeida Luis
 * Arquitectura modular: Config Loader, State Manager, Calculation Engine,
 *                       Document Engine, Export Engine, Controller
 * Principio Ético: Honorarios basados en tiempo/análisis. Cero porcentaje del valor tasado.
 * ==================================================================================== */

// ======================== MÓDULO 1: CONFIG LOADER & SYNCHRONIZER ========================
const CONFIG_PATH = 'tarifas_config.json';
const CURRENCY_SYMBOLS = { EUR: '€', USD: '$' };
const FORMATTER = {
  EUR: new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })
};

const DEFAULT_CONFIG = {
  perfil: { nombre: 'Luis Manuel Almeida Luis', email: 'luisluisalmeida58@gmail.com' },
  configuracion_economica: { monedas_permitidas: ['EUR', 'USD'], moneda_defecto: 'EUR', provision_fondos_porcentaje: 50, validez_oferta_dias: 30 },
  tarifas_base: {
    tarifa_base_por_hora: 125,
    consulta_puntual_usd: 50,
    tarifa_pieza_individual: 250,
    expediente_base_eur: 1300,
    tarifa_jornada: 500,
    tarifa_ficha_catalogo: 50,
    minimo_horas_investigacion: 3,
    comision_intermediacion_privada: 10
  },
  factores_ponderacion: {
    formalidad: [
      { id: 'verbal', etiqueta: 'Dictamen/Informe Verbal', factor: 0.6, descripcion: 'Sin documento vinculante ni firma oficial' },
      { id: 'certificado_simple', etiqueta: 'Certificado de Tasación Simple', factor: 1.0, descripcion: 'Documento breve para seguros o inventario básico' },
      { id: 'dictamen_completo', etiqueta: 'Dictamen Pericial Oficial Completo', factor: 1.5, descripcion: 'Dossier técnico con análisis profundo y bibliografía' },
      { id: 'judicial', etiqueta: 'Dictamen Judicial / Testifical', factor: 2.0, descripcion: 'Informe ratificable ante tribunales con responsabilidad legal' }
    ],
    complejidad: [
      { id: 'contemporaneo', etiqueta: 'Arte Contemporáneo / Firma Registrada', factor: 1.0 },
      { id: 'vanguardia_cubana', etiqueta: 'Vanguardia Cubana / Arte Moderno', factor: 1.3 },
      { id: 'manuscritos', etiqueta: 'Manuscritos y Fondos Documentables', factor: 1.4 },
      { id: 'arqueologico', etiqueta: 'Bienes Arqueológicos y Subacuáticos', factor: 1.5 },
      { id: 'anonimo_antiguo', etiqueta: 'Atribución Incierta / Anónimo Antiguo', factor: 1.6 },
      { id: 'filmico', etiqueta: 'Patrimonio Fílmico / Cinematográfico (ICAIC)', factor: 1.35 },
      { id: 'monumental', etiqueta: 'Escultura Monumental (CODEMA)', factor: 1.4 }
    ],
    urgencia: [
      { id: 'estandar', etiqueta: 'Estándar (10-15 días)', factor: 1.0 },
      { id: 'prioritario', etiqueta: 'Prioritario (5-7 días)', factor: 1.2 },
      { id: 'urgente', etiqueta: 'Urgente (48-72 horas)', factor: 1.5 },
      { id: 'expres', etiqueta: 'Exprés (24 horas)', factor: 2.0 }
    ],
    volumen: [
      { limite_min: 1, limite_max: 3, factor_ajuste: 1.0 },
      { limite_min: 4, limite_max: 10, factor_ajuste: 0.9 },
      { limite_min: 11, limite_max: 30, factor_ajuste: 0.8 },
      { limite_min: 31, limite_max: 999, factor_ajuste: 0.7 }
    ]
  },
  gastos_reembolsables: {
    visita_local_fija: 50,
    dieta_diaria_nacional: 40,
    dieta_diaria_internacional: 80,
    precio_km_transporte: 0.50,
    hora_desplazamiento: 25
  },
  nichos_servicio: [
    { id: 'coleccionistas', nombre: 'Coleccionistas Privados y Particulares', modalidad_sugerida: 'M2' },
    { id: 'docencia', nombre: 'Docencia Universitaria, Cursos y Conferencias', modalidad_sugerida: 'M1' },
    { id: 'herederos', nombre: 'Herederos y Sucesiones Patrimoniales', modalidad_sugerida: 'M3' },
    { id: 'abogados_judicial', nombre: 'Abogados, Notarios y Albaceas (Ámbito Judicial)', modalidad_sugerida: 'M3' },
    { id: 'aseguradoras', nombre: 'Aseguradoras y Family Offices', modalidad_sugerida: 'M3' },
    { id: 'arqueologia_subacuatica', nombre: 'Arqueología Subacuática y Pecios Históricos', modalidad_sugerida: 'M2' }
  ],
  plantilla_notas_predeterminadas: [
    'Los honorarios no incluyen el coste de análisis científicos externos ni tasas de bases de datos internacionales.',
    'El dictamen se entregará en formato digital (PDF) y una copia impresa bajo firma.',
    'La validez de la tasación está sujeta al estado de conservación observado en la fecha de inspección.',
    'Independencia Pericial: El perito declara no tener interés económico en el valor final del bien.'
  ]
};

let config = null;

async function cargarConfiguracion() {
  try {
    const response = await fetch(CONFIG_PATH);
    if (!response.ok) throw new Error('No se pudo cargar tarifas_config.json');
    config = await response.json();
  } catch (error) {
    console.warn('Usando configuración por defecto (modo offline/local):', error.message);
    config = DEFAULT_CONFIG;
  }
  StateManager.set('moneda', config.configuracion_economica.moneda_defecto);
  renderizarSelects();
  // Inicializar el estado con los valores por defecto del formulario
  leerDatosFormulario();
  UIController.actualizarTodo();
}

// ======================== MÓDULO 2: STATE MANAGER ========================
const StateManager = {
  _state: {
    expediente: { codigo: '', fechaEmision: '', validezDias: 30 },
    cliente: { nombre: '', documento: '', direccion: '', contacto: '' },
    nicho: '',
    modalidad: 'M1',
    moneda: 'EUR',
    parametrosBase: {
      horasEstimadas: 3,
      tarifaHora: 125,
      numeroPiezas: 1,
      tarifaPieza: 50,
      tarifaExpediente: 1300,
      jornadasCampo: 1,
      tarifaJornada: 500,
      fichasCatalogo: 0,
      tarifaFicha: 50
    },
    formalidad: 'certificado_simple',
    complejidad: 'contemporaneo',
    urgencia: 'estandar',
    volumen: 1,
    inspeccion: {
      tipo: 'documental',
      diasEstancia: 0,
      horasTraslado: 0,
      pasajes: 0,
      dietasExtras: 0,
      basesDatos: 0,
      laboratorio: 0
    },
    provisionPorc: 50,
    notasParticulares: [],
    estadoGastosReembolsables: false
  },

  get(ruta) {
    return ruta.split('.').reduce((obj, key) => obj?.[key], this._state);
  },

  set(ruta, valor) {
    const keys = ruta.split('.');
    const lastKey = keys.pop();
    const obj = keys.reduce((acc, key) => acc?.[key], this._state);
    if (obj) obj[lastKey] = valor;
    UIController.actualizarTodo();
  },

  update(parcial) {
    Object.assign(this._state, parcial);
    UIController.actualizarTodo();
  },

  reset() {
    Object.assign(this._state, DEFAULT_CONFIG);
    this._state.expediente = { codigo: '', fechaEmision: '', validezDias: 30 };
    this._state.cliente = { nombre: '', documento: '', direccion: '', contacto: '' };
    this._state.nicho = '';
    this._state.modalidad = 'M1';
    this._state.moneda = config?.configuracion_economica?.moneda_defecto || 'EUR';
    this._state.parametrosBase = { horasEstimadas: 3, tarifaHora: 125, numeroPiezas: 1, tarifaPieza: 50, tarifaExpediente: 1300, jornadasCampo: 1, tarifaJornada: 500, fichasCatalogo: 0, tarifaFicha: 50 };
    this._state.formalidad = 'certificado_simple';
    this._state.complejidad = 'contemporaneo';
    this._state.urgencia = 'estandar';
    this._state.volumen = 1;
    this._state.inspeccion = { tipo: 'documental', diasEstancia: 0, horasTraslado: 0, pasajes: 0, dietasExtras: 0, basesDatos: 0, laboratorio: 0 };
    this._state.provisionPorc = 50;
    this._state.notasParticulares = [];
    this._state.estadoGastosReembolsables = false;
  },

  generarCodigoExpediente() {
    const año = new Date().getFullYear();
    const num = Math.floor(1000 + Math.random() * 9000);
    return `ALM-${año}-${num}`;
  },

  generarFechaEmision(locale = 'es-ES') {
    const hoy = new Date();
    const opciones = { day: 'numeric', month: 'long', year: 'numeric' };
    return hoy.toLocaleDateString(locale, opciones);
  }
};

// ======================== MÓDULO 3: CALCULATION ENGINE ========================
const CalculationEngine = {
  calcularBaseHonorarios() {
    const { modalidad, parametrosBase } = StateManager._state;
    const t = config.tarifas_base;
    let base = 0;

    switch (modalidad) {
      case 'M1': {
        const horas = Math.max(parametrosBase.horasEstimadas || 0, t.minimo_horas_investigacion);
        base = horas * (parametrosBase.tarifaHora || t.tarifa_base_por_hora);
        break;
      }
      case 'M2':
        base = (parametrosBase.numeroPiezas || 1) * (parametrosBase.tarifaPieza || 0);
        break;
      case 'M3':
        base = parametrosBase.tarifaExpediente || t.expediente_base_eur;
        break;
      case 'M4':
        const jornadas = (parametrosBase.jornadasCampo || 1) * (parametrosBase.tarifaJornada || t.tarifa_jornada);
        const fichas = (parametrosBase.fichasCatalogo || 0) * (parametrosBase.tarifaFicha || t.tarifa_ficha_catalogo);
        base = jornadas + fichas;
        break;
      default:
        base = 0;
    }
    return base;
  },

  _factores() {
    const { formalidad, complejidad, urgencia } = StateManager._state;
    const { volumen } = StateManager._state;
    const find = (arr, id) => arr.find(x => x.id === id)?.factor ?? 1.0;
    const volumenFactor = config.factores_ponderacion.volumen.find(f => volumen >= f.limite_min && volumen <= f.limite_max)?.factor_ajuste ?? 1.0;
    return {
      F_formalidad: find(config.factores_ponderacion.formalidad, formalidad),
      F_complejidad: find(config.factores_ponderacion.complejidad, complejidad),
      F_urgencia: find(config.factores_ponderacion.urgencia, urgencia),
      F_volumen: volumenFactor
    };
  },

  calcularGastosReembolsables() {
    const { inspeccion, gastosExtras } = { ...StateManager._state, gastosExtras: 0 };
    const { tipo, diasEstancia, horasTraslado, pasajes, basesDatos, laboratorio, dietasExtras } = inspeccion;
    const g = config.gastos_reembolsables;
    let total = 0;

    if (tipo === 'internacional') {
      total += (diasEstancia || 0) * g.dieta_diaria_internacional;
      total += (horasTraslado || 0) * g.hora_desplazamiento;
      total += pasajes || 0;
      total += dietasExtras || 0;
    } else if (tipo === 'nacional') {
      total += (diasEstancia || 0) * g.dieta_diaria_nacional;
      total += (horasTraslado || 0) * g.hora_desplazamiento;
      total += pasajes || 0;
      total += dietasExtras || 0;
    } else if (tipo === 'local_habana') {
      total += g.visita_local_fija;
    } else {
      total = 0; // documental a distancia
    }
    total += basesDatos || 0;
    total += laboratorio || 0;
    total += StateManager._state.gastosExtras || 0;
    return total;
  },

  calcularPresupuesto() {
    const honorariosBase = this.calcularBaseHonorarios();
    const F = this._factores();
    const honorarios = honorariosBase * F.F_formalidad * F.F_complejidad * F.F_urgencia * F.F_volumen;
    const gastos = this.calcularGastosReembolsables();
    const total = honorarios + gastos;
    const provisionPorc = StateManager._state.provisionPorc;
    const provision = total * provisionPorc / 100;
    const saldo = total - provision;

    return {
      honorariosBase,
      honorarios: parseFloat(honorarios.toFixed(2)),
      gastos: parseFloat(gastos.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      provision: parseFloat(provision.toFixed(2)),
      saldo: parseFloat(saldo.toFixed(2)),
      ...F
    };
  }
};

// ======================== MÓDULO 4: DOCUMENT ENGINE ========================
const DocumentEngine = {
  formatearMoneda(valor) {
    const moneda = StateManager._state.moneda;
    return FORMATTER[moneda]?.format(valor) ?? `${valor.toFixed(2)} ${CURRENCY_SYMBOLS[moneda]}`;
  },

  generarDocumento() {
    const calc = CalculationEngine.calcularPresupuesto();
    const simbolo = CURRENCY_SYMBOLS[StateManager._state.moneda];

    document.getElementById('expediente-id').textContent = StateManager._state.expediente.codigo;
    document.getElementById('meta-fecha-emision').textContent = StateManager._state.expediente.fechaEmision;
    document.getElementById('meta-moneda').textContent = `${StateManager._state.moneda} (${simbolo})`;
    document.getElementById('meta-validez').textContent = `${config.configuracion_economica.validez_oferta_dias} días`;

    document.getElementById('cliente-nombre').textContent = StateManager._state.cliente.nombre || '[Nombre del Cliente]';
    document.getElementById('cliente-doc').textContent = StateManager._state.cliente.documento || '[Documento]';
    document.getElementById('cliente-direccion').textContent = StateManager._state.cliente.direccion || '[Dirección]';
    document.getElementById('cliente-contacto').textContent = `Correo: ${StateManager._state.cliente.contacto || config.perfil.email}`;

    document.getElementById('nicho-seleccionado').textContent = this._getTextoNicho();
    document.getElementById('modalidad-seleccionada').textContent = this._getTextoModalidad();

    document.getElementById('tabla-honorarios-base').textContent = this.formatearMoneda(calc.honorariosBase);
    document.getElementById('tabla-factor-formalidad').textContent = `${calc.F_formalidad.toFixed(2)}x`;
    document.getElementById('tabla-factor-complejidad').textContent = `${calc.F_complejidad.toFixed(2)}x`;
    document.getElementById('tabla-factor-urgencia').textContent = `${calc.F_urgencia.toFixed(2)}x`;
    document.getElementById('tabla-factor-volumen').textContent = `${calc.F_volumen.toFixed(2)}x`;
    document.getElementById('tabla-honorarios-ajustados').textContent = this.formatearMoneda(calc.honorarios);
    document.getElementById('tabla-gastos-reembolsables').textContent = this.formatearMoneda(calc.gastos);
    document.getElementById('cuadro-total-general').textContent = this.formatearMoneda(calc.total);
    document.getElementById('monto-provision-inicial').textContent = this.formatearMoneda(calc.provision);
    document.getElementById('monto-provision-final').textContent = this.formatearMoneda(calc.saldo);

    const listaNotas = document.getElementById('lista-notas-particulares');
    if (listaNotas) {
      listaNotas.innerHTML = (StateManager._state.notasParticulares.length > 0
        ? StateManager._state.notasParticulares
        : config.plantilla_notas_predeterminadas
      ).map(n => `<li>${escapeHtml(n)}</li>`).join('');
    }
  },

  _getTextoNicho() {
    const nicho = config.nichos_servicio.find(n => n.id === StateManager._state.nicho);
    return nicho?.nombre || 'Seleccionar...';
  },

  _getTextoModalidad() {
    const mapa = { M1: 'M1: Por Hora de Investigación', M2: 'M2: Por Pieza', M3: 'M3: Por Expediente', M4: 'M4: Por Proyecto' };
    return mapa[StateManager._state.modalidad] || 'Seleccionar...';
  }
};

// ======================== MÓDULO 5: EXPORT ENGINE ========================
const ExportEngine = {
  generarCSV() {
    leerDatosFormulario();
    const calc = CalculationEngine.calcularPresupuesto();
    const rows = [
      ['Código Expediente', StateManager._state.expediente.codigo],
      ['Fecha Emisión', StateManager._state.expediente.fechaEmision],
      ['Cliente', StateManager._state.cliente.nombre],
      ['Documento', StateManager._state.cliente.documento],
      ['Nicho Servicio', document.getElementById('nicho-servicio').value || 'N/A'],
      ['Modalidad', StateManager._state.modalidad],
      ['Moneda', StateManager._state.moneda],
      ['Honorarios Base', calc.honorariosBase.toFixed(2)],
      ['Honorarios Ajustados', calc.honorarios.toFixed(2)],
      ['Gastos Reembolsables', calc.gastos.toFixed(2)],
      ['Total', calc.total.toFixed(2)],
      [`Provisión (${StateManager._state.provisionPorc}%)`, calc.provision.toFixed(2)],
      ['Saldo Final', calc.saldo.toFixed(2)],
      ['Factor Formalidad', calc.F_formalidad],
      ['Factor Complejidad', calc.F_complejidad],
      ['Factor Urgencia', calc.F_urgencia],
      ['Factor Volumen', calc.F_volumen]
    ];

    let csv = '\uFEFF Campo;Valor\n';
    rows.forEach(r => csv += `${r[0]};${r[1]}\n`);
    return csv;
  },

  exportarCSV() {
    const csv = this.generarCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `presupuesto_${StateManager._state.expediente.codigo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  exportarExcel() {
    leerDatosFormulario();
    const calc = CalculationEngine.calcularPresupuesto();
    const simbolo = CURRENCY_SYMBOLS[StateManager._state.moneda];
    const html = `
      <html xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
      <head>
        <meta charset="UTF-8">
        <style>
          table { border-collapse: collapse; font-family: Arial, sans-serif; }
          td { border: 1px solid #000; padding: 8px; }
          b { font-weight: bold; }
        </style>
      </head>
      <body>
        <table>
          <tr><td><b>CÓDIGO PRESUPUESTO</b></td><td>${StateManager._state.expediente.codigo}</td></tr>
          <tr><td><b>FECHA</b></td><td>${StateManager._state.expediente.fechaEmision}</td></tr>
          <tr><td><b>CLIENTE</b></td><td>${StateManager._state.cliente.nombre || '[Sin nombre]'}</td></tr>
          <tr><td><b>NICHOS</b></td><td>${document.getElementById('nicho-servicio')?.selectedOptions[0]?.textContent || 'N/A'}</td></tr>
          <tr><td><b>MODALIDAD</b></td><td>${StateManager._state.modalidad}</td></tr>
          <tr><td><b>MONEDA</b></td><td>${StateManager._state.moneda}</td></tr>
          <tr><td><b>TOTAL HONORARIOS</b></td><td>${calc.honorarios.toFixed(2)} ${simbolo}</td></tr>
          <tr><td><b>TOTAL GASTOS</b></td><td>${calc.gastos.toFixed(2)} ${simbolo}</td></tr>
          <tr><td><b>TOTAL GENERAL</b></td><td>${calc.total.toFixed(2)} ${simbolo}</td></tr>
          <tr><td><b>PROVISIÓN INICIAL</b></td><td>${calc.provision.toFixed(2)} ${simbolo}</td></tr>
          <tr><td><b>SALDO FINAL</b></td><td>${calc.saldo.toFixed(2)} ${simbolo}</td></tr>
        </table>
      </body>
      </html>
    `;
    const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `presupuesto_${StateManager._state.expediente.codigo}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  }
};

// ======================== MÓDULO 6: CONTROLLER & UI BINDING ========================
const UIController = {
  actualizarTodo() {
    this.actualizarResumen();
    this.actualizarVisibilidadModulos();
    this.actualizarVisibilidadInspeccion();
    this.actualizarSelectNicho();
  },

  actualizarResumen() {
    leerDatosFormulario();
    const calc = CalculationEngine.calcularPresupuesto();
    const simbolo = CURRENCY_SYMBOLS[StateManager._state.moneda];

    const totalDisplay = document.getElementById('total-display');
    if (totalDisplay) totalDisplay.textContent = `${calc.total.toFixed(2)} ${simbolo}`;

    const totalGenEl = document.getElementById('cuadro-total-general');
    if (totalGenEl) totalGenEl.textContent = `${calc.total.toFixed(2)} ${simbolo}`;

    const provIniEl = document.getElementById('monto-provision-inicial');
    if (provIniEl) provIniEl.textContent = `${calc.provision.toFixed(2)} ${simbolo}`;

    const saldoEl = document.getElementById('monto-provision-final');
    if (saldoEl) saldoEl.textContent = `${calc.saldo.toFixed(2)} ${simbolo}`;

    document.getElementById('meta-moneda').textContent = `${StateManager._state.moneda} (${simbolo})`;
  },

  actualizarVisibilidadModulos() {
    const seccionHoras = document.getElementById('seccion-horas');
    const seccionPiezas = document.getElementById('seccion-piezas');
    const seccionExpediente = document.getElementById('seccion-expediente');
    const seccionProyecto = document.getElementById('seccion-proyecto');
    if (seccionHoras) seccionHoras.style.display = StateManager._state.modalidad === 'M1' ? 'flex' : 'none';
    if (seccionPiezas) seccionPiezas.style.display = StateManager._state.modalidad === 'M2' ? 'block' : 'none';
    if (seccionExpediente) seccionExpediente.style.display = StateManager._state.modalidad === 'M3' ? 'block' : 'none';
    if (seccionProyecto) seccionProyecto.style.display = StateManager._state.modalidad === 'M4' ? 'grid' : 'none';
  },

  actualizarVisibilidadInspeccion() {
    const tipo = document.querySelector('input[name="tipo-inspeccion"]:checked')?.value || 'documental';
    const showNacionalIntl = tipo === 'nacional' || tipo === 'internacional';
    document.getElementById('inspeccion-dias-estancia')?.style.display = showNacionalIntl ? 'block' : 'none';
    document.getElementById('inspeccion-horas-traslado')?.style.display = showNacionalIntl ? 'block' : 'none';
    document.getElementById('inspeccion-pasajes')?.style.display = showNacionalIntl ? 'block' : 'none';
    document.getElementById('inspeccion-dietas')?.style.display = showNacionalIntl ? 'block' : 'none';
    // Local Habana shows no extra fields (just the fixed fee)
  },

  actualizarSelectNicho() {
    const nichoSelect = document.getElementById('nicho-servicio');
    if (nichoSelect && !nichoSelect.querySelector('option[value=""]')) {
      nichoSelect.innerHTML = '<option value="">Seleccionar nicho...</option>';
    }
  },

  reiniciarFormulario() {
    StateManager.reset();
    inicializarFormularioDesdeInput();
    UIController.actualizarTodo();
  }
};

function leerDatosFormulario() {
  const clienteNombre = document.getElementById('cliente-nombre-input')?.value || '';
  const clienteDoc = document.getElementById('cliente-doc-input')?.value || '';
  const clienteDir = document.getElementById('cliente-direccion-input')?.value || '';
  const clienteContacto = document.getElementById('cliente-contacto-input')?.value || '';

  Object.assign(StateManager._state, {
    cliente: { nombre: clienteNombre, documento: clienteDoc, direccion: clienteDir, contacto: clienteContacto },
    moneda: document.getElementById('moneda-select')?.value || 'EUR',
    modalidad: document.getElementById('modalidad')?.value || 'M1',
    nicho: document.getElementById('nicho-servicio')?.value || '',
    parametrosBase: {
      horasEstimadas: parseFloat(document.getElementById('horasEstimadas')?.value) || 0,
      tarifaHora: parseFloat(document.getElementById('tarifaHoraEdt')?.value) || config?.tarifas_base?.tarifa_base_por_hora || 125,
      numeroPiezas: parseInt(document.getElementById('numero-obras')?.value) || 1,
      tarifaPieza: parseFloat(document.getElementById('tarifaPiezaEdt')?.value) || 50,
      tarifaExpediente: parseFloat(document.getElementById('tarifaExpedienteEdt')?.value) || config?.tarifas_base?.expediente_base_eur || 1300,
      jornadasCampo: parseInt(document.getElementById('jornadasCampoEdt')?.value) || 1,
      tarifaJornada: parseFloat(document.getElementById('tarifaJornadaEdt')?.value) || config?.tarifas_base?.tarifa_jornada || 500,
      fichasCatalogo: parseInt(document.getElementById('fichasCatalogoEdt')?.value) || 0,
      tarifaFicha: parseFloat(document.getElementById('tarifaFichaEdt')?.value) || config?.tarifas_base?.tarifa_ficha_catalogo || 50
    },
    formalidad: document.getElementById('formalidad')?.value || 'certificado_simple',
    complejidad: document.getElementById('complejidad')?.value || 'contemporaneo',
    urgencia: document.getElementById('urgencia')?.value || 'estandar',
    volumen: parseInt(document.getElementById('numero-obras')?.value) || 1,
    inspeccion: {
      tipo: document.querySelector('input[name="tipo-inspeccion"]:checked')?.value || 'documental',
      diasEstancia: parseFloat(document.getElementById('diasEstancia')?.value) || 0,
      horasTraslado: parseFloat(document.getElementById('horasTraslado')?.value) || 0,
      pasajes: parseFloat(document.getElementById('pasajesTransporte')?.value) || 0,
      dietasExtras: parseFloat(document.getElementById('dietasExtras')?.value) || 0,
      basesDatos: parseFloat(document.getElementById('basesDatos')?.value) || 0,
      laboratorio: parseFloat(document.getElementById('laboratorio')?.value) || 0
    },
    provisionPorc: parseFloat(document.getElementById('provisionPorc')?.value) || 50,
    gastosExtras: parseFloat(document.getElementById('gastos-extras')?.value) || 0,
    notasParticulares: (document.getElementById('notas-particulares')?.value || '')
      .split('\n').map(n => n.trim()).filter(n => n.length > 0)
  });

  if (!StateManager._state.expediente.codigo) {
    StateManager._state.expediente.codigo = StateManager.generarCodigoExpediente();
    StateManager._state.expediente.fechaEmision = StateManager.generarFechaEmision();
  }
}

function inicializarFormularioDesdeInput() {
  const elNombre = document.getElementById('cliente-nombre-input');
  if (elNombre) elNombre.value = '';
  const elDoc = document.getElementById('cliente-doc-input');
  if (elDoc) elDoc.value = '';
  const elDir = document.getElementById('cliente-direccion-input');
  if (elDir) elDir.value = '';
  const elContacto = document.getElementById('cliente-contacto-input');
  if (elContacto) elContacto.value = '';
  const elHoras = document.getElementById('horasEstimadas');
  if (elHoras) elHoras.value = '';
  const elObras = document.getElementById('numero-obras');
  if (elObras) elObras.value = '1';
  const elTHora = document.getElementById('tarifaHoraEdt');
  if (elTHora) elTHora.value = '';
  const elTPieza = document.getElementById('tarifaPiezaEdt');
  if (elTPieza) elTPieza.value = '';
  const elTExp = document.getElementById('tarifaExpedienteEdt');
  if (elTExp) elTExp.value = '';
  const elJCampo = document.getElementById('jornadasCampoEdt');
  if (elJCampo) elJCampo.value = '';
  const elTJornada = document.getElementById('tarifaJornadaEdt');
  if (elTJornada) elTJornada.value = '';
  const elFCat = document.getElementById('fichasCatalogoEdt');
  if (elFCat) elFCat.value = '';
  const elTFicha = document.getElementById('tarifaFichaEdt');
  if (elTFicha) elTFicha.value = '';
  const elEstancia = document.getElementById('diasEstancia');
  if (elEstancia) elEstancia.value = '';
  const elTraslado = document.getElementById('horasTraslado');
  if (elTraslado) elTraslado.value = '';
  const elPasajes = document.getElementById('pasajesTransporte');
  if (elPasajes) elPasajes.value = '';
  const elDietas = document.getElementById('dietasExtras');
  if (elDietas) elDietas.value = '';
  const elBases = document.getElementById('basesDatos');
  if (elBases) elBases.value = '';
  const elLab = document.getElementById('laboratorio');
  if (elLab) elLab.value = '';
  const elGastos = document.getElementById('gastos-extras');
  if (elGastos) elGastos.value = '';
  const elNotas = document.getElementById('notas-particulares');
  if (elNotas) elNotas.value = '';
  const elProv = document.getElementById('provisionPorc');
  if (elProv) elProv.value = '50';
  const elRadioDoc = document.querySelector('input[name="tipo-inspeccion"][value="documental"]');
  if (elRadioDoc) elRadioDoc.checked = true;
}

function renderizarSelects() {
  if (!config) return;

  const nichoSelect = document.getElementById('nicho-servicio');
  if (nichoSelect) {
    nichoSelect.innerHTML = '<option value="">Seleccionar nicho...</option>' + config.nichos_servicio.map(n =>
      `<option value="${n.id}">${n.nombre}</option>`
    ).join('');
    // Si ya hay un nicho seleccionado en el estado, asegúrate de que el select lo refleje
    if (StateManager._state.nicho) {
      nichoSelect.value = StateManager._state.nicho;
    }
  }

  const modalidadSelect = document.getElementById('modalidad');
  if (modalidadSelect) {
    modalidadSelect.innerHTML = `
      <option value="M1">M1: Por Hora de Investigación</option>
      <option value="M2">M2: Por Pieza</option>
      <option value="M3">M3: Por Expediente</option>
      <option value="M4">M4: Por Proyecto</option>
    `;
  }

  const factorSelects = [
    { id: 'formalidad', data: config.factores_ponderacion.formalidad },
    { id: 'complejidad', data: config.factores_ponderacion.complejidad },
    { id: 'urgencia', data: config.factores_ponderacion.urgencia }
  ];

  factorSelects.forEach(({ id, data }) => {
    const sel = document.getElementById(id);
    if (sel && Array.isArray(data)) {
      sel.innerHTML = '<option value="">Seleccionar...</option>' + data.map(c =>
        `<option value="${c.id}">${c.etiqueta} (x${c.factor})</option>`
      ).join('');
    }
  });
}

function escapeHtml(str) {
  return (str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function mostrarMensajeError(mensaje) {
  let errorDiv = document.getElementById('error-container');
  if (!errorDiv) {
    errorDiv = document.createElement('div');
    errorDiv.id = 'error-container';
    errorDiv.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; background: #c00; color: #fff; padding: 12px; text-align: center; z-index: 10000; font-family: var(--font-main);';
    document.body.prepend(errorDiv);
  }
  errorDiv.textContent = mensaje;
  setTimeout(() => { errorDiv.remove(); }, 5000);
}

function mostrarDocumento() {
  leerDatosFormulario();
  DocumentEngine.generarDocumento();
  document.getElementById('cotizador-forms').style.display = 'none';
  document.querySelector('.document-wrapper').style.display = 'block';
  document.querySelector('.toolbar-container').style.display = 'none';
}

function inicializarEventos() {
  document.getElementById('moneda-select')?.addEventListener('change', () => UIController.actualizarTodo());

  document.getElementById('modalidad')?.addEventListener('change', e => {
    UIController.actualizarVisibilidadModulos();
    UIController.actualizarTodo();
  });

  ['horasEstimadas', 'numero-obras', 'tarifaHoraEdt', 'tarifaPiezaEdt', 'tarifaExpedienteEdt',
   'jornadasCampoEdt', 'tarifaJornadaEdt', 'fichasCatalogoEdt', 'tarifaFichaEdt',
   'diasEstancia', 'horasTraslado', 'pasajesTransporte', 'dietasExtras',
   'basesDatos', 'laboratorio', 'gastos-extras', 'notas-particulares', 'provisionPorc',
   'formalidad', 'complejidad', 'urgencia',
   'nicho-servicio' // Eliminado de aquí para manejar su evento de forma específica
  ].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => UIController.actualizarTodo());
    document.getElementById(id)?.addEventListener('change', () => UIController.actualizarTodo());
  });

  // Evento específico para el selector de nichos para aplicar la modalidad sugerida
  document.getElementById('nicho-servicio')?.addEventListener('change', e => {
    const selectedNichoId = e.target.value;
    const selectedNicho = config.nichos_servicio.find(n => n.id === selectedNichoId);
    if (selectedNicho && selectedNicho.modalidad_sugerida) {
      StateManager.set('modalidad', selectedNicho.modalidad_sugerida);
      document.getElementById('modalidad').value = selectedNicho.modalidad_sugerida; // Actualiza el select de modalidad en la UI
    }
    UIController.actualizarTodo();
  });

    document.querySelectorAll('input[name="tipo-inspeccion"]').forEach(radio => {
      radio.addEventListener('change', () => {
        UIController.actualizarVisibilidadInspeccion();
        UIController.actualizarTodo();
      });
    });

    document.getElementById('cliente-nombre-input')?.addEventListener('input', () => UIController.actualizarTodo());
    document.getElementById('cliente-doc-input')?.addEventListener('input', () => UIController.actualizarTodo());
    document.getElementById('cliente-direccion-input')?.addEventListener('input', () => UIController.actualizarTodo());
    document.getElementById('cliente-contacto-input')?.addEventListener('input', () => UIController.actualizarTodo());

    // Initialize visibility of inspection-dependent fields
    UIController.actualizarVisibilidadInspeccion();
}

document.addEventListener('DOMContentLoaded', () => {
  cargarConfiguracion();
  inicializarEventos();
});

window.cotizadorApp = {
  calcularPresupuesto: () => CalculationEngine.calcularPresupuesto(),
  exportarCSV: () => ExportEngine.exportarCSV(),
  exportarExcel: () => ExportEngine.exportarExcel(),
  generarDocumento: () => { leerDatosFormulario(); DocumentEngine.generarDocumento(); },
  mostrarDocumento,
  reiniciar: () => { StateManager.reset(); inicializarFormularioDesdeInput(); UIController.actualizarTodo(); }
};
