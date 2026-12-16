// Pone en sw.js una versión calculada del contenido. Ejecútalo con "npm run version" antes de publicar.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const raiz = new URL('../', import.meta.url), sw = readFileSync(new URL('sw.js', raiz), 'utf8');
const archivos = [...sw.match(/ARCHIVOS = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]).filter(a => a !== './');
export const calcular = () => { const h = createHash('sha256'); archivos.forEach(a => h.update(readFileSync(new URL(a, raiz)))); h.update(sw.replace(/VERSION = '[^']*'/, '')); return h.digest('hex').slice(0, 10); };
export const actual = sw.match(/VERSION = '([^']*)'/)[1];
if (process.argv[1]?.endsWith('version.mjs')) { writeFileSync(new URL('sw.js', raiz), sw.replace(/VERSION = '[^']*'/, `VERSION = '${calcular()}'`)); console.log('Versión', calcular()); }
