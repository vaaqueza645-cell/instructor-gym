import { EJERCICIOS, POR_ID, GRUPOS, EQUIPO, EQUIPO_CASA, tipoCarga, pesas, asistida } from './ejercicios.js';
import * as I from './instructor.js';
import { figura, animar, posturas, notaFigura, ponerGenero, ponerLento, puedeGirar, verDe, persona, cambiaPersona, avatar, cambiaAvatar } from './vista3d.js';
import * as AV from './avatar.js';
import { explicar } from './explica.js';
import { TEMAS, ARTICULOS, CONSEJOS, CONSEJOS_MASA, CONSEJOS_SERIE } from './guia.js';

/* ========== datos guardados en el celular ========== */
const CLAVE = 'instructor-gym';
const NUEVO = {
  v: 1, perfil: null, historial: [], pesos: [], indice: 0, activa: null, hoy: null, rapidas: 0, avatar: null,
  ajustes: { unidad: 'kg', voz: 'casa', sonido: true },
};
let S = cargar();
function cargar() {
  try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d && Array.isArray(d.historial)) return conAvatar(conKg(conAtleta({ ...structuredClone(NUEVO), ...d, ajustes: { ...NUEVO.ajustes, ...d.ajustes } }))); } catch { /* datos dañados: empieza de cero */ }
  return conAvatar(structuredClone(NUEVO));
}
// Quien ya entrenaba antes de que hubiera avatar recibe las monedas de esas sesiones
function conAvatar(d) { d.avatar ||= AV.estrenar(d.historial); return d; }
// Los hombres que nunca eligieron zona pasan al enfoque atlético. A quien eligió una, o va a mitad del reto, se le pregunta en Hoy
function conAtleta(d) {
  const p = d.perfil; if (!p) return d;
  if (p.enfoque === 'atleta' && p.genero !== 'hombre') p.enfoque = 'equilibrado';
  if (p.genero === 'hombre' && p.enfoque !== 'atleta' && !p.enfoqueElegido && !p.reto && !d.activa) { p.enfoque = 'atleta'; d.ajustes.atleta = 'nuevo'; }
  return d;
}
// El plan calcula los pesos con el último peso corporal registrado
function conKg(d) { if (d.perfil && d.pesos?.length) d.perfil.kg = d.pesos.at(-1).kg; return d; }
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); return true; }
  catch { aviso('No se pudo guardar: el celular no tiene espacio. Libera espacio y vuelve a intentar.'); return false; }
}

/* ========== utilidades ========== */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LB = 2.20462, esLb = () => S.ajustes.unidad === 'lb';
const red = (x, p) => Math.round(x / p) * p;
const num = x => String(Math.round(x * 100) / 100);
const aVer = kg => esLb() ? red(kg * LB, 0.5) : red(kg, 0.05);          // kg guardados -> número en pantalla
const aKg = v => esLb() ? v / LB : v;
const peso = kg => `${num(aVer(kg))} ${S.ajustes.unidad}`;
const mmss = s => { s = Math.max(0, Math.ceil(s)); return s < 100 ? String(s) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const dur = s => s >= 120 ? `${num(s / 60)} min` : `${s} s`;
const fecha = (t, o = { day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString('es-PE', o);
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
const limpio = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

const ICO = {
  hoy: '<path d="M2 12h20M6 6v12M18 6v12M9 8.5v7M15 8.5v7"/>', ejercicios: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  progreso: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>', guia: '<path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.600 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>',
  perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>', x: '<path d="M5 5l14 14M19 5L5 19"/>', abajo: '<path d="M5 9l7 7 7-7"/>', izq: '<path d="M15 5l-7 7 7 7"/>', der: '<path d="M9 5l7 7-7 7"/>',
  voz: '<path d="M4 9v6h4l5 4V5L8 9zM17 9c1.500 1.500 1.500 4.500 0 6M19.500 6.500c3 3 3 8 0 11"/>', mudo: '<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>',
  lista: '<path d="M4 6h16M4 12h16M4 18h16"/>', cambiar: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>', ok: '<path d="M4 13l5 5L20 6"/>',
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;

/* ---------- la barra: cada ejercicio es un disco ---------- */
function barra(items, { progreso = false, baja = false } = {}) {
  const alto = baja ? 0.44 : 1, medio = 64 * alto;
  const l = items.map((it, i) => ({ it, i })).filter(x => x.it.tipo === 'fuerza');
  if (!l.length) return '';
  let x = 62; const hueco = 5;
  const anchos = l.map(({ it }) => 13 + Math.min(it.sets, 5) * 3);
  const escala = Math.min(1, 262 / anchos.reduce((a, b) => a + b + hueco, 0));
  const discos = l.map(({ it }, n) => {
    const e = POR_ID[it.id], w = anchos[n] * escala, h = (112 - n * 7.5) * alto, y = medio - h / 2, p = progreso ? Math.min(1, (it.logs?.length || 0) / it.sets) : 1, x0 = x;
    x += w + hueco * escala;
    const c = GRUPOS[e.g].c;
    return `<g class="disco d-${c === 'negro' ? 'negro' : c === 'acero' ? 'disco-acero' : c}">${p < 1 ? `<rect x="${num(x0)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="4" class="vacio"/>` : ''}${p > 0 ? `<rect x="${num(x0)}" y="${num(y + h * (1 - p))}" width="${num(w)}" height="${num(h * p)}" rx="4"/>` : ''}</g>`;
  }).join('');
  return `<svg class="barra" viewBox="0 0 340 ${num(medio * 2)}" role="img" aria-label="${progreso ? 'Avance de la sesión' : `Sesión con ${l.length} ejercicios`}"><path class="eje" d="M0 ${num(medio)}H334"/><rect class="tope" x="44" y="${num(medio - 18 * alto)}" width="13" height="${num(36 * alto)}" rx="3"/>${discos}</svg>`;
}

/* ========== avisos, hojas y navegación ========== */
let tAviso;
function aviso(txt, accion) {
  const a = $('#aviso'); a.innerHTML = `<span>${esc(txt)}</span>${accion ? `<button data-a="${accion.a}">${esc(accion.t)}</button>` : ''}`;
  a.classList.add('ver'); clearTimeout(tAviso); if (!accion) tAviso = setTimeout(() => a.classList.remove('ver'), 3800);
}
let ignorarPop = 0, hojaAbierta = false, focoPrevio;
function hoja(html, clase = '') {
  const h = $('#hoja');
  h.innerHTML = `<div class="velo" data-a="cerrar"></div><div class="panel ${clase}" role="dialog" aria-modal="true"><button class="redondo cerrar" data-a="cerrar" aria-label="Cerrar">${ico('x')}</button>${html}</div>`;
  if (!hojaAbierta) { focoPrevio = document.activeElement; history.pushState({ hoja: 1 }, ''); hojaAbierta = true; h.classList.add('ver'); $('.cerrar', h).focus({ preventScroll: true }); }
  animar(h);
}
const repintaHoja = f => { const y = $('#hoja .panel').scrollTop; f(); $('#hoja .panel').scrollTop = y; };
function cerrarHoja(porAtras = false) {
  if (!hojaAbierta) return;
  ponerLento(false);
  hojaAbierta = false; diaVer = null; $('#hoja').classList.remove('ver'); $('#hoja').innerHTML = '';
  if (!porAtras) { ignorarPop++; history.back(); }
  focoPrevio?.isConnected && focoPrevio.focus({ preventScroll: true });
}
function confirmar(titulo, texto, boton, accion, peligro = false) {
  pendiente = accion;
  hoja(`<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="pila"><button class="btn ${peligro ? 'peligro' : ''}" data-a="confirmado">${esc(boton)}</button><button class="btn suave" data-a="cerrar">Cancelar</button></div>`);
}
let pendiente = null;

let vista = 'hoy';
const VISTAS = { hoy: verHoy, ejercicios: verEjercicios, progreso: verProgreso, guia: verGuia, perfil: verPerfil };
const TITULOS = { hoy: 'Hoy', ejercicios: 'Ejercicios', progreso: 'Progreso', guia: 'Guía', perfil: 'Perfil' };
function pintar(arriba = false) {
  ponerGenero((S.perfil || borrador).genero);
  document.body.dataset.modo = !S.perfil ? 'bienvenida' : enEntreno ? 'entreno' : 'app';
  if (!S.perfil) return verBienvenida();
  if (enEntreno) return verEntreno();
  alinearPlan();
  $('#app').innerHTML = (VISTAS[vista] || verAvatar)();
  $('#nav').innerHTML = Object.keys(VISTAS).map(v => `<button data-a="ir" data-v="${v}" ${v === vista ? 'aria-current="page"' : ''}>${ico(v)}<span>${TITULOS[v]}</span></button>`).join('');
  if (arriba) scrollTo(0, 0);
  animar($('#app'));
}

/* ========== bienvenida ========== */
let paso = 0;
let borrador = { nombre: '', enfoque: 'equilibrado', objetivo: 'musculo', nivel: 1, dias: [1, 3, 5], lugar: 'ambos', minutos: 45, equipo: [], molestias: [], alerta: false, vetados: [], cambios: {} };
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], ORDEN = [1, 2, 3, 4, 5, 6, 0];
const LUGARES = { casa: { n: 'En casa' }, gym: { n: 'En el gym' }, ambos: { n: 'En los dos', d: 'Eliges cada día' } };

const opciones = (p, campo, l, multi) => `<div class="opciones" role="group">${Object.entries(l).map(([k, o]) => {
  const v = multi ? p[campo].includes(k) : String(p[campo]) === k;
  return `<button class="opcion" data-a="campo" data-c="${campo}" data-v="${k}" ${multi ? 'data-m="1"' : ''} aria-pressed="${v}"><b>${esc(o.n || o)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ''}</button>`;
}).join('')}</div>`;
const selDias = p => `<div class="dias" role="group" aria-label="Días de entrenamiento">${ORDEN.map(d => `<button data-a="campo" data-c="dias" data-v="${d}" data-m="1" aria-pressed="${p.dias.includes(d)}">${DIAS[d]}</button>`).join('')}</div>`;
const selMin = (v, a = 'campo') => `<div class="segmento" role="group" aria-label="Minutos">${[20, 30, 45, 60, 75].map(m => `<button data-a="${a}" data-c="minutos" data-v="${m}" aria-pressed="${m === v}">${m}</button>`).join('')}</div>`;
const equipoCasa = () => Object.fromEntries(EQUIPO_CASA.map(k => [k, EQUIPO[k]]));
const textoDias = (n, p = {}) => I.repartoDe(p)[0].startsWith('cuerpo') ? 'Trabajas todo el cuerpo en cada sesión, pero cada día manda una parte distinta.' : n <= 4 ? 'Un día trabajas la parte de arriba y al siguiente las piernas. Ningún músculo grande toca dos veces seguidas.' : `Cada día toca una parte distinta y en la semana trabajas todo el cuerpo${p.enfoque === 'gluteos' ? ', con más glúteos' : ''}.${n === 7 ? ' El séptimo es suave, para recuperarte.' : ''} Ningún músculo grande toca dos días seguidos.`;

const selUnidad = () => `<div class="segmento" role="group" aria-label="Unidad de peso">${[['kg', 'Kilos'], ['lb', 'Libras']].map(([u, n]) => `<button type="button" data-a="unidad" data-v="${u}" aria-pressed="${S.ajustes.unidad === u}">${n}</button>`).join('')}</div>`;
const camposCuerpo = p => `<div class="par"><label class="campo">Altura (cm)<input id="altura" inputmode="decimal" autocomplete="off" maxlength="5" value="${p.altura ? num(p.altura) : ''}" placeholder="170"></label>
  <label class="campo">Peso (${S.ajustes.unidad})<input id="kgCuerpo" inputmode="decimal" autocomplete="off" maxlength="6" value="${p.kg ? num(aVer(p.kg)) : ''}" placeholder="${esLb() ? 155 : 70}"></label></div>`;
// Lee altura y peso. Acepta la altura en metros (1.75). null = falta algo o no tiene sentido, y ya avisó
function leerCuerpo() {
  const n = q => parseFloat($(q).value.replace(',', '.')); let a = n('#altura'); const kg = aKg(n('#kgCuerpo')); if (a > 0 && a < 3) a *= 100;
  if (!(a >= 120 && a <= 230)) { aviso('Escribe tu altura en centímetros, por ejemplo 170.'); $('#altura').focus(); return null; }
  if (!(kg >= 30 && kg <= 300)) { aviso(`Escribe tu peso en ${esLb() ? 'libras' : 'kilos'}, solo el número.`); $('#kgCuerpo').focus(); return null; }
  return { altura: Math.round(a), kg };
}
function anotarPeso(kg) { const hoy = new Date().toDateString(); S.pesos = [...S.pesos.filter(p => new Date(p.t).toDateString() !== hoy), { t: Date.now(), kg }]; S.perfil.kg = kg; }
const faltaCuerpo = () => !S.perfil.altura || !S.perfil.kg;
const formCuerpo = boton => `<form data-f="cuerpo">${camposCuerpo(S.perfil)}<div class="pila"><button class="btn">${boton}</button></div></form>`;

const PASOS = [
  p => `<img class="logo portada" src="iconos/logo.webp" alt="Instructor Gym" width="360" height="360"><h1>Tu instructor, en casa y en el gym</h1>
    <p>Responde unas preguntas y armo tu plan. Todo queda en tu celular y funciona sin internet.</p>
    <label class="campo">¿Cómo te llamas?<input id="nombre" maxlength="24" autocomplete="given-name" value="${esc(p.nombre)}" placeholder="Tu nombre"></label>`,
  p => `<h1>Tu plan, a tu medida</h1><p>Tu género ajusta los pesos para empezar y te propone una zona. Puedes cambiarla.</p>${opciones(p, 'genero', I.GENEROS)}
    <h2 class="sub">¿Qué zona quieres trabajar más?</h2>${opciones(p, 'enfoque', I.enfoquesPara(p.genero))}`,
  p => `<h1>¿Cuánto mides y cuánto pesas?</h1><p>Con esto calculo cuánto peso cargar en cada ejercicio para empezar. Se guarda solo en tu celular.</p>${selUnidad()}${camposCuerpo(p)}
    <p class="nota">El cálculo es prudente a propósito. Si tienes más de 60 años o vuelves después de mucho tiempo, empieza con la mitad.</p><button class="enlace" data-a="sinMedidas">No lo sé ahora</button>`,
  p => `<h1>¿Qué buscas?</h1><p>Define las repeticiones, los descansos y el cardio.</p>${opciones(p, 'objetivo', I.OBJETIVOS)}`,
  p => `<h1>¿Cuánta experiencia tienes?</h1><p>Si dudas, elige la menor. Subir de nivel es fácil.</p>${opciones(p, 'nivel', I.NIVELES)}`,
  p => `<h1>¿Qué días puedes entrenar?</h1><p>${textoDias(p.dias.length, p)}</p>${selDias(p)}<h2 class="sub">¿Cuántos minutos por sesión?</h2>${selMin(p.minutos)}
    ${p.dias.length ? `<h2 class="sub">Lo que harás cada día</h2>${htmlAgenda(p)}<p class="nota">Al terminar las preguntas podrás tocar cada día y ver sus ejercicios.</p>` : ''}`,
  p => `<h1>¿Dónde entrenas?</h1>${opciones(p, 'lugar', LUGARES)}`,
  p => `<h1>¿Qué tienes en casa?</h1><p>Marca lo que tengas. Si no tienes nada, usamos tu cuerpo, una silla y una mochila.</p>${opciones(p, 'equipo', equipoCasa(), true)}`,
  p => `<h1>¿Algo que debamos cuidar?</h1><p>Evitaré los ejercicios que más cargan esa zona.</p>${opciones(p, 'molestias', I.MOLESTIAS, true)}
    <button class="opcion ancha" data-a="alerta" aria-pressed="${p.alerta}"><b>Tengo una condición médica</b><small>Corazón, dolor en el pecho, mareos, presión alta sin control, embarazo o cirugía reciente</small></button>
    ${p.alerta ? '<p class="nota">Habla con tu médico antes de empezar. Mientras tanto, tu plan será suave: nivel inicial y enfocado en salud.</p>' : ''}`,
];
const saltaEquipo = () => paso === 7 && borrador.lugar === 'gym';
function verBienvenida() {
  $('#nav').innerHTML = '';
  $('#app').innerHTML = `<div class="bienvenida"><div class="avance" role="progressbar" aria-label="Paso" aria-valuemin="1" aria-valuemax="${PASOS.length}" aria-valuenow="${paso + 1}"><i style="width:${(paso + 1) / PASOS.length * 100}%"></i></div>
    <div class="cuerpo">${PASOS[paso](borrador)}</div>
    <div class="pie">${paso ? '<button class="btn suave" data-a="atras">Atrás</button>' : ''}<button class="btn" data-a="sigue">${paso === PASOS.length - 1 ? 'Crear mi plan' : 'Continuar'}</button></div>
    ${paso === 0 ? '<button class="enlace" data-a="importar">Ya tengo una copia de mis datos</button>' : ''}</div>`;
  animar($('#app'));
}

/* ========== hoy ========== */
const lugarHoy = () => S.perfil.lugarHoy || (S.perfil.lugar === 'gym' ? 'gym' : S.perfil.lugar === 'casa' ? 'casa' : 'gym');
// Si cambió el plan (otros días, otra zona o una versión nueva), la fila empieza en una rutina que no repita lo último que entrenó
function alinearPlan() {
  const r = I.repartoDe(S.perfil).join(); if (S.activa || S.reparto === r) return;
  S.indice = I.alinear(S.perfil, S.indice, S.historial); S.reparto = r; guardar();
}
function sesionHoy() {
  const lugar = lugarHoy(), minutos = S.perfil.minutos, p = S.perfil;
  const firma = ['r7', I.semanaReto(p), I.repartoDe(p), S.indice, lugar, minutos, p.objetivo, p.nivel, p.dias.length, p.equipo, p.molestias, p.vetados, JSON.stringify(p.cambios), Math.floor(I.semanaDelPlan(p)), ...(p.enfoque && p.enfoque !== 'equilibrado' ? [p.enfoque] : [])].join('|');
  if (S.hoy?.firma !== firma) S.hoy = { firma, ...I.armarSesion(p, { lugar, minutos, indice: S.indice }) };
  return S.hoy;
}
const meta = it => it.seg ? (it.sets > 1 ? `${it.sets} series de ${dur(it.seg)}` : dur(it.seg)) + (POR_ID[it.id].uni ? ' por lado' : '')
  : `${it.sets} series de ${it.rep[0]} a ${it.rep[1]}${POR_ID[it.id].uni ? ' por lado' : ''}`;
const pesoSel = (e, kg) => { const p = saltoPeso(e); return esLb() && kg ? aKg(Math.max(p, red(kg * LB, p))) : kg; }; // en libras, al número que existe en el gym
const textoCarga = (e, kg) => asistida(e) ? (kg ? `${peso(kg)} de ayuda` : 'sin ayuda') : (pesas(e) === 2 ? '2 × ' : '') + peso(kg);
function pesoSugerido(it, descarga) {
  if (it.tipo !== 'fuerza' || it.seg) return '';
  const e = POR_ID[it.id], s = I.sugerir(it, S.historial, S.perfil, descarga);
  if (s.nuevo && !S.perfil.kg || !s.w || tipoCarga(e) === 'corporal') return '';
  return `<em>${asistida(e) ? `${peso(pesoSel(e, s.w))}<small>de ayuda</small>` : textoCarga(e, pesoSel(e, s.w))}${s.sube ? (asistida(e) ? ' ↓' : ' ↑') : ''}</em>`;
}
function semana() {
  const ini = I.lunes(Date.now()), hoy = new Date().getDay();
  const hechos = new Set(S.historial.filter(h => h.fecha >= ini).map(h => new Date(h.fecha).getDay()));
  return `<div class="semana" role="group" aria-label="Esta semana. Toca un día para ver lo que hiciste o lo que te toca">${ORDEN.map((d, i) => {
    const ok = hechos.has(d), toca = S.perfil.dias.includes(d), t = new Date(ini); t.setDate(t.getDate() + i); t.setHours(12);
    return `<button data-a="dia" data-v="${t.getTime()}" class="${ok ? 'hecho' : toca ? 'toca' : ''} ${d === hoy ? 'es-hoy' : ''}"><i>${ok ? ico('ok') : ''}</i><span>${DIAS[d]}</span><span class="solo-voz">${ok ? 'entrenaste' : toca ? 'toca entrenar' : 'descanso'}</span></button>`;
  }).join('')}</div>`;
}

/* ---------- qué toca cada día ---------- */
let diaVer = null; // día abierto en la hoja: { t, lugar, items }
const mismoDia = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
const hechoHoy = () => S.historial.some(h => !h.rapida && mismoDia(h.fecha, Date.now()));
const agendaDe = p => I.agenda(p.dias, S.indice, { hecho: hechoHoy() });
const lugarDe = p => S.perfil ? lugarHoy() : p.lugar === 'casa' ? 'casa' : 'gym';
// La rutina de un día de la agenda. La de hoy incluye los cambios que ya le hizo.
const sesionDe = (p, x, lugar = lugarDe(p)) => S.perfil && mismoDia(x.t, Date.now()) ? sesionHoy() : I.armarSesion(p, { lugar, minutos: p.minutos, indice: x.indice, ahora: x.t });
const enLista = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l.join('');
const zonasDe = ses => mayus(enLista([...new Set(ses.items.filter(i => i.tipo === 'fuerza').map(i => POR_ID[i.id].g))].map(g => g === 'piernas' ? 'piernas' : GRUPOS[g].n.toLowerCase())));
const losEj = ses => { const l = ses.items.filter(i => i.tipo === 'fuerza').map((i, n) => n ? POR_ID[i.id].n.replace(/^./, c => c.toLowerCase()) : POR_ID[i.id].n); return l.length > 4 ? `${l.slice(0, 3).join(', ')} y ${l.length - 3} más` : enLista(l); };
const queDia = ses => ses.suave ? 'Poca carga, postura y cardio ligero para que te recuperes.' : ses.todo ? 'Trabajas todo el cuerpo. Estas partes van primero.' : `${zonasDe(ses)}.`;
const cuantos = ses => `${plural(ses.items.filter(i => i.tipo === 'fuerza').length, 'ejercicio', 'ejercicios')}, unos ${I.minutosDe(ses.items)} min`;
const nombreDia = t => mismoDia(t, Date.now()) ? 'hoy' : fecha(t, { weekday: 'long' });
function htmlAgenda(p) {
  return `<ul class="agenda">${agendaDe(p).map(x => {
    const dia = `<span class="dia-n"><b>${mismoDia(x.t, Date.now()) ? 'Hoy' : DIAS[x.d]}</b><small>${new Date(x.t).getDate()}</small></span>`;
    if (!x.toca) return `<li class="libre">${dia}<span class="txt">Descanso</span></li>`;
    const ses = sesionDe(p, x), txt = `${dia}<span class="txt"><b>${esc(ses.nombre)}</b><small>${esc(losEj(ses))}</small><small>${ses.todo ? 'Todo el cuerpo, ' : ''}${cuantos(ses)}</small></span>`;
    return S.perfil ? `<li><button class="fila" data-a="dia" data-v="${x.t}">${txt}</button></li>` : `<li class="fila">${txt}</li>`;
  }).join('')}</ul>`;
}
const PARTES = { pecho: 'Pecho', espalda: 'Espalda', hombros: 'Hombros', biceps: 'Bíceps', triceps: 'Tríceps', piernas: 'Piernas y glúteos' };
function htmlFrecuencia() {
  const f = I.frecuencia(agendaDe(S.perfil).filter(x => x.toca).map(x => ({ d: x.d, items: sesionDe(S.perfil, x).items })));
  return `<h3>Cuándo trabaja cada músculo</h3><table class="tabla"><tbody>${Object.entries(PARTES).map(([k, n]) => `<tr><th>${n}</th><td>${f[k].dias.length ? `${mayus(enLista(f[k].dias.map(d => DIAS[d].toLowerCase())))}, ${plural(f[k].series, 'serie', 'series')}` : 'La próxima semana'}</td></tr>`).join('')}</tbody></table>`;
}
/* ---------- lo que ya hizo ---------- */
const diaLargo = t => fecha(t, { weekday: 'long', day: 'numeric' });
const hechasEl = t => S.historial.filter(h => mismoDia(h.fecha, t));
const conEjercicio = h => h.items.filter(i => POR_ID[i.id] && i.logs?.length);
const textoSeries = l => l.length > 1 && l.every(x => x.w === l[0].w && x.r === l[0].r && x.s === l[0].s) ? `${l.length} series de ${l[0].s ? dur(l[0].s) : `${plural(l[0].r, 'repetición', 'repeticiones')}${l[0].w ? ` con ${peso(l[0].w)}` : ''}`}` : `${plural(l.length, 'serie', 'series')}: ${l.map(x => textoLog(x).replace(/ /g, '\u00a0')).join(', ')}`;
// Los músculos que trabajaron en esas sesiones, pintados en el personaje
function cuerpoDe(ses) {
  const w = I.trabajo(ses), total = I.trabajo(S.historial, 0, Math.max(...ses.map(h => h.fecha)) + 1), mus = {}, nivel = {}, pri = [], ayu = [];
  for (const [k, z] of Object.entries(I.ZONAS)) {
    if (w[k].series) (w[k].principal ? pri : ayu).push(k);
    for (const m of z.m) { nivel[m] = I.crecimiento(total[k].series); if (w[k].series) mus[m] = w[k].principal ? 1 : 2; }
  }
  if (!pri.length && !ayu.length) return '';
  const l = [['pri', 'Trabajaste', pri], ['ayu', 'Ayudaron', ayu]].filter(x => x[2].length);
  return `<div class="cuerpo-dia">${puedeGirar() ? `<span class="dos-vistas">${persona({ mus, nivel, yaw: 75 })}${persona({ mus, nivel, yaw: -100 })}</span>` : ''}<ul class="leyenda">${l.map(([c, n, z]) => `<li class="${c}"><b>${n}:</b> ${nombresZona(z)}</li>`).join('')}</ul></div>`;
}
function htmlHecho(h) {
  const l = conEjercicio(h), kg = volumen(h), series = l.reduce((s, i) => s + i.logs.length, 0);
  return `<p class="cuenta">${[l.length && plural(l.length, 'ejercicio', 'ejercicios'), series && plural(series, 'serie', 'series'), `${h.min} min`, h.lugar === 'gym' ? 'en el gym' : 'en casa'].filter(Boolean).join(', ')}.${kg ? ` Moviste ${Math.round(aVer(kg)).toLocaleString('es-PE')} ${S.ajustes.unidad} en total.` : ''}</p>
    ${l.length ? `<ul class="lista">${l.map(i => { const e = POR_ID[i.id]; return `<li><button class="fila" data-a="detalle" data-v="${e.id}"><span class="mini">${figura(e.anim, { sec: e.sec })}</span><span class="txt"><b>${esc(e.n)}</b><small>${textoSeries(i.logs)}${asistida(e) ? ', peso de ayuda' : e.uni ? ', por lado' : ''}</small></span></button></li>`; }).join('')}</ul>` : ''}`;
}
function htmlHechoSemana() {
  const l = S.historial.filter(h => h.fecha >= I.lunes(Date.now()));
  return l.length ? `<h3>Lo que ya hiciste esta semana</h3><ul class="agenda">${l.map(h => { const f = new Date(h.fecha), e = conEjercicio(h); return `<li><button class="fila" data-a="dia" data-v="${h.fecha}"><span class="dia-n"><b>${mismoDia(f, Date.now()) ? 'Hoy' : DIAS[f.getDay()]}</b><small>${f.getDate()}</small></span><span class="txt"><b>${esc(h.nombre)}</b><small>${e.length ? plural(e.length, 'ejercicio', 'ejercicios') + ', ' : ''}${h.min} min</small></span></button></li>`; }).join('')}</ul>` : '';
}
// Flechas para pasar de un día a otro: desde el primero que usó la app hasta donde llega su plan
function navDia(t) {
  const mover = n => { const f = new Date(t); f.setHours(12, 0, 0, 0); f.setDate(f.getDate() + n); return f; };
  const primero = new Date(Math.min(S.perfil.inicio || Date.now(), ...S.historial.map(h => h.fecha))).setHours(0, 0, 0, 0), ultimo = new Date(agendaDe(S.perfil).at(-1).t).setHours(23, 59, 59);
  const b = (n, txt) => { const f = mover(n), ok = n < 0 ? f >= primero : f <= ultimo; return `<button data-a="moverDia" data-n="${n}" data-v="${f.getTime()}" ${ok ? '' : 'disabled'}>${n < 0 ? ico('izq') : ''}<span>${txt}</span>${n > 0 ? ico('der') : ''}</button>`; };
  return `<div class="nav-dia">${b(-1, 'Día anterior')}${b(1, 'Día siguiente')}</div>`;
}
const verSemana = () => { diaVer = null; hoja(`<h2>Lo que harás cada día</h2><p>Toca un día para ver sus ejercicios. Si faltas, esa rutina pasa a tu siguiente día.</p>${htmlAgenda(S.perfil)}${htmlHechoSemana()}${htmlFrecuencia()}<div class="pila"><button class="btn suave" data-a="cambiarDias">Cambiar mis días</button></div>`); };
function verDia(t, lugar = lugarHoy()) {
  const p = S.perfil, f = new Date(t), hoy = mismoDia(t, Date.now()), pasado = !hoy && t < Date.now(), x = agendaDe(p).find(q => mismoDia(q.t, t)), hechas = hechasEl(t);
  const titulo = `<h2>${hoy ? 'Hoy, ' + diaLargo(f) : mayus(fecha(f, { weekday: 'long', day: 'numeric', month: 'long' }))}</h2>${navDia(t)}`;
  const todos = '<button class="btn suave" data-a="verSemana">Ver todos los días</button>';
  const lista = hechas.length ? `${cuerpoDe(hechas)}${hechas.map(h => `<h3>${esc(h.nombre)}</h3>${htmlHecho(h)}`).join('')}` : '';
  diaVer = hechas.length ? { t, lugar, items: [], hecho: true } : null;
  if (!x?.toca) {
    const sig = agendaDe(p).find(q => q.toca), previa = pasado && !hechas.length ? S.historial.filter(h => h.fecha < t).at(-1) : null;
    const txt = hechas.length ? 'Entrenaste. Esto fue lo que hiciste:' : hoy || !pasado ? 'Día de descanso. El músculo crece mientras descansas. Si quieres moverte, camina o estira.'
      : p.inicio > new Date(t).setHours(23, 59, 59) ? 'Todavía no empezabas tu plan.' : p.dias.includes(f.getDay()) ? 'No hay ningún entrenamiento registrado ese día. No perdiste nada: esa rutina pasó a tu siguiente día.' : 'Fue día de descanso.';
    return hoja(`${titulo}<p>${txt}</p>${lista}<div class="pila">${previa ? `<button class="btn" data-a="dia" data-v="${previa.fecha}">Ver lo que hice el ${diaLargo(previa.fecha)}</button>` : ''}${sig ? `<button class="btn ${previa || hechas.length ? 'suave' : ''}" data-a="dia" data-v="${sig.t}">Ver lo que toca ${mismoDia(sig.t, Date.now()) ? 'hoy' : 'el ' + diaLargo(sig.t)}</button>` : ''}${todos}</div>`);
  }
  const ses = sesionDe(p, x, lugar); diaVer = { t, lugar, items: ses.items };
  const de = tipo => ses.items.filter(i => i.tipo === tipo), fila = it => { const e = POR_ID[it.id]; return `<li><button class="fila" data-a="detalle" data-v="${e.id}"><span class="mini">${figura(e.anim, { sec: e.sec })}</span><span class="txt"><b>${esc(e.n)}</b><small>${meta(it)}</small></span>${pesoSugerido(it, ses.descarga)}</button></li>`; };
  const plegable = (n, l) => l.length ? `<details class="plegable"><summary>${n}, ${plural(l.length, 'movimiento', 'movimientos')}</summary><ul class="lista">${l.map(fila).join('')}</ul></details>` : '';
  hoja(`${titulo}<p><b>${esc(ses.nombre)}</b>. ${esc(queDia(ses))}</p>
    ${hoy ? '' : `<div class="segmento" role="group" aria-label="Lugar">${[['casa', 'En casa'], ['gym', 'En el gym']].map(([k, n]) => `<button data-a="lugarDia" data-v="${k}" aria-pressed="${ses.lugar === k}">${n}</button>`).join('')}</div>`}
    ${lista ? `<h3>Lo que ya hiciste</h3>${lista}<h3>Lo que te toca</h3>` : ''}<p class="cuenta">${cuantos(ses)}${ses.descarga ? '. Semana suave, a propósito' : ''}</p>
    ${plegable('Calentamiento', de('calentar'))}<ul class="lista">${de('fuerza').map(fila).join('')}</ul>${plegable('Estiramiento', de('estirar'))}
    <div class="pila">${hoy ? '<button class="btn" data-a="irHoy">Ir a la sesión de hoy</button>' : ''}${todos}</div>`);
}
/* ---------- el personaje que se va llenando ---------- */
let semCuerpo = 0, zonaVer = ''; // semana que se mira en Progreso (0 = esta) y músculo tocado
const MES = { day: 'numeric', month: 'long' };
function datosCuerpo(atras = 0) {
  const ini = atras ? I.semanaPrevia(Date.now(), atras) : I.lunes(Date.now()), fin = atras ? I.semanaPrevia(Date.now(), atras - 1) : Infinity;
  const w = I.trabajo(S.historial, ini, fin), total = I.trabajo(S.historial, 0, fin), mus = {}, nivel = {}, hoy = new Set(), manda = I.MANDA[sesionHoy().clave];
  if (!atras && S.perfil.dias.includes(new Date().getDay()) && !hechoHoy()) for (const it of sesionHoy().items) if (it.tipo === 'fuerza') for (const [k, p] of Object.entries(I.zonasDe(POR_ID[it.id]))) if (p === 1) hoy.add(k);
  for (const [k, z] of Object.entries(I.ZONAS)) for (const m of z.m) {
    nivel[m] = I.crecimiento(total[k].series);
    const c = (w[k].series ? (w[k].principal ? '1' : '2') : '') + (hoy.has(k) && (!manda || manda.includes(k)) ? '3' : ''); if (c) mus[m] = +c;
  }
  return { ini, fin, w, total, mus, nivel, hoy };
}
const nombresZona = l => enLista([...l].map(k => I.ZONAS[k].n.toLowerCase()));
function leyendaCuerpo(d, corta) {
  const v = Object.values(d.w), l = [];
  if (d.hoy.size) l.push(`<li class="hoy">${corta ? `Toca hoy: ${esc(sesionHoy().nombre.toLowerCase())}${sesionHoy().todo ? ', y algo del resto' : ''}` : I.MANDA[sesionHoy().clave] ? 'Lo principal de hoy' : 'Toca hoy'}</li>`);
  if (v.some(x => x.principal)) l.push('<li class="pri">Ya entrenado</li>');
  if (v.some(x => x.series && !x.principal)) l.push('<li class="ayu">Ayudó</li>');
  return l.length ? `<ul class="leyenda">${l.join('')}</ul>` : `<p>${semCuerpo && !corta ? 'Esa semana no registraste entrenamientos.' : 'Los músculos se pintan cuando terminas de entrenar.'}</p>`;
}
function cuerpoHoy() {
  const d = datosCuerpo();
  return `<button class="cuerpo-hoy" data-a="verCuerpo"><span class="dos-vistas">${persona({ ...d, yaw: 75 })}${persona({ ...d, yaw: -100 })}</span><span class="txt"><b>Tu cuerpo esta semana</b>${leyendaCuerpo(d, true)}<span class="mas">Ver detalle</span></span></button>`;
}
const tituloSemana = d => semCuerpo === 0 ? 'Esta semana' : semCuerpo === 1 ? 'Semana pasada' : `Del ${fecha(d.ini, { day: 'numeric' })} al ${fecha(new Date(d.fin).setDate(new Date(d.fin).getDate() - 1), MES)}`;
const nivelTxt = s => `nivel ${1 + Math.min(9, Math.floor(I.crecimiento(s) * 10))} de 10`;
function detalleZona(k, d) {
  const z = I.ZONAS[k], w = d.w[k], s = Math.round(w.series), dias = ORDEN.filter(x => w.dias.includes(x)).map(x => DIAS[x].toLowerCase());
  const sig = semCuerpo ? null : agendaDe(S.perfil).find(x => x.toca && sesionDe(S.perfil, x).items.some(i => i.tipo === 'fuerza' && I.zonasDe(POR_ID[i.id])[k] === 1));
  return `<p class="zona-txt"><b>${z.n}.</b> ${w.series ? `${plural(Math.max(1, s), 'serie', 'series')} ${semCuerpo ? 'esa semana' : 'esta semana'} (${enLista(dias)})${w.principal ? '' : ', solo como ayuda'}. La meta es ${I.metaZona(k, S.perfil)}.` : semCuerpo ? 'No lo entrenaste esa semana.' : 'Esta semana todavía no lo entrenas.'}${sig ? ` Te toca ${mismoDia(sig.t, Date.now()) ? 'hoy' : 'el ' + fecha(sig.t, { weekday: 'long' })}.` : ''} En tu personaje va en ${nivelTxt(d.total[k].series)}.</p>`;
}
const colorZona = (k, d) => (c => c ? ' c' + String(c)[0] : '')(d.mus[I.ZONAS[k].m[0]]);
function textoCuerpo(d) {
  return `${leyendaCuerpo(d)}${zonaVer ? detalleZona(zonaVer, d) : '<p class="zona-txt">Toca un músculo para verlo en el personaje.</p>'}
    <div class="zonas" role="group" aria-label="Músculos">${Object.entries(I.ZONAS).map(([k, z]) => { const s = d.w[k].series, n = s ? Math.max(1, Math.round(s)) : 0; return `<button data-a="zona" data-v="${k}" aria-pressed="${k === zonaVer}" class="${colorZona(k, d)}"><b>${z.n}</b><small>${n ? plural(n, 'serie', 'series') : d.hoy.has(k) ? (String(d.mus[z.m[0]] || '').includes('3') ? 'Toca hoy' : 'Hoy, un poco') : 'Sin entrenar'}</small><i><u style="width:${Math.min(100, s / I.metaZona(k, S.perfil) * 100)}%"></u></i></button>`; }).join('')}</div>`;
}
const musVer = d => !zonaVer ? d.mus : Object.fromEntries(I.ZONAS[zonaVer].m.map(m => [m, d.mus[m] || 4]));
const navSemana = d => { const primera = S.historial.length ? Math.min(...S.historial.map(h => h.fecha)) : Infinity; return `<button data-a="semCuerpo" data-v="1" aria-label="Semana anterior" ${primera < d.ini ? '' : 'disabled'}>${ico('izq')}</button><b aria-live="polite">${tituloSemana(d)}</b><button data-a="semCuerpo" data-v="-1" aria-label="Semana siguiente" ${semCuerpo ? '' : 'disabled'}>${ico('der')}</button>`; };
function bloqueCuerpo() {
  const d = datosCuerpo(semCuerpo), cero = Object.fromEntries(Object.keys(d.nivel).map(m => [m, 0]));
  return `<section class="caja cuerpo-p"><h2>Tu cuerpo</h2><div class="nav-sem">${navSemana(d)}</div>
    ${puedeGirar() ? `<div class="escena">${persona({ ...d, mus: musVer(d), yaw: zonaVer ? I.ZONAS[zonaVer].v : 65, viva: true, asp: 0.8 })}</div>${botonesGirar()}` : ''}
    <div id="cuerpoTxt">${textoCuerpo(d)}</div>
    ${S.historial.length && puedeGirar() ? `<h3>Cómo va creciendo</h3><div class="cuadros">${[['Al empezar', cero], ['Ahora', datosCuerpo().nivel]].map(([t, nivel]) => `<figure>${persona({ nivel, yaw: 82, asp: 0.72 })}<figcaption>${t}</figcaption></figure>`).join('')}</div>` : ''}
    <p class="aclara">Cada serie que registras le da músculo a tu personaje en esa parte, y no lo pierde. Si un músculo solo ayuda, la serie cuenta la mitad. El color empieza de nuevo cada lunes. Es un dibujo para motivarte, no una medida de tu cuerpo.</p></section>`;
}
function refrescaCuerpo(gira) { // cambia colores y textos sin volver a crear la figura
  const d = datosCuerpo(semCuerpo), c = $('.cuerpo-p'), el = $('canvas.viva', c);
  $('.nav-sem', c).innerHTML = navSemana(d); $('#cuerpoTxt').innerHTML = textoCuerpo(d);
  if (el) cambiaPersona(el, { mus: musVer(d), nivel: d.nivel, yaw: gira && zonaVer ? I.ZONAS[zonaVer].v : undefined });
  if (gira && zonaVer) $$('[data-a=verDe]', c).forEach(b => b.setAttribute('aria-pressed', false));
}

function mensajeCoach(ses) {
  const p = S.perfil, h = S.historial, ult = h.at(-1), dias = ult ? Math.floor((Date.now() - ult.fecha) / 864e5) : 0, n = I.racha(h, p.dias.length);
  if (!h.length) return p.kg ? 'Tu primera sesión es para aprender. Al lado de cada ejercicio está el peso para empezar, calculado para tu cuerpo.' : 'Tu primera sesión es para aprender los movimientos. Ve liviano y fíjate en la figura.';
  if (dias >= 14) return `Pasaron ${dias} días. Vuelve con cerca del 80 % de tu peso: lo recuperas rápido.`;
  if (ses.descarga) return 'Semana suave: menos series y menos peso, a propósito. Así el cuerpo se recupera y vuelve más fuerte.';
  if (n >= 2) return `${n} semanas seguidas cumpliendo tu meta. Así se construye.`;
  if (dias >= 5) return 'Lo importante es volver. Haz esta sesión, aunque sea en versión de 20 minutos.';
  const sube = ses.items.filter(i => i.tipo === 'fuerza' && I.sugerir(i, h, p, ses.descarga).sube).length;
  return sube ? `Hoy subes en ${plural(sube, 'ejercicio', 'ejercicios')}. Te lo marco con una flecha.` : 'Anota tus repeticiones reales: con eso decido tu próximo peso.';
}
const filaEj = (it, i, extra = '') => {
  const e = POR_ID[it.id];
  return `<li><button class="fila" data-a="detalle" data-v="${e.id}" data-i="${i}"><span class="mini">${figura(e.anim, { sec: e.sec })}</span><span class="txt"><b>${esc(e.n)}</b><small>${meta(it)}</small></span>${extra}</button></li>`;
};
function verHoy() {
  const ses = sesionHoy(), p = S.perfil, hoy = new Date(), toca = p.dias.includes(hoy.getDay());
  const ya = S.historial.some(h => !h.rapida && new Date(h.fecha).toDateString() === hoy.toDateString());
  const f = ses.items.map((it, i) => ({ it, i })), bloque = t => f.filter(x => x.it.tipo === t);
  const titulo = ya ? 'Por hoy ya cumpliste' : toca ? `Hoy toca ${ses.nombre.toLowerCase().replace(/ ([abc])$/, (_, l) => ' ' + l.toUpperCase())}` : 'Hoy te toca descansar';
  return `<header class="cab con-logo"><div><p>${mayus(fecha(hoy, { weekday: 'long', day: 'numeric', month: 'long' }))}${p.nombre ? `, ${esc(p.nombre)}` : ''}</p><h1>${titulo}</h1></div><img class="logo" src="iconos/logo.webp" alt="" width="60" height="60"></header>
  ${S.activa ? `<section class="continuar"><h2>Tienes un entrenamiento en curso</h2><p>${esc(S.activa.nombre)}. ${seriesHechas() ? `Llevas ${plural(seriesHechas(), 'serie', 'series')}.` : 'Todavía no registras series.'}</p><div><button data-a="continuar">Continuar</button><button data-a="anular">Anular</button></div></section>` : ''}
  ${semana()}
  <button class="btn suave ver-semana" data-a="verSemana">Ver qué toca cada día</button>
  ${cuerpoHoy()}
  ${bloqueAtleta()}
  ${tarjetaAvatar()}
  ${bloqueReto()}
  ${faltaCuerpo() && !S.ajustes.sinCuerpo && p.genero ? `<section class="caja"><h2>¿Cuánto debes cargar?</h2><p>Dime tu altura y tu peso, y calculo con cuánto empezar en cada ejercicio. Los que ya registraste no cambian.</p>${formCuerpo('Calcular mis pesos')}<button class="enlace" data-a="despuesCuerpo">Ahora no</button></section>` : ''}
  ${p.genero ? '' : `<section class="caja"><h2>Personaliza tus ejercicios</h2><p>Elige tu género y ajusto la rutina y los pesos para empezar. Tus registros no cambian.</p>${opciones(p, 'genero', I.GENEROS)}</section>`}
  <section class="sesion">
    <div class="plataforma">${barra(ses.items)}<p>${!toca || ya ? `La siguiente es <b>${esc(ses.nombre.toLowerCase().replace(/ ([abc])$/, (_, l) => ' ' + l.toUpperCase()))}</b>. ` : ''}${esc(mensajeCoach(ses))}</p></div>
    <div class="controles">
      <div class="segmento" role="group" aria-label="Lugar">${[['casa', 'En casa'], ['gym', 'En el gym']].map(([k, n]) => `<button data-a="lugarHoy" data-v="${k}" aria-pressed="${lugarHoy() === k}">${n}</button>`).join('')}</div>
      ${selMin(p.minutos, 'minutosHoy')}
    </div>
    <div class="titulo"><h2>${ses.nombre}</h2><span>unos ${I.minutosDe(ses.items)} min</span></div>${ses.todo || ses.suave ? `<p class="que-dia">${queDia(ses)}</p>` : ''}
    <details class="plegable"><summary>Calentamiento, ${plural(bloque('calentar').length, 'movimiento', 'movimientos')}</summary><ul class="lista">${bloque('calentar').map(x => filaEj(x.it, x.i)).join('')}</ul></details>
    <ul class="lista">${bloque('fuerza').map(x => filaEj(x.it, x.i, pesoSugerido(x.it, ses.descarga))).join('')}</ul>
    <details class="plegable"><summary>Estiramiento, ${plural(bloque('estirar').length, 'movimiento', 'movimientos')}</summary><ul class="lista">${bloque('estirar').map(x => filaEj(x.it, x.i)).join('')}</ul></details>
  </section>
  ${bloqueMasa()}
  <h2 class="sub">Algo más corto</h2>
  <div class="rapidas">${Object.entries(I.RAPIDAS).map(([k, r]) => `<button data-a="rapida" data-v="${k}"><b>${r.n}</b><small>${r.d}</small></button>`).join('')}</div>
  ${bloqueInstalar()}
  ${S.activa ? '' : `<div class="accion"><button class="btn grande" data-a="empezar">${toca && !ya ? 'Empezar entrenamiento' : 'Entrenar de todos modos'}</button></div>`}`;
}

/* ---------- cuerpo atlético en V (solo hombres) ---------- */
function bloqueAtleta() {
  const p = S.perfil; if (p.genero !== 'hombre' || p.alerta) return '';
  if (!I.esAtleta(p)) return S.ajustes.atleta === 'no' ? '' : `<section class="caja"><h2>Nuevo: cuerpo atlético en V</h2><p>Hombros anchos, espalda en V, pecho alto, brazos y abdomen marcado. Cambia los ejercicios de tu plan; tus registros${p.reto ? ', tu reto' : ''} y tus monedas siguen igual.</p><div class="pila"><button class="btn" data-a="usarAtleta">Usar este enfoque</button><button class="btn texto" data-a="sinAtleta">Seguir con ${esc(I.ENFOQUES[p.enfoque || 'equilibrado'].n.toLowerCase())}</button></div></section>`;
  const w = datosCuerpo().w, plan = I.planAtleta(p, lugarHoy(), S.indice);
  return `<section class="caja atleta"><h2>Tu meta: cuerpo atlético en V</h2>${S.ajustes.atleta === 'nuevo' ? '<p>Tu plan ahora apunta a esta meta. Tus registros siguen igual.</p>' : ''}
    <ul>${Object.entries(I.PARTES_ATLETA).map(([k, x]) => { const s = Math.round(x.z.reduce((a, z) => a + w[z].series, 0)), m = plan[k].series; return `<li><b>${x.n}</b><i><u style="width:${Math.min(100, s / m * 100)}%"></u></i><span>${s} de ${m}</span></li>`; }).join('')}</ul>
    <p>Series de esta semana. Si un músculo solo ayuda, la serie cuenta la mitad.</p><button class="btn suave" data-a="verAtleta">Cómo se logra</button></section>`;
}
function verAtleta() {
  const p = S.perfil, plan = I.planAtleta(p, lugarHoy(), S.indice), kg = p.kg, menor = p.edad > 0 && p.edad < 18, meta = p.altura && kg && !menor ? I.metaSugerida(p) : '';
  const forma = { nivel: { del: 1, dor: 0.95, tra: 0.6, pec: 0.85, bic: 0.9, tri: 0.9, ant: 0.6, abd: 1, obl: 0.8, cua: 0.5, isq: 0.5, glu: 0.4, gem: 0.5 }, mus: { del: 1, dor: 1, pec: 1, bic: 2, tri: 2, abd: 2, obl: 2 } };
  hoja(`<h2>Cómo se logra un cuerpo atlético en V</h2><p>Se construye con tres cosas: más músculo arriba, abdomen fuerte y poca grasa.</p>
    ${puedeGirar() ? `<div class="cuadros">${[['Por delante', 80], ['Por detrás', -95]].map(([t, yaw]) => `<figure>${persona({ ...forma, yaw, asp: 0.72 })}<figcaption>${t}</figcaption></figure>`).join('')}</div><ul class="leyenda"><li class="pri">Lo que da la forma</li><li class="ayu">Lo que la completa</li></ul>` : ''}
    <h3>Tus ejercicios para lograrlo</h3><p>Salen de tu plan ${lugarHoy() === 'gym' ? 'del gym' : 'de casa'}. Toca una parte para verlos.</p>
    ${Object.entries(I.PARTES_ATLETA).map(([k, x]) => `<details class="plegable"><summary>${x.n}, ${plan[k].series} series por semana</summary><p>${x.d}</p><ul class="lista">${plan[k].ids.map(id => `<li><button class="fila" data-a="detalle" data-v="${id}"><span class="mini">${figura(POR_ID[id].anim, { sec: POR_ID[id].sec })}</span><span class="txt"><b>${esc(POR_ID[id].n)}</b></span></button></li>`).join('')}</ul></details>`).join('')}
    <h3>Las piernas también</h3><p>Siguen en tu plan. Sin ellas el cuerpo se ve disparejo y pierdes fuerza.</p>
    <h3>Que se marque</h3><p>${menor ? 'A tu edad no hagas dietas para bajar de peso. Come variado, con proteína en cada comida, y deja que el entrenamiento haga su trabajo.'
    : { subir: 'Por tu altura y tu peso, primero te conviene ganar músculo: come un poco más de lo que gastas. Bajar grasa ahora te dejaría delgado, sin forma.', ambas: 'Por tu altura y tu peso, te conviene ganar músculo y bajar cintura a la vez: come casi lo mismo que gastas, con más proteína.', marcar: 'Por tu altura y tu peso, primero te conviene bajar grasa comiendo un poco menos, sin dejar las pesas ni la proteína.' }[meta] || 'Los abdominales aparecen cuando baja la grasa de todo el cuerpo. Pon tu altura y tu peso en Perfil y te digo qué te conviene primero.'}</p>
    ${kg && !menor ? `<p>Tu proteína: de ${Math.round(kg * 1.6)} a ${Math.round(kg * 2.2)} g al día. ` : '<p>'}Hacer muchos abdominales no quita la grasa de la barriga. Eso lo hace la comida.</p>
    <h3>Cuánto demora</h3><p>En 3 meses constantes ya se nota: más fuerza y, si recién empiezas, cerca de 1 o 2 kilos de músculo. Un cuerpo muy marcado suele tomar años, y tu forma de huesos también influye. Compárate contigo, no con una foto.</p>
    <div class="pila">${menor ? '' : `<button class="btn" data-a="verReto">${p.reto ? 'Ver mi reto de 3 meses' : 'Ver el reto de 3 meses'}</button>`}<button class="btn suave" data-a="verSemana">Ver qué toca cada día</button></div>
    <p class="nota">Es una guía para adultos sanos. Si tienes una condición médica, habla antes con tu médico.</p>`);
}

/* ---------- ganar músculo ---------- */
const buscaMasa = () => S.perfil.objetivo === 'musculo' && !S.perfil.alerta;
function textoRitmo() { // compara cómo va el peso corporal con lo que conviene para su meta
  const enR = I.semanaReto(S.perfil) > 0, kg = S.pesos.at(-1)?.kg, v = enR ? I.ritmoReto(S.perfil, S.pesos) : I.ritmoPeso(S.pesos), [a, b] = I.ritmoMeta(S.perfil), u = S.ajustes.unidad, reto = enR ? S.perfil.reto.meta : 'subir';
  const de = p => num(Math.abs(Math.round(aVer(kg) * p) / 100)), va = v === null || !kg ? '' : Math.abs(v) < 0.1 ? 'Tu peso está casi igual' : `${v > 0 ? 'Subes' : 'Bajas'} ${de(v)} ${u} por semana`;
  const baja = reto === 'marcar', [x, y] = baja ? [-b, -a] : [a, b], verbo = baja ? 'bajar' : 'subir';
  const meta = reto === 'ambas' ? 'La meta es que tu peso casi no cambie y que baje la cintura.' : kg ? `La meta es ${verbo} entre ${de(x)} y ${de(y)} ${u} por semana.` : `La meta es ${verbo} entre ${num(x)} y ${num(y)} % de tu peso por semana. Registra tu peso en Progreso y te doy tu número.`;
  if (v === null) return meta + (!kg ? '' : enR && S.perfil.reto.ajustado ? ' Ya ajustaste tu comida: pésate 2 o 3 veces por semana y en dos semanas te digo si funcionó.' : ' Pésate 2 o 3 veces por semana: con dos semanas de registros te digo si vas bien.');
  if (enR) {
    if (v >= a - 0.1 && v <= b + 0.1) return `Vas muy bien. ${va}. Sigue comiendo igual.`;
    const aj = I.ajusteComida(S.perfil, S.pesos), falta = v < a;
    return `${va}. ${meta} ${aj ? (baja && falta ? 'Bajar tan rápido puede quitarte músculo.' : !falta && !baja ? 'Una parte será grasa.' : '') : baja && !falta ? 'Ya comes lo mínimo sano: no quites más comida. Camina más y revisa salsas, aceite y bebidas.' : ''}`.trim();
  }
  return v < -0.1 ? `Estás bajando ${de(v)} ${u} por semana. Para ganar músculo agrega unas 300 calorías al día. Si quieres bajar grasa, está bien. ${meta}`
    : v < a * 0.7 ? `Tu peso casi no sube. Agrega unas 200 calorías al día, por ejemplo un vaso de leche y un plátano. ${meta}`
      : v <= b * 1.2 ? `Vas muy bien: subes ${de(v)} ${u} por semana. Sigue comiendo igual.` : `Subes ${de(v)} ${u} por semana, un poco rápido: parte será grasa. Quita unas 200 calorías al día. ${meta}`;
}
function textoComidas() {
  const kg = S.pesos.at(-1)?.kg; return kg ? `Tu meta es de ${Math.round(kg * 1.6)} a ${Math.round(kg * 2.2)} g de proteína al día. En 4 comidas son unos ${Math.round(kg * 0.4)} a ${Math.round(kg * 0.55)} g en cada una.` : 'Reparte la proteína en 3 a 5 comidas, con 0.4 a 0.55 g por kilo de peso en cada una. Registra tu peso en Progreso y te doy tus números.';
}
function bloqueMasa() {
  if (!buscaMasa() || S.perfil.reto) return '';
  const kg = S.pesos.at(-1)?.kg, dia = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  return `<section class="caja"><h2>Para ganar músculo</h2><p><b>Consejo de hoy.</b> ${CONSEJOS_MASA[dia % CONSEJOS_MASA.length]}</p>
    ${kg ? `<p><b>Proteína de hoy:</b> ${Math.round(kg * 1.6)} a ${Math.round(kg * 2.2)} g.</p>` : ''}<button class="btn suave" data-a="verMasa">Ver mi plan para ganar músculo</button></section>`;
}
function verMasa() {
  const f = I.frecuencia(agendaDe(S.perfil).filter(x => x.toca).map(x => ({ d: x.d, items: sesionDe(S.perfil, x).items })));
  hoja(`<h2>Tu plan para ganar músculo</h2>
    <h3>Entrenar</h3><p>${plural(S.perfil.dias.length, 'día', 'días')} por semana. En los próximos 7 días: ${f.pecho.series} series de pecho, ${f.espalda.series} de espalda y ${f.piernas.series} de piernas y glúteos. ${S.perfil.nivel === 1 ? 'Deja 2 o 3 repeticiones de reserva en cada serie.' : 'Termina cada serie con 1 o 2 repeticiones de reserva.'}</p>
    ${S.perfil.dias.length < 3 ? '<p>Con 3 o 4 días por semana vas a crecer más rápido, porque caben más series para cada músculo.</p>' : ''}
    <h3>Comer</h3><p>${esc(textoComidas())}</p><p>${esc(textoRitmo())}</p>
    <h3>Descansar</h3><p>Duerme de 7 a 9 horas. Cada músculo grande tiene al menos un día libre antes de repetir.</p>
    <h3>Aprende más</h3>${TEMAS.find(t => t.id === 'masa').l.map(articulo).join('')}
    <p class="nota">Son guías para adultos sanos. Si tienes diabetes, problemas de riñón u otra condición, consulta primero con tu médico.</p>
    <div class="pila"><button class="btn suave" data-a="verSemana">Ver qué toca cada día</button></div>`);
}

/* ========== reto de 3 meses ========== */
let retoB = null; // lo que va eligiendo antes de empezar
const recomendados = p => p.dias.length >= 4 ? p.dias : p.nivel === 1 ? [1, 2, 4, 5] : [1, 2, 3, 4, 5];
const doce = sem => `<div class="doce" role="img" aria-label="${sem ? `Semana ${sem} de 12` : '12 semanas completas'}">${Array.from({ length: 12 }, (_, i) => `<i class="${!sem || i + 1 < sem ? 'hecha' : i + 1 === sem ? 'ahora' : ''}"></i>`).join('')}</div>`;
const textoComida = c => `${c.kcal.toLocaleString('es-PE')} calorías y ${c.prot} g de proteína`;
const pasosDe = p => I.METAS[p.reto.meta].pasos.toLocaleString('es-PE');
let habAyer = false; // la proteína y los pasos se saben en la noche: se puede marcar lo de ayer
const diaHab = () => { const f = new Date(); if (habAyer) f.setDate(f.getDate() - 1); return I.claveDia(f); };
function botonesHabitos() {
  if (I.diaReto(S.perfil) < 2) habAyer = false;
  const hoy = S.perfil.reto.dias?.[diaHab()] || [], seg = I.diaReto(S.perfil) < 2 ? '' : `<div class="segmento">${[['', 'Hoy'], ['1', 'Ayer']].map(([v, n]) => `<button data-a="habDia" data-v="${v}" aria-pressed="${habAyer === !!v}">${n}</button>`).join('')}</div>`;
  return `${seg}<div class="habitos" role="group" aria-label="Hábitos de ${habAyer ? 'ayer' : 'hoy'}">${Object.entries(I.HABITOS).map(([k, n]) => `<button data-a="habito" data-v="${k}" aria-pressed="${hoy.includes(k)}"><i>${ico('ok')}</i><span>${k === 'pas' ? `Caminé ${pasosDe(S.perfil)} pasos` : n}</span></button>`).join('')}</div>`;
}
function bloqueReto() {
  const p = S.perfil; if (p.alerta) return '';
  if (!p.reto) return S.ajustes.sinReto ? '' : `<section class="caja reto"><h2>Reto de 3 meses</h2><p>12 semanas con entrenamiento por etapas, tu comida calculada, hábitos diarios y medidas para ver tu cambio.</p><button class="btn" data-a="prepararReto">Ver el reto</button><button class="enlace" data-a="luegoReto">Ahora no</button></section>`;
  if (I.retoTerminado(p)) return `<section class="caja reto"><h2>Terminaste tu reto de 3 meses</h2><p>${I.tocaMedirse(p) ? 'Mídete por última vez y mira cuánto cambiaste.' : 'Mira cuánto cambiaste.'}</p>${doce(0)}<div class="pila">${I.tocaMedirse(p) ? '<button class="btn" data-a="medirme">Tomar mis medidas</button>' : ''}<button class="btn suave" data-a="verReto">Ver mis resultados</button></div></section>`;
  const s = I.semanaReto(p), et = I.ETAPAS[I.etapaDe(p) - 1], c = I.comida(p), q = I.cumplimiento(p, S.historial);
  return `<section class="caja reto"><div class="titulo"><h2>Semana ${s} de 12</h2><span>Etapa ${et.n}</span></div>${doce(s)}
    ${c ? `<p><b>Tu comida de hoy:</b> ${textoComida(c)}.</p>` : ''}${botonesHabitos()}
    ${q.pct !== null && (I.diaReto(p) - 1) % 7 ? `<p>Esta semana vas cumpliendo el <b>${q.pct} %</b>.</p>` : ''}
    <div class="pila">${I.tocaMedirse(p) ? '<button class="btn" data-a="medirme">Hoy toca medirte</button>' : ''}<button class="btn suave" data-a="verReto">Ver mi reto</button></div></section>`;
}
function verPreparar() {
  const p = S.perfil, b = retoB, metas = I.metasPara({ ...p, ...b }), rec = recomendados(p), cambia = rec.length !== p.dias.length || p.minutos < 60;
  if (!metas.includes(b.meta)) b.meta = I.metaSugerida({ ...p, ...b });
  hoja(`<h2>Tu reto de 3 meses</h2><p>Con constancia, 12 semanas alcanzan para un cambio que se nota. Dime cuál quieres.</p>
    <div class="opciones">${metas.map(k => `<button class="opcion" data-a="retoMeta" data-v="${k}" aria-pressed="${b.meta === k}"><b>${I.METAS[k].n}</b><small>${I.METAS[k].d}</small></button>`).join('')}</div>
    <h3>Tus datos</h3><p>Sirven para calcular tu comida. Se quedan en tu celular.</p>
    <div class="par"><label class="campo">Altura (cm)<input id="altura" inputmode="decimal" autocomplete="off" maxlength="5" value="${esc(b.txt?.[0] ?? (b.altura ? num(b.altura) : ''))}" placeholder="170"></label><label class="campo">Peso (${S.ajustes.unidad})<input id="kgCuerpo" inputmode="decimal" autocomplete="off" maxlength="6" value="${esc(b.txt?.[1] ?? (b.kg ? num(aVer(b.kg)) : ''))}" placeholder="${esLb() ? 155 : 70}"></label></div>
    <label class="campo edad">Edad<input id="edad" inputmode="numeric" autocomplete="off" maxlength="2" value="${esc(b.txt?.[2] ?? (b.edad || ''))}" placeholder="30"></label>
    ${cambia ? `<h3>Tus días</h3><div class="opciones una"><button class="opcion" data-a="retoPlan" data-v="1" aria-pressed="${b.plan}"><b>${enLista(ORDEN.filter(d => rec.includes(d)).map(d => DIAS[d]))}, 60 minutos</b><small>Recomendado para un cambio grande</small></button><button class="opcion" data-a="retoPlan" data-v="" aria-pressed="${!b.plan}"><b>Dejar mis días</b><small>${plural(p.dias.length, 'día', 'días')} de ${p.minutos} minutos</small></button></div>` : ''}
    <h3>Las 3 etapas</h3><ul class="etapas">${I.ETAPAS.map(e => `<li><b>Semanas ${e.de} a ${e.a}, ${e.n}</b>${e.d}</li>`).join('')}</ul>
    ${p.objetivo !== 'musculo' ? `<p class="nota">Durante el reto tu objetivo de entrenamiento pasa a ser "Ganar músculo". Las pesas son iguales para las tres metas: lo que cambia es la comida y cuánto caminas.</p>` : ''}
    <p class="nota">Es una guía para adultos sanos. Si tienes diabetes, problemas de riñón, un trastorno de alimentación u otra condición, habla antes con tu médico.</p>
    <div class="pila pegada"><button class="btn grande" data-a="empezarReto">Empezar hoy</button></div>`);
}
const guardaTxt = () => { retoB.txt = ['#altura', '#kgCuerpo', '#edad'].map(q => $(q).value); const n = retoB.txt.map(x => parseFloat(x.replace(',', '.'))); retoB.altura = n[0] < 3 ? n[0] * 100 : n[0]; retoB.kg = aKg(n[1]); retoB.edad = n[2]; };
const CAMPOS = { cintura: 'Cintura', pecho: 'Pecho', brazo: 'Brazo', muslo: 'Muslo' };
const signo = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(Math.abs(n))}`;
function tablaMedidas(r) {
  const l = r.medidas || []; if (!l.length) return '<p>Todavía no tienes medidas. Sin la primera no podremos ver tu cambio.</p>';
  const filas = Object.entries({ kg: 'Peso', ...CAMPOS }).map(([k, n]) => { const c = l.filter(m => m[k]), v = m => k === 'kg' ? aVer(m.kg) : m[k], u = k === 'kg' ? S.ajustes.unidad : 'cm'; return c.length ? `<tr><th>${n}</th><td>${num(v(c[0]))}</td><td>${c.length > 1 ? num(v(c.at(-1))) : ''}</td><td>${c.length > 1 ? `<b>${signo(v(c.at(-1)) - v(c[0]))} ${u}</b>` : u}</td></tr>` : ''; }).join('');
  return `<table class="tabla medidas"><thead><tr><th></th><td>${fecha(l[0].t)}</td><td>${l.length > 1 ? fecha(l.at(-1).t) : ''}</td><td>${l.length > 1 ? 'Cambio' : ''}</td></tr></thead><tbody>${filas}</tbody></table>`;
}
function tablaFuerza(r) {
  const l = I.fuerzaReto(S.historial, r.desde || r.inicio).slice(0, 6);
  return l.length ? `<h3>Tu fuerza</h3><p>Peso máximo estimado, del primer día a hoy.</p><table class="tabla"><tbody>${l.map(x => `<tr><th>${esc(POR_ID[x.id].n)}</th><td>${Math.round(aVer(x.a))} a ${Math.round(aVer(x.b))} ${S.ajustes.unidad}${x.pct ? `<br><b>${signo(x.pct)} %</b>` : ''}</td></tr>`).join('')}</tbody></table>` : '';
}
function verReto() {
  const p = S.perfil, r = p.reto; if (!r) return prepararReto();
  const fin = I.retoTerminado(p), s = I.semanaReto(p), c = I.comida(p), m = I.METAS[r.meta];
  if (fin) {
    const dias = new Set(S.historial.filter(h => h.fecha >= (r.desde || r.inicio) && !h.rapida).map(h => I.claveDia(h.fecha))).size;
    return hoja(`<h2>Tus 3 meses</h2><p>${plural(dias, 'día entrenado', 'días entrenados')} desde el ${fecha(r.desde || r.inicio, MES)}.</p>${doce(0)}<h3>Tus medidas</h3>${tablaMedidas(r)}${tablaFuerza(r)}
      <p class="nota">Lo que ganaste se mantiene con mucho menos: 2 días por semana, con los mismos pesos, suelen bastar para conservarlo.</p>
      <div class="pila">${I.tocaMedirse(p) ? '<button class="btn" data-a="medirme">Tomar mis medidas finales</button>' : ''}<button class="btn ${I.tocaMedirse(p) ? 'suave' : ''}" data-a="prepararReto">Empezar otro reto</button><button class="btn texto" data-a="cerrarReto">Terminar y seguir con mi plan normal</button></div>`);
  }
  const et = I.ETAPAS[I.etapaDe(p) - 1], q = I.cumplimiento(p, S.historial), aj = I.ajusteComida(p, S.pesos), suave = I.esDescarga(p), marca = d => r.dias?.[I.claveDia(d)] || [];
  hoja(`<h2>Semana ${s} de 12</h2><p>${m.n}. Terminas el ${fecha(new Date(r.inicio).setDate(new Date(r.inicio).getDate() + 84), MES)}.</p>${doce(s)}
    <h3>Etapa ${et.n}</h3><p>${suave ? 'Esta semana es suave a propósito: menos series y menos peso. Tus articulaciones descansan y llegas fuerte a la última etapa.' : et.d}</p>
    <h3>Tus metas de la semana</h3><table class="tabla"><tbody><tr><th>Entrenamientos</th><td>${q.hechos} de ${q.plan}</td></tr>${m.cardio ? `<tr><th>Cardio corto</th><td>${q.cardio} de ${m.cardio}</td></tr>` : ''}${Object.keys(I.HABITOS).map(k => `<tr><th>${{ prot: 'Proteína', sue: 'Dormir 7 horas', pas: `${pasosDe(p)} pasos` }[k]}</th><td><span class="puntos7">${q.dias.map(d => `<i class="${marca(d).includes(k) ? 'si' : ''}"></i>`).join('')}</span><span class="solo-voz">${q.dias.filter(d => marca(d).includes(k)).length} de 7 días</span></td></tr>`).join('')}</tbody></table>
    ${m.cardio > q.cardio ? '<div class="pila"><button class="btn suave" data-a="rapida" data-v="hiit">Hacer cardio corto</button></div>' : ''}
    <h3>Tu comida de cada día</h3>${c ? `<table class="tabla"><tbody><tr><th>Calorías</th><td><b>${c.kcal.toLocaleString('es-PE')}</b></td></tr><tr><th>Proteína</th><td>${c.prot} g</td></tr><tr><th>Carbohidratos</th><td>${c.carbo} g</td></tr><tr><th>Grasas</th><td>${c.grasa} g</td></tr></tbody></table>
      <p>En 4 comidas son unos ${Math.round(c.prot / 4)} g de proteína en cada una. Una palma de pollo, carne o pescado tiene cerca de 25 g.</p>` : `<p>${p.edad < 18 ? 'Estás en crecimiento: no cuentes calorías. Come 3 comidas completas y dos meriendas, con proteína en cada una.' : 'Completa tu altura, peso y edad para calcularla.'}</p>`}
    <p>${esc(p.edad < 18 ? '' : textoRitmo())}</p>
    ${aj ? `<div class="nota"><b>Conviene un ajuste.</b> Según tu balanza, ${aj > 0 ? 'suma' : 'quita'} 150 calorías al día.<div class="pila"><button class="btn" data-a="ajustarComida" data-v="${aj}">Ajustar mi comida</button></div></div>` : ''}
    <h3>Tus medidas</h3>${tablaMedidas(r)}<div class="pila"><button class="btn ${I.tocaMedirse(p) ? '' : 'suave'}" data-a="medirme">${I.tocaMedirse(p) ? 'Hoy toca medirte' : 'Anotar medidas'}</button></div>
    ${tablaFuerza(r)}
    <h3>Aprende más</h3>${TEMAS.find(t => t.id === 'reto').l.map(articulo).join('')}
    <div class="pila"><button class="btn suave" data-a="repetirSemana">Repetir esta semana</button><button class="btn texto peligro-txt" data-a="dejarReto">Dejar el reto</button></div>`);
}
function prepararReto() { const p = S.perfil; retoB = { meta: '', plan: true, altura: p.altura, kg: p.kg, edad: p.edad }; retoB.meta = I.metaSugerida(p); verPreparar(); }
function verMedirme() {
  const u = S.perfil.reto.medidas?.at(-1) || {};
  hoja(`<h2>Tus medidas</h2><p>En la mañana, antes de desayunar. El peso y la cintura son los más importantes; el resto, si quieres.</p>
    <form data-f="medidas"><div class="par"><label class="campo">Peso (${S.ajustes.unidad})<input id="m-kg" inputmode="decimal" autocomplete="off" maxlength="6" value="${S.pesos.length && mismoDia(S.pesos.at(-1).t, Date.now()) ? num(aVer(S.pesos.at(-1).kg)) : ''}" placeholder="${S.perfil.kg ? num(aVer(S.perfil.kg)) : ''}"></label>${Object.entries(CAMPOS).map(([k, n]) => `<label class="campo">${n} (cm)<input id="m-${k}" inputmode="decimal" autocomplete="off" maxlength="5" placeholder="${u[k] ? num(u[k]) : ''}"></label>`).join('')}</div>
    ${articulo(ARTICULOS.find(a => a.id === 'reto-medir'))}
    <p class="nota">Tómate también 3 fotos con tu cámara: de frente, de lado y de espaldas. Se quedan solo en tu galería.</p><div class="pila pegada"><button class="btn grande">Guardar medidas</button></div></form>`);
}

/* ========== ejercicios ========== */
let filtro = { q: '', g: '', e: '' };
function coincide(e) {
  if (filtro.g && e.g !== filtro.g) return false;
  if (filtro.e === 'sin' && e.eq.length) return false;
  if (filtro.e === 'casa' && !e.eq.every(x => S.perfil.equipo.includes(x))) return false;
  if (filtro.e === 'gym' && !e.eq.length) return false;
  if (filtro.e === 'migym' && !I.MI_GYM.has(e.id)) return false;
  const t = limpio([e.n, e.alias, GRUPOS[e.g].n, ...e.sec, ...e.eq.map(x => EQUIPO[x])].join(' '));
  return limpio(filtro.q).split(/\s+/).every(w => t.includes(w));
}
const listaEj = () => {
  const q = limpio(filtro.q).trim(), exacto = e => q && limpio(`${e.n} ${e.alias || ''}`).includes(q) ? 0 : 1; // el nombre de la máquina va primero
  const l = EJERCICIOS.filter(coincide).sort((a, b) => exacto(a) - exacto(b));
  return l.length ? `<p class="cuenta">${plural(l.length, 'ejercicio', 'ejercicios')}</p><ul class="lista">${l.map(e => `<li><button class="fila" data-a="detalle" data-v="${e.id}"><span class="mini">${figura(e.anim, { sec: e.sec })}</span><span class="txt"><b>${esc(e.n)}</b><small>${e.eq.length ? e.eq.map(x => EQUIPO[x]).join(', ') : 'Sin equipo'}${I.MI_GYM.has(e.id) ? ', en tu gym' : ''}</small></span></button></li>`).join('')}</ul>`
    : '<p class="vacio-txt">Ningún ejercicio coincide. Quita un filtro o busca por músculo, por ejemplo "espalda".</p>';
};
function verEjercicios() {
  const chip = (c, k, n) => `<button data-a="filtro" data-c="${c}" data-v="${k}" aria-pressed="${filtro[c] === k}">${n}</button>`;
  return `<header class="cab"><h1>Ejercicios</h1></header>
  <input class="buscar" id="buscar" type="search" placeholder="Buscar por nombre, músculo o equipo" aria-label="Buscar ejercicio" value="${esc(filtro.q)}">
  <div class="chips">${chip('e', 'sin', 'Sin equipo')}${chip('e', 'casa', 'Con lo que tengo')}${chip('e', 'gym', 'Con equipo')}${chip('e', 'migym', 'En mi gym')}</div>
  <div class="chips">${Object.entries(GRUPOS).map(([k, g]) => chip('g', k, g.n)).join('')}</div>
  <div id="resultados">${listaEj()}</div>`;
}
// Nombre sencillo de cada músculo, con el técnico entre paréntesis
const SIMPLE = { Cuádriceps: 'muslo por delante (cuádriceps)', Isquiotibiales: 'muslo por detrás (isquiotibiales)', Dorsales: 'lados de la espalda (dorsales)', Tríceps: 'brazo por detrás (tríceps)', Bíceps: 'brazo por delante (bíceps)', Oblicuos: 'costados del abdomen (oblicuos)', Aductores: 'cara interna del muslo (aductores)', 'Glúteo medio': 'costado de la cadera (glúteo medio)', Trapecio: 'parte alta de la espalda (trapecio)', Agarre: 'manos y antebrazos' };
const musculo = m => SIMPLE[m] || m.toLowerCase();
const botonesGirar = () => `<div class="girar"><p>Pasa el dedo sobre la persona para girarla</p><div role="group" aria-label="Desde dónde mirar">${[['diagonal', 'Diagonal'], ['lado', 'De lado'], ['frente', 'De frente'], ['detras', 'Por detrás']].map(([v, t], i) => `<button data-a="verDe" data-v="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div></div>`;
function htmlFigura(e) {
  const l = posturas(e.anim), nota = notaFigura(e.anim), [uno, ...otros] = e.sec.filter(m => m !== 'Cardio' && m !== 'Equilibrio'), verbo = e.slot === 'estirar' ? 'Se estira' : e.slot === 'calentar' ? 'Se prepara' : 'Trabaja más';
  return `<div class="escena">${figura(e.anim, { sec: e.sec, clase: 'viva', gira: true })}</div>${nota ? `<p class="vista">${esc(nota)}</p>` : ''}
    ${puedeGirar() ? botonesGirar() : ''}
    <button class="lento" data-a="lento" aria-pressed="false">Ver en cámara lenta</button>
    ${uno ? `<ul class="leyenda"><li class="pri">${verbo}: <b>${esc(musculo(uno))}</b></li>${otros.length ? `<li class="ayu">${otros.length > 1 ? 'Ayudan' : 'Ayuda'}: <b>${esc(otros.map(musculo).join(', '))}</b></li>` : ''}</ul>` : ''}
    ${l.length ? `<div class="cuadros n${l.length}">${l.map((c, i) => `<figure>${figura(e.anim, { sec: e.sec, cual: c, guia: !i && l.length === 2 })}<figcaption>${l.length > 2 ? i + 1 : i ? 'Final' : 'Inicio'}</figcaption></figure>`).join('')}</div>` : ''}`;
}
function htmlPasos(e) {
  const x = explicar(e), salto = (id, t) => id ? `<button class="fila" data-a="detalle" data-v="${id}"><span class="mini">${figura(POR_ID[id].anim, { sec: POR_ID[id].sec })}</span><span class="txt"><small>${t}</small><b>${esc(POR_ID[id].n)}</b></span></button>` : '';
  return `<p class="para">${esc(x.para)}</p>
    <h3>Colócate así</h3><p>${esc(x.ini)}</p>
    <h3>Haz el movimiento</h3><ol class="pasos">${x.mov.map(q => `<li>${esc(q)}</li>`).join('')}</ol>
    <dl class="claves"><div><dt>Respira</dt><dd>${esc(x.resp)}</dd></div><div><dt>Ritmo</dt><dd>${esc(x.ritmo)}</dd></div><div><dt>${e.slot === 'estirar' ? 'Debes sentir tensión' : 'Debes sentirlo'}</dt><dd>${esc(x.siente)}</dd></div></dl>
    ${e.err.length ? `<h3>Errores comunes y cómo corregirlos</h3><ul class="errores">${e.err.map((q, i) => `<li><b>${esc(q)}</b><span>${esc(x.fix[i])}</span></li>`).join('')}</ul>` : ''}
    <p class="consejo"><b>Consejo:</b> ${esc(e.tip)}</p>
    ${x.facil || x.dificil ? `<div class="saltos">${salto(x.facil, '¿Te cuesta? Prueba')}${salto(x.dificil, '¿Ya es fácil? Sigue con')}</div>` : ''}`;
}
function historialEj(id) {
  const u = I.ultimas(S.historial, id, 5);
  if (!u.length) return '';
  return `<h3>Tus últimas veces</h3><table class="tabla"><tbody>${u.map(x => `<tr><th>${fecha(x.fecha)}</th><td>${x.logs.map(textoLog).join(', ')}</td></tr>`).join('')}</tbody></table>`;
}
const textoLog = l => l.s ? dur(l.s) : l.w ? `${peso(l.w)} × ${l.r}` : `${l.r} rep.`;
function cargaDetalle(e, plan) {
  if (tipoCarga(e) === 'corporal' || e.seg || e.g === 'movilidad' || enEntreno || diaVer?.hecho) return '';
  const d = plan?.rep ? plan : I.dosis(e, I.conEtapa(S.perfil)), s = I.sugerir({ ...d, id: e.id, tipo: 'fuerza' }, S.historial, S.perfil);
  if (s.nuevo && !S.perfil.kg) return '';
  if (s.nuevo && I.barraPesada(e, S.perfil, d.rep)) return `<p class="carga"><b>Todavía no te conviene.</b> La barra sola pesa ${peso(S.perfil.pesoBarra ?? 20)}, más de lo que calculé para ti. Empieza con mancuernas o máquina.</p>`;
  return `<p class="carga"><b>${s.nuevo ? 'Peso para empezar' : 'Tu próximo peso'}: ${textoCarga(e, pesoSel(e, s.w))}</b>${pesas(e) === 2 && !asistida(e) ? ', uno en cada mano' : ''}. ${esc(s.msg)}</p>`;
}
function verDetalle(id, i) {
  ponerLento(false);
  const e = POR_ID[id], it = i !== undefined && vista === 'hoy' && !enEntreno ? sesionHoy().items[i] : null, plan = it || diaVer?.items.find(x => x.id === id), vetado = S.perfil.vetados.includes(id);
  const puede = e.g !== 'movilidad';
  let botones = '';
  if (enEntreno) botones = '<button class="btn" data-a="cerrar">Volver al entrenamiento</button>';
  else if (it) botones = it.tipo === 'fuerza' ? `<button class="btn" data-a="cambiarHoy" data-i="${i}">Cambiar por otro</button><button class="btn suave" data-a="quitarHoy" data-i="${i}">Quitar de hoy</button>` : `<button class="btn suave" data-a="quitarHoy" data-i="${i}">Quitar de hoy</button>`;
  else if (puede && !diaVer) botones = `<button class="btn" data-a="agregarHoy" data-v="${id}">Agregar a la sesión de hoy</button>`;
  hoja(`<h2 class="con-x">${esc(e.n)}</h2>
    <p class="meta">${GRUPOS[e.g].n}. ${e.eq.length ? e.eq.map(x => EQUIPO[x]).join(' y ') : 'Sin equipo'}.${I.MI_GYM.has(id) ? ' Está en tu gym.' : ''}</p>
    ${plan ? `<p class="dosis">${meta(plan)}${plan.desc ? `, descanso de ${plan.desc} s` : ''}</p>` : ''}${cargaDetalle(e, plan)}
    ${htmlFigura(e)}${htmlPasos(e)}${historialEj(id)}<div class="pila">${botones}${puede && !enEntreno ? `<button class="btn texto" data-a="vetar" data-v="${id}">${vetado ? 'Volver a proponer este ejercicio' : 'No proponer más este ejercicio'}</button>` : ''}</div>${diaVer ? `<div class="pila pegada"><button class="btn" data-a="${diaVer.sesion ? 'verSesion' : 'dia'}" data-v="${diaVer.sesion || diaVer.t}" data-l="${diaVer.lugar}">${diaVer.hecho ? 'Volver a lo que hice' : `Volver a ${esc(nombreDia(diaVer.t).replace(/^(?!hoy)/, 'la rutina del '))}`}</button></div>` : ''}`);
}
function hojaCambio(id, usados, accion, i, conSiempre) {
  const l = I.alternativas(id, S.perfil, enEntreno ? S.activa.lugar : lugarHoy(), usados);
  hoja(`<h2>Cambiar ${esc(POR_ID[id].n.toLowerCase())}</h2><p>Trabajan lo mismo o algo muy parecido.</p>
    ${conSiempre ? '<label class="interruptor"><input type="checkbox" id="siempre"><span>Usar siempre este reemplazo</span></label>' : ''}
    ${l.length ? `<ul class="lista">${l.map(e => `<li><button class="fila" data-a="${accion}" data-v="${e.id}" data-i="${i}"><span class="mini">${figura(e.anim, { sec: e.sec })}</span><span class="txt"><b>${esc(e.n)}</b><small>${e.eq.length ? e.eq.map(x => EQUIPO[x]).join(', ') : 'Sin equipo'}${I.MI_GYM.has(e.id) ? ', en tu gym' : ''}</small></span></button></li>`).join('')}</ul>` : '<p class="vacio-txt">No hay otro ejercicio parecido con tu equipo y tus cuidados actuales. Puedes saltarlo.</p>'}`);
}
const itemDe = (e, base = {}) => ({ id: e.id, tipo: 'fuerza', slot: base.slot || e.slot, ...(base.de ? { de: base.de } : {}), ...I.dosis(e, I.conEtapa(S.perfil), base.descarga), ...(base.sets && !e.unaSerie ? { sets: base.sets } : {}) });

/* ========== entrenamiento ========== */
let enEntreno = false, bucle = 0, ultimoSeg = null, mitad = false, vela = null, guardado = null;
const A = () => S.activa, actual = () => A().items[A().i], seriesHechas = () => A().items.reduce((s, x) => s + (x.tipo === 'fuerza' ? x.logs.length : 0), 0);

/* sonido, voz, vibración y pantalla encendida */
let ac;
function activarAudio() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch { /* sin audio */ } }
function pip(f = 880, d = 0.12) {
  if (!S.ajustes.sonido || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
}
const vibra = p => navigator.vibrate?.(p);
function di(t) {
  if (!A()?.voz || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(x => x.lang.startsWith('es'));
  u.lang = 'es-PE'; u.voice = v.find(x => x.localService && /PE|MX|US|419/.test(x.lang)) || v.find(x => x.localService) || v[0] || null; u.rate = 1.02;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
async function pantallaEncendida(si) {
  try { if (si && !vela && 'wakeLock' in navigator) { vela = await navigator.wakeLock.request('screen'); vela.addEventListener('release', () => vela = null); } else if (!si && vela) { await vela.release(); vela = null; } } catch { /* no disponible */ }
}

function empezar(ses) {
  activarAudio();
  S.activa = {
    nombre: ses.nombre, clave: ses.clave, lugar: ses.lugar, rapida: !!ses.rapida, descarga: !!ses.descarga, inicio: Date.now(),
    voz: S.ajustes.voz === 'siempre' || (S.ajustes.voz === 'casa' && ses.lugar === 'casa'),
    items: ses.items.map(it => ({ ...it, logs: [] })), i: 0, fase: 'serie',
  };
  abrirEntreno(); irA(0);
}
function abrirEntreno() { if (hojaAbierta) cerrarHoja(); enEntreno = true; history.pushState({ entreno: 1 }, ''); pantallaEncendida(true); clearInterval(bucle); bucle = setInterval(latido, 200); }
function salirEntreno(porAtras = false) { enEntreno = false; clearInterval(bucle); pantallaEncendida(false); window.speechSynthesis?.cancel(); if (!porAtras) { ignorarPop++; history.back(); } guardar(); pintar(true); }

const saltoPeso = e => { const t = tipoCarga(e); return esLb() ? { barra: 5, mancuernas: 2.5, maquina: 5, mochila: 1 }[t] || 2.5 : { barra: 2.5, mancuernas: 1, maquina: 2.5, mochila: 0.5 }[t] || 2.5; };
function preparar() {
  const a = A(), it = actual(), s = I.sugerir(it, S.historial, S.perfil, a.descarga);
  if (it.seg && it.tipo === 'fuerza') it.seg = s.seg;
  const e = POR_ID[it.id];
  a.w = pesoSel(e, s.w || 0); a.r = s.r; it.msg = s.msg;
}
function irA(i) {
  const a = A(); a.cambia = false;
  if (i >= a.items.length) return finalizar();
  a.i = i; preparar();
  const it = actual(), e = POR_ID[it.id];
  if (it.tipo !== 'fuerza') return reloj(5, `${it.tipo === 'calentar' ? 'Calentamos' : 'Estiramos'}: ${e.n}`);
  a.fase = 'serie'; guardar(); pintar(true); di(`${e.n}. ${it.seg ? '' : `${it.sets} series de ${it.rep[0]} a ${it.rep[1]} repeticiones.`}`);
}
const lados = it => POR_ID[it.id]?.uni ? 2 : 1;
const cambiaLado = it => POR_ID[it.id].uni || POR_ID[it.id].pasos.some(p => p.includes('a la mitad'));
function reloj(prep = 3, voz) {
  const a = A(), it = actual(); a.fase = 'reloj'; a.total = it.seg * (it.tipo === 'fuerza' ? lados(it) : 1); a.prep = Date.now() + prep * 1000; a.fin = a.prep + a.total * 1000; a.pausa = 0;
  ultimoSeg = null; mitad = false; guardar(); pintar(true); if (voz) di(voz);
}
function finReloj(hecho) {
  const a = A(), it = actual(); a.pausa = 0; vibra([120, 60, 120]); pip(1175, 0.35);
  if (it.tipo !== 'fuerza') return irA(a.i + 1);
  const s = Math.round(hecho / lados(it)); if (s >= 3) it.logs.push({ s }); else { a.fase = 'serie'; return pintar(); }
  trasSerie();
}
function serieLista() {
  const a = A(), it = actual(); leerCampos(); activarAudio();
  if (!(a.r > 0)) return aviso('Anota cuántas repeticiones hiciste. Si no la hiciste, toca Saltar.');
  it.logs.push({ w: a.w || 0, r: a.r }); vibra(40);
  trasSerie();
}
function trasSerie() {
  const a = A(), it = actual(), e = POR_ID[it.id], l = it.logs.at(-1), faltan = it.sets - it.logs.length;
  const tips = buscaMasa() ? [...CONSEJOS_SERIE, ...CONSEJOS] : CONSEJOS; let msg = tips[(a.i * 2 + it.logs.length) % tips.length];
  const cambio = faltan > 0 && it.rep && tipoCarga(e) !== 'corporal' ? I.ajustar(e, l, it.rep, aKg(saltoPeso(e)), !I.ultimas(S.historial, it.id, 1).length) : null;
  if (cambio) { a.w = cambio.w; msg = asistida(e) ? (cambio.mucho ? 'Te sobra fuerza. Quité un poco de ayuda para la siguiente.' : `Quedaste debajo de ${it.rep[0]}. Puse un poco más de ayuda para la siguiente.`) : cambio.mucho ? `Está liviano para ti. La siguiente va con ${textoCarga(e, a.w)}.` : `Quedaste debajo de ${it.rep[0]}. La siguiente va con ${textoCarga(e, a.w)}.`; }
  if (faltan <= 0 && a.i >= a.items.length - 1) { a.cambia = true; a.fase = 'descanso'; a.fin = 0; guardar(); return pintar(true); }
  a.cambia = faltan <= 0; a.fase = 'descanso'; a.msg = msg;
  const sig = a.items[a.i + 1], s = a.cambia ? (sig.tipo === 'fuerza' ? Math.max(30, it.desc) : 20) : it.desc;
  a.total = s; a.fin = Date.now() + s * 1000; ultimoSeg = null; guardar(); pintar(true);
  di(a.cambia ? `Bien. Descansa ${s} segundos. Sigue ${POR_ID[sig.id].n}.` : `Descansa ${s} segundos. ${faltan === 1 ? 'Falta una serie.' : `Faltan ${faltan}.`}`);
}
function finDescanso(auto) {
  const a = A(); if (auto) { vibra([200, 80, 200]); pip(1320, 0.4); }
  if (a.cambia) return irA(a.i + 1);
  const it = actual();
  if (it.seg && it.slot === 'cardio') return reloj(3);
  a.fase = 'serie'; guardar(); pintar(true); if (auto) di(`Vamos. Serie ${it.logs.length + 1}.`);
}
function latido() {
  const a = A(); if (!a || !enEntreno || a.pausa) return;
  const t = Date.now();
  if (a.fase === 'reloj') {
    const prep = t < a.prep, q = Math.max(0, ((prep ? a.prep : a.fin) - t) / 1000), s = Math.ceil(q), el = $('#cuenta');
    if (!el) return;
    el.textContent = mmss(q); $('.entreno').classList.toggle('prep', prep); $('#estado').textContent = prep ? 'Prepárate' : mitad ? 'Segundo lado' : 'Mantén el ritmo';
    if (!prep) $('#relleno').style.transform = `scaleX(${1 - q / a.total})`;
    if (s !== ultimoSeg) { if (s <= 3 && s > 0) pip(prep ? 660 : 880); ultimoSeg = s; }
    if (!prep && !mitad && cambiaLado(actual()) && q <= a.total / 2) { mitad = true; pip(990, 0.25); vibra(150); di('Cambia de lado'); }
    if (!prep && q <= 0) finReloj(a.total);
  } else if (a.fase === 'descanso' && a.fin) {
    const q = Math.max(0, (a.fin - t) / 1000), s = Math.ceil(q), el = $('#cuenta'); if (!el) return;
    el.textContent = mmss(q); $('#relleno').style.transform = `scaleX(${Math.min(1, q / a.total)})`;
    if (s !== ultimoSeg) { if (s <= 3 && s > 0) pip(); ultimoSeg = s; }
    if (q <= 0 && !hojaAbierta) finDescanso(true);
  }
}
function leerCampos() {
  const a = A(), w = $('#peso'), r = $('#reps'), n = x => parseFloat(String(x.value).replace(',', '.'));
  if (w) { const v = n(w); if (v >= 0 && v < 2000 && Math.abs(v - aVer(a.w)) > 0.001) a.w = aKg(v); }
  if (r) { const v = Math.round(n(r)); a.r = v >= 0 && v < 1000 ? v : 0; }
}
function textoDiscos(e) {
  if (tipoCarga(e) !== 'barra') return '';
  const b = aVer(S.perfil.pesoBarra ?? 20), d = I.discosPorLado(aVer(A().w), b, S.ajustes.unidad);
  if (!d) return `La barra sola pesa ${num(b)} ${S.ajustes.unidad}.`;
  return d.discos.length ? `Pon en cada lado: ${d.discos.join(' + ')}${d.falta > 0.1 ? ` (faltan ${num(d.falta)})` : ''}` : 'Solo la barra, sin discos.';
}
const cabEntreno = () => { const a = A(), f = a.items.filter(x => x.tipo === 'fuerza'), it = actual();
  return `<div class="cab-e"><button class="redondo" data-a="minimizar" aria-label="Minimizar entrenamiento">${ico('abajo')}</button>
  <span>${it.tipo === 'calentar' ? 'Calentamiento' : it.tipo === 'estirar' ? 'Estiramiento' : `Ejercicio ${f.indexOf(it) + 1} de ${f.length}`}</span>
  <button class="redondo" data-a="voz" aria-pressed="${a.voz}" aria-label="Voz del instructor">${ico(a.voz ? 'voz' : 'mudo')}</button><button class="redondo" data-a="listaSesion" aria-label="Ver toda la sesión">${ico('lista')}</button></div>${barra(a.items, { progreso: true, baja: true })}`; };
const textoReserva = (it, e) => { const x = it.seg || A().rapida ? '' : I.reserva(S.perfil, e, it.logs.length + 1 >= it.sets); return x ? `. ${mayus(x)}` : ''; };
function verEntreno() {
  const a = A(), app = $('#app'); $('#nav').innerHTML = '';
  if (a.fase === 'fin') { app.innerHTML = verFin(); animar(app); return; }
  const it = actual(), e = POR_ID[it.id], carga = tipoCarga(e);
  let cuerpo;
  if (a.fase === 'descanso') {
    const sig = a.cambia ? a.items[a.i + 1] : it, es = sig && POR_ID[sig.id];
    cuerpo = `${a.cambia ? `<div class="esfuerzo"><h2>¿Cómo sentiste ${esc(e.n.toLowerCase())}?</h2><div class="tres">${[['facil', 'Fácil'], ['bien', 'Justo'], ['duro', 'Al límite']].map(([k, n]) => `<button data-a="esfuerzo" data-v="${k}" aria-pressed="${it.esfuerzo === k}">${n}</button>`).join('')}</div><button class="enlace" data-a="dolio">Me dolió</button></div>` : ''}
      ${a.fin ? `<div class="centro"><p id="estado">Descansa</p><div id="cuenta" class="enorme" role="timer">${mmss((a.fin - Date.now()) / 1000)}</div><div class="pista"><i id="relleno"></i></div>
      <div class="dos"><button data-a="menos">−15 s</button><button data-a="mas">+15 s</button></div>${a.cambia ? '' : `<p class="msg">${esc(a.msg)}</p>`}</div>
      <div class="sigue"><span class="mini">${figura(es.anim, { sec: es.sec })}</span><span class="txt"><small>${a.cambia ? 'Sigue' : `Sigue la serie ${it.logs.length + 1} de ${it.sets}`}</small><b>${esc(es.n)}</b></span></div>
      <div class="pie"><button class="btn grande" data-a="seguir">Seguir ahora</button></div>` : '<div class="centro"></div><div class="pie"><button class="btn grande" data-a="finalizar">Terminar entrenamiento</button></div>'}
      <button class="enlace" data-a="corregir">Corregir la serie anterior</button>`;
  } else if (a.fase === 'reloj') {
    const s = a.pausa || a.fin - Date.now(), prep = !a.pausa && Date.now() < a.prep;
    cuerpo = `<div class="escena">${figura(e.anim, { sec: e.sec, clase: 'viva' })}</div><h1>${esc(e.n)}</h1><p class="msg">${esc(e.pasos.join(' '))}</p>
      <div class="centro"><p id="estado">${a.pausa ? 'En pausa' : prep ? 'Prepárate' : 'Mantén el ritmo'}</p><div id="cuenta" class="enorme" role="timer">${mmss(prep ? (a.prep - Date.now()) / 1000 : s / 1000)}</div><div class="pista"><i id="relleno" style="transform:scaleX(${prep ? 0 : Math.max(0, 1 - s / 1000 / a.total)})"></i></div></div>
      <div class="pie doble"><button class="btn suave" data-a="pausa">${a.pausa ? 'Continuar' : 'Pausa'}</button><button class="btn" data-a="terminarReloj">${it.tipo === 'fuerza' ? 'Terminar antes' : 'Siguiente'}</button></div>
      ${it.tipo !== 'fuerza' ? `<button class="enlace" data-a="saltarBloque">${it.tipo === 'calentar' ? 'Saltar calentamiento' : 'Terminar sin estirar'}</button>` : ''}`;
  } else {
    const ctl = (id, n, v, u, modo) => `<div class="contador"><label for="${id}">${n}</label><div><button data-a="paso" data-v="-1" data-c="${id}" aria-label="Menos ${n.toLowerCase()}">−</button><input id="${id}" inputmode="${modo}" value="${v}" autocomplete="off"><button data-a="paso" data-v="1" data-c="${id}" aria-label="Más ${n.toLowerCase()}">+</button></div><small>${u}</small></div>`;
    cuerpo = `<button class="escena" data-a="detalle" data-v="${e.id}" aria-label="Ver cómo se hace">${figura(e.anim, { sec: e.sec, clase: 'viva' })}<span>Cómo se hace</span></button>
      <h1>${esc(e.n)}</h1><p class="objetivo">${it.sets > 1 ? `Serie ${it.logs.length + 1} de ${it.sets}` : 'Una serie'}, ${it.seg ? dur(it.seg) : `${it.rep[0]} a ${it.rep[1]} repeticiones`}${e.uni ? ' por lado' : ''}${textoReserva(it, e)}</p>
      <p class="msg">${esc(it.msg)}</p>
      ${it.seg ? '<div class="centro"></div>' : `<div class="contadores">${carga !== 'corporal' ? ctl('peso', asistida(e) ? 'Ayuda' : 'Peso', num(aVer(a.w)), S.ajustes.unidad + (asistida(e) ? ' de ayuda' : pesas(e) === 2 ? ' cada mancuerna' : ''), 'decimal') : ''}${ctl('reps', 'Repeticiones', a.r, e.uni ? 'por lado' : 'hechas', 'numeric')}</div><p class="discos" id="discos">${textoDiscos(e)}</p>`}
      <div class="pie"><button class="btn grande" data-a="${it.seg ? 'iniciarReloj' : 'serieLista'}">${it.seg ? `Empezar ${dur(it.seg * lados(it))}` : 'Serie lista'}</button></div>
      <div class="dos ligero"><button data-a="cambiarEntreno">Cambiar</button><button data-a="saltar">Saltar</button><button data-a="anular" aria-label="Anular entrenamiento">Anular</button></div>`;
  }
  app.innerHTML = `<div class="entreno ${a.fase} ${a.fase === 'reloj' && Date.now() < a.prep && !a.pausa ? 'prep' : ''}">${cabEntreno()}${cuerpo}${a.fase === 'serie' ? '' : '<button class="enlace" data-a="anular">Anular entrenamiento</button>'}</div>`;
  animar(app);
}
function finalizar() {
  const a = A(), items = a.items.filter(x => x.tipo === 'fuerza' && x.logs.length), movil = a.clave === 'rapida:movil';
  if (!items.length && !movil) { S.activa = null; aviso('No registraste series, así que no guardé esta sesión.'); return salirEntreno(); }
  const reg = { id: a.inicio, fecha: Date.now(), nombre: a.nombre, clave: a.clave, lugar: a.lugar, rapida: a.rapida, descarga: a.descarga, min: Math.min(300, Math.max(1, Math.round((Date.now() - a.inicio) / 6e4))), items: items.map(({ id, sets, logs, esfuerzo, seg, rep }) => ({ id, sets, logs, esfuerzo, seg, rep })) };
  const records = items.filter(it => {
    const prev = S.historial.flatMap(h => h.items.filter(x => x.id === it.id).flatMap(x => x.logs)); if (!prev.length) return false;
    const v = l => asistida(POR_ID[it.id]) ? 1e4 - (l.w || 0) + l.r / 1000 : l.s || (l.w ? I.rm1(l.w, l.r) : l.r / 1000); return Math.max(...it.logs.map(v)) > Math.max(...prev.map(v)) + 0.0001;
  }).map(x => x.id);
  const hechas = items.reduce((s, x) => s + x.logs.length, 0), plan = a.items.filter(x => x.tipo === 'fuerza').reduce((s, x) => s + x.sets, 0);
  const gana = AV.monedasDe(reg, { previas: S.historial, plan, records: records.length, perfil: S.perfil }); reg.monedas = gana.total; if (gana.sem) reg.sem = true;
  S.historial.push(reg); S.avatar.monedas += gana.total; a.gana = gana.l; a.premios = darPremios();
  if (!a.rapida) { if (hechas >= plan / 2) S.indice++; S.indice = I.alinear(S.perfil, S.indice, S.historial); } // aunque quede a medias, mañana no toca lo mismo
  if (a.rapida) S.rapidas++;
  S.perfil.lugarHoy = lugarHoy();
  a.fase = 'fin'; a.records = records; a.reg = reg; guardar(); clearInterval(bucle); pantallaEncendida(false); vibra([100, 50, 100, 50, 300]); pip(1047, 0.2); setTimeout(() => pip(1397, 0.5), 200);
  if (!enEntreno) enEntreno = true; pintar(true); di('Entrenamiento terminado. Buen trabajo.');
}
const volumen = r => r.items.reduce((s, it) => POR_ID[it.id] && asistida(POR_ID[it.id]) ? s : s + it.logs.reduce((q, l) => q + (l.w || 0) * (l.r || 0) * lados(it) * (POR_ID[it.id] ? pesas(POR_ID[it.id]) : 1), 0), 0);
function verFin() {
  const a = A(), r = a.reg, series = r.items.reduce((s, x) => s + x.logs.length, 0), v = volumen(r);
  const prox = a.items.filter(x => x.tipo === 'fuerza' && x.logs.length && !x.seg).map(x => ({ x, s: I.sugerir(x, S.historial, S.perfil) })).filter(q => q.s.sube).slice(0, 4);
  return `<div class="entreno fin">${barra(a.items, { progreso: true })}<h1>Barra cargada. Buen trabajo${S.perfil.nombre ? `, ${esc(S.perfil.nombre)}` : ''}.</h1>
    <p class="msg">${esc(a.nombre)} en ${r.min} min${series ? `, ${plural(series, 'serie', 'series')}` : ''}${v ? ` y ${Math.round(aVer(v)).toLocaleString('es-PE')} ${S.ajustes.unidad} movidos en total` : ''}.</p>
    ${finAvatar(a, r)}
    ${a.records.length ? `<h2>Récords de hoy</h2><ul class="simple">${a.records.map(id => `<li>${esc(POR_ID[id].n)}</li>`).join('')}</ul>` : ''}
    ${prox.length ? `<h2>La próxima vez</h2><ul class="simple">${prox.map(q => `<li>${esc(POR_ID[q.x.id].n)}: <b>${q.s.w ? textoCarga(POR_ID[q.x.id], pesoSel(POR_ID[q.x.id], q.s.w)) : `${q.s.r} repeticiones`}</b></li>`).join('')}</ul>` : ''}
    <div class="centro"></div><div class="pie"><button class="btn grande" data-a="cerrarFin">Listo</button>${puedeGirar() ? '<button class="enlace" data-a="finTienda">Vestir a mi avatar</button>' : ''}</div></div>`;
}

/* ========== avatar y tienda ========== */
let avCat = 'arriba', prueba = {}, sel = '', tono = 0, vistaAntes = 'hoy';
const monedas = n => `<span class="monedas"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9.500" fill="#d98f0b"/><circle cx="10" cy="10" r="8" fill="#ffc933"/><circle cx="10" cy="10" r="5" fill="none" stroke="#d98f0b" stroke-width="1.300"/><circle cx="10" cy="10" r="1.800" fill="#d98f0b"/></svg>${n.toLocaleString('es-PE')}<span class="solo-voz"> monedas</span></span>`;
const miLook = (pr = prueba) => AV.aspecto(S.avatar, S.perfil.genero, pr), miNivel = () => datosCuerpo().nivel;
function darPremios() { const g = AV.premiosGanados(S); S.avatar.tengo.push(...g); return g; }
function tarjetaAvatar() {
  if (!puedeGirar()) return '';
  const a = S.avatar, faltan = AV.TIENDA.filter(x => x.p && !AV.tiene(a, x.id)).sort((x, y) => x.p - y.p), prox = faltan.find(x => x.p > a.monedas), nuevos = darPremios(); if (nuevos.length) guardar();
  const txt = nuevos.length ? `Ganaste un premio: ${AV.PRENDA[nuevos[0]].n.toLowerCase()}.` : !a.visto ? 'Vístelo como quieras. Las monedas se ganan entrenando.' : faltan[0]?.p <= a.monedas ? 'Ya te alcanza para algo nuevo.' : prox ? `Te faltan ${prox.p - a.monedas} para: ${prox.n.toLowerCase()}.` : 'Ya tienes toda la tienda.';
  return `<button class="cuerpo-hoy tu-avatar" data-a="irAvatar">${avatar(miLook({}), { nivel: miNivel(), asp: 0.78 })}<span class="txt"><b>Tu avatar</b>${monedas(a.monedas)}<small>${esc(txt)}</small><span class="mas">Vestirlo e ir a la tienda</span></span></button>`;
}
const FOCO = { arriba: 'torso', abajo: 'piernas', pies: 'pies', medias: 'pies', cabeza: 'cabeza', cara: 'cabeza', cuello: 'torso', manos: 'manos', cintura: 'cintura', espalda: 'espalda', arma: 'arma', escudo: 'escudo', pose: '' };
const ZONA_AV = { cabeza: 'Gorras y más', cara: 'Lentes y antifaz', pies: 'Zapatillas', medias: 'Medias', cuello: 'Cuello', manos: 'Manos', cintura: 'Cintura', espalda: 'Espalda', arma: 'Armas', escudo: 'Escudos' };
// En las fotos de la tienda el resto va con ropa neutra, para que se vea solo la prenda
function mini(id) {
  const a = S.avatar, x = AV.PRENDA[id], base = { polo: [1, 0], short: [2, 0], zapatilla: [0, 1] }; for (const k in base) if (k === id && a.col[k]) base[k] = a.col[k]; else if (k === id) base[k] = x.col;
  return avatar(AV.aspecto({ ...a, puesto: AV.nuevo().puesto, col: { ...a.col, ...base } }, S.perfil.genero, { [x.s]: id }), { nivel: miNivel(), foco: FOCO[x.s], asp: 0.9 });
}
const puesta = id => (prueba[AV.PRENDA[id].s] || S.avatar.puesto[AV.PRENDA[id].s]) === id;
function htmlPrenda({ id, n, p, premio }) {
  const mia = AV.tiene(S.avatar, id), va = puesta(id);
  return `<button class="prenda ${mia ? '' : 'falta'}" data-a="prenda" data-v="${id}" aria-pressed="${va}">${mini(id)}<b>${n}</b>${mia ? `<small>${va ? 'Puesto' : 'Lo tienes'}</small>` : premio ? '<small>Premio</small>' : monedas(p)}</button>`;
}
// Armaduras completas: se prueban, se compran y se pintan como una sola prenda
const piezasDe = id => AV.conjunto(id).piezas.map(x => x.id), conjSel = () => sel.startsWith('set-') ? sel.slice(4) : '', setPuesto = id => piezasDe(id).every(puesta);
function htmlConjunto({ id, n }) {
  const a = S.avatar, f = AV.faltanDe(a, id).length, va = setPuesto(id), look = AV.aspecto({ ...a, puesto: AV.nuevo().puesto }, S.perfil.genero, Object.fromEntries(piezasDe(id).map(i => [AV.PRENDA[i].s, i])));
  return `<button class="prenda ${f ? 'falta' : ''}" data-a="conjunto" data-v="${id}" aria-pressed="${va}">${avatar(look, { nivel: miNivel(), asp: 0.72 })}<b>${n}</b>${f ? `${monedas(AV.precioDe(a, id))}${f < 5 ? `<small>Te faltan ${f} de 5 piezas</small>` : ''}` : `<small>${va ? 'Puesta' : 'La tienes'}</small>`}</button>`;
}
const muestras = (l, v, a, extra, nombre) => `<div class="muestras" role="group" aria-label="${nombre}"><span>${nombre}</span><div>${l.map(([n, c], i) => `<button data-a="${a}" data-v="${i}" ${extra} aria-pressed="${i === v}" aria-label="${n}" style="--c:${c}"></button>`).join('')}</div></div>`;
function htmlColores() { // siempre a la vista, abajo: cambia el color de la prenda elegida
  const cj = conjSel(), id = cj ? piezasDe(cj)[1] : sel; if (!AV.PRENDA[id]?.col || AV.SIN_COLOR.has(id) || !puesta(id)) return '';
  const dos = !AV.UN_COLOR.has(id), k = dos ? tono : 0, c = AV.coloresDe(S.avatar, id);
  return `<div class="tonos">${dos ? `<div class="segmento" role="group" aria-label="Qué color cambiar">${[0, 1].map(i => `<button data-a="tonoAv" data-v="${i}" aria-pressed="${i === k}" aria-label="Color ${i + 1}"><i style="--c:${AV.COLORES[c[i]][1]}"></i></button>`).join('')}</div>` : ''}${muestras(AV.COLORES, c[k], 'colorAv', '', `Color de ${(cj ? AV.conjunto(cj) : AV.PRENDA[id]).n.toLowerCase()}`)}</div>`;
}
function htmlCuerpoAv() {
  const a = S.avatar, l = miLook(), seg = (c, op, v) => `<div class="segmento">${op.map(([k, n]) => `<button data-a="rasgo" data-c="${c}" data-v="${k}" aria-pressed="${k === v}">${n}</button>`).join('')}</div>`;
  const pelo = k => avatar(AV.aspecto({ ...a, pelo: k, puesto: AV.nuevo().puesto, col: { polo: [1, 0] } }, S.perfil.genero), { nivel: miNivel(), foco: 'cabeza', asp: 0.9 });
  return `<h3>Cuerpo</h3>${seg('cuerpo', [['H', 'Hombre'], ['M', 'Mujer']], l.cuerpo)}<div class="colores">${muestras(AV.PIELES, a.piel, 'rasgo', 'data-c="piel"', 'Piel')}${muestras(AV.PELOS_COL, a.pcol, 'rasgo', 'data-c="pcol"', 'Pelo')}</div>
    <h3>Barba</h3>${seg('barba', AV.BARBAS, a.barba)}
    <h3>Peinado</h3><div class="prendas">${AV.PELOS.map(([k, n]) => `<button class="prenda" data-a="rasgo" data-c="pelo" data-v="${k}" aria-pressed="${l.pelo === k}">${pelo(k)}<b>${n}</b></button>`).join('')}</div>`;
}
function htmlTienda() {
  if (avCat === 'cuerpo') return htmlCuerpoAv();
  const zonas = AV.RUBROS.find(x => x[0] === avCat)[2];
  return `${avCat === 'armaduras' ? `<h3>Armaduras completas</h3><div class="prendas pares">${AV.CONJUNTOS.map(htmlConjunto).join('')}</div><p class="nota">Completa cuesta 15 % menos. Si prefieres ir de a pocos, cada pieza se vende suelta en Polos, Shorts y pantalones, Zapatillas, Cabeza y Accesorios.</p>` : ''}${zonas.map(z => `${zonas.length > 1 ? `<h3>${ZONA_AV[z]}</h3>` : ''}<div class="prendas">${AV.TIENDA.filter(x => x.s === z).map(htmlPrenda).join('')}</div>`).join('')}`;
}
function htmlBarraAv() { // lo que se está probando y todavía no es suyo
  if (avCat === 'cuerpo') return '';
  const cj = conjSel(), p = cj && AV.precioDe(S.avatar, cj), x = cj ? { p } : AV.PRENDA[sel], colores = htmlColores(); let b = '';
  if (cj ? p && setPuesto(cj) : x && prueba[x.s] === sel) {
    const f = x.p - S.avatar.monedas;
    b = `<div class="compra"><button class="btn suave" data-a="quitarPrueba">Quitar</button>${x.premio ? `<button class="btn suave" data-a="comoGanar"><small>Se gana, no se vende</small>${AV.PREMIOS[x.premio]}</button>` : f > 0 ? `<button class="btn suave" data-a="comoGanar">Te ${f === 1 ? 'falta 1 moneda' : `faltan ${f.toLocaleString('es-PE')} monedas`}</button>` : `<button class="btn" data-a="comprarAv">Comprar por ${x.p.toLocaleString('es-PE')} monedas</button>`}</div>`;
  }
  return colores || b ? `<div class="barra-av"><div>${colores}${b}</div></div>` : '';
}
function verAvatar() {
  const alto = Math.min(innerHeight * 0.4, 380), ancho = Math.min(innerWidth, 560);
  return `<div class="av-tapa"><header class="av-cab"><button class="redondo" data-a="salirAvatar" aria-label="Volver">${ico('izq')}</button><h1 class="solo-voz">Mi avatar</h1><button class="saldo" data-a="comoGanar" aria-label="Tienes ${S.avatar.monedas} monedas. Ver cómo ganar más">${monedas(S.avatar.monedas)}</button></header>
    <div class="av-escena" style="height:${Math.round(alto)}px">${avatar(miLook(), { nivel: miNivel(), viva: true, asp: Math.round(ancho / alto * 100) / 100, yaw: 72 }) || '<p>Este celular no puede mostrar el avatar en 3D.</p>'}</div>
    <div class="chips" role="group" aria-label="Secciones">${[...AV.RUBROS, ['cuerpo', 'Cuerpo y pelo']].map(([k, n]) => `<button data-a="catAv" data-v="${k}" aria-pressed="${k === avCat}">${n}</button>`).join('')}</div></div>
    <div id="avTienda">${htmlTienda()}</div><div id="avBarra">${htmlBarraAv()}</div>`;
}
function refrescaAvatar(yaw) { // cambia la ropa sin volver a crear la figura grande
  const el = $('.av-escena canvas'); if (el) cambiaAvatar(el, miLook(), yaw);
  const y = $('.tonos .muestras > div')?.scrollLeft; $('#avTienda').innerHTML = htmlTienda(); $('#avBarra').innerHTML = htmlBarraAv(); if (y) { const q = $('.tonos .muestras > div'); if (q) q.scrollLeft = y; } $('.saldo').innerHTML = monedas(S.avatar.monedas); $('.saldo').setAttribute('aria-label', `Tienes ${S.avatar.monedas} monedas. Ver cómo ganar más`);
}
const enfocaAv = q => $(q)?.focus({ preventScroll: true }), GIRO = { espalda: -110 };
function irAvatar() { vistaAntes = vista; vista = 'avatar'; prueba = {}; avCat = 'arriba'; sel = S.avatar.puesto.arriba; S.avatar.visto = true; guardar(); history.pushState({ avatar: 1 }, ''); pintar(true); }
function comoGanar() {
  const n = S.historial.filter(h => !h.rapida).length, fila = (t, d, m) => `<li><span class="txt"><b>${t}</b><small>${d}</small></span>${monedas(m)}</li>`;
  hoja(`<h2>Cómo ganar monedas</h2><p>Tienes ${monedas(S.avatar.monedas)}. Mientras mejor te vaya en tu rutina, más ganas.</p><ul class="simple gana">
    ${fila('Hacer tus series', 'Si haces la mitad, ganas la mitad', 60)}${fila('Series bien hechas', 'Las que llegan a las repeticiones o al tiempo pedido', 40)}${fila('Rutina completa', 'Sin dejar ninguna serie', 20)}${fila('Cada récord', 'Más peso o más repeticiones que antes. Hasta 3 por día', 15)}${fila('Semana completa', 'Entrenar todos los días que elegiste', 100)}${fila('Racha', 'Por cada semana seguida que ya traías. Hasta 50', 10)}${S.perfil.alerta ? '' : fila('Hábitos del reto', 'Marcar los 3 del día', AV.MONEDAS_HABITOS)}${fila('Sesión corta', 'Una al día', 15)}</ul>
    <h3>Premios que no se venden</h3><ul class="simple">${AV.TIENDA.filter(x => x.premio).map(x => `<li><b>${x.n}.</b> ${AV.tiene(S.avatar, x.id) ? 'Ya es tuya.' : `${AV.PREMIOS[x.premio]}${x.premio === 'sesiones' ? `. Llevas ${n}` : ''}.`}</li>`).join('')}</ul>
    <p class="nota">Entrenar dos veces el mismo día, o más de un día extra por semana, casi no da monedas. El músculo crece cuando descansas.</p>`);
}
const monedasDeSesion = id => S.historial.find(h => h.id === +id)?.monedas || 0;
function finAvatar(a, r) {
  if (!puedeGirar()) return '';
  return `<section class="fin-av">${avatar({ ...miLook({}), puesto: { ...S.avatar.puesto, pose: 'victoria' } }, { nivel: miNivel(), viva: true, asp: 0.8, yaw: 75 })}<div><p>Ganaste</p><strong>${monedas(r.monedas)}</strong><ul>${(a.gana || []).map(([t, n]) => `<li><span>${t}</span><b>+${n}</b></li>`).join('')}</ul></div></section>${a.premios?.length ? `<h2>Premio nuevo</h2><ul class="simple">${a.premios.map(id => `<li>${AV.PRENDA[id].n}. Ya está en tu tienda.</li>`).join('')}</ul>` : ''}`;
}

/* ========== progreso ========== */
let ejProg = '';
function verProgreso() {
  const h = S.historial, ahora = Date.now(), ini = I.lunes(ahora), est = h.filter(x => x.fecha >= ini);
  if (!h.length && !S.pesos.length) return `<header class="cab"><h1>Progreso</h1><p>Termina tu primer entrenamiento y tu personaje se empieza a pintar. También verás cuánto peso ganas y tu historial.</p></header>${bloqueCuerpo()}<div class="pila"><button class="btn" data-a="ir" data-v="hoy">Ir a la sesión de hoy</button></div>${bloquePeso()}`;
  const n = I.racha(h, S.perfil.dias.length);
  const conPeso = [...new Set(h.flatMap(x => x.items.filter(i => i.logs.some(l => l.w) && !(POR_ID[i.id] && asistida(POR_ID[i.id]))).map(i => i.id)))].filter(id => POR_ID[id]);
  if (!conPeso.includes(ejProg)) ejProg = conPeso.sort((a, b) => I.serieRM(h, b).length - I.serieRM(h, a).length)[0] || '';
  return `<header class="cab"><h1>Progreso</h1><p>${new Set(est.map(x => new Date(x.fecha).toDateString())).size} de ${S.perfil.dias.length} días esta semana. ${n ? `Llevas ${plural(n, 'semana', 'semanas')} cumpliendo tu meta.` : 'Cumple tus días para empezar una racha.'}</p></header>
  ${semana()}
  ${bloqueCuerpo()}
  ${conPeso.length ? `<section class="caja"><h2>Tu fuerza</h2><label class="campo">Ejercicio<select id="ejProg">${conPeso.map(id => `<option value="${id}" ${id === ejProg ? 'selected' : ''}>${esc(POR_ID[id].n)}</option>`).join('')}</select></label>
    <p>Peso máximo estimado para una repetición. Es un cálculo con tus series, no hace falta probarlo.</p>${linea(I.serieRM(h, ejProg))}</section>` : ''}
  ${bloquePeso()}
  <section class="caja"><h2>Historial</h2>${h.length ? `<ul class="historial">${[...h].reverse().slice(0, 40).map(x => `<li><button data-a="verSesion" data-v="${x.id}"><b>${esc(x.nombre)}</b><small>${mayus(fecha(x.fecha, { weekday: 'short', day: 'numeric', month: 'short' }))}, ${x.min} min, ${x.lugar === 'gym' ? 'gym' : 'casa'}</small></button></li>`).join('')}</ul>` : '<p>Aún no hay sesiones.</p>'}</section>`;
}
function bloquePeso() {
  return `<section class="caja"><h2>Tu peso corporal</h2><form class="en-linea" data-f="peso"><label class="campo">Peso de hoy (${S.ajustes.unidad})<input id="pesoCorp" inputmode="decimal" autocomplete="off" required></label><button class="btn">Guardar</button></form>
  ${S.pesos.length > 1 ? linea(S.pesos.map(p => ({ t: p.t, v: p.kg }))) : S.pesos.length ? `<p>Último registro: <b>${peso(S.pesos[0].kg)}</b>, ${fecha(S.pesos[0].t)}.</p>` : '<p>Pésate una o dos veces por semana, en la mañana. Mira la tendencia, no un solo día.</p>'}${S.pesos.length && buscaMasa() ? `<p>${esc(textoRitmo())}</p>` : ''}</section>`;
}
let puntos = [];
function linea(d) {
  if (!d.length) return '';
  if (d.length === 1) return `<p>Primer registro: <b>${peso(d[0].v)}</b>, ${fecha(d[0].t)}. Con el siguiente verás la línea.</p>`;
  d = d.slice(-40); const W = 320, H = 150, iz = 38, de = 58, vs = d.map(p => aVer(p.v)), mn = Math.min(...vs), mx = Math.max(...vs), rg = (mx - mn) || Math.max(2, mx * 0.1), a = mn - rg * 0.15, b = mx + rg * 0.15;
  const X = i => iz + (d.at(-1).t === d[0].t ? i / (d.length - 1) : (d[i].t - d[0].t) / (d.at(-1).t - d[0].t)) * (W - iz - de), Y = v => 10 + (1 - (v - a) / (b - a)) * (H - 36);
  const id = puntos.push(d.map((p, i) => ({ x: X(i), y: Y(vs[i]), t: `${peso(p.v)}, ${fecha(p.t)}` }))) - 1, u = d.length - 1;
  return `<figure class="grafico" data-g="${id}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="De ${peso(d[0].v)} a ${peso(d[u].v)}">${[mn, mx].map(v => `<path class="guia" d="M${iz} ${num(Y(v))}H${W - de}"/><text x="${iz - 6}" y="${num(Y(v) + 4)}" text-anchor="end">${num(red(v, 0.5))}</text>`).join('')}
    <path class="trazo" d="M${d.map((_, i) => `${num(X(i))} ${num(Y(vs[i]))}`).join('L')}"/><circle class="pt" cx="${num(X(u))}" cy="${num(Y(vs[u]))}" r="5"/><text class="fuerte" x="${num(X(u) + 9)}" y="${num(Y(vs[u]) + 4)}">${num(red(vs[u], 0.5))}</text>
    <text x="${iz}" y="${H - 6}">${fecha(d[0].t)}</text><text x="${W - de}" y="${H - 6}" text-anchor="end">${fecha(d[u].t)}</text><g class="cruz"></g></svg><figcaption aria-live="polite">Toca la línea para ver cada registro.</figcaption></figure>`;
}
function tocarGrafico(ev) {
  const f = ev.target.closest?.('.grafico'); if (!f) return;
  const ps = puntos[f.dataset.g], r = $('svg', f).getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 320;
  const p = ps.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
  $('.cruz', f).innerHTML = `<path class="guia" d="M${num(p.x)} 6V128"/><circle class="pt" cx="${num(p.x)}" cy="${num(p.y)}" r="5"/>`; $('figcaption', f).textContent = p.t;
}
function verSesion(id) {
  const x = S.historial.find(h => h.id === +id); if (!x) return;
  diaVer = { t: x.fecha, lugar: x.lugar, items: [], hecho: true, sesion: x.id };
  hoja(`<h2>${esc(x.nombre)}</h2><p>${mayus(fecha(x.fecha, { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
  ${cuerpoDe([x])}${htmlHecho(x)}<div class="pila"><button class="btn texto peligro-txt" data-a="borrarSesion" data-v="${x.id}">Borrar esta sesión</button></div>`);
}

/* ========== guía ========== */
let qGuia = '';
function textoGuia(t) {
  const kg = S.pesos.at(-1)?.kg, m = S.perfil.objetivo;
  const [a, b] = m === 'salud' ? [1.2, 1.6] : [1.6, 2.2];
  return t.replace('{proteina}', kg ? `Con tu peso de ${peso(kg)}, apunta a entre ${Math.round(kg * a)} y ${Math.round(kg * b)} g de proteína al día.` : `Entre ${a} y ${b} g por cada kilo de tu peso al día. Registra tu peso en Progreso y te doy el número exacto.`)
    .replace('{ritmo}', textoRitmo()).replace('{comidas}', textoComidas())
    .replace('{agua}', kg ? `Como punto de partida, cerca de ${num(red(kg * 0.033, 0.25))} litros al día, y más si entrenas con calor o sudas mucho.` : 'Como punto de partida, unos 2 a 2.5 litros al día, y más si entrenas con calor o sudas mucho.');
}
const articulo = a => `<details class="articulo"><summary>${esc(a.q)}</summary>${a.r.map(p => `<p>${esc(textoGuia(p))}</p>`).join('')}</details>`;
const htmlGuia = () => {
  const q = limpio(qGuia).split(/\s+/).filter(w => w.length > 2);
  if (!q.length) return TEMAS.map(t => `<h2 class="sub">${t.t}</h2>${t.l.map(articulo).join('')}`).join('');
  const l = ARTICULOS.map(a => ({ a, p: q.reduce((s, w) => { const r = w.length > 4 ? w.slice(0, -1) : w; return s + (limpio(a.q).includes(r) ? 3 : 0) + (limpio(a.r.join(' ')).includes(r) ? 1 : 0); }, 0) })).filter(x => x.p).sort((x, y) => y.p - x.p).slice(0, 8);
  return l.length ? l.map(x => articulo(x.a)).join('') : '<p class="vacio-txt">No tengo una respuesta guardada para eso. Prueba con una palabra, por ejemplo "proteína" o "rodilla".</p>';
};
function verGuia() { return `<header class="cab"><h1>Guía</h1></header><input class="buscar" id="buscarGuia" type="search" placeholder="¿Qué quieres saber?" aria-label="Buscar en la guía" value="${esc(qGuia)}"><div id="resGuia">${htmlGuia()}</div><p class="nota">Esta guía es educativa y no reemplaza a un médico ni a un nutricionista.</p>`; }

/* ========== perfil ========== */
let offline = false, promptInstalar = null;
const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function bloqueInstalar() {
  if (instalada() || S.ajustes.ocultarInstalar && vista === 'hoy') return '';
  return `<section class="caja instalar"><h2>Instálala en tu celular</h2>${promptInstalar ? '<p>Quedará como una app más y abrirá sin internet.</p><button class="btn" data-a="instalar">Instalar</button>'
    : iOS() ? '<p>En Safari toca <b>Compartir</b>, luego <b>Agregar a inicio</b>. Ábrela desde ese ícono antes de registrar entrenamientos: ahí quedan guardados.</p>'
    : '<p>En Chrome abre el menú de tres puntos y toca <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.</p>'}${vista === 'hoy' ? '<button class="btn texto" data-a="ocultarInstalar">Ahora no</button>' : ''}</section>`;
}
function verPerfil() {
  const p = S.perfil, a = S.ajustes, sec = (t, c, abierto) => `<details class="caja" ${abierto ? 'open' : ''}><summary><h2>${t}</h2></summary>${c}</details>`;
  return `<header class="cab"><h1>Perfil</h1><p>${I.OBJETIVOS[p.objetivo].n}, ${plural(p.dias.length, 'día', 'días')} por semana, ${p.minutos} min. Semana ${I.semanaDelPlan(p) + 1} del plan.</p></header>
  <section class="caja"><label class="campo">Nombre<input id="nombrePerfil" maxlength="24" value="${esc(p.nombre)}"></label></section>
  ${tarjetaAvatar()}
  ${p.alerta ? '' : `<section class="caja"><h2>Reto de 3 meses</h2><p>${p.reto ? (I.retoTerminado(p) ? 'Terminado.' : `Vas en la semana ${I.semanaReto(p)} de 12.`) : 'Entrenamiento por etapas, comida, hábitos y medidas durante 12 semanas.'}</p><button class="btn suave" data-a="verReto">${p.reto ? 'Ver mi reto' : 'Ver el reto'}</button></section>`}
  ${sec('Altura y peso', `<p>Con esto calculo el peso para empezar cada ejercicio nuevo. En los que ya registraste, mandan tus repeticiones.</p>${formCuerpo('Guardar')}`)}
  ${sec('Género y zona a priorizar', `<p>El género ajusta los pesos para empezar. La zona cambia qué ejercicios se repiten más.</p>${opciones(p, 'genero', I.GENEROS)}<h3>Zona a priorizar</h3>${opciones({ enfoque: 'equilibrado', ...p }, 'enfoque', I.enfoquesPara(p.genero))}`)}
  ${sec('Objetivo', opciones(p, 'objetivo', I.OBJETIVOS))}${sec('Experiencia', opciones(p, 'nivel', I.NIVELES))}
  ${sec('Días y tiempo', `<p>${textoDias(p.dias.length, p)}</p>${selDias(p)}<h3>Minutos por sesión</h3>${selMin(p.minutos)}<h3>Lo que harás cada día</h3><p>Toca un día para ver sus ejercicios.</p>${htmlAgenda(p)}`)}
  ${sec('Equipo en casa', opciones(p, 'equipo', equipoCasa(), true))}${sec('Zonas que cuidar', opciones(p, 'molestias', I.MOLESTIAS, true))}
  ${p.vetados.length ? sec('Ejercicios que no propongo', `<ul class="simple">${p.vetados.filter(id => POR_ID[id]).map(id => `<li>${esc(POR_ID[id].n)} <button class="enlace" data-a="vetar" data-v="${id}">Volver a proponer</button></li>`).join('')}</ul>`) : ''}
  ${sec('Peso, voz y sonido', `<h3>Unidad</h3><div class="segmento">${['kg', 'lb'].map(u => `<button data-a="unidad" data-v="${u}" aria-pressed="${a.unidad === u}">${u === 'kg' ? 'Kilos' : 'Libras'}</button>`).join('')}</div>
    <label class="campo">Peso de tu barra (${a.unidad})<input id="pesoBarra" inputmode="decimal" value="${num(aVer(p.pesoBarra ?? 20))}"></label>
    <h3>Voz del instructor</h3><div class="segmento">${[['casa', 'Solo en casa'], ['siempre', 'Siempre'], ['nunca', 'Nunca']].map(([k, n]) => `<button data-a="ajVoz" data-v="${k}" aria-pressed="${a.voz === k}">${n}</button>`).join('')}</div>
    <label class="interruptor"><input type="checkbox" id="sonido" ${a.sonido ? 'checked' : ''}><span>Pitidos del cronómetro</span></label>`)}
  <section class="caja"><h2>Uso sin internet</h2><p>${offline ? 'Listo. La app completa está guardada en este celular.' : 'Aún no está guardada. Ábrela una vez con internet desde su dirección web y espera unos segundos.'}</p></section>
  ${bloqueInstalar()}
  <section class="caja"><h2>Tus datos</h2><p>Se guardan solo en este celular. Haz una copia cada cierto tiempo, por si lo cambias o lo pierdes.</p><div class="pila"><button class="btn" data-a="exportar">Guardar una copia</button><button class="btn suave" data-a="importar">Recuperar una copia</button><button class="btn suave" data-a="resumen">Copiar resumen para mi instructor</button><button class="btn texto peligro-txt" data-a="borrarTodo">Borrar todo y empezar de nuevo</button></div></section>`;
}
function resumen() {
  const p = S.perfil, h = S.historial.slice(-12);
  return [`Mi plan: ${I.OBJETIVOS[p.objetivo].n}, nivel "${I.NIVELES[p.nivel].n}", ${p.dias.length} días, ${p.minutos} min, semana ${I.semanaDelPlan(p) + 1}.`,
    `Género: ${I.GENEROS[p.genero]?.n || 'sin indicar'}. Zona a priorizar: ${I.ENFOQUES[p.enfoque || 'equilibrado'].n}.`,
    p.altura ? `Altura: ${p.altura} cm.${p.edad ? ` Edad: ${p.edad}.` : ''}` : '',
    p.reto ? `Reto de 3 meses: ${I.METAS[p.reto.meta].n}, ${I.semanaReto(p) ? `semana ${I.semanaReto(p)}` : 'terminado'}. Medidas: ${(p.reto.medidas || []).map(m => `${fecha(m.t)} ${peso(m.kg)}${Object.keys(CAMPOS).filter(k => m[k]).map(k => `, ${k} ${m[k]}`).join('')}`).join('; ') || 'ninguna'}.` : '',
    `Equipo en casa: ${p.equipo.map(x => EQUIPO[x]).join(', ') || 'ninguno'}. Cuidar: ${p.molestias.map(x => I.MOLESTIAS[x]).join(', ') || 'nada'}.`,
    S.pesos.length ? `Peso corporal: ${S.pesos.slice(-6).map(x => `${fecha(x.t)} ${peso(x.kg)}`).join('; ')}.` : '',
    `Sesiones totales: ${S.historial.length}. Últimas ${h.length}:`,
    ...h.map(x => `- ${fecha(x.fecha)} ${x.nombre} (${x.min} min): ${x.items.filter(i => POR_ID[i.id]).map(i => `${POR_ID[i.id].n} ${i.logs.map(textoLog).join(', ')}${i.esfuerzo ? ` [${i.esfuerzo}]` : ''}`).join('; ')}`)].filter(Boolean).join('\n');
}
async function exportar() {
  const f = new File([JSON.stringify({ ...S, activa: null })], `entrenamientos-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); aviso('Copia guardada en tus descargas.');
}
function retoValido(r) {
  const n = x => typeof x === 'number' && isFinite(x); if (!r || !n(r.inicio) || !I.METAS[r.meta]) return null;
  const a = r.antes, antes = a && I.OBJETIVOS[a.objetivo] && Array.isArray(a.dias) && a.dias.some(x => ORDEN.includes(x)) && n(a.minutos) ? { objetivo: a.objetivo, dias: a.dias.filter(x => ORDEN.includes(x)), minutos: a.minutos } : undefined;
  return { inicio: r.inicio, meta: r.meta, ajuste: n(r.ajuste) ? r.ajuste : 0, ...(n(r.ajustado) ? { ajustado: r.ajustado } : {}), ...(n(r.desde) ? { desde: r.desde } : {}), antes,
    dias: Object.fromEntries(Object.entries(r.dias || {}).filter(([k, v]) => /^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(v)).map(([k, v]) => [k, v.filter(x => I.HABITOS[x])])),
    medidas: (Array.isArray(r.medidas) ? r.medidas : []).filter(m => n(m?.t) && n(m.kg)).map(m => Object.fromEntries(['t', 'kg', ...Object.keys(CAMPOS)].filter(k => n(m[k])).map(k => [k, m[k]]))) };
}
// Solo acepta lo que la app sabe leer: una copia dañada no debe romper nada
function validar(d) {
  const n = x => typeof x === 'number' && isFinite(x), p = d?.perfil;
  if (!p || !I.OBJETIVOS[p.objetivo] || !I.NIVELES[p.nivel] || !Array.isArray(d.historial) || !Array.isArray(p.dias) || !p.dias.length) return null;
  const lista = (a, ok) => Array.isArray(a) ? a.filter(ok) : [];
  return { ...structuredClone(NUEVO),
    perfil: { ...borrador, nombre: String(p.nombre || '').slice(0, 24), genero: Object.hasOwn(I.GENEROS, p.genero) ? p.genero : undefined, enfoque: Object.hasOwn(I.enfoquesPara(p.genero), p.enfoque) ? p.enfoque : 'equilibrado', enfoqueElegido: !!p.enfoqueElegido, objetivo: p.objetivo, nivel: +p.nivel, dias: lista(p.dias, x => ORDEN.includes(x)), lugar: LUGARES[p.lugar] ? p.lugar : 'ambos', minutos: [20, 30, 45, 60, 75].includes(p.minutos) ? p.minutos : 45, equipo: lista(p.equipo, x => EQUIPO_CASA.includes(x)), molestias: lista(p.molestias, x => I.MOLESTIAS[x]), alerta: !!p.alerta, vetados: lista(p.vetados, x => POR_ID[x]), cambios: Object.fromEntries(Object.entries(p.cambios || {}).filter(([, v]) => POR_ID[v])), inicio: n(p.inicio) ? p.inicio : Date.now(), ...(n(p.pesoBarra) ? { pesoBarra: p.pesoBarra } : {}), ...(n(p.edad) && p.edad >= 14 && p.edad <= 90 ? { edad: p.edad } : {}), ...(retoValido(p.reto) ? { reto: retoValido(p.reto) } : {}), ...(n(p.altura) && p.altura >= 120 && p.altura <= 230 ? { altura: p.altura } : {}) },
    historial: d.historial.filter(h => n(h?.id) && n(h.fecha) && Array.isArray(h.items)).map(h => ({ id: h.id, fecha: h.fecha, nombre: String(h.nombre || 'Sesión').slice(0, 60), clave: String(h.clave || ''), lugar: h.lugar === 'gym' ? 'gym' : 'casa', rapida: !!h.rapida, descarga: !!h.descarga, min: n(h.min) ? h.min : 0, ...(n(h.monedas) ? { monedas: Math.max(0, Math.round(h.monedas)) } : {}), ...(h.sem ? { sem: true } : {}),
      items: h.items.filter(i => POR_ID[i?.id] && Array.isArray(i.logs)).map(i => ({ id: i.id, sets: n(i.sets) ? i.sets : 1, seg: n(i.seg) ? i.seg : 0, esfuerzo: ['facil', 'bien', 'duro'].includes(i.esfuerzo) ? i.esfuerzo : undefined, logs: i.logs.filter(l => n(l?.r) || n(l?.s)).map(l => n(l.s) ? { s: l.s } : { w: n(l.w) ? l.w : 0, r: l.r }) })).filter(i => i.logs.length) })),
    pesos: lista(d.pesos, x => n(x?.t) && n(x.kg)), indice: n(d.indice) ? Math.max(0, Math.floor(d.indice)) : 0, rapidas: n(d.rapidas) ? d.rapidas : 0, avatar: AV.validar(d.avatar),
    ajustes: { unidad: d.ajustes?.unidad === 'lb' ? 'lb' : 'kg', voz: ['casa', 'siempre', 'nunca'].includes(d.ajustes?.voz) ? d.ajustes.voz : 'casa', sonido: d.ajustes?.sonido !== false },
  };
}

/* ========== acciones ========== */
const ACC = {
  irAvatar, comoGanar, salirAvatar: () => history.back(),
  catAv: d => { avCat = d.v; sel = AV.RUBROS.find(x => x[0] === d.v)?.[2].map(z => prueba[z] || S.avatar.puesto[z]).find(Boolean) || ''; refrescaAvatar(); $$('[data-a=catAv]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); const c = $(`[data-a=catAv][data-v=${d.v}]`), q = c.parentElement; q.scrollLeft = c.offsetLeft - (q.clientWidth - c.offsetWidth) / 2; scrollTo(0, 0); },
  prenda: d => {
    const x = AV.PRENDA[d.v], a = S.avatar, va = puesta(d.v), mia = AV.tiene(a, d.v); let giro = va ? undefined : GIRO[x.s] ?? 72;
    if (va && sel !== d.v) giro = undefined; // tocar lo que ya lleva: primero se elige, para cambiarle el color
    else if (va && prueba[x.s]) delete prueba[x.s];
    else if (va) AV.quitar(a, x.s);
    else if (mia) { delete prueba[x.s]; AV.poner(a, d.v); } else prueba[x.s] = d.v;
    if (sel !== d.v) tono = 0; sel = puesta(d.v) ? d.v : a.puesto[x.s] || ''; vibra(10); guardar(); refrescaAvatar(giro); enfocaAv(`[data-a=prenda][data-v=${d.v}]`);
  },
  conjunto: d => { // probar la armadura entera, o quitársela si ya la tiene puesta
    const a = S.avatar, va = setPuesto(d.v) && sel === 'set-' + d.v, base = AV.nuevo().puesto; // si ya la lleva, el primer toque solo la elige para cambiarle el color
    vibra(10); tono = 0; for (const i of piezasDe(d.v)) { const z = AV.PRENDA[i].s; if (va) { if (prueba[z] === i) delete prueba[z]; else if (base[z]) AV.poner(a, base[z]); else AV.quitar(a, z); } else if (AV.tiene(a, i)) { AV.poner(a, i); delete prueba[z]; } else prueba[z] = i; }
    sel = va ? '' : 'set-' + d.v; guardar(); refrescaAvatar(va ? undefined : 66); enfocaAv(`[data-a=conjunto][data-v=${d.v}]`);
  },
  colorAv: d => { for (const id of conjSel() ? piezasDe(conjSel()) : [sel]) { const c = [...AV.coloresDe(S.avatar, id)]; c[AV.UN_COLOR.has(id) ? 0 : tono] = +d.v; S.avatar.col[id] = c; } guardar(); refrescaAvatar(); enfocaAv(`[data-a=colorAv][data-v="${d.v}"]`); },
  tonoAv: d => { tono = +d.v; refrescaAvatar(); enfocaAv(`[data-a=tonoAv][data-v="${d.v}"]`); },
  rasgo: d => { S.avatar[d.c] = ['piel', 'pcol'].includes(d.c) ? +d.v : d.v; guardar(); refrescaAvatar(); enfocaAv(`[data-a=rasgo][data-c="${d.c}"][data-v="${d.v}"]`); },
  quitarPrueba: () => { for (const i of conjSel() ? piezasDe(conjSel()) : [sel]) if (prueba[AV.PRENDA[i].s] === i) delete prueba[AV.PRENDA[i].s]; sel = Object.values(prueba).at(-1) || ''; refrescaAvatar(); },
  comprarAv: () => { const cj = conjSel(), x = cj ? AV.conjunto(cj) : AV.PRENDA[sel]; if (!(cj ? AV.comprarConjunto(S.avatar, cj) : AV.comprar(S.avatar, sel))) return; for (const i of cj ? piezasDe(cj) : [sel]) delete prueba[AV.PRENDA[i].s]; guardar(); vibra([40, 40, 80]); activarAudio(); pip(1175, 0.12); setTimeout(() => pip(1568, 0.25), 110); refrescaAvatar(); aviso(cj ? `Armadura completa: ${x.n.toLowerCase()}.` : `Listo, ya es tuyo: ${x.n.toLowerCase()}.`); enfocaAv(`[data-a=${cj ? 'conjunto' : 'prenda'}][data-v=${x.id}]`); },
  finTienda: () => { S.activa = null; salirEntreno(); irAvatar(); },
  ir: d => { if (vista === 'avatar') { ignorarPop++; history.back(); } vista = d.v; semCuerpo = 0; zonaVer = ''; pintar(true); },
  cerrar: () => cerrarHoja(),
  lento: (d, b) => { const si = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', si); b.textContent = si ? 'Ver a velocidad normal' : 'Ver en cámara lenta'; ponerLento(si); },
  verDe: (d, b) => verDe(b),
  verAtleta: () => { if (S.ajustes.atleta === 'nuevo') { delete S.ajustes.atleta; guardar(); } verAtleta(); },
  usarAtleta: () => { Object.assign(S.perfil, { enfoque: 'atleta', enfoqueElegido: true }); delete S.ajustes.atleta; guardar(); pintar(true); aviso('Listo. Tu plan ya apunta a un cuerpo atlético en V.'); },
  sinAtleta: () => { S.ajustes.atleta = 'no'; guardar(); pintar(); aviso('Puedes elegirlo cuando quieras en Perfil.'); },
  confirmado: () => { const f = pendiente; pendiente = null; cerrarHoja(); f?.(); },
  // bienvenida
  sigue: () => {
    if (paso === 0) borrador.nombre = $('#nombre').value.trim();
    if (paso === 1 && !borrador.genero) return aviso('Elige una opción. También puedes marcar Prefiero no decirlo.');
    if (paso === 2) { const c = leerCuerpo(); if (!c) return; Object.assign(borrador, c); }
    if (paso === 5 && !borrador.dias.length) return aviso('Elige al menos un día.');
    paso++; if (saltaEquipo()) paso++;
    if (paso >= PASOS.length) { const b = borrador; S.perfil = { ...b, ...(b.alerta ? { nivel: 1, objetivo: 'salud' } : {}), inicio: Date.now() }; if (b.kg) anotarPeso(b.kg); guardar(); navigator.storage?.persist?.(); }
    pintar(true);
  },
  atras: () => { paso--; if (saltaEquipo()) paso--; pintar(true); },
  // reto
  prepararReto, verReto, medirme: verMedirme,
  luegoReto: () => { S.ajustes.sinReto = true; guardar(); pintar(); aviso('Lo encuentras cuando quieras en Perfil.'); },
  retoMeta: d => { guardaTxt(); retoB.meta = d.v; repintaHoja(verPreparar); }, retoPlan: d => { guardaTxt(); retoB.plan = !!d.v; repintaHoja(verPreparar); },
  empezarReto: () => {
    const c = leerCuerpo(); if (!c) return; const edad = Math.round(parseFloat($('#edad').value));
    if (!(edad >= 14 && edad <= 90)) { $('#edad').focus(); return aviso('Escribe tu edad en años. El reto es a partir de los 14.'); }
    const p = S.perfil, pide = retoB.meta, ok = I.metasPara({ ...p, ...c, edad });
    if (!ok.includes(pide)) { Object.assign(retoB, c, { edad, txt: null }); repintaHoja(verPreparar); return aviso('Con esos datos esa meta no te conviene. Te marqué la más sana para ti.'); }
    const empezar = () => {
      const u = p.reto?.medidas?.at(-1), antes = p.reto?.antes || { objetivo: p.objetivo, dias: p.dias, minutos: p.minutos };
      if (retoB.plan) { p.dias = recomendados(p); p.minutos = Math.max(60, p.minutos); }
      Object.assign(p, { altura: c.altura, edad, objetivo: 'musculo', reto: { inicio: new Date().setHours(0, 0, 0, 0), meta: pide, ajuste: 0, dias: {}, medidas: u && Date.now() - u.t < 14 * 864e5 ? [u] : [], antes } });
      if (Math.abs(c.kg - (p.kg || 0)) > 0.15 || !S.pesos.length) anotarPeso(c.kg);
      guardar(); vista = 'hoy'; pintar(true); I.tocaMedirse(p) ? verMedirme() : cerrarHoja(); aviso('Reto empezado. Primero, tus medidas de hoy.');
    };
    empezar();
  },
  habDia: d => { habAyer = !!d.v; pintar(); },
  habito: d => {
    const r = S.perfil.reto, k = diaHab(), l = r.dias[k] || []; r.dias[k] = l.includes(d.v) ? l.filter(x => x !== d.v) : [...l, d.v]; vibra(15);
    if (r.dias[k].length >= Object.keys(I.HABITOS).length && !S.avatar.pagos[k]) { S.avatar.pagos[k] = 1; S.avatar.monedas += AV.MONEDAS_HABITOS; aviso(`Tres hábitos cumplidos: +${AV.MONEDAS_HABITOS} monedas.`); }
    guardar(); pintar(); $(`[data-a="habito"][data-v="${d.v}"]`)?.focus({ preventScroll: true });
  },
  ajustarComida: d => { const r = S.perfil.reto; r.ajuste = (r.ajuste || 0) + +d.v; r.ajustado = Date.now(); guardar(); pintar(); verReto(); aviso('Listo. Dale dos semanas antes de volver a cambiar.'); },
  repetirSemana: () => confirmar('¿Repetir esta semana?', `La semana ${I.semanaReto(S.perfil)} empieza de nuevo hoy. Úsalo si te enfermaste, viajaste o no pudiste entrenar.`, 'Repetir', () => { const r = S.perfil.reto, f = new Date(); f.setHours(0, 0, 0, 0); f.setDate(f.getDate() - (I.semanaReto(S.perfil) - 1) * 7); r.desde ||= r.inicio; r.inicio = f.getTime(); guardar(); pintar(); aviso('Listo. Retomas la misma semana.'); }),
  dejarReto: () => confirmar('¿Dejar el reto?', 'Se borran las medidas y los hábitos del reto. Tus entrenamientos y tu peso se quedan, y vuelves a tu plan de antes.', 'Dejar el reto', () => { const p = S.perfil; Object.assign(p, p.reto.antes || {}); delete p.reto; guardar(); pintar(true); aviso('Volviste a tu plan de antes.'); }, true),
  cerrarReto: () => confirmar('¿Terminar el reto?', 'Se borran sus medidas y hábitos. Sigues con tus días y tu objetivo actuales, sin etapas.', 'Terminar', () => { delete S.perfil.reto; S.ajustes.sinReto = true; guardar(); pintar(true); }, true),
  sinMedidas: () => { delete borrador.altura; delete borrador.kg; paso++; pintar(true); },
  despuesCuerpo: () => { S.ajustes.sinCuerpo = true; guardar(); pintar(); aviso('Puedes ponerlo cuando quieras en Perfil.'); },
  alerta: () => { borrador.alerta = !borrador.alerta; pintar(); },
  campo: d => {
    const p = S.perfil || borrador, c = d.c; let v = ['nivel', 'minutos', 'dias'].includes(c) ? +d.v : d.v;
    if (d.m) { const l = p[c]; if (c === 'dias' && l.includes(v) && l.length === 1) return aviso('Deja al menos un día.'); p[c] = l.includes(v) ? l.filter(x => x !== v) : [...l, v]; } else p[c] = v;
    if (c === 'enfoque') p.enfoqueElegido = true;
    if (c === 'genero' && !Object.hasOwn(I.enfoquesPara(v), p.enfoque)) p.enfoqueElegido = false; // ese enfoque es solo para hombres
    if (c === 'genero' && !p.enfoqueElegido) p.enfoque = I.GENEROS[v].enfoque; // solo propone: respeta la zona que ya eligió
    if (c === 'genero' && S.perfil && vista === 'hoy') aviso(`Listo. Zona con más trabajo: ${I.ENFOQUES[p.enfoque || 'equilibrado'].n}. Puedes cambiarla en Perfil.`);
    if (S.perfil) guardar();
    const ab = $$('details').map(x => x.open); pintar(); $$('details').forEach((x, i) => x.open = ab[i]);
    $(`[data-a="campo"][data-c="${c}"][data-v="${d.v}"]`)?.focus({ preventScroll: true });
  },
  // qué toca cada día
  dia: d => verDia(+d.v, d.l), moverDia: d => { verDia(+d.v); ($(`[data-a="moverDia"][data-n="${d.n}"]:not(:disabled)`) || $('[data-a="moverDia"]:not(:disabled)'))?.focus({ preventScroll: true }); }, verSemana: () => verSemana(), verMasa: () => verMasa(), lugarDia: d => { verDia(diaVer.t, d.v); $(`[data-a="lugarDia"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); },
  irHoy: () => { cerrarHoja(); vista = 'hoy'; pintar(true); },
  cambiarDias: () => { cerrarHoja(); vista = 'perfil'; pintar(true); const s = $('.dias').closest('details'); s.open = true; scrollTo(0, s.offsetTop - 12); },
  // hoy
  lugarHoy: d => { S.perfil.lugarHoy = d.v; guardar(); pintar(); },
  minutosHoy: d => { S.perfil.minutos = +d.v; guardar(); pintar(); },
  empezar: () => empezar(sesionHoy()),
  continuar: () => { activarAudio(); abrirEntreno(); pintar(true); },
  rapida: d => {
    const s = I.armarRapida(d.v, S.perfil, S.rapidas);
    hoja(`<h2>${s.nombre}</h2><p>Unos ${I.minutosDe(s.items)} minutos.</p><ul class="lista">${s.items.map(it => { const e = POR_ID[it.id]; return `<li class="fila"><span class="mini">${figura(e.anim, { sec: e.sec })}</span><span class="txt"><b>${esc(e.n)}</b><small>${meta(it)}</small></span></li>`; }).join('')}</ul><div class="pila pegada"><button class="btn grande" data-a="empezarRapida" data-v="${d.v}">Empezar</button></div>`);
  },
  empezarRapida: d => { const ir = () => empezar(I.armarRapida(d.v, S.perfil, S.rapidas)); S.activa ? confirmar('Ya tienes un entrenamiento en curso', `Si empiezas otro, se pierde lo que registraste en ${S.activa.nombre}.`, 'Empezar el nuevo', ir, true) : ir(); },
  detalle: d => verDetalle(d.v, d.i !== undefined ? +d.i : undefined),
  cambiarHoy: d => { const s = sesionHoy(); hojaCambio(s.items[d.i].id, s.items.map(x => x.id), 'elegirHoy', d.i, true); },
  elegirHoy: d => {
    const s = sesionHoy(), it = s.items[d.i], siempre = $('#siempre')?.checked;
    s.items[d.i] = itemDe(POR_ID[d.v], { ...it, descarga: s.descarga });
    if (siempre && it.de) { S.perfil.cambios[`${lugarHoy()}:${it.de}`] = d.v; sesionHoy().items = s.items; /* conserva los demás ajustes del día */ }
    guardar(); cerrarHoja(); pintar(); aviso(`Cambiado por ${POR_ID[d.v].n.toLowerCase()}.`);
  },
  quitarHoy: d => { const s = sesionHoy(); if (s.items.filter(x => x.tipo === 'fuerza').length < 2 && s.items[d.i].tipo === 'fuerza') return aviso('Es el único ejercicio que queda. Cámbialo por otro.'); s.items.splice(d.i, 1); guardar(); cerrarHoja(); pintar(); },
  agregarHoy: d => {
    const s = sesionHoy(); if (s.items.some(x => x.id === d.v)) return aviso('Ya está en la sesión de hoy.');
    const i = s.items.findIndex(x => x.tipo === 'estirar'), it = itemDe(POR_ID[d.v]); s.items.splice(i < 0 ? s.items.length : i, 0, it); guardar(); cerrarHoja(); aviso('Agregado a la sesión de hoy.');
  },
  vetar: d => { const v = S.perfil.vetados; S.perfil.vetados = v.includes(d.v) ? v.filter(x => x !== d.v) : [...v, d.v]; guardar(); cerrarHoja(); pintar(); aviso(v.includes(d.v) ? 'Volveré a proponerlo.' : 'No lo propondré más. Puedes cambiarlo en Perfil.'); },
  filtro: d => { filtro[d.c] = filtro[d.c] === d.v ? '' : d.v; const x = $$('.chips').map(c => c.scrollLeft); pintar(); $$('.chips').forEach((c, i) => c.scrollLeft = x[i]); },
  // entrenamiento
  serieLista, seguir: () => { activarAudio(); finDescanso(false); }, finalizar,
  iniciarReloj: () => { activarAudio(); reloj(3); },
  paso: d => {
    leerCampos(); const a = A(), e = POR_ID[actual().id], s = +d.v;
    if (d.c === 'peso') { const p = saltoPeso(e), v = aVer(a.w), n = s > 0 ? Math.floor(v / p + 1e-6) * p + p : Math.ceil(v / p - 1e-6) * p - p; a.w = aKg(Math.max(0, n)); $('#peso').value = num(aVer(a.w)); }
    else { a.r = Math.max(0, a.r + s); $('#reps').value = a.r; }
    $('#discos').textContent = textoDiscos(e); vibra(10);
  },
  mas: () => { const a = A(); a.fin += 15000; a.total = Math.max(a.total, (a.fin - Date.now()) / 1000); latido(); },
  menos: () => { A().fin -= 15000; latido(); },
  pausa: () => { const a = A(); if (a.pausa) { a.prep = 0; a.fin = Date.now() + a.pausa; a.pausa = 0; } else { a.pausa = Math.min(a.fin - Date.now(), a.total * 1000); } guardar(); pintar(); },
  terminarReloj: () => { const a = A(), q = a.pausa || a.fin - Date.now(); finReloj(Math.max(0, a.total - Math.min(a.total, q / 1000))); },
  saltarBloque: () => { const a = A(), t = actual().tipo; let i = a.i; while (a.items[i]?.tipo === t) i++; irA(i); },
  saltar: () => { const a = A(); a.i >= a.items.length - 1 ? finalizar() : irA(a.i + 1); },
  esfuerzo: d => { actual().esfuerzo = d.v; $$('[data-a="esfuerzo"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); guardar(); },
  dolio: () => confirmar('¿Qué tipo de dolor fue?', 'Si fue cansancio o ardor en el músculo, es normal. Si fue punzante, en una articulación o con hormigueo, para ese ejercicio. Puedo dejar de proponerlo. Si es dolor en el pecho o te falta el aire, detente y busca ayuda médica ya.', 'Fue dolor: no proponerlo más', () => { const id = actual().id; actual().esfuerzo = 'duro'; if (!S.perfil.vetados.includes(id)) S.perfil.vetados = [...S.perfil.vetados, id]; guardar(); pintar(); aviso('No lo propondré más. Si el dolor sigue, consulta a un médico.'); }),
  corregir: () => { const a = A(), it = actual(), l = it.logs.pop(); a.fase = 'serie'; a.cambia = false; if (l?.r) { a.w = l.w; a.r = l.r; } guardar(); pintar(true); },
  cambiarEntreno: () => { const a = A(), it = actual(); if (it.logs.length) return aviso('Ya registraste series aquí. Salta el ejercicio para pasar al siguiente.'); hojaCambio(it.id, a.items.map(x => x.id), 'elegirEntreno', a.i, false); },
  elegirEntreno: d => { const a = A(); a.items[a.i] = { ...itemDe(POR_ID[d.v], { ...actual(), descarga: a.descarga }), logs: [] }; cerrarHoja(); irA(a.i); },
  voz: () => { const a = A(); a.voz = !a.voz; if (!a.voz) window.speechSynthesis?.cancel(); guardar(); if (a.fase === 'serie') leerCampos(); pintar(); if (a.voz) di('Voz activada'); },
  minimizar: () => { if (A().fase === 'serie') leerCampos(); salirEntreno(); },
  listaSesion: () => {
    if (A().fase === 'serie') leerCampos();
    hoja(`<h2>${esc(A().nombre)}</h2><p>Toca un ejercicio para ir directo a él.</p><ul class="lista">${A().items.map((it, i) => { const e = POR_ID[it.id]; return `<li><button class="fila ${i === A().i ? 'aqui' : ''}" data-a="saltarA" data-i="${i}"><span class="mini">${figura(e.anim, { sec: e.sec })}</span><span class="txt"><b>${esc(e.n)}</b><small>${it.logs.length ? `${it.logs.length} de ${it.sets} series` : meta(it)}</small></span>${it.logs.length >= it.sets ? ico('ok') : ''}</button></li>`; }).join('')}</ul><div class="pila"><button class="btn" data-a="terminarYa">Terminar aquí y guardar</button><button class="btn texto peligro-txt" data-a="anular">Anular entrenamiento</button></div>`);
  },
  saltarA: d => { const i = +d.i, it = A().items[i]; cerrarHoja(); if (it.tipo === 'fuerza' && it.logs.length >= it.sets) return aviso('Ese ejercicio ya está completo.'); irA(i); },
  terminarYa: () => { cerrarHoja(); finalizar(); },
  anular: () => {
    if (enEntreno && A().fase === 'serie') leerCampos();
    const n = seriesHechas(); pendiente = () => { S.activa = null; if (enEntreno) salirEntreno(); else { guardar(); pintar(true); } aviso('Entrenamiento anulado.'); };
    hoja(`<h2>¿Anular este entrenamiento?</h2><p>${n ? `Se ${n === 1 ? 'borra la serie que registraste' : `borran las ${n} series que registraste`} en ${esc(A().nombre)} y no ganas monedas por ${n === 1 ? 'ella' : 'ellas'}.` : 'No registraste series, así que no pierdes nada.'} Tu historial no cambia y esta rutina te sigue tocando.</p>
      <div class="pila"><button class="btn peligro" data-a="confirmado">Sí, anular</button>${n && enEntreno ? '<button class="btn suave" data-a="terminarYa">Terminar y guardar lo que hice</button>' : ''}<button class="btn suave" data-a="cerrar">${enEntreno ? 'Seguir entrenando' : 'No anular'}</button></div>`);
  },
  cerrarFin: () => { S.activa = null; salirEntreno(); },
  // progreso y perfil
  verCuerpo: () => { vista = 'progreso'; semCuerpo = 0; zonaVer = ''; pintar(true); },
  zona: d => { zonaVer = zonaVer === d.v ? '' : d.v; refrescaCuerpo(true); const n = $('.nav-sem'); if (zonaVer && n.getBoundingClientRect().top < 0) n.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); $(`[data-a="zona"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); },
  semCuerpo: d => { semCuerpo = Math.max(0, semCuerpo + +d.v); refrescaCuerpo(false); },
  verSesion: d => verSesion(d.v),
  borrarSesion: d => confirmar('¿Borrar esta sesión?', `Desaparece de tu historial y de tus gráficos${monedasDeSesion(d.v) ? `, y se descuentan las ${monedasDeSesion(d.v)} monedas que te dio` : ''}. No se puede deshacer.`, 'Borrar', () => { S.avatar.monedas = Math.max(0, S.avatar.monedas - monedasDeSesion(d.v)); S.historial = S.historial.filter(h => h.id !== +d.v); guardar(); pintar(); aviso('Sesión borrada.'); }, true),
  unidad: d => {
    if (!S.perfil) { const a = $('#altura').value, k = parseFloat($('#kgCuerpo').value.replace(',', '.')); if (k > 0 && !(Math.abs(k - aVer(borrador.kg || 0)) < 0.01)) borrador.kg = aKg(k); S.ajustes.unidad = d.v; borrador.pesoBarra = d.v === 'lb' ? 45 / LB : 20; pintar(); $('#altura').value = a; return; }
    S.ajustes.unidad = d.v; if ([undefined, 20, 45 / LB].some(x => x === S.perfil.pesoBarra)) S.perfil.pesoBarra = d.v === 'lb' ? 45 / LB : 20; guardar(); ACC.repintar(); },
  ajVoz: d => { S.ajustes.voz = d.v; guardar(); ACC.repintar(); },
  repintar: () => { const ab = $$('details').map(x => x.open); pintar(); $$('details').forEach((x, i) => x.open = ab[i]); },
  instalar: async () => { const p = promptInstalar; promptInstalar = null; await p?.prompt(); pintar(); },
  ocultarInstalar: () => { S.ajustes.ocultarInstalar = true; guardar(); pintar(); aviso('Encuentras las instrucciones en Perfil.'); },
  exportar, importar: () => $('#archivo').click(),
  resumen: async () => { try { await navigator.clipboard.writeText(resumen()); aviso('Resumen copiado. Pégalo en tu chat conmigo.'); } catch { hoja(`<h2>Resumen</h2><p>Mantén presionado el texto para copiarlo.</p><textarea readonly rows="12">${esc(resumen())}</textarea>`); } },
  borrarTodo: () => confirmar('¿Borrar todo?', 'Se eliminan tu perfil, tu historial, tus registros de peso, tu avatar y sus monedas de este celular. No se puede deshacer. Guarda una copia antes si la quieres conservar.', 'Borrar todo', () => { S = conAvatar(structuredClone(NUEVO)); borrador = { ...borrador, nombre: '', dias: [1, 3, 5], equipo: [], molestias: [], vetados: [], cambios: {}, alerta: false, pesoBarra: undefined, altura: undefined, kg: undefined }; paso = 0; vista = 'hoy'; guardar(); pintar(true); }, true),
  actualizar: () => location.reload(),
};

document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) ACC[b.dataset.a]?.(b.dataset, b); });
document.addEventListener('pointerdown', tocarGrafico);
document.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons) tocarGrafico(ev); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && hojaAbierta) cerrarHoja(); if (ev.key === 'Enter' && ev.target.id === 'nombre') ACC.sigue(); });
document.addEventListener('focusin', ev => { if (['peso', 'reps'].includes(ev.target.id)) ev.target.select(); });
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'buscar') { filtro.q = t.value; $('#resultados').innerHTML = listaEj(); }
  if (t.id === 'buscarGuia') { qGuia = t.value; $('#resGuia').innerHTML = htmlGuia(); }
  if (t.id === 'peso') { leerCampos(); $('#discos').textContent = textoDiscos(POR_ID[actual().id]); }
});
document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.id === 'ejProg') { ejProg = t.value; pintar(); }
  if (t.id === 'nombrePerfil') { S.perfil.nombre = t.value.trim(); guardar(); }
  if (t.id === 'sonido') { S.ajustes.sonido = t.checked; guardar(); }
  if (t.id === 'pesoBarra') { const v = parseFloat(t.value.replace(',', '.')); if (v >= 0 && v < 100) { S.perfil.pesoBarra = aKg(v); guardar(); aviso('Peso de la barra guardado.'); } }
  if (t.id === 'archivo' && t.files[0]) {
    let d = null; try { d = validar(JSON.parse(await t.files[0].text())); } catch { /* se avisa abajo */ }
    t.value = '';
    if (!d) return aviso('Ese archivo no es una copia de esta app. Busca uno que empiece con "entrenamientos".');
    const usar = () => { S = conAvatar(conKg(d)); vista = 'hoy'; if (guardar()) aviso(`Copia recuperada: ${plural(d.historial.length, 'sesión', 'sesiones')}.`); pintar(true); };
    S.perfil ? confirmar('¿Reemplazar tus datos?', `La copia tiene ${plural(d.historial.length, 'sesión', 'sesiones')}. Lo que hay ahora en este celular se reemplaza.`, 'Reemplazar', usar, true) : usar();
  }
});
document.addEventListener('submit', ev => {
  const f = ev.target.dataset.f; if (!f) return; ev.preventDefault();
  if (f === 'medidas') {
    const n = k => parseFloat($(`#m-${k}`).value.replace(',', '.')), m = { t: Date.now() }, kg = aKg(n('kg'));
    if (!(kg >= 30 && kg <= 300)) { $('#m-kg').focus(); return aviso(`Escribe tu peso en ${esLb() ? 'libras' : 'kilos'}, solo el número.`); }
    m.kg = kg;
    for (const k in CAMPOS) if ($(`#m-${k}`).value.trim()) { const v = n(k); if (!(v >= 15 && v <= 220)) { $(`#m-${k}`).focus(); return aviso(`Revisa ${CAMPOS[k].toLowerCase()}: va en centímetros.`); } m[k] = v; }
    const r = S.perfil.reto; r.medidas = [...(r.medidas || []).filter(x => !mismoDia(x.t, m.t)), m]; anotarPeso(kg); guardar(); cerrarHoja(); pintar(); return aviso('Medidas guardadas.');
  }
  if (f === 'cuerpo') { const c = leerCuerpo(); if (!c) return; S.perfil.altura = c.altura; if (Math.abs(c.kg - (S.perfil.kg || 0)) > 0.15) anotarPeso(c.kg); guardar(); document.activeElement?.blur(); pintar(); return aviso(vista === 'hoy' ? 'Listo. El peso sugerido sale al lado de cada ejercicio.' : 'Listo. Actualicé tus pesos para empezar.'); }
  const v = parseFloat($('#pesoCorp').value.replace(',', '.')), kg = aKg(v);
  if (!(kg >= 25 && kg <= 350)) return aviso(`Escribe tu peso en ${esLb() ? 'libras' : 'kilos'}, solo el número.`);
  anotarPeso(kg); guardar(); pintar(); aviso('Peso guardado.');
});
addEventListener('popstate', () => {
  if (ignorarPop) { ignorarPop--; return; }
  if (hojaAbierta) return cerrarHoja(true);
  if (vista === 'avatar' && !enEntreno) { vista = vistaAntes; prueba = {}; return pintar(true); }
  if (enEntreno) { if (A()?.fase === 'fin') S.activa = null; else if (A()?.fase === 'serie') leerCampos(); salirEntreno(true); }
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (enEntreno && A()?.fase !== 'fin') pantallaEncendida(true); latido(); if (!enEntreno && !hojaAbierta && S.perfil && vista === 'hoy') pintar(); } else if (enEntreno) { if (A()?.fase === 'serie') leerCampos(); guardar(); } });
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); promptInstalar = ev; if (!enEntreno && !hojaAbierta && S.perfil) pintar(); });

/* ========== sin internet ========== */
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  const habia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia) aviso('Hay una versión nueva de la app.', { a: 'actualizar', t: 'Actualizar' }); });
  navigator.serviceWorker.ready.then(() => { offline = true; if (vista === 'perfil' && !enEntreno && !hojaAbierta) ACC.repintar(); });
}
if (S.activa?.fase === 'fin') S.activa = null;
pintar();
