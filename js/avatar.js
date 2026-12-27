// El avatar: qué ropa hay, cuánto cuesta y cuántas monedas da cada entrenamiento. Aquí no se dibuja nada (eso está en ropa3d.js).
import * as I from './instructor.js';

/* ---------- colores ---------- */
export const COLORES = [['Blanco', '#f4f5f7'], ['Gris', '#8b94a3'], ['Negro', '#22262f'], ['Rojo', '#d62839'], ['Naranja', '#f3722c'], ['Amarillo', '#f9c22e'], ['Verde', '#2f9e58'], ['Menta', '#4fd1b5'], ['Celeste', '#5bb8f0'], ['Azul', '#2456d6'], ['Morado', '#7b3fc4'], ['Rosado', '#ef6aa5'], ['Marrón', '#7a5138']];
export const PIELES = [['Muy clara', '#f3cfb6'], ['Clara', '#e6b290'], ['Trigueña clara', '#db9f79'], ['Trigueña', '#c0835a'], ['Morena', '#97603d'], ['Oscura', '#6f4429'], ['Muy oscura', '#4c2d1d']];
export const PELOS_COL = [['Negro', '#1d1512'], ['Castaño oscuro', '#38241a'], ['Castaño', '#6b4329'], ['Rubio', '#cf9f4f'], ['Rojizo', '#9c3f1e'], ['Gris', '#a7abb3'], ['Azul', '#2f63d8'], ['Rosado', '#e2589b']];
export const PELOS = [['corto', 'Corto'], ['largo', 'Largo'], ['cola', 'Cola'], ['mono', 'Moño'], ['afro', 'Afro'], ['cresta', 'Cresta'], ['calvo', 'Sin pelo']];
export const BARBAS = [['', 'Sin barba'], ['corta', 'Barba'], ['candado', 'Candado']];

/* ---------- tienda ----------
   s: dónde va. p: precio (0 = ya la tienes). col: colores de fábrica [prenda, detalle]. premio: no se vende, se gana */
const BLA = 0, GRI = 1, NEG = 2, ROJ = 3, NAR = 4, AMA = 5, VER = 6, MEN = 7, CEL = 8, AZU = 9, MOR = 10, ROS = 11, MAR = 12;
// Armaduras: cada pieza se vende sola; las que falten para completar una cuestan 15 % menos si se compran juntas
export const CONJUNTOS = [['acero', 'Caballero de acero', 'de acero', [GRI, AZU], [450, 600, 400, 250, 200]], ['oscuro', 'Caballero oscuro', 'de caballero oscuro', [NEG, ROJ], [600, 800, 550, 350, 300]], ['real', 'Rey dorado', 'de rey', [AMA, BLA], [800, 1000, 700, 450, 400]], ['dragon', 'Guerrero dragón', 'de dragón', [ROJ, AMA], [1000, 1300, 850, 550, 500]]]
  .map(([id, n, de, col, precios]) => ({ id, n, col, piezas: [['casco', 'cabeza', 'Casco'], ['peto', 'arriba', 'Peto'], ['piernas', 'abajo', 'Piernas'], ['botas', 'pies', 'Botas'], ['guantes', 'manos', 'Guantes']].map(([z, s, t], i) => ({ id: `${z}-${id}`, s, n: `${t} ${de}`, p: precios[i], col })) }));
export const RUBROS = [['armaduras', 'Armaduras', ['arma', 'escudo']], ['arriba', 'Polos', ['arriba']], ['abajo', 'Shorts y pantalones', ['abajo']], ['pies', 'Zapatillas', ['pies', 'medias']], ['cabeza', 'Cabeza', ['cabeza', 'cara']], ['extras', 'Accesorios', ['cuello', 'manos', 'cintura', 'espalda']], ['pose', 'Poses', ['pose']]];
export const FIJOS = ['arriba', 'abajo', 'pies', 'pose']; // siempre hay algo puesto
export const TIENDA = [
  ['polo', 'arriba', 'Polo básico', 0, [AZU, BLA]], ['bividi', 'arriba', 'Bividí', 150, [NEG, BLA]], ['larga', 'arriba', 'Polo manga larga', 200, [GRI, BLA]], ['top', 'arriba', 'Top deportivo', 200, [MOR, ROS]], ['rayas', 'arriba', 'Polo a rayas', 240, [BLA, AZU]], ['franja', 'arriba', 'Polo con franja', 280, [ROJ, NEG]], ['rayo', 'arriba', 'Polo rayo', 350, [NEG, AMA]], ['compresion', 'arriba', 'Camiseta de compresión', 400, [NEG, ROJ]], ['degradado', 'arriba', 'Polo degradado', 420, [NAR, MOR]], ['equipo', 'arriba', 'Camiseta de equipo', 480, [ROJ, BLA]], ['camu', 'arriba', 'Polo camuflado', 520, [VER, MAR]], ['polera', 'arriba', 'Polera con capucha', 700, [GRI, BLA]], ['galaxia', 'arriba', 'Polo galaxia', 950, [MOR, ROS]], ['oro', 'arriba', 'Polo de oro', 1600, [AMA, NAR]],
  ['short', 'abajo', 'Short básico', 0, [NEG, BLA]], ['basquet', 'abajo', 'Short de básquet', 180, [ROJ, BLA]], ['shortfranja', 'abajo', 'Short con ribete', 200, [AZU, BLA]], ['licra', 'abajo', 'Licra', 240, [NEG, MOR]], ['jogger', 'abajo', 'Buzo', 380, [GRI, BLA]], ['joggerfranja', 'abajo', 'Buzo con franja', 460, [NEG, BLA]], ['licralinea', 'abajo', 'Licra con líneas', 480, [NEG, MEN]], ['camupan', 'abajo', 'Pantalón camuflado', 520, [VER, MAR]], ['galaxiapan', 'abajo', 'Licra galaxia', 850, [MOR, ROS]], ['oropan', 'abajo', 'Buzo de oro', 1400, [AMA, NAR]],
  ['zapatilla', 'pies', 'Zapatillas blancas', 0, [BLA, GRI]], ['running', 'pies', 'Zapatillas de correr', 260, [CEL, NAR]], ['retro', 'pies', 'Zapatillas retro', 360, [ROJ, BLA]], ['botin', 'pies', 'Zapatillas altas', 450, [NEG, ROJ]], ['bota', 'pies', 'Botas de box', 600, [BLA, AZU]], ['orozap', 'pies', 'Zapatillas de oro', 1100, [AMA, NAR]],
  ['mediasaltas', 'medias', 'Medias altas', 100, [BLA, BLA]], ['mediasrayas', 'medias', 'Medias con rayas', 160, [BLA, ROJ]],
  ['vincha', 'cabeza', 'Vincha', 120, [ROJ, BLA]], ['gorra', 'cabeza', 'Gorra', 250, [AZU, BLA]], ['gorraatras', 'cabeza', 'Gorra hacia atrás', 280, [NEG, ROJ]], ['chullo', 'cabeza', 'Gorro de lana', 300, [NAR, BLA]], ['navidad', 'cabeza', 'Gorro navideño', 320, [ROJ, BLA]], ['audifonos', 'cabeza', 'Audífonos', 450, [NEG, ROJ]], ['vaquero', 'cabeza', 'Sombrero', 500, [MAR, NEG]], ['aureola', 'cabeza', 'Aureola', 1000, [AMA, AMA]], ['laurel', 'cabeza', 'Corona de laurel', 0, [VER, AMA], 'racha'], ['corona', 'cabeza', 'Corona de campeón', 0, [AMA, ROJ], 'reto'],
  ['lentes', 'cara', 'Lentes redondos', 200, [NEG, CEL]], ['sol', 'cara', 'Lentes de sol', 350, [NEG, NEG]], ['deportivos', 'cara', 'Lentes deportivos', 380, [ROJ, NAR]], ['antifaz', 'cara', 'Antifaz', 500, [NEG, NEG]],
  ['plata', 'cuello', 'Cadena de plata', 400, [GRI, GRI]], ['cadena', 'cuello', 'Cadena de oro', 800, [AMA, AMA]], ['medalla', 'cuello', 'Medalla', 0, [AMA, ROJ], 'sesiones'],
  ['munequeras', 'manos', 'Muñequeras', 120, [ROJ, BLA]], ['guantes', 'manos', 'Guantes de gym', 250, [NEG, BLA]], ['vendas', 'manos', 'Vendas', 280, [BLA, BLA]], ['reloj', 'manos', 'Reloj', 350, [NEG, CEL]], ['box', 'manos', 'Guantes de box', 650, [ROJ, BLA]],
  ['cinturon', 'cintura', 'Cinturón de pesas', 500, [MAR, AMA]],
  ['mochila', 'espalda', 'Mochila', 450, [VER, NEG]], ['capa', 'espalda', 'Capa', 900, [ROJ, AMA]], ['alas', 'espalda', 'Alas', 2200, [BLA, CEL]],
  ['espartano', 'cabeza', 'Casco espartano', 400, [NAR, ROJ]],
  ['espada', 'arma', 'Espada', 350, [GRI, AMA]], ['hacha', 'arma', 'Hacha de guerra', 450, [GRI, NEG]], ['martillo', 'arma', 'Martillo de guerra', 500, [GRI, AMA]], ['fuego', 'arma', 'Espada de fuego', 1000, [NAR, NEG]],
  ['escudo', 'escudo', 'Escudo de caballero', 400, [AZU, AMA]], ['redondo', 'escudo', 'Escudo espartano', 350, [AMA, ROJ]],
  ['combate', 'pose', 'En guardia', 250], ['caballero', 'pose', 'Juramento de caballero', 300],
  ['normal', 'pose', 'Natural', 0], ['saludo', 'pose', 'Saludo', 150], ['jarra', 'pose', 'Manos en la cintura', 150], ['victoria', 'pose', 'Victoria', 250], ['biceps', 'pose', 'Doble bíceps', 400], ['baile', 'pose', 'Baile', 600],
].map(([id, s, n, p, col, premio]) => ({ id, s, n, p, col, premio })).concat(CONJUNTOS.flatMap(c => c.piezas));
export const PRENDA = Object.fromEntries(TIENDA.map(x => [x.id, x]));
// Solo se elige el segundo color si la prenda lo usa
export const UN_COLOR = new Set(['polo', 'bividi', 'larga', 'short', 'licra', 'jogger', 'mediasaltas', 'aureola', 'sol', 'antifaz', 'plata', 'cadena', 'munequeras', 'vendas', 'guantes', 'box']);
export const SIN_COLOR = new Set(['oro', 'oropan', 'orozap', 'plata', 'cadena', 'aureola', 'corona', 'laurel', 'medalla']);
export const PREMIOS = { sesiones: 'Completa 25 entrenamientos', racha: 'Cumple tu meta 4 semanas seguidas', reto: 'Termina el reto de 3 meses con 24 días entrenados o más' };

/* ---------- estado ----------
   S.avatar = { monedas, tengo: [ids], puesto: { zona: id }, col: { id: [a, b] }, cuerpo, piel, pelo, pcol, barba, pagos: { 'aaaa-mm-dd': 1 } } */
export const REGALO = 100;
export const nuevo = () => ({ monedas: REGALO, tengo: [], puesto: { arriba: 'polo', abajo: 'short', pies: 'zapatilla', pose: 'normal' }, col: {}, cuerpo: '', piel: 2, pelo: '', pcol: 1, barba: '', pagos: {} });
export const tiene = (a, id) => !!PRENDA[id] && (!PRENDA[id].p && !PRENDA[id].premio || a.tengo.includes(id));
export function comprar(a, id) { // devuelve false si no alcanza
  const x = PRENDA[id]; if (!x || x.premio || tiene(a, id) || a.monedas < x.p) return false;
  a.monedas -= x.p; a.tengo.push(id); poner(a, id); return true;
}
export const conjunto = id => CONJUNTOS.find(c => c.id === id);
export const faltanDe = (a, id) => conjunto(id).piezas.filter(x => !tiene(a, x.id));
export function precioDe(a, id) { const f = faltanDe(a, id), s = f.reduce((n, x) => n + x.p, 0); return f.length > 1 ? Math.floor(s * 0.085) * 10 : s; }
export function comprarConjunto(a, id) {
  const f = faltanDe(a, id), p = precioDe(a, id); if (!f.length || a.monedas < p) return false;
  a.monedas -= p; a.tengo.push(...f.map(x => x.id)); for (const x of conjunto(id).piezas) poner(a, x.id); return true;
}
export function poner(a, id) { const x = PRENDA[id]; if (x && tiene(a, id)) a.puesto[x.s] = id; }
export function quitar(a, zona) { if (!FIJOS.includes(zona)) delete a.puesto[zona]; }
export const coloresDe = (a, id) => a.col[id] || PRENDA[id].col || [0, 0];
// Lo que se dibuja: todo en datos cortos. prueba: prendas que se están probando sin comprar
export function aspecto(a, genero, prueba = {}) {
  const cuerpo = a.cuerpo || (genero === 'mujer' ? 'M' : 'H'), puesto = { ...a.puesto, ...prueba }, col = {};
  for (const id of Object.values(puesto)) if (PRENDA[id]?.col) col[id] = coloresDe(a, id);
  return { cuerpo, piel: a.piel, pelo: a.pelo || (cuerpo === 'M' ? 'cola' : 'corto'), pcol: a.pcol, barba: a.barba, puesto, col };
}
export function validar(d) { // copia importada: solo lo que existe
  const n = nuevo(); if (!d || typeof d !== 'object') return null;
  const ent = (x, tope, def) => Number.isInteger(x) && x >= 0 && x < tope ? x : def, de = (l, x, def) => l.some(q => q[0] === x) ? x : def;
  n.monedas = typeof d.monedas === 'number' && isFinite(d.monedas) ? Math.max(0, Math.round(d.monedas)) : REGALO;
  n.tengo = [...new Set((Array.isArray(d.tengo) ? d.tengo : []).filter(id => PRENDA[id]))];
  for (const [z, id] of Object.entries(d.puesto || {})) if (PRENDA[id]?.s === z && tiene(n, id)) n.puesto[z] = id;
  for (const [id, c] of Object.entries(d.col || {})) if (PRENDA[id] && Array.isArray(c)) n.col[id] = [ent(c[0], COLORES.length, 0), ent(c[1], COLORES.length, 0)];
  n.cuerpo = ['H', 'M'].includes(d.cuerpo) ? d.cuerpo : ''; n.piel = ent(d.piel, PIELES.length, 2); n.pcol = ent(d.pcol, PELOS_COL.length, 1); n.pelo = de(PELOS, d.pelo, ''); n.barba = de(BARBAS, d.barba, ''); if (d.visto) n.visto = true;
  for (const k of Object.keys(d.pagos || {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) n.pagos[k] = 1;
  return n;
}

/* ---------- monedas ---------- */
const suma = l => l.reduce((a, x) => a + x[1], 0);
// Lo que gana una sesión recién terminada. previas: historial sin ella. plan: series que tocaban. records: cuántos ejercicios superaron su marca
export function monedasDe(reg, { previas, plan, records = 0, perfil }) { // devuelve también sem: si pagó la semana completa (una vez por semana)
  const mismo = t => I.claveDia(t) === I.claveDia(reg.fecha), hoy = previas.filter(h => mismo(h.fecha)), logs = reg.items.flatMap(it => it.logs.map(l => [it, l])), l = [];
  if (reg.rapida) { if (!hoy.length) l.push(['Sesión corta', 15]); return { l, total: suma(l) }; }
  // Dos sesiones al día o entrenar mucho más de lo planeado no da más: descansar también cuenta
  const ini = I.lunes(reg.fecha), sem = previas.filter(h => !h.rapida && h.fecha >= ini && h.fecha <= reg.fecha), dias = new Set(sem.map(h => I.claveDia(h.fecha))), otra = hoy.some(h => !h.rapida);
  if (otra || dias.size > perfil.dias.length) { l.push([otra ? 'Segunda sesión del día' : 'Día extra', 10]); return { l, total: 10 }; }
  const hechas = Math.min(logs.length, Math.max(3, Math.ceil(reg.min * 1.5))), parte = plan ? Math.min(1, hechas / plan) : 1;
  l.push([hechas < logs.length ? `${logs.length} series en ${reg.min} min: cuentan ${hechas}` : `${hechas} de ${Math.max(plan, hechas)} series`, Math.round(60 * parte)]);
  const bien = logs.filter(([it, x]) => x.s ? x.s >= (it.seg || 0) * 0.9 : x.r >= (it.rep?.[0] || 1)).length / (logs.length || 1), q = Math.round(40 * bien * parte); if (q) l.push(['Series bien hechas', q]);
  if (parte >= 1) l.push(['Rutina completa', 20]);
  if (records) l.push([records === 1 ? 'Un récord' : `${records} récords`, 15 * Math.min(3, records)]);
  const semana = dias.size + 1 === perfil.dias.length && !sem.some(h => h.sem);
  if (semana) {
    l.push(['Semana completa', 100]);
    const antes = I.racha([...previas, reg], perfil.dias.length, reg.fecha) - 1; if (antes > 0) l.push([`Racha de ${antes + 1} semanas`, Math.min(50, antes * 10)]);
  }
  return { l, total: suma(l), ...(semana ? { sem: true } : {}) };
}
export const MAXIMO = 120; // lo que da una sesión perfecta, sin contar récords ni la semana completa
// Quien ya entrenaba antes de que existiera la tienda empieza con lo que se ganó
export function estrenar(historial) { const a = nuevo(); for (const h of historial) { h.monedas ??= h.rapida ? 15 : 80; a.monedas += h.monedas; } return a; }
export const MONEDAS_HABITOS = 15;
export function premiosGanados(S) {
  const g = [], ses = S.historial.filter(h => !h.rapida); if (ses.length >= 25) g.push('medalla');
  if (S.perfil && I.racha(S.historial, S.perfil.dias.length) >= 4) g.push('laurel');
  if (S.perfil?.reto && I.retoTerminado(S.perfil) && new Set(ses.filter(h => h.fecha >= (S.perfil.reto.desde || S.perfil.reto.inicio)).map(h => I.claveDia(h.fecha))).size >= 24) g.push('corona');
  return g.filter(id => !S.avatar.tengo.includes(id));
}
