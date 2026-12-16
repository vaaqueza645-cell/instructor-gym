// Figura animada dibujada con código: no usa videos, así que funciona sin internet y no pesa nada.
// Cada animación es una lista de posturas. Se fijan cadera, hombro, mano y pie;
// rodillas y codos se calculan para que los huesos nunca cambien de largo.

const MUSLO = 31, PIERNA = 31, BRAZO = 22, ANTE = 22, PISO = 145;

// Postura: h cadera, s hombro, m mano, f pie. m2/f2 = lado lejano (si no está, copia al cercano).
// La figura siempre mira a la derecha (o arriba/abajo si está acostada): la rodilla y el codo
// doblan siempre hacia el mismo lado respecto a su hueso, como en una persona.
const RODILLA = 1, CODO = -1;
const P = (h, s, m, f, x = {}) => ({ h, s, m, f, ...x });
// Vista de frente: manos y pies como distancia al centro (simétrico) o con dos valores [izq, der]
const F = (h, s, m, f, x = {}) => ({ frente: true, h, s, m, f, ...x });

const A = {
  sentadilla: { p: [P([92, 80], [94, 36], [116, 70], [94, 141]), P([70, 108], [94, 71], [136, 74], [94, 141])] },
  goblet:     { p: [P([92, 80], [94, 36], [108, 50], [94, 141]), P([70, 108], [92, 69], [106, 82], [94, 141])], o: [['manc', 'm']] },
  sentBarra:  { p: [P([92, 80], [94, 36], [88, 40], [94, 141]), P([69, 108], [97, 74], [90, 76], [94, 141])], o: [['barra', 's', -5, -1]] },
  pared:      { p: [P([70, 110], [69, 66], [84, 104], [101, 141]), P([70, 110], [69, 65], [84, 104], [101, 141])], d: [['rect', 48, 10, 10, 135]] },
  prensa:     { p: [P([72, 122], [46, 86], [70, 118], [117, 79]), P([72, 122], [46, 86], [70, 118], [96, 98])], d: [['linea', 36, 84, 64, 130, 8], ['linea', 64, 130, 92, 134, 8]], o: [['plataforma', 'f']] },
  puente:     { p: [P([102, 135], [60, 135], [98, 140], [134, 141]), P([99, 113], [60, 134], [96, 140], [134, 141])] },
  puenteUna:  { p: [P([102, 135], [60, 135], [98, 140], [134, 141], { f2: [156, 112] }), P([99, 113], [60, 134], [96, 140], [134, 141], { f2: [152, 82] })] },
  hipthrust:  { p: [P([92, 132], [64, 104], [94, 122], [136, 141]), P([107, 108], [64, 104], [104, 98], [136, 141])], d: [['rect', 34, 110, 34, 35]], o: [['barra', 'h', 0, -8]] },
  patada:     { p: [P([84, 109], [126, 102], [126, 141], [54, 139]), P([84, 109], [126, 102], [126, 141], [54, 139], { f: [46, 66] })].map(x => ({ ...x, f2: [54, 139] })) },
  abduccion:  { p: [F([100, 80], [100, 36], 20, [6, 6]), F([97, 80], [96, 36], 20, [6, 42], { yf: [141, 128] })] },
  rdlManc:    { p: [P([92, 80], [94, 36], [100, 79], [94, 141]), P([72, 87], [110, 64], [106, 107], [94, 141])], o: [['manc', 'm']] },
  rdlBarra:   { p: [P([92, 80], [94, 36], [101, 79], [94, 141]), P([72, 87], [110, 64], [106, 107], [94, 141])], o: [['barra', 'm']] },
  pesoMuerto: { p: [P([68, 101], [103, 74], [103, 118], [92, 141]), P([92, 80], [94, 36], [101, 79], [92, 141])], o: [['barra', 'm']] },
  pesoMuertoK:{ p: [P([68, 101], [103, 74], [101, 118], [92, 141]), P([92, 80], [94, 36], [101, 79], [92, 141])], o: [['kettle', 'm']] },
  swing:      { p: [P([70, 90], [109, 69], [80, 100], [92, 141]), P([93, 80], [92, 36], [134, 46], [92, 141])], o: [['kettle', 'm']] },
  buenosDias: { p: [P([92, 80], [94, 36], [90, 24], [94, 141]), P([72, 86], [112, 68], [116, 56], [94, 141])] },
  rdlUna:     { p: [P([92, 80], [94, 36], [97, 79], [94, 141], { f2: [90, 141] }), P([90, 80], [130, 66], [130, 109], [94, 141], { f2: [30, 70] })] },
  hiperext:   { p: [P([92, 96], [122, 127], [116, 108], [52, 141]), P([92, 96], [124, 66], [116, 84], [52, 141])], d: [['rect', 84, 103, 22, 8], ['linea', 96, 110, 96, 145, 5]] },
  zancada:    { p: [P([92, 88], [94, 44], [97, 87], [116, 141], { f2: [64, 139] }), P([90, 112], [92, 68], [94, 111], [116, 141], { f2: [60, 139] })] },
  zancadaManc:{ p: [P([92, 88], [94, 44], [97, 87], [116, 141], { f2: [64, 139] }), P([90, 112], [92, 68], [94, 111], [116, 141], { f2: [60, 139] })], o: [['manc', 'm']] },
  bulgara:    { p: [P([94, 83], [98, 39], [100, 82], [106, 141], { f2: [50, 104] }), P([86, 108], [98, 66], [100, 109], [106, 141], { f2: [46, 104] })], d: [['rect', 26, 109, 34, 36]] },
  bulgaraManc:{ p: [P([94, 83], [98, 39], [100, 82], [106, 141], { f2: [50, 104] }), P([86, 108], [98, 66], [100, 109], [106, 141], { f2: [46, 104] })], d: [['rect', 26, 109, 34, 36]], o: [['manc', 'm']] },
  subida:     { p: [P([88, 82], [94, 38], [97, 80], [122, 113], { f2: [86, 141] }), P([120, 52], [122, 8], [125, 51], [122, 113], { f2: [106, 112] })], d: [['rect', 106, 118, 46, 27]] },
  lateral:    { p: [F([100, 80], [100, 36], 16, [8, 8], { ym: 70 }), F([122, 103], [114, 62], 10, [46, 30], { ym: 92, cx: 100 })] },
  extCuad:    { p: [P([76, 100], [66, 57], [84, 96], [106, 132]), P([76, 100], [66, 57], [84, 96], [136, 94])], d: [['linea', 58, 54, 70, 106, 7], ['linea', 66, 109, 100, 109, 8], ['linea', 82, 112, 82, 145, 5]], o: [['rodillo', 'f']] },
  curlFem:    { p: [P([104, 104], [148, 104], [152, 130], [44, 108]), P([104, 104], [148, 104], [152, 130], [70, 73])], d: [['linea', 76, 113, 160, 113, 8], ['linea', 90, 116, 90, 145, 5], ['linea', 146, 116, 146, 145, 5]], o: [['rodillo', 'f']] },
  curlDesliz: { p: [P([100, 116], [60, 134], [96, 140], [128, 141]), P([101, 124], [60, 134], [96, 140], [160, 139])] },
  pantorrilla:{ p: [P([96, 78], [97, 34], [100, 77], [95, 139], { toe: [107, 135] }), P([98, 64], [99, 20], [102, 63], [98, 125], { toe: [107, 135] })], d: [['rect', 100, 138, 34, 7]] },
  pantorrillaManc:{ p: [P([96, 78], [97, 34], [100, 77], [95, 139], { toe: [107, 135] }), P([98, 64], [99, 20], [102, 63], [98, 125], { toe: [107, 135] })], d: [['rect', 100, 138, 34, 7]], o: [['manc', 'm']] },

  flexion:    { p: [P([88, 115], [128, 97], [129, 141], [31, 139]), P([89, 130], [132, 124], [129, 141], [31, 139])] },
  flexRodillas:{ p: [P([93, 121], [130, 98], [131, 141], [42, 120]), P([95, 131], [134, 124], [131, 141], [42, 120])] },
  flexInclinada:{ p: [P([98, 100], [130, 70], [142, 110], [52, 139]), P([105, 109], [144, 92], [142, 110], [52, 139])], d: [['rect', 134, 114, 40, 31]] },
  flexDeclinada:{ p: [P([88, 103], [132, 98], [132, 141], [28, 106]), P([88, 111], [131, 123], [132, 141], [28, 106])], d: [['rect', 10, 111, 34, 34]] },
  pica:       { p: [P([90, 84], [118, 107], [142, 141], [62, 139]), P([94, 86], [130, 120], [142, 141], [62, 139])] },
  pressBanca: { p: [P([110, 106], [66, 106], [76, 92], [138, 141]), P([110, 106], [66, 106], [68, 63], [138, 141])], d: [['rect', 38, 113, 84, 7], ['linea', 48, 120, 48, 145, 5], ['linea', 112, 120, 112, 145, 5]], o: [['barra', 'm']] },
  pressBancaManc: { p: [P([110, 106], [66, 106], [76, 92], [138, 141]), P([110, 106], [66, 106], [68, 63], [138, 141])], d: [['rect', 38, 113, 84, 7], ['linea', 48, 120, 48, 145, 5], ['linea', 112, 120, 112, 145, 5]], o: [['manc', 'm']] },
  pressPiso:  { p: [P([102, 136], [60, 136], [74, 120], [134, 141]), P([102, 136], [60, 136], [62, 93], [134, 141])], o: [['manc', 'm']] },
  pressInclinado:{ p: [P([104, 114], [74, 82], [90, 74], [136, 141]), P([104, 114], [74, 82], [84, 40], [136, 141])], d: [['linea', 50, 70, 94, 122, 8], ['linea', 94, 122, 122, 122, 8], ['linea', 100, 124, 100, 145, 5]], o: [['manc', 'm']] },
  pressMaq:   { p: [P([82, 106], [78, 62], [96, 68], [118, 141]), P([82, 106], [78, 62], [121, 66], [118, 141])], d: [['linea', 68, 50, 70, 112, 7], ['linea', 70, 115, 106, 115, 8], ['linea', 86, 118, 86, 145, 5]], o: [['rodillo', 'm']] },
  pressBanda: { p: [P([90, 81], [92, 37], [106, 50], [104, 141], { f2: [78, 141] }), P([90, 81], [93, 37], [136, 42], [104, 141], { f2: [78, 141] })], o: [['cable', 'm', 20, 44]] },
  apertura:   { p: [F([100, 80], [100, 36], [52, 52], 12, { ym: 38 }), F([100, 80], [100, 36], [7, 7], 12, { ym: 52 })], o: [['manc', 'm']] },
  aperturaInv:{ p: [F([100, 80], [100, 36], [7, 7], 12, { ym: 52 }), F([100, 80], [100, 36], [52, 52], 12, { ym: 38 })], o: [['manc', 'm']] },

  pressHombro:{ p: [F([100, 80], [100, 36], 28, 12, { ym: 24 }), F([100, 80], [100, 36], 18, 12, { ym: -6 })], o: [['manc', 'm']] },
  pressMilitar:{ p: [F([100, 80], [100, 36], 26, 12, { ym: 32 }), F([100, 80], [100, 36], 24, 12, { ym: -5 })], o: [['barraF', 'm']] },
  elevLateral:{ p: [F([100, 80], [100, 36], 20, 10, { ym: 78 }), F([100, 80], [100, 36], 56, 10, { ym: 36 })], o: [['manc', 'm']] },
  facePull:   { p: [P([86, 81], [84, 37], [126, 32], [98, 141], { f2: [74, 141] }), P([86, 81], [82, 37], [98, 26], [98, 141], { f2: [74, 141] })], o: [['cable', 'm', 186, 30]] },
  circulos:   { p: [F([100, 80], [100, 36], 56, 10, { ym: 40 }), F([100, 80], [100, 36], 40, 10, { ym: 4 }), F([100, 80], [100, 36], 56, 10, { ym: 34 }), F([100, 80], [100, 36], 36, 10, { ym: 72 })], ciclo: true },

  remoInv:    { p: [P([112, 128], [72, 110], [72, 68], [170, 139]), P([112, 112], [74, 84], [72, 68], [170, 139])], d: [['linea', 48, 66, 48, 145, 4], ['linea', 48, 66, 84, 66, 5]] },
  remoDePie:  { p: [P([76, 94], [62, 52], [104, 62], [112, 141]), P([92, 84], [92, 40], [104, 60], [112, 141])], d: [['rect', 106, 10, 6, 135]] },
  remoUna:    { p: [P([78, 84], [119, 69], [117, 112], [66, 141], { m2: [134, 106], f2: [96, 141] }), P([78, 84], [119, 69], [94, 84], [66, 141], { m2: [134, 106], f2: [96, 141] })], d: [['rect', 118, 112, 46, 8], ['linea', 128, 120, 128, 145, 5], ['linea', 156, 120, 156, 145, 5]], o: [['manc', 'm']] },
  remoBarra:  { p: [P([72, 88], [110, 65], [110, 108], [92, 141]), P([72, 88], [110, 65], [90, 88], [92, 141])], o: [['barra', 'm']] },
  remoSentado:{ p: [P([70, 124], [78, 81], [119, 92], [128, 134]), P([70, 124], [68, 80], [84, 98], [128, 134])], d: [['rect', 48, 131, 46, 7], ['rect', 138, 112, 6, 33]], o: [['cable', 'm', 188, 98]] },
  jalon:      { p: [P([88, 110], [90, 66], [102, 24], [118, 141]), P([88, 110], [84, 66], [100, 54], [118, 141])], d: [['rect', 70, 117, 36, 7], ['linea', 86, 124, 86, 145, 5]], o: [['cable', 'm', 102, -26], ['barraL', 'm']] },
  dominada:   { p: [P([96, 80], [98, 36], [100, -7], [84, 138]), P([90, 54], [94, 10], [100, -7], [76, 108])], d: [['linea', 60, -9, 140, -9, 5]] },
  colgado:    { p: [P([97, 80], [99, 36], [100, -7], [94, 140]), P([99, 80], [99, 36], [100, -7], [98, 140])], d: [['linea', 60, -9, 140, -9, 5]] },
  superman:   { p: [P([92, 137], [136, 137], [179, 139], [31, 139]), P([92, 137], [134, 123], [174, 106], [33, 121])] },

  curl:       { p: [P([92, 80], [94, 36], [98, 79], [94, 141]), P([92, 80], [94, 36], [110, 40], [94, 141])], o: [['manc', 'm']] },
  curlBarra:  { p: [P([92, 80], [94, 36], [98, 79], [94, 141]), P([92, 80], [94, 36], [110, 40], [94, 141])], o: [['barraCh', 'm']] },
  triceps:    { p: [P([92, 80], [94, 36], [78, 18], [94, 141]), P([92, 80], [94, 36], [99, -7], [94, 141])], o: [['manc', 'm']] },
  patadaTri:  { p: [P([74, 86], [113, 66], [98, 92], [92, 141]), P([74, 86], [113, 66], [70, 74], [92, 141])], o: [['manc', 'm']] },
  triPolea:   { p: [P([88, 81], [92, 37], [112, 50], [90, 141]), P([88, 81], [92, 37], [102, 79], [90, 141])], o: [['cable', 'm', 118, -26], ['barraL', 'm']] },
  fondosSilla:{ p: [P([90, 100], [80, 60], [74, 103], [144, 139]), P([92, 125], [84, 82], [74, 103], [144, 139])], d: [['rect', 42, 107, 38, 7], ['linea', 48, 114, 48, 145, 5], ['linea', 74, 114, 74, 145, 5]] },
  fondosPar:  { p: [P([98, 72], [102, 28], [102, 71], [80, 124]), P([92, 92], [108, 51], [102, 71], [74, 140])], d: [['linea', 70, 73, 140, 73, 5], ['linea', 134, 73, 134, 145, 5]] },

  plancha:    { p: [P([86, 121], [127, 110], [148, 138], [25, 139]), P([86, 120], [127, 109], [148, 138], [25, 139])] },
  planchaLateral:{ p: [P([86, 133], [124, 112], [146, 138], [27, 140], { m2: [126, 69] }), P([85, 121], [124, 105], [146, 138], [27, 140], { m2: [126, 62] })] },
  bicho:      { p: [P([106, 136], [62, 136], [64, 93], [138, 106], { m2: [64, 93], f2: [138, 106] }), P([106, 136], [62, 136], [22, 122], [138, 106], { m2: [64, 93], f2: [166, 126] })] },
  birddog:    { p: [P([84, 109], [126, 102], [126, 141], [54, 139], { m2: [126, 141], f2: [54, 139] }), P([84, 109], [126, 102], [126, 141], [54, 139], { m2: [168, 92], f2: [23, 100] })] },
  crunch:     { p: [P([106, 136], [62, 136], [48, 126], [140, 141]), P([106, 136], [70, 112], [60, 98], [140, 141])] },
  bicicletaAbd:{ p: [P([104, 136], [66, 114], [58, 98], [128, 106], { f2: [162, 118] }), P([104, 136], [66, 114], [58, 98], [162, 118], { f2: [128, 106] })] },
  elevPiernas:{ p: [P([104, 136], [60, 136], [98, 141], [165, 134]), P([104, 136], [60, 136], [98, 141], [112, 75])] },
  rodillasColgado:{ p: [P([98, 80], [100, 36], [100, -7], [94, 141]), P([96, 78], [99, 36], [100, -7], [122, 96])], d: [['linea', 60, -9, 140, -9, 5]] },
  rueda:      { p: [P([72, 110], [106, 84], [120, 124], [44, 139]), P([98, 118], [140, 108], [178, 128], [44, 139])], o: [['rueda', 'm']] },
  pallof:     { p: [P([88, 81], [90, 37], [106, 52], [92, 141]), P([88, 81], [90, 37], [132, 48], [92, 141])], o: [['cable', 'm', 106, 150]] },
  crunchPolea:{ p: [P([80, 108], [92, 66], [106, 52], [50, 139]), P([76, 108], [108, 94], [118, 78], [50, 139])], o: [['cable', 'm', 130, -26]] },
  giros:      { p: [P([88, 136], [68, 97], [104, 106], [138, 134]), P([88, 136], [68, 97], [86, 128], [138, 134])], o: [['manc', 'm']] },
  granjero:   { p: [P([94, 81], [96, 37], [98, 80], [110, 141], { f2: [74, 137], m2: [100, 80] }), P([94, 80], [96, 36], [98, 79], [92, 141], { f2: [98, 132], m2: [100, 79] }), P([94, 81], [96, 37], [98, 80], [74, 137], { f2: [110, 141], m2: [100, 80] }), P([94, 80], [96, 36], [98, 79], [98, 132], { f2: [92, 141], m2: [100, 79] })], o: [['manc', 'm']], ciclo: true, v: 520 },

  jack:       { p: [F([100, 80], [100, 36], 20, 7, { ym: 78 }), F([100, 76], [100, 32], 16, 30, { ym: -8 })], v: 420 },
  rodillas:   { p: [P([92, 80], [95, 36], [110, 58], [92, 141], { f2: [114, 106], m2: [78, 62] }), P([92, 80], [95, 36], [78, 62], [114, 106], { f2: [92, 141], m2: [110, 58] })], v: 380 },
  escalador:  { p: [P([88, 113], [128, 97], [129, 141], [31, 139], { f2: [92, 137] }), P([88, 113], [128, 97], [129, 141], [92, 137], { f2: [31, 139] })], v: 380 },
  burpee:     { p: [P([92, 80], [94, 36], [97, 79], [94, 141]), P([76, 116], [108, 98], [118, 139], [92, 141]), P([80, 115], [121, 98], [121, 141], [24, 139]), P([76, 116], [108, 98], [118, 139], [92, 141]), P([94, 64], [95, 20], [99, -22], [92, 125])], ciclo: true, v: 620 },
  sentSalto:  { p: [P([72, 104], [96, 68], [78, 100], [94, 141]), P([94, 62], [95, 18], [99, -24], [92, 123])], v: 520 },
  boxeo:      { p: [P([90, 82], [93, 38], [136, 36], [108, 141], { f2: [74, 141], m2: [106, 32] }), P([90, 82], [95, 38], [108, 32], [108, 141], { f2: [74, 141], m2: [138, 36] })], v: 360 },
  cuerda:     { p: [P([93, 80], [94, 36], [108, 72], [94, 141]), P([93, 70], [94, 26], [108, 62], [93, 131])], o: [['cuerda', 'm']], v: 300 },
  caminar:    { p: [P([94, 81], [97, 37], [112, 72], [112, 135], { f2: [74, 141], m2: [84, 76] }), P([94, 80], [97, 36], [100, 77], [93, 138], { f2: [98, 128], m2: [98, 77] }), P([94, 81], [97, 37], [84, 76], [74, 141], { f2: [112, 135], m2: [112, 72] }), P([94, 80], [97, 36], [98, 77], [98, 128], { f2: [93, 138], m2: [100, 77] })], d: [['linea', 46, 149, 150, 137, 6], ['linea', 146, 136, 152, 70, 5]], ciclo: true, v: 480 },
  bici:       { p: [P([78, 78], [104, 43], [138, 62], [106, 126], { f2: [106, 100] }), P([78, 78], [104, 43], [138, 62], [93, 113], { f2: [119, 113] }), P([78, 78], [104, 43], [138, 62], [106, 100], { f2: [106, 126] }), P([78, 78], [104, 43], [138, 62], [119, 113], { f2: [93, 113] })], d: [['linea', 66, 84, 90, 84, 7], ['linea', 78, 86, 88, 140, 5], ['linea', 140, 66, 132, 140, 5], ['linea', 70, 143, 150, 143, 5], ['anillo', 106, 113, 17]], ciclo: true, v: 300 },
  remoErg:    { p: [P([92, 120], [108, 79], [146, 98], [134, 132]), P([72, 120], [60, 78], [80, 98], [134, 132])], d: [['linea', 40, 138, 168, 138, 5], ['linea', 142, 114, 134, 140, 5]], o: [['cable', 'm', 176, 104], ['asiento', 'h']] },

  gato:       { p: [P([84, 109], [126, 104], [126, 141], [54, 139], { curva: -13, cab: [10, 12] }), P([84, 107], [126, 102], [126, 141], [54, 139], { curva: 9, cab: [13, -8] })] },
  balanceo:   { p: [P([96, 80], [97, 36], [136, 48], [130, 124], { f2: [96, 141] }), P([96, 80], [98, 36], [136, 48], [64, 130], { f2: [96, 141] })], d: [['rect', 138, 10, 8, 135]] },
  flexorCadera:{ p: [P([86, 108], [88, 64], [91, 107], [116, 141], { f2: [42, 138] }), P([95, 110], [94, 66], [98, 23], [118, 141], { f2: [42, 138] })], v: 1600 },
  oruga:      { p: [P([92, 80], [94, 36], [97, 79], [70, 141]), P([72, 80], [100, 106], [112, 141], [66, 140]), P([92, 110], [131, 98], [134, 141], [36, 139]), P([72, 80], [100, 106], [112, 141], [66, 140])].map((x, i) => i ? x : P([72, 80], [74, 36], [77, 79], [70, 141])), ciclo: true, v: 1000 },
  estFemoral: { p: [P([70, 134], [72, 90], [106, 112], [131, 136]), P([70, 134], [103, 106], [130, 130], [131, 136])], v: 1800 },
  estCuad:    { p: [P([96, 80], [97, 36], [80, 76], [80, 112], { f2: [96, 141], m2: [134, 50] }), P([96, 80], [97, 36], [72, 72], [68, 78], { f2: [96, 141], m2: [134, 50] })], d: [['rect', 138, 10, 8, 135]], v: 1800 },
  estGluteo:  { p: [P([100, 136], [56, 136], [94, 120], [128, 104], { f2: [116, 100] }), P([98, 134], [56, 136], [92, 110], [112, 92], { f2: [104, 92] })], v: 1800 },
  estPantorrilla: { p: [P([92, 86], [112, 48], [146, 54], [112, 141], { f2: [54, 137] }), P([98, 88], [118, 50], [146, 56], [114, 141], { f2: [54, 137] })], d: [['rect', 148, 10, 8, 135]], v: 1800 },
  nino:       { p: [P([68, 112], [108, 126], [146, 138], [54, 140]), P([64, 116], [104, 129], [146, 139], [54, 140])], v: 2000 },
  cobra:      { p: [P([92, 137], [134, 130], [132, 139], [31, 140]), P([92, 136], [128, 111], [136, 140], [31, 140])], v: 1800 },
  estPecho:   { p: [F([100, 80], [100, 36], 46, 12, { ym: 8 }), F([100, 84], [100, 40], 46, 12, { ym: 6 })], d: [['rect', 44, -12, 7, 157], ['rect', 149, -12, 7, 157]], v: 1800 },
  estHombro:  { p: [F([100, 80], [100, 36], [-24, 8], 12, { ym: [46, 60] }), F([100, 80], [100, 36], [-30, -8], 12, { ym: [42, 46] })], v: 1800 },
};

/* ---------- geometría ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
function hueso(a, b, l1, l2, dir) { // articulación intermedia entre a y b
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.01;
  const max = l1 + l2 - 0.05, min = Math.abs(l1 - l2) + 0.5;
  let fin = b;
  if (d > max) { fin = [a[0] + dx / d * max, a[1] + dy / d * max]; d = max; }
  if (d < min) d = min;
  dx = fin[0] - a[0]; dy = fin[1] - a[1];
  const n = Math.hypot(dx, dy) || 0.01, x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return { j: [a[0] + dx / n * x + dy / n * y * dir, a[1] + dy / n * x - dx / n * y * dir], fin };
}
const mezcla = (a, b, t) => Array.isArray(a) ? a.map((v, i) => lerp(v, Array.isArray(b) ? b[i] : b, t)) : typeof a === 'number' && typeof b === 'number' ? lerp(a, b, t) : a;
function entre(a, b, t) {
  const o = { ...a };
  for (const q of ['h', 's', 'm', 'f', 'm2', 'f2', 'toe', 'curva', 'cab', 'ym', 'yf', 'cx']) {
    const va = a[q] ?? (q === 'm2' && b.m2 ? a.m : q === 'f2' && b.f2 ? a.f : q === 'yf' && b.yf ? [141, 141] : q === 'cx' && b.cx ? a.h[0] : undefined);
    const vb = b[q] ?? (q === 'm2' && a.m2 ? b.m : q === 'f2' && a.f2 ? b.f : q === 'yf' && a.yf ? [141, 141] : undefined);
    if (va === undefined || vb === undefined) continue;
    const par = x => Array.isArray(x) ? x : [x, x];
    o[q] = Array.isArray(va) !== Array.isArray(vb) ? mezcla(par(va), par(vb), t) : mezcla(va, vb, t);
  }
  return o;
}

/* ---------- dibujo ---------- */
const r1 = n => Math.round(n * 10) / 10;
const tr = (pts) => 'M' + pts.map(p => `${r1(p[0])} ${r1(p[1])}`).join('L');
const par = v => Array.isArray(v) ? v : [v, v];

function cuerpo(p) {
  if (p.frente) {
    const [sx, sy] = p.s, [hx, hy] = p.h, cx = p.cx ?? hx, AH = 13, AC = 8;
    const ym = par(p.ym ?? 78), m = par(p.m), f = par(p.f), yf = par(p.yf ?? 141);
    const lado = (sg, i) => {
      const s = [sx + sg * AH, sy + 2], h = [hx + sg * AC, hy];
      const mano = [sx + sg * m[i], ym[i]], pie = [cx + sg * f[i], yf[i]];
// de frente, el codo queda abajo y hacia afuera
      const b = [1, -1].map(d => hueso(s, mano, BRAZO, ANTE, d)).sort((x, y) => (y.j[1] + sg * y.j[0] * 0.6) - (x.j[1] + sg * x.j[0] * 0.6))[0];
      const l = hueso(h, pie, MUSLO, PIERNA, sg * 1);
      return { s, h, codo: b.j, mano: b.fin, rod: l.j, pie: l.fin, sg };
    };
    const I = lado(-1, 0), D = lado(1, 1);
    return {
      lejos: '', torso: `M${r1(sx - AH)} ${r1(sy + 2)}L${r1(sx + AH)} ${r1(sy + 2)}L${r1(hx + AC)} ${r1(hy)}L${r1(hx - AC)} ${r1(hy)}Z`, torsoLleno: true,
      cab: [sx, sy - 17],
      pierna: [I, D].map(q => tr([q.h, q.rod, q.pie, [q.pie[0] + q.sg * 7, q.pie[1] + 4]])).join(''),
      brazo: [I, D].map(q => tr([q.s, q.codo, q.mano])).join(''),
      ptos: { m: D.mano, mI: I.mano, s: p.s, h: p.h, f: D.pie },
    };
  }
  const { h, s } = p;
  const pierna = (f, toe) => {
    const q = hueso(h, f, MUSLO, PIERNA, RODILLA), pi = q.fin, vx = pi[0] - q.j[0], vy = pi[1] - q.j[1], n = Math.hypot(vx, vy) || 1;
    const plano = pi[1] >= 136 && vy > 0 && Math.abs(vx) < vy * 1.5;      // pie apoyado en el piso
    const t = toe || (plano ? [pi[0] + 12, PISO - 1] : [pi[0] + vy / n * 10, Math.min(PISO, pi[1] - vx / n * 10)]);
    return { d: tr([h, q.j, pi, t]), pi };
  };
  const brazo = m => { const q = hueso(s, m, BRAZO, ANTE, CODO); return { d: tr([s, [q.j[0], Math.min(q.j[1], 141)], q.fin]), m: q.fin }; };
  const L1 = pierna(p.f, p.toe), B1 = brazo(p.m);
  const dx = s[0] - h[0], dy = s[1] - h[1], n = Math.hypot(dx, dy) || 1;
  const cab = p.cab ? [s[0] + p.cab[0], s[1] + p.cab[1]] : [s[0] + dx / n * 17, s[1] + dy / n * 17];
  const mid = [(h[0] + s[0]) / 2 + dy / n * (p.curva || 0) * -1, (h[1] + s[1]) / 2 + (p.curva || 0)];
  return {
    lejos: (p.f2 ? pierna(p.f2).d : '') + (p.m2 ? brazo(p.m2).d : ''),
    torso: p.curva ? `M${r1(h[0])} ${r1(h[1])}Q${r1(mid[0])} ${r1(mid[1])} ${r1(s[0])} ${r1(s[1])}` : tr([h, s]),
    cab, pierna: L1.d, brazo: B1.d, ptos: { m: B1.m, s, h, f: L1.pi },
  };
}

function fondo(d = []) {
  return d.map(([t, ...v]) => t === 'rect' ? `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" rx="2" class="f-eq"/>`
    : t === 'linea' ? `<path d="M${v[0]} ${v[1]}L${v[2]} ${v[3]}" class="f-eql" stroke-width="${v[4]}"/>`
    : t === 'anillo' ? `<circle cx="${v[0]}" cy="${v[1]}" r="${v[2]}" class="f-eql" stroke-width="4" fill="none"/>`
    : `<circle cx="${v[0]}" cy="${v[1]}" r="${v[2]}" class="f-eq"/>`).join('');
}
function objeto([t, en, a = 0, b = 0], pt) {
  const uno = q => {
    const x = r1(q[0]), y = r1(q[1]);
    switch (t) {
      case 'barra': return `<circle cx="${x + a}" cy="${y + b}" r="19" class="f-disco"/><circle cx="${x + a}" cy="${y + b}" r="5" class="f-hub"/>`;
      case 'barraCh': return `<circle cx="${x}" cy="${y}" r="11" class="f-disco"/><circle cx="${x}" cy="${y}" r="4" class="f-hub"/>`;
      case 'manc': return `<rect x="${x - 10}" y="${y - 5}" width="20" height="10" rx="3" class="f-disco"/><rect x="${x - 4}" y="${y - 3}" width="8" height="6" class="f-hub"/>`;
      case 'kettle': return `<path d="M${x - 5} ${y + 8}V${y}H${x + 5}V${y + 8}" class="f-eql" stroke-width="3" fill="none"/><circle cx="${x}" cy="${y + 13}" r="9" class="f-disco"/>`;
      case 'cable': return `<path d="M${x} ${y}L${a} ${b}" class="f-cable"/>`;
      case 'barraL': return `<path d="M${x - 9} ${y}H${x + 9}" class="f-eql" stroke-width="5"/>`;
      case 'rodillo': return `<circle cx="${x}" cy="${y - 3}" r="6" class="f-disco"/>`;
      case 'plataforma': return `<path d="M${x - 8} ${y - 22}L${x + 24} ${y + 14}" class="f-eql" stroke-width="7"/>`;
      case 'rueda': return `<circle cx="${x}" cy="${y + 6}" r="12" class="f-disco"/><circle cx="${x}" cy="${y + 6}" r="4" class="f-hub"/>`;
      case 'asiento': return `<rect x="${x - 12}" y="${y + 7}" width="24" height="6" rx="2" class="f-disco"/>`;
      case 'cuerda': return `<ellipse cx="${x - 14}" cy="${y - 4}" rx="30" ry="78" class="f-cable" fill="none"/>`;
      default: return '';
    }
  };
  if (t === 'barraF') return `<path d="M${r1(pt.mI[0] - 34)} ${r1(pt.m[1])}H${r1(pt.m[0] + 34)}" class="f-eql" stroke-width="4"/>` + [pt.mI[0] - 28, pt.m[0] + 22].map(x => `<rect x="${r1(x)}" y="${r1(pt.m[1] - 17)}" width="7" height="34" rx="2" class="f-disco"/>`).join('');
  return uno(pt[en]) + (pt.mI && en === 'm' ? uno(pt.mI) : '');
}

function partes(an, p) {
  const c = cuerpo(p), o = an.o || [];
  return {
    obj: o.filter(x => x[0] === 'cable' || x[0] === 'plataforma').map(x => objeto(x, c.ptos)).join('') ,
    enc: o.filter(x => x[0] !== 'cable' && x[0] !== 'plataforma').map(x => objeto(x, c.ptos)).join(''), c,
  };
}
// foco: grupo muscular que se pinta en color
const foco = g => ({ piernas: 'pierna', cardio: 'pierna', brazos: 'brazo', hombros: 'brazo' }[g] || 'torso');

export function figura(anim, { grupo = '', t = 1, clase = '' } = {}) {
  const an = A[anim] || A.sentadilla, [a, b] = [an.p[0], an.p[1]], { obj, enc, c } = partes(an, entre(a, b, t)), fo = foco(grupo);
  return `<svg class="figura ${clase}" viewBox="0 -32 200 184" data-anim="${anim}" aria-hidden="true">
<path d="M8 147H192" class="f-piso"/>${fondo(an.d)}<g data-p="obj">${obj}</g>
<path data-p="lejos" d="${c.lejos}" class="f-lejos"/>
<path data-p="pierna" d="${c.pierna}" class="f-c ${fo === 'pierna' ? 'f-foco' : ''}"/>
<path data-p="torso" d="${c.torso}" class="f-c f-torso ${c.torsoLleno ? 'f-lleno' : ''} ${fo === 'torso' ? 'f-foco' : ''}"/>
<circle data-p="cab" cx="${r1(c.cab[0])}" cy="${r1(c.cab[1])}" r="9.5" class="f-cab"/>
<path data-p="brazo" d="${c.brazo}" class="f-c f-brazo ${fo === 'brazo' ? 'f-foco' : ''}"/><g data-p="enc">${enc}</g></svg>`;
}

/* ---------- animación: un solo reloj para todas las figuras marcadas ---------- */
let vivas = [], reloj = 0;
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const suave = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function pinta(v, ms) {
  const { an, ps } = v, n = an.p.length, dur = an.v || 1150, pausa = an.v ? 0 : 260, paso = dur + pausa;
  const pos = ms / paso, i = Math.floor(pos), t = suave(Math.min(1, (pos - i) * paso / dur));
  const orden = an.ciclo ? [i % n, (i + 1) % n] : (i % 2 ? [1, 0] : [0, 1]);
  const { obj, enc, c } = partes(an, entre(an.p[orden[0]], an.p[orden[1]], t));
  ps.lejos.setAttribute('d', c.lejos); ps.pierna.setAttribute('d', c.pierna); ps.torso.setAttribute('d', c.torso); ps.brazo.setAttribute('d', c.brazo);
  ps.cab.setAttribute('cx', r1(c.cab[0])); ps.cab.setAttribute('cy', r1(c.cab[1]));
  if (an.o) { ps.obj.innerHTML = obj; ps.enc.innerHTML = enc; }
}
function tic(ms) {
  vivas = vivas.filter(v => v.el.isConnected);
  vivas.forEach(v => pinta(v, ms - (v.t0 ??= ms)));
  reloj = vivas.length ? requestAnimationFrame(tic) : 0;
}
export function animar(raiz) {
  if (quieto()) return;
  raiz.querySelectorAll('svg.figura.viva').forEach(el => {
    if (vivas.some(v => v.el === el)) return;
    const ps = {}; el.querySelectorAll('[data-p]').forEach(x => ps[x.dataset.p] = x);
    vivas.push({ el, ps, an: A[el.dataset.anim] || A.sentadilla });
  });
  if (!reloj && vivas.length) reloj = requestAnimationFrame(tic);
}
export const ANIMS = A;
