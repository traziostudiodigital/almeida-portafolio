/* ARCHIVO GENERADO AUTOMÁTICAMENTE. NO EDITAR.
 * Fuente: docs/formulario-tasacion/formulario-tasacion.schema.json
 * Sincronizar: node scripts/sync_formulario_web.js
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FormularioData = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function deepFreeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.keys(value).forEach(function (key) { deepFreeze(value[key]); });
      Object.freeze(value);
    }
    return value;
  }
  return deepFreeze({
  "schemaVersion": "1.0.0",
  "formId": "formulario-tasacion-encargo-pericial",
  "language": "es",
  "title": "Formulario de Tasación y Encargo Pericial",
  "sources": {
    "editorial": "docs/formulario-tasacion/formulario-tasacion.md",
    "layout": "docs/formulario-tasacion/formulario-tasacion.html",
    "template": "docs/formulario-tasacion/formulario-tasacion.pdf"
  },
  "privacy": {
    "backend": false,
    "persistentStorage": false,
    "state": "memory-only",
    "clearOnReload": true,
    "indexable": false
  },
  "behavior": {
    "clearWhenHidden": true,
    "showInternalFilters": false
  },
  "pdf": {
    "templatePages": [
      1,
      2
    ],
    "templatePageCount": 3,
    "pageNumberBase": 1,
    "pageSize": {
      "name": "Letter",
      "units": "pt",
      "width": 612,
      "height": 792
    },
    "coordinateSpace": {
      "origin": "top-left",
      "units": "pt",
      "rectFormat": "[x, y, width, height]",
      "pdfLibYConversion": "yPdfLib = pageHeight - y - height"
    },
    "checkboxMark": {
      "character": "✓",
      "fontSize": 7,
      "color": "#2E3238"
    },
    "defaultTextStyle": {
      "fontFamily": "Source Serif 4",
      "fontSize": 7.2,
      "lineHeight": 9,
      "color": "#2E3238"
    },
    "annex": {
      "enabled": true,
      "title": "Anexo de continuación · Formulario de Tasación",
      "overflowFields": [
        "q7.procedencia",
        "q10.observaciones"
      ],
      "dedicatedFields": [
        "q1.pais_exterior"
      ]
    }
  },
  "delivery": {
    "filenamePattern": "formulario-tasacion-YYYY-MM-DD.pdf",
    "email": "contacto@almeidaarte.com",
    "automaticSubmission": false,
    "finalNotice": "Descárguelo y envíelo preferiblemente por correo a contacto@almeidaarte.com o por WhatsApp, si ya tiene el contacto de Almeida."
  },
  "steps": [
    {
      "id": "introduccion",
      "number": 0,
      "kind": "intro",
      "title": "Antes de comenzar",
      "questionIds": []
    },
    {
      "id": "solicitante",
      "number": 1,
      "kind": "questions",
      "title": "Solicitante y contacto",
      "questionIds": [
        "q1"
      ]
    },
    {
      "id": "ubicacion",
      "number": 2,
      "kind": "questions",
      "title": "Ubicación física de los bienes",
      "questionIds": [
        "q2"
      ]
    },
    {
      "id": "bienes",
      "number": 3,
      "kind": "questions",
      "title": "Caracterización de bienes y volumen",
      "questionIds": [
        "q3",
        "q4"
      ]
    },
    {
      "id": "motivo",
      "number": 4,
      "kind": "questions",
      "title": "Motivo principal y documentación",
      "questionIds": [
        "q5",
        "q6"
      ]
    },
    {
      "id": "procedencia",
      "number": 5,
      "kind": "questions",
      "title": "Historial y procedencia",
      "questionIds": [
        "q7"
      ]
    },
    {
      "id": "antecedentes",
      "number": 6,
      "kind": "questions",
      "title": "Plazos, estimaciones anteriores y observaciones",
      "questionIds": [
        "q8",
        "q9",
        "q10"
      ]
    },
    {
      "id": "condiciones",
      "number": 7,
      "kind": "questions",
      "title": "Condiciones del servicio e identificación",
      "questionIds": [
        "q11"
      ]
    },
    {
      "id": "revision",
      "number": 8,
      "kind": "review",
      "title": "Revisión final de respuestas",
      "questionIds": []
    }
  ],
  "questions": [
    {
      "id": "q1",
      "number": 1,
      "step": 1,
      "templatePage": 1,
      "title": "¿Quién solicita la tasación?",
      "hint": "Marque lo que corresponda.",
      "fields": [
        {
          "id": "q1.solicitante",
          "type": "checkbox-group",
          "label": "Solicitante",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 6
          },
          "options": [
            {
              "id": "propietario_heredero",
              "label": "Propietario / Heredero",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  130.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "coleccionista_inversionista",
              "label": "Coleccionista / Inversionista",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  130.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "abogado_notario_albacea",
              "label": "Abogado / Notario / Albacea",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  142.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "entidad_museo_iglesia",
              "label": "Entidad / Museo / Iglesia",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  142.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "aseguradora_broker",
              "label": "Aseguradora / Broker",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  154.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "otro",
              "label": "Otro",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  154.125,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        },
        {
          "id": "q1.solicitante_otro",
          "type": "text",
          "label": "Especifique otro tipo de solicitante",
          "required": false,
          "visibleWhen": {
            "field": "q1.solicitante",
            "operator": "includes",
            "value": "otro"
          },
          "requiredWhen": {
            "field": "q1.solicitante",
            "operator": "includes",
            "value": "otro"
          },
          "clearWhenHidden": true,
          "validation": {
            "trim": true,
            "minLength": 1,
            "maxLength": 120
          },
          "pdf": {
            "page": 1,
            "rect": [
              340.148,
              152.133,
              237.844,
              10.5
            ],
            "maxLines": 1
          }
        },
        {
          "id": "q1.nombre",
          "type": "text",
          "label": "Nombre completo o Razón social",
          "required": true,
          "validation": {
            "trim": true,
            "minLength": 2,
            "maxLength": 200
          },
          "pdf": {
            "page": 1,
            "rect": [
              154.406,
              164.883,
              215.836,
              10.5
            ],
            "maxLines": 1
          }
        },
        {
          "id": "q1.residencia",
          "type": "radio-group",
          "label": "País de residencia",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 1
          },
          "options": [
            {
              "id": "cuba",
              "label": "Cuba",
              "pdf": {
                "page": 1,
                "rect": [
                  445.125,
                  166.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "fuera_cuba",
              "label": "Fuera de Cuba",
              "pdf": {
                "page": 1,
                "rect": [
                  478.125,
                  166.875,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        },
        {
          "id": "q1.pais_exterior",
          "type": "text",
          "label": "País de residencia fuera de Cuba",
          "required": false,
          "visibleWhen": {
            "field": "q1.residencia",
            "operator": "equals",
            "value": "fuera_cuba"
          },
          "requiredWhen": {
            "field": "q1.residencia",
            "operator": "equals",
            "value": "fuera_cuba"
          },
          "clearWhenHidden": true,
          "validation": {
            "trim": true,
            "minLength": 2,
            "maxLength": 120
          },
          "pdf": {
            "mode": "annex"
          }
        },
        {
          "id": "q1.email",
          "type": "email",
          "label": "Correo electrónico de contacto",
          "required": true,
          "validation": {
            "trim": true,
            "minLength": 3,
            "maxLength": 254,
            "format": "email"
          },
          "pdf": {
            "page": 1,
            "rect": [
              147.457,
              176.883,
              173.473,
              10.5
            ],
            "maxLines": 1
          }
        },
        {
          "id": "q1.actua_tercero",
          "type": "radio-group",
          "label": "¿Actúa en nombre de un tercero?",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 1
          },
          "options": [
            {
              "id": "no",
              "label": "No",
              "pdf": {
                "page": 1,
                "rect": [
                  409.125,
                  178.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "si",
              "label": "Sí",
              "pdf": {
                "page": 1,
                "rect": [
                  433.125,
                  178.875,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        },
        {
          "id": "q1.representado",
          "type": "text",
          "label": "Nombre del representado o titular",
          "required": false,
          "visibleWhen": {
            "field": "q1.actua_tercero",
            "operator": "equals",
            "value": "si"
          },
          "requiredWhen": {
            "field": "q1.actua_tercero",
            "operator": "equals",
            "value": "si"
          },
          "clearWhenHidden": true,
          "validation": {
            "trim": true,
            "minLength": 2,
            "maxLength": 200
          },
          "pdf": {
            "page": 1,
            "rect": [
              483.785,
              176.883,
              45,
              10.5
            ],
            "maxLines": 1
          }
        }
      ]
    },
    {
      "id": "q2",
      "number": 2,
      "step": 2,
      "templatePage": 1,
      "title": "¿Dónde se encuentran los bienes físicamente?",
      "hint": "Requerido para coordinar la inspección. Puede marcar varias ubicaciones.",
      "fields": [
        {
          "id": "q2.ubicacion",
          "type": "checkbox-group",
          "label": "Ubicación de los bienes",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 6
          },
          "options": [
            {
              "id": "domicilio_oficina",
              "label": "Domicilio / Oficina particular (accesible)",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  206.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "museo_galeria",
              "label": "Museo / Galería / Espacio institucional",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  206.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "otra_provincia",
              "label": "En otra provincia de Cuba",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  218.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "fuera_cuba",
              "label": "Fuera de Cuba (País/Ciudad)",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  218.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "deposito_judicial",
              "label": "En depósito judicial / aduana / trámite",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  229.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "varias_ubicaciones",
              "label": "En varias ubicaciones / Disperso / No localizado",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  229.875,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        },
        {
          "id": "q2.provincia",
          "type": "text",
          "label": "Provincia de Cuba donde se encuentran los bienes",
          "required": false,
          "visibleWhen": {
            "field": "q2.ubicacion",
            "operator": "includes",
            "value": "otra_provincia"
          },
          "requiredWhen": {
            "field": "q2.ubicacion",
            "operator": "includes",
            "value": "otra_provincia"
          },
          "clearWhenHidden": true,
          "validation": {
            "trim": true,
            "minLength": 2,
            "maxLength": 120
          },
          "pdf": {
            "page": 1,
            "rect": [
              138.563,
              216.773,
              163.688,
              10.5
            ],
            "maxLines": 1
          }
        },
        {
          "id": "q2.pais_ciudad",
          "type": "text",
          "label": "País y ciudad donde se encuentran los bienes",
          "required": false,
          "visibleWhen": {
            "field": "q2.ubicacion",
            "operator": "includes",
            "value": "fuera_cuba"
          },
          "requiredWhen": {
            "field": "q2.ubicacion",
            "operator": "includes",
            "value": "fuera_cuba"
          },
          "clearWhenHidden": true,
          "validation": {
            "trim": true,
            "minLength": 2,
            "maxLength": 160
          },
          "pdf": {
            "page": 1,
            "rect": [
              422.191,
              216.773,
              155.801,
              10.5
            ],
            "maxLines": 1
          }
        }
      ]
    },
    {
      "id": "q3",
      "number": 3,
      "step": 3,
      "templatePage": 1,
      "title": "¿Qué tipo de bien o bienes desea valorar?",
      "hint": "Marque todos los que apliquen.",
      "fields": [
        {
          "id": "q3.tipos",
          "type": "checkbox-group",
          "label": "Tipos de bienes",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 12
          },
          "options": [
            {
              "id": "pintura",
              "label": "Pintura (óleo, acrílico, lienzo)",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  258.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "documentos_libros",
              "label": "Documentos / Libros / Archivo",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  258.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "escultura",
              "label": "Escultura / Talla / Bronce",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  269.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "muebles_artes",
              "label": "Muebles / Artes Decorativas",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  269.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "dibujo_grabado",
              "label": "Dibujo / Grabado / Acuarela",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  280.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "orfebreria_joyeria",
              "label": "Orfebrería / Platería / Joyería",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  280.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "arte_sacro",
              "label": "Arte Sacro / Religioso",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  292.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "numismatica",
              "label": "Numismática (monedas, medallas)",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  292.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "fotografia",
              "label": "Fotografía histórica",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  303.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "textil_tapices",
              "label": "Textil / Tapices patrimoniales",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  303.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "arqueologico_etnografico",
              "label": "Arqueológico / Etnográfico",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  314.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "otro",
              "label": "Otro",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  314.625,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        },
        {
          "id": "q3.tipo_otro",
          "type": "text",
          "label": "Especifique otro tipo de bien",
          "required": false,
          "visibleWhen": {
            "field": "q3.tipos",
            "operator": "includes",
            "value": "otro"
          },
          "requiredWhen": {
            "field": "q3.tipos",
            "operator": "includes",
            "value": "otro"
          },
          "clearWhenHidden": true,
          "validation": {
            "trim": true,
            "minLength": 1,
            "maxLength": 160
          },
          "pdf": {
            "page": 1,
            "rect": [
              339.398,
              312.914,
              238.594,
              10.5
            ],
            "maxLines": 1
          }
        }
      ]
    },
    {
      "id": "q4",
      "number": 4,
      "step": 3,
      "templatePage": 1,
      "title": "Volumen o cantidad aproximada",
      "fields": [
        {
          "id": "q4.volumen",
          "type": "radio-group",
          "label": "Cantidad aproximada de piezas",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 1
          },
          "options": [
            {
              "id": "una",
              "label": "1 obra única",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  343.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "de_2_a_5",
              "label": "2 a 5 piezas",
              "pdf": {
                "page": 1,
                "rect": [
                  217.875,
                  343.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "de_6_a_20",
              "label": "6 a 20 piezas",
              "pdf": {
                "page": 1,
                "rect": [
                  400.875,
                  343.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "de_21_a_50",
              "label": "21 a 50 piezas",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  354.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "mas_50",
              "label": "Colección (+50)",
              "pdf": {
                "page": 1,
                "rect": [
                  217.875,
                  354.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "sin_inventariar",
              "label": "Sin inventariar",
              "pdf": {
                "page": 1,
                "rect": [
                  400.875,
                  354.375,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        }
      ]
    },
    {
      "id": "q5",
      "number": 5,
      "step": 4,
      "templatePage": 1,
      "title": "¿Cuál es el motivo principal de la tasación?",
      "hint": "Marque únicamente el motivo prioritario.",
      "fields": [
        {
          "id": "q5.motivo",
          "type": "radio-group",
          "label": "Motivo principal",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 1
          },
          "options": [
            {
              "id": "herencia",
              "label": "Herencia / Reparto sucesorio notarial",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  382.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "estado_conservacion",
              "label": "Estado de conservación y daños",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  382.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "seguro",
              "label": "Seguro de arte (póliza o siniestro)",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  393.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "curiosidad",
              "label": "Curiosidad / Conocer valor real de mercado",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  393.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "compra_venta",
              "label": "Compra, venta o decisión comercial",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  404.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "divorcio",
              "label": "Divorcio o liquidación de bienes",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  404.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "autenticacion",
              "label": "Autenticación y dictamen de autoría",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  415.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "donacion",
              "label": "Donación o entrega institucional",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  415.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "inventario",
              "label": "Inventario y catalogación técnica (sin valor)",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  427.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "calificar_dano",
              "label": "Calificar Daño (peritaje de estado de conservación, alcance técnico)",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  427.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "tasacion_dano",
              "label": "Tasación por Daño (valoración cuantitativa post-siniestro, pérdida de valor)",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  442.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "tasacion_hipotetica",
              "label": "Tasación Hipotética (valoración previa a siniestro, fecha histórica o escenario pasado)",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  442.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "otro",
              "label": "Otro fin específico",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  457.125,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        },
        {
          "id": "q5.motivo_otro",
          "type": "text",
          "label": "Especifique otro fin de la tasación",
          "required": false,
          "visibleWhen": {
            "field": "q5.motivo",
            "operator": "equals",
            "value": "otro"
          },
          "requiredWhen": {
            "field": "q5.motivo",
            "operator": "equals",
            "value": "otro"
          },
          "clearWhenHidden": true,
          "validation": {
            "trim": true,
            "minLength": 1,
            "maxLength": 200
          },
          "pdf": {
            "page": 1,
            "rect": [
              111.223,
              455.508,
              191.027,
              10.5
            ],
            "maxLines": 1
          }
        }
      ]
    },
    {
      "id": "q6",
      "number": 6,
      "step": 4,
      "templatePage": 1,
      "title": "¿De qué documentación dispone actualmente?",
      "fields": [
        {
          "id": "q6.documentacion",
          "type": "checkbox-group",
          "label": "Documentación disponible",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 6,
            "exclusiveOptionIds": [
              "ninguna"
            ]
          },
          "options": [
            {
              "id": "factura_recibo",
              "label": "Factura de compra / Recibo de galería / Subasta",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  485.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "fotos_notas",
              "label": "Fotos de archivo familiar o notas manuscritas",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  485.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "certificado_dictamen",
              "label": "Certificado o dictamen pericial previo",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  496.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "notarial_judicial",
              "label": "Documentación notarial, judicial o testamentaria",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  496.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "catalogo_bibliografia",
              "label": "Catálogo razonado, libro o mención bibliográfica",
              "pdf": {
                "page": 1,
                "rect": [
                  34.125,
                  508.125,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "ninguna",
              "label": "NINGUNA documentación (se parte desde cero)",
              "pdf": {
                "page": 1,
                "rect": [
                  310.125,
                  508.125,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        }
      ]
    },
    {
      "id": "q7",
      "number": 7,
      "step": 5,
      "templatePage": 2,
      "title": "Historial y procedencia del bien",
      "hint": "Clave para valorar procedencia.",
      "fields": [
        {
          "id": "q7.procedencia",
          "type": "textarea",
          "label": "¿Cómo llegó el bien a sus manos (herencia familiar, compra, hallazgo, obsequio)?",
          "required": true,
          "validation": {
            "trim": true,
            "minLength": 2,
            "maxLength": 4000
          },
          "pdf": {
            "page": 2,
            "rect": [
              34.008,
              87.328,
              543.984,
              21
            ],
            "maxLines": 2,
            "lineHeight": 12,
            "overflow": "annex"
          }
        },
        {
          "id": "q7.conoce_autor",
          "type": "radio-group",
          "label": "¿Conoce autor, firma, fecha o atribución?",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 1
          },
          "options": [
            {
              "id": "no",
              "label": "No",
              "pdf": {
                "page": 2,
                "rect": [
                  183.375,
                  112.875,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "si",
              "label": "Sí",
              "pdf": {
                "page": 2,
                "rect": [
                  209.625,
                  112.875,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        },
        {
          "id": "q7.autor_detalle",
          "type": "text",
          "label": "Autor, firma, fecha o atribución conocida",
          "required": false,
          "visibleWhen": {
            "field": "q7.conoce_autor",
            "operator": "equals",
            "value": "si"
          },
          "requiredWhen": {
            "field": "q7.conoce_autor",
            "operator": "equals",
            "value": "si"
          },
          "clearWhenHidden": true,
          "validation": {
            "trim": true,
            "minLength": 1,
            "maxLength": 500
          },
          "pdf": {
            "page": 2,
            "rect": [
              265.02,
              111.328,
              312.973,
              10.5
            ],
            "maxLines": 1
          }
        }
      ]
    },
    {
      "id": "q8",
      "number": 8,
      "step": 6,
      "templatePage": 2,
      "title": "Plazo y urgencia del requerimiento",
      "fields": [
        {
          "id": "q8.plazo",
          "type": "checkbox-group",
          "label": "Plazo o urgencia",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 3,
            "mutuallyExclusivePairs": [
              [
                "ordinario",
                "urgente"
              ],
              [
                "ordinario",
                "fecha_inaplazable"
              ]
            ]
          },
          "options": [
            {
              "id": "ordinario",
              "label": "Proceso ordinario (sin apremio de tiempo, semanas regulares)",
              "pdf": {
                "page": 2,
                "rect": [
                  34.125,
                  141.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "urgente",
              "label": "Plazo urgente (subasta cercana, entrega notarial, trámite)",
              "pdf": {
                "page": 2,
                "rect": [
                  310.125,
                  141.375,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "fecha_inaplazable",
              "label": "Fecha judicial o fiscal inaplazable",
              "pdf": {
                "page": 2,
                "rect": [
                  34.125,
                  153.375,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        },
        {
          "id": "q8.fecha",
          "type": "date",
          "label": "Fecha judicial o fiscal inaplazable",
          "required": false,
          "visibleWhen": {
            "field": "q8.plazo",
            "operator": "includes",
            "value": "fecha_inaplazable"
          },
          "requiredWhen": {
            "field": "q8.plazo",
            "operator": "includes",
            "value": "fecha_inaplazable"
          },
          "clearWhenHidden": true,
          "validation": {
            "format": "iso-date",
            "pdfDateFormat": "dd/mm/yyyy"
          },
          "pdf": {
            "page": 2,
            "rect": [
              164.695,
              151.219,
              112.5,
              10.5
            ],
            "maxLines": 1
          }
        }
      ]
    },
    {
      "id": "q9",
      "number": 9,
      "step": 6,
      "templatePage": 2,
      "title": "Antecedentes de valoración informal",
      "fields": [
        {
          "id": "q9.cifra_previa",
          "type": "radio-group",
          "label": "¿Alguna persona, anticuario, subasta o web le dio antes una cifra estimada?",
          "required": true,
          "validation": {
            "minSelections": 1,
            "maxSelections": 1
          },
          "options": [
            {
              "id": "no",
              "label": "No",
              "pdf": {
                "page": 2,
                "rect": [
                  34.125,
                  191.625,
                  6.75,
                  6.75
                ]
              }
            },
            {
              "id": "si",
              "label": "Sí",
              "pdf": {
                "page": 2,
                "rect": [
                  310.125,
                  191.625,
                  6.75,
                  6.75
                ]
              }
            }
          ]
        },
        {
          "id": "q9.monto_rango",
          "type": "text",
          "label": "Monto o rango mencionado anteriormente",
          "required": false,
          "visibleWhen": {
            "field": "q9.cifra_previa",
            "operator": "equals",
            "value": "si"
          },
          "requiredWhen": {
            "field": "q9.cifra_previa",
            "operator": "equals",
            "value": "si"
          },
          "clearWhenHidden": true,
          "validation": {
            "trim": true,
            "minLength": 1,
            "maxLength": 200
          },
          "pdf": {
            "page": 2,
            "rect": [
              488.941,
              189.645,
              89.051,
              10.5
            ],
            "maxLines": 1
          }
        }
      ]
    },
    {
      "id": "q10",
      "number": 10,
      "step": 6,
      "templatePage": 2,
      "title": "Notas adicionales u observaciones del cliente",
      "fields": [
        {
          "id": "q10.observaciones",
          "type": "textarea",
          "label": "Observaciones adicionales",
          "required": false,
          "validation": {
            "trim": true,
            "maxLength": 4000
          },
          "pdf": {
            "page": 2,
            "rect": [
              34.008,
              218.285,
              543.984,
              33
            ],
            "maxLines": 3,
            "lineHeight": 12,
            "overflow": "annex"
          }
        }
      ]
    },
    {
      "id": "q11",
      "number": 11,
      "step": 7,
      "templatePage": 2,
      "title": "Condiciones previas del servicio",
      "hint": "Debe aceptar las cuatro condiciones para procesar la consulta.",
      "fields": [
        {
          "id": "q11.condiciones",
          "type": "checkbox-group",
          "label": "Aceptaciones obligatorias",
          "required": true,
          "validation": {
            "minSelections": 4,
            "maxSelections": 4
          },
          "options": [
            {
              "id": "evaluacion_previa",
              "label": "Entiendo que se trata de un servicio profesional de tasación pericial, sujeto a evaluación previa del encargo antes de confirmar alcance y condiciones.",
              "pdf": {
                "page": 2,
                "rect": [
                  40.125,
                  273.375,
                  9,
                  9
                ]
              }
            },
            {
              "id": "sin_porcentaje",
              "label": "Entiendo que NO se cobra porcentaje sobre el valor tasado (ética pericial).",
              "pdf": {
                "page": 2,
                "rect": [
                  40.125,
                  286.125,
                  9,
                  9
                ]
              }
            },
            {
              "id": "inspeccion_fisica",
              "label": "Entiendo que la inspección física y ocular directa del bien es imprescindible para emitir dictámenes formales (no se emiten certificados en base a fotos).",
              "pdf": {
                "page": 2,
                "rect": [
                  40.125,
                  298.875,
                  9,
                  9
                ]
              }
            },
            {
              "id": "confidencialidad",
              "label": "Autorizo el manejo confidencial de estos datos para la estimación del caso.",
              "pdf": {
                "page": 2,
                "rect": [
                  40.125,
                  311.625,
                  9,
                  9
                ]
              }
            }
          ]
        },
        {
          "id": "q11.fecha",
          "type": "date",
          "label": "Fecha",
          "required": true,
          "defaultValue": "today",
          "validation": {
            "format": "iso-date",
            "pdfDateFormat": "dd/mm/yyyy",
            "editable": true
          },
          "pdf": {
            "page": 2,
            "rect": [
              65.848,
              329.32,
              75,
              10.5
            ],
            "maxLines": 1
          }
        },
        {
          "id": "q11.firma",
          "type": "text",
          "label": "Firma / Identificación escrita",
          "required": true,
          "validation": {
            "trim": true,
            "minLength": 2,
            "maxLength": 200
          },
          "pdf": {
            "page": 2,
            "rect": [
              338.215,
              329.32,
              233.777,
              10.5
            ],
            "maxLines": 1
          }
        }
      ]
    }
  ],
  "helpRules": [
    {
      "id": "inspeccion_fuera_cuba",
      "when": {
        "any": [
          {
            "field": "q1.residencia",
            "operator": "equals",
            "value": "fuera_cuba"
          },
          {
            "field": "q2.ubicacion",
            "operator": "includes",
            "value": "fuera_cuba"
          }
        ]
      },
      "text": "Si usted o los bienes se encuentran fuera de Cuba, la coordinación de la inspección física deberá evaluarse antes de confirmar el encargo."
    },
    {
      "id": "investigacion_sin_documentos",
      "when": {
        "all": [
          {
            "field": "q6.documentacion",
            "operator": "includes",
            "value": "ninguna"
          },
          {
            "field": "q4.volumen",
            "operator": "in",
            "value": [
              "de_21_a_50",
              "mas_50"
            ]
          }
        ]
      },
      "text": "Para un lote de más de 20 piezas sin documentación, puede ser necesario un estudio documental y una investigación previa."
    },
    {
      "id": "detalle_dano_hipotesis",
      "when": {
        "field": "q5.motivo",
        "operator": "in",
        "value": [
          "calificar_dano",
          "tasacion_dano",
          "tasacion_hipotetica"
        ]
      },
      "text": "Detalle en las observaciones la fecha del siniestro, los daños o el escenario histórico/hipotético que debe evaluarse."
    }
  ],
  "messages": {
    "required": "Complete este campo obligatorio.",
    "minSelections": "Seleccione al menos una opción.",
    "exactlyOne": "Seleccione exactamente una opción.",
    "allConditions": "Debe aceptar las cuatro condiciones para continuar.",
    "exclusive": "La opción seleccionada no puede combinarse con las demás.",
    "email": "Introduzca un correo electrónico válido.",
    "date": "Introduzca una fecha válida.",
    "maxLength": "El texto supera la longitud máxima permitida."
  }
});
}));
