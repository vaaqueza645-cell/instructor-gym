import test from 'node:test';
import assert from 'node:assert/strict';
import { EJERCICIOS, POR_ID, EQUIPO, GRUPOS } from '../js/ejercicios.js';
import { ANIMS } from '../js/figura.js';
import * as I from '../js/instructor.js';

const base = { objetivo: 'musculo', nivel: 1, dias: [1, 3, 5], equipo: [], molestias: [], inicio: Date.now() };
const subconjuntos = a => a.reduce((s, x) => [...s, ...s.map(y => [...y, x])], [[]]);

test('la biblioteca es consistente', () => {
  assert.equal(new Set(EJERCICIOS.map(e => e.id)).size, EJERCICIOS.length);
  for (const e of EJERCICIOS) {
    assert.ok(ANIMS[e.anim], `${e.id}: falta animación ${e.anim}`);
    assert.ok(GRUPOS[e.g], e.id); assert.ok(e.pasos.length >= 1 && e.tip, e.id);
    e.eq.forEach(q => assert.ok(EQUIPO[q], `${e.id}: equipo ${q}`));
  }
});

test('toda combinación de perfil produce una rutina válida', () => {
  let n = 0, desv = [];
  for (const objetivo of Object.keys(I.OBJETIVOS)) for (const nivel of [1, 2, 3]) for (const nd of [1, 2, 3, 4, 5, 6, 7])
    for (const molestias of subconjuntos(Object.keys(I.MOLESTIAS))) for (const [lugar, equipo] of [['gym', []], ['casa', []], ['casa', ['mancuernas', 'banda']], ['casa', ['barraDom', 'kettlebell']]])
      for (const minutos of [20, 30, 45, 60, 75]) {
        const p = { ...base, objetivo, nivel, molestias, equipo, dias: Array.from({ length: nd }, (_, i) => i) };
        for (let indice = 0; indice < I.repartoDe(p).length; indice++) {
          const s = I.armarSesion(p, { lugar, minutos, indice }); n++;
          const f = s.items.filter(i => i.tipo === 'fuerza'), ids = f.map(i => i.id), caso = JSON.stringify({ objetivo, nivel, nd, molestias, lugar, equipo, minutos, indice, ids });
          assert.ok(f.length >= 2, 'muy pocos ejercicios ' + caso);
          assert.equal(new Set(ids).size, ids.length, 'repetidos ' + caso);
          const eq = I.equipoDisponible(p, lugar);
          s.items.forEach(i => { assert.ok(I.puedeHacer(POR_ID[i.id], eq, p), 'no apto ' + i.id + caso); assert.ok(POR_ID[i.id].nivel <= nivel); assert.ok(i.sets >= 1 && (i.seg || i.rep)); });
          desv.push([I.minutosDe(s.items) - minutos, caso]);
        }
      }
  desv.sort((a, b) => a[0] - b[0]);
  console.log(n, 'rutinas. Desvío min/max:', desv[0], desv.at(-1));
  console.log('más de 5 min por encima:', desv.filter(d => d[0] > 5).length);
  assert.ok(desv.at(-1)[0] <= 8);
});

const it = { id: 'press-banca', tipo: 'fuerza', sets: 3, rep: [8, 12], seg: 0, desc: 90, slot: 'empujeH' };
const h = (logs, esfuerzo, x = {}) => ({ fecha: 1, items: [{ id: 'press-banca', sets: 3, logs, esfuerzo }], ...x });
const s3 = (w, ...r) => r.map(x => ({ w, r: x }));
test('progresión', () => {
  const p = { ...base, nivel: 2 };
  assert.equal(I.sugerir(it, [], p).w, 20);
  assert.equal(I.sugerir(it, [h(s3(50, 12, 12, 12), 'bien')], p).w, 52.5);
  assert.equal(I.sugerir(it, [h(s3(50, 12, 12, 12), 'duro')], p).w, 50);
  assert.equal(I.sugerir(it, [h(s3(50, 10, 9, 8), 'bien')], p).w, 50);
  assert.equal(I.sugerir(it, [h(s3(50, 6, 6, 5), 'duro'), h(s3(50, 7, 6, 5), 'duro')], p).w, 45);
  assert.equal(I.sugerir(it, [h(s3(50, 12, 12, 12), 'bien'), h(s3(42.5, 8, 8, 8), 'facil', { descarga: true })], p).w, 52.5, 'ignora la semana suave');
  assert.equal(I.sugerir(it, [h(s3(50, 12), 'bien')], p).w, 50, 'una sola serie no basta para subir');
});
test('discos por lado', () => {
  assert.deepEqual(I.discosPorLado(62.5, 20).discos, [20, 1.25]);
  assert.equal(I.discosPorLado(15, 20), null);
  assert.deepEqual(I.discosPorLado(135, 45, 'lb').discos, [45]);
});
test('racha semanal', () => {
  const hoy = new Date(2026, 11, 16, 12).getTime(), d = n => ({ fecha: hoy - n * 864e5, items: [] });
  assert.equal(I.racha([d(15), d(14), d(8), d(7), d(0)], 2, hoy), 2);
  assert.equal(I.racha([], 2, hoy), 0);
});
test('sesiones rápidas', () => {
  for (const nivel of [1, 2, 3]) for (const molestias of subconjuntos(Object.keys(I.MOLESTIAS))) for (const t of Object.keys(I.RAPIDAS)) {
    const s = I.armarRapida(t, { ...base, nivel, molestias }, 3);
    assert.ok(s.items.length >= 4, t); assert.equal(new Set(s.items.map(i => i.id)).size, s.items.length, t + molestias);
    if (nivel === 1 && !molestias.length) console.log(t, I.minutosDe(s.items), 'min', s.items.map(i => i.id).join(' '));
  }
});
test('todas las figuras se dibujan', async () => {
  const { figura, posturas, ponerGenero } = await import('../js/figura.js');
  for (const g of ['mujer', 'hombre']) { ponerGenero(g); for (const a of Object.keys(ANIMS)) for (let cual = 0; cual < ANIMS[a].p.length; cual++) assert.doesNotMatch(figura(a, { sec: ['Glúteos', 'Abdomen'], cual, guia: true }), /NaN|undefined|Infinity/, a); }
  for (const e of EJERCICIOS) assert.ok(ANIMS[e.anim] && posturas(e.anim).every(i => ANIMS[e.anim].p[i]), e.id);
});
test('cada ejercicio tiene una explicación completa', async () => {
  const { explicar } = await import('../js/explica.js');
  for (const e of EJERCICIOS) {
    const x = explicar(e);
    for (const k of ['para', 'ini', 'resp', 'ritmo', 'siente']) assert.ok(x[k]?.length > 5, `${e.id}: falta ${k}`);
    assert.ok(x.mov.length >= 3, e.id); assert.equal(x.fix.length, e.err.length, `${e.id}: cada error necesita su corrección`);
    for (const k of ['facil', 'dificil']) if (x[k]) assert.ok(POR_ID[x[k]] && x[k] !== e.id, `${e.id}: ${k}`);
  }
});

test('la zona elegida cambia la rutina sin romperla', () => {
  const zonas = { gluteos: ['gluteo', 'femoral', 'bisagra'], torso: ['empujeH', 'apertura', 'lateral', 'empujeV', 'triceps', 'biceps'], espalda: ['jalonH', 'jalonV', 'posterior'], abdomen: ['core'] };
  const opuesto = { gluteos: ['empujeH', 'empujeV', 'jalonH', 'jalonV'], torso: ['sentadilla', 'bisagra', 'zancada'], espalda: ['sentadilla', 'empujeH', 'empujeV'], abdomen: ['sentadilla', 'empujeH', 'jalonH', 'jalonV'] };
  let maxMin = 0;
  const semana = (p, o) => I.repartoDe(p).flatMap((_, indice) => {
    const s = I.armarSesion(p, { ...o, indice }), f = s.items.filter(i => i.tipo === 'fuerza'), ids = f.map(i => i.id), eq = I.equipoDisponible(p, o.lugar);
    assert.ok(f.length >= 2); assert.equal(new Set(ids).size, ids.length);
    f.forEach(i => { assert.ok(I.puedeHacer(POR_ID[i.id], eq, p)); assert.ok(POR_ID[i.id].nivel <= p.nivel); });
    maxMin = Math.max(maxMin, I.minutosDe(s.items) - o.minutos);
    return f;
  });
  const series = (l, slots) => l.filter(i => slots.includes(POR_ID[i.id].slot)).reduce((a, i) => a + i.sets, 0);
  const flojos = []; let casos = 0;
  for (const enfoque of Object.keys(zonas)) for (const objetivo of Object.keys(I.OBJETIVOS)) for (const nivel of [1, 2, 3]) for (const nd of [1, 2, 3, 4, 5, 6, 7])
    for (const molestias of subconjuntos(Object.keys(I.MOLESTIAS))) for (const [lugar, equipo] of [['gym', []], ['casa', []], ['casa', ['mancuernas', 'banda']]]) for (const minutos of [20, 30, 45, 60, 75]) {
      const p = { ...base, objetivo, nivel, molestias, equipo, dias: Array.from({ length: nd }, (_, i) => i) }, o = { lugar, minutos };
      const antes = semana(p, o), des = semana({ ...p, enfoque }, o), n = I.repartoDe({ ...p, enfoque }).length;
      const a = series(antes, zonas[enfoque]), b = series(des, zonas[enfoque]);
      if (!molestias.length && minutos >= 45) { casos++; if (b <= a) flojos.push([enfoque, objetivo, nivel, nd, lugar, equipo.length, minutos, a, b].join(' ')); assert.ok(series(des, opuesto[enfoque]) > 0, 'abandona el resto del cuerpo'); }
    }
  console.log('desvío máx con zona:', maxMin, 'min. Sin aumento:', flojos.length, 'de', casos);
  assert.ok(flojos.length < casos * 0.08, flojos.slice(0, 10).join('\n'));
  assert.ok(maxMin <= 8);
});
test('el género ajusta los pesos de inicio y no toca lo registrado', () => {
  const uno = (id, genero, nivel = 1) => I.pesoInicial(POR_ID[id], { ...base, nivel, genero });
  for (const e of EJERCICIOS) for (const nivel of [1, 2, 3]) {
    const [m, hh, x] = ['mujer', 'hombre', undefined].map(g => uno(e.id, g, nivel));
    assert.ok([m, hh, x].every(v => Number.isFinite(v) && v >= 0), e.id); assert.ok(m <= hh, e.id);
  }
  assert.equal(uno('elev-lateral', 'mujer'), 2); assert.equal(uno('elev-lateral', 'hombre'), 4); assert.equal(uno('elev-lateral'), 4);
  const p = { ...base, nivel: 2, genero: 'mujer' };
  assert.equal(I.sugerir(it, [h(s3(50, 12, 12, 12), 'bien')], p).w, 52.5, 'con historial manda lo registrado');
});
