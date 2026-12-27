// Persona en 3D dibujada en el celular, sin internet: carga img/cuerpo.bin (cuerpo libre de MakeHuman, licencia CC0)
// y la mueve con huesos de verdad. Aquí van el esqueleto, los músculos y el dibujo; las posturas están en escena3d.js.

/* ---------- vectores ---------- */
export const V = {
  mas: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], menos: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], por: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  pt: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  largo: a => Math.hypot(a[0], a[1], a[2]), uni: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mezcla: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
const { mas, menos, por, pt, cruz, largo, uni, mezcla } = V;
export const orto = (a, d) => uni(mas(a, d, -pt(a, d)));                     // a sin su parte a lo largo de d
// Rotaciones como matrices de 3 columnas
export const marco = (d, a) => { const e1 = uni(d), e3 = orto(a, e1); return [e1, cruz(e3, e1), e3]; };
export const apl = (M, v) => [M[0][0] * v[0] + M[1][0] * v[1] + M[2][0] * v[2], M[0][1] * v[0] + M[1][1] * v[1] + M[2][1] * v[2], M[0][2] * v[0] + M[1][2] * v[1] + M[2][2] * v[2]];
const tras = M => [[M[0][0], M[1][0], M[2][0]], [M[0][1], M[1][1], M[2][1]], [M[0][2], M[1][2], M[2][2]]];
export const prod = (A, B) => B.map(c => apl(A, c));
const llevar = (a, b) => prod(b, tras(a));                                     // gira el marco a hasta el marco b
export const gira = (eje, g) => { const [x, y, z] = uni(eje), c = Math.cos(g), s = Math.sin(g), t = 1 - c; return [[t * x * x + c, t * x * y + s * z, t * x * z - s * y], [t * x * y - s * z, t * y * y + c, t * y * z + s * x], [t * x * z + s * y, t * y * z - s * x, t * z * z + c]]; };
export const minima = (a, b) => { const e = cruz(a, b), s = largo(e), c = pt(a, b); return s < 1e-5 ? (c > 0 ? gira([0, 1, 0], 0) : gira(orto([0.13, 0.2, 0.97], a), Math.PI)) : gira(e, Math.atan2(s, c)); };
function cuat(M) {
  const [a, b, c] = M, tr = a[0] + b[1] + c[2]; let q;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(b[2] - c[1]) / s, (c[0] - a[2]) / s, (a[1] - b[0]) / s, s / 4]; }
  else if (a[0] > b[1] && a[0] > c[2]) { const s = Math.sqrt(1 + a[0] - b[1] - c[2]) * 2; q = [s / 4, (b[0] + a[1]) / s, (c[0] + a[2]) / s, (b[2] - c[1]) / s]; }
  else if (b[1] > c[2]) { const s = Math.sqrt(1 + b[1] - a[0] - c[2]) * 2; q = [(b[0] + a[1]) / s, s / 4, (c[1] + b[2]) / s, (c[0] - a[2]) / s]; }
  else { const s = Math.sqrt(1 + c[2] - a[0] - b[1]) * 2; q = [(c[0] + a[2]) / s, (c[1] + b[2]) / s, s / 4, (a[1] - b[0]) / s]; }
  return q;
}
const matC = ([x, y, z, w]) => [[1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]];
export function medio(A, B, t) { // entre dos rotaciones
  const a = cuat(A); let b = cuat(B), c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (c < 0) { b = b.map(x => -x); c = -c; }
  const w = Math.acos(Math.min(1, c)), s = Math.sin(w), p = s < 1e-4 ? 1 - t : Math.sin((1 - t) * w) / s, q = s < 1e-4 ? t : Math.sin(t * w) / s;
  return matC(a.map((x, i) => x * p + b[i] * q));
}

/* ---------- archivo del cuerpo ---------- */
let datos = null, cargando = null;
export const listo = () => !!datos;
export function leer(buf) {
  const d = new DataView(buf), l = d.getUint32(0, true), c = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, l))); let o = 4 + l;
  const toma = (T, n) => { const x = new T(buf, o, n); o += Math.ceil(n * T.BYTES_PER_ELEMENT / 4) * 4; return x; };
  const idx = toma(Uint16Array, c.t), pos = { H: toma(Int16Array, c.n * 3), M: toma(Int16Array, c.n * 3) }, hu = toma(Uint8Array, c.n * 4), pe = toma(Uint8Array, c.n * 4), mat = toma(Uint8Array, c.n);
  datos = { ...c, idx, hu, pe, mat, sexo: {} };
  for (const s of ['H', 'M']) datos.sexo[s] = reposo(Float32Array.from(pos[s], x => x / c.e), idx, c[s]);
  return datos;
}
export const cargar = () => cargando ??= fetch(new URL('../img/cuerpo.bin', import.meta.url)).then(r => { if (!r.ok) throw Error('cuerpo'); return r.arrayBuffer(); }).then(leer).catch(e => { cargando = null; throw e; });
const LADOS = [['D', 1], ['I', -1]];
function normales(pos, idx) {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], v = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]], w = cruz(u, v);
    for (const k of [a, b, c]) { n[k] += w[0]; n[k + 1] += w[1]; n[k + 2] += w[2]; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
function reposo(pos, idx, j) { // marcos de cada hueso con el cuerpo en reposo
  const n = normales(pos, idx), m = {}, L = {};
  for (const [l, s] of LADOS) {
    const u = uni(menos(j['codo' + l], j['brazo' + l])), w = uni(menos(j['mano' + l], j['codo' + l])), h = uni(cruz(u, w)), d = uni(menos(j['nud' + l], j['mano' + l])), t = orto(menos(j['ind' + l], j['men' + l]), d);
    const mu = uni(menos(j['pierna' + l], j['muslo' + l])), pi = uni(menos(j['pie' + l], j['pierna' + l])), pu = menos(j['punta' + l], j['pie' + l]);
    m['brazo' + l] = marco(u, h); m['ante' + l] = marco(w, h); m['giro' + l] = marco(w, t); m['mano' + l] = marco(d, t); m['muslo' + l] = marco(mu, [0, 0, -1]); m['pierna' + l] = marco(pi, [0, 0, -1]); m['pie' + l] = marco([pu[0], 0, pu[2]], [0, 0, 1]);
    m['u' + l] = u; m['palma' + l] = s > 0 ? cruz(t, d) : cruz(d, t); m['d' + l] = d; m['t' + l] = t;
  }
  L.muslo = largo(menos(j.piernaD, j.musloD)); L.pierna = largo(menos(j.pieD, j.piernaD)); L.brazo = largo(menos(j.codoD, j.brazoD)); L.ante = largo(menos(j.manoD, j.codoD)); L.torso = (j.brazoD[1] + j.brazoI[1]) / 2 - j.cadera[1]; L.tob = j.pieD[1]; L.torax = j.torax[1] - j.cadera[1]; L.hombro = j.brazoD[2]; L.cadera = j.musloD[2];
  return { pos, nor: n, j, m, L };
}
export const medidas = s => datos.sexo[s].L;

/* ---------- esqueleto: de la postura a la posición de cada hueso ----------
   e = { H: centro de la cadera, Rp: rotación de la pelvis, Rt: rotación del tórax, cuello: [flexión, giro], brazos: {D, I}, piernas: {D, I} }
   brazo: { u, w } direcciones, o { a: punto del agarre, polo: hacia dónde va el codo }; más mano: { d, t, puno }
   pierna: { a: tobillo, polo: hacia dónde va la rodilla, d: dirección del pie, lat: eje del pie } */
export function dosHuesos(o, a, l1, l2, polo) {
  const v = menos(a, o), d = Math.max(Math.abs(l1 - l2) + 0.5, Math.min(largo(v), l1 + l2 - 0.02)), e = uni(v), q = orto(polo, e), c = (l1 * l1 + d * d - l2 * l2) / (2 * d), s = Math.sqrt(Math.max(0, l1 * l1 - c * c));
  const j = mas(mas(o, e, c), q, s), f = mas(o, e, d);
  return { j, f, u: uni(menos(j, o)), w: uni(menos(f, j)), bis: cruz(q, e) };
}
export const AGARRE = 6.4;
export function armar(sexo, e) {
  const { j, m, L } = datos.sexo[sexo], R = {}, P = {}, pone = (h, M, rep, en) => { R[h] = M; P[h] = mas(en, apl(M, rep), -1); P[h].en = en; };
  const { H, Rp, Rt } = e, X = {}; X.cadera = H;
  const cad = (h, M, o, rep, rep0) => { const en = mas(o, apl(R.ult, menos(rep, rep0))); pone(h, M, rep, en); R.ult = M; return en; };
  pone('pelvis', Rp, j.cadera, H); R.ult = Rp;
  let o = cad('lumbar', medio(Rp, Rt, 0.34), H, j.lumbar, j.cadera); o = cad('dorsal', medio(Rp, Rt, 0.72), o, j.dorsal, j.lumbar); o = cad('torax', Rt, o, j.torax, j.dorsal);
  const T = o, [cf = 0, cg = 0, cl = 0] = e.cuello || [], Rn = prod(Rt, prod(gira([0, 1, 0], cg), prod(gira([0, 0, 1], -cf), gira([1, 0, 0], cl))));
  o = cad('cuello', medio(Rt, Rn, 0.5), T, j.cuello, j.torax); o = cad('cabeza', Rn, o, j.cabeza, j.cuello); X.cabeza = mas(o, apl(Rn, [2, 8, 0])); X.Rn = Rn; X.cab = o; X.Rp = Rp; delete R.ult;
  X.torax = T; X.Rt = Rt;
  for (const [l, s] of LADOS) {
    const b = e.brazos[l], cl0 = mas(T, apl(Rt, menos(j['clav' + l], j.torax))), lat = apl(Rt, [0, 0, s]), arriba = apl(Rt, [0, 1, 0]), fr = apl(Rt, [1, 0, 0]);
    const hombro = M => mas(cl0, apl(M, menos(j['brazo' + l], j['clav' + l])));
    // al subir el brazo también sube la clavícula, como en el cuerpo real
    const dir = b.u || uni(menos(b.a, hombro(Rt))), sube = Math.max(0, (Math.acos(Math.max(-1, Math.min(1, -pt(dir, arriba)))) - 1.15) / 2) * 0.62, adel = Math.max(-0.5, Math.min(1, pt(dir, fr))) * 0.2 + (b.omo || 0);
    const Rc = prod(gira(fr, s * -sube), prod(gira(arriba, s * adel), Rt)), h = hombro(Rc); pone('clav' + l, Rc, j['clav' + l], cl0);
    const man = b.mano || {}, sigue = !man.d, lf = L.ante + (b.muneca ? 0 : sigue ? AGARRE : 0);
    let q;
    if (b.u) { const u = uni(b.u), w = uni(b.w), jn = mas(h, u, L.brazo), x = cruz(u, w), sn = largo(x), ba = apl(minima(por(arriba, -1), u), apl(Rt, [0, 0, 1])); q = { j: jn, f: mas(jn, w, L.ante), u, w, bis: orto(mas(x, ba, Math.max(0.02, 0.3 - sn) * (pt(x, ba) < 0 ? 0.3 : 1)), u) }; }
    else { const a = b.recto ? mezcla(b.a, mas(h, uni(menos(b.a, h)), (L.brazo + lf) * 0.998), b.recto) : b.a; q = dosHuesos(h, a, L.brazo, lf, b.polo); q.f = mas(q.j, q.w, L.ante); }
    const { u, w, bis } = q, Rb = llevar(m['brazo' + l], marco(u, bis)), Rmin = prod(minima(apl(Rt, m['u' + l]), u), Rt), Ra = llevar(m['ante' + l], marco(w, bis));
    pone('brazo1' + l, medio(Rmin, Rb, 0.45), j['brazo' + l], h); { const M = Rb, rep = mas(j['brazo' + l], menos(j['codo' + l], j['brazo' + l]), 0.5); pone('brazo2' + l, M, rep, mas(h, u, L.brazo / 2)); }
    const d = man.d ? uni(man.d) : w, t = orto(man.t || cruz(bis, w), d), Rm = llevar(m['mano' + l], marco(d, t)), Rg = llevar(m['giro' + l], marco(w, orto(t, w)));
    pone('ante1' + l, medio(Ra, Rg, 0.25), j['codo' + l], q.j); pone('ante2' + l, medio(Ra, Rg, 0.8), mas(j['codo' + l], menos(j['mano' + l], j['codo' + l]), 0.5), mas(q.j, w, L.ante / 2));
    pone('mano' + l, Rm, j['mano' + l], q.f);
    const palma = s > 0 ? cruz(t, d) : cruz(d, t), c = man.puno ?? 0.12, eje = cruz(d, palma);
    const D1 = prod(gira(eje, c * 1.35), Rm), n1 = mas(q.f, apl(Rm, menos(j['nud' + l], j['mano' + l]))), D2 = prod(gira(eje, c * 2.75), Rm), n2 = mas(n1, apl(D1, menos(j['fal' + l], j['nud' + l])));
    pone('dedos1' + l, D1, j['nud' + l], n1); pone('dedos2' + l, D2, j['fal' + l], n2);
    pone('pulgar' + l, prod(gira(eje, c * 0.55), prod(gira(d, -s * c * 0.75), Rm)), j['pul' + l], mas(q.f, apl(Rm, menos(j['pul' + l], j['mano' + l]))));
    X['hombro' + l] = h; X['codo' + l] = q.j; X['muneca' + l] = q.f; X['mano' + l] = mas(mas(q.f, d, AGARRE), palma, 1.7); X['eje' + l] = t; X['dir' + l] = d; X['palma' + l] = palma;

    const g = e.piernas[l], c0 = mas(H, apl(Rp, menos(j['muslo' + l], j.cadera))), k = dosHuesos(c0, g.a, L.muslo, L.pierna, g.polo);
    pone('muslo' + l, llevar(m['muslo' + l], marco(k.u, k.bis)), j['muslo' + l], c0); pone('pierna' + l, llevar(m['pierna' + l], marco(k.w, k.bis)), j['pierna' + l], k.j);
    const Rf = llevar(m['pie' + l], marco(g.d, g.lat)); pone('pie' + l, Rf, j['pie' + l], k.f);
    const pu = [j['punta' + l][0], 2, j['punta' + l][2]], en = mas(k.f, apl(Rf, menos(pu, j['pie' + l]))); pone('punta' + l, g.dobla ? prod(gira(apl(Rf, [0, 0, 1]), g.dobla), Rf) : Rf, pu, en);
    X['pelvis' + l] = c0; X['rodilla' + l] = k.j; X['pie' + l] = k.f; X['punta' + l] = mas(en, apl(R['punta' + l], [3, 0, 0])); X['Rpie' + l] = Rf;
  }
  const Q = new Float32Array(datos.huesos.length * 4), D = new Float32Array(datos.huesos.length * 4);
  datos.huesos.forEach((h, i) => {
    const q = cuat(R[h]), t = P[h], [x, y, z, w] = q; Q.set(q, i * 4);
    D.set([0.5 * (t[0] * w + t[1] * z - t[2] * y), 0.5 * (-t[0] * z + t[1] * w + t[2] * x), 0.5 * (t[0] * y - t[1] * x + t[2] * w), 0.5 * (-t[0] * x - t[1] * y - t[2] * z)], i * 4);
  });
  return { Q, D, X };
}

/* ---------- músculos: qué parte del cuerpo se pinta ---------- */
const mascaras = {};
function mascara(sexo, mus) { // 0..1 por vértice; el borde queda en 0.5
  const k = sexo + mus; if (mascaras[k]) return mascaras[k];
  const { pos, j, L } = datos.sexo[sexo], { hu, pe, huesos, mat, n } = datos, r = new Float32Array(n), G = 180 / Math.PI;
  const grupo = huesos.map(h => /^(brazo|ante|mano|dedos|pulgar)/.test(h) ? 1 : /^(muslo|pierna|pie|punta)/.test(h) ? 2 : /^(cuello|cabeza)/.test(h) ? 3 : 0);
  const u = uni(menos(j.codoD, j.brazoD)), w = uni(menos(j.manoD, j.codoD)), fb = orto(w, u), mu = uni(menos(j.piernaD, j.musloD)), pi = uni(menos(j.pieD, j.piernaD)), cy = j.cadera[1], sy = j.brazoD[1];
  const cil = (p, o, d, l, f) => { const v = menos(p, o), t = pt(v, d) / l, lado = cruz(d, f), q = mas(v, d, -pt(v, d)); return [t, Math.atan2(pt(q, lado), pt(q, f)) * G]; };
  const gota = (t, a, t0, t1, a0, aw) => { let da = Math.abs(a - a0); if (da > 180) da = 360 - da; return 1 - Math.pow(Math.abs((t - (t0 + t1) / 2) / ((t1 - t0) / 2)), 2.2) - Math.pow(da / aw, 2.2); };
  const elip = (p, c, e, q = 2) => 1 - Math.pow(Math.abs((p[0] - c[0]) / e[0]), q) - Math.pow(Math.abs((p[1] - c[1]) / e[1]), q) - Math.pow(Math.abs((p[2] - c[2]) / e[2]), q);
  for (let i = 0; i < n; i++) {
    if (mat[i]) continue;
    const g = [0, 0, 0, 0]; for (let t = 0; t < 4; t++) g[grupo[hu[i * 4 + t]]] += pe[i * 4 + t] / 255;
    const p = [pos[i * 3], pos[i * 3 + 1], Math.abs(pos[i * 3 + 2])]; let v = -1;
    if (g[3] > 0.6) { r[i] = 0; continue; }
    const brazo = () => cil(p, j.brazoD, u, L.brazo, fb), ante = () => cil(p, j.codoD, w, L.ante, orto(por(u, 1), w)), muslo = () => cil(p, j.musloD, mu, L.muslo, orto([1, 0, 0], mu)), pierna = () => cil(p, j.piernaD, pi, L.pierna, orto([1, 0, 0], pi));
    // en el muslo y la pierna: 0° delante, -90° afuera, 90° adentro, 180° atrás
    if (g[1] > 0.5) { const [t, a] = brazo(); if (mus === 'bic') v = gota(t, a, 0.22, 1, 0, 68); if (mus === 'tri') v = gota(t, a, 0.16, 1, 180, 88); if (mus === 'ant') { const [q] = ante(); v = t > 0.9 ? 1 - Math.pow(Math.abs((q - 0.32) / 0.44), 3) : -1; } }
    if (mus === 'del') v = elip(p, mas(mas(j.brazoD, u, 2.6), [0, 1, 0.8]), [7.6, 8.8, 7.4]);
    if (g[2] > 0.35 || p[1] < cy + 12 && g[1] < 0.3) {
      const [t, a] = muslo(), [q, b] = pierna();
      if (mus === 'cua') v = gota(t, a, 0.1, 0.98, -8, 78); if (mus === 'isq') v = gota(t, a, 0.2, 1, 180, 66); if (mus === 'adu') v = gota(t, a, 0.02, 0.72, 95, 48); if (mus === 'fle') v = gota(t, a, -0.14, 0.34, -5, 62);
      if (mus === 'gem') v = gota(q, b, 0, 0.62, 180, 82);
      if (mus === 'glu') v = Math.min(elip(p, [-7, cy - 1.5, 7.4], [9.5, 10.5, 8.4]), (1.5 - p[0]) * 0.4); if (mus === 'med') v = elip(p, [-2.5, cy + 5, 12], [6.6, 7, 7]);
    }
    if (g[1] < 0.55 && g[2] < 0.5) {
      const al = (a, b) => (p[1] - (a + b) / 2) / ((b - a) / 2), del = p[0] - 0.5;
      if (mus === 'abd') v = Math.min(1 - Math.pow(Math.abs(al(cy + 2, sy - 13)), 5) - Math.pow(p[2] / 6.4, 4), del); if (mus === 'obl') v = 1 - Math.pow(Math.abs(al(cy + 3, sy - 15)), 3) - Math.pow(Math.abs((p[2] - 10.8) / 4.6), 3) - (p[0] < -4 ? 1 : 0);
      if (mus === 'pec') v = Math.min(1 - Math.pow(Math.abs((p[1] - sy + 5.6) / 7), 2.6) - Math.pow(Math.abs((p[2] - 8) / 8), 2.8), (p[0] - j.torax[0] - 3) * 0.5);
      const tras = -(p[0] - j.dorsal[0]) * 0.4 + 0.3;
      if (mus === 'dor') v = Math.min(1 - Math.pow(Math.abs(al(cy + 8, sy - 3)), 2.4) - Math.pow(Math.abs((p[2] - 9.4) / 8.6), 2.4), tras + 1.2); if (mus === 'tra') v = Math.min(1.05 - Math.abs(p[2]) / 15 - Math.abs((p[1] - sy - 1) / (p[1] > sy ? 10 : 17)), tras + 0.6); if (mus === 'lum') v = Math.min(1 - Math.pow(Math.abs(al(cy + 4, cy + 19)), 3) - Math.pow(p[2] / 5.6, 3), tras);
    }
    r[i] = Math.max(0, Math.min(1, 0.5 + v * 1.4));
  }
  return mascaras[k] = r;
}

/* ---------- músculos que crecen: el personaje de las estadísticas ----------
   nivel = { pec: 0..1, ... }. Cada músculo se abulta hacia afuera hasta lo que dice CRECE; con 0 queda un poco más delgado que la figura de los ejercicios. */
const CRECE = { H: { pec: 3, del: 3, tra: 2.6, dor: 3.2, lum: 1.1, bic: 2.4, tri: 2.4, ant: 1.5, abd: 0.5, glu: 2.6, med: 1.6, cua: 2.8, isq: 2, adu: 1.3, gem: 2.1 }, M: { pec: 1.2, del: 1.9, tra: 1.5, dor: 2, lum: 0.8, bic: 1.5, tri: 1.5, ant: 0.9, abd: 0.4, glu: 3, med: 2, cua: 2.4, isq: 1.8, adu: 1.1, gem: 1.7 } };
let vecinos = null;
function junto() { // vértices vecinos de cada vértice, en dos listas corridas
  const { idx, n } = datos, s = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < idx.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { s[idx[i + a]].add(idx[i + b]); s[idx[i + b]].add(idx[i + a]); }
  const ini = new Uint32Array(n + 1), l = []; s.forEach((x, i) => { l.push(...x); ini[i + 1] = l.length; }); return { ini, l: Uint32Array.from(l) };
}
export function crecido(sexo, nivel) { // { pos, nor } con los músculos de ese tamaño
  const { pos, nor } = datos.sexo[sexo], { n, mat, idx } = datos; let d = new Float32Array(n);
  for (const [m, tope] of Object.entries(CRECE[sexo])) { const k = tope * (-0.22 + 1.22 * Math.max(0, Math.min(1, nivel[m] || 0))), x = mascara(sexo, m); for (let i = 0; i < n; i++) if (Math.abs(x[i] * k) > Math.abs(d[i])) d[i] = x[i] * k; }
  const { ini, l } = vecinos ??= junto();
  for (let v = 0; v < 9; v++) { const e = new Float32Array(n); for (let i = 0; i < n; i++) { if (mat[i]) continue; let s = 0; for (let k = ini[i]; k < ini[i + 1]; k++) s += d[l[k]]; e[i] = d[i] * 0.4 + s / (ini[i + 1] - ini[i] || 1) * 0.6; } d = e; }
  const p = new Float32Array(pos.length); for (let i = 0; i < p.length; i++) p[i] = pos[i] + nor[i] * d[i / 3 | 0];
  return { pos: p, nor: normales(p, idx) };
}

/* ---------- dibujo con la tarjeta gráfica ---------- */
const VS_LUZ = 'uniform mat4 uVP;uniform vec3 uOjo;';
const FS_LUZ = `
vec3 luz(vec3 c,vec3 n,vec3 p,float brillo){
  vec3 v=normalize(uOjo-p);n=normalize(n);if(dot(n,v)<0.0&&uDoble>0.5)n=-n;
  vec3 L=normalize(uLuz),R=normalize(vec3(-uLuz.x,0.25,-uLuz.z));
  float k=dot(n,L),d=max(0.0,k*0.82+0.18),r=max(0.0,dot(n,R)),cielo=n.y*0.5+0.5;
  vec3 a=mix(vec3(0.40,0.41,0.47),vec3(0.64,0.66,0.70),cielo);
  vec3 o=c*(a+vec3(0.60,0.57,0.52)*d+vec3(0.10,0.12,0.17)*r);
  float f=pow(1.0-max(0.0,dot(n,v)),3.0);
  if(brillo>0.75){ // metal: refleja un cielo claro y un piso oscuro
    float h=reflect(-v,n).y,e=mix(0.14,1.0,smoothstep(-0.35,0.12,h));e=mix(e,0.55,smoothstep(0.22,0.70,h));e+=0.35*smoothstep(0.78,1.0,h);
    return c*(0.24+0.86*e+0.28*d)+vec3(1.0,0.97,0.90)*0.85*pow(max(0.0,dot(n,normalize(L+v))),46.0)+vec3(0.16,0.19,0.24)*f;
  }
  o*=1.0-0.28*f;o+=brillo*pow(max(0.0,dot(n,normalize(L+v))),28.0);
  return o;
}`;
const VS_C = `attribute vec3 aPos,aNor;attribute vec4 aHu,aPe;attribute float aMat;attribute vec4 aMus;uniform vec4 uQ[32],uD[32];${VS_LUZ}varying vec3 vR,vN,vP;varying vec4 vM;varying vec3 vG;varying float vT;
float gr(int g){float s=0.0;for(int i=0;i<4;i++){float h=i==0?aHu.x:i==1?aHu.y:i==2?aHu.z:aHu.w;float p=i==0?aPe.x:i==1?aPe.y:i==2?aPe.z:aPe.w;float q=h<3.5?0.0:h<5.5?3.0:h<7.5?0.0:h<23.5?1.0:2.0;if(q==float(g))s+=p;}return s;}
void main(){
  ivec4 h=ivec4(aHu);vec4 q0=uQ[h.x],q1=uQ[h.y],q2=uQ[h.z],q3=uQ[h.w];vec4 p=aPe;
  p.y*=dot(q0,q1)<0.0?-1.0:1.0;p.z*=dot(q0,q2)<0.0?-1.0:1.0;p.w*=dot(q0,q3)<0.0?-1.0:1.0;
  vec4 r=q0*p.x+q1*p.y+q2*p.z+q3*p.w,d=uD[h.x]*p.x+uD[h.y]*p.y+uD[h.z]*p.z+uD[h.w]*p.w;float l=length(r);r/=l;d/=l;
  vec3 v=aPos+2.0*cross(r.xyz,cross(r.xyz,aPos)+r.w*aPos)+2.0*(r.w*d.xyz-d.w*r.xyz+cross(r.xyz,d.xyz));
  vN=aNor+2.0*cross(r.xyz,cross(r.xyz,aNor)+r.w*aNor);vP=v;vR=aPos;vM=aMus;vT=aMat;vG=vec3(gr(1),gr(2),gr(3));gl_Position=uVP*vec4(v,1.0);
}`;
const FS_C = `precision highp float;uniform vec3 uOjo,uLuz;uniform float uDoble,uSombra,uMujer;varying vec3 vR,vN,vP,vG;varying vec4 vM;varying float vT;
uniform vec3 uBr,uBd,uMs,uMd,uCue,uCad,uCab,uOj;uniform vec3 uMus1,uMus2,uCam,uPan;
${FS_LUZ}
float b(float x){return smoothstep(-0.14,0.14,x);}
void main(){
  if(uSombra>0.5){gl_FragColor=vec4(clamp(1.0-vP.y/150.0,0.12,1.0));return;}
  vec3 piel=vec3(0.86,0.63,0.48),c=piel;float br=0.05;vec3 p=vec3(vR.x,vR.y,abs(vR.z));
  if(vT>2.5){c=vec3(0.17,0.115,0.09);br=0.1;}
  else if(vT>1.5){float e=length(p-uOj-vec3(1.2,0.0,0.0));vec2 k=vec2(p.y-uOj.y,p.z-uOj.z+0.1);float i=length(k);c=mix(vec3(0.96),vec3(0.20,0.12,0.08),1.0-smoothstep(0.62,0.72,i));br=0.25;}
  else if(vT>0.5){float s=p.y;c=mix(vec3(0.13,0.18,0.32),vec3(0.95,0.96,0.98),smoothstep(1.5,1.75,s));br=0.06;}
  else{
    float tb=dot(p-uBr,uBd)/dot(uBd,uBd),tm=dot(p-uMs,uMd)/dot(uMd,uMd);
    float man=(0.55-tb)*18.0,bra=step(0.5,vG.x);
    vec3 n=(p-uCue-vec3(1.5,1.5,0.0))/vec3(6.6,5.6,7.4);float cue=(length(n)-1.0)*5.0;
    float cam=mix(min(cue,p.y-uCad.y-1.0),man,bra)*step(vG.z,0.6)+(-9.0)*step(0.6,vG.z);
    if(vG.z>0.6)cam=-1.0;
    float pan=mix(min(uCad.y+2.5-p.y,(0.55-tm)*30.0),-1.0,bra);
    vec3 ca=uCam,pa=uPan;
    vec4 mu=smoothstep(0.46,0.54,vM);
    // cara: cejas, labios y pelo
    if(vG.z>0.4){
      vec3 h=p-uCab;float y0=mix(-0.8,8.0,smoothstep(-3.0,-1.6,h.x));y0=mix(y0,4.4,smoothstep(1.6,2.4,h.x));y0=mix(y0,11.4,smoothstep(3.4,6.2,h.x));float lin=h.y-y0;
      vec2 l=vec2((p.y-uOj.y+6.55)/0.62,p.z/2.0);float lab=1.0-dot(l,l);c=mix(c,vec3(0.72,0.39,0.35),smoothstep(0.0,0.5,lab)*step(uOj.x,p.x+2.0)*0.75);
      vec2 j=vec2((p.y-uOj.y-2.5+0.13*(p.z-2.6)*(p.z-2.6))/0.4,(p.z-3.0)/1.8);float cj=1.0-dot(j,j);c=mix(c,vec3(0.22,0.15,0.11),smoothstep(0.0,0.4,cj)*step(uOj.x-1.5,p.x));
      float oreja=step(7.5,h.z)*step(h.y,8.6)*step(-3.2,h.x);c=mix(c,vec3(0.17,0.115,0.09),b(lin)*(1.0-oreja));
    }
    c=mix(c,pa,b(pan));float o=1.0-0.16*(1.0-smoothstep(0.0,0.5,abs(cam)))*step(0.0,cam);c=mix(c,ca*o,b(cam));
    c=mix(c,uMus2,mu.y);c=mix(c,uMus1,mu.x);c=mix(c,vec3(0.50,0.56,0.66),mu.w);
    float aro=1.0-smoothstep(0.80,0.88,vM.z);c=mix(c,vec3(0.10,0.36,0.92),mu.z*mix(1.0,aro,max(mu.x,mu.y))); // azul: toca hoy; si ya tiene color, solo el borde
    vec4 q=1.0-smoothstep(0.0,0.07,abs(vM-0.5));c*=1.0-0.22*max(max(q.x,q.y),max(q.z,q.w));
  }
  gl_FragColor=vec4(luz(c,vN,vP,br),1.0);
}`;
const VS_O = `attribute vec3 aPos,aNor;uniform mat4 uM;${VS_LUZ}varying vec3 vN,vP;void main(){vec4 p=uM*vec4(aPos,1.0);vP=p.xyz;vN=mat3(uM)*(aNor/max(vec3(1e-6),vec3(dot(uM[0].xyz,uM[0].xyz),dot(uM[1].xyz,uM[1].xyz),dot(uM[2].xyz,uM[2].xyz))));gl_Position=uVP*p;}`;
const FS_O = `precision highp float;uniform vec3 uOjo,uLuz,uCol;uniform float uDoble,uSombra,uBrillo,uAlfa;varying vec3 vN,vP;${FS_LUZ}void main(){if(uSombra>0.5){gl_FragColor=vec4(clamp(1.0-vP.y/150.0,0.12,1.0));return;}gl_FragColor=vec4(luz(uCol,vN,vP,uBrillo)*uAlfa,uAlfa);}`;
const FS_P = `precision highp float;uniform sampler2D uTex;uniform vec3 uCen,uLuz,uPiso;uniform float uRad,uLado;varying vec3 vP;
void main(){float s=0.0;vec2 q=(vP.xz-uCen.xz)/uLado*0.5+0.5;for(int i=0;i<20;i++){float a=float(i)*2.39996,r=sqrt((float(i)+0.5)/20.0)*0.028;vec4 t=texture2D(uTex,q+vec2(cos(a),sin(a))*r);s+=t.a*t.a;}s/=20.0;
float d=length(vP.xz-uCen.xz)/uRad,f=1.0-smoothstep(0.55,1.0,d);gl_FragColor=vec4(mix(uPiso,vec3(0.10,0.14,0.26),s*0.42),1.0)*f;}`;

/* El avatar: el mismo cuerpo con ropa a elección. La tela se pinta por zonas del cuerpo en reposo y se abulta un poco hacia afuera; ropa3d.js arma los valores.
   uT: [largo de manga (0 hombro, 1 codo, 2 muñeca; menos de 0 sin mangas), borde de abajo, escote, dibujo]. uB: [largo de pierna (1 rodilla, 2 tobillo), pretina, vuelo, dibujo]. uG: [grosor arriba, grosor abajo, brillo arriba, brillo abajo]
   uX: [altura de medias, guantes, antifaz, barba]. uY: [calvo, altura de la bota, cinturón, tirantes de mochila] */
const ZONAS_A = `uniform vec3 uBr,uBd,uEl,uAd,uMs,uMd,uRo,uPd,uCue,uCad,uOj;uniform vec4 uT,uB,uG,uX,uY;
float eje(vec3 p,vec3 o,vec3 d){return dot(p-o,d)/dot(d,d);}
float manga(vec3 p){float a=eje(p,uBr,uBd),b=eje(p,uEl,uAd);return b>0.0&&a>0.8?1.0+b:a;}
float pierna(vec3 p){float a=eje(p,uMs,uMd),b=eje(p,uRo,uPd);return b>0.0&&a>0.8?1.0+b:a;}
float tela1(vec3 p,vec3 g){ // mayor que 0 dentro del polo
  vec3 n=(p-uCue-vec3(1.5,1.5,0.0))/(vec3(6.6,5.6,7.4)*uT.z);float c=(length(n)-1.0)*5.0,m=(uT.x-manga(p))*18.0,bra=step(0.5,g.x);
  if(g.z>0.6)return -9.0;
  if(uT.x<0.0){float h=(length((p-uBr-vec3(-1.0,0.5,2.6))/vec3(11.0,9.5,6.6))-1.0)*6.0;return g.x>0.75?-9.0:min(h,min(c,p.y-uCad.y-uT.y));}
  return mix(min(c,p.y-uCad.y-uT.y),m,bra);
}
float tela2(vec3 p,vec3 g){return g.x>0.5?-9.0:min(uCad.y+uB.y-p.y,(uB.x-pierna(p))*30.0);}
`;
const VS_A = VS_C.replace('attribute vec4 aMus;', '').replace('varying vec4 vM;', '').replace('vM=aMus;', '').replace('float gr(', ZONAS_A + 'float gr(')
  .replace('ivec4 h=ivec4(aHu);', `vec3 g=vec3(gr(1),gr(2),gr(3)),p0=vec3(aPos.x,aPos.y,abs(aPos.z)),q9=aPos;
  if(aMat<0.5){
    float a=tela1(p0,g),c=tela2(p0,g),k=uG.x*smoothstep(-0.2,1.6,a);
    if(a<0.2)k=max(k,(uG.y+uB.z*clamp(pierna(p0),0.0,uB.x)/max(uB.x,0.1))*smoothstep(-0.2,1.6,c));
    if(uX.x>0.0&&g.y>0.5&&p0.y<uX.x)k=max(k,0.28);
    if(uY.y>0.0&&g.y>0.5)k=max(k,0.7*smoothstep(0.0,0.8,uY.y-p0.y));
    if(uY.z>0.5)k+=0.7*smoothstep(4.6,3.6,abs(p0.y-uCad.y-7.0))*step(g.x,0.4);
    q9+=aNor*k;
  } else if(aMat>2.5)q9=vec3(2.0,126.0,0.0);
  ivec4 h=ivec4(aHu);`).replaceAll('cross(r.xyz,aPos)+r.w*aPos', 'cross(r.xyz,q9)+r.w*q9').replace('vec3 v=aPos+', 'vec3 v=q9+').replace('vG=vec3(gr(1),gr(2),gr(3))', 'vG=g');
const FS_A = `precision highp float;uniform vec3 uOjo,uLuz;uniform float uDoble,uSombra;varying vec3 vR,vN,vP,vG;varying float vT;
uniform vec4 uFe;vec3 gn;float gb; // normal con relieve y cuánto brilla cada parte (armaduras)
uniform vec3 uCab,uPiel,uPelo,uT1,uT2,uB1,uB2,uZ1,uZ2,uZ3,uMe1,uMe2,uGu,uAn,uCi,uMo;
${ZONAS_A}${FS_LUZ}
float b(float x){return smoothstep(-0.14,0.14,x);}
float az(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(az(i),az(i+vec3(1,0,0)),f.x),mix(az(i+vec3(0,1,0)),az(i+vec3(1,1,0)),f.x),f.y),mix(mix(az(i+vec3(0,0,1)),az(i+vec3(1,0,1)),f.x),mix(az(i+vec3(0,1,1)),az(i+vec3(1,1,1)),f.x),f.y),f.z);}
float seg(vec2 p,vec2 a,vec2 c,float r){vec2 d=c-a;return r-length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.0,1.0));}
float tri(vec2 q){return min(q.y+0.9,min(0.842*(q.x+3.6)-0.540*(q.y+0.9),0.102*(q.y+0.9)-0.995*(q.x-1.3)));} // medio rayo
vec3 malla(){vec2 q=vec2(vR.z*0.8+vR.x*0.6,vR.y)*1.15;q.x+=0.5*mod(floor(q.y),2.0);float m=length(fract(q)-0.5);gb=0.25;return vec3(0.34,0.36,0.41)*(0.45+0.85*smoothstep(0.20,0.06,abs(m-0.36)));}
vec3 laminas(vec3 c,float x){float f=fract(x);gn.y+=(f-0.45)*0.85;return c*(0.80+0.28*f)*(1.0-0.62*smoothstep(0.11,0.0,f));}
// Armadura. d: 12 placas, 13 escamas, 14 placas en punta
vec3 placas(vec3 c1,vec3 c2,float d,vec3 p,float s,float br,float ar){
  float y=p.y-uCad.y,z=abs(p.z),pu=step(13.5,d);vec3 c=c1;bool tor=ar>0.5&&br<0.5;
  if(d>12.5&&d<13.5){ // escamas: cada fila tapa a la de abajo
    vec3 e=tor?vec3((vR.x-uCue.x+4.0)/0.62,0.0,vR.z)/15.0:(br>0.5?p-(s<1.0?uBr+uBd*s:uEl+uAd*(s-1.0)):p-(s<1.0?uMs+uMd*s:uRo+uPd*(s-1.0)))/6.5;
    float an=atan(e.z,e.x)*(tor?15.0:6.5),yy=br>0.5?-s*21.0:p.y;vec2 q=vec2(an/3.3,yy/2.7);float fi=floor(q.y);q.x+=0.5*mod(fi,2.0);vec2 f=vec2(fract(q.x)-0.5,fract(q.y));
    float l=length(vec2(f.x*1.05,(1.0-f.y)*0.62)),den=smoothstep(0.60,0.50,l);gn+=vec3(0.0,0.30-0.6*f.y,f.x*0.5);
    c=c1*mix(0.35,0.72+0.45*(1.0-f.y),den);c=mix(c,c2,0.55*smoothstep(0.40,0.52,l)*den);
    if(tor&&p.x>uCue.x-2.0){float pa=6.6-z-0.10*max(0.0,18.0-y);if(pa>0.0){c=laminas(c2,-y/3.4);c=mix(c,c1*0.4,smoothstep(0.7,0.2,pa));}} // panza en láminas
    return c;
  }
  if(tor){
    float fre=step(uCue.x-6.0,p.x),e=y-(pu>0.5?8.0+z*0.75:15.0+z*z*0.020);
    if(e<0.0)return laminas(c1,e/3.7);
    gn.z+=sign(vR.z)*0.55*exp(-z*0.33)*fre;c=mix(c,c2,b(0.75-abs(e-1.0)));
    if(pu>0.5){float v=y-(20.0+z*0.95);vec3 l=c2*1.2+0.03;c=mix(c,l,b(0.42-abs(v))*fre);return mix(c,l,b(0.42-abs(v-4.2))*fre);}
    return mix(c,c2,b(max(min(1.15-z,7.2-abs(y-28.0)),min(1.15-abs(y-30.0),5.0-z)))*fre); // cruz del pecho
  }
  float a=ar>0.5?0.80:0.84,k=ar>0.5?1.18:1.13;
  if((s>a&&s<k)||(ar<0.5&&s<0.10))return malla();
  if(s<a)c=laminas(c1,-s*(ar>0.5?4.5:3.0));
  else {vec3 q=p-(ar>0.5?uEl+uAd*(s-1.0):uRo+uPd*(s-1.0));gn.z+=sign(vR.z)*sign(q.z)*0.5*exp(-abs(q.z)*0.7)*step(0.0,q.x);}
  return mix(c,c2,b((0.032-min(min(abs(s-a+0.03),abs(s-k-0.03)),abs(s-1.88)))*20.0));
}
// c1 y c2: colores de la prenda. d: dibujo. s: a lo largo del brazo o la pierna. o: distancia al borde
vec3 dibujo(vec3 c1,vec3 c2,float d,vec3 p,float s,float o,float br,float ar){
  float y=br>0.5?-s*15.0:p.y;vec3 c=c1;float fr=step(uCue.x+1.5,p.x)*(1.0-br)*ar;
  if(d<0.5)return c;
  if(d<1.5)return mix(c1,c2,smoothstep(0.42,0.5,abs(fract(y/6.4)-0.5)*2.0));
  if(d<2.5){float h=ar>0.5?p.y-uCad.y-25.0:0.0;return ar>0.5?(br>0.5?c1:mix(c1,mix(vec3(0.97),c2,b(3.2-abs(h))),b(4.0-abs(h)))):mix(c1,c2,b(2.4-o));}
  if(d<3.5)return mix(c2,c1,ar>0.5?smoothstep(0.0,30.0,p.y-uCad.y-(br>0.5?s*6.0:0.0)):smoothstep(1.9,0.2,s));
  if(d<4.5){float n=ru(vR*0.23)+0.35*ru(vR*0.6+9.0);return n>0.80?c2:n>0.62?c1*0.52:n>0.40?c1:mix(c1,c2,0.45);}
  if(d<5.5){vec2 q=vec2(vR.z,vR.y-uCad.y-26.0);float r=max(tri(q),tri(-q));return mix(c1,c2,b(r)*fr);}
  if(d<6.5){ // camiseta de equipo: franja en la manga y el costado, y el número 10
    vec2 q=vec2(-vR.z,vR.y-uCad.y-24.0);float u=seg(q,vec2(-3.0,-4.6),vec2(-3.0,4.6),0.95),z=0.95-abs(length(vec2((q.x-2.0)/0.62,max(0.0,abs(q.y)-2.2)))-3.2)*0.8;float es=1.0-step(uCue.x-4.5,p.x);
    c=mix(c1,c2,b(br>0.5?0.16*14.0-abs(o-3.0):p.z-(p.y>uCue.y-14.0?99.0:12.4)));return mix(c,c2,b(max(u,z))*(1.0-br)*max(fr,es));}
  if(d<7.5){ // polera con capucha
    float bo=min(o,99.0);c=mix(c1,c1*0.72,b(2.6-bo)*step(0.0,bo));vec3 q=vec3(0.0,p.y-uCad.y-8.0,p.z);float bol=max(abs(q.y)-4.6,p.z-(6.6-0.35*(q.y+4.6)));c=mix(c,c1*0.7,(1.0-smoothstep(0.0,0.3,abs(bol)))*fr);
    return mix(c,c2,b(0.36-abs(p.z-1.9))*step(uCad.y+29.0-(uCue.y-uCad.y-40.0),p.y)*step(p.y,uCue.y-3.0)*fr);}
  if(d<8.5){float l=ar>0.5?(br>0.5?abs(fract(s*2.0)-0.5)*9.0-0.5:abs(p.z-9.0-3.2*sin((p.y-uCad.y)*0.16))):abs(p.x-uMs.x-3.2-2.4*sin(s*4.2));return mix(c1,c2,1.0-smoothstep(0.30,0.55,l));}
  if(d<9.5){float n=ru(vR*0.12)*0.65+ru(vR*0.33)*0.35;c=mix(vec3(0.07,0.05,0.20),c1,smoothstep(0.35,0.75,n));c=mix(c,c2,smoothstep(0.55,0.85,ru(vR*0.17+4.0)));vec3 g=vR*0.85,f=fract(g)-0.5;return c+vec3(1.0)*step(0.90,az(floor(g)))*smoothstep(0.30,0.05,length(f));}
  if(d<10.5)return mix(c1,c2,0.35*ru(vR*vec3(0.5,1.7,0.5)));
  if(d>11.5)return placas(c1,c2,d,p,s,br,ar);
  {float t=step(0.0,o);vec3 q=p-(s<1.0?uMs+uMd*s:uRo+uPd*(s-1.0));return ar>0.5?mix(c1,c2,b(2.2-o)*t):mix(c1,c2,b(1.35-abs(q.x-2.2*smoothstep(1.25,0.75,s)))*step(0.0,q.z));}
  return c;
}
void main(){
  if(uSombra>0.5){gl_FragColor=vec4(clamp(1.0-vP.y/150.0,0.12,1.0));return;}
  gn=vN;gb=1.0;vec3 c=uPiel;float br=0.05;vec3 p=vec3(vR.x,vR.y,abs(vR.z));
  if(vT>2.5){c=uPelo;br=0.1;}
  else if(vT>1.5){float e=length(vec2(p.y-uOj.y,p.z-uOj.z+0.1));c=mix(vec3(0.96),vec3(0.20,0.12,0.08),1.0-smoothstep(0.62,0.72,e));br=0.25;}
  else if(vT>0.5){
    float s=p.y,x=p.x-uPd.x-uRo.x;c=mix(uZ3,uZ1,smoothstep(1.6,1.85,s));
    float la=smoothstep(0.35,0.55,abs(fract((x+s*0.7)/3.2)-0.5)*2.0)*step(1.9,s)*step(x+s*0.7,9.0)*step(0.4,x+s*0.7);c=mix(c,uZ2,(1.0-la)*step(1.9,s)*step(x+s*0.7,6.8)*step(0.4,x+s*0.7)*step(3.0,abs(p.z-uRo.z-uPd.z)));
    c=mix(c,uZ2,step(1.9,s)*step(s,3.6)*step(x,-3.2));br=0.10;
    if(uFe.x>0.5){float w=x/2.7,f=fract(w);c=mix(uZ3,mix(uZ1*(1.05-0.30*f)*(1.0-0.6*smoothstep(0.12,0.0,f)),uZ2,step(8.6,x)),smoothstep(1.2,1.5,s));gn.x+=(0.5-f)*0.7*step(1.5,s);br=1.0;}
  } else {
    float s1=manga(p),s2=pierna(p),t1=tela1(p,vG),t2=tela2(p,vG),bra=step(0.5,vG.x),ta=eje(p,uEl,uAd);
    if(vG.z>0.4){
      vec3 h=p-uCab;float y0=mix(-0.8,8.0,smoothstep(-3.0,-1.6,h.x));y0=mix(y0,4.4,smoothstep(1.6,2.4,h.x));y0=mix(y0,11.4,smoothstep(3.4,6.2,h.x));float lin=h.y-y0;
      vec2 l=vec2((p.y-uOj.y+6.55)/0.62,p.z/2.0);float lab=1.0-dot(l,l),del=step(uOj.x,p.x+2.0);
      if(uX.w>0.5){float yb=p.y-uOj.y,z=uX.w>1.5?3.3-p.z:9.0,ar=mix(-1.6,-5.0,smoothstep(1.0,6.5,h.x)),q=min(min(ar-yb,yb+12.6),min(z,h.x-0.4));if(h.x>6.0)q=max(min(q,5.5),min(min(0.62-abs(yb+5.2),2.9-p.z),z));float rl=1.0-dot(l*vec2(0.62,0.8),l*vec2(0.62,0.8));c=mix(c,uPelo*0.9,smoothstep(-0.5,0.5,q)*(1.0-smoothstep(0.0,0.3,rl))*0.9);}
      c=mix(c,uPiel*vec3(0.84,0.60,0.68),smoothstep(0.0,0.5,lab)*del*0.8);
      vec2 j=vec2((p.y-uOj.y-2.5+0.13*(p.z-2.6)*(p.z-2.6))/0.4,(p.z-3.0)/1.8);float cj=1.0-dot(j,j);c=mix(c,uPelo*0.8,smoothstep(0.0,0.4,cj)*step(uOj.x-1.5,p.x));
      float oreja=step(7.5,h.z)*step(h.y,8.6)*step(-3.2,h.x);c=mix(c,uPelo,b(lin)*(1.0-oreja)*(1.0-uY.x));
      if(uX.z>0.5){float e=abs(p.y-uOj.y-0.35-0.05*p.z*p.z*0.35),a=2.35-e+0.5*smoothstep(3.0,6.0,p.z)-1.1*smoothstep(1.4,0.0,p.z);c=mix(c,uAn,b(a)*step(1.4,h.x));}
    }
    if(vG.y>0.5&&p.y<uX.x){c=mix(uMe1,uMe2,step(uX.x-4.6,p.y)*step(0.5,fract((uX.x-p.y)/1.7))*step(p.y,uX.x-0.6)*step(12.0,uX.x));}
    if(vG.y>0.5&&p.y<uY.y){c=mix(uZ1,uZ2,b(1.0-(uY.y-p.y)));br=0.10;if(uFe.x>0.5){br=1.0;if(p.y<11.0)c=laminas(uZ1,p.y/2.6);}}
    if(uX.y>0.5&&bra>0.5){ // 1 muñequeras, 2 guantes sin dedos, 3 vendas
      float q=uX.y<1.5?min(ta-0.70,0.93-ta):uX.y<2.5?min(ta-0.84,1.43-ta):min(ta-0.62,1.50-ta);float v=uX.y>2.5?0.86+0.14*step(0.16,fract(ta*9.0+vR.x*0.12)):1.0-0.25*b(uX.y>1.5&&uX.y<2.5?0.6-abs(ta-0.95)*18.0:-1.0);c=mix(c,uGu*v,b(q*15.0));
    }
    if(uFe.y>0.5&&bra>0.5&&ta>0.70){c=laminas(uGu,-ta*11.0);br=1.0;}
    if(t2>-0.3){vec3 g0=gn;c=mix(c,dibujo(uB1,uB2,uB.w,p,s2,(uB.x-s2)*34.0,0.0,0.0),b(t2));br=mix(br,(0.05+uG.w)*gb,b(t2));if(t2<0.0)gn=g0;gb=1.0;}
    if(t1>-0.3){vec3 g0=gn;gn=vN;vec3 ca=dibujo(uT1,uT2,uT.w,p,s1,bra>0.5?(uT.x-s1)*18.0:p.y-uCad.y-uT.y,bra,1.0)*(1.0-0.16*(1.0-smoothstep(0.0,0.5,abs(t1)))*step(0.0,t1));
    c=mix(c,ca,b(t1));br=mix(br,(0.05+uG.z)*gb,b(t1));if(t1<0.0)gn=g0;}
    if(bra<0.5&&vG.z<0.5){
      if(uY.w>0.5){float q=1.7-abs(p.z-8.6+0.05*(p.y-uCad.y-28.0));q=min(q,p.y-uCad.y-13.0);if(p.x>uCue.x-6.0)c=mix(c,uMo,b(q));}
      if(uY.z>0.5){float q=4.2-abs(p.y-uCad.y-7.0)+0.8*step(p.x,uCad.x);c=mix(c,uCi*(1.0-0.3*(1.0-smoothstep(0.2,0.5,abs(abs(p.y-uCad.y-7.0)-3.3)))),b(q));br=mix(br,0.16,b(q));}
    }
  }
  gl_FragColor=vec4(luz(c,gn,vP,br),1.0);
}`;

let gl = null, lienzo = null, prog = {}, bufC = {}, sombra = null;
let conRopa = null; // el programa del avatar se prepara solo si hace falta; si un equipo no puede con él, se ve la ropa de siempre
function progRopa() { if (conRopa === null) try { conRopa = compila(VS_A, FS_A); } catch (e) { console.warn('avatar', e); conRopa = false; } return conRopa; }
export const LADO_MAX = 1000;
function compila(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p));
  const u = {}, a = {};
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const x = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[x] = gl.getUniformLocation(p, x); }
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const x = gl.getActiveAttrib(p, i).name; a[x] = gl.getAttribLocation(p, x); }
  return { p, u, a };
}
const buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
function prepara() {
  prog = { C: compila(VS_C, FS_C), O: compila(VS_O, FS_O), P: compila(VS_O, FS_P) }; bufC = { mus: {}, cre: new Map() }; conRopa = null; mallas = new Map();
  for (const s of ['H', 'M']) bufC[s] = { pos: buf(datos.sexo[s].pos), nor: buf(datos.sexo[s].nor) };
  bufC.hu = buf(datos.hu); bufC.pe = buf(datos.pe); bufC.mat = buf(Float32Array.from(datos.mat)); bufC.idx = buf(datos.idx, gl.ELEMENT_ARRAY_BUFFER);
  const tex = gl.createTexture(), fb = gl.createFramebuffer(), rb = gl.createRenderbuffer(), N = 256;
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, N, N); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); sombra = { tex, fb, N };
}
export function hayGL() { // false si el equipo no puede dibujar en 3D
  if (gl) return true; if (gl === false || typeof document === 'undefined') return false;
  lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = LADO_MAX;
  gl = lienzo.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }) || false;
  if (gl) { lienzo.addEventListener('webglcontextlost', ev => ev.preventDefault()); lienzo.addEventListener('webglcontextrestored', () => { prog = {}; document.dispatchEvent(new Event('figuras3d')); }); }
  return !!gl;
}

/* ---------- formas del equipo ---------- */
let mallas = new Map();
const malla = (k, f) => { if (!mallas.has(k)) { const { p, n, i } = f(); mallas.set(k, { pos: buf(new Float32Array(p)), nor: buf(new Float32Array(n)), idx: buf(new Uint16Array(i), gl.ELEMENT_ARRAY_BUFFER), t: i.length }); } return mallas.get(k); };
function cajaM(w, h, d, r) {
  const p = [], n = [], i = [], S = [w / 2, h / 2, d / 2], c = s => [-s, -s + r * 0.12, -s + r * 0.45, -s + r, s - r, s - r * 0.45, s - r * 0.12, s], N = 8;
  for (let e = 0; e < 3; e++) for (const g of [1, -1]) {
    const a = (e + 1) % 3, b = (e + 2) % 3, o = p.length / 3, ca = c(S[a]), cb = c(S[b]);
    for (const x of ca) for (const y of cb) { const q = []; q[e] = g * S[e]; q[a] = x; q[b] = y; const k = q.map((v, t) => Math.max(-S[t] + r, Math.min(S[t] - r, v))), m = uni(menos(q, k)); p.push(...mas(k, m, r)); n.push(...m); }
    for (let x = 0; x < N - 1; x++) for (let y = 0; y < N - 1; y++) { const q = o + x * N + y; g > 0 ? i.push(q, q + N, q + 1, q + 1, q + N, q + N + 1) : i.push(q, q + 1, q + N, q + 1, q + N + 1, q + N); }
  }
  return { p, n, i };
}
function tornoM(perfil, R = 28) { // perfil [[radio, altura]...] girado alrededor del eje Y
  const p = [], n = [], i = [];
  for (let s = 0; s + 1 < perfil.length; s++) {
    const [r0, y0] = perfil[s], [r1, y1] = perfil[s + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y1 - y0) / l, ny = -(r1 - r0) / l, o = p.length / 3;
    for (let k = 0; k <= R; k++) { const a = k / R * 2 * Math.PI, c = Math.cos(a), t = Math.sin(a); p.push(r0 * c, y0, r0 * t, r1 * c, y1, r1 * t); n.push(nr * c, ny, nr * t, nr * c, ny, nr * t); }
    for (let k = 0; k < R; k++) { const q = o + k * 2; i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
  }
  return { p, n, i };
}
function aroM(R, r, g0, g1) { // aro o arco en el plano XY
  const p = [], n = [], i = [], A = 32, B = 10;
  for (let a = 0; a <= A; a++) for (let b = 0; b <= B; b++) { const g = g0 + (g1 - g0) * a / A, f = b / B * 2 * Math.PI, c = Math.cos(g), s = Math.sin(g), q = Math.cos(f), z = Math.sin(f); p.push((R + r * q) * c, (R + r * q) * s, r * z); n.push(q * c, q * s, z); }
  for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const q = a * (B + 1) + b; i.push(q, q + B + 1, q + 1, q + 1, q + B + 1, q + B + 2); }
  return { p, n, i };
}
const base = (M, o, e = [1, 1, 1]) => [...por(M[0], e[0]), 0, ...por(M[1], e[1]), 0, ...por(M[2], e[2]), 0, ...o, 1];
const IDENT = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
// Cada pieza: { m: malla, M: matriz, c: color, b: brillo }
const alEje = (a, b) => { const y = uni(menos(b, a)), x = orto(Math.abs(y[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1], y); return [x, y, cruz(x, y)]; };
export const Pieza = {
  caja: (o, [w, h, d], c, { M = IDENT, r = 1.2, b = 0.05 } = {}) => { r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const k = [w, h, d, r].map(x => Math.round(x * 10) / 10); return { f: ['caja' + k, () => cajaM(...k)], M: base(M, o), c, b, o, e: Math.max(w, h, d) / 2 }; },
  tubo: (a, b, r, c, { b: br = 0.22, alfa } = {}) => ({ f: ['tubo', () => tornoM([[0, 0], [1, 0], [1, 1], [0, 1]], 18)], M: base(alEje(a, b), a, [r, largo(menos(b, a)), r]), c, b: br, alfa }),
  torno: (k, perfil, o, M, c, b = 0.12) => ({ f: ['torno' + k, () => tornoM(perfil)], M: base(M, o), c, b }),
  forma: (k, f, o, M, c, { b = 0.05, e = [1, 1, 1] } = {}) => ({ f: ['forma' + k, f], M: base(M, o, e), c, b }), // malla propia
  aro: (R, r, o, M, c, { g0 = 0, g1 = 2 * Math.PI, e = [1, 1, 1], b = 0.15 } = {}) => ({ f: [`aro${R},${r},${g0},${g1}`, () => aroM(R, r, g0, g1)], M: base(M, o, e), c, b }),
  bola: (o, r, c, { e = [1, 1, 1], M = IDENT, b = 0.1 } = {}) => ({ f: ['bola', () => tornoM(Array.from({ length: 15 }, (_, i) => [Math.sin(i / 14 * Math.PI), -Math.cos(i / 14 * Math.PI)]))], M: base(M, o, e.map(x => x * r)), c, b }),
};

/* ---------- cámara y cuadro ---------- */
const FOV = 20 * Math.PI / 180;
export function camara(yaw, pit, pts, asp, margen = 1.03, menor = 50) { // encuadra todos los puntos [x, y, z, radio]
  const cp = Math.cos(pit), d = [Math.sin(yaw) * cp, Math.sin(pit), Math.cos(yaw) * cp], r = [Math.cos(yaw), 0, -Math.sin(yaw)], u = cruz(d, r);
  const q = pts.map(p => [pt(p, r), pt(p, u), pt(p, d), p[3] || 0]), T = Math.tan(FOV / 2); let cx = 0, cy = 0, al = 70, cz = 0; for (const p of q) cz += p[2] / q.length;
  for (let k = 0; k < 4; k++) { // ajusta centro y distancia contando la perspectiva
    const D = al / T; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const [x, y, z, g] of q) { const e = D / (D - z + cz); a0 = Math.min(a0, (x - cx - g) * e); a1 = Math.max(a1, (x - cx + g) * e); b0 = Math.min(b0, (y - cy - g) * e); b1 = Math.max(b1, (y - cy + g) * e); }
    cx += (a0 + a1) / 2; cy += (b0 + b1) / 2; al = Math.max((b1 - b0) / 2, (a1 - a0) / 2 / asp, menor) * margen;
  }
  const D = al / T, ojo = mas(mas(por(r, cx), u, cy), d, cz + D), fo = 1 / T, n = Math.max(20, D - 230), l = D + 330;
  const V4 = [r[0], u[0], d[0], 0, r[1], u[1], d[1], 0, r[2], u[2], d[2], 0, -pt(r, ojo), -pt(u, ojo), -pt(d, ojo), 1], P = [fo / asp, 0, 0, 0, 0, fo, 0, 0, 0, 0, -(l + n) / (l - n), -1, 0, 0, -2 * l * n / (l - n), 0];
  const VP = mult(P, V4);
  return { VP, ojo, d, r, u, ve: p => { const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; return [((VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / w + 1) / 2, (1 - (VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / w) / 2]; } };
}
const mult = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + f] * b[c * 4 + k]; o[c * 4 + f] = s; } return o; };
const ata = (P, n, b, t = 3, tipo = gl.FLOAT, norma = false) => { const a = P.a[n]; if (a === undefined) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, t, tipo, norma, 0, 0); };

function talla(sexo, nivel) { // el cuerpo de los ejercicios, o el que va ganando músculo
  if (!nivel) return bufC[sexo];
  const k = sexo + JSON.stringify(nivel), l = bufC.cre; if (l.has(k)) return l.get(k);
  if (l.size > 7) { const [v, x] = l.entries().next().value; gl.deleteBuffer(x.pos); gl.deleteBuffer(x.nor); l.delete(v); }
  const c = crecido(sexo, nivel), b = { pos: buf(c.pos), nor: buf(c.nor), cpu: c.pos }; l.set(k, b); return b;
}
// Hasta dónde llega el cuerpo hacia adelante (dir 1) o hacia atrás (-1) a esa altura y ancho: ahí se apoyan mochila, cadena o medalla
const bordes = new Map();
export function borde(sexo, nivel, y, z, dir = 1) {
  if (!prog.C) prepara();
  const k = [sexo, nivel ? JSON.stringify(nivel) : '', Math.round(y), Math.round(z), dir].join(); if (bordes.has(k)) return bordes.get(k);
  const p = nivel ? talla(sexo, nivel).cpu : datos.sexo[sexo].pos; let m = -1e9; for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 1] - y) < 2.2 && Math.abs(p[i + 2] - z) < 2.2) m = Math.max(m, p[i] * dir);
  if (bordes.size > 400) bordes.clear(); bordes.set(k, m * dir); return m * dir;
}
export function techo(sexo, nivel, x, z, tope) { // altura del hombro en ese punto, sin contar lo que pase de tope
  const k = ['y', sexo, nivel ? JSON.stringify(nivel) : '', Math.round(x), Math.round(z), Math.round(tope)].join(); if (!prog.C) prepara(); if (bordes.has(k)) return bordes.get(k);
  const p = nivel ? talla(sexo, nivel).cpu : datos.sexo[sexo].pos; let m = -1e9; for (let i = 0; i < p.length; i += 3) if (p[i + 1] < tope && Math.abs(p[i] - x) < 2.2 && Math.abs(p[i + 2] - z) < 2.2) m = Math.max(m, p[i + 1]);
  bordes.set(k, m); return m;
}
export const huesosDe = sexo => datos.sexo[sexo].j;
const ROPA = [[0.33, 0.50, 0.76], [0.15, 0.20, 0.34]], ROPA_CLARA = [[0.86, 0.88, 0.92], [0.60, 0.65, 0.73]]; // sobre ropa clara se distinguen el rojo, el naranja y el azul
function dibCuerpo(sexo, nivel, E, mus, VP, ojo, L, sm, ropa) {
  const A = ropa && progRopa(), T = talla(sexo, nivel), P = A || prog.C, { u } = P, S = datos.sexo[sexo], { j } = S, [uCam, uPan] = nivel ? ROPA_CLARA : ROPA; gl.useProgram(P.p);
  ata(P, 'aPos', T.pos); ata(P, 'aNor', T.nor); ata(P, 'aHu', bufC.hu, 4, gl.UNSIGNED_BYTE); ata(P, 'aPe', bufC.pe, 4, gl.UNSIGNED_BYTE, true); ata(P, 'aMat', bufC.mat, 1); ata(P, 'aMus', mus, 4);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufC.idx); gl.uniform4fv(u.uQ, E.Q); gl.uniform4fv(u.uD, E.D); gl.uniformMatrix4fv(u.uVP, false, VP);
  gl.uniform3fv(u.uOjo, ojo); gl.uniform3fv(u.uLuz, L); gl.uniform1f(u.uDoble, 0); gl.uniform1f(u.uSombra, sm ? 1 : 0);
  for (const [k, v] of Object.entries({ uBr: j.brazoD, uBd: menos(j.codoD, j.brazoD), uMs: j.musloD, uMd: menos(j.piernaD, j.musloD), uCue: j.cuello, uCad: j.cadera, uCab: j.cabeza, uOj: j.ojoD, uMus1: [0.86, 0.13, 0.2], uMus2: [0.96, 0.58, 0.2], uCam: ropa ? ropa.c.uT1 : uCam, uPan: ropa ? ropa.c.uB1 : uPan, ...(A ? { ...ropa.c, uEl: j.codoD, uAd: menos(j.manoD, j.codoD), uRo: j.piernaD, uPd: menos(j.pieD, j.piernaD) } : {}) })) if (u[k]) gl.uniform3fv(u[k], v);
  if (A) for (const [k, v] of Object.entries(ropa.v)) if (u[k]) gl.uniform4fv(u[k], v);
  gl.drawElements(gl.TRIANGLES, datos.t, gl.UNSIGNED_SHORT, 0);
}
function dibPiezas(l, VP, ojo, L, sm) {
  const P = prog.O, { u } = P; gl.useProgram(P.p); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uOjo, ojo); gl.uniform3fv(u.uLuz, L); gl.uniform1f(u.uDoble, 1); gl.uniform1f(u.uSombra, sm ? 1 : 0);
  for (const x of l) { if (sm && x.alfa) continue; const m = malla(...x.f); ata(P, 'aPos', m.pos); ata(P, 'aNor', m.nor); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx); gl.uniformMatrix4fv(u.uM, false, x.M); gl.uniform3fv(u.uCol, x.c); gl.uniform1f(u.uBrillo, x.b); gl.uniform1f(u.uAlfa, x.alfa || 1); gl.drawElements(gl.TRIANGLES, m.t, gl.UNSIGNED_SHORT, 0); }
}
function musculos(sexo, M) { // M = { cua: 1, glu: 2 }. 1 rojo, 2 naranja, 3 azul (toca hoy), 4 gris, 13 rojo con borde azul, 23 naranja con borde azul
  const k = sexo + JSON.stringify(M); if (bufC.mus[k]) return bufC.mus[k];
  const r = new Float32Array(datos.n * 4);
  for (const [m, v] of Object.entries(M)) { const x = mascara(sexo, m); for (const g of String(v)) for (let i = 0, o = +g - 1; i < datos.n; i++, o += 4) r[o] = Math.max(r[o], x[i]); }
  return bufC.mus[k] = buf(r);
}
/* Dibuja una escena en el contexto 2D dado. E = esqueleto armado, piezas = equipo, cam = cámara */
export function pintar(ctx, w, h, { sexo, nivel, ropa, E, M, piezas, cam, cen, piso = [0.8, 0.84, 0.89] }) {
  if (gl.isContextLost()) return false;
  if (!prog.C) prepara();
  const L = [cam.d[0] * 0.55 + cam.r[0] * -0.5, 1.05, cam.d[2] * 0.55 + cam.r[2] * -0.5], mus = musculos(sexo, M), lado = 130;
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
  // sombra en el piso: la escena vista desde abajo, luego difuminada
  const S = new Float32Array([1 / lado, 0, 0, 0, -0.16 / lado, 0, 1 / 260, 0, 0, 1 / lado, 0, 0, -cen[0] / lado, -cen[2] / lado, -0.5, 1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sombra.fb); gl.viewport(0, 0, sombra.N, sombra.N); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); dibCuerpo(sexo, nivel, E, mus, S, cam.ojo, L, true, ropa); dibPiezas(piezas, S, cam.ojo, L, true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, LADO_MAX - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, LADO_MAX - h, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const P = prog.P, pl = malla('piso', () => ({ p: [-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], i: [0, 2, 1, 1, 2, 3] })), R = 128;
  gl.useProgram(P.p); ata(P, 'aPos', pl.pos); ata(P, 'aNor', pl.nor); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pl.idx); gl.uniformMatrix4fv(P.u.uVP, false, cam.VP); gl.uniformMatrix4fv(P.u.uM, false, [R, 0, 0, 0, 0, 1, 0, 0, 0, 0, R, 0, cen[0], 0, cen[2], 1]);
  gl.uniform3fv(P.u.uCen, cen); gl.uniform3fv(P.u.uPiso, piso); gl.uniform1f(P.u.uRad, R); gl.uniform1f(P.u.uLado, lado); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sombra.tex); gl.uniform1i(P.u.uTex, 0); gl.depthMask(false); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); gl.depthMask(true);
  dibCuerpo(sexo, nivel, E, mus, cam.VP, cam.ojo, L, false, ropa); dibPiezas(piezas.filter(x => !x.alfa), cam.VP, cam.ojo, L, false);
  const tr = piezas.filter(x => x.alfa); if (tr.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); dibPiezas(tr, cam.VP, cam.ojo, L, false); gl.depthMask(true); gl.disable(gl.BLEND); }
  gl.disable(gl.SCISSOR_TEST);
  ctx.clearRect(0, 0, w, h); ctx.drawImage(lienzo, 0, 0, w, h, 0, 0, w, h); return true;
}
