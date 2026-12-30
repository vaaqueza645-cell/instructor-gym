import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { calcular, actual } from '../herramientas/version.mjs';
test('sw.js tiene la versión del contenido actual', () => assert.equal(actual, calcular(), 'Ejecuta: npm run version'));
test('todos los archivos de la app se guardan para usarla sin internet', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), js = new URL('../js/', import.meta.url), hay = readdirSync(js);
  for (const f of hay) { assert.ok(sw.includes(`'js/${f}'`), f); for (const [, m] of readFileSync(new URL(f, js), 'utf8').matchAll(/from '\.\/([\w.]+)'/g)) assert.ok(hay.includes(m), `${f} pide ${m}`); }
  for (const [, m] of sw.matchAll(/'(js\/[\w.]+)'/g)) assert.ok(hay.includes(m.slice(3)), `${m} ya no existe`);
});
