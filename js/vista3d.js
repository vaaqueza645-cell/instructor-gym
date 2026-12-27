// Figuras en 3D dentro de la app: reemplaza a figura.js y, si el celular no puede dibujar en 3D, usa el dibujo de antes.
import * as F2 from './figura.js';
import { cargar, listo, hayGL, pintar, camara, V } from './cuerpo3d.js';
import { ANIM3, escena, contorno } from './escena3d.js';
import { vestir, alto } from './ropa3d.js';

const { ritmo, suave, pintados, ANIM_FASES } = F2, G = Math.PI / 180, ASP = 200 / 184, lim = (x, a, b) => Math.max(a, Math.min(b, x));
const enNavegador = typeof document !== 'undefined';
let en3d = enNavegador && hayGL(), sexo = 'H', lenta = 1;
// Con 'quitar animaciones' (Android) o 'reducir movimiento' (iPhone) el ejercicio igual se mueve: es la explicación. Solo el giro de cámara se vuelve instantáneo
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches, oscuro = () => matchMedia('(prefers-color-scheme: dark)').matches;
export const posturas = F2.posturas;
export const ponerLento = si => { lenta = si ? 2.4 : 1; F2.ponerLento(si); };
export const ponerGenero = g => { const s = g === 'mujer' ? 'M' : 'H'; F2.ponerGenero(g); if (s !== sexo) { sexo = s; copias.clear(); } };
// La nota 'Vista de frente' era del dibujo plano; en 3D la persona se puede girar
export const notaFigura = anim => { const n = en3d ? ANIM3[anim]?.nota || '' : F2.notaFigura(anim); return en3d && /^Vista/.test(n) ? '' : n; };
export const puedeGirar = () => en3d;

// sec: músculos que se pintan. cual: postura fija (0 = inicio). guia: agrega la flecha. gira: se puede girar con el dedo
export function figura(anim, { sec = [], cual, clase = '', guia = false, gira = false } = {}) {
  if (!en3d) return F2.figura(anim, { sec, cual, clase, guia });
  const nombre = ANIM3[anim] ? anim : 'sentadilla';
  return `<canvas class="figura ${clase}" width="200" height="184" data-anim="${nombre}" data-sec="${sec.join('|')}"${cual === undefined ? '' : ` data-cual="${cual}"`}${guia ? ' data-guia' : ''}${gira ? ' data-gira' : ''} aria-hidden="true"></canvas>`;
}

// El personaje de las estadísticas. mus: { pec: 1 rojo, 2 naranja, 3 azul... }, nivel: { pec: 0..1 } cuánto músculo ganó, yaw: desde dónde se mira
const texto = o => Object.entries(o).map(([k, v]) => k + ':' + (typeof v === 'number' ? Math.round(v * 100) / 100 : v)).join(), deTexto = s => Object.fromEntries((s || '').split(',').filter(Boolean).map(x => { const [k, v] = x.split(':'); return [k, +v]; }));
export function persona({ mus = {}, nivel = {}, yaw = 65, viva = false, asp = 0.66 } = {}) {
  return en3d ? `<canvas class="figura persona ${viva ? 'viva' : ''}" width="${Math.round(200 * asp)}" height="200" data-anim="cuerpo" data-mus="${texto(mus)}" data-nivel="${texto(nivel)}" data-yaw="${yaw}" data-asp="${asp}"${viva ? ' data-gira' : ''} aria-hidden="true"></canvas>` : '';
}
export function cambiaPersona(el, { mus, nivel, yaw }) { // la misma figura, con otros colores o músculos; gira hasta yaw
  const v = vivas.find(q => q.el === el); if (!v) return;
  el.dataset.mus = texto(mus); el.dataset.nivel = texto(nivel); v.M = puntos(el); v.nivel = deTexto(el.dataset.nivel); v.gira = true; if (yaw !== undefined) hacia(v, yaw); pide();
}

// El avatar vestido. look: lo que da aspecto() de avatar.js. foco: acercarse a una parte (cabeza, torso, piernas, pies, manos, arma, escudo, cintura, espalda)
const mas3 = (a, b, k) => a.map((x, i) => x + b[i] * k);
const FOCOS = { cabeza: [50, X => [[X.cabeza[0], X.cabeza[1] + 1.5, X.cabeza[2], 15]]], torso: [62, X => [[...X.torax, 23], [...X.cadera, 12]]], piernas: [55, X => [[...X.cadera, 13], [...X.pieD, 7], [...X.pieI, 7]]], pies: [25, X => [[...X.pieD, 9], [...X.pieI, 9], [X.pieD[0], 26, X.pieD[2], 7]]], manos: [30, X => [[...X.manoD, 14]]], arma: [66, X => [[...X.cabeza, 11], [...X.manoD, 9], [...X.manoI, 9], [...mas3(X.manoD, X.ejeD, 62), 3], [...X.cadera, 12]]], escudo: [58, X => [[...X.cabeza, 9], [...mas3(X.codoI, X.dirI, 13), 25], [...X.cadera, 8]]], cintura: [62, X => [[X.cadera[0], X.cadera[1] + 9, 0, 19]]], espalda: [-122, X => [[...X.torax, 34], [...X.cadera, 18]]] };
const animDe = ({ puesto: p }, foco) => `avatar-${foco && foco !== 'arma' ? 'normal' : p.pose}${p.arma || p.escudo ? '-' + (p.arma ? 'a' : '') + (p.escudo ? 'e' : '') : ''}`; // con arma o escudo los brazos cambian
const dato = look => encodeURIComponent(JSON.stringify(look)).replace(/'/g, '%27'), looks = new Map();
export function avatar(look, { nivel = {}, foco = '', viva = false, asp = 0.72, yaw } = {}) {
  return en3d ? `<canvas class="figura avatar ${viva ? 'viva' : ''}" width="${Math.round(200 * asp)}" height="200" data-anim="${animDe(look, foco)}" data-look="${dato(look)}" data-nivel="${texto(nivel)}" data-foco="${foco}" data-yaw="${yaw ?? FOCOS[foco]?.[0] ?? 62}" data-asp="${asp}"${viva ? ' data-gira' : ''} aria-hidden="true"></canvas>` : '';
}
export function cambiaAvatar(el, look, yaw) { // el mismo avatar con otra ropa, peinado o pose
  const v = vivas.find(q => q.el === el); if (!v) return; const n = animDe(look);
  el.dataset.look = dato(look); if (n !== v.n) { v.n = el.dataset.anim = n; v.an = ANIM3[n]; v.tramos = ritmo(v.an); v.total = v.tramos.reduce((s, x) => s + x[0] + x[1], 0); v.ms = 0; }
  v.gira = true; if (yaw !== undefined) hacia(v, yaw); pide();
}
function vestido(el, nivel) { // la ropa ya calculada: solo cambia cuando cambia el aspecto
  const k = el.dataset.look + el.dataset.nivel; let q = looks.get(k);
  if (!q) { const look = JSON.parse(decodeURIComponent(el.dataset.look)); if (looks.size > 80) looks.clear(); looks.set(k, q = { look, sexo: look.cuerpo, ...vestir(look, look.cuerpo, nivel) }); }
  return q;
}

/* ---------- dibujo de un cuadro ---------- */
const marcos = new Map(), copias = new Map();
const marco = (n, sx = sexo) => { const k = n + sx; if (!marcos.has(k)) marcos.set(k, contorno(n, sx)); return marcos.get(k); };
const puntos = el => el.dataset.mus !== undefined ? deTexto(el.dataset.mus) : pintados(el.dataset.sec ? el.dataset.sec.split('|') : []);
function medir(el) { // tamaño real en pantalla, nítido pero sin pasarse
  const a = el.clientWidth || 200, w = Math.round(lim(a * Math.min(devicePixelRatio || 1, 2), 80, 800)), h = Math.round(w / (+el.dataset.asp || ASP));
  if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
}
function dibujaAvatar(el, n, i, t, v, yaw, nivel) {
  const r = vestido(el, nivel), { l, cen } = marco(n, r.sexo), s = escena(n, i, t, r.sexo, v), w = el.width, h = el.height, f = FOCOS[el.dataset.foco], al = !f || el.dataset.foco === 'cabeza' ? alto(r.look, s.X, el.dataset.foco) : null, cam = camara(yaw * G, 5 * G, f ? (al || f[1](s.X)) : al ? [...l, ...al] : l, w / h, f ? 1.03 : 1.04, f ? 8 : 50);
  return pintar(el.getContext('2d'), w, h, { sexo: r.sexo, nivel, ropa: r, E: s.E, M: {}, piezas: r.piezas(s.X), cam, cen, piso: oscuro() ? [0.68, 0.74, 0.82] : undefined });
}
function dibuja(el, n, i, t, v, M, yaw, flecha, nivel) {
  if (el.dataset.look) return dibujaAvatar(el, n, i, t, v, yaw, nivel);
  const { l, cen } = marco(n), an = ANIM3[n], [y, p] = an.cam || [35, 10], w = el.width, h = el.height, cam = camara((yaw ?? y) * G, p * G, l, w / h), s = escena(n, i, t, sexo, v);
  for (const x of s.piezas) if (x.tapa) { // una pared o puerta que quedó entre la cámara y la persona se vuelve transparente
    x.alfa = V.pt(cam.d, V.uni(V.menos([x.M[12], 0, x.M[14]], [s.X.torax[0], 0, s.X.torax[2]]))) > 0.64 ? 0.16 : undefined;
  }
  const ctx = el.getContext('2d'), ok = pintar(ctx, w, h, { sexo, nivel, E: s.E, M, piezas: s.piezas, cam, cen, piso: oscuro() ? [0.68, 0.74, 0.82] : undefined });
  if (ok && flecha) traza(ctx, flecha, cam, w, h);
  return ok;
}

/* ---------- flecha: el recorrido de la parte del cuerpo que más se mueve ---------- */
const PARTE = { m: 'mano', f: 'pie', h: 'cadera', s: 'torax', k: 'rodilla', m2: 'mano', f2: 'pie' }, flechas = new Map();
function recorrido(n, vuelta) {
  const k = n + sexo + vuelta, an = ANIM3[n]; if (flechas.has(k)) return flechas.get(k);
  if (an.p.length !== 2 || an.sigue === 'nada' || an.v) return flechas.set(k, []).get(k);
  const N = 11, X = Array.from({ length: N }, (_, i) => escena(n, 0, (vuelta ? N - 1 - i : i) / (N - 1), sexo).X), linea = c => X.map(x => x[c]), largo = l => l.slice(1).reduce((s, p, i) => s + V.largo(V.menos(p, l[i])), 0);
  const nombres = ['manoD', 'manoI', 'pieD', 'pieI', 'cadera', 'torax', 'rodillaD', 'rodillaI'], de = PARTE[an.sigue], cand = nombres.filter(c => !de || c.startsWith(de)), mayor = cand.map(c => [c, largo(linea(c))]).sort((a, b) => b[1] - a[1])[0];
  const base = mayor[0].replace(/[DI]$/, ''), r = mayor[1] < (de ? 5 : 11) ? [] : cand.filter(c => c.replace(/[DI]$/, '') === base).map(linea).filter(l => largo(l) > mayor[1] * 0.6);
  const juntas = base === 'mano' && V.largo(V.menos(X[0].manoD, X[0].manoI)) < 16; // si la flecha va por el medio del cuerpo, se dibuja al lado para no taparlo
  if (r.length && (base === 'cadera' || base === 'torax' || juntas)) r.cuerpo = [X[0], X[N - 1]].flatMap(x => ['cabeza', 'torax', 'cadera', 'hombroD', 'hombroI', 'codoD', 'codoI', 'rodillaD', 'rodillaI'].map(c => x[c]));
  flechas.set(k, r); return r;
}
function traza(ctx, l, cam, w, h) {
  const P = l.map(x => x.map(p => { const q = cam.ve(p); return [q[0] * w, q[1] * h]; })), z = x => V.pt(x[5], cam.d), g = w / 200;
  if (P.length === 2 && Math.abs(P[0][5][0] - P[1][5][0]) < w * 0.2) P.splice(z(l[0]) >= z(l[1]) ? 1 : 0, 1); // si las dos quedan encimadas basta la de adelante
  if (l.cuerpo) {
    const xs = l.cuerpo.map(p => cam.ve(p)[0] * w), ys = l.cuerpo.map(p => cam.ve(p)[1] * h), echado = Math.max(...xs) - Math.min(...xs) > 1.15 * (Math.max(...ys) - Math.min(...ys)), a = Math.min(...xs), b = Math.max(...xs), q = P[0], n = q.length - 1, alto = Math.abs(q[n][1] - q[0][1]);
    if (P.length > 1) P.length = 1;
    if (!echado && alto > Math.abs(q[n][0] - q[0][0]) && q[n >> 1][0] > a - 6 * g && q[n >> 1][0] < b + 6 * g) { const x = b + 19 * g < w - 8 * g ? b + 19 * g : Math.max(9 * g, a - 19 * g); P[0] = q.map(p => [x, p[1]]); }
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const q of P) {
    const b = q[q.length - 1], a = q[q.length - 4], an = Math.atan2(b[1] - a[1], b[0] - a[0]), largo = q.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - q[i][0], p[1] - q[i][1]), 0);
    if (largo < w * 0.07) continue; // vista de punta no se entiende
    const ala = s => [b[0] - Math.cos(an + s) * 9 * g, b[1] - Math.sin(an + s) * 9 * g], linea = (ps, gr, col, ra = []) => { ctx.beginPath(); ps.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.lineWidth = gr * g; ctx.strokeStyle = col; ctx.setLineDash(ra.map(x => x * g)); ctx.stroke(); };
    const punta = [ala(0.6), b, ala(-0.6)]; linea(q, 6, '#fff'); linea(punta, 6, '#fff'); linea(q, 2.9, '#1b4fc4', [5, 5.5]); linea(punta, 2.9, '#1b4fc4'); ctx.setLineDash([]);
  }
}

/* ---------- figuras quietas: se dibujan al aparecer en pantalla y se guarda una copia ---------- */
const vistas = new WeakSet(), alVer = enNavegador && en3d && typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => es.forEach(x => { const v = vivas.find(q => q.el === x.target); if (v) { v.ve = x.isIntersecting; if (v.ve) pide(); } else if (x.isIntersecting) { alVer.unobserve(x.target); cola.push(x.target); pide(); } }), { rootMargin: '160px' }) : null;
let cola = [], vivas = [], reloj = 0, ultimo = 0;
const clave = el => [el.dataset.anim, el.dataset.sec, el.dataset.cual, 'guia' in el.dataset, sexo, el.width, el.dataset.mus, el.dataset.nivel, el.dataset.yaw, el.dataset.look, el.dataset.foco].join();
function copia(el) { const c = copias.get(clave(el)); if (!c || !c.width || c === el) return false; el.getContext('2d').drawImage(c, 0, 0, el.width, el.height); return true; }
function quieta(el) {
  medir(el); if (copia(el)) return;
  const n = el.dataset.anim, an = ANIM3[n], j = Math.min(+(el.dataset.cual ?? 1), an.p.length - 1), ult = j > 0 && !an.ciclo && j === an.p.length - 1;
  if (dibuja(el, n, ult ? j - 1 : j, ult ? 1 : 0, 0, puntos(el), el.dataset.yaw === undefined ? undefined : +el.dataset.yaw, 'guia' in el.dataset ? recorrido(n, false) : null, el.dataset.nivel === undefined ? undefined : deTexto(el.dataset.nivel))) { if (copias.size > 260) copias.clear(); copias.set(clave(el), el); }
}

/* ---------- figuras en movimiento ---------- */
function cuadro(v, pasa) {
  if (v.meta !== undefined) { const d = v.meta - v.yaw; v.yaw += d * Math.min(1, pasa / 110); if (Math.abs(d) < 0.4) { v.yaw = v.meta; v.meta = undefined; } v.gira = true; }
  if (!v.quieta) v.ms += Math.min(pasa, 120) / lenta;
  let i = 0, ms = v.ms % v.total; while (ms >= v.tramos[i][0] + v.tramos[i][1]) { ms -= v.tramos[i][0] + v.tramos[i][1]; i++; }
  const u = v.quieta ? 1 : Math.min(1, ms / v.tramos[i][0]), t = v.an.ciclo && !v.fases ? u : suave(u);
  if (v.tramo !== i) { v.tramo = i; v.fijo = false; if (v.letrero) v.letrero.textContent = v.fases[i]; }
  if (u === 1 && v.fijo && !v.gira) return; // en la pausa no hace falta volver a dibujar
  v.fijo = u === 1; v.gira = false; medir(v.el);
  dibuja(v.el, v.n, i, t, v.an.v ? t : u, v.M, v.yaw, v.quieta ? null : recorrido(v.n, i === 1), v.nivel);
}
function tic(ms) {
  reloj = 0; vivas = vivas.filter(v => v.el.isConnected); const pasa = ms - ultimo;
  if (pasa > 30) { // 30 cuadros por segundo bastan y cuidan la batería
    ultimo = ms; if (listo()) {
      for (const v of vivas) if (v.ve !== false) seguro(() => cuadro(v, Math.min(pasa, 120)));
      const t0 = performance.now(); while (cola.length && performance.now() - t0 < 9) { const el = cola.shift(); if (el.isConnected) seguro(() => quieta(el)); }
      if (fallas > 8) { sin3d(); return; }
    }
  }
  if (vivas.some(v => v.ve !== false && !(v.quieta && v.fijo && v.meta === undefined)) || cola.length && listo()) pide();
}
const pide = () => { if (!reloj) reloj = requestAnimationFrame(tic); };
// si un dibujo falla (pasa en algunas tarjetas gráficas de Android) los demás siguen moviéndose; si falla mucho, vuelve al dibujo plano
let fallas = 0;
function seguro(f) { try { f(); } catch (e) { fallas++; console.warn('figura 3D', e); } }
function prende(el) {
  const n = el.dataset.anim, an = ANIM3[n], fases = ANIM_FASES[n], tramos = an.p.length > 1 ? ritmo(an, fases) : [[2000, 500]], letrero = fases && el.parentElement.matches('.escena') ? document.createElement('b') : null;
  if (letrero) { letrero.className = 'fase'; letrero.setAttribute('aria-hidden', 'true'); el.after(letrero); }
  const v = { el, n, an, fases, letrero, tramos, total: tramos.reduce((s, x) => s + x[0] + x[1], 0), ms: 0, M: puntos(el), nivel: el.dataset.nivel === undefined ? undefined : deTexto(el.dataset.nivel), yaw: +(el.dataset.yaw ?? (an.cam || [35])[0]), quieta: n === 'cuerpo' };
  vivas.push(v); if ('gira' in el.dataset) dedo(v); medir(el); if (listo()) cuadro(v, 0);
}
function revisa(raiz) {
  const l = raiz.matches?.('canvas.figura') ? [raiz] : raiz.querySelectorAll?.('canvas.figura') || [];
  for (const el of l) { if (vistas.has(el)) continue; vistas.add(el); if (el.classList.contains('viva')) prende(el); else { medir(el); if (copia(el)) continue; } if (alVer) alVer.observe(el); else if (!el.classList.contains('viva')) cola.push(el); }
  if (l.length) pide();
}
export function animar(raiz) { if (en3d) revisa(raiz); else F2.animar(raiz); }

/* ---------- girar a la persona ---------- */
function dedo(v) {
  let x0 = null, y0 = 0; const { el } = v;
  el.addEventListener('pointerdown', ev => { x0 = ev.clientX; y0 = v.yaw; v.meta = undefined; el.setPointerCapture(ev.pointerId); });
  el.addEventListener('pointermove', ev => { if (x0 === null) return; v.yaw = y0 - (ev.clientX - x0) * 0.7; v.gira = true; marca(el, null); pide(); });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { x0 = null; });
}
const marca = (el, b) => el.closest('.escena')?.parentElement.querySelectorAll('[data-a=verDe]').forEach(q => q.setAttribute('aria-pressed', q === b));
function hacia(v, y) { v.yaw = ((v.yaw - y + 180) % 360 + 360) % 360 - 180 + y; v.meta = y; if (quieto()) { v.yaw = y; v.meta = undefined; v.gira = true; } }
export function verDe(b) { // botones: diagonal, de lado, de frente o por detrás
  const v = vivas.find(q => q.el.isConnected && 'gira' in q.el.dataset && q.el.closest('.escena')?.parentElement.contains(b)); if (!v) return;
  hacia(v, { diagonal: (v.an.cam || [35])[0], lado: 0, frente: 90, detras: -90 }[b.dataset.v]);
  marca(v.el, b); pide();
}

/* ---------- arranque ---------- */
function todo() { marcos.clear(); copias.clear(); document.querySelectorAll('canvas.figura').forEach(el => { if (!el.classList.contains('viva')) cola.push(el); }); vivas.forEach(v => { v.gira = true; }); pide(); }
function sin3d() { // algo falló: vuelve al dibujo plano
  en3d = false; vivas = []; cola = [];
  document.querySelectorAll('canvas.persona, canvas.avatar').forEach(el => (el.closest('figure, .escena') || el).remove());
  document.querySelectorAll('canvas.figura').forEach(el => { const d = el.dataset, c = document.createElement('div'); c.innerHTML = F2.figura(d.anim, { sec: d.sec ? d.sec.split('|') : [], cual: d.cual === undefined ? undefined : +d.cual, clase: el.classList.contains('viva') ? 'viva' : '', guia: 'guia' in d }); if (el.nextElementSibling?.matches('.fase')) el.nextElementSibling.remove(); el.replaceWith(c.firstElementChild); });
  document.querySelectorAll('.girar').forEach(x => x.remove()); F2.animar(document.body);
}
if (en3d) {
  cargar().then(() => { pide(); }, sin3d);
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) revisa(n); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('figuras3d', todo); document.addEventListener('visibilitychange', () => { if (!document.hidden) pide(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', todo);
}
