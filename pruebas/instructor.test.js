import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
test('cada día es distinto y la semana trabaja todo el cuerpo', () => {
  const CLAVES = ['pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'abdomen', 'gluteos', 'cuadriceps', 'femoral'];
  for (const nivel of [1, 2, 3]) for (const enfoque of Object.keys(I.ENFOQUES)) for (const nd of [1, 2, 3, 4, 5, 6, 7]) for (const [lugar, equipo] of [['gym', []], ['casa', ['mancuernas', 'banda']], ['casa', []]]) {
    const p = { ...base, genero: I.ENFOQUES[enfoque].solo, nivel, enfoque, equipo, dias: Array.from({ length: nd }, (_, i) => i) }, n = I.repartoDe(p).length, caso = JSON.stringify({ nivel, enfoque, nd, lugar, equipo });
    const vuelta = v => Array.from({ length: n }, (_, i) => I.armarSesion(p, { lugar, minutos: 45, indice: v * n + i })), s = vuelta(0), ids = s.map(x => x.items.filter(i => i.tipo === 'fuerza').map(i => i.id));
    assert.equal(new Set(s.map(x => x.nombre)).size, n, 'nombres repetidos ' + caso);
    for (let i = 1; i < n; i++) assert.ok(ids[i].filter(x => ids[i - 1].includes(x)).length <= (lugar === 'gym' ? 1 : 3), 'dos días seguidos iguales ' + caso + ids[i - 1] + ' | ' + ids[i]);
    if (lugar === 'gym') assert.ok(new Set(ids.flat()).size / ids.flat().length > 0.72, 'poca variedad ' + caso);
    const w = I.trabajo(s.map(x => ({ fecha: 1, items: x.items.map(i => ({ ...i, logs: Array(i.sets).fill({}) })) })));
    for (const k of CLAVES) assert.ok(w[k].series >= (enfoque === 'equilibrado' && lugar === 'gym' ? 3 : 1), `${k} casi no se trabaja (${w[k].series}) ${caso}`);
    // en la vuelta siguiente se mantienen los dos principales y cambia parte del resto
    const b = vuelta(1).map(x => x.items.filter(i => i.tipo === 'fuerza').map(i => i.id)); assert.ok(b.every((l, i) => s[i].suave || l[0] === ids[i][0] && l[1] === ids[i][1]), 'cambian los principales ' + caso);
    if (lugar === 'gym') assert.notDeepEqual(b, ids, 'todas las semanas iguales ' + caso);
  }
});
test('usar siempre un reemplazo se respeta en todos los días', () => {
  const p = { ...base, cambios: {} }, o = { lugar: 'gym', minutos: 45, indice: 0 }, a = I.armarSesion(p, o).items.find(i => i.de), otro = I.alternativas(a.id, p, 'gym', I.armarSesion(p, o).items.map(i => i.id))[0];
  const q = { ...p, cambios: { ['gym:' + a.de]: otro.id } }; assert.ok(I.armarSesion(q, o).items.some(i => i.id === otro.id && i.de === a.de)); assert.ok(!I.armarSesion(q, o).items.some(i => i.id === a.id));
  const x = I.armarSesion(p, o); x.items.pop(); x.items[0].id = 'z'; assert.notEqual(I.armarSesion(p, o).items[0].id, 'z', 'la sesión guardada no se altera');
});
test('la agenda dice qué toca cada día', () => {
  const jueves = new Date(2026, 11, 17, 10).getTime(), ver = (dias, i, o) => I.agenda(dias, i, { ahora: jueves, ...o });
  const a = ver([1, 3, 5], 4);
  assert.deepEqual(a.map(x => x.d), [4, 5, 6, 0, 1, 2, 3]);
  assert.deepEqual(a.map(x => x.indice), [null, 4, null, null, 5, null, 6]);
  assert.equal(ver([4], 2)[0].indice, 2); // hoy toca
  const b = ver([4], 3, { hecho: true }); // ya entrenó hoy: la siguiente es el otro jueves
  assert.equal(b[0].d, 5); assert.equal(b[6].indice, 3); assert.equal(new Date(b[6].t).getDate(), 24);
  for (let n = 1; n <= 7; n++) for (const hecho of [false, true]) {
    const dias = [0, 1, 2, 3, 4, 5, 6].slice(0, n), l = ver(dias, 1, { hecho });
    assert.equal(new Set(l.map(x => x.d)).size, 7); assert.deepEqual(l.filter(x => x.toca).map(x => x.indice), Array.from({ length: n }, (_, i) => i + 1));
  }
});
test('el personaje cuenta bien el trabajo de cada músculo', () => {
  const t0 = new Date(2026, 11, 14, 9).getTime(), ses = (t, id, n) => ({ fecha: t, items: [{ id, sets: n, logs: Array.from({ length: n }, () => ({ w: 20, r: 10 })) }] });
  const r = I.trabajo([ses(t0, 'press-banca', 4), ses(t0 - 8 * 864e5, 'press-banca', 3)], t0 - 1000);
  assert.equal(r.pecho.series, 4); assert.ok(r.pecho.principal); assert.deepEqual(r.pecho.dias, [1]);
  assert.equal(r.triceps.series, 2, 'si solo ayuda cuenta la mitad'); assert.ok(!r.triceps.principal); assert.equal(r.pantorrillas.series, 0);
  assert.equal(I.trabajo([ses(t0, 'press-banca', 4), ses(t0 - 8 * 864e5, 'press-banca', 3)]).pecho.series, 7);
  assert.equal(I.crecimiento(0), 0); assert.ok(I.crecimiento(30) > 0.3 && I.crecimiento(30) < 0.5 && I.crecimiento(1e4) <= 1);
  for (const e of EJERCICIOS) if (e.g !== 'movilidad') assert.ok(Object.keys(I.zonasDe(e)).length, `${e.id}: no pinta ningún músculo`);
  for (const k in I.ZONAS) assert.ok(EJERCICIOS.some(e => e.g !== 'movilidad' && I.zonasDe(e)[k] === 1), `${k}: ningún ejercicio lo trabaja`);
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
test('el movimiento respeta el cuerpo humano', async () => {
  const { figura, momento, ANIM_FASES, ponerGenero } = await import('../js/figura.js'); ponerGenero('hombre');
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), N = 40;
  for (const a of new Set(EJERCICIOS.map(e => e.anim))) {
    const an = ANIMS[a]; let ant, torso, ult = 0;
    for (let i = 0; i <= N; i++) {
      const q = momento(a, i / N), p = q.p;
      for (const k in q) if (Array.isArray(q[k])) assert.ok(q[k].every(Number.isFinite), `${a}: ${k}`);
      assert.ok(q.m[1] < 148, `${a}: la mano atraviesa el piso`);
      if (!p.frente) { const L = d(p.h, p.s); assert.ok(L > 39 && L < 46.5, `${a}: el torso mide ${L}`); if (torso) assert.ok(Math.abs(L - torso) < 1.5, `${a}: el torso se estira`); torso = L; }
      if (ant && !an.ciclo) for (const k of ['m', 'f', 'h', 's']) assert.ok(d(q[k], ant[k]) < 9, `${a}: ${k} da un salto`);
      // el codo se abre o se cierra en un solo sentido: no se dobla a mitad de camino
      if (ant && an.p.length === 2 && !p.frente) { const c = d(p.s, q.m) - d(ant.p.s, ant.m); if (Math.abs(c) > 0.2) { assert.ok(!ult || Math.sign(c) === ult, `${a}: el codo se dobla a mitad del movimiento`); ult = Math.sign(c); } }
      ant = q;
    }
    for (const [, d] of figura(a, { guia: true }).matchAll(/<path d="([^"]+)" class="f-fl/g)) for (const x of d.split(/[ML]/).slice(1)) assert.equal(x.split(' ').length, 2, `${a}: flecha mal trazada`);
    if (ANIM_FASES[a]) assert.equal(ANIM_FASES[a].length, an.ciclo ? an.p.length : 2, `${a}: fases`);
  }
  // brazos rectos de principio a fin en los ejercicios que los piden
  for (const a of ['elevLateral', 'jack', 'pajaros', 'separaBanda', 'angeles', 'apertura']) for (let i = 0; i <= 20; i++) { const b = momento(a, i / 20).p.br[1], L = Math.hypot(...b.fin.map((v, n) => v - b.s[n])); assert.ok(L > 40.5, `${a}: brazo doblado (${L})`); }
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

for (const zona of ['gluteos', 'torso', 'espalda', 'abdomen']) test(`la zona elegida cambia la rutina sin romperla: ${zona}`, () => {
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
  const flojos = [], razon = []; let casos = 0;
  for (const enfoque of [zona]) for (const objetivo of Object.keys(I.OBJETIVOS)) for (const nivel of [1, 2, 3]) for (const nd of [1, 2, 3, 4, 5, 6, 7])
    for (const molestias of subconjuntos(Object.keys(I.MOLESTIAS))) for (const [lugar, equipo] of [['gym', []], ['casa', []], ['casa', ['mancuernas', 'banda']]]) for (const minutos of [20, 30, 45, 60, 75]) {
      const p = { ...base, objetivo, nivel, molestias, equipo, dias: Array.from({ length: nd }, (_, i) => i) }, o = { lugar, minutos };
      const antes = semana(p, o), des = semana({ ...p, enfoque }, o), n = I.repartoDe({ ...p, enfoque }).length;
      const a = series(antes, zonas[enfoque]), b = series(des, zonas[enfoque]);
      if (!molestias.length && minutos >= 45) { casos++; razon.push([nd, enfoque, b / a]); if (b < a - 3) flojos.push([enfoque, objetivo, nivel, nd, lugar, equipo.length, minutos, a, b].join(' ')); assert.ok(series(des, opuesto[enfoque]) > 0, 'abandona el resto del cuerpo'); }
    }
  console.log('desvío máx con zona:', maxMin, 'min. Sin aumento:', flojos.length, 'de', casos);
  // Con tope de series por sesión, una zona que ya está en su máximo útil no sube más; lo que no puede es bajar
  assert.equal(flojos.length, 0, flojos.slice(0, 10).join('\n'));
  for (const z of [zona]) { const l = razon.filter(x => x[1] === z && x[0] <= 5), m = l.reduce((s, x) => s + x[2], 0) / l.length; assert.ok(m > 1.01, `${z}: priorizarla no cambia nada (${m})`); }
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

test('el personaje gana músculo sin deformarse', async () => {
  const { leer, crecido } = await import('../js/cuerpo3d.js'), b = readFileSync(new URL('../img/cuerpo.bin', import.meta.url)), d = leer(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const mus = Object.values(I.ZONAS).flatMap(z => z.m), nivel = v => Object.fromEntries(mus.map(m => [m, v]));
  for (const s of ['H', 'M']) {
    const a = d.sexo[s].pos, c = crecido(s, nivel(1)), z = crecido(s, nivel(0)), un = crecido(s, { ...nivel(0), bic: 1 }); let mx = 0, dist = 0;
    for (let i = 0; i < a.length; i += 3) { const q = Math.hypot(c.pos[i] - a[i], c.pos[i + 1] - a[i + 1], c.pos[i + 2] - a[i + 2]); assert.ok(Number.isFinite(q) && Number.isFinite(c.nor[i])); mx = Math.max(mx, q); if (Math.hypot(un.pos[i] - z.pos[i], un.pos[i + 1] - z.pos[i + 1], un.pos[i + 2] - z.pos[i + 2]) > 0.05) dist++; }
    assert.ok(mx > 1 && mx < 3.6, `${s}: crece ${mx}`); assert.ok(dist > 50 && dist < a.length / 3 * 0.12, `${s}: el bíceps mueve ${dist} puntos`);
  }
});

test('el cuerpo en 3D hace bien todos los ejercicios', async () => {
  const { leer, armar, V } = await import('../js/cuerpo3d.js'), { ANIM3, postura, escena } = await import('../js/escena3d.js');
  const b = readFileSync(new URL('../img/cuerpo.bin', import.meta.url)); leer(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const angulo = (a, c, d) => Math.acos(Math.max(-1, Math.min(1, V.pt(V.uni(V.menos(a, c)), V.uni(V.menos(d, c)))))) * 180 / Math.PI;
  for (const n of new Set(EJERCICIOS.map(e => e.anim))) {
    const an = ANIM3[n]; assert.ok(an, `falta ${n} en 3D`);
    for (const sexo of ['H', 'M']) for (let i = 0; i < (an.ciclo ? an.p.length : Math.max(1, an.p.length - 1)); i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const e = postura(an, i, t, sexo), { X, piezas } = escena(n, i, t, sexo), donde = `${n} ${sexo} ${i + t}`;
      for (const k in X) assert.ok(X[k].flat().every(Number.isFinite), `${donde}: ${k}`);
      for (const p of piezas) assert.ok([...p.M].every(Number.isFinite), `${donde}: equipo`);
      for (const l of ['D', 'I']) {
        assert.ok(X['mano' + l][1] > -3 && X['codo' + l][1] > -0.5 && X['rodilla' + l][1] > -0.5 && X['pie' + l][1] > -0.5, `${donde}: algo queda bajo el piso`);
        assert.ok(angulo(X['pelvis' + l], X['rodilla' + l], X['pie' + l]) > 24, `${donde}: rodilla imposible`); assert.ok(angulo(X['hombro' + l], X['codo' + l], X['muneca' + l]) > 14, `${donde}: codo imposible`);
        if (e.brazos[l].apoyo === 1) assert.ok(V.largo(V.menos(e.brazos[l].mano.d ? X['muneca' + l] : X['mano' + l], e.brazos[l].a)) < 5.5, `${donde}: la mano no llega a su apoyo`);
      }
    }
  }
});

const LUN = new Date(2026, 11, 21, 10).getTime(), DIA = 864e5;
const perfilDe = o => ({ ...base, vetados: [], cambios: {}, inicio: LUN, ...o });
const combinaciones = Array.from({ length: 127 }, (_, m) => [0, 1, 2, 3, 4, 5, 6].filter(d => (m + 1) >> d & 1));
// Músculos que trabajan de verdad (el ejercicio los pinta de rojo). El hombro de atrás va con la espalda, aparte del hombro de empuje
const grandes = s => new Set(s.items.filter(i => i.tipo === 'fuerza' && POR_ID[i.id].slot !== 'cardio').flatMap(i => POR_ID[i.id].slot === 'posterior' ? ['posterior'] : Object.entries(I.zonasDe(POR_ID[i.id])).filter(([k, v]) => v === 1 && !['abdomen', 'pantorrillas', 'antebrazos', 'baja', 'alta'].includes(k)).map(x => x[0])));
test('ningún músculo grande toca dos días seguidos', () => {
  for (const [genero, enfoque] of [['hombre', 'atleta'], ['hombre', 'torso'], ['hombre', 'equilibrado'], ['hombre', 'espalda'], ['hombre', 'gluteos'], ['mujer', 'gluteos'], ['mujer', 'equilibrado'], ['nodecir', 'abdomen']])
    for (const dias of combinaciones) for (const nivel of [1, 2, 3]) for (const [lugar, equipo, minutos] of [['gym', [], 45], ['gym', [], 75], ['casa', ['mancuernas', 'banda'], 45]]) {
      const p = perfilDe({ genero, enfoque, nivel, dias, equipo });
      for (let ini = 0; ini < I.repartoDe(p).length; ini++) { // da igual por qué rutina vaya la fila
        const dos = [0, 1].flatMap(v => I.agenda(dias, ini + v * dias.length, { ahora: LUN + v * 7 * DIA })).map(x => x.toca ? grandes(I.armarSesion(p, { lugar, minutos, indice: x.indice, ahora: LUN })) : new Set());
        for (let i = 1; i < dos.length; i++) for (const g of dos[i]) assert.ok(!dos[i - 1].has(g), `${g} dos días seguidos: ${JSON.stringify({ genero, enfoque, dias, nivel, lugar, minutos, ini, i })}`);
      }
    }
});
test('el plan de hombre para ganar músculo reparte bien las series', () => {
  for (const nivel of [1, 2]) for (const minutos of [45, 60]) for (const dias of [[1, 3, 5], [1, 2, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6]]) {
    const p = perfilDe({ genero: 'hombre', enfoque: 'torso', nivel, dias }), n = I.repartoDe(p).length, caso = JSON.stringify({ nivel, minutos, dias });
    const ses = Array.from({ length: n * 2 }, (_, indice) => I.armarSesion(p, { lugar: 'gym', minutos, indice, ahora: LUN })), w = I.trabajo(ses.map(s => ({ fecha: 1, items: s.items.map(i => ({ ...i, logs: Array(i.sets).fill({}) })) }))), f = k => w[k].series * dias.length / (n * 2);
    for (const k of ['pecho', 'espalda', 'cuadriceps']) assert.ok(f(k) >= 8 && f(k) <= 25, `${k}: ${f(k)} series ${caso}`);
    for (const k of ['hombros', 'biceps', 'triceps', 'femoral', 'gluteos']) assert.ok(f(k) >= 5, `${k}: ${f(k)} series ${caso}`);
    for (const s of ses) { const c = {}; for (const i of s.items) if (i.tipo === 'fuerza') { const g = { empujeH: 'pecho', apertura: 'pecho', jalonH: 'espalda', jalonV: 'espalda' }[POR_ID[i.id].slot] || POR_ID[i.id].slot; c[g] = (c[g] || 0) + i.sets; } for (const g in c) assert.ok(c[g] <= 12, `${g}: ${c[g]} series en una sesión ${caso}`); }
  }
});
test('el cuerpo atlético es solo de hombres y entrena lo que da esa forma', () => {
  assert.equal(I.GENEROS.hombre.enfoque, 'atleta');
  assert.deepEqual(Object.keys(I.enfoquesPara('hombre')), ['atleta']); for (const g of ['mujer', 'nodecir', undefined]) assert.ok(!('atleta' in I.enfoquesPara(g)));
  const nuevos = ['curl-inclinado', 'triceps-polea-alta', 'pullover-polea'], de = (p, o) => Array.from({ length: I.repartoDe(p).length * 2 }, (_, indice) => I.armarSesion(p, { ...o, indice, ahora: LUN })).flatMap(s => s.items.filter(i => i.tipo === 'fuerza'));
  for (const genero of ['mujer', 'nodecir', 'hombre']) for (const enfoque of Object.keys(I.enfoquesPara('mujer'))) for (const dias of [[1, 4], [1, 2, 4, 5], [1, 2, 3, 4, 5, 6]]) for (const nivel of [1, 3])
    assert.ok(!de(perfilDe({ genero, enfoque, dias, nivel }), { lugar: 'gym', minutos: 60 }).some(i => nuevos.includes(i.id)), 'los demás planes no cambian');
  const inclinado = i => /inclinado/.test(i.id) && POR_ID[i.id].slot === 'empujeH', suma = (l, f) => l.filter(f).reduce((a, i) => a + i.sets, 0);
  for (const nivel of [1, 2, 3]) for (const minutos of [45, 60, 75]) for (const dias of [[1, 3, 5], [1, 2, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6]]) for (const [lugar, equipo] of [['gym', []], ['casa', ['mancuernas', 'banco']]]) {
    const p = perfilDe({ genero: 'hombre', enfoque: 'atleta', nivel, dias, equipo, minutos }), caso = JSON.stringify({ nivel, minutos, dias, lugar }), l = de(p, { lugar, minutos }), v = dias.length / (I.repartoDe(p).length * 2), en = (...s) => suma(l, i => s.includes(POR_ID[i.id].slot)) * v;
    assert.ok(suma(l, inclinado) / suma(l, i => POR_ID[i.id].slot === 'empujeH') >= 0.25, 'poco pecho alto ' + caso);
    assert.ok(en('empujeH', 'apertura') >= 7 && en('jalonV', 'jalonH') >= 9 && en('lateral') >= 4 && en('core') >= 6, 'falta trabajo clave ' + caso + [en('empujeH', 'apertura'), en('jalonV', 'jalonH'), en('lateral'), en('core')]);
    assert.ok(en('sentadilla', 'zancada', 'cuadriceps', 'femoral', 'bisagra', 'gluteo') >= 12, 'descuida las piernas ' + caso);
    if (lugar === 'gym') { assert.ok(en('jalonV') >= 4, 'poca espalda en V ' + caso); assert.ok(l.some(i => i.id === 'crunch-polea' || /^rodillas-/.test(i.id)), 'abdomen sin carga ' + caso); }
    const pl = I.planAtleta(p, lugar, 0, LUN); for (const k in I.PARTES_ATLETA) assert.ok(pl[k].series >= 5 && pl[k].ids.length >= 2, `${k} ${pl[k].series} ${caso}`);
  }
  // con molestias o sin equipo también se puede armar y nada de lo prohibido se cuela
  for (const molestias of subconjuntos(Object.keys(I.MOLESTIAS))) for (const [lugar, equipo] of [['gym', []], ['casa', []], ['casa', ['banda']]]) for (const minutos of [20, 45, 75]) for (const dias of [[2], [1, 3, 5], [1, 2, 3, 4, 5, 6, 0]]) {
    const p = perfilDe({ genero: 'hombre', enfoque: 'atleta', nivel: 1, molestias, equipo, dias });
    for (let i = 0; i < I.repartoDe(p).length; i++) { const s = I.armarSesion(p, { lugar, minutos, indice: i, ahora: LUN }), f = s.items.filter(x => x.tipo === 'fuerza'); assert.ok(f.length >= 2 && new Set(f.map(x => x.id)).size === f.length); assert.ok(f.every(x => I.puedeHacer(POR_ID[x.id], I.equipoDisponible(p, lugar), p))); assert.ok(I.minutosDe(s.items) - minutos <= 8, `${I.minutosDe(s.items)} de ${minutos}`); }
  }
});
test('al cambiar de plan o dejar una sesión a medias no se repite lo de ayer', () => {
  const slots = s => s.items.filter(i => i.tipo === 'fuerza').map(i => POR_ID[i.id].slot), parte = { empujeH: 'pecho', apertura: 'pecho', jalonH: 'espalda', jalonV: 'espalda' };
  for (const dias of combinaciones.filter(d => d.length > 1)) for (const genero of ['hombre', 'mujer']) {
    const p = perfilDe({ genero, enfoque: 'equilibrado', dias }), r = I.repartoDe(p); if (r[0].startsWith('cuerpo')) continue;
    for (let i = 0; i < r.length; i++) {
      const hecha = I.armarSesion(p, { lugar: 'gym', minutos: 45, indice: i, ahora: LUN }), h = [{ fecha: LUN, items: hecha.items.filter(x => x.tipo === 'fuerza').map(x => ({ ...x, logs: [{ w: 10, r: 10 }] })) }];
      assert.equal(I.alinear(p, i + 1, h, LUN + DIA), i + 1, 'en la fila normal no salta nada');
      for (let j = 0; j < r.length; j++) { // la fila apunta a cualquier parte
        const sig = I.armarSesion(p, { lugar: 'gym', minutos: 45, indice: I.alinear(p, j, h, LUN + DIA), ahora: LUN }), a = new Set(slots(hecha).map(s => parte[s]).filter(Boolean));
        assert.ok(!slots(sig).some(s => a.has(parte[s])), `${hecha.nombre} y luego ${sig.nombre}`);
      }
    }
  }
  assert.equal(I.alinear(perfilDe({}), 3, [], LUN), 3);
});
test('el ritmo del peso corporal se calcula con la tendencia', () => {
  const reg = (l) => l.map(([d, kg]) => ({ t: LUN - d * DIA, kg }));
  assert.equal(I.ritmoPeso([], LUN), null); assert.equal(I.ritmoPeso(reg([[10, 70], [5, 70], [0, 71]]), LUN), null, 'con menos de dos semanas no opina');
  assert.ok(Math.abs(I.ritmoPeso(reg([[21, 70], [14, 70.35], [7, 70.7], [0, 71.05]]), LUN) - 0.5) < 0.01);
  assert.ok(I.ritmoPeso(reg([[21, 72], [10, 71.5], [0, 71]]), LUN) < -0.3); assert.ok(Math.abs(I.ritmoPeso(reg([[300, 60], [21, 70], [10, 70], [0, 70]]), LUN)) < 1e-9, 'lo viejo no cuenta');
});

test('el peso para empezar se calcula con el cuerpo', async () => {
  const { tipoCarga, asistida } = await import('../js/ejercicios.js');
  const u = (id, x) => I.pesoCalculado(POR_ID[id], { ...base, objetivo: 'musculo', nivel: 1, genero: 'hombre', altura: 172, kg: 75, ...x });
  for (const e of EJERCICIOS) if (tipoCarga(e) !== 'corporal' && !e.seg) for (const genero of ['hombre', 'mujer', 'nodecir', undefined]) for (const nivel of [1, 2, 3]) for (const kg of [35, 60, 75, 110, 200]) for (const altura of [undefined, 145, 172, 200]) for (const objetivo of ['musculo', 'fuerza', 'salud', 'grasa']) {
    const w = u(e.id, { genero, nivel, kg, altura, objetivo }), q = [e.id, genero, nivel, kg, altura, w].join();
    assert.ok(Number.isFinite(w) && w >= 0, q);
    if (asistida(e)) { assert.ok(w <= kg * 0.85 && w % 5 === 0, q); if (nivel > 1) assert.ok(w <= u(e.id, { genero, nivel: nivel - 1, kg, altura, objetivo }), q); continue; }
    assert.ok(w > 0, q); if (nivel > 1) assert.ok(w >= u(e.id, { genero, nivel: nivel - 1, kg, altura, objetivo }), q);
    if (genero === 'mujer') assert.ok(w <= u(e.id, { genero: 'hombre', nivel, kg, altura, objetivo }), q);
    assert.ok(u(e.id, { genero, nivel, kg: kg + 20, altura, objetivo }) >= w, q);
    assert.ok(u(e.id, { genero, nivel, kg, altura, objetivo, alerta: true }) <= w, q);
  }
  // Con el mismo peso de más, quien es más bajo no recibe más carga que quien es alto
  assert.ok(u('prensa', { kg: 110, altura: 160 }) < u('prensa', { kg: 110, altura: 195 }));
  assert.equal(I.pesoUtil({ genero: 'hombre' }), 0); assert.equal(u('press-maq', { kg: undefined }), 0);
  assert.equal(I.sugerir({ ...it, id: 'jalon-pecho' }, [], { ...base, nivel: 1, genero: 'hombre', kg: 75, altura: 172 }).w, u('jalon-pecho', {}) );
  assert.ok(I.barraPesada(POR_ID['curl-barra'], { ...base, nivel: 1, genero: 'mujer', kg: 55, altura: 158 }));
  assert.ok(!I.barraPesada(POR_ID['sent-barra'], { ...base, nivel: 2, genero: 'hombre', kg: 80, altura: 175 }));
});

test('en las máquinas con ayuda, avanzar es quitar peso', () => {
  const q = { ...it, id: 'dominadas-asistida' }, s = (l, esfuerzo = 'bien') => ({ fecha: 1, items: [{ id: q.id, sets: l.length, esfuerzo, logs: l }] }), p = { ...base, kg: 75, altura: 172, genero: 'hombre' };
  const [min, max] = q.rep, tres = (w, r) => Array.from({ length: q.sets }, () => ({ w, r }));
  const sube = I.sugerir(q, [s(tres(40, max))], p); assert.equal(sube.w, 35); assert.ok(sube.sube);
  assert.equal(I.sugerir(q, [s(tres(40, min))], p).w, 40);
  assert.equal(I.sugerir(q, [s(tres(40, min - 3)), s(tres(40, min - 3))], p).w, 45);
  assert.equal(I.sugerir(q, [s(tres(5, max))], p).w, 0); assert.equal(I.sugerir(q, [s(tres(0, max))], p).w, 0);
  assert.equal(I.serieRM([s(tres(40, max))], q.id).length, 0);
  assert.equal(I.ajustar(POR_ID[q.id], { w: 40, r: min - 4 }, q.rep, 2.5, true).w, 42.5); assert.equal(I.ajustar(POR_ID[q.id], { w: 40, r: max + 5 }, q.rep, 2.5, true).w, 37.5);
});

test('la primera serie corrige el peso calculado', () => {
  const e = POR_ID['press-maq'], a = (w, r, primera) => I.ajustar(e, { w, r }, [8, 12], 2.5, primera);
  assert.equal(a(20, 10, true), null); assert.equal(a(20, 20, false).w, 22.5);
  assert.ok(a(40, 20, true).w >= 40 && a(40, 20, true).w <= 52); assert.ok(a(40, 3, true).w < 37.5 && a(40, 3, true).w >= 28);
  assert.equal(a(2.5, 3, true), null);
});

const enReto = (semana, x = {}) => ({ ...perfilDe({ genero: 'hombre', enfoque: 'torso', nivel: 1, dias: [1, 2, 4, 5] }), kg: 75, altura: 172, edad: 30, inicio: LUN - 100 * DIA, reto: { inicio: LUN, meta: 'subir', dias: {}, medidas: [] }, ...x, _t: LUN + (semana - 1) * 7 * DIA + 10 * 36e5 });
test('las 12 semanas del reto son válidas y no repiten músculos seguidos', () => {
  for (const nivel of [1, 2, 3]) for (const [genero, enfoque] of [['hombre', 'torso'], ['mujer', 'gluteos']]) for (const [dias, minutos] of [[[1, 3, 5], 45], [[1, 2, 4, 5], 60], [[1, 2, 3, 4, 5], 60], [[1, 2, 3, 4, 5, 6], 75]]) for (const [lugar, equipo] of [['gym', []], ['casa', ['mancuernas', 'banda']]]) {
    const total = {}; let mains;
    for (const s of [1, 4, 5, 8, 9, 12]) {
      const p = enReto(s, { nivel, genero, enfoque, dias, equipo }), n = I.repartoDe(p).length, caso = JSON.stringify({ nivel, genero, dias, minutos, lugar, s });
      const ses = Array.from({ length: n * 2 }, (_, indice) => I.armarSesion(p, { lugar, minutos, indice, ahora: p._t })), f = q => q.items.filter(i => i.tipo === 'fuerza');
      assert.equal(I.semanaReto(p, p._t), s); assert.equal(I.etapaDe(p, p._t), Math.ceil(s / 4)); assert.equal(ses[0].descarga, nivel > 1 && s === 8, caso);
      for (const q of ses) { assert.ok(I.minutosDe(q.items) <= minutos + 14, `${I.minutosDe(q.items)} min ${caso}`); assert.equal(new Set(f(q).map(i => i.id)).size, f(q).length, caso); }
      for (let ini = 0; ini < n; ini++) { // dos semanas de calendario: solo cuentan los días de verdad seguidos
        const dos = [0, 1].flatMap(v => I.agenda(dias, ini + v * dias.length, { ahora: LUN + v * 7 * DIA })).map(x => x.toca ? grandes(ses[x.indice % ses.length]) : new Set());
        for (let i = 1; i < dos.length; i++) for (const g of dos[i]) assert.ok(!dos[i - 1].has(g), `${g} dos días seguidos ${ini} ${caso}`);
      }
      const m = ses.slice(0, n).map(q => f(q)[0].id).join(); mains ??= m; assert.equal(m, mains, `cambió el principal ${caso}`);
      total[s] = ses.reduce((a, q) => a + f(q).reduce((b, i) => b + i.sets, 0), 0);
    }
    assert.ok(total[5] >= total[1], `volumen ${JSON.stringify(total)} ${nivel} ${dias} ${minutos} ${lugar}`);
  }
});
test('la comida del reto es sana y se ajusta con la balanza', () => {
  for (const genero of ['hombre', 'mujer', 'nodecir']) for (const kg of [45, 60, 80, 110, 160]) for (const altura of [150, 170, 190]) for (const edad of [18, 35, 70]) for (const n of [2, 4, 6]) {
    const p = enReto(3, { genero, kg, altura, edad, dias: [1, 2, 3, 4, 5, 6].slice(0, n) });
    for (const meta of I.metasPara(p)) for (const ajuste of [-1500, 0, 300]) {
      const c = I.comida({ ...p, reto: { ...p.reto, meta, ajuste } }), q = JSON.stringify({ genero, kg, altura, edad, n, meta, ajuste, c });
      assert.ok(c.kcal >= c.basal && c.kcal >= c.gasto - 801 && (ajuste || c.kcal >= c.gasto - 501), q); assert.ok(c.prot / kg <= 2.25 && c.carbo >= 100, q);
      if (!ajuste) assert.ok(meta === 'subir' ? c.kcal > c.gasto - 25 : c.kcal < c.gasto + 25, q);
    }
    if (kg / (altura / 100) ** 2 < 21) assert.ok(!I.metasPara(p).includes('marcar'));
  }
  assert.ok(!I.metasPara(enReto(1, { edad: 16, kg: 100 })).includes('marcar')); assert.equal(I.comida(enReto(1, { edad: 16 })), null);
  const ahora = LUN + 21 * DIA, pes = d => [0, 5, 10, 15, 20].map(i => ({ t: LUN + i * DIA, kg: 75 + d * i / 7 })), p = m => { const q = enReto(3); q.reto.meta = m; return q; };
  const antes = Date.now; Date.now = () => ahora; try {
    assert.equal(I.ajusteComida(p('subir'), pes(0), ahora), 150); assert.equal(I.ajusteComida(p('subir'), pes(0.3), ahora), 0); assert.equal(I.ajusteComida(p('subir'), pes(1), ahora), -150);
    assert.equal(I.ajusteComida(p('marcar'), pes(0), ahora), -150); assert.equal(I.ajusteComida(p('marcar'), pes(-0.45), ahora), 0); assert.equal(I.ajusteComida(p('marcar'), pes(-1.5), ahora), 150);
    assert.equal(I.ajusteComida(p('ambas'), pes(0), ahora), 0); const fondo = p('marcar'); fondo.reto.ajuste = -300; assert.equal(I.ajusteComida(fondo, pes(0), ahora), 0, 'no baja más del límite'); const recien = p('marcar'); recien.reto.ajustado = LUN + 14 * DIA; assert.equal(I.ajusteComida(recien, pes(0), ahora), null, 'espera dos semanas tras ajustar'); assert.equal(I.ajusteComida(p('subir'), [], ahora), null);
  } finally { Date.now = antes; }
});
test('medidas, cumplimiento y reserva del reto', () => {
  const en = d => LUN + d * DIA + 36e5 * 9, p = enReto(1), con = (...d) => ({ ...p, reto: { ...p.reto, medidas: d.map(x => ({ t: en(x), kg: 75 })) } });
  assert.ok(I.tocaMedirse(p, en(0))); assert.ok(!I.tocaMedirse(con(0), en(10))); assert.ok(I.tocaMedirse(con(0), en(27))); assert.ok(!I.tocaMedirse(con(0, 27), en(30))); assert.ok(I.tocaMedirse(con(0, 27), en(55))); assert.ok(I.tocaMedirse(con(0, 27, 55), en(83))); assert.ok(!I.tocaMedirse(con(0, 27, 55, 83), en(90)));
  assert.ok(!I.retoTerminado(p, en(83))); assert.ok(I.retoTerminado(p, en(84))); assert.equal(I.semanaReto(p, en(84)), 0); assert.equal(I.semanaReto({}, en(0)), 0);
  const c = { ...p, reto: { ...p.reto, dias: { [I.claveDia(en(0))]: ['prot', 'sue', 'pas'], [I.claveDia(en(1))]: ['prot', 'sue', 'pas'] } } }, h = [0, 1].map(d => ({ fecha: en(d), clave: 'x', items: [] }));
  const q = I.cumplimiento(c, h, 1, en(1)); assert.equal(q.pct, 100); assert.equal(q.hechos, 2); assert.equal(q.plan, 4); assert.equal(I.cumplimiento(c, [], 1, en(3)).pct, 50 + 0);
  const lat = POR_ID['elev-lateral'], pr = POR_ID['press-banca']; assert.match(I.reserva(p, pr, false, en(0)), /3/); assert.match(I.reserva(p, lat, true, en(60)), /límite/); assert.doesNotMatch(I.reserva(p, pr, true, en(60)), /límite/); assert.equal(I.reserva(base, pr, true), '');
});
