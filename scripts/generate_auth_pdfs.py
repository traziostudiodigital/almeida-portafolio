#!/usr/bin/env python3
"""
Genera los PDFs para el Certificado de Autenticidad y el Contrato de Gestión.
Utiliza Microsoft Edge o Chrome en modo headless.
"""

import os
import subprocess
import sys

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(PROJECT_ROOT, "docs", "tramitacion-autenticacion")

FILES = [
    {
        "html": os.path.join(BASE_DIR, "acta-tramitacion-autenticidad.html"),
        "pdf": os.path.join(BASE_DIR, "acta-tramitacion-autenticidad.pdf")
    },
    {
        "html": os.path.join(BASE_DIR, "contrato-gestion-autenticidad.html"),
        "pdf": os.path.join(BASE_DIR, "contrato-gestion-autenticidad.pdf")
    }
]

EDGE_PATHS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
]

def find_browser():
    for p in EDGE_PATHS:
        if os.path.exists(p):
            return p
    return None

def generate_pdfs():
    browser = find_browser()
    if not browser:
        print("Error: No se encontró un navegador compatible para generar PDFs.")
        sys.exit(1)

    for item in FILES:
        if not os.path.exists(item["html"]):
            print(f"Saltando {item['html']} (no existe)")
            continue
            
        cmd = [
            browser,
            "--headless",
            "--disable-gpu",
            f"--print-to-pdf={item['pdf']}",
            "--no-pdf-header-footer",
            item["html"]
        ]
        
        print(f"Generando: {os.path.basename(item['pdf'])}...")
        result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if result.returncode == 0:
            print(f"✓ Éxito: {item['pdf']}")
        else:
            print(f"✗ Error en {item['html']}: {result.stderr}")

if __name__ == "__main__":
    generate_pdfs()
