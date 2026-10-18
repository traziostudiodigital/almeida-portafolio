#!/usr/bin/env python3
"""
Script to convert the proforma-contrato-marco.md file to a professional Word document.
"""

import re
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

def add_horizontal_rule(paragraph):
    """Add a horizontal rule to a paragraph."""
    p = paragraph._p
    pPr = p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '6')
    bottom.set(qn('w:space'), '1')
    bottom.set(qn('w:color'), 'auto')
    pBdr.append(bottom)
    pPr.append(pBdr)

def set_table_borders(table):
    """Set borders for all cells in a table."""
    for row in table.rows:
        for cell in row.cells:
            tc = cell._tc
            tcPr = tc.get_or_add_tcPr()
            tcBorders = OxmlElement('w:tcBorders')
            
            for border_name in ['top', 'left', 'bottom', 'right']:
                border_elem = OxmlElement(f'w:{border_name}')
                border_elem.set(qn('w:val'), 'single')
                border_elem.set(qn('w:sz'), '4')
                border_elem.set(qn('w:space'), '0')
                border_elem.set(qn('w:color'), 'auto')
                tcBorders.append(border_elem)
            
            tcPr.append(tcBorders)

def add_code_block(document, text):
    """Add a code block with shading."""
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    
    # Add shading to the paragraph
    p_pr = p._p.get_or_add_pPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:fill'), 'F2F2F2')  # Light gray background
    p_pr.append(shd)
    
    # Add the text with Courier New font
    run = p.add_run(text)
    run.font.name = 'Courier New'
    run.font.size = Pt(10)
    # Note: Setting the font to Courier New might not work perfectly in all Word versions
    # but it's the standard approach

def process_markdown_to_word(md_path, docx_path):
    """Convert markdown file to Word document."""
    # Create a new Document
    doc = Document()
    
    # Set up styles
    style = doc.styles['Normal']
    font = style.font
    font.name = 'Calibri'  # or 'Source Serif 4' if available, but Calibri is safe
    font.size = Pt(11)
    
    # Read the markdown file
    with open(md_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    i = 0
    while i < len(lines):
        line = lines[i].rstrip('\n')
        
        # Handle horizontal rules
        if line.strip() == '---':
            p = doc.add_paragraph()
            add_horizontal_rule(p)
            i += 1
            continue
        
        # Handle headings
        if line.startswith('# '):
            # Heading 1
            heading_text = line[2:]
            p = doc.add_heading(heading_text, level=1)
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            i += 1
            continue
        elif line.startswith('## '):
            # Heading 2
            heading_text = line[3:]
            p = doc.add_heading(heading_text, level=2)
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            i += 1
            continue
        elif line.startswith('### '):
            # Heading 3
            heading_text = line[4:]
            p = doc.add_heading(heading_text, level=3)
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            i += 1
            continue
        
        # Handle blockquotes (the document description at the top)
        if line.startswith('> ') and i == 1:  # Only for the specific description block
            # Collect all consecutive blockquote lines
            quote_lines = []
            while i < len(lines) and lines[i].startswith('> '):
                quote_lines.append(lines[i][2:].rstrip('\n'))
                i += 1
            
            # Add as a single paragraph with italic and indentation
            quote_text = ' '.join(quote_lines)
            p = doc.add_paragraph(quote_text)
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p.style = 'Quote'
            # Make it italic
            for run in p.runs:
                run.italic = True
            continue
        
        # Handle code blocks (fenced with ```)
        if line.strip() == '```text' or line.strip() == '```':
            # Collect code block content
            i += 1
            code_lines = []
            while i < len(lines) and lines[i].strip() != '```':
                code_lines.append(lines[i].rstrip('\n'))
                i += 1
            # Skip the closing ```
            i += 1
            
            # Add as code block
            code_text = '\n'.join(code_lines)
            add_code_block(doc, code_text)
            continue
        
        # Handle table rows
        if line.strip().startswith('|') and line.strip().endswith('|'):
            # Collect table rows
            table_rows = []
            while i < len(lines) and lines[i].strip().startswith('|') and lines[i].strip().endswith('|'):
                table_rows.append(lines[i].rstrip('\n'))
                i += 1
            
            # Skip the separator row if it exists (the row with ---|---|---)
            if i < len(lines) and re.match(r'^\s*\|?\s*:?\-+:\?\s*(\|\s*:?\-+:\?\s*)+\|?\s*$', lines[i]):
                i += 1  # Skip separator
            
            if table_rows:
                # Parse the table
                num_cols = len(table_rows[0].strip('|').split('|'))
                table = doc.add_table(rows=len(table_rows), cols=num_cols)
                table.style = 'Table Grid'
                
                for row_idx, row_content in enumerate(table_rows):
                    cells = row_content.strip('|').split('|')
                    for col_idx, cell_content in enumerate(cells):
                        if col_idx < num_cols:  # Safety check
                            cell = table.cell(row_idx, col_idx)
                            cell.text = cell_content.strip()
                            # Remove extra spaces from markdown table formatting
                            cell.text = cell.text.strip()
                
                set_table_borders(table)
                # Add a paragraph after the table for spacing
                doc.add_paragraph()
                continue
        
        # Handle regular paragraphs
        if line.strip() == '':
            # Empty line - add a paragraph break
            doc.add_paragraph()
            i += 1
            continue
        
        # Regular text paragraph
        p = doc.add_paragraph(line)
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY  # Justified text for legal documents
        i += 1
    
    # Save the document
    doc.save(docx_path)
    print(f"Word document saved to: {docx_path}")

if __name__ == "__main__":
    md_file = os.path.join(os.path.dirname(__file__), "..", "docs", "data", "01-estructurado", "proforma-contrato-marco.md")
    docx_file = os.path.join(os.path.dirname(__file__), "..", "docs", "data", "01-estructurado", "proforma-contrato-marco.docx")
    
    process_markdown_to_word(md_file, docx_file)