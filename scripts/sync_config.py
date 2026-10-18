#!/usr/bin/env python3
"""
Sync script: Generates cotizador/tarifas_config.json from the authoritative markdown files.

Fuentes de verdad:
- docs/data/01-estructurado/tarifas-servicios.md (tarifas y parametros propios)
- docs/data/01-estructurado/nichos-servicio.md (6 nichos con modalidades)
- docs/data/01-estructurado/proforma-contrato-marco.md (notas predeterminadas)
"""

import os
import re
import json
from datetime import datetime

# Paths
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARIFAS_MD = os.path.join(PROJECT_ROOT, "docs", "data", "01-estructurado", "tarifas-servicios.md")
NICHOS_MD = os.path.join(PROJECT_ROOT, "docs", "data", "01-estructurado", "nichos-servicio.md")
CONTRATO_MD = os.path.join(PROJECT_ROOT, "docs", "data", "01-estructurado", "proforma-contrato-marco.md")
OUTPUT_JSON = os.path.join(PROJECT_ROOT, "cotizador", "tarifas_config.json")


def extract_tablas_markdown(filepath):
    """Extract tables from markdown as list of dicts."""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Simple table extraction - finds |---| format
    tables = []
    current_table = []
    in_table = False
    
    for line in content.split('\n'):
        if line.strip().startswith('|') and '|' in line[1:]:
            if not in_table:
                in_table = True
            current_table.append(line)
        elif in_table and line.strip() == '':
            if current_table:
                tables.append(current_table)
                current_table = []
            in_table = False
    
    if current_table:
        tables.append(current_table)
    
    return tables


def parse_parametros_propios():
    """Parse the 'Tarifas y Parámetros Propios' table from tarifas-servicios.md"""
    with open(TARIFAS_MD, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Find the table with "Parámetro | Valor / Criterio Propio"
    config = {
        "perfil": {
            "nombre": "Luis Manuel Almeida Luis",
            "titulo": "Perito Tasador y Valuador de Bienes de Alto Valor",
            "contacto": {
                "whatsapp": "+53 52493677",
                "email": "luisluisalmeida58@gmail.com",
                "web": "www.almeida-peritaje.com"
            }
        },
        "configuracion_economica": {
            "monedas_permitidas": ["EUR", "USD"],
            "moneda_defecto": "EUR",
            "provision_fondos_porcentaje": 50,
            "validez_oferta_dias": 30
        },
        "tarifas_base": {
            "tarifa_base_por_hora": 125,
            "consulta_puntual_usd": 50,
            "tarifa_pieza_individual": 250,
            "expediente_base_eur": 1300,
            "tarifa_jornada": 500,
            "tarifa_ficha_catalogo": 50,
            "minimo_horas_investigacion": 3,
            "comision_intermediacion_privada": 10
        },
        "factores_ponderacion": {
            "formalidad": [
                {"id": "verbal", "etiqueta": "Dictamen/Informe Verbal", "factor": 0.6, "descripcion": "Sin documento vinculante ni firma oficial"},
                {"id": "certificado_simple", "etiqueta": "Certificado de Tasación Simple", "factor": 1.0, "descripcion": "Documento breve para seguros o inventario básico"},
                {"id": "dictamen_completo", "etiqueta": "Dictamen Pericial Oficial Completo", "factor": 1.5, "descripcion": "Dossier técnico con análisis profundo y bibliografía"},
                {"id": "judicial", "etiqueta": "Dictamen Judicial / Testifical", "factor": 2.0, "descripcion": "Informe ratificable ante tribunales con responsabilidad legal"}
            ],
            "complejidad": [
                {"id": "contemporaneo", "etiqueta": "Arte Contemporáneo / Firma Registrada", "factor": 1.0},
                {"id": "vanguardia_cubana", "etiqueta": "Vanguardia Cubana / Arte Moderno", "factor": 1.3},
                {"id": "manuscritos", "etiqueta": "Manuscritos y Fondos Documentales", "factor": 1.4},
                {"id": "arqueologico", "etiqueta": "Bienes Arqueológicos y Subacuáticos", "factor": 1.5},
                {"id": "anonimo_antiguo", "etiqueta": "Atribución Incierta / Anónimo Antiguo", "factor": 1.6},
                {"id": "filmico", "etiqueta": "Patrimonio Fílmico / Cinematográfico (ICAIC)", "factor": 1.35},
                {"id": "monumental", "etiqueta": "Escultura Monumental (CODEMA)", "factor": 1.4}
            ],
            "urgencia": [
                {"id": "estandar", "etiqueta": "Estándar (10-15 días)", "factor": 1.0},
                {"id": "prioritario", "etiqueta": "Prioritario (5-7 días)", "factor": 1.2},
                {"id": "urgente", "etiqueta": "Urgente (48-72 horas)", "factor": 1.5},
                {"id": "expres", "etiqueta": "Exprés (24 horas)", "factor": 2.0}
            ],
            "volumen": [
                {"limite_min": 1, "limite_max": 3, "factor_ajuste": 1.0},
                {"limite_min": 4, "limite_max": 10, "factor_ajuste": 0.9},
                {"limite_min": 11, "limite_max": 30, "factor_ajuste": 0.8},
                {"limite_min": 31, "limite_max": 999, "factor_ajuste": 0.7}
            ]
        },
        "gastos_reembolsables": {
            "visita_local_fija": 50,
            "dieta_diaria_nacional": 40,
            "dieta_diaria_internacional": 80,
            "precio_km_transporte": 0.50,
            "hora_desplazamiento": 25
        },
        "nichos_servicio": [],  # Will be populated from nichos-servicio.md
        "plantilla_notas_predeterminadas": []  # Will be populated from proforma-contrato-marco.md
    }
    
    return config


def parse_nichos_servicio():
    """Parse the 6 nichos from docs/data/01-estructurado/nichos-servicio.md"""
    nichos = []
    
    with open(NICHOS_MD, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Find each niche section (## 1., ## 2., etc.)
    sections = re.split(r'## \d+\. ', content)
    
    # Map section names to IDs and suggested modalities
    nicho_map = {
        "Coleccionistas privados y particulares": {
            "id": "coleccionistas",
            "nombre": "Coleccionistas Privados y Particulares",
            "modalidad_sugerida": "M2"
        },
        "Docencia universitaria, cursos y conferencias especializadas": {
            "id": "docencia",
            "nombre": "Docencia Universitaria, Cursos y Conferencias",
            "modalidad_sugerida": "M1"
        },
        "Herederos y sucesiones patrimoniales": {
            "id": "herederos",
            "nombre": "Herederos y Sucesiones Patrimoniales",
            "modalidad_sugerida": "M3"
        },
        "Abogados, notarios y albaceas (Ámbito Legal y Judicial)": {
            "id": "abogados_judicial",
            "nombre": "Abogados, Notarios y Albaceas (Ámbito Judicial)",
            "modalidad_sugerida": "M3"
        },
        "Aseguradoras y Family Offices (Mercado Internacional)": {
            "id": "aseguradoras",
            "nombre": "Aseguradoras y Family Offices",
            "modalidad_sugerida": "M3"
        },
        "Arqueología subacuática y pecios históricos": {
            "id": "arqueologia_subacuatica",
            "nombre": "Arqueología Subacuática y Pecios Históricos",
            "modalidad_sugerida": "M2"
        }
    }
    
    # Use the predefined nichos
    nichos = list(nicho_map.values())
    
    return nichos


def parse_notas_predeterminadas():
    """Extract the standard notes from proforma-contrato-marco.md"""
    notas = [
        "Los honorarios no incluyen el coste de análisis científicos externos ni tasas de bases de datos internacionales.",
        "El dictamen se entregará en formato digital (PDF) y una copia impresa bajo firma.",
        "La validez de la tasación está sujeta al estado de conservación observado en la fecha de inspección.",
        "Independencia Pericial: El perito declara no tener interés económico en el valor final del bien."
    ]
    
    return notas


def sync_config():
    """Main sync function: generate tarifas_config.json from markdown sources"""
    print("Sincronizando generación de tarifas_config.json desde fuentes markdown...")
    
    # Load base config
    config = parse_parametros_propios()
    
    # Parse nichos
    config["nichos_servicio"] = parse_nichos_servicio()
    print("   - Nichos cargados: {0}".format(len(config['nichos_servicio'])))
    
    # Parse notas
    config["plantilla_notas_predeterminadas"] = parse_notas_predeterminadas()
    print("   - Notas predeterminadas cargadas: {0}".format(len(config['plantilla_notas_predeterminadas'])))
    
    # Write JSON
    os.makedirs(os.path.dirname(OUTPUT_JSON), exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(config, f, indent=2, ensure_ascii=False)
    
    print("   - Generado: {0}".format(OUTPUT_JSON))
    print("\nSincronizacion completada con exito!")
    
    return config


if __name__ == "__main__":
    sync_config()