# 📁 TRAMITACIÓN Y AUTENTICACIÓN DE OBRAS DE ARTE

## Propósito

Este directorio contiene el modelo profesional para la **gestión de intermediación y localización del autenticador**. Para garantizar la validez legal y el peso profesional del proceso, el sistema se divide en dos documentos independientes, separando el dictamen técnico del acuerdo económico.

Tu padre actúa como **Gestor Técnico**: identifica, localiza y coordina el proceso entre el cliente y el autenticador legitimado.

## Estructura de archivos (Modelo de 2 Documentos)

| Archivo | Descripción |
|---|---|
| `acta-tramitacion-autenticidad.html` | **Certificado de Autenticidad**. Documento técnico puro (1 página, Carta). Refleja los datos de la obra y el dictamen del autenticador. **Sin información de precios.** |
| `contrato-gestion-autenticidad.html` | **Contrato de Gestión y Liquidación**. Documento privado entre el Gestor y el Cliente. Detalla honorarios, gastos a terceros y términos del servicio. |
| `README.md` | Este documento explicativo. |

## Cómo usar

1. **Certificación (acta-tramitacion-autenticidad.html):**
   - Rellenar digitalmente los datos de la obra (Sección 1).
   - El **Autenticador** completa su dictamen (Sección 2).
   - Se firma por triplicado: Autenticador, Propietario y Gestor Técnico (como fedatario del proceso).
   - **Peso Legal:** Al no contener precios, este documento es el que se presenta ante instituciones, subastas o museos.

2. **Gestión Económica (contrato-gestion-autenticidad.html):**
   - Se utiliza para acordar los términos con el cliente.
   - Detalla cuánto cuesta la gestión, cuánto cobra el autenticador y otros gastos.
   - Se firma solo entre el Cliente y el Gestor.

## Identidad visual aplicada

- **Tamaño:** Carta (8.5 x 11 pulg.) — Optimizado para una sola página por pieza.
- **Tipografía:** Alex Brush (Firmas) y Source Serif 4 (Cuerpo).
- **Colores:** Corporativos (#2E3238, #B08D57).

## Cláusulas éticas integradas

- **0% Comisión:** No se cobra porcentaje sobre el valor de la obra.
- **Transparencia:** El pago al autenticador es un gasto directo a terceros.
- **Independencia:** El dictamen técnico es independiente de la liquidación económica.

## Generación de PDF

Para generar los documentos finales, usar el script de automatización:
```bash
python scripts/generate_pdf.py
```
*(Asegurarse de que el script apunte a los nuevos nombres de archivo si se desea automatizar).*
