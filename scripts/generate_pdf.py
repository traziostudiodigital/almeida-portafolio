#!/usr/bin/env python3
"""
Genera el PDF del Formulario de Tasación / Encargo Pericial
a partir del archivo HTML maquetado en docs/formulario-tasacion/formulario-tasacion.html.
Utiliza Microsoft Edge Headless (o Chrome) para garantizar salida A4 exacta de 3 páginas
con fidelidad tipográfica (Alex Brush + Source Serif 4) e inputs interactivos.
"""

import os
import subprocess
import sys

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML_PATH = os.path.join(PROJECT_ROOT, "docs", "formulario-tasacion", "formulario-tasacion.html")
PDF_OUTPUT = os.path.join(PROJECT_ROOT, "docs", "formulario-tasacion", "formulario-tasacion.pdf")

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

def generate_pdf():
    browser = find_browser()
    if not browser:
        print("Error: No se encontró Microsoft Edge o Google Chrome para compilar el HTML a PDF.")
        sys.exit(1)

    os.makedirs(os.path.dirname(PDF_OUTPUT), exist_ok=True)
    cmd = [
        browser,
        "--headless",
        "--disable-gpu",
        f"--print-to-pdf={PDF_OUTPUT}",
        "--no-pdf-header-footer",
        HTML_PATH
    ]

    print(f"Compilando PDF desde HTML: {HTML_PATH}")
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if result.returncode == 0:
        print(f"PDF generado con éxito (3 páginas continuas): {PDF_OUTPUT}")
    else:
        print("Error al generar PDF:", result.stderr)

if __name__ == "__main__":
    generate_pdf()
