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
  prensa:     { p: [P([72, 122], [46, 86], [70, 118], [117, 79]), P([72, 122], [46, 86], [70, 118], [104, 91])], d: [['linea', 36, 84, 64, 130, 8], ['linea', 64, 130, 92, 134, 8]], o: [['plataforma', 'f']] },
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
  apertura: { p: [F([100, 80], [100, 36], 54, 20, { ym: 42, yf: 122, c: [34, 41] }), F([100, 80], [100, 36], 9, 20, { ym: 30, yf: 122, c: [19, 37] })], d: [['banca', 84, 8, 32, 84]], o: [['manc', 'm']], piso: false, nota: 'Vista desde arriba: boca arriba en el banco' },
  aperturaInv:{ p: [F([100, 80], [100, 36], [7, 7], 12, { ym: 52 }), F([100, 80], [100, 36], [52, 52], 12, { ym: 38 })], o: [['manc', 'm']] },

  pressHombro:{ p: [F([100, 80], [100, 36], 28, 12, { ym: 24 }), F([100, 80], [100, 36], 18, 12, { ym: -6 })], o: [['manc', 'm']] },
  pressMilitar:{ p: [F([100, 80], [100, 36], 26, 12, { ym: 32 }), F([100, 80], [100, 36], 24, 12, { ym: -5 })], o: [['barraF', 'm']] },
  elevLateral:{ p: [F([100, 80], [100, 36], 20, 10, { ym: 78 }), F([100, 80], [100, 36], 56, 10, { ym: 36 })], o: [['manc', 'm']] },
  facePull:   { p: [P([86, 81], [84, 37], [126, 32], [98, 141], { f2: [74, 141] }), P([86, 81], [82, 37], [98, 26], [98, 141], { f2: [74, 141] })], o: [['cable', 'm', 186, 30]] },
  circulos:   { p: [F([100, 80], [100, 36], 56, 10, { ym: 40 }), F([100, 80], [100, 36], 40, 10, { ym: 4 }), F([100, 80], [100, 36], 56, 10, { ym: 34 }), F([100, 80], [100, 36], 36, 10, { ym: 72 })], ciclo: true },

  remoInv:    { p: [P([112, 128], [72, 110], [72, 68], [170, 139]), P([112, 112], [74, 84], [72, 68], [170, 139])], d: [['linea', 48, 66, 48, 145, 4], ['linea', 48, 66, 84, 66, 5]] },
  remoDePie:  { p: [P([76, 94], [62, 52], [104, 62], [112, 141]), P([92, 84], [92, 40], [104, 60], [112, 141])], d: [['rect', 106, 10, 6, 135]] },
  remoUna:    { p: [P([78, 84], [119, 69], [117, 112], [66, 141], { m2: [134, 106], f2: [96, 141] }), P([78, 84], [119, 69], [94, 84], [66, 141], { m2: [134, 106], f2: [96, 141] })], d: [['rect', 118, 112, 46, 8], ['linea', 128, 120, 128, 145, 5], ['linea', 156, 120, 156, 145, 5]], o: [['manc', 'm']] },
  remoBarra:  { p: [P([72, 88], [110, 65], [110, 108], [92, 141]), P([72, 88], [110, 65], [100, 83], [92, 141])], o: [['barra', 'm']] },
  remoSentado:{ p: [P([70, 124], [78, 81], [119, 92], [128, 134]), P([70, 124], [68, 80], [84, 98], [128, 134])], d: [['rect', 48, 131, 46, 7], ['rect', 138, 112, 6, 33]], o: [['cable', 'm', 188, 98]] },
  jalon:      { p: [P([88, 110], [90, 66], [102, 24], [118, 141]), P([88, 110], [84, 66], [100, 54], [118, 141])], d: [['rect', 70, 117, 36, 7], ['linea', 86, 124, 86, 145, 5]], o: [['cable', 'm', 102, -26], ['barraL', 'm']] },
  dominada:   { p: [P([96, 80], [98, 36], [100, -7], [80, 126]), P([80, 54], [85, 10], [100, -7], [66, 108])], d: [['linea', 60, -9, 140, -9, 5]] },
  colgado:    { p: [P([97, 80], [99, 36], [100, -7], [84, 127]), P([99, 80], [99, 36], [100, -7], [85, 127])], d: [['linea', 60, -9, 140, -9, 5]] },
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
  rodillasColgado:{ p: [P([98, 80], [100, 36], [100, -7], [100, 128]), P([96, 78], [99, 36], [100, -7], [122, 96])], d: [['linea', 60, -9, 140, -9, 5]] },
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
  bici:       { p: [P([78, 78], [97, 41], [136, 62], [106, 126], { f2: [106, 100] }), P([78, 78], [97, 41], [136, 62], [93, 113], { f2: [119, 113] }), P([78, 78], [97, 41], [136, 62], [106, 100], { f2: [106, 126] }), P([78, 78], [97, 41], [136, 62], [119, 113], { f2: [93, 113] })], d: [['linea', 66, 84, 90, 84, 7], ['linea', 78, 86, 88, 140, 5], ['linea', 140, 66, 132, 140, 5], ['linea', 70, 143, 150, 143, 5], ['anillo', 106, 113, 17]], ciclo: true, v: 300 },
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

/* ---------- posturas afinadas: brazos rectos donde van rectos, codos y hombros en su lugar ---------- */
// b: [dirección del brazo, dirección del antebrazo]. De lado: [adelante, abajo, afuera]. De frente: [afuera, abajo, hacia ti]
const NUCA = [[-0.15, -0.58, 0.8], [-0.12, -0.2, -0.97]], COSTADO = [[0.2, 0.98, 0], [0.12, 0.99, 0.08]], ABIERTO = [[1, 0, 0], [0.98, 0.04, 0.2]], JUNTAS = [[0.3, 0.75, 0.55], [-0.6, -0.1, 0.8]];
const pon = (n, ...x) => { A[n].p = A[n].p.map((p, i) => ({ ...p, ...(x[i] ?? x[x.length - 1]) })); };
pon('sentadilla', { m: [99, 79] }, { m: [137.5, 73] });
pon('sentBarra', { b: [[-0.45, 0.65, 0.6], [0.22, -0.7, 0.68]] });
pon('puente', { cab: [-17.5, 1.5] }); pon('puenteUna', { cab: [-17.5, 1.5] }); pon('curlDesliz', { cab: [-17.5, 1.5] });
pon('patada', { s: [126.5, 98] }, { s: [126.5, 98], f: [54, 75] });
pon('buenosDias', { b: NUCA }); pon('crunch', { b: NUCA }); pon('bicicletaAbd', { b: NUCA });
pon('hiperext', { b: [[0.25, 0.85, 0.45], [0.3, -0.35, -0.88]] });
for (const n of ['bulgara', 'bulgaraManc']) pon(n, { f2: [52, 102], toe2: [40, 106] }, { f2: [52, 102], toe2: [40, 106] });
A.bulgaraManc.d = [['rect', 14, 109, 36, 36]];
pon('lateral', { b: JUNTAS });
pon('flexRodillas', { h: [92, 121.5] }, { h: [91, 131], ab: 0.3 }); pon('flexion', {}, { h: [89, 127], ab: 0.3 }); pon('flexDeclinada', {}, { ab: 0.3 });
pon('flexInclinada', { s: [129.5, 68.5] }, { ab: 0.3 });
A.pica.p = [P([92, 81.5], [119, 116.2], [154, 141], [70, 139]), P([112, 95], [146, 122], [154, 141], [70, 139], { ab: 0.45 })];
for (const n of ['pressBanca', 'pressBancaManc', 'pressPiso']) { A[n].recto = 'm'; pon(n, { ab: 0.3 }, {}); }
pon('pressInclinado', {}, { m: [79, 38.4] });
A.apertura.p = [F([100, 80], [100, 36], 0, 20, { yf: 122, b: [[1, 0.06, 0.02], [0.93, 0.02, 0.36]] }), F([100, 80], [100, 36], 0, 20, { yf: 122, b: [[0.16, 0.12, 1], [-0.2, 0, 1]] })];
A.pressMilitar.recto = 'm';
pon('elevLateral', { b: COSTADO }, { b: ABIERTO });
pon('facePull', { b: [[0.98, -0.08, 0.15], [0.98, -0.12, -0.1]] }, { b: [[-0.25, -0.05, 0.95], [0.75, -0.5, 0.35]] });
A.circulos.p = [[0.93, -0.37, 0], [0.9, 0, 0.42], [0.93, 0.37, 0], [0.9, 0, -0.42]].map(u => F([100, 80], [100, 36], 0, 10, { b: [u, u] })); A.circulos.v = 420;
pon('remoInv', { toe: [173, 128] }, { toe: [173, 128], h: [115.5, 110.5], s: [80, 83.5], ab: 0.3 });
pon('jalon', {}, { b: [[0.25, 0.55, 0.8], [0.3, -0.9, 0.3]] });
pon('dominada', {}, { ab: 0.6 });
pon('birddog', { s: [126.5, 98] }); pon('gato', { s: [126.5, 98] });
pon('crunchPolea', { b: [[0.6, -0.35, 0.7], [-0.25, -0.8, -0.5]] }, { s: [117, 94], b: [[0.6, -0.35, 0.7], [-0.25, -0.8, -0.5]] });
A.giros = { p: [-1, 1].map(g => F([100, 128], [100, 86], 0, 11, { k: [12, 111], sentado: true, T: [g * 44, 27, 36], gira: g * 32 })), o: [['mancU', 'm']], nota: 'Vista de frente, con el torso inclinado hacia atrás', v: 1500 };
const SALTO = [[0.28, -0.96, 0], [0.08, -1, 0]];
pon('jack', { b: COSTADO }, { b: SALTO });
A.rodillas.p = [A.rodillas.p[0], P([92, 80], [95, 36], [96, 74], [92, 141], { f2: [93, 141], m2: [96, 74] }), A.rodillas.p[1], P([92, 80], [95, 36], [96, 74], [93, 141], { f2: [92, 141], m2: [96, 74] })]; Object.assign(A.rodillas, { ciclo: true, v: 330 });
{ const dentro = [97, 121], fuera = [31, 139], e = (f, f2) => P([88, 113], [128, 97], [129, 141], f, { f2 }); Object.assign(A.escalador, { p: [e(fuera, dentro), e(fuera, fuera), e(dentro, fuera), e(fuera, fuera)], ciclo: true, v: 360 }); }
for (const i of [1, 3]) { A.burpee.p[i] = P([74, 114], [111, 95], [116, 138.6], [92, 141]); A.oruga.p[i] = P([72, 80], [99, 115], [130, 141], [66, 140]); }
A.bici.p = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, q = g => [106 + Math.sin(g) * -13, 113 + Math.cos(g) * 13]; return P([78, 73], [96, 36], [136, 60], q(a), { f2: q(a + Math.PI) }); }); A.bici.v = 190; A.bici.recto = 'f';
pon('balanceo', { f: [124.6, 133.8] }, { f: [66, 133] }); A.balanceo.pendulo = true; // la pierna se mece recta desde la cadera
A.estGluteo.p = [P([100, 136], [56, 136], [97, 119], [108, 103], { rod: [116, 122], toe: [101, 96], f2: [139, 104] }), P([98, 134], [56, 136], [94, 115], [100, 101], { rod: [109, 119], toe: [93, 94], f2: [130, 94] })];
Object.assign(A.estPecho, { p: [F([100, 80], [100, 36], 0, 12, { b: [[1, 0, 0], [0.12, -1, 0]] }), F([100, 80], [100, 36], 0, 12, { b: [[0.84, 0.05, -0.54], [0.12, -1, -0.1]] })], d: [['rect', 54, -12, 7, 157], ['rect', 139, -12, 7, 157]] });
A.estHombro.p = [F([100, 80], [100, 36], 0, 12, { b: [[[-0.75, 0.14, 0.65], [-0.93, 0.05, 0.35]], [[0.1, 0.8, 0.6], [-0.6, -0.55, 0.55]]] }), F([100, 80], [100, 36], 0, 12, { b: [[[-0.88, 0.04, 0.46], [-0.99, 0, 0.12]], [[0, 0.78, 0.62], [-0.72, -0.6, 0.34]]] })];
A.prensa.recto = 'f'; A.curlDesliz.recto = 'f';
for (const n of ['dominada', 'colgado', 'rodillasColgado', 'fondosPar', 'curlFem', 'extCuad', 'prensa', 'bici', 'boxeo', 'remoInv', 'hack']) if (A[n]) A[n].puno = true;

/* ---------- variantes: mismo movimiento, equipo correcto ---------- */
const V = (base, x = {}) => ({ ...A[base], ...x, p: x.p || (x.mov ? A[base].p.map(x.mov) : A[base].p) });
const TORRE = (x, y, xp) => ['torre', x, y, xp ?? x];
Object.assign(A, {
  sentSilla: V('sentadilla', { d: [['silla', 30, 112]], p: [P([92, 80], [94, 36], [99, 79], [94, 141]), P([66, 103], [88, 65], [131, 68], [94, 141])] }),
  gobletK: V('goblet', { o: [['kettle', 'm']] }),
  gobletMoch: V('goblet', { o: [['mochila', 'm', 2, 4]] }),
  goblet: V('goblet', { o: [['mancV', 'm']] }),
  sentFrontal: { p: [P([92, 80], [93, 36], 0, [94, 141], { b: [[0.95, -0.05, 0.3], [-0.62, -0.3, -0.72]] }), P([72, 109], [90, 69], 0, [94, 141], { b: [[0.95, -0.05, 0.3], [-0.62, -0.3, -0.72]] })], o: [['barra', 's', 9, -3]] },
  hack: { p: [P([87, 79], [65, 41], [80, 58], [122, 130]), P([103, 106], [81, 68], [96, 86], [122, 130])], d: [['linea', 40, 22, 96, 122, 5], ['linea', 110, 143, 138, 119, 8]], o: [['respaldo', 's']] },
  hipthrustM: V('hipthrust', { o: [['manc', 'h', 2, -11]] }),
  abduccion: V('abduccion', { o: [['bandaPies', 'f']], nota: 'Vista de frente' }),
  abductora: { p: [F([100, 98], [100, 54], 14, 8, { ym: 98, k: [9, 112] }), F([100, 98], [100, 54], 14, 30, { ym: 98, k: [33, 110] })], d: [['rect', 80, 30, 40, 74], ['rect', 72, 102, 56, 8], ['linea', 100, 110, 100, 145, 6]], o: [['almohada', 'k']], nota: 'Vista de frente' },
  curlFemBanda: { p: [P([100, 137], [144, 137], [160, 143], [39, 140]), P([100, 137], [144, 137], [160, 143], [72, 108])], o: [['banda', 'f', 8, 142]] },
  pantorrillaManc: V('pantorrilla', { o: [['manc', 'm']] }),
  pantorrillaMaq: V('pantorrilla', { o: [['almohadaH', 's']] }),
  flexPared: { p: [P([92, 82], [104, 39], [147, 46], [84, 141]), P([103, 83], [124, 45], [147, 47], [84, 141], { ab: 0.3 })], d: [['rect', 149, -40, 12, 185]] },
  flexMochila: V('flexion', { o: [['mochilaEsp']] }),
  cruce: { p: [F([100, 80], [100, 36], 0, 10, { b: [[0.95, 0.08, -0.1], [0.9, 0.02, 0.42]] }), F([100, 80], [100, 36], 0, 10, { b: [[0.25, 0.4, 0.88], [-0.6, 0.2, 0.78]] })], d: [['torre', 22, 34, 22], ['torre', 164, 34, 164]], o: [['cable2', 'm', 22, 34, 164, 34]], nota: 'Vista de frente' },
  peckDeck: { p: [F([100, 98], [100, 54], 0, 12, { k: [12, 112], b: [[1, 0.08, -0.05], [0.96, 0.1, 0.25]] }), F([100, 98], [100, 54], 0, 12, { k: [12, 112], b: [[0.36, 0.08, 1], [-0.2, 0.06, 1]] })], d: [['rect', 82, 26, 36, 74], ['rect', 74, 102, 52, 8], ['linea', 100, 110, 100, 145, 6]], o: [['palanca', 'm']], nota: 'Vista de frente', puno: true },
  pressHombro: V('pressHombro', { nota: 'Vista de frente' }),
  pressBotellas: V('pressHombro', { o: [['botella', 'm']], nota: 'Vista de frente' }),
  pressHombroMaq: { p: [F([100, 98], [100, 54], 27, 12, { ym: 44, k: [12, 112] }), F([100, 98], [100, 54], 22, 12, { ym: 13, k: [12, 112] })], d: [['rect', 82, 22, 36, 78], ['rect', 74, 102, 52, 8], ['linea', 100, 110, 100, 145, 6], ['linea', 54, -20, 54, 145, 5], ['linea', 146, -20, 146, 145, 5]], o: [['palanca', 'm']], nota: 'Vista de frente', recto: 'm' },
  pressHombroBanda: V('pressHombro', { o: [['bandaF', 'm']], nota: 'Vista de frente' }),
  omoplatos: { p: [F([100, 80], [100, 36], 34, 10, { ym: 20 }), F([100, 80], [100, 36], 20, 10, { ym: -5 })], d: [['muro']], nota: 'Vista de frente, con la espalda en la pared', v: 1500 },
  pressMilitar: V('pressMilitar', { nota: 'Vista de frente' }),
  elevLateral: V('elevLateral', { nota: 'Vista de frente' }),
  elevBotellas: V('elevLateral', { o: [['botella', 'm']], nota: 'Vista de frente' }),
  elevBanda: V('elevLateral', { o: [['bandaF', 'm']], nota: 'Vista de frente' }),
  elevPolea: { p: [[[-0.2, 0.96, 0.2], [-0.25, 0.95, 0.2]], ABIERTO].map(d => F([100, 80], [100, 36], 0, 10, { b: [[[0.64, 0.76, 0.06], [-0.42, 0.88, 0.16]], d] })), d: [TORRE(42, 136)], o: [['cableD', 'm', 42, 136]], nota: 'Vista de frente' },
  pajaros: { p: [F([100, 82], [100, 62], 0, 12, { b: [[0.12, 0.99, 0.1], [-0.05, 1, 0]], cab: [0, -3] }), F([100, 82], [100, 62], 0, 12, { b: [[0.98, -0.16, 0], [0.97, -0.1, 0.2]], cab: [0, -3] })], o: [['manc', 'm']], nota: 'Vista de frente, con el torso inclinado hacia ti' },
  separaBanda: { p: [F([100, 80], [100, 36], 0, 12, { b: [[0.08, 0.1, 1], [0.04, 0.02, 1]] }), F([100, 80], [100, 36], 0, 12, { b: ABIERTO })], o: [['bandaM', 'm']], nota: 'Vista de frente: al inicio los brazos apuntan hacia ti' },
angeles: { p: [SALTO, [[0.3, 0.95, 0], [0.1, 0.99, 0]]].map(b => F([100, 80], [100, 36], 0, 9, { b, atras: true })), v: 2200, piso: false, nota: 'Vista desde arriba: estás boca abajo' },
  remoMoch: V('remoUna', { o: [['mochila', 'm', 0, 12]], d: [['silla', 116, 112]] }),
  remoUna: V('remoUna', { p: [P([78, 84], [119, 69], [117, 112], [66, 141], { m2: [134, 108], f2: [96, 141] }), P([78, 84], [119, 69], [94, 84], [66, 141], { m2: [134, 108], f2: [96, 141] })], d: [['banco', 116, 112, 52]] }),
  remoMaq: { p: [P([74, 108], [84, 65], [125, 70], [104, 141]), P([74, 108], [84, 65], [97, 78], [104, 141])], d: [['rect', 58, 115, 36, 8], ['linea', 76, 123, 76, 145, 6], ['linea', 101, 62, 101, 92, 9], ['linea', 101, 92, 112, 145, 5], ['linea', 96, 26, 112, 92, 4]], o: [['palanca', 'm']] },
  remoBanda: { p: [P([66, 134], [72, 91], [114, 104], [126, 137]), P([66, 134], [63, 90], [80, 108], [126, 137])], o: [['banda', 'm', 132, 130]] },
  remoSentado: V('remoSentado', { d: [['rect', 48, 131, 50, 7], ['linea', 72, 138, 72, 145, 5], ['rect', 136, 112, 6, 33], TORRE(160, 98)], o: [['cable', 'm', 160, 98], ['palanca', 'm']] }),
  dominadaBanda: V('dominada', { o: [['banda', 'f', 104, -8]] }), // en 3D la banda va por delante del cuerpo,
  jalon: V('jalon', { d: [['rect', 70, 117, 36, 7], ['linea', 86, 124, 86, 145, 5], ['linea', 104, 103, 116, 103, 9], TORRE(150, -22, 102)] }),
  jalonBanda: { p: [P([84, 108], [88, 64], [104, 22], [54, 139]), P([84, 108], [85, 64], [99, 56], [54, 139], { b: [[0.25, 0.6, 0.75], [0.3, -0.9, 0.3]] })], d: [['puerta', 130]], o: [['banda', 'm', 131, -20]] },
  jalonPiso: { p: [SALTO, [[0.72, 0.69, 0], [-0.15, -0.99, 0]]].map(b => F([100, 80], [100, 36], 0, 9, { b, atras: true })), o: [['toallaM', 'm']], v: 1500, piso: false, nota: 'Vista desde arriba: estás boca abajo' },
  curlPolea: V('curl', { d: [TORRE(160, 136)], o: [['cable', 'm', 160, 136], ['barraL', 'm']] }),
  curlBanda: V('curl', { o: [['banda', 'm', 98, 143]] }),
  curlMoch: V('curl', { o: [['mochila', 'm', 2, 14]] }),
  triPolea: V('triPolea', { d: [TORRE(150, -22, 118)] }),
  triBanda: V('triPolea', { d: [['puerta', 126]], o: [['banda', 'm', 127, -20]] }),
  triPoleaAlta: { p: [P([92, 80], [97, 37], [81, 19], [94, 141]), P([92, 80], [97, 37], [106, -5], [94, 141])], d: [TORRE(12, -12, 34)], o: [['cable', 'm', 34, -12], ['barraL', 'm']] },
  pullPolea: { p: [P([84, 80], [95, 38], [133, 16], [92, 141]), P([84, 80], [95, 38], [103, 81], [92, 141])], d: [TORRE(160, -22, 152)], o: [['cable', 'm', 152, -22], ['barraL', 'm']] },
  curlInclinado: V('pressInclinado', { p: [P([104, 114], [74, 82], [74, 125], [136, 141]), P([104, 114], [74, 82], [89, 86], [136, 141])] }),
  facePull: V('facePull', { d: [TORRE(158, 30)], o: [['cable', 'm', 158, 30]] }),
  crunchPolea: V('crunchPolea', { d: [TORRE(160, -22, 130)] }),
  pallof: V('pallof', { o: [['barraL', 'm']], nota: 'La polea queda a tu costado y quiere girarte' }),
  pallofBanda: V('pallof', { o: [['barraL', 'm']], nota: 'La banda queda a tu costado y quiere girarte' }),
  pressBanda: V('pressBanda', { d: [['puerta', 34]], o: [['banda', 'm', 43, 58]] }),
  planchaLateral: V('planchaLateral', { mov: x => ({ ...x, cara: 'frente' }) }),
  pasoLateral: { p: [F([100, 80], [100, 36], 0, 7, { b: COSTADO }), F([104, 80], [104, 36], 0, [7, 30], { b: [[0.5, -0.87, 0], [0.2, -0.98, 0]], cx: 100 })], v: 700, nota: 'Vista de frente' },
  jack: V('jack', { nota: 'Vista de frente' }), lateral: V('lateral', { nota: 'Vista de frente' }), circulos: V('circulos', { nota: 'Vista de frente' }),
  estPecho: V('estPecho', { nota: 'Vista de frente, en el marco de una puerta' }), estHombro: V('estHombro', { nota: 'Vista de frente' }),
  remoInv: V('remoInv', { d: [['mesa', 36, 60, 70]] }),
  pressMaq: V('pressMaq', { o: [['palanca', 'm']] }),
  remoDePie: V('remoDePie', { d: [['puerta', 106]], o: [['toalla', 'm']] }),
  fondosSilla: V('fondosSilla', { d: [['silla', 42, 107]] }),
  bulgara: V('bulgara', { d: [['silla', 12, 109]] }),
  flexMesa: V('flexInclinada', { d: [['mesa', 134, 114, 50]] }),
});

/* ---------- máquinas de su gym (fotos del 2026-12-18) ---------- */
const BRAZO_APOYADO = [[0.05, 1, 0.12], [1, -0.04, 0.1]]; // codo bajo el hombro y antebrazo al frente, como en la silla de abdominales
Object.assign(A, {
  pressInclinadoBarra: V('pressInclinado', { o: [['barra', 'm']], d: [['linea', 50, 70, 94, 122, 8], ['linea', 94, 122, 122, 122, 8], ['linea', 100, 124, 100, 145, 5], ['linea', 58, 40, 58, 145, 5]] }),
  aductora: { p: [F([100, 98], [100, 54], 14, 30, { ym: 98, k: [33, 110] }), F([100, 98], [100, 54], 14, 8, { ym: 98, k: [9, 112] })], d: A.abductora.d, o: [['almohada', 'k', -1]], nota: 'Vista de frente', puno: true },
  hipthrustMaq: V('hipthrust', { d: [['banco', 30, 107, 38]], o: [['palancaC', 'h']] }),
  dominadaAsist: { p: [P([96, 80], [98, 36], [100, -7], [66, 112]), P([80, 54], [85, 10], [100, -7], [50, 86], { ab: 0.6 })], d: [['linea', 60, -9, 140, -9, 5]], o: [['apoyoRod', 'k']], sigue: 's', puno: true },
  fondosAsist: { p: [P([98, 72], [102, 28], [102, 71], [68, 104]), P([92, 92], [108, 51], [102, 71], [62, 124])], d: A.fondosPar.d, o: [['apoyoRod', 'k']], puno: true },
  curlFemSentado: { p: [P([76, 100], [66, 57], [84, 96], [136, 94]), P([76, 100], [66, 57], [84, 96], [100, 135])], d: [...A.extCuad.d, ['linea', 80, 91, 108, 91, 7]], o: [['rodillo', 'f', 1]], puno: true, emp: 0 },
  prensaSentado: { p: [P([70, 110], [57, 68], [76, 112], [128, 104]), P([70, 110], [57, 68], [76, 112], [104, 100])], d: [['linea', 48, 62, 62, 112, 8], ['linea', 60, 117, 92, 117, 8], ['linea', 76, 120, 76, 145, 5]], o: [['plataformaV', 'f']], puno: true, recto: 'f' },
  extEspaldaMaq: { p: [P([80, 106], [109, 73], [96, 84], [122, 140]), P([80, 106], [71, 63], [86, 70], [122, 140])], d: [['linea', 62, 113, 96, 113, 8], ['linea', 80, 116, 80, 145, 5], ['linea', 116, 142, 134, 142, 5]], o: [['almoEsp', 's']] },
  rodillasSilla: { p: [P([96, 66], [98, 22], [120, 42], [102, 109]), P([95, 65], [98, 22], [120, 42], [124, 80])], d: [['linea', 86, 8, 87, 74, 8], ['linea', 80, -4, 80, 145, 5], ['linea', 92, 131, 112, 131, 6]], o: [['apoyaBrazo', 'm']] },
  eliptica: { p: [[110, 128], [96, 134], [80, 130], [94, 124]].map((f, i, l) => P([92, 72], [97, 28], i % 2 ? [114, 62] : i ? [106, 66] : [124, 58], f, { f2: l[(i + 2) % 4], m2: i % 2 ? [114, 62] : i ? [124, 58] : [106, 66] })), d: [['linea', 40, 141, 150, 141, 5], ['linea', 146, 140, 146, 40, 6]], o: [['polos', 'm']], ciclo: true, v: 520, recto: 'f' },
});
Object.assign(A, {
  curlMaq: { p: [P([78, 104], [80, 61], [112, 88], [108, 141]), P([78, 104], [80, 61], [100, 60], [108, 141])], d: [['linea', 60, 113, 96, 113, 8], ['linea', 80, 116, 80, 145, 5], ['linea', 82, 74, 100, 92, 8], ['linea', 94, 95, 94, 145, 5]], o: [['palanca', 'm']], puno: true },
  triMaq: { p: [P([78, 104], [80, 61], [100, 86], [108, 141]), P([78, 104], [80, 61], [76, 104], [108, 141])], d: [['linea', 60, 113, 96, 113, 8], ['linea', 80, 116, 80, 145, 5], ['linea', 64, 56, 67, 108, 7]], o: [['palanca', 'm']], puno: true },
  gluteoMaq: { p: [P([96, 78], [110, 37], [124, 58], [104, 128], { f2: [96, 141] }), P([96, 78], [110, 37], [124, 58], [46, 110], { f2: [96, 141] })], d: [['linea', 119, 40, 112, 62, 8], ['linea', 121, 58, 130, 145, 5]], o: [['rodilloT', 'f'], ['palanca', 'm']], puno: true },
  pajarosMaq: { p: [F([100, 98], [100, 54], 0, 12, { k: [12, 112], atras: true, b: [[0.1, 0.06, -1], [0.1, 0.04, -1]] }), F([100, 98], [100, 54], 0, 12, { k: [12, 112], atras: true, b: [[1, 0.1, -0.12], [1, 0.08, -0.1]] })], d: [['rect', 84, 30, 32, 62], ['rect', 74, 102, 52, 8], ['linea', 100, 110, 100, 145, 6]], o: [['palanca', 'm']], nota: 'Vista desde atrás: estás sentado mirando al respaldo', puno: true },
});
pon('curlMaq', { b: [[0.7, 0.7, 0.1], [0.82, 0.55, 0.06]] }, { b: [[0.7, 0.7, 0.1], [0.1, -1, 0.05]] });
pon('triMaq', { b: [[-0.3, 0.95, 0.14], [0.97, 0.2, 0.06]] }, { b: [[-0.12, 0.99, 0.14], [-0.06, 1, 0.12]] });
pon('extEspaldaMaq', { b: [[0.25, 0.85, 0.45], [0.3, -0.35, -0.88]] });
pon('rodillasSilla', { b: BRAZO_APOYADO });

for (const n of ['patada', 'birddog', 'gato', 'cobra', 'superman', 'curlFem', 'curlFemBanda', 'crunchPolea', 'jalonBanda', 'flexRodillas', 'rueda']) A[n] = V(n, { mov: p => ({ ...p, emp: 3 }) });
for (const [n, sigue] of [['puenteUna', 'h'], ['rdlUna', 's'], ['dominada', 's'], ['dominadaBanda', 's'], ['boxeo', 'nada'], ['superman', 'm']]) A[n].sigue = sigue;
for (const n of ['hack', 'dominadaBanda', 'abductora']) A[n].puno = true;
A.burpee.cuadros = [0, 1, 2, 4].filter(i => A.burpee.p[i]); A.oruga.cuadros = [0, 1, 2];
for (const n of ['pared', 'plancha', 'colgado', 'estPantorrilla', 'nino']) A[n].cuadros = []; // se sostienen quietos

/* ---------- geometría ---------- */
const lerp = (a, b, t) => a + (b - a) * t, par = v => Array.isArray(v) ? v : [v, v];
// Un brazo o una pierna casi estirados se ven estirados del todo, no a medio doblar
function estira(L, d, desde, hasta) { const k = Math.max(0, Math.min(1, (d / (2 * L) - desde) / (hasta - desde))); return lerp(L, Math.min(L, d / 2 + 0.06), k); }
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

/* ---------- movimiento: giran las articulaciones, como en el cuerpo real ----------
   Entre dos posturas no se arrastra la mano en línea recta (eso doblaría el codo a mitad de camino):
   se gira el hombro y se abre o cierra el codo. Solo va en línea recta lo que está apoyado o guiado
   (manos en el piso o en una barra fija, pies en el suelo, plataformas). */
const GR = Math.PI / 180, ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const norma = (x, min) => { const v = 2 * Math.PI; return ((x - min) % v + v) % v + min; };      // lleva un ángulo al rango [min, min + 360°)
const corto = (a, b, t) => a + norma(b - a, -Math.PI) * t;                                       // gira por el camino más corto
const punto = (o, a, l) => [o[0] + Math.cos(a) * l, o[1] + Math.sin(a) * l];
const lejos2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function gira3(a, b, t) { // interpola dos direcciones en el espacio
  const c = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), w = Math.acos(c);
  if (w < 1e-3) return a;
  const s = Math.sin(w), p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s;
  return a.map((v, i) => v * p + b[i] * q);
}
const unit = v => { const n = Math.hypot(...v) || 1; return v.map(x => x / n); };

// Brazo visto de lado. Con "b" se dan las direcciones [adelante, abajo, afuera] respecto al torso: brazo y antebrazo.
export function brazoLado(p, k) {
  const ya = p.br?.[k]; if (ya) return ya;
  const { s, h } = p;
  if (p.b && k === 'm') {
    const d = unit([h[0] - s[0], h[1] - s[1]]), fr = [d[1], -d[0]], va = (o, u) => [o[0] + (fr[0] * u[0] + d[0] * u[1]) * BRAZO, o[1] + (fr[1] * u[0] + d[1] * u[1]) * BRAZO], [u, w] = p.b.map(unit), j = va(s, u);
    return { j, fin: va(j, w), u, w };
  }
  // ab: cuánto se abre el codo hacia quien mira (de lado se ve más corto)
  const m = p[k] || p.m, d = lejos2(s, m), L = p.ab && d < 43 ? lerp(BRAZO, d / 2 + 0.3, p.ab) : estira(BRAZO, d, 0.9, 0.955);
  return hueso(s, m, L, L, CODO);
}
function tresD(q, p) { // direcciones del brazo respecto al torso
  if (q.u) return [q.u, q.w];
  const d = unit([p.h[0] - p.s[0], p.h[1] - p.s[1]]), fr = [d[1], -d[0]], a = (o, x) => { const v = unit([x[0] - o[0], x[1] - o[1]]); return [v[0] * fr[0] + v[1] * fr[1], v[0] * d[0] + v[1] * d[1], 0]; };
  return [a(p.s, q.j), a(q.j, q.fin)];
}
// Pie visto de lado: tobillo final y hacia dónde apunta la punta
export function pieLado(p, k) {
  const ya = p.pie?.[k]; if (ya) return ya;
  const { h } = p, f = p[k] || p.f; if (k === 'f' && p.rod) return { pi: f, a: ang(f, p.toe || [f[0] + 10, f[1]]) };
  const emp = p.emp & (k === 'f' ? 1 : 2);
  let q = hueso(h, f, MUSLO, PIERNA, RODILLA), pi = q.fin, vx = pi[0] - q.j[0], vy = pi[1] - q.j[1], n = Math.hypot(vx, vy) || 1, t = k === 'f' ? p.toe : p.toe2;
  const plano = pi[1] >= 136 && vy > 0 && Math.abs(vx) < vy * 1.5;        // pie apoyado en el piso
  if (!t && emp) t = [pi[0] + vx / n * 10, pi[1] + vy / n * 10];            // empeine apoyado: el pie sigue la línea de la pierna
  else if (!t && plano) t = [pi[0] + 12, PISO - 1];
  else if (!t) {
    const sobra = pi[1] - vx / n * 13 - PISO - 1;                            // de puntas: el tobillo sube lo que mide el pie
    if (sobra > 0) {
      const y = pi[1] - sobra, recta = Math.hypot(pi[0] - h[0], pi[1] - h[1]) > 59, x = recta ? h[0] + Math.sign(pi[0] - h[0]) * Math.sqrt(Math.max(0, 61.8 ** 2 - (y - h[1]) ** 2)) : pi[0]; // la pierna estirada sigue estirada
      q = hueso(h, [x, y], MUSLO, PIERNA, RODILLA); pi = q.fin; vx = pi[0] - q.j[0]; vy = pi[1] - q.j[1]; n = Math.hypot(vx, vy) || 1; }
    t = [pi[0] + vy / n * 10, pi[1] - vx / n * 10];
  }
  return { pi, a: ang(pi, t) };
}
function entreLado(o, a, b, t, an) {
  // el torso no cambia de largo: gira sobre la cadera
  const ta = ang(a.h, a.s), tb = ang(b.h, b.s), giro = corto(ta, tb, t), largo = lerp(lejos2(a.h, a.s), lejos2(b.h, b.s), t);
  o.h = mezcla(a.h, b.h, t); o.s = punto(o.h, giro, largo); o.br = {}; o.pie = {};
  const recto = an.recto || '';
  for (const k of ['m', 'm2']) {
    if (k === 'm2' && !a.m2 && !b.m2) continue;
    const A1 = brazoLado(a, k), B1 = brazoLado(b, k);
    if (k === 'm' && (a.b || b.b)) {
      const [u1, w1] = tresD(A1, a), [u2, w2] = tresD(B1, b);
      o.br[k] = brazoLado({ h: o.h, s: o.s, b: [gira3(u1, u2, t), gira3(w1, w2, t)] }, 'm');
    } else if (recto.includes(k) || lejos2(A1.fin, B1.fin) < 8 && lejos2(a.s, b.s) > 2) o.br[k] = brazoLado({ h: o.h, s: o.s, m: mezcla(A1.fin, B1.fin, t), ab: lerp(a.ab || 0, b.ab || 0, t) }, 'm');
    else {
      // hombro respecto al torso: de -100° (atrás) a 260° (arriba por delante); el codo solo se dobla hacia delante
      const hom = (p, q, g) => norma(g + Math.PI - ang(p.s, q.j), -100 * GR), cod = q => norma(ang(q.j0, q.j) - ang(q.j, q.fin), -0.3);
      const h1 = hom(a, A1, ta), h2 = hom(b, B1, tb), c1 = cod({ ...A1, j0: a.s }), c2 = cod({ ...B1, j0: b.s });
      const g = giro + Math.PI - lerp(h1, h2, t), j = punto(o.s, g, BRAZO);
      o.br[k] = { j, fin: punto(j, g - lerp(c1, c2, t), ANTE) };
    }
    o[k] = o.br[k].fin;
  }
  for (const k of ['f', 'f2']) {
    if (k === 'f2' && !a.f2 && !b.f2) continue;
    const A1 = pieLado(a, k), B1 = pieLado(b, k), guiado = recto.includes('f') || lejos2(A1.pi, B1.pi) < 8 || !an.pendulo && A1.pi[1] > 122 && B1.pi[1] > 122;
    let pi;
    if (guiado) pi = mezcla(A1.pi, B1.pi, t);
    else {
      const q1 = hueso(a.h, A1.pi, MUSLO, PIERNA, RODILLA), q2 = hueso(b.h, B1.pi, MUSLO, PIERNA, RODILLA), j = punto(o.h, corto(ang(a.h, q1.j), ang(b.h, q2.j), t), MUSLO);
      const rod = (h, q) => norma(ang(q.j, q.fin) - ang(h, q.j), -0.3);
      pi = punto(j, corto(ang(a.h, q1.j), ang(b.h, q2.j), t) + lerp(rod(a.h, q1), rod(b.h, q2), t), PIERNA);
      if (pi[1] > 141) pi[1] = 141;
    }
    o.pie[k] = { pi, a: corto(A1.a, B1.a, t) }; o[k] = pi;
  }
  return o;
}
// Brazo visto de frente, en tres dimensiones (z = hacia quien mira). i: 0 = lado izquierdo de la pantalla, 1 = derecho
const ANCHO_H = () => mujer ? 11.8 : 13.2;
export function brazoFrente(p, i) {
  const ya = p.br?.[i]; if (ya) return ya;
  const sg = i ? 1 : -1, [sx, sy] = p.s, gi = (p.gira || 0) * GR, s = [sx + sg * ANCHO_H() * Math.cos(gi), sy + 3, -sg * ANCHO_H() * Math.sin(gi)], dir = p.b && (Array.isArray(p.b[0][0]) ? p.b[i] : p.b);
  if (dir) {
    const [u, w] = dir.map(v => unit([v[0] * sg, v[1], v[2] || 0])), j = s.map((v, n) => v + u[n] * BRAZO);
    return { s, j, fin: j.map((v, n) => v + w[n] * ANTE), u, w };
  }
  if (p.T) { // las dos manos juntas: T = [giro alrededor del cuerpo, altura bajo los hombros, distancia]
    const v = [sx + Math.sin(p.T[0] * GR) * p.T[2] - s[0], sy + p.T[1] - s[1], Math.cos(p.T[0] * GR) * p.T[2] - s[2]], d = Math.min(Math.hypot(...v), BRAZO + ANTE - 0.1), e = unit(v), pol = [sg * 0.6, 1, -0.3], c = pol[0] * e[0] + pol[1] * e[1] + pol[2] * e[2];
    const q = unit(pol.map((x, n) => x - e[n] * c)), y = Math.sqrt(BRAZO * BRAZO - d * d / 4), j = s.map((x, n) => x + e[n] * d / 2 + q[n] * y), fin = s.map((x, n) => x + e[n] * d);
    return { s, j, fin, u: unit(j.map((x, n) => x - s[n])), w: unit(fin.map((x, n) => x - j[n])) };
  }
  const mano = [sx + sg * par(p.m)[i], par(p.ym ?? 78)[i]];
  // de frente, el codo queda abajo y hacia afuera
  const q = [1, -1].map(d => hueso(s, mano, BRAZO, ANTE, d)).sort((x, y) => (y.j[1] + sg * y.j[0] * 0.6) - (x.j[1] + sg * x.j[0] * 0.6))[0];
  return { s, j: [...q.j, 0], fin: [...q.fin, 0], u: unit([q.j[0] - s[0], q.j[1] - s[1], 0]), w: unit([q.fin[0] - q.j[0], q.fin[1] - q.j[1], 0]) };
}
export function entre(a, b, t, an = {}) {
  const o = { ...a };
  for (const q of ['h', 's', 'curva', 'cab', 'm', 'f', 'ym', 'yf', 'cx', 'k', 'rod', 'T', 'gira']) {
    const va = a[q] ?? (q === 'yf' && b.yf ? [141, 141] : q === 'cx' && b.cx ? a.h[0] : undefined), vb = b[q] ?? (q === 'yf' && a.yf ? [141, 141] : undefined);
    if (va === undefined || vb === undefined) continue;
    o[q] = Array.isArray(va) !== Array.isArray(vb) ? mezcla(par(va), par(vb), t) : mezcla(va, vb, t);
  }
  if (!a.frente) return entreLado(o, a, b, t, an);
  if (an.recto || a.T) return o; // la barra o el mango guían las manos en línea recta
  const br = [0, 1].map(i => {
    const A1 = brazoFrente(a, i), B1 = brazoFrente(b, i);
    return brazoFrente({ s: o.s, b: [[A1, B1], [A1, B1]].map(([x, y], n) => gira3(n ? x.w : x.u, n ? y.w : y.u, t)).map(v => [v[0] * (i ? 1 : -1), v[1], v[2]]) }, i);
  });
  o.br = br;
  return o;
}
const r1 = n => Math.round(n * 10) / 10;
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
function segmento(a, b, perfil, curva = 0, esc = 1) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], fr = [d[1], -d[0]];
  const ancho = (t, lado) => {
    let i = 0; while (i < perfil.length - 2 && t > perfil[i + 1][0]) i++;
    const p = perfil[i], q = perfil[i + 1], u = Math.max(0, Math.min(1, (t - p[0]) / (q[0] - p[0])));
    return lerp(p[lado > 0 ? 1 : 2], q[lado > 0 ? 1 : 2], u);
  };
  const pt = (t, lado) => { const w = esc * lado * ancho(t, lado) + 4 * (curva / 2) * t * (1 - t); return [a[0] + d[0] * L * t + fr[0] * w, a[1] + d[1] * L * t + fr[1] * w]; };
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
export function pintados(sec) { // el primero es el principal, los demás ayudan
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
  const pelo = mujer ? '<path d="M-8.3-3C-10.6 4-10.2 9-9 12.5L-5.6 11.5L-5 0H5L5.6 11.5L9 12.5C10.2 9 10.6 4 8.3-3Z" class="f-pelo"/>' : '';
  const cara = atras ? `<ellipse cx="0" cy="-.5" rx="8.2" ry="10" class="f-pelo"/>${mujer ? '<path d="M-2.5-4C-5 4-4 14 0 18C4 14 5 4 2.5-4Z" class="f-pelo"/>' : ''}`
    : `<ellipse cx="0" cy="0" rx="7.8" ry="9.8" class="f-piel"/><path d="M-8.3 0C-9.5-13 9.5-13 8.3 0C6.5-4.5 3-6.5-1-6.5C-5-6.5-7-4-8.3 0Z" class="f-pelo"/><circle cx="-3" cy="0" r=".95" class="f-ojo"/><circle cx="3" cy="0" r=".95" class="f-ojo"/><path d="M-2.2 5Q0 6.4 2.2 5" class="f-boca"/>`;
  return `<g transform="translate(${r1(c[0])} ${r1(c[1])})${giro ? ` rotate(${r1(giro)})` : ''}">${pelo}${cara}</g>`;
}

// Mano: puño si agarra algo, abierta si está libre, plana si se apoya en el piso
function mano(p, a, an, e = 1) {
  const puno = an.puno || (an.o || []).some(o => o[1] === 'm'), piso = p[1] > 138 && !puno, g = piso ? 0 : a / GR;
  const d = puno ? 'M-3.2-2.6C-1-4.4 4.6-4.2 5-1.4C5.4 1.8 4.4 4 1.2 4.1C-1.6 4.2-3.6 3-3.2-2.6Z' : piso ? 'M-4.5-1.5C-2-4.2 2-3 5 .4L10.5 2.6C11 4.2 9 4.6 7 4.6H-2.5C-5 4.6-5.2 1-4.5-1.5Z' : 'M-2.8-2.4C0-3.6 3-3.2 5.4-2.2L9.8-.9C10.8.2 9.8 1.4 8.4 1.5L4.4 2.8C2 3.4-1 3.2-2.8 2.4Z';
  return `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(g)}) scale(${r1(e * 10) / 10})"><path d="${d}" class="f-piel"/>${puno ? '<path d="M-.6-3.6C1.4-1.6 2.6-1 4.6-1.2" class="f-linea"/>' : piso ? '' : '<path d="M.2-2.9C2-4.9 4.6-5 5.6-3.9C5-2.9 3.6-2.6 2.6-1.9" class="f-piel"/>'}</g>`;
}
function cuerpoLado(p, M, an) {
  const { h, s } = p, mus = (k, d) => M[k] ? trazo(d, 'f-mus' + M[k]) : '';
  const T = segmento(s, h, mujer ? G.torsoM : G.torso, p.curva || 0);
  const pierna = k => {
    const { pi, a } = pieLado(p, k), t = punto(pi, a, 10), L = estira(MUSLO, lejos2(h, pi), 0.94, 0.98), q = k === 'f' && p.rod ? { j: p.rod } : hueso(h, pi, L, L, RODILLA);
    const U = segmento(h, q.j, G.muslo), I = segmento(q.j, pi, G.pierna);
    let nal = [-T.fr[0] * 0.8 - U.fr[0], -T.fr[1] * 0.8 - U.fr[1]]; const nn = Math.hypot(...nal);
    nal = nn < 0.5 ? [T.d[0], T.d[1]] : nal.map(x => x / nn);
    const g = [h[0] + nal[0] * 3.6, h[1] + nal[1] * 3.6];
    return { pi, rod: q.j, svg: trazo(I.forma(), 'f-piel') + mus('gem', I.zona(0.03, 0.62, -1, 0.15)) + zapato(pi, t) + trazo(U.forma(), 'f-piel') + bola(q.j, 4.7, 'f-piel f-sin')
      + trazo(U.zona(-0.04, 0.56, -1.04, 1.04, false), 'f-short') + bola(h, 8.2, 'f-short f-sin') + bola(g, 7.6, 'f-short f-sin')
      + mus('isq', U.zona(0.16, 0.98, -1, -0.12)) + mus('cua', U.zona(0.06, 0.96, 0.02, 1)) + mus('adu', U.zona(0.05, 0.7, -0.35, 0.35)) + mus('fle', U.zona(-0.1, 0.4, 0.1, 1))
      + (M.glu ? trazo(suaveCerrada([T.pt(0.8, -0.95), [g[0] + nal[0] * 7.2 + T.d[0] * -2, g[1] + nal[1] * 7.2 + T.d[1] * -2], [g[0] + nal[0] * 6.4 + U.d[0] * 4, g[1] + nal[1] * 6.4 + U.d[1] * 4], U.pt(0.3, -0.95), U.pt(0.2, -0.1), [h[0] + nal[0] * -1, h[1] + nal[1] * -1], T.pt(0.9, -0.15)]), 'f-mus' + M.glu) : M.med ? bola(h, 5.5, 'f-mus' + M.med) : '') };
  };
  const brazo = k => {
    const q = brazoLado(p, k), cod = [q.j[0], Math.min(q.j[1], 141)], U = segmento(s, cod, G.brazo), I = segmento(cod, q.fin, G.ante);
    return { m: q.fin, svg: trazo(U.forma(), 'f-piel') + bola(cod, 3.7, 'f-piel f-sin') + trazo(I.forma(), 'f-piel') + mus('ant', I.zona(0.02, 0.72, -1, 1))
      + trazo(U.zona(0.02, 0.44, -1.06, 1.06, false), 'f-camisa') + bola(s, 5.7, 'f-camisa f-sin')
      + mus('tri', U.zona(0.2, 1, -1, -0.08)) + mus('bic', U.zona(0.26, 1, 0, 1)) + (M.del ? trazo(U.zona(-0.2, 0.48, -1, 1), 'f-mus' + M.del) : '') + (lejos2(cod, q.fin) < 11 ? bola(q.fin, 3.9, 'f-piel') : mano(q.fin, ang(cod, q.fin), an)) };
  };
  const L1 = pierna('f'), B1 = brazo('m'), P2 = p.f2 ? pierna('f2') : null, B2 = brazo(p.m2 ? 'm2' : 'm');
  const cab = p.cab ? [s[0] + p.cab[0], s[1] + p.cab[1]] : [s[0] - T.d[0] * 18 + T.fr[0] * 1.5, s[1] - T.d[1] * 18 + T.fr[1] * 1.5];
  const frente = p.cara === 'frente', giro = Math.atan2(T.d[0], T.d[1]) * -180 / Math.PI;
  const torso = trazo(T.forma(), 'f-camisa') + trazo(T.zona(0.84, 1.06, -1.02, 1.02, false), 'f-short')
    + mus('dor', T.zona(0.1, 0.68, -1, -0.1)) + mus('tra', T.zona(-0.06, 0.34, -1, -0.15)) + mus('lum', T.zona(0.54, 0.96, -1, -0.2)) + mus('pec', T.zona(0.04, 0.42, 0.12, 1)) + mus('abd', T.zona(0.4, 0.96, 0.25, 1)) + mus('obl', T.zona(0.42, 0.94, -0.35, 0.5));
  return {
    lejos: (P2 ? P2.svg : '') + B2.svg,
    cerca: torso + L1.svg + (frente ? cabezaFrente(cab, false, giro) : cabezaLado(s, cab, T.fr)), brazo: B1.svg,
    ptos: { m: B1.m, m2: p.m2 && B2.m, s, h, f: L1.pi, f2: P2 && P2.pi, k: L1.rod, cab, T },
  };
}

/* ---------- cuerpo de frente o de espaldas ---------- */
function cuerpoFrente(p, M, an) {
  const [sx, sy] = p.s, [hx, hy] = p.h, cx = p.cx ?? hx, AH = ANCHO_H(), AC = 7.2, at = !!p.atras;
  const f = par(p.f), yf = par(p.yf ?? 141), mus = (k, d) => M[k] ? trazo(d, 'f-mus' + M[k]) : '';
  const lado = (sg, i) => {
    const s = [sx + sg * AH, sy + 3], h = [hx + sg * AC, hy], pie = [cx + sg * f[i], yf[i]];
    const b = brazoFrente(p, i), e = 1 + (b.j[2] + b.fin[2]) / 2 / 170, e2 = 1 + b.fin[2] / 170; // lo que viene hacia ti se ve más grande
    let l = p.k ? { j: [cx + sg * p.k[0], p.k[1]], fin: pie } : hueso(h, pie, MUSLO, PIERNA, sg);
    if (!p.k) { const q = Math.min(1, Math.max(0.15, (59 - Math.hypot(pie[0] - h[0], pie[1] - h[1])) / 8)), mx = (h[0] + l.fin[0]) / 2, my = (h[1] + l.fin[1]) / 2; l = { j: [mx + (l.j[0] - mx) * q, my + (l.j[1] - my) * q], fin: l.fin }; }
    const U = segmento(h, l.j, G.musloF), I = segmento(l.j, l.fin, G.piernaF), B = segmento(s, b.j, G.brazo, 0, 1 + b.j[2] / 340), N = segmento(b.j, b.fin, G.ante, 0, e);
    const ext = sg > 0 ? 1 : -1; // lado de afuera dentro del segmento
    const z = (S, a, c, lo, hi) => S.zona(a, c, Math.min(lo * ext, hi * ext), Math.max(lo * ext, hi * ext));
    const pies = `<path d="M${r1(l.fin[0] - 4)} ${r1(l.fin[1] - 4)}C${r1(l.fin[0] - 8 + sg * 1.5)} ${r1(l.fin[1] + 7)} ${r1(l.fin[0] + 8 + sg * 1.5)} ${r1(l.fin[1] + 7)} ${r1(l.fin[0] + 4)} ${r1(l.fin[1] - 4)}Z" class="f-zap"/>`;
    return {
      mano: b.fin, atras: b.fin[2] < -6, pie: l.fin, rod: l.j,
      pierna: trazo(I.forma(), 'f-piel') + mus('gem', at ? z(I, 0.02, 0.6, -0.9, 0.9) : z(I, 0.06, 0.6, 0.2, 1)) + pies + trazo(U.forma(), 'f-piel') + bola(l.j, 4.7, 'f-piel f-sin') + trazo(U.zona(-0.05, 0.56, -1.05, 1.05, false), 'f-short') + bola(h, 7.5, 'f-short f-sin')
        + (at ? mus('isq', z(U, 0.2, 0.98, -0.8, 0.85)) : mus('cua', z(U, 0.1, 0.96, -0.45, 1))) + (at ? '' : mus('adu', z(U, 0.04, 0.72, -1, -0.3))) + mus('med', z(U, -0.2, 0.34, 0.1, 1.2)) + (M.glu ? bola([h[0] + sg * (at ? 0 : 3.5), h[1] - (at ? 0 : 1)], at ? 7.2 : 5, 'f-mus' + M.glu) : ''),
      brazo: trazo(B.forma(), 'f-piel') + bola(b.j, r1(3.9 * e), 'f-piel f-sin') + trazo(N.forma(), 'f-piel') + mus('ant', N.zona(0.02, 0.72, -1, 1)) + trazo(B.zona(0.02, 0.44, -1.06, 1.06, false), 'f-camisa') + bola(s, 5.6, 'f-camisa f-sin')
        + (at ? mus('tri', B.zona(0.24, 1, -0.9, 0.9)) : mus('bic', z(B, 0.3, 1, -0.9, 0.5)) + mus('tri', z(B, 0.22, 0.98, 0.35, 1))) + (M.del ? trazo(B.zona(-0.22, 0.5, -1, 1), 'f-mus' + M.del) : '') + (Math.hypot(b.w[0], b.w[1]) < 0.5 ? bola(b.fin, r1(4.4 * e2), 'f-piel') : mano(b.fin, ang(b.j, b.fin), { ...an, puno: an.puno || Math.hypot(b.w[0], b.w[1]) < 0.75 }, e2)),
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
  const det = [I, D].filter(x => x.atras).map(x => x.brazo).join(''), del = [I, D].filter(x => !x.atras).map(x => x.brazo).join('');
  return { lejos: '', cerca: det + cuello + (p.sentado ? torso + musT + I.pierna + D.pierna : I.pierna + D.pierna + torso + musT) + cabezaFrente(cab, at), brazo: del,
    ptos: { m: D.mano, mI: I.mano, s: p.s, h: p.h, f: D.pie, fI: I.pie, k: D.rod, kI: I.rod, cab } };
}
const cuerpo = (p, M, an = {}) => p.frente ? cuerpoFrente(p, M, an) : cuerpoLado(p, M, an);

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
const DETRAS = new Set(['rodilloT', 'almoEsp', 'palancaC', 'apoyoRod', 'plataformaV', 'toallaM', 'cable', 'cable2', 'cableD', 'plataforma', 'banda', 'bandaF', 'respaldo', 'mochilaEsp', 'almohadaH']);
function objeto([t, en, a = 0, b = 0, c = 0, e = 0], pt) {
  const uno = q => {
    const x = r1(q[0]), y = r1(q[1]);
    switch (t) {
      case 'barra': return `<circle cx="${x + a}" cy="${y + b}" r="17" class="f-disco"/><circle cx="${x + a}" cy="${y + b}" r="11.5" class="f-surco"/><circle cx="${x + a}" cy="${y + b}" r="3.6" class="f-acero"/>`;
      case 'barraCh': return `<circle cx="${x}" cy="${y}" r="10" class="f-disco"/><circle cx="${x}" cy="${y}" r="3.2" class="f-acero"/>`;
      case 'mancU': case 'manc': { const X = r1(x + a), Y = r1(y + b); return `<rect x="${r1(X - 5)}" y="${r1(Y - 1.7)}" width="10" height="3.4" class="f-acero"/><rect x="${r1(X - 11)}" y="${r1(Y - 5.5)}" width="6.5" height="11" rx="1.8" class="f-goma"/><rect x="${r1(X + 4.5)}" y="${r1(Y - 5.5)}" width="6.5" height="11" rx="1.8" class="f-goma"/>`; }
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
      case 'palancaC': return `<path d="M${x} ${r1(y - 9)}L138 118" class="f-tubo" stroke-width="5"/><circle cx="${x}" cy="${r1(y - 9)}" r="6" class="f-acolch"/><circle cx="138" cy="118" r="15" class="f-disco"/>`;
      case 'rodilloT': return `<path d="M${r1(x - 6)} ${r1(y - 8)}L104 80" class="f-tubo" stroke-width="4"/><circle cx="${r1(x - 6)}" cy="${r1(y - 8)}" r="5" class="f-acolch"/>`;
      case 'apoyoRod': return `<rect x="${r1(x - 14)}" y="${r1(y + 5)}" width="22" height="7" rx="3" class="f-acolch"/><path d="M${r1(x - 3)} ${r1(y + 12)}V145" class="f-tubo" stroke-width="4"/>`;
      case 'apoyaBrazo': return `<rect x="${r1(x - 24)}" y="${r1(y + 4)}" width="26" height="6" rx="3" class="f-acolch"/>`;
      case 'plataformaV': return `<path d="M${r1(x + 7)} ${r1(y - 26)}V${r1(y + 8)}" class="f-cojin" stroke-width="7"/><path d="M${r1(x + 10)} ${r1(y - 8)}H160" class="f-tubo" stroke-width="5"/>`;
      case 'polos': return `<path d="M${x} ${r1(y - 18)}L${r1(x + 4)} ${r1(y + 6)}L146 108" class="f-tubo" stroke-width="4"/>`;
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
  if (t === 'toallaM') return L2(pt.mI, pt.m, 'f-toalla');
  if (t === 'bandaPies') return L2([pt.fI[0], pt.fI[1] - 6], [pt.f[0], pt.f[1] - 6], 'f-banda');
  if (t === 'cable2') return L2(pt.mI, [a, b], 'f-cable') + L2(pt.m, [c, e], 'f-cable');
  if (t === 'mochilaEsp') { const T = pt.T, [x, y] = T.pt(0.3, -1.9); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(Math.atan2(T.d[1], T.d[0]) * 180 / Math.PI)})"><rect x="-14" y="-9" width="28" height="18" rx="6" class="f-moch"/><rect x="-2" y="1" width="12" height="6" rx="2" class="f-moch2"/></g>`; }
  if (t === 'almoEsp') { const T = pt.T, A1 = T.pt(0.08, -1.3), B1 = T.pt(0.46, -1.3); return `<path d="M${A1.map(r1).join(' ')}L${B1.map(r1).join(' ')}" class="f-cojin" stroke-width="8"/>`; }
  if (t === 'respaldo') { const T = pt.T, A1 = T.pt(-0.35, -1.3), B1 = T.pt(1.05, -1.3); return `<path d="M${A1.map(r1).join(' ')}L${B1.map(r1).join(' ')}" class="f-cojin" stroke-width="8"/>`; }
  const otro = t !== 'mancU' && pt[en + 'I'];
  const con = q => { const s = uno(q), e = 1 + (q[2] || 0) / 170; return e > 1.03 || e < 0.97 ? `<g transform="translate(${r1(q[0] * (1 - e))} ${r1(q[1] * (1 - e))}) scale(${r1(e * 100) / 100})">${s}</g>` : s; };
  return con(pt[en]) + (otro && t !== 'cableD' ? con(otro) : '');
}
function partes(an, p, M) {
  const c = cuerpo(p, M, an), o = an.o || [], f = q => o.filter(x => DETRAS.has(x[0]) === q).map(x => objeto(x, c.ptos)).join('');
  return { ptos: c.ptos, svg: `<g class="f-lejos">${c.lejos}</g>${f(true)}${c.cerca}${an.p[0].frente || !(an.o || []).some(x => x[0] === 'barra' && x[1] === 's') ? c.brazo + f(false) : f(false) + c.brazo}` };
}

/* ---------- encuadre: acerca la figura todo lo que se pueda sin cortarla ---------- */
const pasos = an => an.p.flatMap((p, i) => i + 1 < an.p.length || an.ciclo ? [p, ...[0.25, 0.5, 0.75].map(t => entre(p, an.p[(i + 1) % an.p.length], t, an))] : [p]);
const cuadros = new Map();
function cuadro(nombre, an) {
  if (cuadros.has(nombre)) return cuadros.get(nombre);
  let x0 = 1e3, x1 = -1e3, y0 = 1e3, y1 = 147;
  const ve = (p, r) => { if (!p) return; x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); };
  const barra = (an.o || []).some(o => o[0] === 'barra'), barraF = (an.o || []).some(o => o[0] === 'barraF');
  for (const p of pasos(an)) { const q = cuerpo(p, {}).ptos; ve(q.cab, 14); ve(q.m, barraF ? 37 : barra ? 19 : 13); ve(q.mI, barraF ? 37 : 13); ve(q.m2, 8); ve(q.f, 16); ve(q.fI, 10); ve(q.f2, 16); ve(q.h, 14); ve(q.s, 12); }
  for (const d of an.d || []) if (d[0] === 'torre' && d[2] >= 0) { ve([d[1], 60], 5); ve([d[1] + 16, 60], 4); }
  const an0 = 200 / 184, alto = Math.max(y1 + 5 - y0, (x1 - x0) / an0, 112), ancho = alto * an0;
  const v = [(x0 + x1) / 2 - ancho / 2, y1 + 5 - alto, ancho, alto].map(r1).join(' ');
  cuadros.set(nombre, v); return v;
}
// Flecha con el recorrido de la parte del cuerpo que más se mueve
function flecha(an, vuelta = false) {
  if (an.p.length !== 2) return '';
  const N = 9, pp = Array.from({ length: N }, (_, i) => cuerpo(entre(an.p[0], an.p[1], (vuelta ? N - 1 - i : i) / (N - 1), an), {}).ptos), largo = k => pp[0][k] && pp[N - 1][k] ? pp.slice(1).reduce((s, q, i) => s + Math.hypot(q[k][0] - pp[i][k][0], q[k][1] - pp[i][k][1]), 0) : 0;
  const k = an.sigue || ['m', 'f', 'h', 'm2', 'f2', 's', 'k'].sort((a, b) => largo(b) - largo(a))[0];
  if (largo(k) < 13) return '';
  const una = q => {
    const l = pp.map(x => x[q].slice(0, 2)), a = l[N - 3], b = l[N - 1], g = Math.atan2(b[1] - a[1], b[0] - a[0]), ala = s => [b[0] - Math.cos(g + s) * 8, b[1] - Math.sin(g + s) * 8].map(r1).join(' ');
    const d = 'M' + l.map(p => p.map(r1).join(' ')).join('L'), pu = `M${ala(0.55)}L${b.map(r1).join(' ')}L${ala(-0.55)}`;
    return `<path d="${d}${pu}" class="f-fl1"/><path d="${d}" class="f-fl2"/><path d="${pu}" class="f-fl3"/>`;
  };
  return una(k) + (pp[0][k + 'I'] && Math.hypot(pp[0][k + 'I'][0] - pp[N - 1][k + 'I'][0], pp[0][k + 'I'][1] - pp[N - 1][k + 'I'][1]) > 13 ? una(k + 'I') : '');
}

// Postura en un momento del recorrido completo (0 = inicio, 1 = final). Sirve para revisar el movimiento cuadro por cuadro
const enMomento = (an, t) => { const n = an.p.length - (an.ciclo ? 0 : 1), i = Math.min(Math.floor(t * n), n - 1); return entre(an.p[i], an.p[(i + 1) % an.p.length], t * n - i, an); };
export const momento = (anim, t) => { const an = A[anim], c = cuerpo(enMomento(an, t), {}, an); return { ...c.ptos, p: enMomento(an, t) }; };

// sec: músculos que se pintan. cual: postura fija (0 = inicio). guia: agrega la flecha del recorrido
export function figura(anim, { sec = [], cual, clase = '', guia = false, t } = {}) {
  const nombre = A[anim] ? anim : 'sentadilla', an = A[nombre], M = pintados(sec);
  return `<svg class="figura ${clase}" viewBox="${cuadro(nombre, an)}" data-anim="${nombre}" data-sec="${sec.join('|')}" aria-hidden="true">${an.piso === false ? '' : '<path d="M-60 147H260V190H-60Z" class="f-piso"/>'}${fondo(an.d)}<g data-p="vivo">${partes(an, t === undefined ? an.p[Math.min(cual ?? (clase === 'viva' ? 0 : 1), an.p.length - 1)] : enMomento(an, t), M).svg}</g>${guia ? flecha(an) : ''}${clase === 'viva' ? '<g data-p="guia"></g>' : ''}</svg>`;
}
// Qué posturas conviene mostrar quietas, una al lado de la otra (ninguna si el ejercicio es sostenido o cíclico)
export const posturas = anim => { const an = A[anim] || A.sentadilla; return an.cuadros || (an.p.length === 2 && an.sigue !== 'nada' ? [0, 1] : []); };
export const notaFigura = anim => A[anim]?.nota || '';

/* ---------- qué se hace en cada fase: la palabra acompaña al movimiento ---------- */
const FASES = {};
for (const [pal, ids] of [
  ['Baja|Sube', 'sentadilla goblet sentBarra gobletK gobletMoch sentSilla sentFrontal hack rdlManc rdlBarra buenosDias rdlUna zancada zancadaManc bulgara bulgaraManc fondosSilla fondosPar fondosAsist crunchPolea'],
  ['Baja|Empuja', 'prensa prensaSentado flexion flexRodillas flexDeclinada flexMochila flexMesa flexInclinada pica'], ['Acércate|Empuja', 'flexPared'], ['Baja al lado|Vuelve', 'lateral'],
  ['Sube|Baja', 'puente puenteUna hipthrust hipthrustM hipthrustMaq patada pesoMuerto pesoMuertoK swing hiperext subida pantorrilla pantorrillaManc pantorrillaMaq superman curl curlMaq curlBarra curlPolea curlBanda curlMoch curlInclinado elevLateral elevBotellas elevBanda elevPolea crunch elevPiernas rodillasColgado rodillasSilla dominada dominadaBanda dominadaAsist omoplatos planchaLateral'],
  ['Empuja|Baja', 'pressBanca pressBancaManc pressPiso pressInclinado pressInclinadoBarra pressHombro pressBotellas pressHombroMaq pressHombroBanda pressMilitar'], ['Empuja|Vuelve', 'pressMaq pressBanda pallof pallofBanda'],
  ['Estira|Baja', 'extCuad'], ['Dobla|Estira', 'curlFem curlFemBanda curlFemSentado'], ['Cierra|Abre', 'aductora'], ['Patea atrás|Vuelve', 'gluteoMaq'], ['Abre|Cierra', 'pajarosMaq'], ['Empuja|Sube', 'triMaq'], ['Echa atrás|Vuelve', 'extEspaldaMaq'], ['Pie adelante|Abajo|Atrás|Arriba', 'eliptica'], ['Aleja|Acerca', 'curlDesliz'], ['Cierra|Abre', 'apertura cruce peckDeck'], ['Abre|Cierra', 'abductora jack pasoLateral'], ['Abre|Vuelve', 'abduccion separaBanda'], ['Abre|Baja', 'pajaros'],
  ['Jala|Vuelve', 'remoDePie remoUna remoBarra remoSentado remoMaq remoBanda remoMoch facePull jalonPiso'], ['Jala|Baja', 'remoInv'], ['Jala|Sube', 'jalon jalonBanda pullPolea'], ['Estira|Dobla', 'triceps patadaTri triPolea triBanda triPoleaAlta'],
  ['Estira|Vuelve', 'bicho birddog'], ['Avanza|Vuelve', 'rueda'], ['Gira|Gira', 'giros'], ['Baja los brazos|Sube los brazos', 'angeles'], ['Arquea|Redondea', 'gato'], ['Salta|Cae suave', 'sentSalto'], ['Empuja y jala|Vuelve', 'remoErg'],
  ['Manos al piso|Pies atrás|Pies adelante|Salta|De pie', 'burpee'], ['Manos al piso|Avanza|Regresa|De pie', 'oruga'],
]) ids.split(' ').forEach(n => { FASES[n] = pal.split('|'); });
const LENTAS = /^(Baja|Vuelve|Acércate|Aleja|Avanza|Dobla)/; // al ceder se va más despacio que al hacer fuerza
let camaraLenta = 1;
export const ponerLento = si => { camaraLenta = si ? 2.4 : 1; };

/* ---------- animación: un solo reloj para todas las figuras marcadas ---------- */
let vivas = [], reloj = 0;
export const suave = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export function ritmo(an, fases) { // cuánto dura cada tramo y la pausa que le sigue
  const n = an.ciclo ? an.p.length : 2;
  return Array.from({ length: n }, (_, i) => an.v ? [an.v, 0] : [fases && LENTAS.test(fases[i]) && fases[0] !== fases[1] ? 1900 : 1250, 550]);
}
function pinta(v) {
  const { an, tramos } = v; let i = 0, ms = v.ms % v.total;
  while (ms >= tramos[i][0] + tramos[i][1]) { ms -= tramos[i][0] + tramos[i][1]; i++; }
  const u = Math.min(1, ms / tramos[i][0]), t = an.ciclo && !v.fases ? u : suave(u);
  if (v.tramo !== i) { v.tramo = i; v.fijo = false; if (v.letrero) v.letrero.textContent = v.fases[i]; if (v.guia) v.guia.innerHTML = v.flechas[i] || ''; }
  if (t === 1 && v.fijo) return; // en la pausa no hace falta volver a dibujar
  v.fijo = t === 1;
  const a = an.p[i], b = an.p[(i + 1) % an.p.length];
  v.g.innerHTML = partes(an, entre(a, b, t, an), v.M).svg;
}
let ultimo = 0;
function tic(ms) {
  reloj = 0; vivas = vivas.filter(v => v.el.isConnected);
  const pasa = ms - ultimo;
  if (pasa > 30) { ultimo = ms; vivas.forEach(v => { v.ms += Math.min(pasa, 120) / camaraLenta; try { pinta(v); } catch (e) { console.warn('figura', e); } }); } // 30 cuadros por segundo bastan y cuidan la batería
  if (vivas.length) reloj = requestAnimationFrame(tic);
}
export function animar(raiz) { // se mueve aunque el celular pida quitar animaciones: el movimiento es la explicación
  raiz.querySelectorAll('svg.figura.viva').forEach(el => {
    if (vivas.some(v => v.el === el)) return;
    const nombre = el.dataset.anim, an = A[nombre] || A.sentadilla, fases = FASES[nombre], tramos = ritmo(an, fases), letrero = fases && el.parentElement.matches('.escena') ? document.createElement('b') : null;
    if (letrero) { letrero.className = 'fase'; letrero.setAttribute('aria-hidden', 'true'); el.after(letrero); }
    const guia = el.querySelector('[data-p=guia]'), flechas = an.p.length === 2 && an.sigue !== 'nada' && !an.v ? [flecha(an), flecha(an, true)] : [];
    vivas.push({ el, g: el.querySelector('[data-p=vivo]'), guia, flechas, an, fases, letrero, tramos, total: tramos.reduce((s, x) => s + x[0] + x[1], 0), ms: 0, M: pintados(el.dataset.sec ? el.dataset.sec.split('|') : []) });
  });
  if (!reloj && vivas.length) reloj = requestAnimationFrame(tic);
}
export const ANIMS = A, ANIM_FASES = FASES;
