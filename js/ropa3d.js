// La ropa del avatar en 3D: convierte lo que lleva puesto en telas (se pintan sobre el cuerpo) y piezas (gorra, lentes, capa...) pegadas a sus huesos.
import { V, apl, gira, prod, borde, techo, huesosDe, Pieza } from './cuerpo3d.js';
import { COLORES, PIELES, PELOS_COL } from './avatar.js';

const { mas, menos, por, cruz, uni } = V, { caja, tubo, torno, aro, forma } = Pieza, PI = Math.PI, IDE = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], G = PI / 180;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), COL = COLORES.map(c => rgb(c[1])), osc = (c, k) => c.map(x => x * k);
const ORO = [0.95, 0.70, 0.20], PLATA = [0.78, 0.81, 0.86], NEGRO = [0.10, 0.11, 0.14];

/* ---------- telas: [largo manga, borde, escote, dibujo, grosor, brillo] y [largo pierna, pretina, vuelo, dibujo, grosor, brillo] ---------- */
const ARRIBA = { polo: [0.62, 0, 1, 0, 0.35], bividi: [-1, 0, 1.25, 0, 0.25], larga: [1.92, 0, 1, 0, 0.35], top: [-1, 17, 1.2, 11, 0.2], rayas: [0.62, 0, 1, 1, 0.35], franja: [0.62, 0, 1, 2, 0.35], rayo: [0.62, 0, 1, 5, 0.35], compresion: [1.92, 0, 0.92, 8, 0.1, 0.12], degradado: [0.62, 0, 1, 3, 0.35], equipo: [0.72, -1.5, 1, 6, 0.6], camu: [0.62, 0, 1, 4, 0.35], polera: [1.95, -3, 1, 7, 1.25], galaxia: [0.62, 0, 1, 9, 0.35, 0.1], oro: [0.62, 0, 1, 10, 0.4, 0.55] };
const ABAJO = { short: [0.5, 2.5, 0.7, 0, 0.3], basquet: [0.92, 2.5, 1.5, 11, 0.5], shortfranja: [0.42, 2.5, 0.9, 2, 0.3], licra: [1.82, 3, 0, 0, 0.12, 0.08], jogger: [1.9, 3, 0.5, 0, 0.9], joggerfranja: [1.9, 3, 0.5, 11, 0.9], licralinea: [1.82, 3, 0, 8, 0.12, 0.08], camupan: [1.9, 3, 0.6, 4, 0.9], galaxiapan: [1.82, 3, 0, 9, 0.12, 0.1], oropan: [1.9, 3, 0.4, 10, 0.7, 0.5] };

/* ---------- mallas propias ---------- */
function hojaM(nu, nv, f) { // superficie u, v de 0 a 1 con normales calculadas
  const p = [], n = [], i = [], e = 1e-3;
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) { const u = a / nu, v = b / nv, q = f(u, v), du = menos(f(u + e, v), f(u - e, v)), dv = menos(f(u, v + e), f(u, v - e)); p.push(...q); n.push(...uni(cruz(du, dv))); }
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = a * (nv + 1) + b, w = q + nv + 1; i.push(q, w, q + 1, q + 1, w, w + 1); }
  return { p, n, i };
}
const DOMO = () => hojaM(28, 9, (u, v) => { const a = u * 2 * PI, b = v * PI / 2; return [Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)]; });
const BANDA = () => hojaM(30, 1, (u, v) => { const a = u * 2 * PI; return [Math.cos(a), v, -Math.sin(a)]; });
const VISERA = () => hojaM(16, 6, (u, v) => { const a = (u - 0.5) * PI * 0.80, k = Math.pow(Math.max(0, Math.cos(a * 1.25)), 0.55); return [Math.cos(a) * 0.98 + v * 0.80 * k, 0.03 - 0.16 * v * v * k - 0.10 * Math.sin(a) ** 2 * v * k, -Math.sin(a) * (0.98 + 0.05 * v * k)]; });
const ALA = () => hojaM(36, 5, (u, v) => { const a = u * 2 * PI, r = 0.9 + v * 0.85, z = Math.sin(a); return [Math.cos(a) * r * 1.02, 0.42 * v * v * z * z - 0.10 * v * Math.cos(a) ** 2, -z * r * 0.94]; });
const CAPA = () => hojaM(26, 14, (u, v) => { const x = u * 2 - 1, w = 13.5 + 11.5 * Math.pow(Math.max(0, v), 0.8), pl = Math.sin(x * 10) * 1.5 * v; return [-v * 9 - 1.2 * v * Math.cos(x * PI) + pl + 3.4 * x * x * (1 - v), -v * 80, x * w]; });
const curva = (f, r, n = 40) => () => hojaM(n, 7, (u, v) => { const p = f(u), d = uni(menos(f(u + 0.01), f(u - 0.01))), a = uni(cruz(d, [0.31, 0.9, 0.2])), b = cruz(d, a), g = v * 2 * PI; return mas(mas(p, a, Math.cos(g) * r), b, Math.sin(g) * r); });

const ESFERA = () => hojaM(24, 14, (u, v) => { const a = u * 2 * PI, b = (Math.max(0.003, Math.min(0.997, v)) - 0.5) * PI; return [Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)]; });
const bola = (o, r, c, { e = [1, 1, 1], M = IDE, b = 0.1 } = {}) => forma('esfera', ESFERA, o, M, c, { e: e.map(x => x * r), b });
const MELENA = () => hojaM(30, 22, (u, v) => { // pelo largo: sigue la cabeza por arriba y cae por detrás hasta los hombros
  const a = (u - 0.5) * 2 * 1.92, q = Math.min(1, Math.max(0, v) / 0.36), t = Math.max(0, (v - 0.36) / 0.64), b = (1 - q) * PI / 2, bo = 1 - 0.07 * Math.pow(Math.abs(a) / 1.92, 6), r = (0.04 + 0.96 * Math.cos(b)) * bo * (1 + 0.10 * Math.sin(t * 2.6)) + 0.012 * Math.sin(a * 9) * t;
  return [1.1 - Math.cos(a) * 9.1 * r - 1.2 * t, 7.6 + 9.2 * Math.sin(b) - t * (17 - 2.5 * Math.pow(Math.abs(a) / 1.92, 2)), Math.sin(a) * 8.0 * r];
});

/* ---------- piezas ---------- */
export function vestir(look, sexo, nivel) {
  const P = look.puesto, col = (id, k = 0) => COL[(look.col[id] || [0, 0])[k]], ar = ARRIBA[P.arriba] || ARRIBA.polo, ab = ABAJO[P.abajo] || ABAJO.short, j = huesosDe(sexo), pelo = rgb(PELOS_COL[look.pcol][1]);
  const oro = id => /^oro/.test(id || ''), z1 = oro(P.pies) ? ORO : col(P.pies), z2 = oro(P.pies) ? [1, 0.86, 0.48] : col(P.pies, 1), media = P.medias ? 30 : 11.5, bota = { botin: 13.5, bota: 24 }[P.pies] || 0, sinPelo = ['calvo', 'cresta'].includes(look.pelo);
  const c = { uPiel: rgb(PIELES[look.piel][1]), uPelo: pelo, uT1: oro(P.arriba) ? ORO : col(P.arriba), uT2: oro(P.arriba) ? [1, 0.88, 0.50] : col(P.arriba, 1), uB1: oro(P.abajo) ? ORO : col(P.abajo), uB2: oro(P.abajo) ? [1, 0.88, 0.50] : col(P.abajo, 1), uZ1: z1, uZ2: z2, uZ3: P.pies === 'zapatilla' ? [0.13, 0.18, 0.32] : P.pies === 'running' ? z2 : oro(P.pies) ? [0.98, 0.96, 0.90] : [0.95, 0.96, 0.98], uMe1: P.medias ? col(P.medias) : COL[0], uMe2: P.medias ? col(P.medias, 1) : COL[0], uGu: P.manos ? col(P.manos) : COL[2], uAn: col(P.cara || 'x') || COL[2], uCi: col(P.cintura || 'x'), uMo: osc(col(P.espalda || 'x'), 0.72) };
  const v = { uT: ar.slice(0, 4), uB: ab.slice(0, 4), uG: [ar[4], ab[4], ar[5] || 0, ab[5] || 0], uX: [media, { munequeras: 1, guantes: 2, vendas: 3 }[P.manos] || 0, P.cara === 'antifaz' ? 1 : 0, { corta: 1, candado: 2 }[look.barba] || 0], uY: [sinPelo ? 1 : 0, bota, P.cintura ? 1 : 0, P.espalda === 'mochila' ? 1 : 0] };
  return { c, v, piezas: X => piezas(X, { P, col, sexo, nivel, j, pelo, look, gr: ar[4], c }) };
}
function piezas(X, { P, col, sexo, nivel, j, pelo, look, gr, c }) {
  const l = [], R = X.Rn, k = (x, y, z) => mas(X.cab, apl(R, [x, y, z])), MR = (M = IDE) => prod(R, M), rz = g => gira([0, 0, 1], g * G);
  const T = X.Rt, t = (x, y, z) => mas(X.torax, apl(T, menos([x, y, z], j.torax))), fr = (y, z) => borde(sexo, nivel, y, z, 1), at = (y, z) => borde(sexo, nivel, y, z, -1);
  const id = P.cabeza, tapa = ['gorra', 'gorraatras', 'chullo', 'navidad', 'vaquero'].includes(id), h = look.pelo;
  const domo = (e, o, g, color, b) => l.push(forma('domo', DOMO, k(...o), MR(rz(g)), color, { e, b }));
  const banda = (e, o, g, color, b) => l.push(forma('banda', BANDA, k(...o), MR(rz(g)), color, { e, b }));

  // pelo
  if (h === 'afro' && !tapa) { l.push(bola(k(-0.6, 11.2, 0), 1, pelo, { e: [9.3, 8.4, 9.8], M: MR(), b: 0.02 })); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 0.96 - i / 26 * 1.25, q = Math.sqrt(1 - y * y), p = [q * Math.cos(a), y, q * Math.sin(a)]; if (p[0] > 0.45 && y < 0.35) continue; l.push(bola(k(-0.6 + p[0] * 8, 11.2 + p[1] * 7.2, p[2] * 8.4), 3.1, pelo, { b: 0.02 })); } }
  if (h === 'afro' && tapa) for (const s of [-1, 1]) l.push(bola(k(-1.6, 5.4, s * 6.6), 1, pelo, { e: [4.6, 4.2, 2.8], M: MR(), b: 0.02 }));
  if (h === 'largo') l.push(forma('melena', MELENA, k(0, tapa ? -0.6 : 0, 0), MR(), pelo, { b: 0.10, e: tapa ? [0.97, 0.94, 0.96] : [1, 1, 1] }));
  if (h === 'cola') { l.push(bola(k(-8.0, 10.2, 0), 1, pelo, { e: [2.6, 2.5, 2.4], M: MR() }), bola(k(-10.2, 3.4, 0), 1, pelo, { e: [2.4, 8.4, 2.7], M: MR(rz(-10)) }), aro(1.7, 0.5, k(-7.4, 10.0, 0), MR([[0, 0.7, 0], [0, 0, 1], [1, 0, 0]].map(uni)), [0.75, 0.2, 0.3])); }
  if (h === 'mono' && !tapa) l.push(bola(k(-3.4, 17.2, 0), 1, pelo, { e: [4.0, 3.7, 4.0], M: MR() }), aro(2.6, 0.55, k(-2.7, 14.8, 0), MR(prod(rz(12), [[1, 0, 0], [0, 0, 1], [0, 1, 0]])), [0.75, 0.2, 0.3]));
  if (h === 'cresta' && !tapa) for (let i = 0; i < 14; i++) { const a = (42 + i * 9.8) * G, q = [Math.cos(a), Math.sin(a), 0]; l.push(bola(k(1.4 + q[0] * 9.2, 6.6 + q[1] * 10.2, 0), 1, pelo, { e: [4.2 - 0.09 * i, 2.1, 1.2], M: MR(prod(gira([0, 0, 1], a), IDE)) })); }

  // cabeza
  const c1 = id && col(id), c2 = id && col(id, 1), sub = h === 'afro' || h === 'largo' ? 0.35 : 0;
  if (id === 'gorra' || id === 'gorraatras') {
    const atras = id === 'gorraatras', M = MR(prod(rz(atras ? 7 : 9), atras ? gira([0, 1, 0], PI) : IDE)), o = k(1.3, 8.0, 0), e = [9.6 + sub, 9.3, 8.0 + sub];
    l.push(forma('domo', DOMO, o, M, c1, { e }), forma('visera', VISERA, o, M, atras ? c2 : osc(c1, 0.86), { e: [9.6 + sub, 9, 8.0 + sub] }), bola(mas(o, apl(M, [0, 9.3, 0])), 0.8, c2, { e: [1, 0.6, 1] }));
    if (!atras) l.push(bola(mas(o, apl(M, [8.95, 3.9, 0])), 1, c2, { e: [0.4, 1.6, 2.1], M: prod(M, rz(24)) })); else l.push(forma('banda', BANDA, o, M, c2, { e: [9.75 + sub, 1.5, 8.12 + sub] }));
  }
  if (id === 'chullo' || id === 'navidad') {
    domo([9.5 + sub, 9.4, 8.2 + sub], [1.2, 8.4, 0], 9, c1, 0.02);
    const M = MR(prod(rz(9), [[1, 0, 0], [0, 0, 1], [0, 1, 0]])); l.push(aro(9, 1.5, k(1.2, 9.0, 0), M, c2, { e: [1.04 + sub / 9, 0.90 + sub / 9, 1.15], b: 0.02 }));
    if (id === 'chullo') l.push(bola(k(-0.6, 19.0, 0), 2.6, c2, { b: 0.02 }));
    else { const p = [[-1.0, 16.2, 1.0, 4.4], [-3.2, 18.2, 2.6, 3.7], [-6.0, 19.0, 4.6, 3.1], [-8.6, 17.8, 6.6, 2.6], [-10.2, 15.2, 8.2, 2.1]]; p.forEach(([x, y, z, r], i) => { l.push(bola(k(x, y, z), r, c1, { b: 0.02 })); const n = p[i + 1]; if (n) l.push(bola(k((x + n[0]) / 2, (y + n[1]) / 2, (z + n[2]) / 2), (r + n[3]) / 2, c1, { b: 0.02 })); }); l.push(bola(k(-10.8, 12.0, 9.2), 2.7, c2, { b: 0.02 })); }
  }
  if (id === 'vincha') banda([8.75 + sub, 2.8, 7.25 + sub], [1.35, 9.3, 0], 5, c1, 0.02);
  if (id === 'vaquero') { const M = MR(rz(5)), o = k(1.2, 9.4, 0); l.push(forma('domo', DOMO, o, M, c1, { e: [8.9, 9.6, 7.7] }), forma('ala', ALA, o, M, c1, { e: [9.3, 9.0, 9.0] }), forma('banda', BANDA, o, M, c2, { e: [9.05, 1.9, 7.85] })); }
  if (id === 'audifonos') { l.push(aro(9, 0.85, k(0.2, 6.6, 0), MR([[0, 0, 1], [0, 1, 0], [1, 0, 0]]), c1, { g0: -0.05, g1: PI + 0.05, e: [0.95, 1.14, 1.6] })); for (const s of [-1, 1]) l.push(tubo(k(0.2, 6.0, s * 7.2), k(0.2, 6.0, s * 8.6), 3.5, NEGRO), tubo(k(0.2, 6.0, s * 8.6), k(0.2, 6.0, s * 10.2), 3.9, c1), tubo(k(0.2, 6.0, s * 10.2), k(0.2, 6.0, s * 10.5), 2.3, c2)); }
  if (id === 'aureola') l.push(aro(6.6, 0.75, k(0.6, 21.5, 0), MR(prod(rz(8), [[1, 0, 0], [0, 0, 1], [0, 1, 0]])), [1.25, 1.02, 0.42], { b: 0.5 }));
  if (id === 'laurel') for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = (24 + i * 19) * G; l.push(bola(k(1.3 + Math.cos(a) * 9.1, 10.6 + 0.6 * (i % 2) - i * 0.25, s * Math.sin(a) * 7.7), 1, i % 3 === 2 ? ORO : [0.24, 0.58, 0.28], { e: [0.7, 1.35, 2.5], M: MR(prod(gira([0, 1, 0], -s * a), gira([1, 0, 0], s * (i % 2 ? 0.7 : -0.5)))) })); }
  if (id === 'corona') { const n = 9; l.push(forma('banda', BANDA, k(1.0, 11.2, 0), MR(rz(5)), ORO, { e: [9.0, 3.6, 7.8], b: 0.5 }), forma('banda', BANDA, k(1.0, 11.0, 0), MR(rz(5)), osc(ORO, 0.8), { e: [9.2, 1.1, 8.0], b: 0.4 })); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, q = (y, r = 1) => k(1.0 + Math.cos(a) * 9 * r - y * 0.09, 11.2 + y + Math.cos(a) * 0.8, Math.sin(a) * 7.8 * r); l.push(torno('pico', [[1.9, 0], [0, 4]], q(3.2), MR(), ORO, 0.5), bola(q(7.3), 0.85, i % 2 ? col(id, 1) : [1, 0.86, 0.45], { b: 0.4 }), bola(q(1.8, 1.02), 0.8, i % 2 ? [0.2, 0.5, 0.95] : col(id, 1), { b: 0.5 })); } }

  // cara
  const ca = P.cara, ey = j.ojoD[1] - j.cabeza[1], ex = j.ojoD[0] - j.cabeza[0], cara = [[0, 0, 1], [0, 1, 0], [1, 0, 0]];
  if (ca && ca !== 'antifaz') {
    const a = col(ca), b = col(ca, 1), x = ex + 2.7;
    for (const s of [-1, 1]) {
      if (ca === 'lentes') l.push(aro(2.3, 0.28, k(x, ey, s * 3.1), MR(cara), a), { ...bola(k(x, ey, s * 3.1), 1, b, { e: [0.12, 2.2, 2.2], M: MR(), b: 0.5 }), alfa: 0.28 });
      if (ca === 'sol') l.push(bola(k(x, ey - 0.2, s * 3.15), 1, NEGRO, { e: [0.32, 1.85, 2.6], M: MR(gira([0, 1, 0], -s * 0.16)), b: 0.35 }));
      if (ca === 'deportivos') l.push(bola(k(x - 0.5, ey, s * 3.0), 1, b, { e: [0.6, 1.8, 3.9], M: MR(gira([0, 1, 0], -s * 0.34)), b: 0.35 }), tubo(k(x + 0.4, ey + 1.7, 0), k(x - 1.8, ey + 1.7, s * 6.4), 0.45, a));
      l.push(tubo(k(x - (ca === 'deportivos' ? 1.8 : 0.1), ey + 0.7, s * (ca === 'deportivos' ? 6.4 : 5.4)), k(-0.4, ey + 0.4, s * 7.35), 0.32, ca === 'sol' ? NEGRO : a));
    }
    if (ca !== 'deportivos') l.push(tubo(k(x + 0.1, ey + 0.4, -1), k(x + 0.1, ey + 0.4, 1), 0.3, ca === 'sol' ? NEGRO : a));
  }

  // capucha de la polera
  if (P.arriba === 'polera') { const cu = j.cuello; l.push(aro(6.2, 2.0, t(cu[0] - 1.2, cu[1] - 1.6, 0), prod(T, prod(rz(-18), [[1, 0, 0], [0, 0, 1], [0, 1, 0]])), osc(c.uT1, 0.94), { e: [1.06, 1.12, 1], b: 0.03 }), bola(t(at(cu[1] - 7, 0) - 1.2, cu[1] - 5.2, 0), 1, osc(c.uT1, 0.94), { e: [3.0, 5.4, 6.8], M: T, b: 0.03 })); }

  // cuello
  const cu = P.cuello;
  if (cu) {
    const metal = cu === 'plata' ? PLATA : ORO, by = j.cuello[1], baja = cu === 'medalla' ? 23 : 13, g = gr + 0.5, k0 = [sexo, nivel ? Math.round((nivel.pec || 0) * 50) : 'x', Math.round((nivel?.tra || 0) * 50), P.arriba, cu].join();
    const an = cu === 'medalla' ? 7.6 : 7.8, y1 = by - 5.5, xa = fr(y1, an) + g, xb = at(y1, an) - g; // por delante cuelga; a los lados sube por encima del hombro
    const f = u => {
      const a = u * 2 * PI, s = Math.sin(a), d = (1 - Math.cos(a)) / 2;
      if (d > 0.6) { const q = (d - 0.6) / 0.4, z = Math.sign(s) * an * Math.sqrt(1 - q) * (cu === 'medalla' ? 1 - 0.25 * q : 1), y = y1 - baja * Math.pow(q, 1.25); return [fr(y, z) + g, y, z]; }
      if (d < 0.2) { const q = (0.2 - d) / 0.2, z = Math.sign(s) * an * Math.sqrt(1 - q), y = y1 + 1.5 * q; return [at(y, z) - g, y, z]; }
      const q = (d - 0.2) / 0.4, z = Math.sign(s) * an, x = xb + (xa - xb) * q; return [x, Math.max(y1, techo(sexo, nivel, x, z, by + 5) + g), z];
    };
    const pts = Array.from({ length: 41 }, (_, i) => f(i / 40)), sua = pts.map((p, i) => { const q = n => pts[(i + n + 40) % 40]; return [-2, -1, 0, 1, 2].reduce((s, n) => mas(s, q(n), 0.2), [0, 0, 0]); }), en = u => { const x = ((u % 1) + 1) % 1 * 40, i = Math.floor(x); return mas(por(sua[i], 1 - x + i), sua[Math.min(40, i + 1)], x - i); };
    l.push(forma('cadena' + k0, curva(en, cu === 'medalla' ? 0.65 : cu === 'cadena' ? 0.75 : 0.5, 48), mas(X.torax, apl(T, por(j.torax, -1))), T, cu === 'medalla' ? col(cu, 1) : metal, { b: cu === 'medalla' ? 0.05 : 0.6 }));
    if (cu === 'medalla') { const y = y1 - baja - 3, x = fr(y, 0) + g + 0.6; l.push(tubo(t(x - 0.5, y, 0), t(x + 0.4, y, 0), 3.7, ORO, { b: 0.6 }), tubo(t(x + 0.4, y, 0), t(x + 0.6, y, 0), 2.7, [1, 0.86, 0.45], { b: 0.6 })); }
  }

  // manos
  const ma = P.manos;
  if (ma === 'reloj') { const d = X.dirI, o = mas(X.munecaI, d, -2.6), n = por(X.palmaI, -1); l.push(aro(2.5, 0.55, o, [X.ejeI, n, d], col(ma), { e: [1.12, 0.92, 1.9] }), tubo(mas(o, n, 1.9), mas(o, n, 3.1), 2.0, osc(col(ma), 0.8)), tubo(mas(o, n, 3.1), mas(o, n, 3.25), 1.6, col(ma, 1), { b: 0.5 })); }
  if (ma === 'box') for (const s of ['D', 'I']) { const d = X['dir' + s], o = X['mano' + s], e = X['eje' + s], p = X['palma' + s], M = [d, e, cruz(d, e)]; l.push(bola(mas(o, d, 0.8), 1, col(ma), { e: [6.6, 5.4, 5.2], M, b: 0.25 }), bola(mas(mas(o, e, 4.3), d, -0.6), 1, col(ma), { e: [3.6, 2.2, 2.3], M, b: 0.25 }), tubo(mas(X['muneca' + s], d, -4.6), mas(X['muneca' + s], d, 1.2), 3.5, col(ma, 1))); }

  // cintura y espalda
  if (P.cintura === 'cinturon') { const y = j.cadera[1] + 7, x = fr(y, 0) + 1.2 + gr, o = mas(X.cadera, apl(X.Rp, menos([x, y, 0], j.cadera))); l.push(caja(o, [0.9, 5.2, 6.4], col('cinturon', 1), { r: 0.4, b: 0.5 }), caja(mas(o, X.Rp[0], 0.4), [0.5, 2.8, 3.8], osc(col('cinturon'), 0.7), { r: 0.2 })); }
  const es = P.espalda;
  if (es === 'mochila') { const y = j.torax[1] - 2, x = at(y + 4, 7) - gr, a = col(es), b = col(es, 1); l.push(caja(t(x - 5.2, y - 1, 0), [11, 30, 23], a, { M: T, r: 4 }), caja(t(x - 11.2, y - 7, 0), [5, 14, 17], osc(a, 0.82), { M: T, r: 2.2 }), caja(t(x - 5.0, y + 11, 0), [11.8, 6, 23.8], b, { M: T, r: 3 }), caja(t(x - 13.8, y - 2.5, 0), [0.8, 1.2, 12], b, { M: T, r: 0.4 })); for (const s of [-1, 1]) l.push(tubo(t(x - 6, y + 14, s * 1), t(x - 5, y + 17.5, s * 3), 0.7, b)); }
  if (es === 'capa') { const y = j.cuello[1] - 4.5, x = Math.min(at(y - 4, 0), at(y - 12, 8)) - gr - 1.2; l.push(forma('capa', CAPA, t(x, y, 0), T, col(es), { b: 0.06 })); for (const s of [-1, 1]) l.push(bola(t(fr(y - 1.5, s * 9) + 0.6 + gr, y - 1.5, s * 9), 1.6, col(es, 1), { e: [0.7, 1, 1], b: 0.5 }), tubo(t(fr(y - 1.5, s * 9) + 0.3, y - 1.4, s * 9), t(x + 2.4, y + 0.4, s * 12.5), 1.5, col(es))); }
  if (es === 'alas') { const y = j.torax[1] + 3, x = at(y, 5) - gr - 1; for (const s of [-1, 1]) for (const [n, L0, L1, r, cl, dx] of [[8, 25, 15, 3.6, col(es), 0], [7, 16, 9.5, 3.2, osc(col(es), 0.93).map((q, i) => q * 0.72 + col(es, 1)[i] * 0.28), 1.0], [5, 9, 6, 2.8, col(es, 1), 1.9]]) for (let i = 0; i < n; i++) { const q = i / (n - 1), g = (66 - 122 * q) * G, L = L0 + (L1 - L0) * q * q, d = [-0.22, Math.sin(g), s * Math.cos(g)], u = uni(d), o = [x - 2 + dx, y + 1 - q * 5, s * (3.5 + 5 * (1 - q))], c0 = mas(o, u, L * 0.86), e2 = uni(cruz(u, [1, 0, 0])); l.push(bola(t(...c0), 1, cl, { e: [L, 0.6, r], M: prod(T, [u, cruz(e2, u), e2]), b: 0.08 })); } }
  return l;
}
