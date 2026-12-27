// Mallas que comparten la ropa y las armaduras del avatar.
import { V, Pieza } from './cuerpo3d.js';
const { mas, menos, por, cruz, uni } = V, PI = Math.PI;
export const IDE = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], G = PI / 180;
export function hojaM(nu, nv, f) { // superficie u, v de 0 a 1 con normales calculadas
  const p = [], n = [], i = [], e = 1e-3;
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) { const u = a / nu, v = b / nv, q = f(u, v), du = menos(f(u + e, v), f(u - e, v)), dv = menos(f(u, v + e), f(u, v - e)); p.push(...q); n.push(...uni(cruz(du, dv))); }
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = a * (nv + 1) + b, w = q + nv + 1; i.push(q, w, q + 1, q + 1, w, w + 1); }
  return { p, n, i };
}
export const DOMO = () => hojaM(28, 9, (u, v) => { const a = u * 2 * PI, b = v * PI / 2; return [Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)]; });
export const BANDA = () => hojaM(30, 1, (u, v) => { const a = u * 2 * PI; return [Math.cos(a), v, -Math.sin(a)]; });
const ESFERA = () => hojaM(24, 14, (u, v) => { const a = u * 2 * PI, b = (Math.max(0.003, Math.min(0.997, v)) - 0.5) * PI; return [Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)]; });
export const bola = (o, r, c, { e = [1, 1, 1], M = IDE, b = 0.1 } = {}) => Pieza.forma('esfera', ESFERA, o, M, c, { e: e.map(x => x * r), b });
// Tubo que sigue una curva y cambia de grosor: cuernos y plumas. k: qué tan plano es hacia los lados
export const barrido = (f, r, k = 1, n = 30) => () => hojaM(n, 10, (u, v) => { const x = Math.max(0.002, Math.min(0.998, u)), p = f(x), d = uni(menos(f(x + 0.002), f(x - 0.002))), a = uni(cruz([0, 0, 1], d)), b = cruz(d, a), g = v * 2 * PI, q = r(x, g); return mas(mas(p, a, Math.cos(g) * q), b, Math.sin(g) * q * k); });
// Hoja de espada o de hacha: contorno plano [x, y] con filo; el centro es más grueso
export const placa = (pts, g, centro) => () => {
  const p = [], n = [], i = [], cen = centro || por(pts.reduce((s, q) => [s[0] + q[0], s[1] + q[1], 0], [0, 0, 0]), 1 / pts.length);
  for (const s of [1, -1]) pts.forEach((q, k) => { const w = pts[(k + 1) % pts.length], t = [[cen[0], cen[1], s * g], [q[0], q[1], 0], [w[0], w[1], 0]], m = uni(cruz(menos(t[1], t[0]), menos(t[2], t[0]))), o = p.length / 3; for (const x of t) { p.push(...x); n.push(...(m[2] * s < 0 ? por(m, -1) : m)); } i.push(o, o + 1, o + 2); });
  return { p, n, i };
};
