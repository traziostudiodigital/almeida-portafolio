const fs = require('fs');
const path = require('path');

if (!process.argv[2]) {
  console.error('Error: falta el nombre del proyecto. Uso: node tools/scope.js <nombre>. Proyectos disponibles: web, cotizador, scripts');
  process.exit(1);
}

function getProjectScope(projectName) {
  const configPath = path.join(__dirname, '../project.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  if (!config.proyectos[projectName]) {
    console.error(`Error: Proyecto "${projectName}" no encontrado en project.json.`);
    console.error(`Proyectos disponibles: ${Object.keys(config.proyectos).join(', ')}`);
    process.exit(1);
  }

  return config.proyectos[projectName];
}

if (require.main === module) {
  const scope = getProjectScope(process.argv[2]);
  console.log(JSON.stringify(scope));
}

module.exports = { getProjectScope };
