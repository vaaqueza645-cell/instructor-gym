// Cada ejercicio en 3D: toma las posturas de figura.js, las pasa al cuerpo real y pone el equipo alrededor.
// Ejes: X = hacia donde mira la persona, Y = arriba, Z = su derecha. El piso está en Y = 0.
import { ANIMS as A2, entre, pieLado, brazoLado, brazoFrente, pintados } from './figura.js';
import { V, apl, gira, orto, armar, dosHuesos, medidas, AGARRE, Pieza } from './cuerpo3d.js';
import { AJUSTES } from './ajustes3d.js';

const { mas, menos, por, cruz, uni, mezcla } = V, G = Math.PI / 180, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const lerp = (a, b, t) => a + (b - a) * t, lim = (x, a, b) => Math.max(a, Math.min(b, x)), LADOS = [['D', 1], ['I', -1]];
export const ANIM3 = {};
for (const n in A2) { const c = AJUSTES[n] || {}, an = { ...A2[n], ...c }; if (c.con) an.p = (c.p || A2[n].p).map((p, i) => ({ ...p, ...(c.con[i] ?? c.con[c.con.length - 1]) })); ANIM3[n] = an; }

// De pie con los brazos algo separados, para ver todos los músculos: el personaje de las estadísticas
ANIM3.cuerpo = { p: [{}], cam: [65, 6], hace(t, L, sexo) {
  const e = { H: [0, L.tob + (L.muslo + L.pierna) * 0.992, 0], Rp: [X, Y, Z], Rt: [X, Y, Z], cuello: [0, 0, 0], brazos: {}, piernas: {} };
  for (const [l, s] of LADOS) {
    e.brazos[l] = { u: uni([-0.04, -1, s * 0.42]), w: uni([0.16, -1, s * 0.34]), mano: { t: uni([1, 0, -s * 0.35]), puno: 0.3 } };
    e.piernas[l] = { a: [0, L.tob, s * (L.cadera + 5)], polo: [1, 0, s * 0.2], d: uni([1, 0, s * 0.3]), lat: uni([-s * 0.3, 0, 1]) };
  }
  return e;
} };

// Poses del avatar: [brazo derecho, brazo izquierdo, piernas]. Cada una respira o se mueve un poco
const ab = { u: [-0.04, -1, 0.40], w: [0.16, -1, 0.30], p: 0.35 }, cad = { u: [-0.42, -0.72, 0.62], w: [0.52, -0.62, -0.60], p: 0.55, d: [0.45, -0.75, -0.45], t: [0.75, 0.55, 0.1] };
const POSES3 = {
  normal: () => ({ D: ab, I: ab }), jarra: () => ({ D: cad, I: cad, ab: 7 }),
  saludo: t => ({ D: { u: [0.12, 0.10, 1], w: [0.15, 1, 0.55 - 0.75 * t], p: 0, t: [0, 0.2, 1] }, I: ab, cu: [0, 0.12] }),
  victoria: t => ({ D: { u: [0.05, 0.75 + 0.15 * t, 0.62], w: [0.05, 1, 0.22], p: 1 }, I: { u: [0.05, 0.75 + 0.15 * t, 0.62], w: [0.05, 1, 0.22], p: 1 }, ab: 8, cu: [-0.12, 0], sube: 1.2 }),
  biceps: t => ({ D: { u: [0.10, 0.10, 1], w: [0.12, 1, -0.10 - 0.42 * t], p: 1 }, I: { u: [0.10, 0.10, 1], w: [0.12, 1, -0.10 - 0.42 * t], p: 1 }, ab: 7 }),
  baile: t => ({ D: { u: [0.5, -0.75 + 1.1 * t, 0.7], w: [0.8, 0.25 + 0.9 * t, 0.1], p: 0.9 }, I: { u: [0.5, 0.35 - 1.1 * t, 0.7], w: [0.8, 1.15 - 0.9 * t, 0.1], p: 0.9 }, ab: 7, lado: (t - 0.5) * 7, sube: 1.5, cu: [0, (0.5 - t) * 0.5, (0.5 - t) * 0.2] }),
};
// Pelea y juramento: poses de caballero
POSES3.combate = t => ({ D: { u: [-0.10, -0.9, 0.42], w: [0.78, 0.62 + 0.10 * t, -0.30], p: 1, t: [-0.5, 0.75, 0.35] }, I: { u: [0.50, -0.75, 0.34], w: [0.62, 0.78 - 0.12 * t, -0.22], p: 1, t: [-0.6, 0.6, 0.35] }, ab: 6, paso: 13, baja: 0.945, sube: 2 });
POSES3.caballero = () => ({ D: { u: [0.34, -0.86, 0.46], w: [0.62, 0.42, -0.86], p: 1, t: [0.3, 0.9, 0.2] }, I: ab, ab: 6, cu: [-0.08, 0] });
export const POSES = Object.keys(POSES3);
// Con un arma en la mano derecha o un escudo en el brazo izquierdo cada pose cambia, para que nunca atraviesen el cuerpo
const ESC = { u: [0.42, -0.85, 0.55], w: [0.34, 0.10, -0.9], p: 1, t: [0, 1, 0] }, FIRME = { u: [0.02, -1, 0.42], w: [1, 0.02, 0.30], p: 1, t: [0.02, 1, 0.24] };
const CON_ARMA = {
  normal: () => FIRME, jarra: () => FIRME, baile: t => ({ ...POSES3.baile(t).D, p: 1, t: [-0.3, 1, 0.3] }),
  saludo: t => ({ u: [0.42, 0.35, 0.72], w: [0.45, 0.9, 0.18], p: 1, d: [0.78, 0.60, 0.15], t: [-0.55, 0.85, 0.30 - 0.45 * t] }),
  victoria: t => ({ u: [0.10, 0.75 + 0.15 * t, 0.55], w: [0.12, 1, 0.12], p: 1, d: [0.78, 0.62, 0.05], t: [-0.55, 0.85, 0.22] }),
  biceps: t => ({ ...POSES3.biceps(t).D, d: [0.75, 0.62, -0.1], t: [-0.5, 0.85, 0.35] }),
  combate: t => ({ u: [0.05, -0.75, 0.55], w: [0.92, 0.25, 0.08], p: 1, t: [0.30 - 0.12 * t, 0.95, -0.12 + 0.10 * t] }),
  caballero: () => ({ a: true, p: 1 }),
};
const CON_ESCUDO = { baile: t => ({ ...ESC, u: [0.45, -0.9 + 0.35 * t, 0.42] }), victoria: () => ({ u: [0.35, -0.5, 0.75], w: [0.50, 0.50, -0.70], p: 1, t: [0, 1, 0] }), combate: t => ({ ...ESC, u: [0.62, -0.62, 0.34], w: [0.40, 0.22 + 0.10 * t, -0.85] }), caballero: () => ({ u: [-0.05, -1, 0.52], w: [0.35, -1, 0.16], p: 1 }) };
for (const k of POSES) for (const con of ['', '-a', '-e', '-ae']) ANIM3['avatar-' + k + con] = { p: [{}, {}], v: { baile: 520, saludo: 480, biceps: 1100, victoria: 700, combate: 460 }[k] || 1900, cam: [62, 5], sigue: 'nada', ve: [[0, 148, 0, 1]], arma: con.includes('a') ? (k === 'caballero' ? -1 : 1) : 0, hace(t, L) {
  const q = { ...POSES3[k](t) }, la = q.lado || 0, alto = L.tob + (L.muslo + L.pierna) * (q.baja || (q.lado !== undefined ? 0.965 : 0.99)) - (q.sube || 0.35) * (1 - t), KB = (L.brazo + L.ante) / 40;
  if (con.includes('a')) q.D = CON_ARMA[k](t); if (con.includes('e')) q.I = (CON_ESCUDO[k] || (() => ESC))(t);
  if (k === 'caballero' && con === '-a') q.I = { dos: true, p: 1 };
  const e = { H: [0, alto, la], Rp: [X, Y, Z], Rt: apl2(gira(X, -la * 0.014), [X, Y, Z]), cuello: [(q.cu?.[0] || 0) - 0.02 * t, q.cu?.[1] || 0, q.cu?.[2] || 0], brazos: {}, piernas: {} };
  for (const [l, s] of LADOS) {
    const b = q[l], v = x => uni([x[0], x[1], x[2] * s]);
    if (b.a || b.dos) e.brazos[l] = { a: [25 * KB, alto + (b.dos ? 15.5 : 7) * KB, 0.5 * s], polo: [-0.2, -0.6, s], mano: { d: uni([0.75, 0, -0.65 * s]), t: [0, 1, 0], puno: 1 } }; // las dos manos en la empuñadura
    else e.brazos[l] = { u: v([b.u[0], b.u[1], b.u[2] + 0.02 * t]), w: v(b.w), mano: { t: b.t ? v(b.t) : b.w[1] > 0.5 ? [1, 0, 0] : uni([1, 0, -s * 0.35]), puno: b.p, ...(b.d ? { d: v(b.d) } : {}) } };
    e.piernas[l] = { a: [-s * (q.paso || 0), L.tob, s * (L.cadera + (q.ab || 5))], polo: [1, 0, s * 0.2], d: uni([1, 0, s * 0.3]), lat: uni([-s * 0.3, 0, 1]) };
  }
  return e;
} };
function apl2(M, R) { return R.map(c => apl(M, c)); }

const PUNO = new Set(['manc', 'mancU', 'mancV', 'kettle', 'barra', 'barraCh', 'barraF', 'barraL', 'palanca', 'botella', 'mochila', 'cable', 'cable2', 'cableD', 'banda', 'bandaF', 'bandaM', 'toalla', 'toallaM', 'rueda', 'cuerda']);
const hayPuno = an => an.puno ?? (an.o || []).some(o => PUNO.has(o[0]) && o[1] === 'm');

// Postura en el momento t del tramo i, como instrucciones para el esqueleto
export function postura(an, i, t, sexo) {
  const n = an.p.length, k = (i + 1) % n, a = an.p[i], b = an.p[k], L = medidas(sexo), largoP = L.muslo + L.pierna, K = largoP / 62, KB = (L.brazo + L.ante + AGARRE) / 44;
  const val = (q, d) => { const v = an[q]; return Array.isArray(v) && v.length === n && typeof v[0] === 'number' ? lerp(v[i], v[k], t) : v ?? d; };
  if (an.hace) return an.hace(an.p.length > 1 ? (i ? 1 - t : t) : 0, L, sexo, i);
  const o = entre(a, b, t, an), e = { brazos: {}, piernas: {} }, c = { puno: hayPuno(an) ? 1 : 0.12 };
  const pie = (T, d, lat, dobla) => ({ a: T, d, lat, dobla });
  const giroPie = (s, al, vu) => { const d2 = [Math.cos(al), Math.sin(al), 0], q = vu * G; return [mas(por(d2, Math.cos(q)), Z, s * Math.sin(q)), mas(por(Z, Math.cos(q)), d2, -s * Math.sin(q))]; };
  const apoya = (T, d, lat, plano) => { // baja o sube el tobillo para que la zapatilla toque el piso sin hundirse
    const up = cruz(lat, d), tal = T[1] - d[1] * 5.5 - up[1] * L.tob, bola = T[1] + d[1] * 12 - up[1] * L.tob, punta = d[1] < -0.3, bajo = Math.min(tal, bola + (punta ? -0.6 : d[1] * 3));
    if (bajo < 0 || plano && bajo < 8) T[1] -= bajo;
    return punta && T[1] < 22 ? lim(Math.asin(lim(-d[1], 0, 1)), 0, 1.15) : 0;
  };
  let U, F, H, F0, U0;
  if (!a.frente) {
    const tx = o.s[0] - o.h[0], ty = o.h[1] - o.s[1]; U = uni([tx, ty, 0]); F = F0 = [U[1], -U[0], 0]; U0 = U;
    const gi = val('gira', 0) * G, la = val('ladeo', 0) * G, Mt = gira(U, -gi); F = apl(Mt, F); if (la) U = apl(gira(F, la), U);
    // piernas
    const fs = {}, zf = val('zf', 10), vu = val('punta', 9);
    for (const [l, s] of LADOS) {
      const q = pieLado(o, l === 'I' && o.f2 ? 'f2' : 'f'), suelo = q.pi[1] >= 120, T = [q.pi[0], 145 - q.pi[1] + L.tob - 4, s * zf], [d, lat] = giroPie(s, -(q.a - 0.245), vu);
      const dob = suelo && !an.sinPiso ? apoya(T, d, lat, q.pi[1] >= 134) : 0; fs[l] = { q, T, d, lat, dob, firme: an.firme ? an.firme.includes(l) : q.pi[1] >= 128 };
    }
    const anc = an.ancla || 'pies';
    if (anc === 'pies') {
      let l = LADOS.map(x => fs[x[0]]).filter(x => x.firme); if (!l.length) l = LADOS.map(x => fs[x[0]]);
      H = [0, 0, 0]; for (const x of l) H = mas(H, [x.T[0] + (o.h[0] - x.q.pi[0]) * K, x.T[1] + (x.q.pi[1] - o.h[1]) * K, 0], 1 / l.length);
    } else if (anc === 'cadera') H = [o.h[0], 145 - o.h[1], 0];
    else H = mas([o.s[0], 145 - o.s[1], 0], U, -L.torso);
    H = mas(H, [val('dx', 0), val('dy', 0), val('dz', 0)]);
    for (const [l, s] of LADOS) {
      const x = fs[l], suelto = !x.firme && !an.fijos, d2 = Math.hypot(x.q.pi[0] - o.h[0], x.q.pi[1] - o.h[1]) / 62, echado = Math.abs(U0[1]) < 0.62, rel = suelto || anc !== 'pies' && d2 > 0.94 && !an.fijos;
      let T = rel ? [H[0] + (x.q.pi[0] - o.h[0]) * K, suelto ? H[1] + (o.h[1] - x.q.pi[1]) * K : x.T[1], x.T[2]] : x.T;
      if (d2 > 0.94 && (suelto || echado) && !an.fijos) { const c0 = mas(H, Z, s * L.cadera), e0 = uni(menos(T, c0)), q = lim((d2 - 0.94) / 0.04, 0, 1); T = mas(c0, e0, lerp(d2, 0.999, q * q * (3 - 2 * q)) * largoP); } // pierna casi estirada = estirada
      if (suelto && T[1] < L.tob + 3) { x.dob = apoya(T, x.d, x.lat, false); }
      const ee = uni(menos(T, mas(H, Z, s * L.cadera))); e.piernas[l] = { ...pie(T, x.d, x.lat, x.dob), polo: mas(cruz(ee, por(Z, -1)), Z, s * val('abre', 0.12)) };
    }
    // brazos
    const S3 = mas(H, U, L.torso), R = cruz(F, U), dir = (v, s) => uni(mas(mas(por(F, v[0]), U, -v[1]), R, v[2] * s)), zm = val('zm', L.hombro + 1), piso = an.piso2 ?? true;
    for (const [l, s] of LADOS) {
      const km = l === 'I' && o.m2 ? 'm2' : 'm', q = brazoLado(o, km), m = { ...c, ...(an.solo && an.solo !== l ? { puno: 0.12 } : {}) };
      if (l === 'I' && (a.bI || b.bI)) { const x = a.bI.map((v, j) => uni(mezcla(uni(v), uni(b.bI[j]), t))); e.brazos[l] = { u: dir(x[0], s), w: dir(x[1], s), mano: m }; }
      else if (q.u) e.brazos[l] = { u: dir(q.u, s), w: dir(q.w, s), mano: m };
      else {
        const fi = an.fija && (an.fija === true || an.fija.includes(km)), cer = hayPuno(an) ? 0 : lim((q.fin[1] - 122) / 15, 0, 1), sue = cer > 0.6, v = [(q.fin[0] - o.s[0]) * KB, (o.s[1] - q.fin[1]) * KB, 0];
        const ancho = s * (km === 'm2' ? val('zm2', zm) : zm), fijo = [q.fin[0] + val('mx', 0), 145 - q.fin[1] + val('my', 0), ancho], libre = [S3[0] + v[0], S3[1] + v[1], ancho], T = fi ? fijo : cer ? mezcla(libre, fijo, cer) : libre;
        const pl = l === 'I' && an.plana2 ? an.plana2 : an.plana;
        if (pl) T[1] = pl + 2.6; else if (sue && !an.antebrazo) T[1] = lerp(T[1], 2.6, lim((cer - 0.6) / 0.35, 0, 1));
        if (pl || sue && !an.antebrazo) Object.assign(m, { d: [1, 0, 0], t: [0, 0, -s], puno: 0 }); else if (an.antebrazo && km === 'm') Object.assign(m, { t: [0, 0, -s] });
        const ee = uni(menos(T, mas(S3, R, s * L.hombro))); const d2 = lim((Math.hypot(v[0], v[1]) / KB / 44 - 0.93) / 0.045, 0, 1), recto = fi || sue ? 0 : d2 * d2 * (3 - 2 * d2); e.brazos[l] = { a: T, recto, apoyo: fi ? 1 : sue ? lim((cer - 0.6) / 0.35, 0, 1) : 0, mano: m, polo: mas(por(cruz(ee, Z), an.codoAdelante ? -1 : 1), Z, s * val('codo', 0.22)) };
      }
    }
    // si una mano apoyada no alcanza, el tronco se acerca un poco (gira en la cadera) y, si aún falta, la mano se apoya más cerca
    const apoyo = LADOS.filter(([l]) => e.brazos[l].apoyo), falta = (u, f) => Math.max(0, ...apoyo.map(([l, s]) => { const b = e.brazos[l], sh = mas(mas(H, u, L.torso + 1), cruz(f, u), s * (L.hombro - 1)); return V.largo(menos(b.a, sh)) - (L.brazo + L.ante + (b.mano.d ? 0 : AGARRE)) * 0.985; }));
    if (apoyo.length && falta(U, F) > 0) {
      let g = 0; for (let k = 1; k <= 26 && !g; k++) for (const x of [k, -k]) { const M = gira(Z, x * 0.5 * G); if (!g && falta(apl(M, U), apl(M, F)) <= 0) g = x * 0.5; }
      if (!g) { const M = gira(Z, 2 * G), m2 = gira(Z, -2 * G), p = falta(apl(M, U), apl(M, F)), n2 = falta(apl(m2, U), apl(m2, F)); g = p < falta(U, F) && p <= n2 ? 6 : n2 < falta(U, F) ? -6 : 0; }
      g *= Math.max(...apoyo.map(([l]) => e.brazos[l].apoyo)); const M = gira(Z, g * G); U = apl(M, U); F = apl(M, F); U0 = apl(M, U0); F0 = apl(M, F0);
      for (const [l, s] of apoyo) { const b = e.brazos[l], sh = mas(mas(H, U, L.torso + 1), cruz(F, U), s * (L.hombro - 1)), la = (L.brazo + L.ante + (b.mano.d ? 0 : AGARRE)) * 0.985, dy = b.a[1] - sh[1], dz = b.a[2] - sh[2], mx = Math.sqrt(Math.max(1, la * la - dy * dy - dz * dz)); b.a = [lerp(b.a[0], sh[0] + lim(b.a[0] - sh[0], -mx, mx), b.apoyo), b.a[1], b.a[2]]; }
    }
    e.cuello = [val('cue', tx > 30 ? -14 : 0) * G, val('cueg', 0) * G, 0];
  } else {
    const inc = val('inc', 0) * G; U = uni([Math.sin(inc) * (o.h[1] - o.s[1]), Math.cos(inc) * (o.h[1] - o.s[1]), -(o.s[0] - o.h[0])]); F = orto(X, U); F0 = F; U0 = U;
    const cx = o.cx ?? o.h[0], f = Array.isArray(o.f) ? o.f : [o.f, o.f], yf = Array.isArray(o.yf ?? 141) ? o.yf : [o.yf ?? 141, o.yf ?? 141], sen = !!o.k;
    H = [val('dx', 0), (sen ? 145 - o.h[1] : (141 - o.h[1]) * K + L.tob) + val('dy', 0), -(o.h[0] - 100)];
    if (!sen) for (const j of [0, 1]) if (yf[j] > 137) { const z = -(cx + (j ? 1 : -1) * f[j] * (an.kf || 1) - 100) - H[2] - (j ? -1 : 1) * L.cadera; H[1] = Math.min(H[1], L.tob + 141 - yf[j] + Math.sqrt(Math.max(1, largoP * largoP * 0.994 - z * z))); } // con las piernas abiertas la cadera baja
    for (const [l, s] of LADOS) {
      const j = s > 0 ? 0 : 1, sg = j ? 1 : -1, zp = -(cx + sg * f[j] * (an.kf || 1) - 100), T = [sen ? H[0] + L.muslo - 1 : val('px', 0), L.tob + (141 - yf[j]), zp], [d, lat] = giroPie(s, 0, val('punta', 12));
      e.piernas[l] = { ...pie(T, d, lat, 0), polo: [1, sen ? 1 : 0, s * val('abre', sen ? (o.k[0] - 8) / 22 : 0.25)] };
      const q = brazoFrente(o, j), w = v => uni([v[2] + val('ade', 0), -v[1], -v[0]]); e.brazos[l] = { u: w(q.u), w: w(q.w), mano: { ...c } };
    }
    e.cuello = [val('cue', 0) * G, 0, 0];
  }
  const R = cruz(F, U), Rt = [F, U, R]; e.H = H; e.Rt = Rt;
  if (an.mano3) { // manos en un punto fijo respecto al pecho: [adelante, arriba, afuera] desde el tórax
    const T3 = mas(H, U, L.torax), de = (v, s) => mas(mas(mas(T3, F, v[0]), U, v[1]), R, v[2] * s), cd = an.codoDir || [-0.3, -1, 0.35];
    for (const [l, s] of LADOS) { const q = an.mano3, w = Array.isArray(q[0]) ? mezcla(q[i], q[k], t) : q; e.brazos[l] = { a: de(l === 'I' && an.mano3I ? an.mano3I : w, s), polo: mas(mas(por(F, cd[0]), U, cd[1]), R, cd[2] * s), mano: { ...c } }; }
  }
  const pe = an.pelvis !== undefined ? val('pelvis', 0) * G : 0; const R0 = cruz(F0, U0), Rb = [F0, U0, R0]; e.Rp = pe ? Rb.map(v => apl(gira(R0, pe), v)) : Rb; // pelvis: cuánto queda atrás respecto al tórax
  // las manos no se meten en los muslos: si quedan dentro, se apartan hasta rozar la piel
  if (!an.mano3 && !an.manoLibre) {
    const lleva = (an.o || []).some(x => /^(manc|kettle|botella)/.test(x[0])), RR = e.Rp[2];
    const muslos = LADOS.map(([l, s]) => { const c0 = mas(H, RR, s * L.cadera), g = e.piernas[l], k = dosHuesos(c0, g.a, L.muslo, L.pierna, g.polo).j; return [c0, k]; });
    for (const [l, s] of LADOS) {
      const b = e.brazos[l]; if (!b.a || b.apoyo > 0) continue;
      for (const [c0, k] of muslos) {
        const u = menos(k, c0), lm = V.largo(u), w = menos(b.a, c0), tt = lim(V.pt(w, u) / (lm * lm), 0, 1), pc = mas(c0, u, tt), off = menos(b.a, pc), d = V.largo(off);
        const need = (tt < 0.6 ? 9.3 : lerp(9.3, 5.6, (tt - 0.6) / 0.4)) + (lleva ? 6.2 : 4.2);
        if (d < need) b.a = mas(pc, d > 0.5 ? por(off, 1 / d) : por(RR, s), need);
      }
    }
    // la barra que llevan las manos pasa por delante de muslos y piernas, nunca por dentro
    const bD = e.brazos.D, bI = e.brazos.I;
    if ((an.o || []).some(x => /^barra/.test(x[0]) && x[1] === 'm') && bD.a && bI.a && !(bD.apoyo > 0) && !(bI.apoyo > 0)) {
      const yb = (bD.a[1] + bI.a[1]) / 2, xb = (bD.a[0] + bI.a[0]) / 2; let falta = 0;
      LADOS.forEach(([l], n) => { const [c0, k] = muslos[n], pi = e.piernas[l].a;
        for (const [p0, p1, r0, r1] of [[c0, k, 9.3, 6], [k, pi, 5.8, 4]]) {
          if ((p0[1] - yb) * (p1[1] - yb) > 0) continue; const tt = (yb - p0[1]) / ((p1[1] - p0[1]) || 1e-6), xs = lerp(p0[0], p1[0], tt), dy = Math.abs(p1[1] - p0[1]) / (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1), r = Math.min(3, 1 / Math.max(dy, 0.01)) * (lerp(r0, r1, tt) + 2.4);
          if (xb > xs - r - 4) falta = Math.max(falta, xs + r + 1.5 - xb);
        } });
      if (falta > 0) for (const b of [bD, bI]) b.a = [b.a[0] + falta, b.a[1], b.a[2]];
    }
  }
  // cómo agarra la mano
  const ag = an.agarre || (an.o || []).map(x => ({ barra: 'barra', barraL: 'barra', barraF: 'barra', barraCh: 'supino', rueda: 'barra' })[x[0]]).find(Boolean);
  for (const [l, s] of LADOS) {
    const m = e.brazos[l].mano; if (m.d) continue;
    if (ag === 'barra') m.t = por(R, -s); else if (ag === 'supino') m.t = por(R, s); else if (ag === 'frente') m.t = F; else if (Array.isArray(ag)) m.t = mas(mas(por(F, ag[0]), U, ag[1]), R, ag[2] * s);
    if (an.palmaPared === true || an.palmaPared === l) { m.d = [0, 1, 0]; m.t = [0, 0, -s]; m.puno = 0; }
    if (an.omo) e.brazos[l].omo = val('omo', 0);
    if (an.dmano) m.d = mas(mas(por(F, an.dmano[0]), U, an.dmano[1]), R, an.dmano[2] * s);
  }
  // el codo nunca atraviesa el piso: gira el brazo hacia arriba lo necesario
  const S0 = mas(H, U, L.torso);
  for (const [l, s] of LADOS) {
    const b = e.brazos[l]; if (!b.a || S0[1] > 60) continue;
    const o = mas(S0, R, s * L.hombro), co = q => dosHuesos(o, mas(b.a, uni(menos(b.a, o)), -AGARRE * 0.6), L.brazo, L.ante, q).j[1], p0 = uni(b.polo), p1 = uni([0, 1, s * 0.6]);
    for (let q = 0; q <= 1 && co(b.polo) < 3.6; q += 0.05) b.polo = mezcla(p0, p1, q);
  }
  if (an.ajuste) an.ajuste(e, an.p.length === 2 && i === 1 ? 1 - t : t, L, i, (j, u) => postura({ ...an, ajuste: null }, j, u, sexo), sexo);
  return e;
}

/* ---------- equipo ---------- */
const C = { acol: [0.20, 0.25, 0.34], tubo: [0.55, 0.61, 0.70], acero: [0.72, 0.76, 0.82], goma: [0.12, 0.15, 0.23], disco: [0.14, 0.19, 0.31], madera: [0.80, 0.62, 0.40], madera2: [0.60, 0.44, 0.27], pared: [0.80, 0.84, 0.89], banda: [0.56, 0.25, 0.76], cable: [0.25, 0.30, 0.38], moch: [0.13, 0.52, 0.36], moch2: [0.09, 0.40, 0.28], agua: [0.35, 0.70, 0.87], tela: [0.97, 0.97, 0.98], colcha: [0.36, 0.56, 0.62], rojo: [0.80, 0.16, 0.20] };
const { caja, tubo, torno, aro, bola } = Pieza;
const y2 = y => 145 - y;
function pad(a, b, g, ancho, c = C.acol) { // cojín entre dos puntos (x, y)
  const v = menos(b, a), l = V.largo(v), ex = uni(v); return caja(mezcla(a, b, 0.5), [l + g * 0.6, g, ancho], c, { M: [ex, cruz(Z, ex), Z], r: g * 0.45 });
}
const pata = (x, y, an = 9) => [tubo([x, 1.5, -an], [x, y, -an], 1.5, C.tubo), tubo([x, 1.5, an], [x, y, an], 1.5, C.tubo), tubo([x, 1.5, -an - 3], [x, 1.5, an + 3], 1.6, C.tubo)];
function fondo3(d = []) {
  return d.flatMap(([t, ...v]) => {
    switch (t) {
      case 'rect': { const [x, y, w, h] = v; if (h > 100) return [caja([x + w / 2, 62, 0], [w, 124, 96], C.pared, { r: 1 })];
        if (h <= 10) return [caja([x + w / 2, y2(y + h / 2), 0], [w, h, 26], C.acol, { r: 3 })]; if (h > 60) return [caja([x, y2(y + h / 2), 0], [w, h, 26], C.acol, { r: 3 })]; return [caja([x + w / 2, y2(y + h / 2), 0], [w, h, 50], C.madera, { r: 1.2 })]; }
      case 'linea': { const [a, b, c2, d2, g] = v; return g >= 7 ? [pad([a, y2(b), 0], [c2, y2(d2), 0], g * 0.85, 26)] : a === c2 ? pata(a, y2(Math.min(b, d2))) : [tubo([a, y2(b), 0], [c2, y2(d2), 0], g * 0.42, C.tubo)]; }
      case 'banco': { const [x, y, w] = v; return [caja([x + w / 2, y2(y + 4), 0], [w, 8, 26], C.acol, { r: 3 }), ...pata(x + 9, y2(y + 8)), ...pata(x + w - 9, y2(y + 8))]; }
      case 'bancoI': { const [a, b, c2, d2, e, f] = v; return [pad([a, b, 0], [c2, d2, 0], 7, 26), pad([c2 + 1, d2, 0], [e, f, 0], 7, 26), ...pata(c2 + 2, d2 - 3), tubo([a + 8, b - 12, 0], [c2, 8, 0], 1.6, C.tubo)]; }
      case 'cajon': { const [x0, x1, h, w = 50] = v; return [caja([(x0 + x1) / 2, h / 2, 0], [x1 - x0, h, w], C.madera, { r: 1.2 }), caja([(x0 + x1) / 2, h + 0.1, 0], [x1 - x0 - 4, 0.8, w - 4], [0.87, 0.71, 0.49], { r: 0.35 })]; }
      case 'silla': { const [x, y, dir = 1] = v, h = y2(y), x0 = x, x1 = x + 38, at = dir > 0 ? x0 + 2 : x1 - 2; return [caja([x + 19, h - 2, 0], [38, 4, 38], C.madera, { r: 1.4 }), ...[[x0 + 3, -16], [x0 + 3, 16], [x1 - 3, -16], [x1 - 3, 16]].map(([a, z]) => tubo([a, 0, z], [a, a === (dir > 0 ? x0 + 3 : x1 - 3) ? h + 40 : h - 2, z], 1.7, C.madera2, { b: 0.05 })), caja([at + dir, h + 33, 0], [3, 14, 34], C.madera, { r: 1.2 }), caja([at + dir, h + 14, 0], [2.4, 6, 33], C.madera, { r: 1 })]; }
      case 'mesa': { const [x, y, w, z = 64] = v, h = y2(y); return [caja([x + w / 2, h - 2.5, 0], [w, 5, z], C.madera, { r: 1.4 }), ...[[x + 5, -z / 2 + 5], [x + 5, z / 2 - 5], [x + w - 5, -z / 2 + 5], [x + w - 5, z / 2 - 5]].map(([a, b]) => tubo([a, 0, b], [a, h - 3, b], 2.2, C.madera2, { b: 0.05 }))]; }
      case 'puerta': { const [x, y = 78] = v; return [{ ...caja([x + 4.5, 85, 0], [4, 170, 72], C.madera, { r: 0.8 }), tapa: 1 }, caja([x + 4.5, 85, -39], [8, 174, 6], C.madera2, { r: 0.8 }), caja([x + 4.5, 85, 39], [8, 174, 6], C.madera2, { r: 0.8 }), tubo([x - 4, y, -26], [x + 13, y, -26], 1.3, C.acero), bola([x - 4, y, -26], 2.6, C.acero), bola([x + 13, y, -26], 2.6, C.acero)]; }
      case 'puertaC': { const [x, y] = v; return [{ ...caja([x + 36, 85, 0], [72, 170, 4], C.madera, { r: 0.8 }), tapa: 1 }, tubo([x + 6, y, -8], [x + 6, y, 8], 1.2, C.acero), bola([x + 6, y, -8], 2.8, C.acero), bola([x + 6, y, 8], 2.8, C.acero)]; }
      case 'asientoM': { const [x, y, atras = 88, ancho = 26] = v; return [caja([x + 4, y - 3.5, 0], [34, 7, 28], C.acol, { r: 3 }), pad([x - 13, y + 3, 0], [x - 18, atras, 0], 7, ancho), tubo([x + 2, 2, 0], [x + 2, y - 5, 0], 3, C.tubo), tubo([x - 16, y - 8, 0], [x - 20, atras - 14, 0], 2, C.tubo), tubo([x - 18, 2, 0], [x - 16, y, 0], 2.4, C.tubo), caja([x - 4, 1.5, 0], [46, 3, 22], C.tubo, { r: 1.2 })]; }
      case 'marcoP': return [-1, 1].map(s => caja([v[0], 85, s * v[1]], [12, 170, 7], C.madera2, { r: 1 }));
      case 'pared': { const [x, h = 150, w = 110] = v; return [{ ...caja([x, h / 2, 0], [6, h, w], C.pared, { r: 0.8 }), tapa: 1 }]; }
      case 'torre': { const [x, y, xp = x] = v, yp = y2(y), z = v[3] ?? 0, al = Math.max(yp + 6, 150); return [tubo([x + 10, 0, z - 9], [x + 10, al, z - 9], 2, C.tubo), tubo([x + 10, 0, z + 9], [x + 10, al, z + 9], 2, C.tubo), caja([x + 10, al, z], [8, 5, 24], C.tubo, { r: 1.5 }), caja([x + 10, 2, z], [26, 4, 28], C.tubo, { r: 1.5 }), ...[0, 1, 2, 3, 4, 5].map(i => caja([x + 10, 9 + i * 6.2, z], [10, 5.6, 14], C.disco, { r: 0.7 })), tubo([x + 10, yp, z], [xp, yp, z], 1.7, C.tubo), aro(3, 1.1, [xp, yp, z], [X, Y, Z], C.acero)]; }
      case 'barraAlta': { const [x, y, w = 44] = v; return [tubo([x, y, -w], [x, y, w], 1.5, C.acero), ...[-w, w].flatMap(z => [tubo([x, 0, z], [x, y + 3, z], 2.2, C.tubo), caja([x, 1.5, z], [44, 3, 6], C.tubo, { r: 1.2 })])]; }
      case 'paralelas': { const [x0, x1, y, z] = v; return [-z, z].flatMap(q => [tubo([x0, y, q], [x1, y, q], 1.6, C.acero), tubo([x1 - 3, 0, q], [x1 - 3, y, q], 2, C.tubo), tubo([x1 - 26, 1.5, q], [x1 + 8, 1.5, q], 2, C.tubo)]); }
      case 'colcha': return [caja([(v[0] + v[1]) / 2, 0.35, 0], [v[1] - v[0], 0.9, v[2] || 48], C.colcha, { r: 0.4, b: 0 })];
      case 'caja3': return [{ ...caja(v[0], v[1], C[v[2]] || C.acol, { r: v[3] ?? 2 }), tapa: v[4] }];
      case 'tubo3': return [tubo(v[0], v[1], v[2], C[v[3]] || C.tubo)];
      case 'pad3': return [pad([...v[0], 0], [...v[1], 0], v[2], v[3], C[v[4]] || C.acol)];
      case 'aro3': return [aro(v[0], v[1], v[2], [X, Y, Z], C[v[3]] || C.tubo)];
      case 'disco3': { const [o, r = 15, n = 2, s = 1] = v; return Array.from({ length: n }, (_, k) => torno('d' + r, DISCO(r, 2), mas(o, Z, s * k * 4.6), [X, Z, por(Y, -1)], C.disco)).concat([tubo(mas(o, Z, -s * 3), mas(o, Z, s * (n * 4.6 + 2)), 1.3, C.acero)]); }
      default: return [];
    }
  });
}
const DISCO = (r, g) => [[0, -g], [r - 1, -g], [r, -g + 1], [r, g - 1], [r - 1, g], [0, g]];
function barra(o, r = 15, l = 50) { // barra olímpica a lo ancho del cuerpo, con el centro en o
  const M = [X, Z, por(Y, -1)], z = l - 12; return [tubo(mas(o, Z, -l), mas(o, Z, l), 1.25, C.acero), ...[-1, 1].flatMap(s => [torno('d' + r, DISCO(r, 2), mas(o, Z, s * z), M, C.disco), torno('da', DISCO(r * 0.62, 2.25), mas(o, Z, s * z), M, [0.2, 0.26, 0.4]), torno('t', DISCO(2.6, 3.4), mas(o, Z, s * (z + 1)), M, C.acero, 0.3)])];
}
const manc = (o, ej, k = 1) => { const y = uni(ej), x = orto(Math.abs(y[1]) < 0.9 ? Y : X, y), M = [x, y, cruz(x, y)]; return [tubo(mas(o, y, -6 * k), mas(o, y, 6 * k), 1.3, C.acero), ...[-1, 1].map(s => torno('m' + k, [[0, -3 * k], [4.4 * k, -3 * k], [5.4 * k, -1.9 * k], [5.4 * k, 1.9 * k], [4.4 * k, 3 * k], [0, 3 * k]], mas(o, y, s * 7.6 * k), M, C.goma))]; };
function objeto3([t, en, a = 0, b = 0, c = 0, e = 0], E, an, v) {
  const { X: P } = E, ps = en === 'm' ? LADOS.map(([l]) => ({ l, o: P['mano' + l], ej: P['eje' + l], d: P['dir' + l], pal: P['palma' + l], s: l === 'D' ? 1 : -1 })) : en === 'f' ? LADOS.map(([l]) => ({ l, o: P['pie' + l], ej: Z, s: l === 'D' ? 1 : -1 })) : [];
  const med = ps.length ? mezcla(ps[0].o, ps[1].o, 0.5) : null, [F, U] = P.Rt, uno = an.solo ? ps.filter(p => p.l === an.solo) : ps;
  const cuerda = (p, q, r, col) => tubo(p, q, r, col, { b: 0.05 });
  const asa = an.asa; // dónde sale el cable: punto fijo [x, y, z]
  switch (t) {
    case 'barra': return en === 'm' ? barra(med) : en === 's' ? barra(mas(mas(P.torax, U, an.by ?? 9), F, an.bx ?? -7)) : barra(mas(mas(P.cadera, F, an.barraH?.[0] ?? 10.5), U, an.barraH?.[1] ?? 1));
    case 'barraCh': return barra(med, 10, 42);
    case 'barraF': return barra(med);
    case 'manc': return en === 'm' ? uno.flatMap(p => manc(p.o, p.ej)) : manc(mas(mas(P.cadera, F, an.mancF ?? 12), U, an.mancU ?? 1), Z, 1.5);
    case 'mancU': return manc(med, an.ejeU ? an.ejeU : Z, 1.1);
    case 'mancV': return manc(mas(med, U, -2), U, 1.25);
    case 'botella': return uno.flatMap(p => { const y = uni(p.ej[1] > -0.3 ? p.ej : por(p.ej, -1)), x = orto(Math.abs(y[1]) < 0.9 ? Y : X, y); return [torno('bo', [[0, -9], [3, -9], [3.4, -8], [3.4, 3], [3, 5], [1.3, 7.6], [1.3, 9]], p.o, [x, y, cruz(x, y)], C.agua, 0.3), torno('ta', [[1.6, 8.6], [1.6, 10.6], [0, 10.6]], p.o, [x, y, cruz(x, y)], [0.15, 0.35, 0.7])]; });
    case 'kettle': { const ab = an.kdir ? uni(apl([F, U, cruz(F, U)], an.kdir)) : uni(mas(por(uni(mas(ps[0].d, ps[1].d)), an.kd ?? 1), [0, -1, 0], an.kg ?? 1)), z = orto(Z, ab), M = [cruz(por(ab, -1), z), por(ab, -1), z], M2 = [z, por(ab, -1), cruz(z, por(ab, -1))]; return [aro(5, 1.35, mas(med, ab, 4.2), M2, C.goma, { g0: -0.35, g1: Math.PI + 0.35, e: [1, 1.05, 1] }), bola(mas(med, ab, 13.5), 8.6, C.goma, { M, b: 0.25 }), torno('kb', [[0, -1], [5, -1], [5, 1], [0, 1]], mas(med, ab, 21), M, [0.2, 0.24, 0.33])]; }
    case 'mochila': { const q = uno.length === 1 ? uno[0].o : med, o = an.mcuerpo ? mas(med, F, 4) : mas(mas(q, Y, -16), X, an.mochAde || 0), M = an.mcuerpo ? [F, U, cruz(F, U)] : [X, Y, Z]; return [caja(o, [13, 26, 20], C.moch, { M, r: 5 }), caja(mas(mas(o, M[0], 6.5), M[1], -4), [5, 11, 14], C.moch2, { M, r: 2.2 }), aro(4, 0.9, mas(o, M[1], 13), [M[2], M[1], por(M[0], -1)], C.moch2, { g0: 0, g1: Math.PI })]; }
    case 'mochilaEsp': { const o = mas(mas(P.torax, F, -8.6), U, -9), M = P.Rt; return [caja(o, [13, 27, 21], C.moch, { M, r: 5 }), caja(mas(mas(o, F, -6), U, -4), [5, 11, 15], C.moch2, { M, r: 2.2 })]; }
    case 'cable': { const q = asa || [a, y2(b), 0]; const nu = an.nudoCab ? mas(P.cabeza, uni(menos(q, P.cabeza)), an.nudoCab) : mas(med, uni(menos(q, med)), an.nudo || 5); return an.cuerdaT ? [cuerda(nu, q, 0.55, C.cable), ...ps.map(p => cuerda(nu, mas(p.o, p.ej, -4), 1.1, [0.85, 0.82, 0.72]))] : [cuerda(med, q, 0.55, C.cable)]; }
    case 'cable2': return ps.map(p => cuerda(p.o, [-6, y2(b), p.s * 66], 0.55, C.cable));
    case 'cableD': return [cuerda(P['mano' + an.solo], asa, 0.55, C.cable)];
    case 'bandaDom': { const q = [a, y2(b), 0]; return LADOS.flatMap(([l, s]) => { const z = s * 4.5, ps2 = [[q[0], q[1], z], mas(mas(P.cabeza, F, 13), Z, z), mas(mas(mas(P.torax, F, 15.5), U, 2), Z, z), mas(mas(P['rodilla' + l], F, 5), Y, 2)]; return ps2.slice(1).map((p, k) => cuerda(ps2[k], p, 0.9, C.banda)); }); } // banda de ayuda: baja por delante de la cara y del pecho hasta la rodilla
    case 'banda': { const q = asa || [a, y2(b), 0]; return en === 'f' ? [cuerda(mas(P.pieD, [0, 2, 0]), q, 0.9, C.banda), cuerda(mas(P.pieI, [0, 2, 0]), q, 0.9, C.banda)] : uno.map(p => cuerda(p.o, an.asaZ ? [q[0], q[1], p.s * an.asaZ] : q, 0.9, C.banda)); }
    case 'bandaF': return LADOS.flatMap(([l]) => [cuerda(P['mano' + l], mas(P['pie' + l], [3, -P['pie' + l][1] + 1, 0]), 0.9, C.banda)]).concat([cuerda(mas(P.pieD, [3, -P.pieD[1] + 0.9, 0]), mas(P.pieI, [3, -P.pieI[1] + 0.9, 0]), 0.9, C.banda)]);
    case 'bandaM': return [cuerda(P.manoD, P.manoI, 0.9, C.banda), ...ps.map(p => cuerda(p.o, mas(p.o, [0, -7, p.s * 2]), 0.8, C.banda))];
    case 'toallaM': { const a0 = mas(P.manoD, Z, 5), a1 = mas(P.manoI, Z, -5), m = mezcla(a0, a1, 0.5), h = Math.max(m[1], P.cabeza[1] + 12); if (h - m[1] < 1 || V.largo(menos(m, P.cabeza)) > 22) return [tubo(a0, a1, 1.7, C.tela, { b: 0 })]; const c = [m[0], h, m[2]], c0 = mezcla(a0, c, 0.5), c1 = mezcla(a1, c, 0.5); c0[1] = Math.max(c0[1], h - 3); c1[1] = Math.max(c1[1], h - 3); return [[a0, c0], [c0, c], [c, c1], [c1, a1]].map(([p, q]) => tubo(p, q, 1.7, C.tela, { b: 0 })); } // si la cabeza queda en medio, la toalla pasa por encima
    case 'bandaPies': return [cuerda(mas(P.pieD, [2, 5, 2]), mas(P.pieI, [2, 5, -2]), 0.9, C.banda), cuerda(mas(P.pieD, [-3, 5, 2]), mas(P.pieI, [-3, 5, -2]), 0.9, C.banda)];
    case 'barraL': { const l = an.barraAncho || 16; return [tubo(mas(med, Z, -l), mas(med, Z, l), 1.3, C.acero)]; }
    // brazo de máquina que baja desde arriba hasta la manija: con pivAlto gira en un punto fijo; sin él, sobre el hombro (mariposa)
    case 'brazoAlto': return uno.flatMap(p => { const top = mas(p.o, p.ej, 6.5), h = P['hombro' + p.l], q = an.pivAlto ? [an.pivAlto[0], an.pivAlto[1], p.s * an.pivAlto[2]] : [h[0] - 2, h[1] + 17, h[2] + p.s * 3];
      const codo = an.pivAlto ? null : [top[0], q[1], top[2]];
      return [tubo(mas(p.o, p.ej, -6), top, 1.5, C.goma), ...(codo ? [tubo(top, codo, 1.6, C.tubo), bola(codo, 1.9, C.tubo), tubo(codo, q, 1.6, C.tubo)] : [tubo(top, q, 1.7, C.tubo)]), bola(q, 2.6, C.acol)]; });
    case 'palanca': return uno.flatMap(p => { const q = an.pivote, j = q && [p.o[0], p.o[1], p.s * q[2]]; return [tubo(mas(p.o, p.ej, -6), mas(p.o, p.ej, 6), 1.4, C.goma), ...(q ? [tubo(p.o, j, 1.3, C.tubo), tubo(j, [q[0], q[1], p.s * q[2]], 1.6, C.tubo), bola(j, 1.9, C.tubo), bola([q[0], q[1], p.s * q[2]], 2.6, C.acol)] : [])]; });
    case 'almohada': return en === 'k' ? LADOS.map(([l, s]) => caja(mas(P['rodilla' + l], [-3, 0, s * (a < 0 ? -8.5 : 9)]), [15, 12, 5], C.acol, { r: 2.2 })) : LADOS.flatMap(([l, s]) => [caja(mas(mezcla(P['codo' + l], P['mano' + l], 0.55), an.almo || [0, 0, 0]), [5, 17, 8], C.acol, { r: 2.2 })]);
    case 'almohadaH': return LADOS.flatMap(([l]) => [caja(mas(P['hombro' + l], [-1, 8.4, 0]), [16, 6, 9], C.acol, { r: 2.6 })]).concat([tubo(mas(P.hombroD, [-8, 9, 0]), [P.hombroD[0] - 34, P.hombroD[1] + 7, 8], 1.7, C.tubo), tubo(mas(P.hombroI, [-8, 9, 0]), [P.hombroI[0] - 34, P.hombroI[1] + 7, -8], 1.7, C.tubo)]);
    case 'rodillo': { const q = mezcla(P.pieD, P.pieI, 0.5), u = uni(menos(mezcla(P.rodillaD, P.rodillaI, 0.5), q)), f = orto(a ? por(X, 1) : X, u), n = orto(cruz(Z, u), u), o = mas(mas(q, u, 5), n, an.rodLado ?? -7), pi = an.eje || mezcla(P.rodillaD, P.rodillaI, 0.5); return [tubo(mas(o, Z, -15), mas(o, Z, 15), 3.6, C.acol, { b: 0.08 }), tubo(mas(o, Z, 17), mas(pi, Z, 17), 1.6, C.tubo), tubo(mas(o, Z, 14), mas(o, Z, 18), 1.4, C.tubo)]; }
    case 'plataformaV': case 'plataforma': { const q = mezcla(P.pieD, P.pieI, 0.5), R = P.RpieD, d = orto([R[0][0], R[0][1], 0], Z), up = cruz(Z, d), o = mas(mas(q, up, -8.4), d, 4); return [caja(o, [44, 4, 46], C.acol, { M: [d, up, Z], r: 1.2 }), ...[-1, 1].map(s => tubo(mas(mas(o, up, -2), Z, s * 18), mas(mas(o, up, -44), Z, s * 18), 2, C.tubo)),
      ...(an.discos ? [-1, 1].flatMap(s => { const c = mas(mas(mas(o, up, -12), d, -6), Z, s * 26); return [tubo(mas(c, Z, -s * 4), mas(c, Z, s * 12), 1.5, C.acero), ...[0, 1].map(k => torno('d12', DISCO(12, 2), mas(c, Z, s * (2 + k * 4.4)), [d, Z, up], C.disco))]; }) : [])]; }
    // máquinas de su gym
    case 'palancaC': { const o = mas(P.cadera, Y, 10.5), q = [166, 16, 0]; return [tubo(mas(o, Z, -23), mas(o, Z, 23), 4.2, C.acol, { b: 0.08 }), ...[-1, 1].map(s => tubo(mas(o, Z, s * 24), [q[0], q[1], s * 24], 1.8, C.tubo)), ...barra(q, 15, 42)]; }
    case 'rodilloT': { const o = mas(P.pieD, [-6, 5, 0]), q = [P.cadera[0] + 6, P.cadera[1] - 2, 21]; return [tubo([o[0], o[1], o[2] - 7], [o[0], o[1], o[2] + 7], 3.4, C.acol, { b: 0.08 }), tubo([o[0], o[1], o[2] + 8], [o[0], o[1], 21], 1.4, C.tubo), tubo([o[0], o[1], 21], q, 1.6, C.tubo), bola(q, 2.6, C.acol)]; }
    case 'apoyoRod': { const k = mezcla(P.rodillaD, P.rodillaI, 0.5), pi = mezcla(P.pieD, P.pieI, 0.5), o = mas(mezcla(k, pi, 0.45), Y, -6); return [caja(o, [30, 4.5, 32], C.acol, { r: 2 }), tubo([o[0], 2, 0], [o[0], o[1] - 2.2, 0], 2.4, C.tubo), caja([o[0], 1.5, 0], [32, 3, 26], C.tubo, { r: 1 })]; }
    case 'almoEsp': { const o = mas(mas(P.torax, F, -10.5), U, 9); return [caja(o, [7, 15, 32], C.acol, { M: P.Rt, r: 2.6 }), ...[-1, 1].map(s => tubo(mas(o, Z, s * 17), mas(P.cadera, Z, s * 17), 1.6, C.tubo)), ...[-1, 1].map(s => bola(mas(P.cadera, Z, s * 17), 2.6, C.acol))]; }
    case 'apoyaBrazo': return LADOS.flatMap(([l, s]) => { const o = mas(mezcla(P['codo' + l], P['mano' + l], 0.38), Y, -4.6), atras = [P.cadera[0] - 13, o[1], o[2]]; return [caja(o, [24, 4, 9], C.acol, { r: 1.8 }), tubo(mas(o, X, -10), atras, 1.6, C.tubo)]; });
    case 'polos': return ps.flatMap(p => { const q = [146, 42, p.s * 15], d = uni(menos(p.o, q)); return [tubo(q, mas(p.o, d, 4), 1.6, C.tubo), tubo(mas(p.o, d, -5), mas(p.o, d, 6), 2, C.goma), bola(q, 2.4, C.acol)]; });
    case 'pedalesE': return LADOS.flatMap(([l, s]) => { const p = P['pie' + l], o = [p[0] + 3, p[1] - 8.6, s * 10]; return [caja(o, [26, 2.4, 11], C.goma, { r: 0.8 }), tubo([o[0] - 10, o[1] - 1.5, s * 10], [44, 7, s * 10], 1.6, C.tubo), tubo([o[0] + 10, o[1] - 1.5, s * 10], [138, 26, s * 10], 1.4, C.acero)]; });
    case 'rueda': { const o = [med[0], 9.5, 0]; return [tubo(mas(o, Z, -14), mas(o, Z, 14), 1.4, C.acero), torno('ru', [[0, -3], [8, -3], [9.5, -1.8], [9.5, 1.8], [8, 3], [0, 3]], o, [X, Z, por(Y, -1)], C.goma)]; }
    case 'panos': return LADOS.map(([l]) => caja([P['pie' + l][0] + 1, 0.6, P['pie' + l][2]], [22, 1, 13], C.tela, { r: 0.4, b: 0 }));
    case 'pedales': { const c0 = [a, y2(b), 0]; return [tubo([a, c0[1], -8], [a, c0[1], 8], 2, C.acero), ...LADOS.flatMap(([l, s]) => { const p = [P['pie' + l][0] + 6, P['pie' + l][1] - 7, 0]; return [tubo([a, c0[1], s * 7], [p[0], p[1], s * 7], 1.3, C.acero), caja([p[0], p[1], s * 11], [9, 2, 9], C.goma, { r: 0.8 })]; })]; }
    case 'asiento': return [caja([P.cadera[0], P.cadera[1] - 12, 0], [26, 5, 26], C.acol, { r: 2.2 })];
    case 'cuerda': { const g = (v || 0) * 2 * Math.PI, c0 = mas(med, [0, 8, 0]), n = 22, l = []; const p = i => { const q = i / n * Math.PI, r = Math.sin(q), z = -Math.cos(q) * Math.abs(ps[0].o[2]) * (1 + 0.5 * r); return [c0[0] + Math.sin(g) * 74 * Math.pow(r, 0.8), c0[1] - 8 + Math.cos(g) * -74 * Math.pow(r, 0.8) * (Math.cos(g) > 0 ? Math.min(1, (c0[1] - 8 - 0.8) / 74) : 1), z]; }; for (let i = 0; i < n; i++) l.push(tubo(p(i), p(i + 1), 0.65, C.rojo, { b: 0.05 })); return l; }
    case 'toalla': return [tubo(mas(P.manoD, [0, 0, 0]), [a, y2(b), 4], 1.6, C.tela, { b: 0 }), tubo(mas(P.manoI, [0, 0, 0]), [a, y2(b), -4], 1.6, C.tela, { b: 0 })];
    case 'respaldo': { const q = mas(P.torax, F, -11), w = mas(P.cadera, F, -11.5), R = cruz(F, U);
      const hombros = an.hombreras ? LADOS.map(([l]) => caja(mas(mas(P['hombro' + l], U, 5.2), F, -1.5), [15, 4.5, 9], C.acol, { M: [F, U, R], r: 2 })) : [-1, 1].map(s => caja(mas(mas(mas(P.torax, U, 12), F, -1), Z, s * 15), [16, 5, 7], C.acol, { M: P.Rt, r: 2.2 }));
      const discos = an.discos ? [-1, 1].flatMap(s => { const c = mas(mas(mas(P.torax, F, -19), U, -6), Z, s * 22); return [tubo(c, mas(c, Z, s * 13), 1.5, C.acero), ...[0, 1].map(k => torno('d15', DISCO(15, 2), mas(c, Z, s * (3 + k * 4.4)), [F, Z, U], C.disco))]; }) : [];
      return [pad(mas(q, U, 16), mas(w, U, -8), 7, 28), ...hombros, ...discos]; }
    default: return [];
  }
}

const quietas = new Map();
/* Escena completa del ejercicio en el tramo i, momento t */
export function escena(nombre, i, t, sexo, v = 0) {
  const an = ANIM3[nombre] || ANIM3.sentadilla, e = postura(an, i, t, sexo), E = armar(sexo, e);
  if (!quietas.has(nombre)) quietas.set(nombre, fondo3(an.d));
  return { E, X: E.X, piezas: [...quietas.get(nombre), ...(an.o || []).flatMap(o => objeto3(o, E, an, v))] };
}
// Puntos que deben caber en el cuadro
export function contorno(nombre, sexo) {
  const an = ANIM3[nombre] || ANIM3.sentadilla, n = an.ciclo ? an.p.length : Math.max(1, an.p.length - 1), l = []; let c = [0, 0, 0], k = 0;
  for (let i = 0; i < n; i++) for (const t of [0, 0.33, 0.67, 1]) {
    const { X: P } = escena(nombre, i, t, sexo); l.push([...P.cabeza, 11.5], [...P.cadera, 11]);
    for (const [s] of LADOS) l.push([...P['mano' + s], 7], [...P['codo' + s], 4.5], [...P['pie' + s], 6.5], [...P['punta' + s], 4], [...P['rodilla' + s], 6.5], [...P['hombro' + s], 6.5]);
    for (const o of an.o || []) { const z = { barra: 15, barraF: 15, barraCh: 10 }[o[0]]; if (z) { const q = o[1] === 'm' ? mezcla(P.manoD, P.manoI, 0.5) : o[1] === 's' ? P.torax : P.cadera; l.push([q[0], q[1], 30, z], [q[0], q[1], -30, z]); } }
    if (an.arma) l.push([...mas(P.manoD, P.ejeD, an.arma > 0 ? 64 : 20), 8]);
    c = mas(c, P.cadera); k++;
  }
  for (const p of an.ve || []) l.push(p);
  const xs = l.map(p => p[0]), zs = l.map(p => p[2]); return { l, cen: [(Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2] };
}
export { A2, pintados };
