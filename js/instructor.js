// El instructor: arma la rutina, decide series, repeticiones, descansos y cuándo subir el peso.
// Es lógica pura (sin pantalla ni internet) para poder probarla por separado.
import { EJERCICIOS, POR_ID, EQUIPO_CASA, tipoCarga, asistida } from './ejercicios.js';
import { pintados } from './figura.js';

const EQ_GYM = ['mancuernas', 'banda', 'barraDom', 'kettlebell', 'banco', 'barra', 'rack', 'polea', 'maquina', 'cardioMaq'];
// Lo que se ve en las fotos de su gym (máquinas, poleas, racks y bancos). En el gym se prefieren estos.
export const MI_GYM = new Set(['prensa', 'prensa-sentado', 'hack', 'ext-cuad', 'curl-fem', 'curl-fem-sentado', 'aductora', 'abductora', 'gluteo-maq', 'hip-thrust-maq',
  'ext-espalda-maq', 'sent-barra', 'sent-frontal', 'press-banca', 'press-inclinado-barra', 'press-maq', 'peck-deck', 'cruce-polea', 'press-hombro-maq', 'pajaros-maq',
  'remo-maq', 'remo-polea', 'jalon-pecho', 'jalon-cerrado', 'dominadas-asistida', 'fondos-asistidos', 'curl-maq', 'curl-polea', 'triceps-maq', 'triceps-polea',
  'face-pull', 'elev-lateral-polea', 'pallof', 'crunch-polea', 'rodillas-silla', 'caminadora', 'eliptica']);
// En el gym no se proponen las versiones pensadas para la casa: hay bancos y poleas para hacerlo mejor
const SOLO_CASA = new Set(['press-piso', 'sent-silla', 'sent-mochila', 'curl-desliz', 'flex-pared', 'flex-rodillas', 'flex-mochila', 'press-botellas', 'elev-lateral-casa',
  'angeles', 'remo-mesa', 'remo-toalla', 'remo-mochila', 'jalon-piso', 'superman', 'curl-mochila', 'fondos-silla', 'flex-cerrada-mesa']);

export const OBJETIVOS = {
  musculo: { n: 'Ganar músculo', d: 'Más volumen, pesos medios' },
  fuerza:  { n: 'Ser más fuerte', d: 'Pesos altos, descansos largos' },
  grasa:   { n: 'Bajar grasa', d: 'Fuerza más cardio, ritmo ágil' },
  salud:   { n: 'Salud y energía', d: 'Cuerpo completo, sin excesos' },
};
export const NIVELES = {
  1: { n: 'Recién empiezo', d: 'Menos de 6 meses entrenando' },
  2: { n: 'Ya tengo base', d: 'De 6 meses a 2 años' },
  3: { n: 'Nivel avanzado', d: 'Más de 2 años constante' },
};
export const MOLESTIAS = { rodilla: 'Rodilla', espalda: 'Espalda baja', hombro: 'Hombro', muneca: 'Muñeca' };

// El género propone un punto de partida (zona y pesos iniciales); la zona siempre se puede cambiar.
export const GENEROS = {
  mujer: { n: 'Mujer', enfoque: 'gluteos' },
  hombre: { n: 'Hombre', enfoque: 'atleta' },
  nodecir: { n: 'Prefiero no decirlo', enfoque: 'equilibrado' },
};
export const ENFOQUES = {
  atleta: { n: 'Cuerpo atlético en V', d: 'Hombros anchos, espalda en V, pecho alto, brazos y abdomen marcado', solo: 'hombre' },
  equilibrado: { n: 'Todo por igual', d: 'El mismo trabajo para todo el cuerpo' },
  gluteos: { n: 'Glúteos y piernas', d: 'Más cadera, glúteos y parte de atrás' },
  torso:   { n: 'Pecho, hombros y brazos', d: 'Más empuje y hombro lateral' },
  espalda: { n: 'Espalda y postura', d: 'Más jalones y hombro posterior' },
  abdomen: { n: 'Abdomen', d: 'Más fuerza en el centro del cuerpo' },
};
// El cuerpo atlético solo se ofrece a los hombres
export const enfoquesPara = genero => Object.fromEntries(Object.entries(ENFOQUES).filter(([, x]) => genero === 'hombre' ? x.solo === genero : !x.solo));
export const esAtleta = p => p.enfoque === 'atleta' && p.genero === 'hombre';
// Los ejercicios que más ayudan a ese físico y cuánto se prefieren. Pecho alto: press inclinado (el pecho superior crece más que con el plano).
// Espalda en V: jalones y dominadas. Bíceps y tríceps: los que los trabajan estirados. Abdomen: con carga, para que se marque.
const CLAVE_ATLETA = { 'press-inclinado': 3, 'press-inclinado-barra': 2.5, 'jalon-pecho': 2, dominadas: 2.5, 'dominadas-asistida': 1, 'pullover-polea': 0.5, 'elev-lateral-polea': 1, 'elev-lateral': 1.5, 'curl-inclinado': 3, 'curl-martillo': 1,
  'triceps-polea-alta': 3, 'ext-triceps': 1.5, 'crunch-polea': 4, 'rodillas-silla': 3, 'rodillas-colgado': 3, 'elev-piernas': 2, rueda: 1 };
const DESDE_CERO = new Set(['press-inclinado', 'elev-lateral-polea', 'crunch-polea']); // con poco peso los puede hacer quien recién empieza
const DE_ATLETA = new Set(['curl-inclinado', 'triceps-polea-alta', 'pullover-polea']); // en los demás planes quedan como reemplazo
// Qué patrones se agregan o se adelantan. Primero busca por sesión y luego por zona. Nunca se agrega algo que ya
// toca el día anterior o el siguiente (ver vecinos): por eso la zona elegida crece dentro de sus propios días.
const ENFASIS = {
  gluteos: { todo: ['gluteo', 'femoral'], abajo: ['gluteo', 'gluteo'], arriba: [], gluteos: [] },
  torso:   { todo: ['lateral', 'triceps'], cuerpo1: ['apertura', 'triceps'], cuerpo3: ['lateral', 'apertura'], arriba: ['lateral', 'triceps'], abajo: [], pechoEspalda: ['apertura'], pechoTriceps: ['apertura', 'lateral'], hombrosPecho: ['lateral', 'apertura'], torsoBrazos: ['lateral', 'biceps'], espaldaBiceps: ['biceps'], espaldaBrazos: ['biceps'] },
  atleta:  { todo: ['lateral', 'jalonV'], cuerpo1: ['apertura', 'lateral'], cuerpo2: ['jalonV', 'posterior'], cuerpo3: ['lateral', 'jalonV'], arriba: ['lateral', 'jalonV'], abajo: ['core'], pechoEspalda: ['jalonV', 'lateral', 'apertura'], torsoBrazos: ['lateral', 'empujeH'], pechoTriceps: ['lateral', 'apertura'], hombrosPecho: ['lateral', 'empujeH'], espaldaBiceps: ['jalonV', 'biceps'], espaldaBrazos: ['jalonV', 'biceps'] },
  espalda: { todo: ['jalonV', 'posterior'], cuerpo2: ['jalonH', 'posterior'], arriba: ['posterior', 'jalonH'], abajo: [], pechoTriceps: [], hombrosPecho: [] },
  abdomen: { todo: ['core', 'core'], arriba: ['core', 'core'], abajo: ['core', 'core'] },
};
const OTRA_ZONA = { gluteos: 'arriba', torso: 'abajo', espalda: 'abajo', atleta: 'abajo' };

// Cada día tiene una parte protagonista. Los repartos son ruedas: ningún músculo grande cae en dos rutinas vecinas (tampoco
// la última con la primera), así que da igual en qué día empiece la persona o si falta uno: nunca le toca lo mismo dos días seguidos.
const SESIONES = {
  cuerpo1: { n: 'Piernas y pecho', todo: true, zona: 'todo', s: ['sentadilla', 'empujeH', 'jalonH', 'femoral', 'apertura', 'core', 'triceps', 'pantorrilla'] },
  cuerpo2: { n: 'Espalda y glúteos', todo: true, zona: 'todo', s: ['bisagra', 'jalonV', 'empujeH', 'gluteo', 'jalonH', 'core', 'biceps', 'posterior'] },
  cuerpo3: { n: 'Hombros, brazos y piernas', todo: true, zona: 'todo', s: ['sentadilla', 'empujeV', 'jalonH', 'zancada', 'lateral', 'biceps', 'triceps', 'cuadriceps'] },
  pechoEspalda: { n: 'Pecho y espalda', zona: 'arriba', s: ['empujeH', 'jalonH', 'empujeH', 'jalonV', 'triceps', 'lateral', 'biceps', 'posterior'] },
  torsoBrazos: { n: 'Espalda, hombros y brazos', zona: 'arriba', s: ['jalonV', 'empujeV', 'jalonH', 'empujeH', 'biceps', 'triceps', 'lateral', 'posterior'] },
  piernas: { n: 'Piernas', zona: 'abajo', s: ['sentadilla', 'femoral', 'zancada', 'cuadriceps', 'pantorrilla', 'core', 'gluteo', 'aductor'] },
  piernasB: { n: 'Piernas y abdomen', zona: 'abajo', s: ['bisagra', 'sentadilla', 'femoral', 'core', 'cuadriceps', 'pantorrilla', 'gluteo', 'core'] },
  gluteosAbdomen: { n: 'Glúteos y abdomen', zona: 'abajo', s: ['bisagra', 'gluteo', 'core', 'zancada', 'femoral', 'pantorrilla', 'core', 'gluteo'] },
  pechoTriceps: { n: 'Pecho, hombros y tríceps', zona: 'arriba', s: ['empujeH', 'empujeH', 'lateral', 'triceps', 'apertura', 'empujeV', 'triceps'] },
  hombrosPecho: { n: 'Hombros, pecho y tríceps', zona: 'arriba', s: ['empujeV', 'empujeH', 'lateral', 'apertura', 'triceps', 'empujeH', 'triceps'] },
  espaldaBiceps: { n: 'Espalda y bíceps', zona: 'arriba', s: ['jalonV', 'jalonH', 'posterior', 'biceps', 'jalonH', 'biceps'] },
  espaldaBrazos: { n: 'Espalda, hombro posterior y bíceps', zona: 'arriba', s: ['jalonH', 'jalonV', 'biceps', 'posterior', 'jalonV', 'biceps'] },
  hombrosBrazos: { n: 'Hombros y brazos', zona: 'arriba', s: ['empujeV', 'jalonV', 'lateral', 'biceps', 'triceps', 'posterior', 'biceps', 'triceps'] },
  gluteos: { n: 'Glúteos y piernas', zona: 'abajo', s: ['gluteo', 'bisagra', 'zancada', 'gluteo', 'femoral', 'core', 'gluteo'] },
  suave: { n: 'Día suave', suave: true, zona: 'todo', s: ['core', 'pantorrilla', 'core'] },
};
// Los músculos que mandan ese día (el personaje los pinta de azul)
export const MANDA = {
  cuerpo1: ['pecho', 'cuadriceps', 'femoral', 'pantorrillas'],
  cuerpo2: ['espalda', 'alta', 'baja', 'gluteos'],
  cuerpo3: ['hombros', 'biceps', 'triceps', 'antebrazos', 'cuadriceps'],
  espaldaBiceps: ['espalda', 'alta', 'biceps', 'antebrazos'], espaldaBrazos: ['espalda', 'alta', 'biceps', 'antebrazos'], // el hombro de atrás ayuda; no es el del día de empuje
};
const CUERPO = ['cuerpo1', 'cuerpo2', 'cuerpo3'], MITADES = ['pechoEspalda', 'piernas', 'torsoBrazos', 'gluteosAbdomen'];
const SEIS = ['pechoTriceps', 'espaldaBiceps', 'piernas', 'hombrosPecho', 'espaldaBrazos', 'gluteosAbdomen'];
const REPARTO = {
  1: CUERPO, 2: CUERPO, 3: CUERPO,
  4: MITADES, // dos días de torso y dos de piernas: todo dos veces por semana
  5: ['pechoEspalda', 'piernas', 'pechoTriceps', 'espaldaBiceps', 'gluteosAbdomen'], // cada músculo dos veces
  6: SEIS, 7: [...SEIS, 'suave'], // siete días fuertes seguidos no dejan recuperarse: el último es suave
};
// Con 5 días o más, quien prioriza glúteos los trabaja un día sí y uno no. Con 5 días la rueda de seis sigue la semana siguiente
const GLU = ['gluteos', 'pechoEspalda', 'piernas', 'hombrosBrazos', 'gluteosAbdomen', 'espaldaBiceps'];
const REPARTO_GLUTEOS = { 5: GLU, 6: GLU, 7: [...GLU, 'suave'] };
// Qué parte del cuerpo carga cada patrón. El abdomen y las pantorrillas se recuperan rápido y no cuentan
const PARTE = {
  empujeH: 'pecho', apertura: 'pecho', empujeV: 'hombros', lateral: 'hombros', posterior: 'posterior', jalonH: 'espalda', jalonV: 'espalda', biceps: 'biceps', triceps: 'triceps',
  sentadilla: 'piernas', zancada: 'piernas', cuadriceps: 'piernas', femoral: 'piernas', bisagra: 'piernas', gluteo: 'piernas', aductor: 'piernas',
};
const partesDe = l => new Set(l.map(s => PARTE[s]).filter(Boolean));
function vecinos(reparto, clave) { // lo que ya se trabaja en la rutina anterior y en la siguiente
  const i = reparto.indexOf(clave), n = reparto.length;
  return SESIONES[clave].todo || n < 2 ? new Set() : partesDe([reparto[(i + n - 1) % n], reparto[(i + 1) % n]].flatMap(c => SESIONES[c].s));
}
const PRINCIPAL = new Set(['sentadilla', 'bisagra', 'empujeH', 'empujeV', 'jalonH', 'jalonV', 'zancada']);
const RESPALDO = { // si no hay equipo para un patrón, cuál lo reemplaza
  femoral: ['bisagra', 'gluteo'], cuadriceps: ['sentadilla', 'zancada'], apertura: ['empujeH'], lateral: ['empujeV'],
  posterior: ['jalonH'], jalonV: ['jalonH'], empujeV: ['lateral', 'empujeH'], bisagra: ['gluteo', 'femoral'],
  sentadilla: ['gluteo'], zancada: ['gluteo'], aductor: ['zancada'], triceps: ['empujeH'], empujeH: ['empujeV'], jalonH: ['jalonV'], biceps: ['jalonH'],
};
const COMPLEMENTO = {
  arriba: ['posterior', 'lateral', 'biceps', 'triceps', 'apertura', 'jalonV', 'core'],
  abajo: ['pantorrilla', 'core', 'femoral', 'cuadriceps', 'gluteo', 'aductor'],
  todo: ['femoral', 'pantorrilla', 'posterior', 'gluteo', 'biceps', 'triceps', 'core'],
};
const NOMBRE_PATRON = {
  sentadilla: 'Sentadilla', bisagra: 'Cadera y parte de atrás', zancada: 'Una pierna', gluteo: 'Glúteos', femoral: 'Isquiotibiales',
  cuadriceps: 'Cuádriceps', aductor: 'Muslo interno', pantorrilla: 'Pantorrillas', empujeH: 'Empuje al frente', empujeV: 'Empuje hacia arriba', jalonH: 'Jalón al cuerpo',
  jalonV: 'Jalón desde arriba', apertura: 'Pecho', lateral: 'Hombro lateral', posterior: 'Hombro posterior', biceps: 'Bíceps',
  triceps: 'Tríceps', core: 'Abdomen', cardio: 'Cardio', calentar: 'Calentamiento', estirar: 'Estiramiento',
};
export const nombrePatron = s => NOMBRE_PATRON[s] || s;

/* ---------- equipo y selección ---------- */
export function equipoDisponible(perfil, lugar) {
  return lugar === 'gym' ? EQ_GYM : (perfil.equipo || []).filter(x => EQUIPO_CASA.includes(x));
}
export function puedeHacer(e, equipo, perfil) {
  return e.eq.every(x => equipo.includes(x))
    && !e.evita.some(m => (perfil.molestias || []).includes(m))
    && !(perfil.vetados || []).includes(e.id);
}
function puntaje(e, perfil, lugar) {
  let p = e.pref || 0;
  if (e.id === 'caminata-granjero') p -= 2;                  // trabaja más el agarre que el abdomen: queda para variar
  const abdomen = e.slot === 'core';                        // el abdomen se entrena igual de bien sin equipo
  if (e.eq.length && !abdomen) p += lugar === 'gym' ? 4 : 3; // aprovecha el equipo que hay
  if (!abdomen && lugar === 'gym' && perfil.nivel === 1 && (e.eq.includes('maquina') || e.eq.includes('polea'))) p += 1.5;
  if (lugar === 'gym' && e.eq.length === 1 && e.eq[0] === 'banda') p -= 3;  // en el gym hay mejores opciones
  if (lugar === 'casa' && e.eq.length === 1 && e.eq[0] === 'banda') p -= 0.8; // con mancuernas es más fácil medir el avance
  if (perfil.objetivo === 'fuerza' && e.eq.includes('barra')) p += 3;
  if (lugar === 'gym' && MI_GYM.has(e.id)) p += 1;                                        // está en su gym
  else if (lugar === 'gym' && e.eq.some(x => x === 'maquina' || x === 'cardioMaq')) p -= 1; // máquina que no vi en sus fotos
  const atleta = esAtleta(perfil);
  if (atleta) p += CLAVE_ATLETA[e.id] || 0; else if (DE_ATLETA.has(e.id)) p -= 20;
  if (!(atleta && DESDE_CERO.has(e.id))) p -= Math.abs(perfil.nivel - e.nivel) * 1.2;
  if (e.seg && e.slot !== 'core' && e.slot !== 'cardio') p -= 2;
  return p;
}
export function candidatos(slot, perfil, lugar, usados = []) {
  const eq = equipoDisponible(perfil, lugar);
  return EJERCICIOS
    .filter(e => e.slot === slot && (e.nivel <= perfil.nivel || esAtleta(perfil) && DESDE_CERO.has(e.id)) && !usados.includes(e.id) && puedeHacer(e, eq, perfil) && !(lugar === 'gym' && (e.eq.includes('banda') || SOLO_CASA.has(e.id))))
    .map(e => ({ e, p: puntaje(e, perfil, lugar) }))
    .sort((a, b) => b.p - a.p || a.e.id.localeCompare(b.e.id))
    .map(x => x.e);
}
// Reemplazos para cuando la máquina está ocupada o algo no gusta
export function alternativas(ejId, perfil, lugar, usados = []) {
  const e = POR_ID[ejId];
  const propios = candidatos(e.slot, perfil, lugar, [...usados, ejId]);
  const extra = (RESPALDO[e.slot] || []).flatMap(s => candidatos(s, perfil, lugar, [...usados, ejId]).slice(0, 2));
  return [...propios, ...extra].slice(0, 10);
}
// Elige el ejercicio de un patrón. usos: cuántas veces salió ya esta semana; lo repetido pierde puntos para que cada día sea distinto
const LIGEROS = new Set(['abductora', 'aductora', 'abduccion-banda', 'patada-gluteo', 'hiperext', 'ext-espalda-maq', 'flex-pared']); // buenos para completar, no para abrir la sesión
// Casi el mismo movimiento con otro equipo: no van en la misma sesión si hay otra opción
const IGUALES = [['pallof', 'pallof-banda'], ['press-maq', 'press-banda'], ['remo-polea', 'remo-maq', 'remo-banda'], ['elev-lateral', 'elev-lateral-polea', 'elev-lateral-casa', 'elev-lateral-banda'], ['sent-goblet', 'sent-kettle', 'sent-mochila'], ['curl-fem', 'curl-fem-banda'], ['pantorrilla', 'pantorrilla-manc', 'pantorrilla-maq'], ['triceps-polea', 'triceps-maq', 'triceps-banda'], ['curl-manc', 'curl-maq', 'curl-polea', 'curl-banda', 'curl-barra', 'curl-mochila'], ['jalon-pecho', 'jalon-banda', 'jalon-cerrado'], ['abductora', 'abduccion-banda'], ['rdl-mancuernas', 'rdl-barra'], ['remo-manc', 'remo-mochila'], ['puente', 'hip-thrust-m', 'hip-thrust', 'hip-thrust-maq'], ['hiperext', 'ext-espalda-maq'], ['prensa', 'prensa-sentado'], ['dominadas-banda', 'dominadas-asistida'], ['fondos-par', 'fondos-asistidos'], ['rodillas-colgado', 'rodillas-silla']];
const familia = {}; IGUALES.forEach((l, i) => l.forEach(id => { familia[id] = i; }));
function elegir(slot, perfil, lugar, usados, turno, usos = {}, principal = false) {
  // reemplazos elegidos con la versión anterior (lugar:patrón:turno): se siguen prefiriendo
  const antes = new Set(Object.entries(perfil.cambios || {}).filter(([k]) => k.startsWith(`${lugar}:${slot}:`)).map(([, v]) => v));
  // Espalda en V sin polea ni barra: un remo con peso construye más que un ejercicio en el piso
  const piso = slot === 'jalonV' && esAtleta(perfil) && !candidatos(slot, perfil, lugar).some(e => e.eq.length);
  for (const l of piso ? [['jalonH'], [slot]] : [[slot], RESPALDO[slot] || []]) {
    const c = l.flatMap(s => candidatos(s, perfil, lugar, usados)).map((e, i) => ({ e, i, p: puntaje(e, perfil, lugar) + (antes.has(e.id) ? 2 : 0) - 4.2 * (usos[e.id] || 0) - (principal && LIGEROS.has(e.id) ? 3 : 0) - (familia[e.id] !== undefined && usados.some(u => familia[u] === familia[e.id]) ? 2.6 : 0) })).sort((a, b) => b.p - a.p || a.i - b.i);
    if (c.length) { const top = c.filter(x => c[0].p - x.p <= 1.5).slice(0, 4); return top[turno % top.length].e; } // rota solo entre los que están casi empatados
  }
  return null;
}
// "Usar siempre este reemplazo": donde tocaba un ejercicio, va el que la persona prefirió
function preferido(e, perfil, lugar, usados) {
  const x = POR_ID[(perfil.cambios || {})[`${lugar}:${e.id}`]];
  return x && !usados.includes(x.id) && puedeHacer(x, equipoDisponible(perfil, lugar), perfil) ? x : e;
}

/* ---------- series, repeticiones, descanso ---------- */
export function semanaDelPlan(perfil, ahora = Date.now()) {
  return Math.max(0, Math.floor((ahora - (perfil.inicio || ahora)) / 6048e5));
}
// En el reto hay una sola semana suave, la 8, y solo para quien ya tiene base: parar no da más músculo, pero alivia articulaciones
export const esDescarga = (perfil, ahora) => { const s = semanaReto(perfil, ahora); return perfil.nivel > 1 && (s ? s === 8 : semanaDelPlan(perfil, ahora) % 6 === 5); };

/* ---------- reto de 3 meses ---------- */
// perfil.reto = { inicio, meta, ajuste, dias: { 'aaaa-mm-dd': ['prot', ...] }, medidas: [{ t, kg, cintura, ... }], antes }
export const SEMANAS_RETO = 12;
export const METAS = {
  subir:  { n: 'Ganar músculo', d: 'Comes un poco más de lo que gastas. Ideal si eres delgado o tienes peso normal.', prot: 1.8, pasos: 7000, cardio: 0 },
  marcar: { n: 'Bajar grasa y marcar', d: 'Comes un poco menos y cuidas el músculo con pesas y proteína. Ideal si te sobra grasa.', prot: 2.2, pasos: 8000, cardio: 2 },
  ambas:  { n: 'Las dos cosas a la vez', d: 'El peso casi no cambia, pero la cintura baja y el músculo sube. Funciona mejor si recién empiezas o vuelves.', prot: 2, pasos: 8000, cardio: 1 },
};
export const ETAPAS = [
  { n: 'Base', de: 1, a: 4, d: 'Aprendes la técnica y tomas ritmo. Los pesos suben casi cada semana.' },
  { n: 'Volumen', de: 5, a: 8, d: 'Más series para cada músculo. Es la etapa que más construye.' },
  { n: 'Intensidad', de: 9, a: 12, d: 'Más peso y menos repeticiones en los ejercicios principales. La última serie de los ejercicios pequeños va al límite.' },
];
const dia0 = t => new Date(t).setHours(0, 0, 0, 0);
export const diaReto = (perfil, ahora = Date.now()) => perfil.reto ? Math.round((dia0(ahora) - dia0(perfil.reto.inicio)) / 864e5) + 1 : 0;
// 1 a 12 durante el reto; 0 si no hay reto o ya terminó
export function semanaReto(perfil, ahora = Date.now()) { const s = Math.ceil(diaReto(perfil, ahora) / 7); return s >= 1 && s <= SEMANAS_RETO ? s : 0; }
export const retoTerminado = (perfil, ahora) => diaReto(perfil, ahora) > SEMANAS_RETO * 7;
export const etapaDe = (perfil, ahora) => { const s = semanaReto(perfil, ahora); return s ? Math.ceil(s / 4) : 0; };
export const conEtapa = (perfil, ahora) => perfil.reto ? { ...perfil, etapa: etapaDe(perfil, ahora) } : perfil;
// Cuántas repeticiones dejar sin hacer en esta serie. '' = fuera del reto
export function reserva(perfil, e, ultima, ahora = Date.now()) {
  const n = etapaDe(perfil, ahora); if (!n || perfil.objetivo !== 'musculo' || perfil.alerta || !e.rep && e.seg) return '';
  if (esDescarga(perfil, ahora)) return 'deja 4 en reserva';
  if (n === 3 && ultima && AISLADO.has(e.slot)) return 'hasta el límite, con buena técnica';
  return `deja ${(perfil.nivel === 1 ? ['3', '2', '1 o 2'] : ['2', '1 o 2', '1'])[n - 1]} en reserva`;
}
const imc = p => p.kg > 0 && p.altura > 0 ? p.kg / (p.altura / 100) ** 2 : 0;
// Qué metas son sanas para esta persona
export function metasPara(perfil) {
  const i = imc(perfil), menor = perfil.edad > 0 && perfil.edad < 18;
  return Object.keys(METAS).filter(k => k === 'subir' || (k === 'ambas' ? !i || i >= 18.5 : !menor && (!i || i >= 21)));
}
export const metaSugerida = perfil => { const i = imc(perfil), l = metasPara(perfil), m = i >= 28 ? 'marcar' : i >= 25 ? 'ambas' : 'subir'; return l.includes(m) ? m : l.at(-1); };
// Calorías y macros de partida (Mifflin-St Jeor por la actividad). null si faltan datos o es menor de edad
export function comida(perfil) {
  const { kg, altura, edad, reto } = perfil, m = METAS[reto?.meta]; if (!m || !(kg > 0 && altura > 0 && edad >= 18)) return null;
  const sexo = { hombre: 5, mujer: -161 }[perfil.genero] ?? -78, basal = 10 * kg + 6.25 * altura - 5 * edad + sexo;
  const gasto = basal * (1.3 + 0.05 * Math.min(6, (perfil.dias || []).length)), cambio = { subir: Math.min(400, gasto * 0.12), marcar: -Math.min(500, gasto * 0.2), ambas: -gasto * 0.05 }[reto.meta];
  // El gasto es un cálculo y puede fallar: si la balanza no se mueve se corrige hasta 300 más, pero nunca por debajo de lo que el cuerpo gasta en reposo
  const kcal = Math.ceil(Math.max(basal, gasto + cambio + Math.max(-300, Math.min(600, reto.ajuste || 0))) / 50) * 50, util = pesoUtil(perfil);
  const prot = Math.round(util * m.prot / 5) * 5, grasa = Math.round(util * 0.8 / 5) * 5, carbo = Math.max(100, Math.round((kcal - prot * 4 - grasa * 9) / 4 / 5) * 5);
  return { kcal, prot, grasa, carbo, basal: Math.round(basal), gasto: Math.round(gasto) };
}
// Cuánto conviene que cambie el peso por semana, en %
export const ritmoMeta = (perfil, ahora) => ({ marcar: [-0.8, -0.4], ambas: [-0.3, 0.15] })[semanaReto(perfil, ahora) ? perfil.reto.meta : ''] || (perfil.nivel === 3 ? [0.1, 0.25] : [0.25, 0.5]);
// % por semana que cambia el peso en el reto. Después de cada ajuste se cuentan solo los pesos nuevos: hacen falta otras dos semanas
export const ritmoReto = (perfil, pesos, ahora = Date.now()) => { const desde = dia0(Math.max(perfil.reto?.inicio || 0, perfil.reto?.ajustado || 0)); return ritmoPeso(pesos.filter(p => p.t >= desde), ahora); };
// Calorías que conviene sumar (+) o quitar (-). 0 = va bien o ya está en el límite sano, null = faltan datos
export function ajusteComida(perfil, pesos, ahora = Date.now()) {
  const c = comida(perfil), v = ritmoReto(perfil, pesos, ahora); if (!c || v === null) return null;
  const [a, b] = ritmoMeta(perfil, ahora), margen = 0.1, da = v < a - margen ? 150 : v > b + margen ? -150 : 0; if (!da) return 0;
  const otra = comida({ ...perfil, reto: { ...perfil.reto, ajuste: (perfil.reto.ajuste || 0) + da } });
  return da > 0 ? (otra.kcal > c.kcal ? da : 0) : otra.kcal < c.kcal ? da : 0;
}
export const HABITOS = { prot: 'Llegué a mi proteína', sue: 'Dormí 7 horas o más', pas: 'Caminé mis pasos' };
export const claveDia = t => { const f = new Date(t); return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; };
// Cumplimiento de una semana del reto: entrenos y hábitos valen lo mismo que los días que ya pasaron
export function cumplimiento(perfil, historial, semana = semanaReto(perfil), ahora = Date.now()) {
  const f0 = new Date(dia0(perfil.reto.inicio)); f0.setDate(f0.getDate() + (semana - 1) * 7);
  const dias = Array.from({ length: 7 }, (_, i) => { const f = new Date(f0); f.setDate(f.getDate() + i); return f.getTime(); }), van = dias.filter(d => d <= ahora);
  const entreno = new Set(historial.filter(h => !h.rapida).map(h => claveDia(h.fecha))), marca = d => perfil.reto.dias?.[claveDia(d)] || [];
  const plan = (perfil.dias || []).length, hechos = dias.filter(d => entreno.has(claveDia(d))).length;
  const cardio = historial.filter(h => h.clave === 'rapida:hiit' && dias.some(d => claveDia(d) === claveDia(h.fecha))).length;
  const debia = van.filter(d => perfil.dias.includes(new Date(d).getDay()) && (d < dia0(ahora) || entreno.has(claveDia(d)))).length;
  // el día de hoy cuenta solo por lo que ya marcó: todavía no termina
  const hab = Object.keys(HABITOS).map(k => { const n = van.filter(d => marca(d).includes(k)).length, de = van.filter(d => d < dia0(ahora) || marca(d).includes(k)).length; return de ? n / de : null; }).filter(x => x !== null);
  const partes = [...(debia ? [Math.min(1, hechos / debia)] : []), ...hab], pct = partes.length ? Math.round(partes.reduce((a, x) => a + x, 0) / partes.length * 100) : null;
  return { dias, plan, hechos, cardio, pct };
}
// Fuerza del inicio del reto contra la última vez, de mayor a menor cambio
export function fuerzaReto(historial, inicio) {
  const h = historial.filter(x => x.fecha >= inicio), ids = [...new Set(h.flatMap(x => x.items.map(i => i.id)))].filter(id => POR_ID[id]);
  return ids.map(id => ({ id, s: serieRM(h, id) })).filter(x => x.s.length > 1 && x.s.at(-1).t - x.s[0].t > 6 * 864e5).map(({ id, s }) => ({ id, a: s[0].v, b: s.at(-1).v, pct: Math.round((s.at(-1).v / s[0].v - 1) * 100) })).sort((x, y) => y.pct - x.pct);
}
// Se mide al empezar y al cerrar cada etapa. Devuelve true si toca medirse
export function tocaMedirse(perfil, ahora = Date.now()) {
  const d = diaReto(perfil, ahora), m = perfil.reto?.medidas || []; if (!d) return false;
  const corte = d >= 82 ? 82 : d >= 55 ? 55 : d >= 27 ? 27 : 0; if (!corte) return !m.length;
  return !m.some(x => diaReto(perfil, x.t) >= corte - 3);
}

export function dosis(e, perfil, descarga = false) {
  const fuerte = PRINCIPAL.has(e.slot), cargable = e.eq.some(x => ['barra', 'mancuernas', 'maquina', 'polea', 'kettlebell'].includes(x));
  const n = perfil.nivel;
  let sets, rep, desc;
  switch (perfil.objetivo) {
    case 'fuerza':
      if (fuerte && cargable) { sets = n === 1 ? 3 : 4; rep = n === 1 ? [6, 8] : e.eq.includes('barra') ? [4, 6] : [6, 10]; desc = n === 1 ? 120 : 165; }
      else { sets = 3; rep = [8, 12]; desc = 90; }
      break;
    case 'grasa': sets = 3; rep = fuerte ? [10, 12] : [12, 15]; desc = fuerte ? 60 : 45; break;
    case 'salud': sets = n === 1 ? 2 : 3; rep = [10, 12]; desc = 60; break;
    default: sets = fuerte && n > 1 ? 4 : 3; rep = fuerte ? [8, 12] : [10, 15]; desc = fuerte ? 90 : 75; // menos de 60 s entre series rinde un poco menos para el músculo
  }
  if (perfil.objetivo === 'musculo' && !descarga) {
    if (perfil.etapa === 2) sets = 4;
    if (perfil.etapa === 3 && fuerte && cargable) { rep = [6, 10]; desc = perfil.minutos > 45 ? 120 : 90; }
  }
  if (!cargable && fuerte) rep = [8, 15];
  if (['pantorrilla', 'gluteo'].includes(e.slot) && !e.eq.includes('barra')) rep = [12, 20];
  if (e.slot === 'core') { rep = [10, 15]; desc = 45; sets = Math.min(sets, 3); }
  if (e.slot === 'cardio') { sets = e.unaSerie ? 1 : 3; desc = 30; }
  if (e.reps) rep = e.reps;
  if (descarga && !e.unaSerie) sets = Math.max(2, sets - 1);
  return { sets, rep, seg: e.seg || 0, desc };
}
const preparar = e => e.unaSerie ? 60 : (tipoCarga(e) === 'barra' ? 60 : 30);
export function segundosDe(it) {
  const e = POR_ID[it.id], lados = e.uni ? 2 : 1;
  const trabajo = it.seg ? it.seg * lados : ((it.rep[0] + it.rep[1]) / 2) * 3 * lados;
  if (it.tipo !== 'fuerza') return trabajo + 8;
  return preparar(e) + it.sets * trabajo + (it.sets - 0.5) * it.desc;
}
export const minutosDe = items => Math.round(items.reduce((a, it) => a + segundosDe(it), 0) / 60);

/* ---------- sesión del día ---------- */
const haySeguidos = dias => dias.some(d => dias.includes((d + 1) % 7)); // el sábado y el domingo también son vecinos
export function repartoDe(perfil) {
  const dias = perfil.dias || [1, 3, 5], n = Math.max(1, dias.length), hombre = perfil.genero === 'hombre';
  let r = (perfil.enfoque === 'gluteos' && REPARTO_GLUTEOS[n]) || REPARTO[n];
  // Cuerpo completo solo sirve si hay descanso entre medio. Si no, un día arriba y uno abajo. En hombres, también con 3 días
  // separados: caben más series por músculo en cada sesión y el pecho no sale en dos entrenamientos seguidos.
  if (r === CUERPO && n > 1 && (haySeguidos(dias) || (hombre && n === 3))) r = MITADES;
  return hombre && perfil.enfoque !== 'gluteos' ? r.map(c => c === 'gluteosAbdomen' ? 'piernasB' : c) : r;
}
// Al cambiar de plan (o tras una actualización) la fila puede quedar en algo que se acaba de entrenar: avanza hasta la primera rutina que no lo repita
export function alinear(perfil, indice, historial, ahora = Date.now()) {
  const reparto = repartoDe(perfil), u = [...historial].reverse().find(h => !h.rapida && h.items?.length);
  if (!u || ahora - u.fecha > 2.5 * 864e5 || SESIONES[reparto[0]].todo) return indice;
  const hecho = partesDe(u.items.filter(i => i.logs?.length).map(i => POR_ID[i.id]?.slot)), choques = k => [...partesDe(SESIONES[reparto[(indice + k) % reparto.length]].s)].filter(x => hecho.has(x)).length;
  let mejor = 0; for (let k = 1; k < reparto.length; k++) if (choques(k) < choques(mejor)) mejor = k;
  return indice + mejor;
}
// Orden de patrones del día: los de la zona elegida entran temprano, después de los primeros principales
export function patronesDe(clave, perfil, corto = false) {
  const { s, zona, suave } = SESIONES[clave], en = suave ? null : ENFASIS[perfil.enfoque], l = [...s];
  const ajena = OTRA_ZONA[perfil.enfoque] === zona, muchos = (perfil.dias || []).length >= 5;
  let extra = en?.[clave] ?? en?.[zona] ?? [];
  if (muchos && ajena) extra = [];                                  // ya se trabaja lo suficiente en sus propios días
  if (muchos && perfil.enfoque === 'abdomen') extra = extra.slice(0, 1);
  if (muchos && perfil.enfoque === 'atleta' && clave === 'pechoEspalda') extra = extra.filter(x => x !== 'apertura'); // con 5 días o más el pecho ya tiene otro día
  const cerca = vecinos(repartoDe(perfil), clave); extra = extra.filter(x => !cerca.has(PARTE[x]));
  const desde = !corto && (perfil.enfoque === 'abdomen' || ajena) ? 3 : 2;
  extra.forEach((x, i) => {
    const pos = desde + i * 2, j = l.indexOf(x, pos);
    if (j >= 0) l.splice(j, 1);
    l.splice(pos, 0, x);
  });
  // Con pocos días, la zona elegida no puede dejar fuera el abdomen
  const c = l.indexOf('core'); if (zona === 'todo' && c > 4) l.splice(4, 0, ...l.splice(c, 1));
  return { lista: l, foco: new Set(extra), masSeries: perfil.nivel > 1 && !ajena && perfil.enfoque !== 'abdomen' };
}

// Calentamiento y estiramiento: los de la zona del día, rotando para que no sean siempre los mismos
function movilidad(slot, zona, perfil, cuantos, vuelta) {
  const l = EJERCICIOS.filter(e => e.slot === slot && puedeHacer(e, [], perfil)), marcha = l.filter(e => e.id === 'c-marcha'), de = z => l.filter(e => e.zona === z && e.id !== 'c-marcha');
  const a = de('arriba'), b = de('abajo'), t = de('todo'), mezcla = b.flatMap((e, i) => a[i] ? [e, a[i]] : [e]).concat(a.slice(b.length));
  const pool = zona === 'todo' ? [...mezcla, ...t] : [...de(zona), ...t], n = Math.min(cuantos - marcha.length, pool.length), ini = pool.length ? vuelta * n % pool.length : 0;
  return [...marcha, ...[...pool.slice(ini), ...pool.slice(0, ini)].slice(0, n)];
}
const itemMov = (e, tipo) => ({ id: e.id, tipo, sets: 1, rep: null, seg: e.seg, desc: 0 });

// Arma la vuelta completa (una sesión de cada tipo) en orden, para que cada día sepa qué salió en los anteriores y no lo repita
const vueltas = new Map();
export function armarSesion(perfil, { lugar, minutos, indice = 0, ahora = Date.now() }) {
  perfil = { ...conEtapa(perfil, ahora), minutos };
  // Durante el reto los ejercicios principales no cambian: así se compara la fuerza del inicio con la del final
  const t0 = perfil.etapa ? perfil.reto.inicio : ahora;
  const reparto = repartoDe(perfil), pos = indice % reparto.length, x = { lugar, minutos, vuelta: Math.floor(indice / reparto.length), descarga: esDescarga(perfil, ahora), bloque: Math.floor(semanaDelPlan(perfil, t0) / 6) };
  const k = JSON.stringify([x, perfil.etapa, perfil.objetivo, perfil.nivel, reparto, perfil.enfoque, perfil.genero, perfil.dias?.length, perfil.equipo, perfil.molestias, perfil.vetados, perfil.cambios]);
  if (!vueltas.has(k)) {
    if (vueltas.size > 11) vueltas.delete(vueltas.keys().next().value);
    // Los dos primeros ejercicios de cada día son los principales: se mantienen 6 semanas para poder subir de peso
    const usos = {}, principales = reparto.map(c => { const u = []; return patronesDe(c, perfil, minutos <= 30).lista.slice(0, 2).map(s => { const e = elegir(s, perfil, lugar, u, x.bloque, usos, true); if (e) { u.push(e.id); usos[e.id] = (usos[e.id] || 0) + 1; } return e; }); });
    vueltas.set(k, { hechas: [], usos, principales });
  }
  const v = vueltas.get(k); while (v.hechas.length <= pos) v.hechas.push(unaSesion(perfil, reparto, v.hechas.length, x, v));
  const s = v.hechas[pos]; return { ...s, items: s.items.map(it => ({ ...it })) };
}
function unaSesion(perfil, reparto, pos, { lugar, minutos, vuelta, descarga, bloque }, { usos, principales }) {
  const clave = reparto[pos], ses = SESIONES[clave], indice = vuelta * reparto.length + pos;
  const corto = minutos <= 25;
  const cal = movilidad('calentar', ses.zona, perfil, corto ? 2 : 4, indice).map(e => itemMov(e, 'calentar'));
  const est = movilidad('estirar', ses.zona, perfil, corto ? 1 : 3, indice).map(e => itemMov(e, 'estirar'));
  const quiereCardio = ses.suave || perfil.objetivo === 'grasa' || (perfil.objetivo === 'salud' && minutos >= 30);

  let cardio = null;
  if (quiereCardio) {
    const c = candidatos('cardio', perfil, lugar);
    const cortos = c.filter(e => minutos >= 40 || !e.unaSerie), buenos = cortos.length ? cortos : c;
    const e = buenos[(indice + bloque) % Math.max(1, Math.min(3, buenos.length))];
    if (e) cardio = { id: e.id, tipo: 'fuerza', slot: 'cardio', ...dosis(e, perfil, descarga) };
  }
  const tope = minutos * 60 + (perfil.etapa === 2 && minutos >= 45 && !descarga ? 480 : 0); // la etapa de volumen necesita unos minutos más
  const fijos = [...cal, ...est, ...(cardio ? [cardio] : [])].reduce((a, it) => a + segundosDe(it), 0);
  const { lista, foco, masSeries } = patronesDe(clave, perfil, minutos <= 30);
  const fuerza = [], usados = [], visto = {}; let puestos = 0;
  let total = fijos;
  // Un ejercicio de abdomen por día basta (dos en el día de glúteos y abdomen, o si es la zona elegida)
  const abdomenDoble = esAtleta(perfil) && ses.zona === 'abajo' && (perfil.dias || []).length < 5, maxE = esAtleta(perfil) && ses.zona === 'abajo' ? 7 : 9; // las piernas se entrenan bien, sin que se lleven el plan
  const maxCore = ses.suave || clave === 'gluteosAbdomen' || perfil.enfoque === 'abdomen' || abdomenDoble ? 2 : 1;
  // Series directas por músculo en una sesión: pasado cierto punto, las que sobran cansan más de lo que construyen
  const cupo = {}, grupo = s => PARTE[s] === 'piernas' ? s : PARTE[s] || s, tope1 = s => Math.min(12, (perfil.etapa === 2 ? 2 : 0) + topeBase(s)), topeBase = s => ({ biceps: 6, triceps: 6, hombros: perfil.nivel === 1 ? 6 : 8, posterior: perfil.nivel === 1 ? 3 : 4 })[grupo(s)] ?? (perfil.nivel === 1 ? 8 : 10) + ((foco.has(s) || esAtleta(perfil) && ['pecho', 'espalda'].includes(PARTE[s])) && (perfil.dias || []).length < 6 ? 2 : 0), libre = s => tope1(s) - (cupo[grupo(s)] || 0);
  const cerca = vecinos(reparto, clave);
  const agregar = (slot, estricto) => {
    if (slot === 'core' && (visto.core || 0) >= maxCore) return;
    const n = visto[slot] = (visto[slot] || 0) + 1, fijo = puestos < 2 && !estricto ? principales[pos][puestos] : null; puestos++;
    // los demás ejercicios cambian en cada vuelta
    const original = fijo && !usados.includes(fijo.id) ? fijo : elegir(slot, perfil, lugar, usados, bloque + vuelta + n, usos);
    if (!original) return;
    const e = preferido(original, perfil, lugar, usados), it = { id: e.id, tipo: 'fuerza', slot, de: original.id, ...dosis(e, perfil, descarga) };
    if (esAtleta(perfil) && ses.zona === 'arriba' && fuerza.length < 2 && perfil.objetivo === 'musculo' && !descarga) it.sets = Math.max(it.sets, 4); // lo que da la forma no se queda corto
    if (ses.suave) it.sets = Math.min(it.sets, 2);
    if (corto && it.sets > 2) it.sets = fuerza.length < 1 ? 3 : 2;
    // Con 45 minutos o menos, 4 series solo en los dos principales: así alcanza el tiempo para los demás músculos
    if (perfil.objetivo === 'musculo' && minutos <= 45 && fuerza.length >= 2) it.sets = Math.min(it.sets, 3);
    const cabe = libre(original.slot); if (fuerza.length >= 3 && cabe < 2) return;
    if (fuerza.length >= 3) it.sets = Math.min(it.sets, cabe);
    let s = segundosDe(it);
    if (total + s > tope + 90 && (estricto || fuerza.length >= 3)) { // prueba con una serie menos antes de descartarlo
      if (it.sets > 2) { it.sets--; s = segundosDe(it); }
      if (total + s > tope + 90) return;
    }
    total += s; usados.push(e.id); fuerza.push(it); cupo[grupo(original.slot)] = (cupo[grupo(original.slot)] || 0) + it.sets; if (original !== fijo) usos[original.id] = (usos[original.id] || 0) + 1;
  };
  const c1 = lista.indexOf('core'), orden = abdomenDoble ? lista.filter((s, i) => s !== 'core' || i === c1).flatMap((s, i) => i === 5 ? ['core', s] : [s]) : lista;
  for (const slot of orden) if (fuerza.length < Math.min(8, maxE)) agregar(slot);
  // Los tres primeros entran siempre: si la sesión se pasó, recorta series empezando por el último
  for (let v = 0; v < 3 && total > tope + 120; v++) for (const it of [...fuerza].reverse()) {
    if (total <= tope + 120 || it.sets <= 2) continue;
    total -= segundosDe(it); it.sets--; total += segundosDe(it);
  }
  while (total > tope + 240 && fuerza.length > 2) total -= segundosDe(fuerza.pop());
  // Si sobra tiempo: una serie más en los principales y luego ejercicios de complemento
  if (!descarga && !ses.suave) for (const it of [...fuerza].sort((a, b) => foco.has(b.slot) - foco.has(a.slot))) { // la zona elegida va primero
    if (!(PRINCIPAL.has(it.slot) || (masSeries && foco.has(it.slot))) || it.sets >= 4 + (perfil.nivel > 1 && PRINCIPAL.has(it.slot)) || libre(it.slot) < 1 || (maxE < 9 && PARTE[it.slot] === 'piernas')) continue;
    const mas = segundosDe({ ...it, sets: it.sets + 1 }) - segundosDe(it);
    if (total + mas <= tope - 60) { it.sets++; total += mas; cupo[grupo(it.slot)] = (cupo[grupo(it.slot)] || 0) + 1; }
  }
  for (const slot of [...(perfil.enfoque === 'abdomen' ? [] : foco), ...COMPLEMENTO[ses.zona]]) if (!ses.suave && tope - total > 300 && fuerza.length < maxE && !cerca.has(PARTE[slot])) agregar(slot, true);
  return { clave, nombre: ses.n, todo: !!ses.todo, suave: !!ses.suave, lugar, minutos, descarga, items: [...cal, ...fuerza, ...(cardio ? [cardio] : []), ...est] };
}

/* ---------- cuerpo atlético: lo que cuenta para esa forma ---------- */
export const PARTES_ATLETA = {
  hombros: { n: 'Hombros', z: ['hombros'], s: ['lateral', 'empujeV', 'posterior'], d: 'Son los que más ensanchan. El costado del hombro trabaja poco en los press de pecho, por eso tiene sus elevaciones aparte.' },
  espalda: { n: 'Espalda', z: ['espalda'], s: ['jalonV', 'jalonH'], d: 'Los lados de la espalda hacen la V y que la cintura se vea más angosta. Se trabajan con jalones, dominadas y remos.' },
  pecho: { n: 'Pecho', z: ['pecho'], s: ['empujeH', 'apertura'], d: 'El press inclinado llena la parte alta, cerca de la clavícula. El press plano y las aperturas completan el resto.' },
  brazos: { n: 'Brazos', z: ['biceps', 'triceps'], s: ['biceps', 'triceps'], d: 'El tríceps es la mayor parte del brazo. El curl inclinado y el tríceps sobre la cabeza trabajan el músculo estirado.' },
  abdomen: { n: 'Abdomen', z: ['abdomen'], s: ['core'], d: 'Se entrena con peso, como cualquier músculo, para que los cuadros sean más gruesos. Que se vean depende de tener poca grasa.' },
};
// Series por semana y ejercicios de cada parte según su propio plan (promedio de una vuelta completa)
export function planAtleta(perfil, lugar, indice = 0, ahora = Date.now()) {
  const n = repartoDe(perfil).length, ini = Math.floor(indice / n) * n, dias = (perfil.dias || []).length;
  const it = Array.from({ length: n }, (_, i) => armarSesion(perfil, { lugar, minutos: perfil.minutos, indice: ini + i, ahora })).flatMap(s => s.items.filter(i => i.tipo === 'fuerza'));
  const w = trabajo([{ fecha: 1, items: it.map(i => ({ ...i, logs: Array(i.sets).fill({}) })) }]);
  return Object.fromEntries(Object.entries(PARTES_ATLETA).map(([k, p]) => [k, { series: Math.round(p.z.reduce((a, z) => a + w[z].series, 0) * dias / n),
    ids: [...new Set(it.filter(i => p.s.includes(POR_ID[i.id].slot)).map(i => i.id))].sort((a, b) => (CLAVE_ATLETA[b] || 0) - (CLAVE_ATLETA[a] || 0)) }]));
}

/* ---------- qué toca cada día ---------- */
// Los próximos 7 días (desde mañana si hoy ya entrenó). Las rutinas van en fila: si falta un día, la suya pasa al siguiente.
export function agenda(dias, indice, { hecho = false, ahora = Date.now() } = {}) {
  let n = indice;
  return Array.from({ length: 7 }, (_, i) => {
    const f = new Date(ahora); f.setDate(f.getDate() + i + (hecho ? 1 : 0));
    const toca = dias.includes(f.getDay());
    return { t: f.getTime(), d: f.getDay(), toca, indice: toca ? n++ : null };
  });
}

// Qué días y con cuántas series directas trabaja cada parte. sesiones = [{ d, items }]
export function frecuencia(sesiones) {
  const r = Object.fromEntries(['pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'piernas'].map(k => [k, { dias: [], series: 0 }]));
  for (const { d, items } of sesiones) for (const it of items) {
    const x = it.tipo === 'fuerza' && r[PARTE[POR_ID[it.id].slot]]; if (!x) continue;
    x.series += it.sets; if (!x.dias.includes(d)) x.dias.push(d);
  }
  return r;
}

/* ---------- sesiones rápidas ---------- */
export const RAPIDAS = {
  express: { n: 'Express 15 minutos', d: 'Cuerpo completo, sin equipo' },
  hiit:    { n: 'Cardio por intervalos', d: '30 segundos fuerte, 30 suave' },
  abdomen: { n: 'Abdomen', d: 'Corto y sin equipo' },
  movil:   { n: 'Movilidad y estirar', d: 'Para días de descanso' },
};
export function armarRapida(tipo, perfil, giro = 0) {
  const rota = (slot, n) => {
    const c = candidatos(slot, perfil, 'casa').filter(e => !e.eq.length);
    return Array.from({ length: Math.min(n, c.length) }, (_, i) => c[(giro + i) % c.length]);
  };
  const cal = n => movilidad('calentar', 'todo', perfil, n).map(e => itemMov(e, 'calentar'));
  const est = n => movilidad('estirar', 'todo', perfil, n).map(e => itemMov(e, 'estirar'));
  const it = (e, o) => ({ id: e.id, tipo: 'fuerza', slot: e.slot, ...dosis(e, perfil), ...o });
  let items;
  if (tipo === 'express') items = [...cal(2), ...['sentadilla', 'empujeH', 'gluteo', 'jalonH', 'core'].flatMap(s => rota(s, 1)).map(e => it(e, { sets: 2, desc: 30 })), ...est(1)];
  else if (tipo === 'hiit') items = [...cal(3), ...rota('cardio', 5).map(e => it(e, { sets: 3, seg: 30, desc: 30 })), ...est(2)];
  else if (tipo === 'abdomen') items = [...cal(1), ...rota('core', 4).map(e => it(e, { sets: 2, desc: 30 })), ...est(1)];
  else items = [...cal(4), ...EJERCICIOS.filter(e => e.slot === 'estirar' && puedeHacer(e, [], perfil)).map(e => itemMov(e, 'estirar'))];
  return { clave: 'rapida:' + tipo, nombre: RAPIDAS[tipo].n, lugar: 'casa', rapida: true, items };
}

/* ---------- progresión ---------- */
// Todo el peso se guarda en kg. historial = [{ fecha, items:[{ id, logs:[{ w, r, s }], esfuerzo }] }], del más antiguo al más nuevo.
// Peso de la primera vez en kg: [recién empieza, con base]. En promedio hay más diferencia arriba que en piernas.
const AISLADO = new Set(['lateral', 'posterior', 'biceps', 'triceps', 'apertura']);
const INICIAL = {
  mujer:  { mancuernas: { pierna: [6, 10], grande: [4, 6], aislado: [2, 4] }, maquina: { pierna: [15, 30], grande: [10, 20], aislado: [5, 10] }, mochila: { pierna: [3, 6], grande: [2, 4], aislado: [1, 3] } },
  hombre: { mancuernas: { pierna: [8, 14], grande: [6, 12], aislado: [4, 7] }, maquina: { pierna: [25, 40], grande: [15, 30], aislado: [10, 15] }, mochila: { pierna: [5, 8], grande: [3, 6], aislado: [2, 4] } },
};
const esPierna = e => e.g === 'piernas';
// Lo que levanta una vez una persona de referencia (hombre de 75 kg, mujer de 60 kg), por nivel: [empieza, con base, avanzado].
// Los tres primeros números son de hombre y los otros de mujer. En mancuernas es cada una. Redondeado de las tablas de Strength Level;
// donde no hay tabla (mochila, pesa rusa y algunas máquinas) es una estimación prudente a partir del ejercicio más parecido.
const FUERZA = {
  prensa: [100, 151, 216, 49, 87, 140], hack: [58, 95, 144, 24, 50, 87], 'prensa-sentado': [71, 113, 167, 39, 68, 107],
  'sent-goblet': [14, 25, 40, 10, 17, 26], 'sent-kettle': [14, 25, 40, 10, 17, 26], 'sent-mochila': [9, 14, 22, 6, 11, 16], 'sent-barra': [69, 94, 124, 32, 49, 72], 'sent-frontal': [54, 74, 98, 31, 44, 60],
  'hip-thrust': [50, 88, 139, 35, 63, 100], 'hip-thrust-m': [18, 30, 44, 14, 24, 34], 'hip-thrust-maq': [45, 80, 125, 32, 57, 90], 'gluteo-maq': [15, 28, 47, 10, 18, 30], abductora: [36, 60, 92, 26, 45, 69], aductora: [39, 65, 99, 22, 40, 64],
  'rdl-mancuernas': [17, 28, 41, 10, 17, 27], 'rdl-barra': [60, 85, 117, 31, 47, 67], 'peso-muerto': [82, 111, 146, 40, 60, 86], 'pm-kettle': [24, 36, 50, 16, 24, 34], swing: [14, 22, 32, 9, 14, 20], 'ext-espalda-maq': [42, 68, 103, 26, 43, 67],
  'zancada-manc': [9, 17, 28, 6, 11, 18], 'bulgara-manc': [9, 17, 28, 6, 11, 18], 'ext-cuad': [45, 69, 99, 22, 38, 59], 'curl-fem': [28, 43, 63, 15, 24, 36], 'curl-fem-sentado': [36, 55, 79, 19, 31, 47], 'pantorrilla-manc': [8, 19, 35, 5, 12, 21], 'pantorrilla-maq': [44, 82, 134, 21, 47, 84],
  'press-banca': [51, 70, 92, 19, 31, 47], 'press-manc': [17, 26, 37, 7, 12, 19], 'press-piso': [13, 21, 32, 7, 11, 17], 'press-inclinado': [15, 23, 33, 6, 11, 17], 'press-maq': [36, 57, 85, 11, 21, 36], 'press-inclinado-barra': [45, 61, 81, 14, 25, 39], 'press-botellas': [6, 10, 14, 3, 6, 9], 'flex-mochila': [5, 10, 16, 3, 7, 11],
  aperturas: [7, 14, 22, 4, 7, 11], 'cruce-polea': [7, 18, 34, 3, 9, 18], 'peck-deck': [30, 48, 70, 12, 21, 34],
  'press-hombro-manc': [14, 21, 29, 6, 10, 15], 'press-militar': [32, 44, 59, 15, 22, 31], 'press-hombro-maq': [26, 46, 71, 8, 17, 30], 'elev-lateral': [5, 9, 16, 3, 6, 9], 'elev-lateral-polea': [3, 8, 15, 2, 5, 10], 'elev-lateral-casa': [3, 6, 9, 2, 4, 6], pajaros: [5, 9, 16, 3, 5, 9], 'pajaros-maq': [27, 43, 63, 10, 18, 29], 'face-pull': [14, 27, 44, 10, 19, 32],
  'remo-manc': [17, 27, 40, 9, 14, 21], 'remo-barra': [44, 61, 83, 18, 29, 43], 'remo-polea': [44, 61, 83, 21, 32, 45], 'remo-maq': [43, 67, 98, 21, 34, 51], 'remo-mochila': [10, 17, 25, 6, 10, 15], 'jalon-pecho': [44, 61, 81, 23, 33, 46], 'jalon-cerrado': [48, 66, 86, 25, 35, 49], 'pullover-polea': [20, 32, 48, 9, 16, 26],
  'curl-manc': [8, 13, 21, 4, 7, 12], 'curl-martillo': [10, 15, 23, 5, 8, 12], 'curl-barra': [20, 31, 44, 8, 14, 23], 'curl-polea': [18, 31, 49, 7, 15, 24], 'curl-maq': [23, 37, 55, 8, 16, 26], 'curl-mochila': [7, 11, 16, 4, 6, 9], 'curl-inclinado': [7, 12, 19, 3, 6, 10],
  'ext-triceps': [8, 14, 22, 5, 8, 12], 'patada-triceps': [4, 8, 14, 2, 5, 8], 'triceps-polea': [20, 34, 53, 9, 17, 28], 'triceps-maq': [30, 48, 72, 14, 24, 39], 'triceps-polea-alta': [16, 28, 44, 7, 14, 23],
  pallof: [12, 20, 30, 8, 13, 20], 'crunch-polea': [24, 41, 65, 15, 29, 47],
  'dominadas-asistida': [44, 61, 81, 23, 33, 46], 'fondos-asistidos': [50, 72, 95, 25, 38, 55], // de su propio cuerpo; lo que falta lo pone la máquina
};
// El peso que cuenta para calcular la fuerza. La altura evita pasarse: lo que está por encima de lo habitual para esa altura suma solo una parte.
export function pesoUtil(perfil) {
  const { kg, altura } = perfil; if (!(kg > 0)) return 0;
  const tope = altura > 0 ? 25 * (altura / 100) ** 2 : perfil.genero === 'hombre' ? 79.5 : 63.6;
  return kg <= tope ? kg : altura > 0 ? tope + (kg - tope) * 0.4 : tope;
}
const PASO = { barra: () => 2.5, mancuernas: w => w < 10 ? 1 : 2, maquina: w => w < 20 ? 2.5 : 5, mochila: () => 1 };
// Peso de trabajo para la primera vez: deja unas 3 repeticiones de reserva y redondea hacia abajo. 0 = no se puede calcular
export function pesoCalculado(e, perfil, rep = dosis(e, perfil).rep) {
  const f = FUERZA[e.id], util = pesoUtil(perfil); if (!f || !util) return 0;
  const n = Math.min(3, Math.max(1, perfil.nivel || 1)) - 1;
  const uno = (i, ref) => f[i + n] * (util / ref) ** (util > ref ? 0.67 : 1), h = uno(0, 75), m = uno(3, 60);
  const max = perfil.genero === 'hombre' ? h : perfil.genero === 'mujer' ? m : (h + m) / 2, tipo = tipoCarga(e);
  const w = max / (1 + ((rep?.[0] || 10) + 3) / 30) * 0.9 * (perfil.alerta ? 0.7 : 1) * porEdad(perfil.edad) * (tipo === 'barra' && !n ? 0.85 : 1);
  if (asistida(e)) return Math.min(red5(perfil.kg * 0.85), Math.max(0, Math.ceil((perfil.kg - w) / 5) * 5));
  const p = PASO[tipo](w), min = tipo === 'maquina' ? 2.5 : tipo === 'barra' ? perfil.pesoBarra ?? 20 : 1;
  return Math.max(min, tipo === 'mochila' ? Math.min(15, Math.floor(w)) : Math.floor(w / p + 1e-6) * p);
}
// La fuerza baja con los años (tablas de Strength Level por edad)
const porEdad = a => !a || a < 45 ? (a && a < 18 ? 0.8 : 1) : Math.max(0.45, 1 - (a - 42) * 0.0145);
const red5 = x => Math.floor(x / 5) * 5;
// La barra sola ya pesa más de lo que conviene para empezar
export const barraPesada = (e, perfil, rep) => tipoCarga(e) === 'barra' && pesoUtil(perfil) > 0 && pesoCalculado(e, { ...perfil, pesoBarra: 0 }, rep) < (perfil.pesoBarra ?? 20) - 2.5;
export function pesoInicial(e, perfil, rep) {
  const tipo = tipoCarga(e), nuevo = perfil.nivel === 1;
  if (tipo !== 'corporal') { const w = pesoCalculado(e, perfil, rep); if (w || (asistida(e) && pesoUtil(perfil))) return w; }
  if (asistida(e)) return nuevo ? 40 : 30;
  if (tipo === 'corporal') return 0;
  if (tipo === 'barra') return perfil.pesoBarra ?? 20;
  const t = INICIAL[perfil.genero]?.[tipo];
  if (t) return t[esPierna(e) ? 'pierna' : AISLADO.has(e.slot) || e.slot === 'core' ? 'aislado' : 'grande'][nuevo ? 0 : 1];
  return { mancuernas: nuevo ? 4 : 8, maquina: nuevo ? 10 : 20, mochila: nuevo ? 2 : 5 }[tipo];
}
const SALTO = { barra: 2.5, mancuernas: 2, maquina: 2.5, mochila: 1, corporal: 0 };
export function ultimas(historial, id, n = 3) {
  const out = [];
  for (let i = historial.length - 1; i >= 0 && out.length < n; i--) {
    const it = historial[i].items.find(x => x.id === id && x.logs?.length);
    if (it) out.push({ ...it, fecha: historial[i].fecha, descarga: historial[i].descarga });
  }
  return out;
}
export const mejorSerie = (logs, menos = false) => logs.reduce((a, l) => (!a || (menos ? l.w < a.w : l.w > a.w) || (l.w === a.w && l.r > a.r)) ? l : a, null);
// Epley; más de 12 repeticiones deja de ser una estimación confiable
export const rm1 = (w, r) => !w || !r ? 0 : r === 1 ? w : w * (1 + Math.min(r, 12) / 30);

// Máquinas con ayuda: avanzar es quitar peso
function sugerirAyuda(it, prev, descarga) {
  const [min, max] = it.rep, datos = x => { const w = mejorSerie(x.logs, true).w || 0, l = x.logs.filter(q => (q.w || 0) === w); return { w, n: l.length, peor: Math.min(...l.map(q => q.r)) }; };
  const u = prev[0], { w, n, peor } = datos(u);
  if (descarga) return { w: w + 5, r: min, msg: 'Semana suave: un poco más de ayuda para recuperarte.' };
  if (w > 0 && u.esfuerzo !== 'duro' && peor >= min && (u.esfuerzo === 'facil' || (peor >= max && n >= Math.min(u.sets || it.sets, it.sets)))) return { w: Math.max(0, w - 5), r: min, sube: true, msg: 'Vas mejorando. Hoy usamos menos ayuda.' };
  if (prev.length >= 2 && peor < min && datos(prev[1]).peor < min) return { w: w + 5, r: min, msg: 'Dos sesiones sin llegar al mínimo. Hoy usamos un poco más de ayuda.' };
  return { w, r: Math.min(max, Math.max(min, peor + 1)), msg: w ? 'Misma ayuda que la última vez: busca una repetición más.' : 'Ya lo haces sin ayuda. Busca una repetición más.' };
}
// Durante la primera sesión de un ejercicio, corrige el cálculo con lo que de verdad levantó. null = el peso está bien
export function ajustar(e, l, rep, p, primera) {
  if (!l.w && !asistida(e)) return null;
  const poco = l.r < rep[0] - 1, mucho = l.r > rep[1] + 2; if (!poco && !mucho) return null;
  let d = p;
  if (primera && !asistida(e)) { const w = rm1(l.w, l.r) / (1 + (rep[0] + 3) / 30); d = Math.max(p, Math.min(Math.round(Math.abs(w - l.w) / p) * p, Math.floor(l.w * 0.3 / p) * p)); }
  const w = l.w + (mucho === asistida(e) ? -d : d);
  return w < 0 || (!w && !asistida(e)) ? null : { w, mucho };
}

export function sugerir(it, historial, perfil, descarga = false) {
  const e = POR_ID[it.id], tipo = tipoCarga(e), prev = ultimas(historial, it.id, 6).filter(x => !x.descarga);
  if (it.tipo !== 'fuerza') return { w: 0, r: 0, seg: it.seg, msg: '' };

  if (it.seg) {
    if (e.unaSerie || e.slot === 'cardio') return { w: 0, r: 0, seg: it.seg, msg: e.unaSerie ? 'Ritmo en el que todavía puedas hablar.' : 'Elige un ritmo que puedas sostener hasta el final.' };
    if (!prev.length) return { w: 0, r: 0, seg: it.seg, msg: 'Mantén la forma perfecta; si se rompe, para.' };
    const logrado = Math.min(...prev[0].logs.map(l => l.s || 0));
    if (logrado >= it.seg && prev[0].esfuerzo !== 'duro') {
      const s = Math.max(logrado, Math.min(90, logrado + 5));
      return { w: 0, r: 0, seg: s, sube: s > logrado, msg: s > logrado ? `La última vez aguantaste ${logrado} s. Hoy vamos por ${s}.` : 'Ya dominas este tiempo. Cámbialo por una versión más difícil.' };
    }
    const s = Math.max(10, logrado || it.seg);
    return { w: 0, r: 0, seg: s, msg: `Igual que la última vez: ${s} s bien hechos.` };
  }
  const [min, max] = it.rep;
  if (!prev.length) {
    const w = pesoInicial(e, perfil, it.rep), medido = pesoUtil(perfil) > 0 && FUERZA[e.id];
    return { w, r: min, nuevo: true, msg: tipo === 'corporal' ? 'Primera vez: para cuando sientas que podrías hacer 2 o 3 más.'
      : asistida(e) ? `${medido ? 'Ayuda calculada para tu cuerpo. ' : ''}En esta máquina, más peso es más ayuda: si no llegas a ${min}, súbelo.`
      : barraPesada(e, perfil, it.rep) ? 'La barra sola ya pesa más de lo que te conviene para empezar. Toca Cambiar y usa mancuernas o máquina.'
      : medido ? `Peso calculado para tu cuerpo. ${w >= 8 ? 'Prueba antes con la mitad. ' : ''}Si no llegas a ${min} repeticiones, bájalo.`
      : tipo === 'barra' ? 'Primera vez: solo la barra. Si te pesa mucho, cámbialo por mancuernas o máquina.' : 'Primera vez: empieza liviano. Termina sintiendo que podías hacer 2 o 3 más.' };
  }
  if (asistida(e)) return sugerirAyuda(it, prev, descarga);
  const u = prev[0], w = mejorSerie(u.logs).w || 0, deEse = u.logs.filter(l => (l.w || 0) === w), peor = Math.min(...deEse.map(l => l.r));
  // Con mancuernas livianas, 2 kg de golpe es demasiado salto para el tren superior
  const salto = tipo === 'mancuernas' && perfil.genero === 'mujer' && !esPierna(e) ? 1 : SALTO[tipo] * (tipo === 'barra' && ['sentadilla', 'bisagra', 'gluteo'].includes(e.slot) ? 2 : 1);
  const red = x => Math.max(0, Math.round(x * 2) / 2);
  if (descarga) return { w: red(w * 0.85), r: min, msg: 'Semana suave: menos esfuerzo para recuperarte y volver más fuerte.' };
  const completo = deEse.length >= Math.min(u.sets || it.sets, it.sets) && peor >= max;
  if (completo && u.esfuerzo !== 'duro') {
    if (!salto) return { w: 0, r: Math.min(peor + 1, 30), sube: true, msg: `Ya haces ${peor} por serie. Busca una más, o cámbialo por una versión más difícil.` };
    return { w: w + salto, r: min, sube: true, msg: 'Completaste todas las repeticiones. Hoy subimos el peso.' };
  }
  const fallo = x => { const b = mejorSerie(x.logs).w || 0; return Math.min(...x.logs.filter(l => (l.w || 0) === b).map(l => l.r)) < min; };
  if (salto && prev.length >= 2 && fallo(prev[0]) && fallo(prev[1])) return { w: red(w * 0.9), r: min, msg: 'Dos sesiones sin llegar al mínimo. Bajamos 10 % para retomar con buena técnica.' };
  if (u.esfuerzo === 'facil' && salto && peor >= min) return { w: w + salto, r: min, sube: true, msg: 'La última vez te resultó fácil. Sube un poco el peso.' };
  return { w, r: Math.min(max, Math.max(min, peor + 1)), msg: salto ? 'Mismo peso que la última vez: busca una repetición más.' : 'Busca una repetición más que la última vez.' };
}

/* ---------- discos por lado ---------- */
export function discosPorLado(total, barra, unidad = 'kg') {
  const juego = unidad === 'lb' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25];
  let r = (total - barra) / 2;
  const out = [];
  if (r < -0.01) return null;
  for (const d of juego) while (r >= d - 0.01) { out.push(d); r -= d; }
  return { discos: out, falta: Math.round(r * 2 * 100) / 100 };
}

/* ---------- resumen de progreso ---------- */
export const lunes = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
export function semanaPrevia(t, n = 1) { const d = new Date(lunes(t)); d.setDate(d.getDate() - 7 * n); return d.getTime(); }

export function racha(historial, meta, ahora = Date.now()) {
  const cuenta = {};
  historial.filter(h => h.clave !== 'rapida:movil').forEach(h => { const k = lunes(h.fecha); (cuenta[k] ||= new Set()).add(new Date(h.fecha).toDateString()); });
  const ok = k => (cuenta[k]?.size || 0) >= meta;
  let n = ok(lunes(ahora)) ? 1 : 0, k = semanaPrevia(ahora);
  while (ok(k)) { n++; k = semanaPrevia(k); }
  return n;
}
// Cuánto cambia el peso corporal por semana, en % del peso. Usa la recta de las últimas 5 semanas porque un solo día engaña (agua, sal, comida)
export function ritmoPeso(pesos, ahora = Date.now()) {
  const l = pesos.filter(p => ahora - p.t < 35 * 864e5 && p.kg > 0).sort((a, b) => a.t - b.t);
  if (l.length < 3 || l.at(-1).t - l[0].t < 13 * 864e5) return null;
  const x = l.map(p => (p.t - l[0].t) / 6048e5), mx = x.reduce((a, b) => a + b) / l.length, my = l.reduce((a, p) => a + p.kg, 0) / l.length;
  return x.reduce((a, v, i) => a + (v - mx) * (l[i].kg - my), 0) / x.reduce((a, v) => a + (v - mx) ** 2, 0) / my * 100;
}
/* ---------- cuánto trabajó cada músculo ---------- */
// m: músculos que se pintan en el personaje. v: desde dónde se ven (90 de frente, -90 por detrás). chico: pide la mitad de series
export const ZONAS = {
  pecho: { n: 'Pecho', m: ['pec'], v: 75 }, espalda: { n: 'Espalda', m: ['dor'], v: -90 }, hombros: { n: 'Hombros', m: ['del'], v: 60 }, alta: { n: 'Espalda alta', m: ['tra'], v: -90, chico: 1 },
  biceps: { n: 'Bíceps', m: ['bic'], v: 65, chico: 1 }, triceps: { n: 'Tríceps', m: ['tri'], v: -70, chico: 1 }, antebrazos: { n: 'Antebrazos', m: ['ant'], v: 60, chico: 1 }, baja: { n: 'Espalda baja', m: ['lum'], v: -90, chico: 1 },
  abdomen: { n: 'Abdomen', m: ['abd', 'obl'], v: 75, chico: 1 }, gluteos: { n: 'Glúteos', m: ['glu', 'med'], v: -70 }, cuadriceps: { n: 'Muslo delante', m: ['cua'], v: 70 }, femoral: { n: 'Muslo detrás', m: ['isq'], v: -80 },
  aductores: { n: 'Muslo interno', m: ['adu'], v: 90, chico: 1 }, pantorrillas: { n: 'Pantorrillas', m: ['gem'], v: -80, chico: 1 },
};
export function zonasDe(e) { // { pecho: 1, triceps: 2 }: 1 es el músculo principal, 2 ayuda
  const M = pintados(e.sec), z = {};
  for (const k in ZONAS) { const l = ZONAS[k].m.map(m => M[m]).filter(Boolean); if (l.length) z[k] = Math.min(...l); }
  return z;
}
// Series por zona entre dos fechas. Si el músculo solo ayuda, o si es cardio, cada serie cuenta la mitad
export function trabajo(historial, desde = 0, hasta = Infinity) {
  const r = Object.fromEntries(Object.keys(ZONAS).map(k => [k, { series: 0, principal: false, dias: [] }]));
  for (const h of historial) if (h.fecha >= desde && h.fecha < hasta) for (const it of h.items) {
    const e = POR_ID[it.id], n = it.logs?.length || 0; if (!e || !n || e.g === 'movilidad') continue;
    for (const [k, p] of Object.entries(zonasDe(e))) { const x = r[k]; x.series += n * (p === 1 ? 1 : 0.5) * (e.slot === 'cardio' ? 0.5 : 1); if (p === 1) x.principal = true; const d = new Date(h.fecha).getDay(); if (!x.dias.includes(d)) x.dias.push(d); }
  }
  return r;
}
// Cuánto creció el músculo del personaje (0 a 1) con todas las series hechas: sube rápido al inicio y cada vez más lento, como en la vida real
export const crecimiento = series => 1 - Math.exp(-series / 60);
export const metaZona = (k, perfil) => (perfil.nivel === 1 ? 6 : 10) / (ZONAS[k].chico ? 2 : 1);

export function serieRM(historial, id) {
  if (asistida(POR_ID[id])) return []; // ahí el peso es ayuda, no fuerza
  return historial.flatMap(h => h.items.filter(i => i.id === id && i.logs?.length).map(i => ({ t: h.fecha, v: Math.max(...i.logs.map(l => rm1(l.w, l.r))) }))).filter(p => p.v > 0);
}
