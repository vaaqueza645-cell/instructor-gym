import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as AV from '../js/avatar.js';
import { POSES } from '../js/escena3d.js';

const DIA = 864e5, LUN = new Date(2026, 11, 21, 18).getTime(), perfil = { dias: [1, 2, 4, 5] };
const it = (n, r = 10, sets = 4) => ({ id: 'x', sets, rep: [8, 12], logs: Array.from({ length: n }, () => ({ w: 20, r })) });
const ses = (n, { r = 10, min = 45, fecha = LUN, ...m } = {}) => ({ id: fecha, fecha, min, rapida: false, items: [it(n, r)], ...m });
const paga = (reg, o = {}) => AV.monedasDe(reg, { previas: [], plan: 16, perfil, ...o }).total;

test('entrenar mejor da más monedas', () => {
  assert.equal(paga(ses(16)), AV.MAXIMO);
  assert.ok(paga(ses(16)) > paga(ses(12)) && paga(ses(12)) > paga(ses(8)) && paga(ses(8)) > paga(ses(2)), 'más series, más monedas');
  assert.ok(paga(ses(16)) > paga(ses(16, { r: 5 })), 'llegar a las repeticiones da más');
  assert.equal(paga(ses(16), { records: 2 }) - paga(ses(16)), 30);
  assert.equal(paga(ses(16), { records: 9 }) - paga(ses(16)), 45);
});
test('completar la semana y la racha dan un premio, una sola vez por semana', () => {
  const previas = [0, 1, 3].map(d => ses(16, { fecha: LUN + d * DIA })), vie = ses(16, { fecha: LUN + 4 * DIA }), x = AV.monedasDe(vie, { previas, plan: 16, perfil });
  assert.equal(x.total, AV.MAXIMO + 100); assert.equal(x.sem, true);
  const antes = [0, 1, 3, 4].map(d => ses(16, { fecha: LUN + (d - 7) * DIA }));
  assert.equal(paga(vie, { previas: [...antes, ...previas] }), AV.MAXIMO + 110);
  assert.equal(paga(ses(16, { fecha: LUN + 3 * DIA }), { previas: [ses(16, { sem: true }), ses(16, { fecha: LUN + DIA })], perfil: { dias: [1, 2, 4] } }), AV.MAXIMO, 'cambiar los días no la paga dos veces');
});
test('no conviene hacer trampa ni entrenar de más', () => {
  assert.ok(paga(ses(16, { min: 2 })) < 40, 'marcar todo en dos minutos casi no paga');
  assert.equal(paga(ses(16, { fecha: LUN + 3600e3 }), { previas: [ses(16)] }), 10, 'segunda sesión del día');
  const sem = l => ({ previas: l.map(d => ses(16, { fecha: LUN + d * DIA })) });
  assert.equal(paga(ses(16, { fecha: LUN + 5 * DIA }), sem([0, 1, 3, 4])), AV.MAXIMO, 'un día extra sí se paga');
  assert.equal(paga(ses(16, { fecha: LUN + 6 * DIA }), sem([0, 1, 3, 4, 5])), 10, 'el segundo día extra casi no');
  const corta = ses(4, { rapida: true }); assert.equal(paga(corta), 15); assert.equal(paga(ses(4, { rapida: true, fecha: LUN + 1 }), { previas: [corta] }), 0);
});
test('la tienda es consistente', () => {
  const ids = AV.TIENDA.map(x => x.id), zonas = AV.RUBROS.flatMap(r => r[2]);
  assert.equal(new Set(ids).size, ids.length);
  for (const x of AV.TIENDA) {
    assert.ok(zonas.includes(x.s) && x.n, x.id); assert.ok(Number.isInteger(x.p) && x.p >= 0 && x.p % 10 === 0, x.id);
    if (x.premio) assert.ok(AV.PREMIOS[x.premio] && !x.p, x.id);
    if (x.s === 'pose') assert.ok(POSES.includes(x.id), `falta la pose ${x.id}`); else assert.ok(x.col.every(c => AV.COLORES[c]), x.id);
  }
  for (const z of AV.FIJOS) assert.ok(AV.tiene(AV.nuevo(), AV.nuevo().puesto[z]), z);
  for (const c of [...AV.UN_COLOR, ...AV.SIN_COLOR]) assert.ok(AV.PRENDA[c], c);
});
test('comprar, ponerse y quitarse ropa', () => {
  const a = AV.nuevo(); a.monedas = 260;
  assert.equal(AV.comprar(a, 'capa'), false); assert.equal(AV.comprar(a, 'corona'), false); assert.equal(a.monedas, 260);
  assert.equal(AV.comprar(a, 'gorra'), true); assert.equal(a.monedas, 10); assert.equal(a.puesto.cabeza, 'gorra'); assert.equal(AV.comprar(a, 'gorra'), false);
  AV.quitar(a, 'cabeza'); assert.equal(a.puesto.cabeza, undefined); AV.quitar(a, 'arriba'); assert.equal(a.puesto.arriba, 'polo');
  AV.poner(a, 'capa'); assert.equal(a.puesto.espalda, undefined, 'no se pone lo que no tiene');
  assert.equal(AV.aspecto(a, 'mujer', { espalda: 'capa' }).puesto.espalda, 'capa'); assert.equal(a.puesto.espalda, undefined, 'probar no es comprar');
  assert.equal(AV.aspecto(a, 'mujer').cuerpo, 'M'); assert.equal(AV.aspecto(a, 'hombre').cuerpo, 'H');
});
test('una armadura completa sale más barata y no cobra lo que ya tienes', () => {
  for (const c of AV.CONJUNTOS) {
    const a = AV.nuevo(), todo = c.piezas.reduce((n, x) => n + x.p, 0), p = AV.precioDe(a, c.id); assert.ok(p < todo && p >= todo * 0.84 && p % 10 === 0, c.id); assert.equal(new Set(c.piezas.map(x => x.s)).size, 5);
    a.monedas = p - 1; assert.equal(AV.comprarConjunto(a, c.id), false); assert.deepEqual(a.tengo, []);
    a.monedas = p; assert.equal(AV.comprarConjunto(a, c.id), true); assert.equal(a.monedas, 0); assert.ok(c.piezas.every(x => a.puesto[x.s] === x.id)); assert.equal(AV.comprarConjunto(a, c.id), false); assert.equal(AV.precioDe(a, c.id), 0);
    const b = AV.nuevo(); b.tengo = c.piezas.slice(1).map(x => x.id); assert.equal(AV.precioDe(b, c.id), c.piezas[0].p); assert.deepEqual(AV.validar(a).puesto, a.puesto);
  }
});
test('quien ya entrenaba empieza con sus monedas', () => {
  const h = [ses(16), ses(4, { rapida: true })], a = AV.estrenar(h); assert.equal(a.monedas, AV.REGALO + 95); assert.deepEqual(h.map(x => x.monedas), [80, 15]);
});
test('una copia dañada no rompe el avatar', () => {
  assert.equal(AV.validar(undefined), null);
  const a = AV.validar({ monedas: -5, tengo: ['gorra', 'nada', 'gorra'], puesto: { cabeza: 'gorra', arriba: 'galaxia', cara: 'gorra' }, col: { gorra: [99, 3], nada: [1, 1] }, piel: 'x', pelo: 'raro', pagos: { '2026-12-01': 1, mal: 1 } });
  assert.deepEqual([a.monedas, a.tengo, a.puesto.cabeza, a.puesto.arriba, a.puesto.cara, a.col, a.piel, a.pelo, a.pagos], [0, ['gorra'], 'gorra', 'polo', undefined, { gorra: [0, 3] }, 2, '', { '2026-12-01': 1 }]);
  assert.deepEqual(AV.validar(JSON.parse(JSON.stringify(AV.nuevo()))), AV.nuevo());
});
test('los premios se ganan una vez', () => {
  const S = { avatar: AV.nuevo(), perfil: { dias: [1, 3] }, historial: Array.from({ length: 25 }, (_, i) => ses(16, { fecha: Date.now() - (300 + i * 20) * DIA })) };
  assert.deepEqual(AV.premiosGanados(S), ['medalla']); S.avatar.tengo.push('medalla'); assert.deepEqual(AV.premiosGanados(S), []);
});
test('todos los archivos de la app se guardan para usarla sin internet', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of ['app', 'avatar', 'ropa3d', 'vista3d', 'cuerpo3d', 'escena3d']) for (const [, m] of readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8').matchAll(/from '\.\/([\w.]+)'/g)) assert.ok(sw.includes(`'js/${m}'`), m);
});
