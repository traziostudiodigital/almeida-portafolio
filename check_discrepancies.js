// Check discrepancies between titulos.csv seccion_id and matriz-temas.csv padre_id

const fs = require('fs');

// Read titulos.csv
const titulos = {};
const titulosContent = fs.readFileSync('docs/data/02-entrevista-blog/blog-conceptual/matriz/titulos.csv', 'utf-8');
const titulosLines = titulosContent.trim().split('\n');
titulosLines.forEach((line, i) => {
    if (i === 0) return; // skip header
    const parts = line.split(',');
    // Handle quoted fields - simple approach
    const tituloId = parts[0].trim().replace(/"/g, '');
    let seccionId, temaId;
    // Find seccion_id and tema_id by position (column 8 and 5 respectively, 0-indexed)
    // Columns: titulo_id,titulo,origen,tipo,tema_id,caso_id,semaforo,estado,seccion_id
    // We need to parse properly
    const csvLine = line;
    // Simple parsing - find fields after first comma
    const rest = csvLine.substring(csvLine.indexOf(',') + 1);
    // Column positions: 
    // 0:titulo_id, 1:titulo, 2:origen, 3:tipo, 4:tema_id, 5:caso_id, 6:semaforo, 7:estado, 8:seccion_id
    const fields = [];
    let current = '';
    let inQuotes = false;
    for (let j = 0; j < rest.length; j++) {
        if (rest[j] === '"') inQuotes = !inQuotes;
        if (rest[j] === ',' && !inQuotes) {
            fields.push(current);
            current = '';
        } else {
            current += rest[j];
        }
    }
    fields.push(current);
    
    if (fields.length >= 9) {
        seccionId = fields[8].trim().replace(/"/g, '');
        temaId = fields[4].trim().replace(/"/g, '');
    }
    
    titulos[tituloId] = { seccionId, temaId };
});

// Read matriz-temas.csv
const temasPadre = {};
const temasContent = fs.readFileSync('docs/data/02-entrevista-blog/blog-conceptual/matriz/matriz-temas.csv', 'utf-8');
const temaLines = temasContent.trim().split('\n');
temaLines.forEach((line, i) => {
    if (i === 0) return; // skip header
    const parts = line.split(',');
    let temaId = '';
    let padreId = '';
    let inQuotes = false;
    let current = '';
    for (let j = 0; j < line.length; j++) {
        if (line[j] === '"') inQuotes = !inQuotes;
        if (line[j] === ',' && !inQuotes) {
            if (!temaId) temaId = current.trim();
            else if (!padreId) padreId = current.trim();
            current = '';
        } else {
            current += line[j];
        }
    }
    if (!padreId) padreId = current.trim();
    
    if (temaId && padreId) {
        temasPadre[temaId] = padreId;
    }
});

// Check discrepancies
const discrepancies = [];
for (const [tid, data] of Object.entries(titulos)) {
    const padre = temasPadre[data.temaId] || 'N/A';
    const seccion = data.seccionId;
    if (padre !== seccion) {
        discrepancies.push(`${tid}: seccion_id=${seccion}, tema=${data.temaId}, padre_id=${padre} -> DIFFERENT`);
    } else {
        discrepancies.push(`${tid}: seccion_id=${seccion}, tema=${data.temaId}, padre_id=${padre} -> OK`);
    }
}

// Output
console.log('=== Títulos donde seccion_id != padre_id del tema ===');
discrepancies.filter(d => d.includes('DIFFERENT')).forEach(d => console.log(d));
console.log('\n=== Total discrepancies:', discrepancies.length);

const okCount = discrepancies.filter(d => d.includes('OK')).length;
console.log('OK count:', okCount);
console.log('Diff count:', discrepancies.length - okCount);

// Write results
fs.writeFileSync('discrepancies_full.txt', discrepancies.join('\n'), 'utf-8');