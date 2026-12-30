// Ajustes de cada ejercicio para la escena en 3D. Todo lo que no aparece aquí sale de las posturas de figura.js.
// cam: [giro, altura] en grados: 0 = de lado, 90 = de frente, negativo = desde atrás.
// ancla: qué queda fijo ('pies', 'cadera', 'hombro'). zm/zf: separación de manos/pies. codo: cuánto se abre el codo.
// con: cambios por postura. mano3: manos respecto al pecho [adelante, arriba, afuera]. pelvis: cuánto se curva la espalda.
// gira: giro del tronco. d: equipo fijo. o: equipo que se mueve con la persona. ve: puntos que deben verse en el cuadro.
import { V, dosHuesos, armar, gira, apl, orto } from './cuerpo3d.js';
const P = (h, s, m, f, x = {}) => ({ h, s, m, f, ...x });
const FRENTE = [60, 10], ATRAS = [-32, 12], PUERTA = [-38, 10];
const NUCA = { mano3: [-6, 18, 7.5], codoDir: [0.15, 0.1, 1], agarre: [0, 1, 0], dmano: [-0.4, 0.5, -0.8] };
const BARRA_ALTA = { d: [['barraAlta', 100, 152]], ancla: 'hombro', zm: 24, fija: true, agarre: 'barra', cam: [38, 6], sinPiso: true, ve: [[100, 2, 0, 2]] };
const RACK = [-1, 1].flatMap(s => [['tubo3', [72, 0, s * 33], [72, 150, s * 33], 2.4], ['tubo3', [60, 1.5, s * 33], [124, 1.5, s * 33], 2.2], ['tubo3', [120, 0, s * 33], [120, 34, s * 33], 2.2], ['tubo3', [72, 34, s * 33], [124, 34, s * 33], 2], ['caja3', [76, 112, s * 33], [8, 3, 5], 'acol', 1]]);
const BANCA = [['banco', 38, 115, 84]], TUMBADO = { emp: 3 };
const maq = (x = {}) => ({ d: [['asientoM', 0, 34]], dy: -4, cam: FRENTE, ...x });
export const AJUSTES = {
  sentSilla: { sigue: 'h', cam: [38, 12] }, sentadilla: { sigue: 'h', cam: [38, 12] },
  goblet: { zm: 3.5, codo: 0.1, my: 0, mano3: [19, -2, 3.2], codoDir: [-0.1, -1, 0.25], agarre: [0.2, 1, 0], cam: [42, 12] }, gobletK: { zm: 5, codo: 0.1, agarre: [0, 1, 0], kdir: [0.1, -1, 0], cam: [42, 12] }, gobletMoch: { zm: 10, codo: 0.1, agarre: [0, 1, 0], puno: 0, mcuerpo: true, cam: [42, 12] },
  sentBarra: { puno: 1, d: RACK, agarre: 'barra', mano3: [-6, 9.5, 26], codoDir: [-0.5, -1, 0.1], bx: -7, by: 10, cam: [42, 12] },
  sentFrontal: { puno: 0.75, d: RACK, mano3: [12.5, 9, 22], codoDir: [1, 0.1, 0.1], dmano: [-0.75, 0.6, 0], agarre: [0, 0, -1], bx: 13, by: 11, cam: [42, 12] },
  prensa: { sigue: 'f', discos: true, cam: [28, 14], con: [{ toe: [112.3, 70.2] }, { toe: [99.3, 82.2] }] }, hack: { hombreras: true, discos: true, cam: [42, 10], con: [{ toe: [131, 125.5] }], sinPiso: true }, pared: { cam: [48, 10] },
  puente: { cam: [28, 14], d: [['colcha', 40, 150]] }, puenteUna: { cam: [28, 14], d: [['colcha', 40, 150]] }, curlDesliz: { cam: [28, 14], o: [['panos']] }, hipthrust: { cam: [32, 14], zm: 20, codo: 1.8, barraH: [12, 5] }, hipthrustM: { cam: [32, 14], zm: 11, codo: 1.8, mancF: 14.5, mancU: 6 },
  patada: { cam: [22, 14], d: [['colcha', 44, 146]] }, birddog: { cam: [22, 14], d: [['colcha', 44, 146]] }, gato: { cam: [22, 14], d: [['colcha', 44, 146]], pelvis: [42, -30], cue: [34, -30], con: [{ s: [126, 101] }, { s: [126, 101] }],
    ajuste(e, t, L, i, base, sexo) { for (let k = 0; k < 3; k++) { const X = armar(sexo, e).X, g = (X.hombroD[1] - X.munecaD[1] - (L.brazo + L.ante) * 0.975) / L.torso, M = gira([0, 0, 1], -g); e.Rt = e.Rt.map(v => apl(M, v)); for (const l of ['D', 'I']) e.brazos[l].a[0] = X.hombroD[0]; } } },
  abduccion: { cam: [66, 8], mano3: [4, -27, 15], codoDir: [-0.5, 0, 1], puno: 0.3 },
  abductora: maq({ zm: 12 }),
  rdlManc: { cam: [-18, 12] }, rdlBarra: { cam: [35, 12], zm: 18 }, pesoMuerto: { cam: [38, 12], zm: 19 }, pesoMuertoK: { cam: [38, 12], zm: 4, zf: 14, kdir: null }, swing: { cam: [30, 12], zm: 4, zf: 17 },
  buenosDias: { cam: [25, 12], ...NUCA }, rdlUna: { cam: [25, 12] },
  hiperext: { cam: [25, 12], mano3: [18, 0, -5], mano3I: [20.5, -3, -5], codoDir: [0.6, -1, 0.5] },
  zancada: { sigue: 'h', cam: [32, 10] }, zancadaManc: { sigue: 'h', cam: [32, 10] }, bulgara: { sigue: 'h', cam: [32, 12] }, bulgaraManc: { sigue: 'h', cam: [32, 12] },
  subida: { sigue: 'h', cam: [35, 12], ajuste(e, t, L) { const I = e.piernas.I, D = e.piernas.D; e.piernas.I = { ...I, a: V.mas(I.a, [-2 * Math.sin(t * Math.PI), 11 * Math.sin(t * Math.PI), 0]) }; e.piernas.D = { ...D, a: [D.a[0], 27 + L.tob + 0.4, D.a[2]] }; }, d: [['cajon', 106, 152, 27]], ve: [[130, 0, 25, 2]] },
  lateral: { cam: [68, 10], mano3: [17, -8, 1.5], codoDir: [-0.1, -1, 0.5], puno: 0.5 },
  extCuad: { cam: [34, 10], con: [{}, { f: [138, 98] }] }, curlFem: { cam: [24, 14], rodLado: 7 }, curlFemBanda: { ancla: 'cadera', cam: [20, 16], zm: 12, d: [['colcha', 60, 172]] },
  pantorrilla: { sigue: 's', cam: [-38, 10], d: [['cajon', 95, 137, 14]], ve: [[116, 0, 25, 2]] }, pantorrillaManc: { sigue: 's', cam: [-38, 10], d: [['cajon', 95, 137, 14]], ve: [[116, 0, 25, 2]] }, pantorrillaMaq: { sigue: 's', cam: [-38, 10], d: [['cajon', 95, 137, 14]], ve: [[116, 0, 25, 2]] },

  flexion: { cam: [32, 14], codo: 0.6, zm: 19 }, flexRodillas: { cam: [32, 14], codo: 0.6, zm: 19, d: [['colcha', 34, 146]] }, flexDeclinada: { cam: [32, 14], codo: 0.6, zm: 19 }, flexMochila: { cam: [32, 16], codo: 0.6, zm: 19 },
  flexInclinada: { cam: [32, 14], codo: 0.6, zm: 19, fija: true, plana: 31 }, flexMesa: { cam: [32, 14], codo: 0.6, zm: 19, fija: true, plana: 31 },
  flexPared: { cam: PUERTA, codo: 0.5, zm: 18, fija: true, palmaPared: true, my: -6, d: [['pared', 153, 150, 100]] }, pica: { cam: [32, 12], codo: 0.6 },
  pressBanca: { cam: [40, 18], zm: 25, codo: 0.6, d: [...BANCA, ['tubo3', [50, 0, -32], [50, 92, -32], 2], ['tubo3', [50, 0, 32], [50, 92, 32], 2], ['tubo3', [50, 1.5, -32], [50, 1.5, 32], 2], ['caja3', [54, 88, -32], [8, 3, 5], 'acol', 1], ['caja3', [54, 88, 32], [8, 3, 5], 'acol', 1]] }, pressBancaManc: { cam: [40, 18], zm: [25, 17], codo: 0.7, agarre: 'barra', d: BANCA },
  pressPiso: { cam: [38, 20], zm: [24, 17], codo: 0.8, agarre: 'barra', d: [['colcha', 40, 150]] }, pressInclinado: { cam: [42, 14], zm: [25, 17], codo: 0.7, agarre: 'barra', d: [['bancoI', 50, 74, 94, 24, 122, 24]] },
  pressMaq: { cam: [42, 12], pivote: [56, 98, 25], d: [['asientoM', 80, 31, 92], ['tubo3', [56, 2, -25], [56, 98, -25], 2], ['tubo3', [56, 2, 25], [56, 98, 25], 2], ['tubo3', [56, 2, -25], [56, 2, 25], 2]] }, pressBanda: { cam: [40, 10], asaZ: 40 },
  apertura: { p: [P([110, 106], [66, 106], 0, [138, 141], { b: [[0.12, 0.05, 1], [0.42, 0, 0.95]] }), P([110, 106], [66, 106], 0, [138, 141], { b: [[1, 0.08, 0.1], [0.95, 0.04, -0.28]] })], agarre: [0, 1, 0], d: BANCA, piso: true, nota: 'Boca arriba en el banco', cam: [46, 20] },
  cruce: { cam: [66, 10], d: [['torre', -16, 34, -6, 60], ['torre', -16, 34, -6, -60]], ve: [[-6, 60, 50, 4], [-6, 60, -50, 4]] },
  peckDeck: maq({ agarre: [0, 1, 0], o: [['brazoAlto', 'm']], d: [['asientoM', 0, 34], ['tubo3', [-14, 2, 0], [-14, 150, 0], 3], ['tubo3', [-14, 150, -22], [-14, 150, 22], 2.4], ['caja3', [-20, 75, 0], [8, 150, 34], 'acol', 2]] }),
  pressHombro: { cam: FRENTE, agarre: 'barra', ade: 0.15 }, pressBotellas: { cam: FRENTE, agarre: 'barra', ade: 0.15 }, pressHombroBanda: { cam: FRENTE, agarre: 'barra', ade: 0.15 },
  pressMilitar: { cam: FRENTE, ade: [0.75, 0.14] }, pressHombroMaq: maq({ agarre: 'barra', ade: 0.15, pivote: [-26, 96, 30], d: [['asientoM', 0, 34], ['tubo3', [-26, 2, -30], [-26, 96, -30], 2], ['tubo3', [-26, 2, 30], [-26, 96, 30], 2], ['tubo3', [-26, 2, -30], [-26, 2, 30], 2]] }),
  elevLateral: { cam: FRENTE }, elevBotellas: { cam: FRENTE }, elevBanda: { cam: FRENTE }, separaBanda: { cam: FRENTE }, circulos: { cam: FRENTE }, omoplatos: { nota: 'Con la espalda en la pared', cam: [66, 8], d: [['pared', -14, 150, 120]] },
  elevPolea: { cam: [66, 10], solo: 'I', asa: [18, 9, 52], d: [['torre', 0, 136, 18, 52]], ve: [[10, 60, 46, 4]] },
  pajaros: { nota: 'Con el torso inclinado hacia adelante', cam: [52, 12], inc: 66, dx: -14, cue: -18, agarre: 'frente' },
  facePull: { cam: [34, 10], cuerdaT: true, zm: 5 },
  angeles: { p: [[[0.02, -0.96, 0.28], [0, -1, 0.05]], [[-0.12, 0.95, 0.32], [-0.1, 0.99, 0.1]]].map(b => P([92, 137], [136, 135], 0, [31, 139], { ...TUMBADO, b })), agarre: [0, 0, -1], cam: [38, 34], nota: 'Acostado boca abajo', d: [['colcha', 14, 184, 60]] },
  jalonPiso: { p: [[[0.02, -0.96, 0.28], [0, -1, 0.02]], [[-0.1, 0.5, 0.86], [-0.05, -0.99, -0.12]]].map(b => P([92, 137], [136, 135], 0, [31, 139], { ...TUMBADO, b })), agarre: 'barra', cam: [38, 34], nota: 'Acostado boca abajo', d: [['colcha', 14, 184, 60]] },
  remoInv: { cam: [16, 6], fija: true, agarre: 'barra', puno: 0.8, d: [['mesa', 70, 60, 64, 74]], zm: 18 },
  remoDePie: { cam: [34, 10], o: [['toalla', 'm', 114, 62]], d: [['puertaC', 108, 83]], zm: 6, zf: 12 },
  remoMoch: { zm2: 11, cam: [30, 12], solo: 'D', plana2: 33, fija: 'm2', d: [['silla', 118, 112, -1]] }, remoUna: { zm2: 7, cam: [30, 12], solo: 'D', plana2: 33, fija: 'm2' }, remoBarra: { cam: [32, 12], zm: 20 },
  remoSentado: { cam: [28, 12], zm: 6, d: [['caja3', [73, 10, 0], [50, 7, 26], 'acol', 3], ['tubo3', [73, 2, 0], [73, 8, 0], 3], ['caja3', [141, 16, 0], [4, 30, 36], 'acol'], ['tubo3', [52, 3, 0], [160, 3, 0], 2.4], ['torre', 160, 98]] },
  remoMaq: { cam: [30, 12], zm: 15, agarre: [0, 1, 0], pivAlto: [104, 122, 13], o: [['brazoAlto', 'm']], d: [['rect', 58, 115, 36, 8], ['linea', 76, 123, 76, 145, 6], ['linea', 101, 62, 101, 92, 9], ['tubo3', [104, 52, 0], [128, 1.5, 0], 2.4], ['tubo3', [128, 0, -26], [110, 124, -26], 2.4], ['tubo3', [128, 0, 26], [110, 124, 26], 2.4], ['tubo3', [104, 122, -26], [104, 122, 26], 2.2], ['tubo3', [128, 1.5, -26], [128, 1.5, 26], 2]] }, remoBanda: { cam: [32, 14], asaZ: 8 },
  dominada: { ...BARRA_ALTA, cam: [-40, 8] }, dominadaBanda: { ...BARRA_ALTA, cam: [-40, 8], o: [['bandaDom', 'x', 100, -8]] }, colgado: BARRA_ALTA, rodillasColgado: BARRA_ALTA,
  jalon: { cam: [-36, 12], zm: 26, barraAncho: 34, mano3: [[10, 51, 26], [13, 11, 26]], codoDir: [-0.15, -1, 0.3] }, jalonBanda: { cam: PUERTA, zm: 10 },
  superman: { ancla: 'cadera', cam: [26, 14], zm: 12, d: [['colcha', 14, 186]] },
  curl: { cam: [42, 10], agarre: 'supino', zm: 19 }, curlBarra: { cam: [42, 10] }, curlPolea: { cam: [38, 10], agarre: 'supino', zm: 14 }, curlBanda: { cam: [42, 10], agarre: 'supino', asaZ: 9, asa: [98, 1.5, 0] }, curlMoch: { cam: [42, 10], zm: 6.5, mochAde: 6 },
  curlInclinado: { cam: [46, 12], agarre: 'supino', zm: 23, codo: 0.1, d: [['bancoI', 50, 74, 94, 24, 122, 24]] },
  triPoleaAlta: { cam: [40, 8], zm: 5, codo: 0.05, cuerdaT: true, nudo: 10, puno: 1, agarre: [0, 0, -1], o: [['cable', 'm', 34, -12]] },
  pullPolea: { cam: [36, 10], zm: 17, barraAncho: 24, puno: 1, agarre: 'barra' },
  triceps: { cam: [40, 8], zm: 3.5, codo: 0.05, o: [['mancV', 'm']], agarre: [0, 0, -1] }, patadaTri: { cam: [24, 12] }, triPolea: { cam: [34, 10], zm: 5, cuerdaT: true, nudo: 10, agarre: [0, 0, -1], o: [['cable', 'm', 118, -26]] }, triBanda: { cam: PUERTA, zm: 8 },
  fondosSilla: { cam: [32, 12], fija: true, plana: 38, zm: 16, codo: 0 }, fondosPar: { cam: [38, 8], d: [['paralelas', 64, 142, 72, 19]], zm: 19, fija: true, agarre: 'frente', ancla: 'hombro', codo: 0.05, sinPiso: true, ve: [[100, 2, 0, 2]] },

  plancha: { cam: [30, 14], antebrazo: true, zm: 14, d: [['colcha', 10, 168]] },
  planchaLateral: { cam: [8, 12], d: [['colcha', 10, 168]], nota: 'De costado, con el pecho hacia ti', hace(t, L) {
    const a = (14 + t * 9) * Math.PI / 180, U = [Math.cos(a), Math.sin(a), 0], F = [0, 0, 1], S = [124, 0, 0], sh = [124, 25 + L.hombro, 0], H = V.mas(sh, U, -L.torso), q = (1 - t) * 0.2;
    H[1] -= 6 * (1 - t); const R = V.cruz(F, U); // R mira hacia arriba: se apoya en el lado izquierdo
    const pie = (x, y) => ({ a: [x, y, 0], d: [0, 0, 1], lat: V.uni(V.mas(R, U, 0)), polo: [0, 0, 1], dobla: 0 }), f = V.mas(H, V.uni(V.menos([H[0] - 68, 6.5, 0], H)), 68);
    return { H, Rp: [F, U, R], Rt: [F, U, R], cuello: [0, 0, q], piernas: { I: pie(f[0], 5), D: pie(f[0], 12.5) },
      brazos: { I: { u: V.uni(V.menos([S[0] + 2, 4, 1], [sh[0], sh[1] - L.hombro, 0])), w: [0, -0.02, 1], mano: { t: [-1, 0, 0], puno: 0.6 } }, D: { u: [0.02, 1, 0.05], w: [0, 1, 0.05], mano: { t: [1, 0, 0], puno: 0.05 } } } };
  } },
  bicho: { cam: [26, 18], d: [['colcha', 14, 170]], ancla: 'cadera' }, crunch: { cam: [30, 16], d: [['colcha', 40, 156]], ancla: 'cadera', pelvis: [0, 34], ...NUCA, mano3: [-4, 18, 8.5], cue: [0, 18] }, bicicletaAbd: { cam: [34, 18], d: [['colcha', 40, 170]], ancla: 'cadera', pelvis: 30, gira: [-28, 28], ...NUCA, mano3: [-7.5, 18, 8.5], cue: 16 },
  elevPiernas: { zf: 6, cam: [28, 14], d: [['colcha', 40, 174]], ancla: 'cadera' }, rueda: { cam: [30, 14], zm: 9, d: [['colcha', 34, 108]] },
  pallof: { cam: [64, 12], zm: 2.5, o: [['cable', 'm']], asa: [92, 97, 56], d: [['torre', 82, 48, 92, 56]], ve: [[92, 60, 50, 4]], agarre: [0, 1, 0] }, pallofBanda: { cam: [64, 12], zm: 2.5, o: [['banda', 'm']], asa: [92, 97, 56], d: [['caja3', [92, 85, 58], [74, 170, 4], 'madera', 0.8, 1], ['tubo3', [92, 97, 52], [92, 97, 58], 1.6, 'acero']], ve: [[92, 60, 50, 4]], agarre: [0, 1, 0] },
  crunchPolea: { cam: [26, 12], cuerdaT: true, nudo: 40, mano3: [20, 18, 12], codoDir: [1, -0.5, 0.35], pelvis: [0, 30], cue: [5, 25], agarre: [0, 1, 0], d: [['torre', 160, -22, 130], ['colcha', 36, 104]] },
  giros: { p: [0, 1].map(() => P([88, 136], [60, 104], [104, 106], [140, 141])), o: [['mancU', 'm']], ancla: 'cadera', gira: [-48, 48], mano3: [25, -13, 2.5], codoDir: [-0.2, -1, 0.5], cam: [46, 16], nota: '', d: [['colcha', 56, 160]] },
  granjero: { cam: [40, 10] }, jack: { cam: FRENTE }, pasoLateral: { cam: FRENTE }, rodillas: { cam: [38, 10] }, escalador: { cam: [30, 14], ajuste(e, t, L, i, base) {
    const q = base(1, 0).piernas, K = [[0, 1], [0, 0], [1, 0], [0, 0]], a = K[i], b = K[(i + 1) % 4], R2 = e.H;
    ['D', 'I'].forEach((l, n) => { const u = a[n] + (b[n] - a[n]) * t, f = q[l], s = n ? -1 : 1, T = V.mezcla(f.a, [R2[0] + 8, R2[1] - 17, s * 9], u); T[1] += Math.sin(u * Math.PI) * 5;
      e.piernas[l] = { a: T, d: V.uni(V.mezcla(f.d, [0.6, -0.8, 0], u)), lat: f.lat, dobla: f.dobla * Math.max(0, 1 - u * 5), polo: [1, -0.35, 0] }; });
  } }, burpee: { cam: [34, 12] }, sentSalto: { cam: [34, 10] }, boxeo: { cam: [42, 10], zm: 7 }, cuerda: { cam: [48, 10], zm: 24 },
  caminar: { cam: [34, 12], sinPiso: true, dy: 0, d: [['pad3', [40, -3], [156, 10.5], 5, 38], ['tubo3', [146, 8, -26], [152, 78, -26], 1.8], ['tubo3', [146, 8, 26], [152, 78, 26], 1.8], ['tubo3', [152, 78, -26], [152, 78, 26], 1.8], ['tubo3', [152, 78, 26], [122, 76, 26], 1.5], ['tubo3', [152, 78, -26], [122, 76, -26], 1.5], ['caja3', [153, 84, 0], [5, 14, 26], 'acol']] },
  bici: { cam: [32, 10], ancla: 'cadera', sinPiso: true, fijos: true, zf: 11, dy: 4, o: [['pedales', 'x', 106, 119]], d: [['caja3', [76, 63, 0], [24, 5, 17], 'acol', 2.2], ['tubo3', [80, 62, 0], [92, 12, 0], 2.4], ['tubo3', [90, 24, 0], [134, 30, 0], 2.6], ['tubo3', [134, 12, 0], [140, 84, 0], 2.4], ['tubo3', [138, 83, -19], [138, 83, 19], 1.5, 'goma'], ['tubo3', [92, 12, 0], [92, 2, 0], 2.4], ['tubo3', [92, 2, -20], [92, 2, 20], 2.4], ['tubo3', [134, 12, 0], [134, 2, 0], 2.4], ['tubo3', [134, 2, -20], [134, 2, 20], 2.4], ['tubo3', [92, 12, 0], [134, 12, 0], 2.2], ['aro3', 14, 2.2, [134, 24, 0], 'disco'], ['caja3', [142, 92, 0], [3, 11, 16], 'acol']] },
  remoErg: { cam: [32, 12], zm: 8, fijos: true, d: [['tubo3', [36, 8, 0], [170, 8, 0], 2.6], ['tubo3', [40, 1.5, -14], [40, 1.5, 14], 2], ['tubo3', [40, 2, 0], [40, 8, 0], 2], ['caja3', [146, 18, -10], [3, 26, 11], 'acol'], ['caja3', [146, 18, 10], [3, 26, 11], 'acol'], ['caja3', [174, 24, 0], [18, 40, 12], 'disco', 4]] },
  balanceo: { cam: PUERTA, d: [['pared', 141, 150, 84]], palmaPared: true, fija: true, mx: -2 }, flexorCadera: { cam: [34, 10], d: [['colcha', 24, 92]] }, oruga: { cam: [32, 12] }, estFemoral: { cam: [32, 14], pelvis: [0, 18], d: [['colcha', 44, 154]] },
  estCuad: { cam: PUERTA, d: [['pared', 139, 150, 84]], palmaPared: 'I', fija: 'm2', ajuste(e) { e.brazos.D = { a: V.mas(e.piernas.D.a, [2, 3, 0]), polo: [-1, 0.2, 0.5], mano: { puno: 0.8, t: [0, 0, 1] } }; } },
  estGluteo: { cam: [38, 16], d: [['colcha', 34, 150]], ancla: 'cadera', p: [P([100, 136], [56, 136], [94, 120], [138, 108], { f2: [138, 108] }), P([98, 134], [56, 136], [92, 110], [124, 92], { f2: [124, 92] })],
    ajuste(e, t, L) { const I = e.piernas.I, c = V.mas(e.H, [0, 0, -L.cadera]), q = dosHuesos(c, I.a, L.muslo, L.pierna, I.polo), r = V.mezcla(c, q.j, 0.86);
      e.piernas.D = { a: V.mas(r, [-5, 11, 3]), d: V.uni([-0.2, 0.5, -0.7]), lat: V.uni([1, 0.35, 0]), polo: [0.15, 0.1, 1], dobla: 0 };
      for (const [l, s] of [['D', 1], ['I', -1]]) { const ej = V.uni(V.menos(q.j, c)), n = orto([-1, -0.4, 0], ej); e.brazos[l] = { a: V.mas(V.mas(V.mezcla(c, q.j, 0.6), n, 12.5), [0, 0, s * 4.5]), polo: [0, -0.2, s], mano: { puno: 0.6, t: [0, 0, -s] } }; } } },
  estPantorrilla: { cam: PUERTA, d: [['pared', 152, 150, 90]], palmaPared: true, fija: true, my: -4, codo: 0.1 }, nino: { cam: [14, 14], d: [['colcha', 36, 170]], p: [P([62, 119], [106, 128], [150, 141], [52, 139]), P([58, 120], [103, 131], [150, 141], [52, 139])], ancla: 'cadera', pelvis: 26, cue: -12, zm: 13, fija: true,
    ajuste(e) { for (const [l, s] of [['D', 1], ['I', -1]]) e.piernas[l] = { a: [48, 7.5, s * 9], d: [-1, -0.06, 0], lat: [0, 0, 1], polo: [1, -0.2, s * 0.35], dobla: 0 }; } }, cobra: { cam: [24, 12], d: [['colcha', 14, 156]], ancla: 'cadera', pelvis: [0, -24], cue: [-8, -18] },
  // máquinas de su gym
  pressInclinadoBarra: { cam: [42, 14], zm: 25, codo: 0.6, agarre: 'barra', d: [['bancoI', 50, 74, 94, 24, 122, 24], ['tubo3', [56, 0, -32], [56, 108, -32], 2], ['tubo3', [56, 0, 32], [56, 108, 32], 2], ['caja3', [60, 104, -32], [8, 3, 5], 'acol', 1], ['caja3', [60, 104, 32], [8, 3, 5], 'acol', 1]] },
  aductora: maq({ zm: 12 }), hipthrustMaq: { cam: [32, 14], zm: 20, codo: 1 },
  curlMaq: { cam: [40, 12], agarre: 'supino', zm: 17, d: [['linea', 60, 113, 96, 113, 8], ['linea', 80, 116, 80, 145, 5], ['pad3', [82, 71], [100, 53], 7, 60], ['tubo3', [94, 2, 0], [94, 50, 0], 2.2]] },
  triMaq: { cam: [36, 10], zm: 22, pivote: [114, 30, 24], agarre: [0.15, 0, -1], d: [['linea', 60, 113, 96, 113, 8], ['linea', 80, 116, 80, 145, 5], ['pad3', [65, 89], [67, 37], 7, 26]] },
  gluteoMaq: { cam: [28, 10], firme: ['I'], zm: 15, d: [['pad3', [119, 105], [112, 83], 7, 30], ['tubo3', [121, 87, 0], [130, 0, 0], 2.4]] },
  pajarosMaq: maq({ cam: [-130, 18], con: [{ b: [[0.1, 0.06, 1], [0.1, 0.04, 1]] }, { b: [[1, 0.1, 0.12], [1, 0.08, 0.1]] }], agarre: [0, 1, 0], d: [['caja3', [4, 30.5, 0], [30, 7, 28]], ['tubo3', [2, 2, 0], [2, 27, 0], 3], ['pad3', [15, 58], [17, 86], 7, 30], ['tubo3', [24, 2, 0], [22, 74, 0], 2.4], ['tubo3', [2, 6, 0], [24, 6, 0], 2]] }),
  dominadaAsist: { ...BARRA_ALTA, cam: [-40, 8] }, fondosAsist: { cam: [38, 8], d: [['paralelas', 64, 142, 72, 19]], zm: 19, fija: true, agarre: 'frente', ancla: 'hombro', codo: 0.05, sinPiso: true, ve: [[100, 2, 0, 2]] },
  curlFemSentado: { cam: [34, 10], con: [{ f: [138, 98] }, {}], rodLado: 7 },
  prensaSentado: { sigue: 'f', cam: [30, 12], con: [{ toe: [129.5, 93] }, { toe: [105.5, 89] }] },
  extEspaldaMaq: { cam: [30, 12], mano3: [18, 0, -5], mano3I: [20.5, -3, -5], codoDir: [0.6, -1, 0.5] },
  rodillasSilla: { cam: [38, 10], ancla: 'hombro', sinPiso: true },
  eliptica: { cam: [34, 12], sinPiso: true, firme: ['D', 'I'], o: [['polos', 'm'], ['pedalesE', 'f']], d: [['tubo3', [40, 4, 0], [150, 4, 0], 2.6], ['tubo3', [44, 2, -14], [44, 2, 14], 2], ['tubo3', [146, 2, 0], [146, 96, 0], 3], ['caja3', [146, 26, 0], [22, 30, 16], 'acol', 4], ['caja3', [148, 100, 0], [6, 14, 24], 'acol']] },
  estPecho: { nota: 'En el marco de una puerta', cam: [64, 8], d: [['marcoP', 4, 43]], px: [0, 0] }, estHombro: { cam: [70, 8] },
};
