// Arma img/cuerpo.bin: el cuerpo humano en 3D (hombre y mujer) que usa la app sin internet.
// Parte del modelo libre MakeHuman (licencia CC0). Uso: node herramientas/cuerpo.mjs <carpeta con los archivos de MakeHuman>
import fs from 'node:fs';
const D = process.argv[2].replace(/\/?$/, '/');
const lee = n => fs.readFileSync(D + n, 'utf8');

function obj() {
  const v = [], g = {}; let c;
  for (const l of lee('base.obj').split('\n')) {
    const p = l.trim().split(/\s+/);
    if (p[0] === 'v') v.push(p.slice(1, 4).map(Number)); else if (p[0] === 'g') c = g[p[1]] = g[p[1]] || []; else if (p[0] === 'f') c.push(p.slice(1).map(x => parseInt(x) - 1));
  }
  return { v, g };
}
function suma(v, n, k) { for (const l of lee(n + '.target').split('\n')) { if (!l.trim() || l[0] === '#') continue; const p = l.trim().split(/\s+/).map(Number); for (let i = 0; i < 3; i++) v[p[0]][i] += k * p[i + 1]; } }
const ESQ = JSON.parse(lee('default.mhskel')), PESOS = JSON.parse(lee('default_weights.mhw')).weights;

// Huesos de la app (lado D = derecho = +Z; I = izquierdo)
export const HUESOS = ['pelvis', 'lumbar', 'dorsal', 'torax', 'cuello', 'cabeza'];
for (const h of ['clav', 'brazo1', 'brazo2', 'ante1', 'ante2', 'mano', 'dedos1', 'dedos2', 'pulgar', 'muslo', 'pierna', 'pie', 'punta']) HUESOS.push(h + 'D', h + 'I');
function hueso(n) {
  const l = n.endsWith('.L') ? 'I' : n.endsWith('.R') ? 'D' : '', b = n.replace(/\.[LR]$/, '');
  const a = [[/^(root|pelvis)/, 'pelvis'], [/^spine0[54]/, 'lumbar'], [/^spine0[32]/, 'dorsal'], [/^(spine01|breast)/, 'torax'], [/^neck0[12]/, 'cuello'], [/^neck03/, 'cabeza']].find(([r]) => r.test(b));
  if (a) return a[1];
  const c = [[/^(clavicle|shoulder)/, 'clav'], [/^upperarm01/, 'brazo1'], [/^upperarm02/, 'brazo2'], [/^lowerarm01/, 'ante1'], [/^lowerarm02/, 'ante2'], [/^(wrist|metacarpal)/, 'mano'], [/^finger1/, 'pulgar'], [/^finger\d-1/, 'dedos1'], [/^finger/, 'dedos2'], [/^upperleg/, 'muslo'], [/^lowerleg/, 'pierna'], [/^foot/, 'pie'], [/^toe/, 'punta']].find(([r]) => r.test(b));
  return c ? c[1] + l : 'cabeza';
}

const resta = (a, b) => a.map((x, i) => x - b[i]), punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], largo = a => Math.hypot(...a), uni = a => { const l = largo(a) || 1; return a.map(x => x / l); };
const ALTO = 137;
function persona(sexo) {
  const o = obj(), m = sexo === 'male' ? 0.6 : 0.3, y = `${sexo}-young`;
  suma(o.v, `caucasian-${y}`, 1); suma(o.v, `universal-${y}-averagemuscle-averageweight`, 1 - m); suma(o.v, `universal-${y}-maxmuscle-averageweight`, m);
  if (sexo === 'male') { suma(o.v, `${y}-averagemuscle-averageweight-idealproportions`, 0.4); suma(o.v, `${y}-maxmuscle-averageweight-idealproportions`, 0.6); } else suma(o.v, `${y}-averagemuscle-averageweight-idealproportions`, 1);
  let y0 = 1e9, y1 = -1e9; for (const i of new Set(o.g.body.flat())) { y0 = Math.min(y0, o.v[i][1]); y1 = Math.max(y1, o.v[i][1]); }
  const u = ALTO / (y1 - y0);
  o.v = o.v.map(([a, b, c]) => [c * u, (b - y0) * u, -a * u]); // X adelante, Y arriba, Z derecha
  const J = n => { const l = ESQ.joints[n + '____head']; return [0, 1, 2].map(i => l.reduce((a, k) => a + o.v[k][i], 0) / l.length); };
  const j = { cadera: [0, 0, 0], lumbar: J('spine05'), dorsal: J('spine03'), torax: J('spine01'), cuello: J('neck01'), cabeza: J('neck03') };
  for (const [l, s] of [['D', 'R'], ['I', 'L']]) Object.assign(j, { ['clav' + l]: J('clavicle.' + s), ['brazo' + l]: J('upperarm01.' + s), ['codo' + l]: J('lowerarm01.' + s), ['mano' + l]: J('wrist.' + s), ['nud' + l]: J('finger3-1.' + s), ['ind' + l]: J('finger2-1.' + s), ['men' + l]: J('finger5-1.' + s), ['fal' + l]: J('finger3-2.' + s), ['pul' + l]: J('finger1-1.' + s), ['muslo' + l]: J('upperleg01.' + s), ['pierna' + l]: J('lowerleg01.' + s), ['pie' + l]: J('foot.' + s), ['punta' + l]: J('toe2-1.' + s) });
  j.cadera = j.musloD.map((x, i) => (x + j.musloI[i]) / 2);
  return { v: o.v, g: o.g, j };
}
const H = persona('male'), M = persona('female');

// Pesos por vértice, agrupados en los huesos de la app
const N0 = H.v.length, W = Array.from({ length: N0 }, () => ({}));
for (const [b, l] of Object.entries(PESOS)) { const h = HUESOS.indexOf(hueso(b)); for (const [i, w] of l) W[i][h] = (W[i][h] || 0) + w; }
const peso = (i, ...n) => n.reduce((s, x) => s + (W[i][HUESOS.indexOf(x)] || 0), 0);

// Qué partes se quedan: cuerpo (sin pies, que van dentro de zapatillas) y ojos
let caras = [];
const tri = (c, mat) => { for (let k = 1; k + 1 < c.length; k++) if (c[0] !== c[k] && c[k] !== c[k + 1] && c[0] !== c[k + 1]) caras.push([c[0], c[k], c[k + 1], mat]); };
for (const c of H.g.body) { if (c.every(i => peso(i, 'pieD', 'pieI', 'puntaD', 'puntaI') > 0.5 && H.v[i][1] < H.j.pieD[1] + 1.2)) continue; tri(c, 0); }
for (const g of ['helper-l-eye', 'helper-r-eye']) for (const c of H.g[g]) tri(c, 2);

// Suaviza y separa la ropa de la piel; levanta el pelo
const veci = Array.from({ length: N0 }, () => new Set());
for (const [a, b, c, m] of caras) if (!m) { veci[a].add(b).add(c); veci[b].add(a).add(c); veci[c].add(a).add(b); }
function viste(P, mujer) {
  const { v, j } = P, ud = uni(resta(j.codoD, j.brazoD)), ul = largo(resta(j.codoD, j.brazoD)), md = uni(resta(j.piernaD, j.musloD)), ml = largo(resta(j.piernaD, j.musloD));
  const sim = p => [p[0], p[1], Math.abs(p[2])];
  const brazo = i => peso(i, 'brazo1D', 'brazo1I', 'brazo2D', 'brazo2I', 'ante1D', 'ante1I', 'ante2D', 'ante2I', 'manoD', 'manoI', 'dedos1D', 'dedos1I', 'dedos2D', 'dedos2I', 'pulgarD', 'pulgarI');
  const ropa = v.map((q, i) => { // 0 piel, 1 ropa, 2 pelo
    if (!veci[i].size) return 0;
    const p = sim(q), cab = peso(i, 'cabeza', 'cuello');
    const tb = punto(resta(p, j.brazoD), ud) / ul, tm = punto(resta(p, j.musloD), md) / ml;
    if (brazo(i) > 0.5) return tb < 0.56 ? 1 : 0;
    if (cab > 0.6) return 0;
    if (p[1] > j.cadera[1] - 2) { const n = [(p[0] - j.cuello[0] - 1.5) / 6.6, (p[1] - j.cuello[1] - 1.5) / 5.6, p[2] / 7.4]; return largo(n) > 1 ? 1 : 0; }
    return tm < 0.56 ? 1 : 0;
  });
  for (let k = 0; k < 7; k++) { const n = v.map((p, i) => { if (ropa[i] !== 1) return p; const l = [...veci[i]], m = [0, 1, 2].map(a => l.reduce((s, x) => s + v[x][a], 0) / l.length); return p.map((x, a) => x + (m[a] - x) * 0.5); }); n.forEach((p, i) => { v[i] = p; }); }
  const nor = v.map(() => [0, 0, 0]);
  for (const [a, b, c, m] of caras) if (!m) { const e = resta(v[b], v[a]), f = resta(v[c], v[a]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const i of [a, b, c]) for (let k = 0; k < 3; k++) nor[i][k] += n[k]; }
  const C = [j.cabeza[0] - 0.5, j.cabeza[1] + 8, 0];
  v.forEach((p, i) => {
    let d = 0;
    if (ropa[i] === 1) { const q = sim(p), tb = punto(resta(q, j.brazoD), ud) / ul, tm = punto(resta(q, j.musloD), md) / ml; d = brazo(i) > 0.5 ? 0.45 + 0.7 * Math.max(0, Math.min(1, tb * 2)) : p[1] < j.cadera[1] - 4 ? 0.5 + 1 * Math.max(0, Math.min(1, tm * 2)) : 0.55; }
    else if (peso(i, 'cabeza') > 0.6) { const q = resta(p, C), lin = pelo(p, j); if (lin > 0 && !(Math.abs(p[2]) > 6.9 && p[1] - j.cabeza[1] < 8.4)) d = 1.1 * Math.min(1, lin / 1.8); }
    if (d) { const n = uni(nor[i]); v[i] = p.map((x, k) => x + n[k] * d); }
  });
}
// Línea del pelo en el cuerpo en reposo: positivo = hay pelo. La misma cuenta está en el sombreador (js/cuerpo3d.js)
function pelo([x, y, z], j) {
  const hx = x - j.cabeza[0], hy = y - j.cabeza[1], ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mz = (a, b, t) => a + (b - a) * t;
  let l = mz(-0.8, 8, ss(-3, -1.6, hx)); l = mz(l, 4.4, ss(1.6, 2.4, hx)); l = mz(l, 11.4, ss(3.4, 6.2, hx));
  return hy - l;
}
viste(H, false); viste(M, true);

// Zapatillas: un volumen liso por pie
const extra = { H: [], M: [], w: [] };
let nv = N0;
function zapatilla(lado) {
  // [avance desde el tobillo, semiancho, alto, desvío del centro]
  const S = [[-6.6, 0.4, 3.2, 0], [-6.2, 2.6, 5, 0], [-4.6, 3.7, 7.4, 0], [-2, 4, 8.6, 0], [0.8, 4, 8.8, 0], [3, 4.1, 7.4, 0.1], [5.6, 4.5, 5.9, 0.3], [8.4, 4.9, 4.9, 0.4], [11, 4.9, 4.2, 0.3], [13, 4.4, 3.8, 0.1], [14.6, 3.2, 3.2, -0.2], [15.5, 1.4, 2.6, -0.4], [15.7, 0.2, 2, -0.5]], R = 18, ini = nv;
  for (const [P, k] of [[H, 'H'], [M, 'M']]) {
    const a = P.j['pie' + lado], t = P.j['punta' + lado], d = uni([t[0] - a[0], 0, t[2] - a[2]]), e = (k === 'M' ? 0.9 : 1), sg = lado === 'D' ? 1 : -1;
    for (const [x, w, h, c] of S) for (let r = 0; r < R; r++) {
      const g = r / R * 2 * Math.PI, cs = Math.cos(g), sn = Math.sin(g), pw = (q, n) => Math.sign(q) * Math.pow(Math.abs(q), n);
      const lat = (pw(cs, 0.75) * w + c * sg) * e, alto = sn >= 0 ? 1.6 + (h - 1.6) * Math.pow(sn, 0.8) : 1.6 * (1 - pw(-sn, 0.35)), y = alto * e + (x > 9 ? (x - 9) * 0.12 * (alto < 1.6 ? 1 : 0.3) : 0);
      extra[k].push([a[0] + d[0] * x * e - d[2] * lat, y, a[2] + d[2] * x * e + d[0] * lat]);
    }
  }
  for (const [x] of S) for (let r = 0; r < R; r++) { const q = Math.max(0, Math.min(1, (x - 7.2) / 4)); extra.w.push({ [HUESOS.indexOf('pie' + lado)]: 1 - q, [HUESOS.indexOf('punta' + lado)]: q }); nv++; }
  for (let s = 0; s + 1 < S.length; s++) for (let r = 0; r < R; r++) { const a = ini + s * R + r, b = ini + s * R + (r + 1) % R, c = a + R, d = b + R; caras.push([a, c, b, 1], [b, c, d, 1]); }
}
zapatilla('D'); zapatilla('I');
// Moño de la mujer (en el hombre queda escondido dentro de la cabeza)
{
  const ini = nv, A = 10, B = 14;
  for (const [P, k] of [[H, 'H'], [M, 'M']]) for (let i = 0; i <= A; i++) for (let r = 0; r < B; r++) {
    const f = i / A * Math.PI, g = r / B * 2 * Math.PI, R = k === 'M' ? 3.7 : 0.5, c = k === 'M' ? [P.j.cabeza[0] - 5.4, P.j.cabeza[1] + 14.6, 0] : [P.j.cabeza[0], P.j.cabeza[1] + 8, 0];
    extra[k].push([c[0] + Math.sin(f) * Math.cos(g) * R, c[1] + Math.cos(f) * R * 0.95, c[2] + Math.sin(f) * Math.sin(g) * R * 1.05]);
  }
  for (let i = 0; i <= A; i++) for (let r = 0; r < B; r++) { extra.w.push({ [HUESOS.indexOf('cabeza')]: 1 }); nv++; }
  for (let i = 0; i < A; i++) for (let r = 0; r < B; r++) { const a = ini + i * B + r, b = ini + i * B + (r + 1) % B; caras.push([a, b, a + B, 3], [b, b + B, a + B, 3]); }
}
H.v.push(...extra.H); M.v.push(...extra.M); W.push(...extra.w);

// Solo los vértices usados, numerados de nuevo
const mapa = new Map(), usa = [], mat = [];
const id = (i, m) => { if (!mapa.has(i)) { mapa.set(i, usa.length); usa.push(i); mat.push(m); } return mapa.get(i); };
const idx = []; for (const [a, b, c, m] of caras) idx.push(id(a, m), id(b, m), id(c, m));
const n = usa.length, E = 200;
const pos = P => Buffer.from(new Int16Array(usa.flatMap(i => P.v[i].map(x => Math.round(x * E)))).buffer);
const hu = new Uint8Array(n * 4), pe = new Uint8Array(n * 4);
usa.forEach((i, k) => {
  const l = Object.entries(W[i]).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, x) => a + x[1], 0) || 1; let q = 255;
  if (!l.length) l.push([HUESOS.indexOf('cabeza'), 1]);
  l.forEach(([b, w], t) => { hu[k * 4 + t] = +b; const x = t === l.length - 1 ? q : Math.round(w / s * 255); pe[k * 4 + t] = Math.max(0, Math.min(q, x)); q -= pe[k * 4 + t]; });
});
const red = j => Object.fromEntries(Object.entries(j).map(([k, v]) => [k, v.map(x => Math.round(x * 100) / 100)]));
const ojo = P => red(Object.fromEntries([['D', 'helper-r-eye'], ['I', 'helper-l-eye']].map(([l, g]) => { const s = [...new Set(H.g[g].flat())]; return ['ojo' + l, [0, 1, 2].map(a => s.reduce((t, i) => t + P.v[i][a], 0) / s.length)]; })));
let cab = Buffer.from(JSON.stringify({ n, t: idx.length, e: E, huesos: HUESOS, H: { ...red(H.j), ...ojo(H) }, M: { ...red(M.j), ...ojo(M) } }));
cab = Buffer.concat([cab, Buffer.alloc((4 - cab.length % 4) % 4, 32)]);
const par = b => b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - b.length % 4)]) : b, largoCab = Buffer.alloc(4); largoCab.writeUInt32LE(cab.length);
const fin = Buffer.concat([largoCab, cab, par(Buffer.from(new Uint16Array(idx).buffer)), par(pos(H)), par(pos(M)), Buffer.from(hu), Buffer.from(pe), par(Buffer.from(new Uint8Array(mat)))]);
fs.writeFileSync(new URL('../img/cuerpo.bin', import.meta.url), fin);
console.log('vértices', n, 'triángulos', idx.length / 3, 'KB', Math.round(fin.length / 1024));
