import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular, actual } from '../herramientas/version.mjs';
test('sw.js tiene la versión del contenido actual', () => assert.equal(actual, calcular(), 'Ejecuta: npm run version'));
