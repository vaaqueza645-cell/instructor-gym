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
  hiperext: { p: [P([92, 92], [125, 121], [118, 102], [52, 137]), P([92, 92], [124, 62], [116, 80], [52, 137])], d: [['rect', 84, 99, 22, 8], ['linea', 96, 107, 96, 145, 5], ['linea', 46, 122, 46, 145, 5], ['linea', 46, 124, 56, 120, 7]] },
  zancada:    { p: [P([92, 88], [94, 44], [97, 87], [116, 141], { f2: [64, 139] }), P([90, 112], [92, 68], [94, 111], [116, 141], { f2: [60, 139] })] },
  zancadaManc:{ p: [P([92, 88], [94, 44], [97, 87], [116, 141], { f2: [64, 139] }), P([90, 112], [92, 68], [94, 111], [116, 141], { f2: [60, 139] })], o: [['manc', 'm']] },
  bulgara:    { p: [P([94, 83], [98, 39], [100, 82], [106, 141], { f2: [50, 104] }), P([86, 108], [98, 66], [100, 109], [106, 141], { f2: [46, 104] })], d: [['rect', 26, 109, 34, 36]] },
  bulgaraManc:{ p: [P([94, 83], [98, 39], [100, 82], [106, 141], { f2: [50, 104] }), P([86, 108], [98, 66], [100, 109], [106, 141], { f2: [46, 104] })], d: [['rect', 26, 109, 34, 36]], o: [['manc', 'm']] },
  subida:     { p: [P([88, 82], [94, 38], [97, 80], [122, 113], { f2: [86, 141] }), P([120, 52], [122, 8], [125, 51], [122, 113], { f2: [106, 112] })], d: [['rect', 106, 118, 46, 27]] },
  lateral:    { p: [F([100, 80], [100, 36], 16, [8, 8], { ym: 70 }), F([122, 103], [114, 62], 10, [46, 30], { ym: 92, cx: 100 })] },
  extCuad:    { p: [P([76, 100], [66, 57], [84, 96], [106, 132]), P([76, 100], [66, 57], [84, 96], [136, 94])], d: [['linea', 58, 54, 70, 106, 7], ['linea', 66, 109, 100, 109, 8], ['linea', 82, 112, 82, 145, 5]], o: [['rodillo', 'f']] },
  curlFem:    { p: [P([104, 104], [148, 104], [152, 130], [44, 108]), P([104, 104], [148, 104], [152, 130], [70, 73])], d: [['linea', 76, 113, 160, 113, 8], ['linea', 90, 116, 90, 145, 5], ['linea', 146, 116, 146, 145, 5]], o: [['rodillo', 'f']] },
  curlDesliz: { p: [P([100, 116], [60, 134], [96, 140], [128, 141]), P([101, 124], [60, 134], [96, 140], [160, 139])] },
  pantorrilla:{ p: [P([96, 70], [97, 26], [100, 69], [95, 131], { toe: [107, 127] }), P([98, 57], [99, 13], [102, 56], [97, 117], { toe: [105, 128] })], d: [['rect', 95, 131, 42, 14]] },

  flexion:    { p: [P([88, 115], [128, 97], [129, 141], [31, 139]), P([89, 130], [132, 124], [129, 141], [31, 139])] },
  flexRodillas:{ p: [P([93, 121], [130, 98], [131, 141], [42, 120]), P([95, 131], [134, 124], [131, 141], [42, 120])] },
  flexInclinada:{ p: [P([98, 100], [130, 70], [142, 110], [52, 139]), P([105, 109], [144, 92], [142, 110], [52, 139])], d: [['rect', 134, 114, 40, 31]] },
  flexDeclinada: { p: [P([88, 103], [132, 98], [132, 141], [26.3, 98]), P([88, 111], [131, 123], [132, 141], [26.3, 98])], d: [['rect', 10, 112, 34, 33]] },
  pica:       { p: [P([90, 84], [118, 107], [142, 141], [62, 139]), P([94, 86], [130, 120], [142, 141], [62, 139])] },
  pressBanca: { p: [P([110, 106], [66, 106], [76, 92], [138, 141]), P([110, 106], [66, 106], [68, 63], [138, 141])], d: [['rect', 38, 113, 84, 7], ['linea', 48, 120, 48, 145, 5], ['linea', 112, 120, 112, 145, 5]], o: [['barra', 'm']] },
  pressBancaManc: { p: [P([110, 106], [66, 106], [76, 92], [138, 141]), P([110, 106], [66, 106], [68, 63], [138, 141])], d: [['rect', 38, 113, 84, 7], ['linea', 48, 120, 48, 145, 5], ['linea', 112, 120, 112, 145, 5]], o: [['manc', 'm']] },
  pressPiso:  { p: [P([102, 136], [60, 136], [74, 120], [134, 141]), P([102, 136], [60, 136], [62, 93], [134, 141])], o: [['manc', 'm']] },
  pressInclinado:{ p: [P([104, 114], [74, 82], [90, 74], [136, 141]), P([104, 114], [74, 82], [84, 40], [136, 141])], d: [['linea', 50, 70, 94, 122, 8], ['linea', 94, 122, 122, 122, 8], ['linea', 100, 124, 100, 145, 5]], o: [['manc', 'm']] },
  pressMaq:   { p: [P([82, 106], [78, 62], [96, 68], [118, 141]), P([82, 106], [78, 62], [121, 66], [118, 141])], d: [['linea', 68, 50, 70, 112, 7], ['linea', 70, 115, 106, 115, 8], ['linea', 86, 118, 86, 145, 5]], o: [['rodillo', 'm']] },
  pressBanda: { p: [P([90, 81], [92, 37], [106, 50], [104, 141], { f2: [78, 141] }), P([90, 81], [93, 37], [136, 42], [104, 141], { f2: [78, 141] })], o: [['cable', 'm', 20, 44]] },
  apertura: { p: [F([100, 80], [100, 36], 54, 20, { ym: 42, yf: 122, c: [34, 41] }), F([100, 80], [100, 36], 9, 20, { ym: 30, yf: 122, c: [19, 37] })], d: [['banca', 84, 8, 32, 84]], o: [['manc', 'm']], piso: false, nota: 'Vista desde arriba: estás acostado en el banco' },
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

  plancha:    { p: [P([86, 129.1], [127, 120.5], [148.9, 142.5], [25, 140]), P([86, 128.3], [127, 120.5], [148.9, 142.5], [25, 140])] },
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
  nino: { p: [P([64, 123], [107, 130], [147, 141], [62, 140], { emp: 1 }), P([61, 126], [104, 134], [145, 142], [60, 140], { emp: 1 })], v: 2000 },
  cobra:      { p: [P([92, 137], [134, 130], [132, 139], [31, 140]), P([92, 136], [128, 111], [136, 140], [31, 140])], v: 1800 },
  estPecho:   { p: [F([100, 80], [100, 36], 46, 12, { ym: 8 }), F([100, 84], [100, 40], 46, 12, { ym: 6 })], d: [['rect', 44, -12, 7, 157], ['rect', 149, -12, 7, 157]], v: 1800 },
  estHombro:  { p: [F([100, 80], [100, 36], [-24, 8], 12, { ym: [46, 60] }), F([100, 80], [100, 36], [-30, -8], 12, { ym: [42, 46] })], v: 1800 },
};

/* ---------- variantes: mismo movimiento, equipo correcto ---------- */
const V = (base, x = {}) => ({ ...A[base], ...x, p: x.p || (x.mov ? A[base].p.map(x.mov) : A[base].p) });
const TORRE = (x, y, xp) => ['torre', x, y, xp ?? x];
Object.assign(A, {
  sentSilla: V('sentadilla', { d: [['silla', 30, 112]], p: [P([92, 80], [94, 36], [116, 70], [94, 141]), P([66, 103], [88, 65], [130, 70], [94, 141])] }),
  gobletK: V('goblet', { o: [['kettle', 'm']] }),
  gobletMoch: V('goblet', { o: [['mochila', 'm', 2, 4]] }),
  goblet: V('goblet', { o: [['mancV', 'm']] }),
  sentFrontal: { p: [P([92, 80], [93, 36], [104, 34], [94, 141]), P([72, 109], [90, 69], [101, 66], [94, 141])], o: [['barra', 's', 9, -3]] },
  hack: { p: [P([87, 79], [65, 41], [80, 58], [122, 130]), P([103, 106], [81, 68], [96, 86], [122, 130])], d: [['linea', 40, 22, 96, 122, 5], ['linea', 110, 143, 138, 119, 8]], o: [['respaldo', 's']] },
  hipthrustM: V('hipthrust', { o: [['manc', 'h', 2, -11]] }),
  abduccion: V('abduccion', { o: [['bandaPies', 'f']], nota: 'Vista de frente' }),
  abductora: { p: [F([100, 98], [100, 54], 14, 8, { ym: 98, k: [9, 112] }), F([100, 98], [100, 54], 14, 30, { ym: 98, k: [33, 110] })], d: [['rect', 80, 30, 40, 74], ['rect', 72, 102, 56, 8], ['linea', 100, 110, 100, 145, 6]], o: [['almohada', 'k']], nota: 'Vista de frente' },
  curlFemBanda: { p: [P([100, 137], [144, 137], [160, 143], [39, 140]), P([100, 137], [144, 137], [160, 143], [72, 108])], o: [['banda', 'f', 8, 142]] },
  pantorrillaManc: V('pantorrilla', { o: [['manc', 'm']] }),
  pantorrillaMaq: V('pantorrilla', { o: [['almohadaH', 's']] }),
  flexPared: { p: [P([98, 82], [110, 39], [147, 46], [84, 141]), P([106, 84], [126, 45], [147, 47], [84, 141])], d: [['rect', 149, -40, 12, 185]] },
  flexMochila: V('flexion', { o: [['mochilaEsp']] }),
  apertura: { p: [F([100, 80], [100, 36], 54, 20, { ym: 42, yf: 122 }), F([100, 80], [100, 36], 8, 20, { ym: 34, yf: 122 })], d: [['banca', 84, 8, 32, 84]], o: [['manc', 'm']], piso: false, nota: 'Vista desde arriba: estás acostado en el banco' },
  cruce: { p: [F([100, 80], [100, 36], 52, 10, { ym: 42 }), F([100, 80], [100, 36], 5, 10, { ym: 56 })], d: [['torre', 22, 34, 22], ['torre', 164, 34, 164]], o: [['cable2', 'm', 22, 34, 164, 34]], nota: 'Vista de frente' },
  peckDeck: { p: [F([100, 98], [100, 54], 42, 12, { ym: 52, k: [12, 112] }), F([100, 98], [100, 54], 7, 12, { ym: 60, k: [12, 112] })], d: [['rect', 82, 26, 36, 74], ['rect', 74, 102, 52, 8], ['linea', 100, 110, 100, 145, 6]], o: [['almohada', 'm']], nota: 'Vista de frente' },
  pressHombro: V('pressHombro', { nota: 'Vista de frente' }),
  pressBotellas: V('pressHombro', { o: [['botella', 'm']], nota: 'Vista de frente' }),
  pressHombroMaq: { p: [F([100, 98], [100, 54], 27, 12, { ym: 44, k: [12, 112] }), F([100, 98], [100, 54], 22, 12, { ym: 13, k: [12, 112] })], d: [['rect', 82, 22, 36, 78], ['rect', 74, 102, 52, 8], ['linea', 100, 110, 100, 145, 6], ['linea', 54, -20, 54, 145, 5], ['linea', 146, -20, 146, 145, 5]], o: [['palanca', 'm']], nota: 'Vista de frente' },
  pressHombroBanda: V('pressHombro', { o: [['bandaF', 'm']], nota: 'Vista de frente' }),
  omoplatos: { p: [F([100, 80], [100, 36], 34, 10, { ym: 20 }), F([100, 80], [100, 36], 20, 10, { ym: -5 })], d: [['muro']], nota: 'Vista de frente, con la espalda en la pared', v: 1500 },
  pressMilitar: V('pressMilitar', { nota: 'Vista de frente' }),
  elevLateral: V('elevLateral', { nota: 'Vista de frente' }),
  elevBotellas: V('elevLateral', { o: [['botella', 'm']], nota: 'Vista de frente' }),
  elevBanda: V('elevLateral', { o: [['bandaF', 'm']], nota: 'Vista de frente' }),
  elevPolea: { p: [F([100, 80], [100, 36], [16, 8], 10, { ym: [76, 80] }), F([100, 80], [100, 36], [16, 56], 10, { ym: [76, 38] })], d: [TORRE(42, 136)], o: [['cableD', 'm', 42, 136]], nota: 'Vista de frente' },
  pajaros: { p: [F([100, 82], [100, 62], 10, 12, { ym: 102, cab: [0, -3] }), F([100, 82], [100, 62], 52, 12, { ym: 54, cab: [0, -3] })], o: [['manc', 'm']], nota: 'Vista de frente, con el torso inclinado hacia ti' },
  separaBanda: { p: [F([100, 80], [100, 36], 10, 12, { ym: 46, atras: true }), F([100, 80], [100, 36], 55, 12, { ym: 40, atras: true })], o: [['bandaM', 'm']], nota: 'Vista de espaldas' },
  angeles: { p: [P([92, 137], [136, 136], [179, 130], [31, 139]), P([92, 137], [135, 131], [96, 124], [31, 139])], v: 1700 },
  remoMoch: V('remoUna', { o: [['mochila', 'm', 0, 12]], d: [['silla', 116, 112]] }),
  remoUna: V('remoUna', { p: [P([78, 84], [119, 69], [117, 112], [66, 141], { m2: [134, 108], f2: [96, 141] }), P([78, 84], [119, 69], [94, 84], [66, 141], { m2: [134, 108], f2: [96, 141] })], d: [['banco', 116, 112, 52]] }),
  remoMaq: { p: [P([74, 108], [84, 65], [125, 70], [104, 141]), P([74, 108], [84, 65], [92, 78], [104, 141])], d: [['rect', 58, 115, 36, 8], ['linea', 76, 123, 76, 145, 6], ['linea', 101, 62, 101, 92, 9], ['linea', 101, 92, 112, 145, 5], TORRE(160, 70)], o: [['cable', 'm', 160, 70], ['palanca', 'm']] },
  remoBanda: { p: [P([66, 134], [72, 91], [114, 104], [126, 137]), P([66, 134], [63, 90], [80, 108], [126, 137])], o: [['banda', 'm', 132, 130]] },
  remoSentado: V('remoSentado', { d: [['rect', 48, 131, 50, 7], ['linea', 72, 138, 72, 145, 5], ['rect', 136, 112, 6, 33], TORRE(160, 98)], o: [['cable', 'm', 160, 98], ['palanca', 'm']] }),
  dominadaBanda: V('dominada', { o: [['banda', 'f', 104, -8]] }),
  jalon: V('jalon', { d: [['rect', 70, 117, 36, 7], ['linea', 86, 124, 86, 145, 5], ['linea', 104, 103, 116, 103, 9], TORRE(150, -22, 102)] }),
  jalonBanda: { p: [P([84, 108], [88, 64], [104, 22], [54, 139]), P([84, 108], [85, 64], [99, 56], [54, 139])], d: [['puerta', 130]], o: [['banda', 'm', 131, -20]] },
  jalonPiso: { p: [P([92, 137], [134, 126], [176, 118], [31, 139], { emp: 1 }), P([92, 137], [134, 122], [147, 134], [31, 139], { emp: 1 })], o: [['toalla', 'm']], v: 1400 },
  curlPolea: V('curl', { d: [TORRE(160, 136)], o: [['cable', 'm', 160, 136], ['barraL', 'm']] }),
  curlBanda: V('curl', { o: [['banda', 'm', 98, 143]] }),
  curlMoch: V('curl', { o: [['mochila', 'm', 2, 14]] }),
  triPolea: V('triPolea', { d: [TORRE(150, -22, 118)] }),
  triBanda: V('triPolea', { d: [['puerta', 126]], o: [['banda', 'm', 127, -20]] }),
  facePull: V('facePull', { d: [TORRE(158, 30)], o: [['cable', 'm', 158, 30]] }),
  crunchPolea: V('crunchPolea', { d: [TORRE(160, -22, 130)] }),
  pallof: V('pallof', { o: [['barraL', 'm']], nota: 'La polea queda a tu costado y quiere girarte' }),
  pallofBanda: V('pallof', { o: [['barraL', 'm']], nota: 'La banda queda a tu costado y quiere girarte' }),
  pressBanda: V('pressBanda', { d: [['puerta', 34]], o: [['banda', 'm', 43, 46]] }),
  planchaLateral: V('planchaLateral', { mov: x => ({ ...x, cara: 'frente' }) }),
  pasoLateral: { p: [F([100, 80], [100, 36], 16, 7, { ym: 78 }), F([104, 80], [104, 36], 34, [7, 30], { ym: 6, cx: 100 })], v: 700, nota: 'Vista de frente' },
  jack: V('jack', { nota: 'Vista de frente' }), lateral: V('lateral', { nota: 'Vista de frente' }), circulos: V('circulos', { nota: 'Vista de frente' }),
  estPecho: V('estPecho', { nota: 'Vista de frente, en el marco de una puerta' }), estHombro: V('estHombro', { nota: 'Vista de frente' }),
  remoInv: V('remoInv', { d: [['mesa', 36, 60, 70]] }),
  pressMaq: V('pressMaq', { o: [['palanca', 'm']] }),
  remoDePie: V('remoDePie', { d: [['puerta', 106]], o: [['toalla', 'm']] }),
  fondosSilla: V('fondosSilla', { d: [['silla', 42, 107]] }),
  bulgara: V('bulgara', { d: [['silla', 24, 109]] }),
  flexMesa: V('flexInclinada', { d: [['mesa', 134, 114, 50]] }),
});

for (const n of ['patada', 'birddog', 'gato', 'cobra', 'superman', 'angeles', 'curlFem', 'curlFemBanda', 'crunchPolea', 'jalonBanda', 'flexRodillas', 'rueda']) A[n] = V(n, { mov: p => ({ ...p, emp: 3 }) });
for (const n of ['bulgara', 'bulgaraManc']) A[n] = V(n, { mov: p => ({ ...p, emp: 2 }) });
for (const [n, sigue] of [['puenteUna', 'h'], ['rdlUna', 's'], ['dominada', 's'], ['dominadaBanda', 's'], ['rodillas', 'nada'], ['boxeo', 'nada'], ['superman', 'm']]) A[n].sigue = sigue;
A.burpee.cuadros = [0, 1, 2, 4].filter(i => A.burpee.p[i]); A.oruga.cuadros = [0, 1, 2];
for (const n of ['pared', 'plancha', 'colgado', 'estPantorrilla', 'nino']) A[n].cuadros = []; // se sostienen quietos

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
  for (const q of ['h', 's', 'm', 'f', 'm2', 'f2', 'toe', 'curva', 'cab', 'ym', 'yf', 'cx', 'k', 'c']) {
    const va = a[q] ?? (q === 'm2' && b.m2 ? a.m : q === 'f2' && b.f2 ? a.f : q === 'yf' && b.yf ? [141, 141] : q === 'cx' && b.cx ? a.h[0] : undefined);
    const vb = b[q] ?? (q === 'm2' && a.m2 ? b.m : q === 'f2' && a.f2 ? b.f : q === 'yf' && a.yf ? [141, 141] : undefined);
    if (va === undefined || vb === undefined) continue;
    const par = x => Array.isArray(x) ? x : [x, x];
    o[q] = Array.isArray(va) !== Array.isArray(vb) ? mezcla(par(va), par(vb), t) : mezcla(va, vb, t);
  }
  return o;
}
const r1 = n => Math.round(n * 10) / 10;
const par = v => Array.isArray(v) ? v : [v, v];
// Curva cerrada y suave que pasa por todos los puntos
function suaveCerrada(p) {
  const n = p.length, g = i => p[(i + n) % n];
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`;
  }
  return d + 'Z';
}
/* Un segmento del cuerpo: eje de a hasta b y su grosor hacia delante y hacia atrás en cada punto.
   "Delante" es el lado de la cara, el cuádriceps y el bíceps. */
function segmento(a, b, perfil, curva = 0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], fr = [d[1], -d[0]];
  const ancho = (t, lado) => {
    let i = 0; while (i < perfil.length - 2 && t > perfil[i + 1][0]) i++;
    const p = perfil[i], q = perfil[i + 1], u = Math.max(0, Math.min(1, (t - p[0]) / (q[0] - p[0])));
    return lerp(p[lado > 0 ? 1 : 2], q[lado > 0 ? 1 : 2], u);
  };
  const pt = (t, lado) => { const w = lado * ancho(t, lado) + 4 * (curva / 2) * t * (1 - t); return [a[0] + d[0] * L * t + fr[0] * w, a[1] + d[1] * L * t + fr[1] * w]; };
  return {
    fr, d, pt,
    forma: () => suaveCerrada([...perfil.map(p => pt(p[0], 1)), ...[...perfil].reverse().map(p => pt(p[0], -1))]),
    // Trozo del segmento: ropa (bordes rectos) o músculo (puntas afinadas)
    zona(t0, t1, lo, hi, punta = true) {
      const n = punta ? 6 : 3, c = (lo + hi) / 2, A1 = [], B1 = [];
      for (let i = 0; i <= n; i++) {
        const t = lerp(t0, t1, i / n), k = punta ? Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * i / n)), 0.6) : 1;
        A1.push(pt(t, c + (hi - c) * k)); B1.unshift(pt(t, c + (lo - c) * k));
      }
      return punta ? suaveCerrada([...A1, ...B1]) : 'M' + [...A1, ...B1].map(p => `${r1(p[0])} ${r1(p[1])}`).join('L') + 'Z';
    },
  };
}
// [posición, grosor delante, grosor detrás]
const G = {
  muslo: [[-0.06, 5, 5], [0.08, 8, 8.4], [0.35, 8.6, 8.2], [0.7, 7, 6.2], [0.94, 5.6, 4.8], [1.06, 4, 3.6]],
  pierna: [[-0.06, 4, 3.6], [0.06, 5.2, 4.8], [0.3, 4.6, 7.2], [0.58, 4, 5], [0.86, 3.1, 3.2], [1.04, 2.8, 2.8]],
  brazo: [[-0.1, 3.5, 3.5], [0.08, 5.6, 5.6], [0.45, 5, 5.2], [0.9, 3.9, 3.8], [1.08, 2.8, 2.8]],
  ante: [[-0.08, 2.8, 2.8], [0.1, 4, 4], [0.32, 4.5, 4.3], [0.75, 3, 3], [1.02, 2.3, 2.3]],
  torso: [[-0.1, 3.5, 4], [0.02, 7, 7.2], [0.24, 10, 8.8], [0.45, 8.8, 7.8], [0.66, 7.4, 6.6], [0.86, 8, 8], [1.06, 6.5, 7.5]],
  torsoM: [[-0.1, 3.2, 3.8], [0.02, 6.4, 6.6], [0.24, 10.2, 7.8], [0.45, 7.4, 6.6], [0.64, 6.2, 5.8], [0.86, 7.8, 8.4], [1.06, 6.5, 8.2]],
  musloF: [[-0.06, 5, 5], [0.08, 8, 7.4], [0.35, 8, 7.4], [0.7, 6.4, 6.2], [0.94, 5.2, 5.2], [1.06, 3.8, 3.8]],
  piernaF: [[-0.06, 3.8, 3.8], [0.06, 5, 5], [0.3, 6, 5.8], [0.6, 4.4, 4.4], [0.86, 3, 3], [1.04, 2.7, 2.7]],
};

/* ---------- músculos ---------- */
const MUSCULOS = {
  'Glúteos': ['glu'], 'Glúteo medio': ['med'], 'Cuádriceps': ['cua'], 'Isquiotibiales': ['isq'], 'Pantorrillas': ['gem'], 'Aductores': ['adu'], 'Piernas': ['cua', 'gem'], 'Cadera': ['fle'],
  'Abdomen': ['abd'], 'Abdomen profundo': ['abd'], 'Abdomen bajo': ['abd'], 'Oblicuos': ['obl'], 'Espalda baja': ['lum'], 'Espalda': ['dor', 'tra', 'lum'], 'Espalda alta': ['tra'], 'Trapecio': ['tra'], 'Dorsales': ['dor'],
  'Pecho': ['pec'], 'Pecho superior': ['pec'], 'Hombros': ['del'], 'Hombro lateral': ['del'], 'Hombro posterior': ['del'], 'Bíceps': ['bic'], 'Tríceps': ['tri'], 'Antebrazo': ['ant'], 'Agarre': ['ant'], 'Todo el cuerpo': ['cua', 'pec', 'del', 'abd'],
};
function pintados(sec) { // el primero es el principal, los demás ayudan
  const m = {};
  sec.forEach((s, i) => (MUSCULOS[s] || []).forEach(k => m[k] ??= i ? 2 : 1));
  return m;
}
const trazo = (d, c) => `<path d="${d}" class="${c}"/>`;
const bola = (p, r, c) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" class="${c}"/>`;

let mujer = false;
export const ponerGenero = g => { mujer = g === 'mujer'; };

/* ---------- cuerpo de lado ---------- */
function zapato(tob, punta) {
  const a = Math.atan2(punta[1] - tob[1], punta[0] - tob[0]) - 0.245, c = r1(Math.cos(a) * 100) / 100, s = r1(Math.sin(a) * 100) / 100;
  return `<g transform="matrix(${c} ${s} ${-s} ${c} ${r1(tob[0])} ${r1(tob[1])})"><path d="M-4.2-3.5C-6-1-6 3-5.5 4.2H13.5C15.5 4.2 14.8.8 11.5 0L4-3.5Z" class="f-zap"/><path d="M-5.6 3.2H14.2V4.8H-5.6Z" class="f-suela"/></g>`;
}
function cabezaLado(s, cab, fr) {
  let ux = cab[0] - s[0], uy = cab[1] - s[1]; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
  let f = [-uy, ux]; if (f[0] * fr[0] + f[1] * fr[1] < 0) f = [-f[0], -f[1]];
  const m = `matrix(${r1(f[0] * 100) / 100} ${r1(f[1] * 100) / 100} ${r1(-ux * 100) / 100} ${r1(-uy * 100) / 100} ${r1(cab[0])} ${r1(cab[1])})`;
  return `<path d="M${r1(s[0])} ${r1(s[1])}L${r1(cab[0] - ux * 5)} ${r1(cab[1] - uy * 5)}" class="f-cuello"/><g transform="${m}">${mujer ? '<path d="M-6-4C-13-5-15 3-12.5 11C-11 8-9 5-6.5 3Z" class="f-pelo"/>' : ''}<path d="M-7.5-3C-7.5-12 7-12.5 8-3.5L9.8 1.3L8.1 2.4C8.3 6 7 9.3 3.6 9.6C-1.5 10-7.5 6-7.5-3Z" class="f-piel"/><path d="M-8.3 1C-10.5-12.5 4.5-14.5 8.5-5.5C4.5-6.8 2-5.5 1-2.5L-.8 0L-2.2 4.5C-4.5 6.5-8 5-8.3 1Z" class="f-pelo"/><ellipse cx="-.4" cy="1.6" rx="1.7" ry="2.3" class="f-piel"/><circle cx="5.3" cy="-.8" r=".95" class="f-ojo"/></g>`;
}
function cabezaFrente(c, atras, giro = 0) {
  const pelo = mujer ? '<path d="M-8.5-3C-10.5 6-9.5 11-7.5 13H7.5C9.5 11 10.5 6 8.5-3Z" class="f-pelo"/>' : '';
  const cara = atras ? `<ellipse cx="0" cy="-.5" rx="8.2" ry="10" class="f-pelo"/>${mujer ? '<path d="M-2.5-4C-5 4-4 14 0 18C4 14 5 4 2.5-4Z" class="f-pelo"/>' : ''}`
    : `<ellipse cx="0" cy="0" rx="7.8" ry="9.8" class="f-piel"/><path d="M-8.3 0C-9.5-13 9.5-13 8.3 0C6.5-4.5 3-6.5-1-6.5C-5-6.5-7-4-8.3 0Z" class="f-pelo"/><circle cx="-3" cy="0" r=".95" class="f-ojo"/><circle cx="3" cy="0" r=".95" class="f-ojo"/><path d="M-2.2 5Q0 6.4 2.2 5" class="f-boca"/>`;
  return `<g transform="translate(${r1(c[0])} ${r1(c[1])})${giro ? ` rotate(${r1(giro)})` : ''}">${pelo}${cara}</g>`;
}

function cuerpoLado(p, M) {
  const { h, s } = p, mus = (k, d) => M[k] ? trazo(d, 'f-mus' + M[k]) : '';
  const T = segmento(s, h, mujer ? G.torsoM : G.torso, p.curva || 0);
  const pierna = (f, toe, emp) => {
    let q = hueso(h, f, MUSLO, PIERNA, RODILLA), pi = q.fin, vx = pi[0] - q.j[0], vy = pi[1] - q.j[1], n = Math.hypot(vx, vy) || 1, t = toe;
    const plano = pi[1] >= 136 && vy > 0 && Math.abs(vx) < vy * 1.5;      // pie apoyado en el piso
    if (!t && emp) t = [pi[0] + vx / n * 10, pi[1] + vy / n * 10];          // empeine apoyado: el pie sigue la línea de la pierna
    else if (!t && plano) t = [pi[0] + 12, PISO - 1];
    else if (!t) {
      const sobra = pi[1] - vx / n * 13 - PISO - 1;                          // de puntas: el tobillo sube lo que mide el pie
      if (sobra > 0) {
        const y = pi[1] - sobra, recta = Math.hypot(pi[0] - h[0], pi[1] - h[1]) > 59, x = recta ? h[0] + Math.sign(pi[0] - h[0]) * Math.sqrt(Math.max(0, 61.8 ** 2 - (y - h[1]) ** 2)) : pi[0]; // la pierna estirada sigue estirada
        q = hueso(h, [x, y], MUSLO, PIERNA, RODILLA); pi = q.fin; vx = pi[0] - q.j[0]; vy = pi[1] - q.j[1]; n = Math.hypot(vx, vy) || 1; }
      t = [pi[0] + vy / n * 10, pi[1] - vx / n * 10];
    }
    const U = segmento(h, q.j, G.muslo), I = segmento(q.j, pi, G.pierna);
    let nal = [-T.fr[0] * 0.8 - U.fr[0], -T.fr[1] * 0.8 - U.fr[1]]; const nn = Math.hypot(...nal);
    nal = nn < 0.5 ? [T.d[0], T.d[1]] : nal.map(x => x / nn);
    const g = [h[0] + nal[0] * 3.6, h[1] + nal[1] * 3.6];
    return { pi, rod: q.j, svg: trazo(I.forma(), 'f-piel') + mus('gem', I.zona(0.03, 0.62, -1, 0.15)) + zapato(pi, t) + trazo(U.forma(), 'f-piel') + bola(q.j, 4.7, 'f-piel f-sin')
      + trazo(U.zona(-0.04, 0.56, -1.04, 1.04, false), 'f-short') + bola(h, 8.2, 'f-short f-sin') + bola(g, 7.6, 'f-short f-sin')
      + mus('isq', U.zona(0.16, 0.98, -1, -0.12)) + mus('cua', U.zona(0.06, 0.96, 0.02, 1)) + mus('adu', U.zona(0.05, 0.7, -0.35, 0.35)) + mus('fle', U.zona(-0.1, 0.4, 0.1, 1))
      + (M.glu ? trazo(suaveCerrada([T.pt(0.8, -0.95), [g[0] + nal[0] * 7.2 + T.d[0] * -2, g[1] + nal[1] * 7.2 + T.d[1] * -2], [g[0] + nal[0] * 6.4 + U.d[0] * 4, g[1] + nal[1] * 6.4 + U.d[1] * 4], U.pt(0.3, -0.95), U.pt(0.2, -0.1), [h[0] + nal[0] * -1, h[1] + nal[1] * -1], T.pt(0.9, -0.15)]), 'f-mus' + M.glu) : M.med ? bola(h, 5.5, 'f-mus' + M.med) : '') };
  };
  const brazo = m => {
    const q = hueso(s, m, BRAZO, ANTE, CODO), cod = [q.j[0], Math.min(q.j[1], 141)], U = segmento(s, cod, G.brazo), I = segmento(cod, q.fin, G.ante);
    return { m: q.fin, svg: trazo(U.forma(), 'f-piel') + bola(cod, 3.7, 'f-piel f-sin') + trazo(I.forma(), 'f-piel') + mus('ant', I.zona(0.02, 0.72, -1, 1))
      + trazo(U.zona(0.02, 0.44, -1.06, 1.06, false), 'f-camisa') + bola(s, 5.7, 'f-camisa f-sin')
      + mus('tri', U.zona(0.2, 1, -1, -0.08)) + mus('bic', U.zona(0.26, 1, 0, 1)) + (M.del ? trazo(U.zona(-0.2, 0.48, -1, 1), 'f-mus' + M.del) : '') + bola(q.fin, 3.5, 'f-piel') };
  };
  const L1 = pierna(p.f, p.toe, p.emp & 1), B1 = brazo(p.m), P2 = p.f2 ? pierna(p.f2, undefined, p.emp & 2) : null, B2 = brazo(p.m2 || p.m);
  const cab = p.cab ? [s[0] + p.cab[0], s[1] + p.cab[1]] : [s[0] - T.d[0] * 18 + T.fr[0] * 1.5, s[1] - T.d[1] * 18 + T.fr[1] * 1.5];
  const frente = p.cara === 'frente', giro = Math.atan2(T.d[0], T.d[1]) * -180 / Math.PI;
  const torso = trazo(T.forma(), 'f-camisa') + trazo(T.zona(0.84, 1.06, -1.02, 1.02, false), 'f-short')
    + mus('dor', T.zona(0.1, 0.68, -1, -0.1)) + mus('tra', T.zona(-0.06, 0.34, -1, -0.15)) + mus('lum', T.zona(0.54, 0.96, -1, -0.2)) + mus('pec', T.zona(0.04, 0.42, 0.12, 1)) + mus('abd', T.zona(0.4, 0.96, 0.25, 1)) + mus('obl', T.zona(0.42, 0.94, -0.35, 0.5));
  return {
    lejos: (P2 ? P2.svg : '') + B2.svg,
    cerca: torso + L1.svg + (frente ? cabezaFrente(cab, false, giro) : cabezaLado(s, cab, T.fr)), brazo: B1.svg,
    ptos: { m: B1.m, m2: p.m2 && B2.m, s, h, f: L1.pi, f2: P2 && P2.pi, cab, T },
  };
}

/* ---------- cuerpo de frente o de espaldas ---------- */
function cuerpoFrente(p, M) {
  const [sx, sy] = p.s, [hx, hy] = p.h, cx = p.cx ?? hx, AH = mujer ? 11.8 : 13.2, AC = 7.2, at = !!p.atras;
  const ym = par(p.ym ?? 78), m = par(p.m), f = par(p.f), yf = par(p.yf ?? 141), mus = (k, d) => M[k] ? trazo(d, 'f-mus' + M[k]) : '';
  const lado = (sg, i) => {
    const s = [sx + sg * AH, sy + 3], h = [hx + sg * AC, hy], mano = [sx + sg * m[i], ym[i]], pie = [cx + sg * f[i], yf[i]];
    // de frente, el codo queda abajo y hacia afuera
    const b = [1, -1].map(d => hueso(s, mano, BRAZO, ANTE, d)).sort((x, y) => (y.j[1] + sg * y.j[0] * 0.6) - (x.j[1] + sg * x.j[0] * 0.6))[0];
    let l = p.k ? { j: [cx + sg * p.k[0], p.k[1]], fin: pie } : hueso(h, pie, MUSLO, PIERNA, sg);
    if (!p.k) { const q = Math.min(1, Math.max(0.15, (59 - Math.hypot(pie[0] - h[0], pie[1] - h[1])) / 8)), mx = (h[0] + l.fin[0]) / 2, my = (h[1] + l.fin[1]) / 2; l = { j: [mx + (l.j[0] - mx) * q, my + (l.j[1] - my) * q], fin: l.fin }; }
    if (p.c) b.j = [sx + sg * par(p.c[0])[0], p.c[1]];
    const U = segmento(h, l.j, G.musloF), I = segmento(l.j, l.fin, G.piernaF), B = segmento(s, b.j, G.brazo), N = segmento(b.j, b.fin, G.ante);
    const ext = sg > 0 ? 1 : -1; // lado de afuera dentro del segmento
    const z = (S, a, c, lo, hi) => S.zona(a, c, Math.min(lo * ext, hi * ext), Math.max(lo * ext, hi * ext));
    const pies = `<path d="M${r1(l.fin[0] - 4)} ${r1(l.fin[1] - 4)}C${r1(l.fin[0] - 8 + sg * 1.5)} ${r1(l.fin[1] + 7)} ${r1(l.fin[0] + 8 + sg * 1.5)} ${r1(l.fin[1] + 7)} ${r1(l.fin[0] + 4)} ${r1(l.fin[1] - 4)}Z" class="f-zap"/>`;
    return {
      mano: b.fin, pie: l.fin, rod: l.j,
      pierna: trazo(I.forma(), 'f-piel') + mus('gem', at ? z(I, 0.02, 0.6, -0.9, 0.9) : z(I, 0.06, 0.6, 0.2, 1)) + pies + trazo(U.forma(), 'f-piel') + bola(l.j, 4.7, 'f-piel f-sin') + trazo(U.zona(-0.05, 0.56, -1.05, 1.05, false), 'f-short') + bola(h, 7.5, 'f-short f-sin')
        + (at ? mus('isq', z(U, 0.2, 0.98, -0.8, 0.85)) : mus('cua', z(U, 0.1, 0.96, -0.45, 1))) + (at ? '' : mus('adu', z(U, 0.04, 0.72, -1, -0.3))) + mus('med', z(U, -0.2, 0.34, 0.1, 1.2)) + (M.glu ? bola([h[0] + sg * (at ? 0 : 3.5), h[1] - (at ? 0 : 1)], at ? 7.2 : 5, 'f-mus' + M.glu) : ''),
      brazo: trazo(B.forma(), 'f-piel') + bola(b.j, 3.7, 'f-piel f-sin') + trazo(N.forma(), 'f-piel') + mus('ant', N.zona(0.02, 0.72, -1, 1)) + trazo(B.zona(0.02, 0.44, -1.06, 1.06, false), 'f-camisa') + bola(s, 5.6, 'f-camisa f-sin')
        + (at ? mus('tri', B.zona(0.24, 1, -0.9, 0.9)) : mus('bic', z(B, 0.3, 1, -0.9, 0.5)) + mus('tri', z(B, 0.22, 0.98, 0.35, 1))) + (M.del ? trazo(B.zona(-0.22, 0.5, -1, 1), 'f-mus' + M.del) : '') + bola(b.fin, 3.6, 'f-piel'),
    };
  };
  const I = lado(-1, 0), D = lado(1, 1), L = hy - sy, w = mujer ? [4, 11.5, 11, 7.6, 11.8] : [4.5, 13.2, 12.6, 9.8, 11];
  const pt = (t, x) => [lerp(sx, hx, t) + x, sy + L * t];
  const torso = trazo(suaveCerrada([pt(-0.1, -w[0]), pt(-0.1, w[0]), pt(0.03, w[1]), pt(0.28, w[2]), pt(0.64, w[3]), pt(0.95, w[4]), pt(1.1, w[4] * 0.8), pt(1.1, -w[4] * 0.8), pt(0.95, -w[4]), pt(0.64, -w[3]), pt(0.28, -w[2]), pt(0.03, -w[1])]), 'f-camisa')
    + trazo(`M${[pt(0.84, -w[4] * 0.97), pt(0.84, w[4] * 0.97), pt(1.1, w[4]), pt(1.1, -w[4])].map(q => q.map(r1).join(' ')).join('L')}Z`, 'f-short');
  const dos = (a) => [-1, 1].map(g => suaveCerrada(a.map(([t, x]) => pt(t, x * g)))).join('');
  const musT = at ? mus('tra', suaveCerrada([pt(-0.14, 0), pt(0, 8), pt(0.22, 5), pt(0.5, 0), pt(0.22, -5), pt(0, -8)])) + mus('dor', dos([[0.2, 11], [0.36, 10.5], [0.62, 7], [0.72, 1.5], [0.42, 2]])) + mus('lum', dos([[0.6, 1], [0.64, 4], [0.9, 4.5], [0.94, 1]]))
    : mus('pec', dos([[0.1, 1], [0.08, 7], [0.2, 11.2], [0.34, 8.5], [0.37, 1]])) + mus('abd', dos([[0.42, 0.6], [0.43, 4.8], [0.66, 4.6], [0.94, 3], [0.96, 0.6]])) + mus('obl', dos([[0.46, 6], [0.48, 10], [0.64, 8.8], [0.88, 10], [0.84, 5.5]])) + mus('dor', dos([[0.2, 11.8], [0.3, 12.2], [0.6, 9.4], [0.42, 9]])) + mus('tra', dos([[-0.1, 4], [0.02, 10], [0.03, 3]]));
  const cab = p.cab ? [sx + p.cab[0], sy + p.cab[1]] : [sx, sy - 17];
  const cuello = `<path d="M${r1(sx)} ${r1(sy)}L${r1(cab[0])} ${r1(cab[1] + 5)}" class="f-cuello"/>`;
  return { lejos: '', cerca: cuello + I.pierna + D.pierna + torso + musT + cabezaFrente(cab, at), brazo: I.brazo + D.brazo,
    ptos: { m: D.mano, mI: I.mano, s: p.s, h: p.h, f: D.pie, fI: I.pie, k: D.rod, kI: I.rod, cab } };
}
const cuerpo = (p, M) => p.frente ? cuerpoFrente(p, M) : cuerpoLado(p, M);

/* ---------- equipo ---------- */
function fondo(d = []) {
  const tubo = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1}L${x2} ${y2}" class="f-tubo" stroke-width="${w}"/>`;
  const cojin = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1}L${x2} ${y2}" class="f-cojin" stroke-width="${w}"/>`;
  return d.map(([t, ...v]) => {
    switch (t) {
      case 'rect': return v[3] > 100 ? `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" class="f-muro"/>`
        : v[3] <= 10 || v[3] > 60 ? `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" rx="3.5" class="f-acolch"/>`
        : `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" rx="2" class="f-caja"/><path d="M${v[0] + 2} ${v[1] + 3}H${v[0] + v[2] - 2}" class="f-canto"/>`;
      case 'linea': return (v[4] >= 7 ? cojin : tubo)(...v);
      case 'anillo': return `<circle cx="${v[0]}" cy="${v[1]}" r="${v[2]}" class="f-aro"/>`;
      case 'banca': return `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" rx="7" class="f-acolch"/>`;
      case 'banco': return `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="8" rx="3.5" class="f-acolch"/>${tubo(v[0] + 9, v[1] + 9, v[0] + 9, 145, 4)}${tubo(v[0] + v[2] - 9, v[1] + 9, v[0] + v[2] - 9, 145, 4)}`;
      case 'silla': return `<path d="M${v[0] + 3} ${v[1] - 42}V145M${v[0] + 35} ${v[1] + 4}V145" class="f-madera" stroke-width="4"/><path d="M${v[0] + 3} ${v[1] - 38}V${v[1] - 18}" class="f-madera" stroke-width="6.5"/><rect x="${v[0]}" y="${v[1]}" width="38" height="6" rx="2" class="f-caja"/>`;
      case 'mesa': return `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="6" rx="2" class="f-caja"/><path d="M${v[0] + 7} ${v[1] + 6}V145M${v[0] + v[2] - 7} ${v[1] + 6}V145" class="f-madera" stroke-width="4"/>`;
      case 'puerta': return `<rect x="${v[0]}" y="-40" width="9" height="185" class="f-caja"/><path d="M${v[0] - 5} 62H${v[0] + 14}" class="f-tubo" stroke-width="3.5"/>`;
      case 'muro': return '<rect x="0" y="-60" width="200" height="205" class="f-muro"/>';
      case 'torre': return `${tubo(v[0], v[1] < 0 ? v[1] : Math.min(v[1], 20) - 12, v[0], 145, 5)}${v[2] !== v[0] ? tubo(v[0], v[1], v[2], v[1], 5) : ''}<path d="M${v[0] + 4} 92H${v[0] + 18}V143H${v[0] + 4}Z" class="f-pesas"/><path d="M${v[0] + 4} 100H${v[0] + 18}M${v[0] + 4} 108H${v[0] + 18}M${v[0] + 4} 116H${v[0] + 18}M${v[0] + 4} 124H${v[0] + 18}M${v[0] + 4} 132H${v[0] + 18}" class="f-raya"/><circle cx="${v[2]}" cy="${v[1]}" r="4.5" class="f-polea"/>`;
      default: return '';
    }
  }).join('');
}
const DETRAS = new Set(['cable', 'cable2', 'cableD', 'plataforma', 'banda', 'bandaF', 'respaldo', 'mochilaEsp', 'almohadaH']);
function objeto([t, en, a = 0, b = 0, c = 0, e = 0], pt) {
  const uno = q => {
    const x = r1(q[0]), y = r1(q[1]);
    switch (t) {
      case 'barra': return `<circle cx="${x + a}" cy="${y + b}" r="17" class="f-disco"/><circle cx="${x + a}" cy="${y + b}" r="11.5" class="f-surco"/><circle cx="${x + a}" cy="${y + b}" r="3.6" class="f-acero"/>`;
      case 'barraCh': return `<circle cx="${x}" cy="${y}" r="10" class="f-disco"/><circle cx="${x}" cy="${y}" r="3.2" class="f-acero"/>`;
      case 'manc': { const X = r1(x + a), Y = r1(y + b); return `<rect x="${r1(X - 5)}" y="${r1(Y - 1.7)}" width="10" height="3.4" class="f-acero"/><rect x="${r1(X - 11)}" y="${r1(Y - 5.5)}" width="6.5" height="11" rx="1.8" class="f-goma"/><rect x="${r1(X + 4.5)}" y="${r1(Y - 5.5)}" width="6.5" height="11" rx="1.8" class="f-goma"/>`; }
      case 'mancV': return `<rect x="${r1(x - 1.7)}" y="${y}" width="3.4" height="12" class="f-acero"/><rect x="${r1(x - 6)}" y="${r1(y - 6)}" width="12" height="7" rx="1.8" class="f-goma"/><rect x="${r1(x - 6)}" y="${r1(y + 10)}" width="12" height="7" rx="1.8" class="f-goma"/>`;
      case 'botella': return `<path d="M${r1(x - 1.8)} ${r1(y - 10)}H${r1(x + 1.8)}V${r1(y - 7)}Q${r1(x + 4.5)} ${r1(y - 5)} ${r1(x + 4.5)} ${r1(y - 2)}V${r1(y + 10)}H${r1(x - 4.5)}V${r1(y - 2)}Q${r1(x - 4.5)} ${r1(y - 5)} ${r1(x - 1.8)} ${r1(y - 7)}Z" class="f-botella"/>`;
      case 'kettle': return `<path d="M${r1(x - 5)} ${r1(y + 8)}L${r1(x - 4)} ${y}H${r1(x + 4)}L${r1(x + 5)} ${r1(y + 8)}" class="f-asa"/><circle cx="${x}" cy="${r1(y + 13)}" r="8.5" class="f-goma"/>`;
      case 'mochila': { const X = r1(x + a), Y = r1(y + b); return `<path d="M${r1(X - 4)} ${r1(Y - 13)}Q${X} ${r1(Y - 18)} ${r1(X + 4)} ${r1(Y - 13)}" class="f-asa"/><rect x="${r1(X - 10)}" y="${r1(Y - 13)}" width="20" height="26" rx="6" class="f-moch"/><rect x="${r1(X - 7)}" y="${r1(Y)}" width="14" height="9" rx="2.5" class="f-moch2"/>`; }
      case 'mochilaEsp': return '';
      case 'cable': return `<path d="M${x} ${y}L${a} ${b}" class="f-cable"/>`;
      case 'cableD': return `<path d="M${x} ${y}L${a} ${b}" class="f-cable"/>`;
      case 'banda': return `<path d="M${x} ${y}L${a} ${b}" class="f-banda"/>`;
      case 'barraL': return `<path d="M${r1(x - 7)} ${y}H${r1(x + 7)}" class="f-mango"/>`;
      case 'palanca': return `<path d="M${x} ${r1(y - 6)}V${r1(y + 6)}" class="f-mango"/>`;
      case 'almohada': return `<rect x="${r1(x - 5)}" y="${r1(y - 8)}" width="10" height="16" rx="4" class="f-acolch"/>`;
      case 'almohadaH': return `<rect x="${r1(x - 10)}" y="${r1(y - 11)}" width="20" height="8" rx="4" class="f-acolch"/><path d="M${r1(x - 8)} ${r1(y - 8)}L40 ${r1(y - 4)}" class="f-tubo" stroke-width="5"/>`;
      case 'rodillo': return `<circle cx="${x}" cy="${r1(y - 4)}" r="6" class="f-acolch"/>`;
      case 'plataforma': return `<path d="M${r1(x - 10)} ${r1(y - 22)}L${r1(x + 24)} ${r1(y + 14)}" class="f-cojin" stroke-width="7"/><path d="M${r1(x + 8)} ${r1(y - 4)}L${r1(x + 40)} ${r1(y - 36)}" class="f-tubo" stroke-width="6"/>`;
      case 'rueda': return `<circle cx="${x}" cy="${r1(y + 6)}" r="11" class="f-goma"/><circle cx="${x}" cy="${r1(y + 6)}" r="4" class="f-acero"/>`;
      case 'asiento': return `<rect x="${r1(x - 13)}" y="${r1(y + 8)}" width="26" height="6" rx="3" class="f-acolch"/>`;
      case 'cuerda': return `<ellipse cx="${r1(x - 14)}" cy="${r1(y - 4)}" rx="30" ry="78" class="f-cable"/>`;
      case 'toalla': return `<path d="M${r1(x - 5)} ${r1(y - 1)}H${r1(x + 9)}" class="f-toalla"/>`;
      default: return '';
    }
  };
  const L2 = (p, q, k) => `<path d="M${r1(p[0])} ${r1(p[1])}L${r1(q[0])} ${r1(q[1])}" class="${k}"/>`;
  if (t === 'barraF') return `<path d="M${r1(pt.mI[0] - 34)} ${r1(pt.m[1])}H${r1(pt.m[0] + 34)}" class="f-mango"/>` + [pt.mI[0] - 28, pt.m[0] + 21].map(x => `<rect x="${r1(x)}" y="${r1(pt.m[1] - 17)}" width="7" height="34" rx="2.5" class="f-goma"/>`).join('');
  if (t === 'bandaF') return L2(pt.m, pt.f, 'f-banda') + L2(pt.mI, pt.fI, 'f-banda');
  if (t === 'bandaM') return L2(pt.mI, pt.m, 'f-banda');
  if (t === 'bandaPies') return L2([pt.fI[0], pt.fI[1] - 6], [pt.f[0], pt.f[1] - 6], 'f-banda');
  if (t === 'cable2') return L2(pt.mI, [a, b], 'f-cable') + L2(pt.m, [c, e], 'f-cable');
  if (t === 'mochilaEsp') { const T = pt.T, [x, y] = T.pt(0.3, -1.9); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(Math.atan2(T.d[1], T.d[0]) * 180 / Math.PI)})"><rect x="-14" y="-9" width="28" height="18" rx="6" class="f-moch"/><rect x="-2" y="1" width="12" height="6" rx="2" class="f-moch2"/></g>`; }
  if (t === 'respaldo') { const T = pt.T, A1 = T.pt(-0.35, -1.3), B1 = T.pt(1.05, -1.3); return `<path d="M${A1.map(r1).join(' ')}L${B1.map(r1).join(' ')}" class="f-cojin" stroke-width="8"/>`; }
  const otro = pt[en + 'I'];
  return uno(pt[en]) + (otro && t !== 'cableD' ? uno(otro) : '');
}
function partes(an, p, M) {
  const c = cuerpo(p, M), o = an.o || [], f = q => o.filter(x => DETRAS.has(x[0]) === q).map(x => objeto(x, c.ptos)).join('');
  return { ptos: c.ptos, svg: `<g class="f-lejos">${c.lejos}</g>${f(true)}${c.cerca}${an.p[0].frente || !(an.o || []).some(x => x[0] === 'barra' && x[1] === 's') ? c.brazo + f(false) : f(false) + c.brazo}` };
}

/* ---------- encuadre: acerca la figura todo lo que se pueda sin cortarla ---------- */
const cuadros = new Map();
function cuadro(nombre, an) {
  if (cuadros.has(nombre)) return cuadros.get(nombre);
  let x0 = 1e3, x1 = -1e3, y0 = 1e3, y1 = 147;
  const ve = (p, r) => { if (!p) return; x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); };
  const barra = (an.o || []).some(o => o[0] === 'barra'), barraF = (an.o || []).some(o => o[0] === 'barraF');
  for (const p of an.p) { const q = cuerpo(p, {}).ptos; ve(q.cab, 14); ve(q.m, barraF ? 37 : barra ? 19 : 13); ve(q.mI, barraF ? 37 : 13); ve(q.m2, 8); ve(q.f, 16); ve(q.fI, 10); ve(q.f2, 16); ve(q.h, 14); ve(q.s, 12); }
  for (const d of an.d || []) if (d[0] === 'torre' && d[2] >= 0) { ve([d[1], 60], 5); ve([d[1] + 16, 60], 4); }
  const an0 = 200 / 184, alto = Math.max(y1 + 5 - y0, (x1 - x0) / an0, 112), ancho = alto * an0;
  const v = [(x0 + x1) / 2 - ancho / 2, y1 + 5 - alto, ancho, alto].map(r1).join(' ');
  cuadros.set(nombre, v); return v;
}
// Flecha con el recorrido de la parte del cuerpo que más se mueve
function flecha(an) {
  if (an.p.length !== 2) return '';
  const N = 9, pp = Array.from({ length: N }, (_, i) => cuerpo(entre(an.p[0], an.p[1], i / (N - 1)), {}).ptos), largo = k => pp[0][k] && pp[N - 1][k] ? pp.slice(1).reduce((s, q, i) => s + Math.hypot(q[k][0] - pp[i][k][0], q[k][1] - pp[i][k][1]), 0) : 0;
  const k = an.sigue || ['m', 'f', 'h', 'm2', 'f2', 's', 'k'].sort((a, b) => largo(b) - largo(a))[0];
  if (largo(k) < 13) return '';
  const una = q => {
    const l = pp.map(x => x[q]), a = l[N - 3], b = l[N - 1], g = Math.atan2(b[1] - a[1], b[0] - a[0]), ala = s => [b[0] - Math.cos(g + s) * 8, b[1] - Math.sin(g + s) * 8].map(r1).join(' ');
    const d = 'M' + l.map(p => p.map(r1).join(' ')).join('L'), pu = `M${ala(0.55)}L${b.map(r1).join(' ')}L${ala(-0.55)}`;
    return `<path d="${d}${pu}" class="f-fl1"/><path d="${d}" class="f-fl2"/><path d="${pu}" class="f-fl3"/>`;
  };
  return una(k) + (pp[0][k + 'I'] && Math.hypot(pp[0][k + 'I'][0] - pp[N - 1][k + 'I'][0], pp[0][k + 'I'][1] - pp[N - 1][k + 'I'][1]) > 13 ? una(k + 'I') : '');
}

// sec: músculos que se pintan. cual: postura fija (0 = inicio). guia: agrega la flecha del recorrido
export function figura(anim, { sec = [], cual, clase = '', guia = false } = {}) {
  const nombre = A[anim] ? anim : 'sentadilla', an = A[nombre], M = pintados(sec);
  return `<svg class="figura ${clase}" viewBox="${cuadro(nombre, an)}" data-anim="${nombre}" data-sec="${sec.join('|')}" aria-hidden="true">${an.piso === false ? '' : '<path d="M-60 147H260V190H-60Z" class="f-piso"/>'}${fondo(an.d)}<g data-p="vivo">${partes(an, an.p[Math.min(cual ?? 1, an.p.length - 1)], M).svg}</g>${guia ? flecha(an) : ''}</svg>`;
}
// Qué posturas conviene mostrar quietas, una al lado de la otra (ninguna si el ejercicio es sostenido o cíclico)
export const posturas = anim => { const an = A[anim] || A.sentadilla; return an.cuadros || (an.p.length === 2 && an.sigue !== 'nada' ? [0, 1] : []); };
export const notaFigura = anim => A[anim]?.nota || '';

/* ---------- animación: un solo reloj para todas las figuras marcadas ---------- */
let vivas = [], reloj = 0;
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const suave = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function pinta(v, ms) {
  const { an } = v, n = an.p.length, dur = an.v || 1250, pausa = an.v ? 0 : 420, paso = dur + pausa;
  const pos = ms / paso, i = Math.floor(pos), t = suave(Math.min(1, (pos - i) * paso / dur));
  if (t === 1 && v.fijo === i) return; // en la pausa no hace falta volver a dibujar
  v.fijo = t === 1 ? i : -1;
  const orden = an.ciclo ? [i % n, (i + 1) % n] : (i % 2 ? [1, 0] : [0, 1]);
  v.g.innerHTML = partes(an, entre(an.p[orden[0]], an.p[orden[1]], t), v.M).svg;
}
let ultimo = 0;
function tic(ms) {
  reloj = 0; vivas = vivas.filter(v => v.el.isConnected);
  if (ms - ultimo > 30) { ultimo = ms; vivas.forEach(v => pinta(v, ms - (v.t0 ??= ms))); } // 30 cuadros por segundo bastan y cuidan la batería
  if (vivas.length) reloj = requestAnimationFrame(tic);
}
export function animar(raiz) {
  if (quieto()) return;
  raiz.querySelectorAll('svg.figura.viva').forEach(el => {
    if (vivas.some(v => v.el === el)) return;
    vivas.push({ el, g: el.querySelector('[data-p=vivo]'), an: A[el.dataset.anim] || A.sentadilla, M: pintados(el.dataset.sec ? el.dataset.sec.split('|') : []) });
  });
  if (!reloj && vivas.length) reloj = requestAnimationFrame(tic);
}
export const ANIMS = A;
