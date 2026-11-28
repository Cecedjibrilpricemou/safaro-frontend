// Récupère la spécification OpenAPI du backend lancé en local puis régénère le
// client typé (projects/api-client). Usage : `npm run api:pull`
// (variable SAFARO_API_URL pour une autre adresse que http://localhost:3000).
// La route /docs/openapi.json n'existe pas en production côté backend.
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const apiUrl = (process.env.SAFARO_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const target = 'projects/api-client/spec/openapi.json';

const response = await fetch(`${apiUrl}/docs/openapi.json`);
if (!response.ok) {
  console.error(`Échec de la récupération de ${apiUrl}/docs/openapi.json : HTTP ${response.status}`);
  process.exit(1);
}

const spec = await response.json();
writeFileSync(target, `${JSON.stringify(spec, null, 2)}\n`);
console.warn(`Spécification enregistrée dans ${target} (${Object.keys(spec.paths ?? {}).length} chemins).`);

execSync('npm run api:generate', { stdio: 'inherit' });
