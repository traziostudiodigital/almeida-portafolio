# 📁 BASE DE DATOS DE CONTRATOS PERICIALES - LUIS MANUEL ALMEIDA LUIS

## 📋 RESUMEN DEL TRABAJO REALIZADO

En esta sesión hemos creado una **Proforma Maestra de Contrato de Servicios Periciales** diseñada para ser utilizada como plantilla base para todos los encargos profesionales de tasación, catalogación y valoración de bienes culturales realizados por el Dr. Luis Manuel Almeida Luis.

Este documento cumple con los más altos estándares internacionales (USPAP, ASA, ISA, RICS) y protege tanto al perito como al cliente mediante un equilibrio jurídico-técnico rigoroso.

## 📄 ARCHIVOS CREADOS

### 1. **Proforma Maestra (Formato Markdown)**
- **Ruta:** `docs/data/01-estructurado/proforma-contrato-marco.md`
- **Descripción:** Versión editable en texto plano con todos los escaques [ ] y líneas __________ para rellenar caso por caso.
- **Uso:** Ideal para revisión, ajustes legales y control de versiones.

### 2. **Proforma Maestra (Formato Word)**
- **Ruta:** `docs/data/01-estructurado/proforma-contrato-marco.docx`
- **Descripción:** Versión profesional formateada en Microsoft Word, lista para imprimir, firmar electrónicamente o enviar como PDF.
- **Características:**
  - Estilos tipográficos consistentes
  - Tablas con bordes completos
  - Formato legal profesional
  - Todos los campos editables preservados

### 3. **Script de Generación (Para Futuras Actualizaciones)**
- **Ruta:** `docs/data/01-estructurado/generate_word_from_md.py`
- **Descripción:** Script en Python que convierte automáticamente el archivo .md a .docx manteniendo el formato.
- **Requisitos:** `python-docx` (instalar con `pip install python-docx`)
- **Uso:** `python generate_word_from_md.py`

## 🏗️ ESTRUCTURA DEL CONTRATO MARCO

El contrato está diseñado de forma **modular y bilateral**:

```
CONTRATO MAESTRO DE SERVICIOS PERICIALES
│
├── 1. ENCABEZADO Y COMPARECENCIA BILATERAL
│    - Datos completos del Perito (con escaques para ubicación de firma)
│    - Escaques para datos del Cliente (persona física o jurídica)
│    - Declaración de legitimidad por parte del cliente
│
├── 2. CLÁUSULAS GENERALES Y DE PROTECCIÓN (Cláusulas 1ª a 11ª)
│    - Independencia pericial y cero conflicto de interés
│    - Prohibición de honorarios contingentes (principio ético USPAP/ASA)
│    - Delimitación técnica del examen (visual/organoléptico vs. laboratorio)
│    - Régimen de honorarios desacoplado (vinculado al Anexo II)
│    - Moneda internacional (EUR/USD) con escaques
│    - Anticipo + liquidación contra borrador
│    - Cláusula de ratificación pericial (con tarifa horaria independiente)
│    - Límite de responsabilidad civil profesional
│    - Confidencialidad y secreto profesional perpetuo
│
├── 3. PLIEGO TÉCNICO DE DEBIDA DILIGENCIA (Cláusulas 12ª a 18ª - Núcleo Técnico del Perito)
│    - Cl. 12: Equilibrio geográfico de fuentes (EE.UU. máx 40%, etc.)
│    - Cl. 13: Segmentación cualitativa de la producción artística
│    - Cl. 14: Inteligencia Explicable (XAI) con razonamiento individualizado
│    - Cl. 15: Actualización temporal por índices de arte y estado de conservación
│    - Cl. 16: Contraste metodológico: subastas públicas vs. mercado de galerías
│    - Cl. 17: Horquilla de sensibilidad en 3 escenarios de liquidez
│    - Cl. 18: Supervisión Humana Certificada (Human-in-the-loop)
│
└── 4. ANEXOS OPERATIVOS (Rellenables caso por caso)
     ├── ANEXO I: Hoja de Encargo Técnica (Finalidad, lugar, tabla de obras)
     ├── ANEXO II: Presupuesto y Liquidación (Vinculado al cotizador interno)
     ├── ANEXO III: Declaración Jurada de Validación Humana (Texto para rubricar)
     └── ANEXO IV: Compendio de Credenciales Verificables del Perito
```

## 🔧 CÓMO USAR ESTA BASE DE DATOS

### Para un nuevo encargo:
1. **Abrir** `proforma-contrato-marco.docx` en Microsoft Word
2. **Guardar como** un nuevo archivo con el nombre del cliente/expediente (ej: `Contrato_Garcia_Sucesiones_2026.docx`)
3. **Rellenar todos los escaques**[ ] y líneas __________ según el caso específico
4. **Adjuntar** la Hoja de Encargo Técnica (Anexo I) completada
5. **Generar** el presupuesto específico usando el cotizador interno y copiarlo al Anexo II
6. **Imprimir** o enviar para firma electrónica
7. **Incorporar** la Declaración Jurada (Anexo III) en el informe pericial final

### Para crear contratos específicos por nicho:
A partir de esta proforma maestra, se pueden derivar versiones especializadas:
- **Contrato para Herencias y Sucesiones** (énfasis en partición equitativa, bienes familiares)
- **Contrato para Auxilio Judicial/Abogados** (énfasis en XAI, cadena de custodia, ratificación)
- **Contrato para Aseguradoras/Family Offices** (énfasis en valor de reposición, contraste de mercados)
- Los nichos de Docencia y Arqueología Subacuática requerirían contratos de prestación de servicios distintos (no de tasación)

## 📈 PRÓXIMOS PASOS SUGERIDOS

1. **Validar** la proforma maestra con el titular (Dr. Luis Manuel Almeida Luis)
2. **Crear** las variantes específicas por nicho de servicio (3-4 versiones adicionales)
3. **Establecer** un protocolo de versionado (ej: v1.0, v1.1, etc.)
4. **Crear** un registro de usos (qué contrato se usó para qué cliente y cuándo)
5. **Integrar** con el cotizador interno existente para generación automática de presupuestos

## 📊 ESTADO ACTUAL

- ✅ Proforma Maestra creada y validada técnicamente
- ✅ Versión Markdown y Word disponibles
- ✅ Script de generación disponible para futuras actualizaciones
- ⏳ Próximo: Creación de variantes específicas por nicho de servicio
- ⏳ Próximo: Integración con el sistema de cotización existente

---

*Base de datos actualizada el: 28 de Septiembre de 2026*  
*Última revisión: Incluye mejora de régimen fiscal y aclaraciones técnicas*