#!/usr/bin/env python3
"""
Genera el PDF de la Hoja de Exploración Inicial / Encargo Pericial
desde el archivo markdown estructurado.
Usa fpdf2 con fuentes Alex Brush + Source Serif 4 (descargadas de Google Fonts).
Identidad visual: colors from web/assets/css/styles.css
"""

from fpdf import FPDF
import os
import re

# ──────────────────────────────────────────────
# COLORES DE MARCA (desde styles.css)
# ──────────────────────────────────────────────
BRAND_LIGHT = (234, 231, 226)      # #EAE7E2 - fondo "papel"
BRAND_DARK  = (46, 50, 56)         # #2E3238 - texto principal
BRAND_ACCENT = (176, 141, 87)      # #B08D57 - acento, líneas, checks

# ──────────────────────────────────────────────
# FUENTES (TTF descargadas)
# ──────────────────────────────────────────────
FONT_DIR = os.path.join(os.path.dirname(__file__), "fonts")
ALEX_BRUSH = os.path.join(FONT_DIR, "AlexBrush-Regular.ttf")
SOURCE_SERIF = os.path.join(FONT_DIR, "SourceSerif4-Variable.ttf")

# ──────────────────────────────────────────────
# PDF CLASS
# ──────────────────────────────────────────────
class ExploracionPDF(FPDF):
    def __init__(self):
        super().__init__(orientation="P", unit="mm", format="A4")
        self.set_auto_page_break(auto=True, margin=20)
        # Registrar fuentes
        self.add_font("AlexBrush", "", ALEX_BRUSH, uni=True)
        self.add_font("SourceSerif", "", SOURCE_SERIF, uni=True)
        self.add_font("SourceSerif", "B", SOURCE_SERIF, uni=True)  # variable font supports weight
        self.add_font("SourceSerif", "I", SOURCE_SERIF, uni=True)
        self.add_font("SourceSerif", "BI", SOURCE_SERIF, uni=True)

    def header(self):
        pass  # manejamos headers manualmente por página

    def footer(self):
        if self.page_no() > 0:
            self.set_y(-15)
            self.set_font("SourceSerif", "", 7)
            self.set_text_color(*BRAND_ACCENT)
            self.cell(0, 5,
                "Luis Manuel Almeida Luis · Perito Tasador · luisluisalmeida58@gmail.com · +53 52493677 · La Habana, Cuba",
                align="C")

    def draw_page_bg(self):
        """Fondo color papel + textura sutil (simulada con rectángulo)"""
        self.set_fill_color(*BRAND_LIGHT)
        self.rect(0, 0, 210, 297, "F")

    def draw_accent_line(self, x, y, w=180):
        self.set_draw_color(*BRAND_ACCENT)
        self.set_line_width(0.5)
        self.line(x, y, x + w, y)

    def checkbox(self, x, y, size=4, checked=False):
        self.set_draw_color(*BRAND_ACCENT)
        self.set_line_width(0.4)
        self.rect(x, y, size, size)
        if checked:
            self.set_fill_color(*BRAND_ACCENT)
            self.rect(x + 0.5, y + 0.5, size - 1, size - 1, "F")

    def section_title(self, text, y):
        self.set_font("SourceSerif", "B", 10)
        self.set_text_color(*BRAND_DARK)
        self.set_xy(15, y)
        self.cell(180, 6, text, new_x="LMARGIN", new_y="NEXT")

    def body_text(self, text, size=9, leading=5, bold=False, italic=False, color=BRAND_DARK, x=15, w=180):
        style = ""
        if bold: style += "B"
        if italic: style += "I"
        self.set_font("SourceSerif", style, size)
        self.set_text_color(*color)
        self.set_x(x)
        self.multi_cell(w, leading, text)

    def labeled_checkbox_row(self, labels, y, x_start=15, gap=8, box_size=4):
        """Dibuja una fila de checkboxes con etiquetas: labels = [(text, checked), ...]"""
        x = x_start
        self.set_y(y)
        for label, checked in labels:
            self.checkbox(x, y + 0.5, box_size, checked)
            self.set_font("SourceSerif", "", 8.5)
            self.set_text_color(*BRAND_DARK)
            self.set_xy(x + box_size + 1.5, y)
            self.cell(0, 5, label)
            x += self.get_string_width(label) + box_size + gap + 3
        return self.get_y()

    def form_field(self, label, y, width=160, height=8, x=15):
        """Campo de formulario: label + línea subrayada"""
        self.set_y(y)
        self.set_font("SourceSerif", "", 9)
        self.set_text_color(*BRAND_DARK)
        self.set_x(x)
        self.cell(width, height, label, new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(*BRAND_ACCENT)
        self.set_line_width(0.3)
        line_y = self.get_y()
        self.line(x, line_y, x + width, line_y)
        return line_y + 3


# ──────────────────────────────────────────────
# CONTENIDO DEL FORMULARIO (extraído del .md)
# ──────────────────────────────────────────────
CONTENT_ES = {
    "header": {
        "name": "LUIS MANUEL ALMEIDA LUIS",
        "title": "Perito Tasador de Obras de Arte",
        "subtitle": "Especialista en Patrimonio Cultural · La Habana, Cuba",
        "contact": "luisluisalmeida58@gmail.com  ·  +53 52493677",
        "form_title": "HOJA DE EXPLORACIÓN INICIAL / ENCARGO",
        "form_subtitle": "(Rellene a mano o digital · Se trata con secreto profesional)"
    },
    "p1_q1": {
        "title": "1. ¿QUIÉN SOLICITA?",
        "options": [
            ("Propietario / Heredero", False), ("Abogado / Notario / Albacea", False),
            ("Aseguradora / Broker", False), ("Coleccionista / Inversionista", False),
            ("Institución / Museo / Iglesia", False), ("Otro:", True)
        ],
        "fields": [
            "Nombre / Razón social:",
            "País de residencia:  ☐ Cuba  ☐ Otro:",
            "Contacto (Email / Teléfono):",
            "¿Actúa en nombre de tercero?  ☐ No  ☐ Sí → Nombre:"
        ]
    },
    "p1_q2": {
        "title": "2. ¿DÓNDE ESTÁN LOS BIENES? (Clave para logística de inspección)",
        "options": [
            ("En mi domicilio / oficina (accesible)", False),
            ("En tránsito / aduana / depósito judicial", False),
            ("En museo / institución / iglesia", False),
            ("En otra provincia de Cuba:", True),
            ("En otro país:", True),
            ("Dispersos / en varias ubicaciones / no localizados del todo", False),
            ("Otro:", True)
        ]
    },
    "p1_q3": {
        "title": "3. ¿QUÉ TIPO DE BIEN/ES SON? (Marque todo lo que aplique)",
        "options": [
            ("Pintura", False), ("Escultura / Talla", False),
            ("Dibujo / Grabado / Estampa", False), ("Fotografía histórica", False),
            ("Mueble / Artes decorativas", False), ("Orfebrería / Platería / Metales", False),
            ("Arte religioso / Sacro (imaginería, retablos, iconos, custodias, etc.)", False),
            ("Documentos / Manuscritos / Archivo / Libros antiguos", False),
            ("Textil / Tapiz / Alfombra", False), ("Arqueológico / Etnográfico", False),
            ("Numismática (monedas, medallas, billetes históricos)", False),
            ("Otro:", True)
        ]
    },
    "p1_q4": {
        "title": "4. ¿CUÁNTAS PIEZAS / QUÉ VOLUMEN?",
        "options": [
            ("1 pieza única", False), ("2–5 piezas", False),
            ("6–20 piezas", False), ("21–50 piezas", False),
            ("50+ piezas / Colección completa / Inventario total", False),
            ("No lo sé / Hay cosas en cajas / Sin inventariar", False)
        ]
    },
    "p1_q5": {
        "title": "5. ¿CUÁL ES EL MOTIVO REAL DEL ENCARGO? (Marque UNO principal)",
        "options": [
            ("Herencia / Sucesión / Declaración de herederos / Partición notarial", False),
            ("Seguro / Póliza de arte (valor asegurable / reposición)", False),
            ("Compra / Venta / Decisión de inversión", False),
            ("Autenticación / Dictamen de autoría (¿original? ¿atribuido? ¿copia? ¿falso?)", False),
            ("Inventario y catalogación técnico (sin valoración económica)", False),
            ("Estado de conservación / Informe de condición (traslado, restauración, siniestro)", False),
            ("\"Quiero saber qué tengo / cuánto vale\" (curiosidad / sin objetivo formal)", False),
            ("Divorcio / Liquidación conyugal / Reparto de gananciales", False),
            ("Donación a museo / institución / Beneficio fiscal", False),
            ("Otro:", True)
        ]
    },
    "p1_q6": {
        "title": "6. ¿QUÉ DOCUMENTACIÓN TIENE? (Marque todo lo que posea)",
        "options": [
            ("Factura / Certificado de compra / Galería / Subasta", False),
            ("Certificado de autenticidad / Expertise previo", False),
            ("Catálogo razonado / Publicación / Exposición donde figure", False),
            ("Inventario familiar / Lista manuscrita / Fotos antiguas", False),
            ("Documentación notarial / Testamentaria / Judicial", False),
            ("NINGUNA documentación (partimos de cero)", False),
            ("No sé qué documentación hay / Está en manos de otro", False)
        ]
    },
    "p2_q7": {
        "title": "7. PROCEDENCIA / ORIGEN DEL BIEN (Ayuda al perito a calibrar el caso)",
        "fields": [
            "¿Cómo llegó a sus manos?",
            "",
            "",
            "¿Conoce autor, título, época, escuela?  ☐ Sí (detalle)  ☐ No",
            "Detalle:"
        ]
    },
    "p2_q8": {
        "title": "8. URGENCIA / PLAZO",
        "options": [
            ("Sin urgencia (proceso normal, semanas)", False),
            ("Urgente (días — notaría, subasta, siniestro, aduana)", False),
            ("Con fecha límite judicial / fiscal:", True)
        ]
    },
    "p2_q9": {
        "title": "9. ¿ALGUIEN LE HA DADO ANTES UNA VALORACIÓN O ESTIMADO DE ESTAS PIEZAS\n(tasador, casa de subastas, comentario de un tercero, internet)?",
        "options": [
            ("No", False),
            ("Sí → ¿Cuál fue la cifra o estimado?", True)
        ]
    },
    "p2_q10": {
        "title": "10. OBSERVACIONES LIBRES (Lo que quiera añadir el cliente)",
        "fields": ["", "", "", ""]
    },
    "p2_q11": {
        "title": "11. CONDICIONES DEL ENCARGO (El cliente marca que entiende)",
        "options": [
            ("Entiendo que se trata de un servicio profesional de tasación pericial, sujeto a evaluación previa del encargo antes de confirmar alcance y condiciones.", False),
            ("Entiendo que NO se cobra porcentaje sobre el valor tasado (ética pericial)", False),
            ("Entiendo que la inspección presencial es necesaria (no se tasas solo por fotos)", False),
            ("Autorizo el tratamiento confidencial de estos datos para evaluar el encargo", False)
        ],
        "fields": ["Fecha: ____/____/________          Firma (si actúa por otro): ______________"]
    }
}

CONTENT_EN = {
    "header": {
        "name": "LUIS MANUEL ALMEIDA LUIS",
        "title": "Fine Art Appraiser & Heritage",
        "subtitle": "Cultural Heritage Specialist · Havana, Cuba",
        "contact": "luisluisalmeida58@gmail.com  ·  +53 52493677",
        "form_title": "INITIAL APPRAISAL BRIEF / ENGAGEMENT FORM",
        "form_subtitle": "(Fill by hand or digitally · Treated with professional confidentiality)"
    },
    "p1_q1": {
        "title": "1. WHO IS REQUESTING?",
        "options": [
            ("Owner / Heir", False), ("Lawyer / Notary / Executor", False),
            ("Insurer / Broker", False), ("Collector / Investor", False),
            ("Institution / Museum / Church", False), ("Other:", True)
        ],
        "fields": [
            "Name / Company:",
            "Country of residence:  ☐ Cuba  ☐ Other:",
            "Contact (Email / Phone):",
            "Acting on behalf of third party?  ☐ No  ☐ Yes → Name:"
        ]
    },
    "p1_q2": {
        "title": "2. WHERE ARE THE ASSETS LOCATED? (Key for inspection logistics)",
        "options": [
            ("At my home / office (accessible)", False),
            ("In transit / customs / judicial deposit", False),
            ("In museum / institution / church", False),
            ("In another Cuban province:", True),
            ("In another country:", True),
            ("Dispersed / multiple locations / not fully located", False),
            ("Other:", True)
        ]
    },
    "p1_q3": {
        "title": "3. WHAT TYPE OF ASSET/S? (Check all that apply)",
        "options": [
            ("Painting", False), ("Sculpture / Carving", False),
            ("Drawing / Print / Engraving", False), ("Historical photography", False),
            ("Furniture / Decorative arts", False), ("Goldsmithing / Silversmithing / Metals", False),
            ("Religious / Sacred art (imagery, altarpieces, icons, monstrances, etc.)", False),
            ("Documents / Manuscripts / Archive / Antique books", False),
            ("Textile / Tapestry / Carpet", False), ("Archaeological / Ethnographic", False),
            ("Numismatics (coins, medals, historical banknotes)", False),
            ("Other:", True)
        ]
    },
    "p1_q4": {
        "title": "4. HOW MANY PIECES / WHAT VOLUME?",
        "options": [
            ("1 single piece", False), ("2–5 pieces", False),
            ("6–20 pieces", False), ("21–50 pieces", False),
            ("50+ pieces / Full collection / Complete inventory", False),
            ("Unknown / Items in boxes / Not inventoried", False)
        ]
    },
    "p1_q5": {
        "title": "5. WHAT IS THE MAIN PURPOSE OF THE ENGAGEMENT? (Check ONE primary)",
        "options": [
            ("Inheritance / Succession / Heir declaration / Notarial partition", False),
            ("Insurance / Fine Art policy (insurable value / replacement value)", False),
            ("Purchase / Sale / Investment decision", False),
            ("Authentication / Authorship opinion (original? attributed? copy? fake?)", False),
            ("Technical inventory & cataloguing (no economic valuation)", False),
            ("Condition report / State of conservation (transport, restoration, claim)", False),
            ("\"I want to know what I have / what it's worth\" (curiosity / no formal goal)", False),
            ("Divorce / Marital property division / Community property split", False),
            ("Donation to museum / institution / Tax benefit", False),
            ("Other:", True)
        ]
    },
    "p1_q6": {
        "title": "6. WHAT DOCUMENTATION DO YOU HAVE? (Check all you possess)",
        "options": [
            ("Invoice / Purchase certificate / Gallery / Auction", False),
            ("Authenticity certificate / Prior expertise", False),
            ("Catalogue raisonné / Publication / Exhibition record", False),
            ("Family inventory / Handwritten list / Old photographs", False),
            ("Notarial / Testamentary / Judicial documentation", False),
            ("NO documentation (starting from zero)", False),
            ("Don't know what documentation exists / Held by third party", False)
        ]
    },
    "p2_q7": {
        "title": "7. PROVENANCE / ORIGIN OF THE ASSET (Helps appraiser calibrate the case)",
        "fields": [
            "How did it come into your possession?",
            "",
            "",
            "Do you know author, title, period, school?  ☐ Yes (detail)  ☐ No",
            "Detail:"
        ]
    },
    "p2_q8": {
        "title": "8. URGENCY / DEADLINE",
        "options": [
            ("No urgency (standard process, weeks)", False),
            ("Urgent (days — notary, auction, claim, customs)", False),
            ("Court / tax deadline:", True)
        ]
    },
    "p2_q9": {
        "title": "9. HAS ANYONE GIVEN YOU A PRIOR VALUATION OR ESTIMATE OF THESE PIECES\n(appraiser, auction house, third-party comment, internet)?",
        "options": [
            ("No", False),
            ("Yes → What was the figure or estimate?", True)
        ]
    },
    "p2_q10": {
        "title": "10. FREE NOTES (Anything you wish to add)",
        "fields": ["", "", "", ""]
    },
    "p2_q11": {
        "title": "11. ENGAGEMENT TERMS (Client confirms understanding)",
        "options": [
            ("I understand this is a professional appraisal service, subject to prior evaluation of the engagement before confirming scope and terms.", False),
            ("I understand NO percentage is charged on the appraised value (appraisal ethics)", False),
            ("I understand physical inspection is required (no appraisal from photos only)", False),
            ("I authorize confidential treatment of this data for engagement evaluation", False)
        ],
        "fields": ["Date: ____/____/________          Signature (if acting for another): ______________"]
    }
}


# ──────────────────────────────────────────────
# RENDERIZADO
# ──────────────────────────────────────────────
def render_header(pdf, h, y_start=15):
    pdf.set_y(y_start)
    # Nombre en Alex Brush
    pdf.set_font("AlexBrush", "", 28)
    pdf.set_text_color(*BRAND_DARK)
    pdf.cell(0, 12, h["name"], new_x="LMARGIN", new_y="NEXT", align="C")
    # Título
    pdf.set_font("SourceSerif", "", 10)
    pdf.set_text_color(*BRAND_ACCENT)
    pdf.cell(0, 6, h["title"], new_x="LMARGIN", new_y="NEXT", align="C")
    # Subtítulo
    pdf.set_font("SourceSerif", "I", 9)
    pdf.set_text_color(*BRAND_DARK)
    pdf.cell(0, 5, h["subtitle"], new_x="LMARGIN", new_y="NEXT", align="C")
    # Contacto
    pdf.set_font("SourceSerif", "", 8.5)
    pdf.cell(0, 5, h["contact"], new_x="LMARGIN", new_y="NEXT", align="C")
    # Línea divisoria
    pdf.draw_accent_line(15, pdf.get_y() + 2)
    pdf.set_y(pdf.get_y() + 5)
    # Título del formulario
    pdf.set_font("SourceSerif", "B", 11)
    pdf.set_text_color(*BRAND_DARK)
    pdf.cell(0, 7, h["form_title"], new_x="LMARGIN", new_y="NEXT", align="C")
    pdf.set_font("SourceSerif", "I", 8)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(0, 5, h["form_subtitle"], new_x="LMARGIN", new_y="NEXT", align="C")
    pdf.draw_accent_line(15, pdf.get_y() + 2)
    return pdf.get_y() + 5


def render_question(pdf, q, y, page_w=180):
    """Renderiza una pregunta con opciones checkbox y/o campos"""
    # Título de pregunta
    pdf.set_font("SourceSerif", "B", 9.5)
    pdf.set_text_color(*BRAND_DARK)
    pdf.set_xy(15, y)
    pdf.multi_cell(page_w, 5, q["title"])
    y = pdf.get_y() + 2

    # Opciones checkbox
    if "options" in q:
        for label, has_field in q["options"]:
            if pdf.get_y() > 260:  # salto de página si poco espacio
                pdf.add_page()
                pdf.draw_page_bg()
                y = 15
            pdf.set_y(y)
            pdf.checkbox(15, y + 0.5, 3.5, False)
            pdf.set_font("SourceSerif", "", 8.5)
            pdf.set_text_color(*BRAND_DARK)
            pdf.set_xy(20, y)
            # Calcular ancho disponible
            avail_w = page_w - 5
            pdf.cell(avail_w, 5, label)
            y = pdf.get_y()
            if has_field:
                # Línea para escribir
                pdf.set_draw_color(*BRAND_ACCENT)
                pdf.set_line_width(0.3)
                field_x = 20 + pdf.get_string_width(label.split(":")[0] + ": ") + 2
                pdf.line(field_x, y + 1, 190, y + 1)
                y += 6
            else:
                y += 1

    # Campos de texto libre
    if "fields" in q:
        for field in q["fields"]:
            if pdf.get_y() > 260:
                pdf.add_page()
                pdf.draw_page_bg()
                y = 15
            if field == "":
                # Línea en blanco para escritura
                pdf.set_y(y)
                pdf.set_draw_color(*BRAND_ACCENT)
                pdf.set_line_width(0.3)
                pdf.line(15, y, 190, y)
                y += 7
            elif field.startswith("¿") or field.startswith("Do you") or field.startswith("Detalle") or field.startswith("Detail"):
                pdf.set_font("SourceSerif", "", 8.5)
                pdf.set_text_color(*BRAND_DARK)
                pdf.set_xy(15, y)
                pdf.cell(page_w, 5, field)
                y = pdf.get_y()
                if "Detalle" in field or "Detail" in field:
                    pdf.set_draw_color(*BRAND_ACCENT)
                    pdf.set_line_width(0.3)
                    pdf.line(15, y + 1, 190, y + 1)
                    y += 7
            else:
                pdf.set_font("SourceSerif", "B", 8.5)
                pdf.set_text_color(*BRAND_DARK)
                pdf.set_xy(15, y)
                pdf.cell(page_w, 5, field)
                y = pdf.get_y()
                pdf.set_draw_color(*BRAND_ACCENT)
                pdf.set_line_width(0.3)
                pdf.line(15, y + 1, 190, y + 1)
                y += 7
    return y + 4


def build_pdf():
    pdf = ExploracionPDF()

    # ─── PÁGINA 1 - ESPAÑOL (Preguntas 1-6) ───
    pdf.add_page()
    pdf.draw_page_bg()
    y = render_header(pdf, CONTENT_ES["header"])

    for key in ["p1_q1", "p1_q2", "p1_q3", "p1_q4", "p1_q5", "p1_q6"]:
        y = render_question(pdf, CONTENT_ES[key], y)

    # ─── PÁGINA 2 - ESPAÑOL (Preguntas 7-11) ───
    pdf.add_page()
    pdf.draw_page_bg()
    y = 15

    for key in ["p2_q7", "p2_q8", "p2_q9", "p2_q10", "p2_q11"]:
        y = render_question(pdf, CONTENT_ES[key], y)

    # ─── PÁGINA 3 - INGLÉS (Todas las preguntas) ───
    pdf.add_page()
    pdf.draw_page_bg()
    y = render_header(pdf, CONTENT_EN["header"])

    for key in ["p1_q1", "p1_q2", "p1_q3", "p1_q4", "p1_q5", "p1_q6",
                "p2_q7", "p2_q8", "p2_q9", "p2_q10", "p2_q11"]:
        y = render_question(pdf, CONTENT_EN[key], y)

    # Guardar
    output_path = os.path.join(os.path.dirname(__file__), "..", "docs", "data", "01-estructurado", "hoja-exploracion-inicial.pdf")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    pdf.output(output_path)
    print(f"PDF generado: {output_path}")
    print(f"   Paginas: {pdf.pages_count}")


if __name__ == "__main__":
    build_pdf()