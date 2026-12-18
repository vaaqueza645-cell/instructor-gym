// Busca cuerpos que se atraviesan en las figuras 3D: una parte del cuerpo dentro de otra, o dentro del equipo.
// uso: node herramientas/choques.mjs [todo|anim1,anim2] [H|M|H,M]   (profundidad en cm aprox.; menos de 3 suele ser un roce)
import { readFileSync } from 'fs';
const R = new URL('../', import.meta.url).pathname;
const { leer, V } = await import(R + 'js/cuerpo3d.js'), { ANIM3, escena } = await import(R + 'js/escena3d.js'), { EJERCICIOS } = await import(R + 'js/ejercicios.js');
const b = readFileSync(R + 'img/cuerpo.bin'); const datos = leer(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const { huesos, hu, pe, n, mat } = datos;
const grupo = h => /^(pelvis|lumbar|dorsal|torax|clav)/.test(h) ? 'T' : /^(cuello|cabeza)/.test(h) ? 'C' : (h.match(/^(brazo|ante|mano|dedos|pulgar|muslo|pierna|pie|punta)\d?([DI])$/) || []).slice(1).map(x => ({ brazo: 'B', ante: 'A', mano: 'M', dedos: 'M', pulgar: 'M', muslo: 'U', pierna: 'P', pie: 'F', punta: 'F' })[x] || x).reverse().join('');
const GH = huesos.map(grupo); // ej. 'DB' = brazo derecho
const gv = new Array(n), puro = new Uint8Array(n);
for (let i = 0; i < n; i++) { let m = 0, k = 0; for (let j = 0; j < 4; j++) if (pe[i * 4 + j] > m) { m = pe[i * 4 + j]; k = hu[i * 4 + j]; } gv[i] = GH[k]; puro[i] = m > 215 ? 1 : 0; }
// articulación que une dos grupos (se ignora lo que está cerca de ella)
const UNE = { 'T|C': 'cuello', 'T|DB': 'hombroD', 'T|IB': 'hombroI', 'DB|DA': 'codoD', 'IB|IA': 'codoI', 'DA|DM': 'munecaD', 'IA|IM': 'munecaI', 'T|DU': 'pelvisD', 'T|IU': 'pelvisI', 'DU|DP': 'rodillaD', 'IU|IP': 'rodillaI', 'DP|DF': 'pieD', 'IP|IF': 'pieI', 'DU|IU': 'cadera' };
const RAD = { cuello: 9, hombroD: 11, hombroI: 11, codoD: 7, codoI: 7, munecaD: 5, munecaI: 5, pelvisD: 13, pelvisI: 13, rodillaD: 8, rodillaI: 8, pieD: 6, pieI: 6, cadera: 12 };
const une = (a, b) => UNE[a + '|' + b] || UNE[b + '|' + a];

function piel(E, sexo) { // posición y normal de cada vértice en el mundo
  const { Q, D } = E, P = datos.sexo[sexo].pos, N = datos.sexo[sexo].nor, w = new Float32Array(n * 3), nn = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const h0 = hu[i * 4]; let r = [0, 0, 0, 0], d = [0, 0, 0, 0];
    for (let j = 0; j < 4; j++) { const h = hu[i * 4 + j]; let p = pe[i * 4 + j] / 255; if (!p) continue; if (Q[h0 * 4] * Q[h * 4] + Q[h0 * 4 + 1] * Q[h * 4 + 1] + Q[h0 * 4 + 2] * Q[h * 4 + 2] + Q[h0 * 4 + 3] * Q[h * 4 + 3] < 0) p = -p; for (let c = 0; c < 4; c++) { r[c] += Q[h * 4 + c] * p; d[c] += D[h * 4 + c] * p; } }
    const l = Math.hypot(...r); r = r.map(x => x / l); d = d.map(x => x / l);
    const rot = v => { const [x, y, z, ww] = r, c1 = [y * v[2] - z * v[1] + ww * v[0], z * v[0] - x * v[2] + ww * v[1], x * v[1] - y * v[0] + ww * v[2]]; return [v[0] + 2 * (y * c1[2] - z * c1[1]), v[1] + 2 * (z * c1[0] - x * c1[2]), v[2] + 2 * (x * c1[1] - y * c1[0])]; };
    const p = rot([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]), [x, y, z, ww] = r, t = [2 * (ww * d[0] - d[3] * x + (y * d[2] - z * d[1])), 2 * (ww * d[1] - d[3] * y + (z * d[0] - x * d[2])), 2 * (ww * d[2] - d[3] * z + (x * d[1] - y * d[0]))];
    w[i * 3] = p[0] + t[0]; w[i * 3 + 1] = p[1] + t[1]; w[i * 3 + 2] = p[2] + t[2];
    const q = rot([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]); nn.set(q, i * 3);
  }
  return { w, nn };
}
const CEL = 5, llave = (x, y, z) => ((Math.floor(x / CEL) + 500) * 1000 + Math.floor(y / CEL) + 500) * 1000 + Math.floor(z / CEL) + 500;
const inv3 = m => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C; return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det]; };
const forma = new Map();
function local(p) { // caja local de cada pieza: { tipo, lim, inv, o }
  const k = p.f[0]; let f = forma.get(k);
  if (!f) { const m = p.f[1](), q = m.p; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], rmax = 0; for (let i = 0; i < q.length; i += 3) { for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], q[i + c]); mx[c] = Math.max(mx[c], q[i + c]); } rmax = Math.max(rmax, Math.hypot(q[i], q[i + 2])); } f = { tipo: k.startsWith('caja') ? 'caja' : k.startsWith('aro') ? 'aro' : k === 'bola' ? 'bola' : 'giro', mn, mx, rmax }; forma.set(k, f); }
  const M = p.M, A = [M[0], M[4], M[8], M[1], M[5], M[9], M[2], M[6], M[10]]; // filas: componentes x,y,z en función de ejes locales
  const sx = Math.hypot(M[0], M[1], M[2]), sy = Math.hypot(M[4], M[5], M[6]), sz = Math.hypot(M[8], M[9], M[10]);
  return { ...f, inv: inv3(A), o: [M[12], M[13], M[14]], esc: [sx, sy, sz] };
}
function dentro(L, x, y, z) { // profundidad (en unidades del mundo) del punto dentro de la pieza, o 0
  const d = [x - L.o[0], y - L.o[1], z - L.o[2]], I = L.inv, q = [I[0] * d[0] + I[1] * d[1] + I[2] * d[2], I[3] * d[0] + I[4] * d[1] + I[5] * d[2], I[6] * d[0] + I[7] * d[1] + I[8] * d[2]];
  if (L.tipo === 'caja') { let m = 1e9; for (let c = 0; c < 3; c++) { const g = Math.min(q[c] - L.mn[c], L.mx[c] - q[c]) * L.esc[c]; if (g <= 0) return 0; m = Math.min(m, g); } return m; }
  if (L.tipo === 'bola') { const r = Math.hypot(...q); return r < 1 ? (1 - r) * L.esc[0] : 0; }
  if (L.tipo === 'giro') { const r = Math.hypot(q[0], q[2]); if (r >= L.rmax || q[1] <= L.mn[1] || q[1] >= L.mx[1]) return 0; return Math.min((L.rmax - r) * L.esc[0], (q[1] - L.mn[1]) * L.esc[1], (L.mx[1] - q[1]) * L.esc[1]); }
  return 0;
}
const NOMBRE = { T: 'tronco', C: 'cabeza', B: 'brazo', A: 'antebrazo', M: 'mano', U: 'muslo', P: 'pierna', F: 'pie' };
const nom = g => g.length === 1 ? NOMBRE[g] : NOMBRE[g[1]] + (g[0] === 'D' ? ' der' : ' izq');

export function revisa(nombre, sexo, paso = 2) {
  const an = ANIM3[nombre], nt = an.ciclo ? an.p.length : Math.max(1, an.p.length - 1), res = [];
  for (let i = 0; i < nt; i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const { E, X, piezas } = escena(nombre, i, t, sexo), { w, nn } = piel(E, sexo), grid = new Map();
    for (let v = 0; v < n; v++) { if (mat[v] > 1) continue; const k = llave(w[v * 3], w[v * 3 + 1], w[v * 3 + 2]); (grid.get(k) || grid.set(k, []).get(k)).push(v); }
    const peor = {};
    const anota = (clave, d, v) => { if (!peor[clave] || peor[clave].d < d) peor[clave] = { d, v, n: (peor[clave]?.n || 0) + 1 }; else peor[clave].n++; };
    for (let v = 0; v < n; v += paso) {
      if (!puro[v]) continue; const ga = gv[v], x = w[v * 3], y = w[v * 3 + 1], z = w[v * 3 + 2];
      // cuerpo con cuerpo: el vecino más cercano de otro grupo, y si estoy detrás de su piel
      const mejor = {};
      for (let a = -1; a <= 1; a++) for (let bb = -1; bb <= 1; bb++) for (let c = -1; c <= 1; c++) {
        const l = grid.get(llave(x + a * CEL, y + bb * CEL, z + c * CEL)); if (!l) continue;
        for (const u of l) { const gb = gv[u]; if (gb === ga || !puro[u]) continue; const dx = x - w[u * 3], dy = y - w[u * 3 + 1], dz = z - w[u * 3 + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 > 36) continue; if (!mejor[gb] || mejor[gb][0] > d2) mejor[gb] = [d2, u]; }
      }
      for (const gb in mejor) {
        const u = mejor[gb][1], j = une(ga, gb); if (j && V.largo(V.menos([x, y, z], X[j])) < RAD[j]) continue;
        const s = (x - w[u * 3]) * nn[u * 3] + (y - w[u * 3 + 1]) * nn[u * 3 + 1] + (z - w[u * 3 + 2]) * nn[u * 3 + 2];
        if (s < -1.2) anota([ga, gb].sort().join('/'), -s, v);
      }
      // cuerpo con equipo
      if (ga.endsWith('M')) continue; // las manos agarran: ya se miran aparte
      for (let pi = 0; pi < piezas.length; pi++) {
        const p = piezas[pi]; if (p.alfa) continue; p._L ??= local(p); const d = dentro(p._L, x, y, z); if (d > 1.5) anota(ga + '/equipo ' + p.f[0].replace(/[\d.,-]+$/, '') + '#' + pi, d, v);
      }
    }
    // barras, tubos y cables (son delgados): se recorre su eje y se mira si pasa por dentro del cuerpo
    const manos = [X.manoD, X.manoI];
    for (let pi = 0; pi < piezas.length; pi++) {
      const p = piezas[pi]; if (p.alfa || p.f[0] !== 'tubo') continue;
      const M = p.M, a = [M[12], M[13], M[14]], ej = [M[4], M[5], M[6]], r = Math.hypot(M[0], M[1], M[2]), lg = V.largo(ej), k = Math.max(2, Math.ceil(lg));
      for (let q = 0; q <= k; q++) {
        const pt = V.mas(a, ej, q / k), [x, y, z] = pt; if (manos.some(m => V.largo(V.menos(pt, m)) < 8)) continue;
        let best = null;
        for (let da = -1; da <= 1; da++) for (let bb = -1; bb <= 1; bb++) for (let c = -1; c <= 1; c++) {
          const l = grid.get(llave(x + da * CEL, y + bb * CEL, z + c * CEL)); if (!l) continue;
          for (const u of l) { if (!puro[u] || gv[u].endsWith('M')) continue; const d2 = (x - w[u * 3]) ** 2 + (y - w[u * 3 + 1]) ** 2 + (z - w[u * 3 + 2]) ** 2; if (d2 < 49 && (!best || best[0] > d2)) best = [d2, u]; }
        }
        if (!best) continue; const u = best[1], s = (x - w[u * 3]) * nn[u * 3] + (y - w[u * 3 + 1]) * nn[u * 3 + 1] + (z - w[u * 3 + 2]) * nn[u * 3 + 2];
        if (s + r < -0.8) anota(gv[u] + '/barra #' + pi, -s + r, q);
      }
    }
    for (const k in peor) if (peor[k].d > 1.5 && peor[k].n >= 3) res.push({ k: k.split('/').map(g => /^(equipo|barra)/.test(g) ? g : nom(g)).join(' en '), d: +peor[k].d.toFixed(1), n: peor[k].n, cuadro: i + t, raw: k });
  }
  return res;
}

if (import.meta.url === new URL(process.argv[1], 'file://').href || process.argv[1]?.endsWith('choques.mjs')) {
const solo = process.argv[2] && process.argv[2] !== 'todo' ? process.argv[2].split(',') : [...new Set(EJERCICIOS.map(e => e.anim))];
const sexos = (process.argv[3] || 'H').split(',');
for (const nombre of solo) for (const s of sexos) {
  const r = revisa(nombre, s); if (!r.length) continue;
  const por = {}; for (const x of r) { const o = por[x.k] ||= { d: 0, n: 0, cuadros: [] }; o.d = Math.max(o.d, x.d); o.n += x.n; o.cuadros.push(x.cuadro); }
  const l = Object.entries(por).sort((a, b) => b[1].d - a[1].d);
  console.log(`${nombre} ${s}: ` + l.map(([k, o]) => `${k} ${o.d}(${o.n}) @${o.cuadros.join(',')}`).join(' | '));
}
}
