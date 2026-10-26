const { execSync } = require('child_process');
const path = require('path');
const { getProjectScope } = require('./scope');

const projectName = process.argv[2];
const project = getProjectScope(projectName);

if (projectName === 'web') {
  console.log('Ejecutando QA pre-build...');
  execSync('node tools/qa-check.js web', { stdio: 'inherit' });
}

if (project.build) {
  console.log(`Ejecutando build: ${project.build}`);
  execSync(project.build, { stdio: 'inherit' });
} else {
  console.log(`El proyecto "${projectName}" no tiene paso de build configurado.`);
}
