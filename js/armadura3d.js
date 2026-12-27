// Armaduras, armas y escudos del avatar. Las placas del pecho, los brazos y las piernas se pintan sobre el cuerpo (dibujos 12 a 14 en cuerpo3d.js);
// aquí van las piezas duras: casco, hombreras, codos, rodillas, faldón, espada y escudo.
import { V, apl, prod, gira, orto, Pieza } from './cuerpo3d.js';
import { hojaM, DOMO, bola, barrido, placa, G } from './mallas3d.js';

const { mas, menos, por, cruz, uni, pt } = V, { forma, tubo, aro, caja, torno } = Pieza, PI = Math.PI, lim = (x, a, b) => Math.max(a, Math.min(b, x));
const METAL = 1, ORO = [0.98, 0.72, 0.22], NEGRO = [0.05, 0.055, 0.07], CUERO = [0.30, 0.18, 0.10];
// Color de tela a color de metal: amarillo es oro, naranja es bronce, gris es acero
export const metal = c => { const s = Math.max(...c) - Math.min(...c), l = (c[0] + c[1] + c[2]) / 3; return s < 0.15 ? (l > 0.8 ? [0.88, 0.90, 0.94] : l > 0.35 ? [0.60, 0.63, 0.69] : [0.17, 0.18, 0.22]) : c[0] > 0.9 && c[1] > 0.7 ? ORO : c[0] > 0.9 && c[1] > 0.4 && c[2] < 0.4 ? [0.80, 0.50, 0.25] : c.map(x => 0.02 + x * 0.74); };
const brilla = c => c.map(x => 0.06 + x * 1.55); // ojos y fuego: más claro que cualquier tela
export const estilo = id => /^(casco|peto|piernas|botas|guantes)-(\w+)$/.exec(id || '')?.[2];

/* ---------- casco: una sola superficie; visera, rendija y adornos son parches de ella ---------- */
const radios = y => { const q = y > 6 ? Math.pow(Math.max(0, 1 - Math.pow((y - 6) / 13, 2.4)), 0.55) : 1 - 0.19 * Math.pow((6 - y) / 11.5, 1.6); return [10.9 * q, 9.1 * q]; }, suave = x => x * x * (3 - 2 * x);
const sup = (a, y, off = 0) => { const [rx, rz] = radios(y), c = Math.cos(a), q = 1 + 0.15 * Math.max(0, c) ** 5 * suave(lim((17 - y) / 11, 0, 1)), f = off + 1e-3; return [1.4 + c * (rx * q + f), y + (y > 15 ? off * 0.7 : 0), Math.sin(a) * (rz + f)]; };
// a: ángulo desde el frente. y0 e y1 pueden cambiar con el ángulo
const parche = (a0, a1, y0, y1, off, nu = 20, nv = 10) => () => hojaM(nu, nv, (u, v) => { const a = a0 + (a1 - a0) * u, f = x => typeof x === 'function' ? x(a) : x; return sup(a, f(y0) + (f(y1) - f(y0)) * v, off); });

function casco(id, c1, c2, k, M) {
  const l = [], e = estilo(id), m1 = metal(c1), m2 = metal(c2), p = (n, f, c, b = METAL) => l.push(forma('casco' + n, f, k(0, 0, 0), M, c, { b })), par = (n, a0, a1, y0, y1, off, c, b, nu, nv) => { p(n, parche(a0, a1, y0, y1, off, nu, nv), c, b); };
  const dos = (n, a0, a1, y0, y1, off, c, b) => { par(n + 'd', a0, a1, y0, y1, off, c, b, 10, 6); par(n + 'i', -a1, -a0, typeof y0 === 'function' ? a => y0(-a) : y0, typeof y1 === 'function' ? a => y1(-a) : y1, off, c, b, 10, 6); };
  const cuerno = (n, f, r, c, b = 0.25) => l.push(forma('cuerno' + n, barrido(f, r), k(0, 0, 0), M, c, { b }));
  if (e === 'acero') {
    par('todo', 0, 2 * PI, -5.5, 19, 0, m1, METAL, 40, 26);
    par('visera', -1.15, 1.15, -1.5, a => 10.4 - a * a * 1.4, 0.55, m1.map(x => x * 1.08));                    // visera
    par('raya', -0.86, 0.86, a => 6.0 + a * a * 0.4, a => 7.1 + a * a * 0.4, 0.75, NEGRO, 0);                  // rendija de los ojos
    par('cruzv', -0.075, 0.075, -1.5, 19, 0.85, m2, METAL, 4, 24); par('cruzh', -1.15, 1.15, a => 7.4 + a * a * 0.4, a => 8.5 + a * a * 0.4, 0.9, m2);
    for (let i = 0; i < 4; i++) dos('aire' + i, 0.24 + i * 0.13, 0.29 + i * 0.13, -0.2, 4.2 - i * 0.6, 0.72, NEGRO, 0);
    par('borde', 0, 2 * PI, -5.7, -4.4, 0.45, m2, METAL, 36, 2); for (const s of [-1, 1]) l.push(tubo(k(1.6, 8.0, s * 8.6), k(1.6, 8.0, s * 10.2), 1.7, m2, { b: METAL }));
    for (const [n, a, z, g] of [['0', 1, 0, 1], ['1', 0.86, 3.4, 0.8], ['2', 0.86, -3.4, 0.8]]) l.push(forma('pluma' + n, barrido(u => [-1 - 22 * a * Math.pow(u, 1.2), 18 + 12.5 * a * Math.sin(u * 2.5) - 13 * u ** 3, z * Math.sin(u * 1.5)], (u, q) => g * (0.9 + 3.6 * Math.sin(Math.min(1, 0.04 + u * 0.96) * PI) ** 0.8) * (1 + 0.09 * Math.cos(q * 5)), 0.7, 40), k(0, 0, 0), M, c2.map(x => x * (n === '0' ? 1 : 0.88)), { b: 0.03 }));
  }
  if (e === 'oscuro') {
    par('todo', 0, 2 * PI, -5.5, 19, 0, m1, METAL, 40, 26);
    par('pico', -0.95, 0.95, a => -4.5 + Math.abs(a) * 5, a => 5.6 + Math.abs(a) * 4.2, 0.7, m1.map(x => x * 1.2));
    par('ceja', -1.2, 1.2, a => 7.4 + Math.abs(a) * 4.0, a => 9.8 + Math.abs(a) * 4.4, 1.1, m1.map(x => x * 1.35));
    dos('ojo', 0.10, 0.72, a => 5.75 + a * 3.9, a => 6.9 + a * 4.0, 0.95, brilla(c2), 0);                      // ojos encendidos
    for (let i = 0; i < 3; i++) dos('diente' + i, 0.12 + i * 0.16, 0.17 + i * 0.16, a => -2.4 + a * 5, a => 2.2 + a * 4, 0.85, NEGRO, 0);
    for (const s of [-1, 1]) cuerno('a' + s, u => [1 - 7 * u * u, 11 + 21 * u ** 1.25, s * (7.5 + 13 * Math.sin(u * 2.3))], u => 2.7 * (1 - u) ** 0.75 * (1 + 0.05 * Math.sin(u * 60)), [0.80, 0.76, 0.68]);
    for (let i = 0; i < 5; i++) l.push(forma('aleta' + i, placa([[-2.6, 0], [2.2, 0], [-2.6 - i * 0.5, 6.4 - i * 0.5]], 0.5), k(5.5 - i * 3.4, 15.6 + (i < 1 ? 0 : i < 3 ? 2.6 : i < 4 ? 1.6 : -0.6), 0), M, m1.map(x => x * 1.3), { b: METAL }));
  }
  if (e === 'real') {
    par('arriba', 0, 2 * PI, 9.6, 19, 0, m1, METAL, 40, 14); par('lados', 0.80, 2 * PI - 0.80, -5.5, 9.7, 0, m1, METAL, 32, 14); // deja la cara a la vista
    dos('filo', 0.76, 0.88, -5.5, 9.8, 0.5, m2); par('frente', -0.86, 0.86, 9.0, 10.6, 0.5, m2);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI, q = sup(a, 11.4, 0.5); l.push(torno('punta', [[1.7, 0], [1.1, 2.6], [0, 5.6]], k(...q), M, m1.map(x => Math.min(1.2, x * 1.12)), METAL), bola(k(...sup(a, 11.2, 1.0)), i ? 0.75 : 1.25, i % 2 ? c2 : [0.80, 0.10, 0.18], { b: 0.6 })); }
    par('aro', 0, 2 * PI, 10.6, 12.2, 0.55, m1.map(x => x * 0.92), METAL, 40, 2);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const g = (74 - i * 15) * G, L = 13 - i * 1.5, u = [-Math.cos(g), Math.sin(g), s * 0.22], w = uni(u), n = uni(cruz(w, [0, 0, 1])), o = [0.4 - i * 0.3, 7.2 - i * 0.5, s * (9.2 + 0.25 * i)]; l.push(bola(k(...mas(o, w, L * 0.8)), 1, m2, { e: [L, 1.9, 0.55], M: prod(M, [w, n, cruz(w, n)]), b: 0.35 })); }
  }
  if (e === 'dragon') {
    par('arriba', 0, 2 * PI, 9.0, 19, 0, m1, METAL, 40, 14); par('lados', 0.86, 2 * PI - 0.86, -5.5, 9.1, 0, m1, METAL, 32, 14);
    dos('filo', 0.82, 0.95, -5.5, 9, 0.5, m2);
    const hoc = u => [9 + 10.5 * u, 13.6 - 1.2 * u - 1.2 * u * u, 0]; l.push(forma('hocico', barrido(hoc, (u, g) => (5.6 - 2.3 * u) * Math.pow(Math.sin(Math.min(1, (1 - u) * 5 + 0.05) * PI / 2), 0.6) * (Math.cos(g) > 0 ? 0.80 : 0.55), 1.45), k(0, 0, 0), M, m1.map(x => x * 1.05), { b: METAL }));
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) l.push(torno('diente', [[0, -2.0], [0.62, 0]], k(12.0 + i * 1.7, 10.9 - i * 0.30, s * (5.9 - i * 0.62)), M, [0.95, 0.93, 0.84], 0.2));
      l.push(bola(k(11.2, 15.6, s * 4.5), 1, brilla([1, 0.75, 0.1]), { e: [1.7, 1.0, 0.9], M: prod(M, gira([0, 0, 1], -0.35)), b: 0 }), bola(k(10.8, 16.9, s * 4.5), 1, m1.map(x => x * 1.2), { e: [2.9, 0.8, 1.5], M: prod(M, gira([0, 0, 1], -0.38)), b: METAL }), bola(k(18.4, 13.3, s * 1.7), 0.7, NEGRO, { b: 0 }));
      cuerno('b' + s, u => [3 - 21 * u, 15 + 9 * Math.sin(u * 2.2) + 2 * u, s * (4.6 + 6 * u)], u => 2.3 * (1 - u) ** 0.7 * (1 + 0.05 * Math.sin(u * 60)), [0.86, 0.80, 0.66]);
      cuerno('c' + s, u => [-2 - 14 * u, 5 + 7 * u * u, s * (8.6 + 5 * u)], u => 1.7 * (1 - u) ** 0.7, [0.86, 0.80, 0.66]);
    }
    for (let i = 0; i < 6; i++) l.push(forma('cresta' + i, placa([[-2.2, 0], [2.2, 0], [-3.4, 5.6 - i * 0.55]], 0.6), k(...[[5, 16.6], [1.6, 18.6], [-2, 18], [-5.4, 15.6], [-7.8, 11.6], [-8.8, 7]][i], 0), prod(M, gira([0, 0, 1], [-0.35, 0, 0.35, 0.75, 1.2, 1.5][i])), m2, { b: METAL }));
  }
  if (id === 'espartano') {
    par('arriba', 0, 2 * PI, 8.4, 19, 0, m1, METAL, 40, 14); par('lados', 0.84, 2 * PI - 0.84, 3.4, 8.5, 0, m1, METAL, 32, 8); par('mejilla', 0.27, 2 * PI - 0.27, a => -5.5 - 1.5 * Math.exp(-((Math.min(a, 2 * PI - a) - 0.4) ** 2) * 9), 3.5, 0, m1, METAL, 44, 10); par('nariz', -0.10, 0.10, 2.4, 8.5, 0.3, m1, METAL, 4, 6);
    par('ceja', -1.0, 1.0, a => 8.1 + 0.8 * Math.abs(Math.sin(a * 2)), a => 9.6 + 0.8 * Math.abs(Math.sin(a * 2)), 0.5, m1.map(x => x * 1.15)); par('borde', 0.5, 2 * PI - 0.5, -5.6, -4.6, 0.4, m1.map(x => x * 1.15), METAL, 36, 2);
    l.push(forma('cresta', () => hojaM(44, 6, (u, v) => { const a = (-28 + 205 * u) * G, w = v * 2 - 1; return [1 + Math.cos(a) * (10.6 + 7.4 * (1 - w ** 4)), 7.6 + Math.sin(a) * (11.6 + 7.4 * (1 - w ** 4)), w * 1.5 * (1 + 0.10 * Math.sin(u * 150))]; }), k(0, 0, 0), M, c2, { b: 0.03 }));
  }
  return l;
}

/* ---------- cuerpo ---------- */
const LAMA = (ang, abre = 0.12) => () => hojaM(18, 3, (u, v) => { const a = (u * 2 - 1) * ang, r = 1 + abre * v; return [Math.cos(a) * r, -v, Math.sin(a) * r]; }); // media caña
function peto(X, e, m1, m2, c2, { t, T, j, R0, nivel }) {
  const l = [], cu = j.cuello, gor = prod(T, gira([0, 0, 1], -0.16)), del = (nivel?.del || 0) * 2.2;
  l.push(torno('gola', [[9.6, -2.6], [8.0, 0], [7.3, 3.2], [7.9, 4.2]], t(cu[0] - 0.6, cu[1] - 0.8, 0), gor, m1, METAL), aro(7.7, 0.55, mas(t(cu[0] - 0.6, cu[1] - 0.8, 0), gor[1], 4.0), prod(gor, [[1, 0, 0], [0, 0, 1], [0, 1, 0]]), m2, { b: METAL }));
  for (const [s, sg] of [['D', 1], ['I', -1]]) {
    const h = X['hombro' + s], u = uni(menos(X['codo' + s], h)), w0 = uni(mas(T[1], T[2], sg)), n = uni(mas(w0, u, -0.45 * pt(w0, u))), x = orto(T[0], n), M = [x, n, cruz(x, n)], g = e === 'real' ? 1.08 : 1;
    const o = mas(h, n, 0.6 + del * 0.3), r = (9.4 + del) * R0 * g;
    l.push(forma('domo', DOMO, o, M, m1, { e: [r, r * 0.82, r * 1.02], b: METAL }), aro(1, 0.055, o, [M[0], M[2], M[1]], m2, { e: [r * 1.0, r * 1.02, 8], b: METAL }));
    // láminas que bajan por el brazo
    const fu = orto(n, u), mx = [fu, por(u, -1), cruz(fu, por(u, -1))];
    for (let i = 0; i < 2; i++) { const q = (7.7 + del * 0.8 - i * 0.7) * R0; l.push(forma('lama', LAMA(1.75), mas(h, u, 3.6 + i * 3.6), mx, i ? m1 : m1.map(v => v * 0.92), { e: [q, 5.2, q], b: METAL })); }
    if (e === 'oscuro') for (let i = 0; i < 3; i++) { const d = uni(mas(mas(por(n, 1), u, (i - 1) * 0.55), T[0], 0)), y = uni(cruz(d, T[0])); l.push(forma('pua', () => torno('p', [[2.3, 0], [0, 9]], [0, 0, 0], M, m1).f[1](), mas(o, d, r * 0.66), [cruz(d, y), d, y], m1.map(v => v * 1.35), { b: METAL })); }
    if (e === 'dragon') for (let i = 0; i < 3; i++) l.push(forma('garra' + sg, barrido(q => [0, 11 * q, sg * 5 * q * q], q => 1.9 * (1 - q) ** 0.8), mas(mas(o, n, r * 0.62), T[0], (i - 1) * 5.2), M, [0.86, 0.80, 0.66], { b: 0.25 }));
    if (e === 'real') l.push(bola(mas(o, n, r * 0.80), 2.1, c2, { b: 0.6 }), aro(2.6, 0.5, mas(o, n, r * 0.80), [M[0], M[2], M[1]], m2, { b: METAL }));
    if (e === 'acero') l.push(forma('ala' + sg, () => hojaM(12, 3, (a, v) => { const q = (a - 0.5) * 2; return [q * 8, v * 6.5 * Math.sqrt(1 - q * q * 0.85), -sg * (1.2 * v * v + 0.6 * q * q)]; }), mas(o, M[2], -sg * r * 0.55), M, m1, { b: METAL })); // guarda del cuello
    // codera
    const c = X['codo' + s], d1 = uni(menos(h, c)), d2 = uni(menos(X['muneca' + s], c)), do2 = mas(d1, d2), nb = V.largo(do2) > 0.25 ? por(uni(do2), -1) : por(T[0], -1), ny = orto(nb, uni(menos(d2, d1))), cx = uni(menos(d2, d1)), Mc = [cx, ny, cruz(cx, ny)];
    l.push(bola(mas(c, ny, 1.4), 1, m1, { e: [4.9, 4.2, 5.2], M: Mc, b: METAL }), bola(mas(c, Mc[2], pt(Mc[2], T[2]) * sg > 0 ? 4.6 : -4.6), 1, m2, { e: [4.6, 5.2, 0.7], M: Mc, b: METAL }));
    if (e === 'oscuro' || e === 'dragon') l.push(forma('puac', () => torno('p', [[1.8, 0], [0, 7]], [0, 0, 0], M, m1).f[1](), mas(c, ny, 4), [Mc[0], ny, Mc[2]], e === 'dragon' ? [0.86, 0.80, 0.66] : m1.map(v => v * 1.35), { b: e === 'dragon' ? 0.25 : METAL }));
  }
  return l;
}
function faldon(X, m1, m2, { j, R0, borde, ancho }) { // placas que cuelgan de la cintura
  const l = [], y = j.cadera[1], p = (a, b, c) => mas(X.cadera, apl(X.Rp, menos([a, b, c], j.cadera))), f = borde(y + 3, 0, 1), a = borde(y + 3, 0, -1), cx = (f + a) / 2, rx = (f - a) / 2 + 1.8, rz = ancho(y + 6) + 0.6;
  l.push(forma('cinto', () => hojaM(36, 2, (u, v) => { const g = u * 2 * PI; return [Math.cos(g), v, Math.sin(g)]; }), p(cx, y + 5.2, 0), X.Rp, CUERO, { e: [rx + 0.4, 3.6, rz + 0.2], b: 0.15 }), caja(p(cx + rx + 0.6, y + 7, 0), [1.2, 4.6, 5.4], m2, { M: X.Rp, r: 0.6, b: METAL }));
  for (const g of [0, 180, 34, -34, 88, -88, 146, -146]) { const w = g * G, q = g % 180 ? 1 : 0.92, o = p(cx + Math.cos(w) * rx * q, y + 5.4, Math.sin(w) * rz * q), M = prod(X.Rp, prod(gira([0, 1, 0], -w), gira([0, 0, 1], 0.20)));
    l.push(forma('placaf', () => hojaM(10, 8, (u, v) => { const q = u * 2 - 1; return [1.5 * (1 - q * q) + 0.55 * ((v * 3) % 1), -v * (12.5 - 2.6 * q * q), q * (6.6 + 1.2 * v)]; }), o, M, m1, { b: METAL, e: [1, 1, R0] }), forma('filof', () => hojaM(10, 1, (u, v) => { const q = u * 2 - 1; return [1.9 * (1 - q * q) + 0.8, -(12.5 - 2.6 * q * q) + v * 1.2, q * 7.8]; }), o, M, m2, { b: METAL, e: [1, 1, R0] })); }
  return l;
}
function rodillas(X, e, m1, m2, R0) {
  const l = [];
  for (const [s, sg] of [['D', 1], ['I', -1]]) {
    const r = X['rodilla' + s], a = uni(menos(X['pelvis' + s], r)), b = uni(menos(X['pie' + s], r)), F = X['Rpie' + s][0], y = uni(menos(a, b)), q = mas(a, b), n = orto(V.largo(q) > 0.3 ? por(uni(q), -1) : F, y), M = [n, y, cruz(n, y)], z = pt(M[2], X.Rp[2]) * sg > 0 ? 1 : -1;
    l.push(bola(mas(r, n, 2.6), 1, m1, { e: [5.0, 5.6, 6.0].map(v => v * R0), M, b: METAL }), aro(1, 0.09, mas(r, n, 3.4), [M[2], M[1], M[0]], m2, { e: [5.9 * R0, 5.6 * R0, 8], b: METAL }), bola(mas(mas(r, M[2], z * 6.2 * R0), n, 0.6), 1, m2, { e: [5.0, 4.2, 0.8], M, b: METAL }));
    if (e === 'oscuro' || e === 'dragon') l.push(forma('puar', () => torno('p', [[2.0, 0], [0, 6.5]], [0, 0, 0], M, m1).f[1](), mas(r, n, 6.4 * R0), [M[1], uni(mas(n, y, 0.35)), M[2]], e === 'dragon' ? [0.86, 0.80, 0.66] : m1.map(v => v * 1.35), { b: e === 'dragon' ? 0.25 : METAL }));
  }
  return l;
}
function guanteletes(X, m1, m2) {
  const l = [];
  for (const s of ['D', 'I']) { const m = X['muneca' + s], w = uni(menos(m, X['codo' + s])), d = X['dir' + s], x = orto(X['eje' + s], w), M = [x, w, cruz(x, w)], dn = por(X['palma' + s], -1), o = X['mano' + s];
    l.push(forma('puno', () => hojaM(26, 4, (u, v) => { const a = u * 2 * PI, r = 5.0 - 1.5 * v; return [Math.cos(a) * r, v * 8.5, Math.sin(a) * r * 0.92]; }), mas(m, w, -8), M, m1, { b: METAL }), aro(5.0, 0.45, mas(m, w, -8), [M[0], M[2], M[1]], m2, { e: [1, 0.92, 1], b: METAL }));
    l.push(bola(mas(mas(o, dn, 2.6), d, -1.6), 1, m1, { e: [3.4, 1.2, 4.0], M: (y => [d, y, cruz(d, y)])(orto(dn, d)), b: METAL })); }
  return l;
}

/* ---------- armas y escudos ---------- */
function arma(X, id, c1, c2, baja) { // baja: apoyada en el piso, con la punta hacia abajo
  const l = [], y = por(X.ejeD, baja ? -1 : 1), x0 = orto(X.dirD, y), x = uni(mas(por(cruz(x0, y), 0.88), x0, baja ? 0 : -0.47)), M = [x, y, cruz(x, y)], o = X.manoD, p = (a, b, c = 0) => mas(mas(mas(o, M[0], a), M[1], b), M[2], c), L = baja ? Math.max(40, (o[1] - 0.6) / Math.max(0.5, Math.abs(y[1]))) : 68, m1 = metal(c1), m2 = metal(c2), z0 = baja ? -14 : -9;
  if (id === 'espada' || id === 'fuego') {
    const H = L - 8, fu = id === 'fuego';
    l.push(tubo(p(0, z0), p(0, 7), 1.15, CUERO), bola(p(0, z0 - 1.4), 2.0, m2, { b: METAL }), caja(p(0, 7.6), [18, 2.0, 2.6], m2, { M, r: 0.9, b: METAL }), bola(p(9, 7.6), 1.6, m2, { b: METAL }), bola(p(-9, 7.6), 1.6, m2, { b: METAL }), bola(p(0, 7.6), 1.9, fu ? brilla(c1) : c2, { e: [1, 1, 0.95], b: 0.5 }));
    const onda = fu ? Array.from({ length: 9 }, (_, i) => [2.7 - 0.12 * i + (i % 2 ? 0.75 : -0.35), i / 9 * 0.92]) : [[2.6, 0], [2.3, 0.84]], pts = [...onda, [0, 1], ...onda.map(([a, b]) => [-a, b]).reverse()];
    l.push(forma('hoja' + id, placa(pts, 0.85, [0, 0.45, 0]), p(0, 8), M, fu ? [1.7, 1.25, 0.45] : m1, { e: [fu ? 0.62 : 1, H, 1], b: fu ? 0 : METAL }));
    if (fu) for (const [e, a] of [[1.0, 0.75], [1.6, 0.34], [2.3, 0.16]]) l.push({ ...forma('hoja' + id, placa(pts, 0.85, [0, 0.45, 0]), p(0, 8), M, [1.5, 0.36, 0.06], { e: [e, H * (1 + e * 0.02), e * 1.6], b: 0 }), alfa: a });
  }
  if (id === 'hacha' || id === 'martillo') {
    const f = id === 'hacha' ? 13 : 7, a = L - f; l.push(tubo(p(0, z0 - 5), p(0, L - 1), 1.25, CUERO), bola(p(0, z0 - 6), 1.7, m2, { b: METAL }), tubo(p(0, a - 5), p(0, a + 5), 1.9, m2, { b: METAL }));
    if (id === 'hacha') { for (const s of [1, -1]) l.push(forma('filo' + s, placa([[1.2, -2.8], [6, -5], [12, -12], [15, -5], [16, 0], [15, 5], [12, 12], [6, 5], [1.2, 2.8]].map(q => [q[0] * s, q[1]]), 1.5, [5 * s, 0, 0]), p(0, a), M, m1, { b: METAL })); if (!baja) l.push(forma('punta', placa([[-1.6, 0], [1.6, 0], [0, 10]], 1.0), p(0, a + 5), M, m1, { b: METAL })); }
    else l.push(caja(p(0, a), [24, 11, 11], m1, { M, r: 1.6, b: METAL }), caja(p(10.8, a), [3.4, 12.4, 12.4], m2, { M, r: 1.2, b: METAL }), caja(p(-10.8, a), [3.4, 12.4, 12.4], m2, { M, r: 1.2, b: METAL }));
  }
  return l;
}
function escudo(X, id, c1, c2) {
  const l = [], w = uni(menos(X.munecaI, X.codoI)), n = orto(uni([0.93, 0.04, -0.36]), w), y = orto([0, 1, 0], n), M = [n, y, cruz(n, y)], c = mas(mas(X.codoI, w, 13), n, 6.4), m2 = metal(c2);
  if (id === 'escudo') {
    const an = v => v < 0.42 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - 0.42) / 0.58) ** 1.9)), f = (k, off) => (u, v) => { const q = u * 2 - 1, h = (v - 0.46) * 50 * k, z = q * (16.5 * an(lim(v, 0, 0.9995)) + 0.01) * k; return [off + 2.8 - z * z * 0.017, -h, z]; };
    l.push(forma('escb', () => hojaM(24, 28, f(1, 0)), c, M, m2, { b: METAL }), forma('esca', () => hojaM(24, 28, f(0.91, 0.5)), c, M, c1, { b: 0.25 }));
    const tira = (h0, h1, z0, z1) => () => hojaM(12, 12, (u, v) => { const z = z0 + (z1 - z0) * u; return [3.75 - z * z * 0.017, h0 + (h1 - h0) * v, z]; }); l.push(forma('crv', tira(-23.5, 19.5, -1.9, 1.9), c, M, m2, { b: METAL }), forma('crh', tira(3.2, 7.0, -13.8, 13.8), c, M, m2, { b: METAL }), bola(mas(mas(c, n, 3.6), y, 5.1), 3.0, m2, { e: [0.7, 1, 1], M, b: METAL }));
  } else {
    const Md = [y, n, cruz(y, n)], R = 19; l.push(forma('domo', DOMO, c, Md, metal(c1), { e: [R, 4.6, R], b: METAL }), aro(R, 1.3, c, [Md[0], Md[2], Md[1]], m2, { b: METAL }), aro(R * 0.72, 0.5, mas(c, n, 3.0), [Md[0], Md[2], Md[1]], m2, { b: METAL }));
    for (const s of [-1, 1]) l.push(caja(mas(mas(mas(c, n, 4.4), M[2], s * 4.0), y, -0.5), [1.2, 18, 3.0], c2, { M: prod(M, gira([1, 0, 0], -s * 0.42)), r: 0.4, b: 0.2 })); // letra lambda
  }
  return l;
}

const TAPA = /^casco-|^espartano$/;
export const tapaPelo = id => TAPA.test(id || ''), tapaCara = id => /^casco-(acero|oscuro)$/.test(id || '');
// Todo lo que el avatar lleva de armadura
export function armadura(X, { P, col, nivel, j, k, t, T, MR, sexo, borde }) {
  const l = [], R0 = sexo === 'M' ? 0.86 : 1, ancho = y => { let z = 24; while (z > 8 && borde(y, z, 1) < -1e8) z--; return z - 1.6; }, o = { t, T, j, R0, nivel, borde, ancho }, dos = id => [metal(col(id)), metal(col(id, 1)), col(id, 1)];
  if (tapaPelo(P.cabeza)) l.push(...casco(P.cabeza, col(P.cabeza), col(P.cabeza, 1), k, MR()));
  if (estilo(P.arriba)) l.push(...peto(X, estilo(P.arriba), ...dos(P.arriba), o));
  if (estilo(P.abajo)) { const [a, b] = dos(P.abajo); l.push(...faldon(X, a, b, o), ...rodillas(X, estilo(P.abajo), a, b, R0)); }
  if (estilo(P.manos)) { const [a, b] = dos(P.manos); l.push(...guanteletes(X, a, b)); }
  if (P.arma) l.push(...arma(X, P.arma, col(P.arma), col(P.arma, 1), P.pose === 'caballero'));
  if (P.escudo) l.push(...escudo(X, P.escudo, col(P.escudo), col(P.escudo, 1)));
  return l;
}
