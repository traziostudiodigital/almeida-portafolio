const fs = require('fs');
const path = require('path');
const { getProjectScope } = require('./scope');

const project = getProjectScope(process.argv[2]);
const scopePath = path.join(__dirname, '..', project.scope);
const COMPONENTES_DIR = path.join(scopePath, 'componentes');
const PLANTILLAS_DIR = path.join(scopePath, 'plantillas');

// NOTA DE ARQUITECTURA: Este análisis audita EXCLUSIVAMENTE el grafo de @@include entre plantillas/ y componentes/.
// NO audita CSS ni clases dinámicas para evitar falsos positivos.

const plantillas = fs.readdirSync(PLANTILLAS_DIR);
const componentes = fs.readdirSync(COMPONENTES_DIR);
const usados = new Set();

plantillas.forEach(file => {
  const content = fs.readFileSync(path.join(PLANTILLAS_DIR, file), 'utf8');
  const matches = content.matchAll(/@@include\(\s*([^\s,\)]+)/g);
  for (const match of matches) {
    usados.add(match[1]);
  }
});

componentes.forEach(comp => {
  if (!usados.has(comp)) {
    console.log(`Componente huérfano detectado: ${comp}`);
  }
});
