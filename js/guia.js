// Lo que tu instructor quiere que sepas. Textos cortos, guardados en el celular.
// {proteina} y {agua} se calculan con tu peso si lo registraste.
export const TEMAS = [
  { t: 'Reto de 3 meses', id: 'reto', l: [
    { id: 'reto-esperar', q: '¿Qué cambio puedo lograr en 3 meses?', r: [
      'Uno que se nota, si cumples. En los estudios con hombres sanos, entrenar con pesas suma en promedio cerca de 1.5 kg de músculo. Quien recién empieza suele ganar más que quien ya tiene años.',
      'Si tu meta es bajar grasa, un ritmo sano es de 0.4 a 0.8 % de tu peso por semana. Con 85 kg son unos 4 a 8 kg en 12 semanas.',
      'La fuerza es lo que más cambia: es normal terminar levantando bastante más que el primer día. Desconfía de quien prometa 10 kg de músculo en 3 meses.'] },
    { id: 'reto-etapas', q: '¿Cómo funcionan las 3 etapas?', r: [
      'Semanas 1 a 4, Base: técnica y costumbre. Semanas 5 a 8, Volumen: más series, y las sesiones duran hasta 8 minutos más. Semanas 9 a 12, Intensidad: más peso y menos repeticiones en los principales.',
      'Los ejercicios principales son los mismos las 12 semanas. Así puedes subirles el peso y comparar el primer día con el último.',
      'Las etapas ayudan sobre todo a ganar fuerza y a no aburrirte. El músculo lo construyen las series bien hechas, cerca del límite, semana tras semana.'] },
    { id: 'reto-reserva', q: '¿Qué significa dejar repeticiones en reserva?', r: [
      'Son las que todavía podrías hacer con buena técnica cuando paras. Si haces 10 y podrías llegar a 12, dejaste 2 en reserva.',
      'Al inicio cuesta calcularlo. Un truco: cuando la repetición sale mucho más lenta aunque empujes con todo, te quedan 1 o 2.',
      'Ir al límite es solo para la última serie de ejercicios pequeños, en la etapa 3. Nunca en sentadilla, peso muerto o press con barra sin alguien que te cuide.'] },
    { id: 'reto-comida', q: '¿Cómo cumplo con la comida sin pesar todo?', r: [
      'En cada comida principal: una o dos palmas de proteína (pollo, pescado, carne, huevos, menestra), un puño de arroz, papa o camote, dos puños de verduras y un pulgar de aceite, palta o maní.',
      'Para subir de peso, agrega medio puño más de arroz o papa y un vaso de leche. Para bajar, quita ese medio puño y las bebidas con azúcar, no la proteína.',
      'Las calorías de la app son un punto de partida y pueden fallar. Manda la balanza: con dos semanas de pesos te digo si debes sumar o quitar.',
      'Si contar comida te angustia o te hace sentir mal, no uses los números: quédate con la regla del plato y habla con un profesional.'] },
    { id: 'reto-medir', q: '¿Cómo me mido bien?', r: [
      'Siempre en la mañana, antes de desayunar y después de ir al baño. Usa una cinta de costura, pegada a la piel pero sin apretar.',
      'Cintura: a la altura del ombligo, soltando el aire. Pecho: sobre los pezones. Brazo: doblado y apretando, en la parte más gruesa. Muslo: a la mitad, parado.',
      'Tómate 3 fotos con tu cámara: de frente, de lado y de espaldas, con la misma luz y ropa. La app no las guarda; quedan solo en tu galería.'] },
    { id: 'reto-estancado', q: 'Llevo dos semanas sin avanzar, ¿qué hago?', r: [
      'Revisa en este orden: ¿cumpliste tus días?, ¿llegaste a tu proteína?, ¿dormiste 7 horas? Casi siempre la respuesta está ahí.',
      'Si cumples todo y el peso no se mueve hacia tu meta, ajusta 150 calorías al día. En Mi reto aparece un botón cuando haga falta.',
      'Si un ejercicio no sube en 3 semanas, descansa 30 segundos más entre series o cámbialo por uno parecido.'] },
  ]},
  { t: 'Ganar masa muscular', id: 'masa', l: [
    { id: 'musculo', q: '¿Cómo gano músculo?', r: [
      'Cuatro cosas, en este orden: cumplir tus días, subir de a poco el peso o las repeticiones, comer suficiente y dormir. Todo lo demás suma muy poco.',
      'La app se ocupa de la primera parte: cada músculo grande trabaja cerca de dos veces por semana y nunca dos días seguidos.',
      'Los cambios visibles toman de 8 a 12 semanas. La fuerza mejora mucho antes: mírala en Progreso.'] },
    { id: 'masa-esfuerzo', q: '¿Qué tan duro debo entrenar?', r: [
      'Para ganar músculo las series deben terminar cerca del límite: cuando sientas que solo podrías hacer 1 o 2 repeticiones más con buena técnica. Si te sobran 5, esa serie casi no cuenta.',
      'No hace falta llegar siempre al fallo. Déjalo para la última serie de máquinas y ejercicios pequeños, nunca en sentadilla, peso muerto o press con barra sin alguien que te cuide.',
      'Si recién empiezas, deja 2 o 3 repeticiones de reserva las primeras semanas, mientras aprendes.'] },
    { id: 'masa-volumen', q: '¿Cuántas series por músculo?', r: [
      'Alrededor de 10 series por semana para cada músculo ya da muy buenos resultados. Con más experiencia puedes llegar a unas 20.',
      'Hacer 15 series de pecho en un solo día no es mejor: las últimas salen flojas. Por eso las reparto en la semana y pongo un tope por sesión.',
      'En Progreso ves cuántas series lleva cada músculo esta semana.'] },
    { id: 'masa-comer', q: '¿Cuánto debo comer para subir?', r: [
      'Come un poco más de lo que gastas, entre 10 y 20 % más. Para la mayoría son unas 250 a 400 calorías extra al día: por ejemplo, un vaso de leche, un plátano y un puñado de maní.',
      '{ritmo}',
      'Subir más rápido no da más músculo, solo más grasa. Si tienes bastante grasa de sobra, no necesitas comer de más: con proteína y pesas puedes ganar músculo comiendo normal.'] },
    { id: 'masa-dia', q: '¿Cómo reparto la comida en el día?', r: [
      '{comidas}',
      'Ejemplo sencillo. Desayuno: 3 huevos, pan y leche. Almuerzo: arroz, menestra y pollo o pescado. Media tarde: yogur con avena y plátano. Cena: papa o camote, carne o atún y verduras.',
      'No le tengas miedo al arroz, la papa, la avena o los fideos: los carbohidratos son la energía para entrenar fuerte.'] },
    { id: 'masa-progreso', q: '¿Cómo sé si voy bien?', r: [
      'Tres señales: tus pesos o repeticiones suben mes a mes, tu peso corporal sube despacio y la cintura casi no cambia.',
      'Pésate 2 o 3 veces por semana, en la mañana, y anótalo en Progreso. Con dos semanas de registros te digo si comes de más o de menos.',
      'Tómate una foto cada 4 semanas, con la misma luz. En el espejo de todos los días no se nota.'] },
    { id: 'masa-errores', q: 'Errores que frenan la masa muscular', r: [
      'Cambiar de rutina cada semana. Necesitas repetir los ejercicios principales para poder subirles el peso; por eso los mantengo 6 semanas.',
      'Entrenar solo pecho y bíceps. Las piernas y la espalda son los músculos más grandes: sin ellos no subes de verdad.',
      'Levantar con impulso, descansar 30 segundos por apuro, dormir 5 horas o saltarse comidas.'] },
  ]},
  { t: 'Empezar', l: [
    { id: 'empezar', q: '¿Cómo empiezo si nunca he entrenado?', r: [
      'Empieza con 2 o 3 días por semana de cuerpo completo. Es suficiente para progresar durante meses.',
      'Las primeras dos semanas el objetivo es aprender los movimientos, no cansarte. Termina cada serie sintiendo que podías hacer 3 repeticiones más.',
      'La constancia le gana a la rutina perfecta. Una sesión de 20 minutos hecha vale más que una de 90 que no hiciste.'] },
    { id: 'primera-gym', q: 'Primera vez en el gym: ¿qué hago?', r: [
      'Lleva toalla, agua y ropa cómoda. Pide a alguien del personal que te muestre cómo regular las máquinas: es parte de su trabajo.',
      'Devuelve los discos y mancuernas a su sitio, limpia el banco y no te quedes sentado en una máquina mientras descansas si hay gente esperando.',
      'Si la máquina está ocupada, toca "Cambiar" durante el entrenamiento y te doy un reemplazo que trabaja lo mismo.'] },
    { id: 'casa', q: '¿Se puede ganar músculo en casa?', r: [
      'Sí. El músculo responde al esfuerzo, no al lugar. Lo importante es que las últimas repeticiones cuesten de verdad.',
      'Cuando un ejercicio sea fácil, hazlo más lento, pausa abajo, usa una sola pierna o carga una mochila.',
      'Lo más difícil de entrenar sin equipo es la espalda. Si vas a comprar una sola cosa, que sea una barra de puerta o una banda elástica.'] },
    { id: 'mi-rutina', q: '¿Cómo armo tu rutina?', r: [
      'Cada músculo grande trabaja unas 2 veces por semana: de 9 a 15 series semanales al empezar y hasta unas 20 cuando ya tienes base. Con 1 a 3 días separados hago cuerpo completo. Si eliges días seguidos, o eres hombre y entrenas 3 días, alterno parte de arriba y piernas. Con 4, dos días de torso y dos de piernas; con 5 o más, cada día tiene su parte.',
      'Ningún músculo grande toca dos días seguidos: después de trabajarlo necesita cerca de 48 horas. Si faltas un día, la fila avanza y la regla se mantiene.',
      'En el gym uso primero las máquinas que vi en tus fotos; en la lista de ejercicios dicen "en tu gym". Los dos primeros ejercicios de cada día se mantienen 6 semanas para que puedas subirles el peso. Los demás van cambiando.',
      'Los resultados vienen de subir de a poco: cuando completas todas las repeticiones, la próxima vez te pido más peso. Desde el nivel "Ya tengo base", cada 6 semanas hay una semana suave para recuperarte. Duerme de 7 a 9 horas y come suficiente proteína.'] },
    { id: 'frecuencia', q: '¿Cuántos días debo entrenar?', r: [
      'Para salud: 2 días de fuerza por semana y al menos 150 minutos de actividad moderada, como caminar rápido. Es lo que recomienda la OMS.',
      'Para músculo: trabaja cada grupo unas 2 veces por semana, con alrededor de 10 series semanales por grupo. Al empezar basta con menos.',
      'Si un día no puedes, no pasa nada. La app guarda la sesión que te toca y sigues donde te quedaste.'] },
  ]},
  { t: 'Técnica', l: [
    { id: 'respirar', q: '¿Cómo respiro al levantar peso?', r: [
      'Toma aire antes de bajar, aprieta el abdomen como si te fueran a empujar y bota el aire al subir.',
      'En ejercicios largos, como la plancha, respira normal. No aguantes el aire.',
      'Si tienes presión alta, evita aguantar la respiración en cualquier esfuerzo.'] },
    { id: 'peso', q: '¿Cuánto peso debo usar?', r: [
      'Para empezar, la app lo calcula con tu altura, tu peso, tu género y tu experiencia. Es un punto de partida: cada cuerpo y cada máquina son distintos.',
      'Antes de la primera serie, haz unas 8 repeticiones con la mitad del peso. Si se mueve fácil y sin dolor, usa el peso sugerido.',
      'El correcto es el que te deja llegar al rango de repeticiones con buena técnica y con 1 a 3 repeticiones de reserva.',
      'Si haces muchas más de las indicadas, está liviano. Si no llegas al mínimo, está pesado.',
      'Califica cada ejercicio al terminarlo. Con eso decido si la próxima vez subimos, mantenemos o bajamos.'] },
    { id: 'progresar', q: '¿Cuándo subo de peso?', r: [
      'Cuando completas el máximo de repeticiones en todas tus series y no fue al límite. Primero suben las repeticiones, después el peso.',
      'Los aumentos son pequeños: cerca de 2.5 kg en tren superior y 5 kg en piernas con barra. En mancuernas, el siguiente par.',
      'Si pasas dos sesiones sin llegar al mínimo, bajamos 10 % y retomamos. No es retroceder: es la forma más rápida de destrabarse.'] },
    { id: 'calentar', q: '¿Es necesario calentar?', r: [
      'Sí, con 5 minutos alcanza: movimiento general y luego movimientos parecidos a los que vas a hacer.',
      'Con barra, haz 2 o 3 series livianas antes de tu peso de trabajo. Por ejemplo: barra sola, la mitad del peso y después tres cuartos.',
      'Los estiramientos largos y quietos van al final, no al comienzo.'] },
    { id: 'descanso-series', q: '¿Cuánto descanso entre series?', r: [
      'De 2 a 3 minutos en ejercicios pesados, cerca de 90 segundos en los grandes para ganar músculo y unos 75 en los pequeños. Con menos de 60 rindes peor en la siguiente serie.',
      'Descansar más no es flojera: te permite hacer mejor la siguiente serie. Si el tiempo termina y sigues agitado, añade 15 segundos.'] },
  ]},
  { t: 'Comida y descanso', l: [
    { id: 'proteina', q: '¿Cuánta proteína necesito?', r: [
      '{proteina}',
      'Repártela en 3 o 4 comidas. Como referencia: un huevo tiene unos 6 g, 100 g de pollo cocido unos 30 g, una lata de atún unos 25 g y una taza de menestra cocida unos 15 g.',
      'Económico y bueno: huevos, pollo, pescado, sangrecita, menestras con arroz, yogur natural y leche.',
      'Si tienes enfermedad de los riñones, consulta con tu médico antes de aumentar la proteína.'] },
    { id: 'grasa', q: '¿Cómo bajo grasa?', r: [
      'La grasa baja cuando comes un poco menos de lo que gastas, de forma sostenida. El ejercicio ayuda a que pierdas grasa y no músculo.',
      'Un ritmo sano es bajar entre 0.5 y 1 % de tu peso por semana. Más rápido suele costar músculo y termina en rebote.',
      'Empieza por lo simple: medio plato de verduras, proteína en cada comida, agua en vez de gaseosa y caminar más cada día.',
      'No se puede bajar grasa solo del abdomen haciendo abdominales. El cuerpo decide de dónde la saca.'] },
    { id: 'antes-despues', q: '¿Qué como antes y después?', r: [
      'Antes: una comida normal 2 o 3 horas antes, o algo ligero como un plátano 30 a 60 minutos antes.',
      'Después: tu siguiente comida con proteína y carbohidrato. No hay apuro de 30 minutos, lo que cuenta es todo el día.',
      'Entrenar en ayunas es opcional. No quema más grasa al final de la semana. Si te mareas, come algo.'] },
    { id: 'agua', q: '¿Cuánta agua tomo?', r: [
      '{agua}',
      'La mejor guía es el color de la orina: amarillo claro está bien, oscuro significa que te falta.'] },
    { id: 'dormir', q: '¿Importa tanto dormir?', r: [
      'Mucho. El músculo se repara cuando descansas. Apunta a 7 a 9 horas. En un estudio, una sola noche sin dormir bajó 18 % la formación de músculo.',
      'Si dormiste mal, entrena igual pero baja un poco el peso o haz una serie menos.'] },
    { id: 'suplementos', q: '¿Necesito suplementos?', r: [
      'No para progresar. La comida va primero.',
      'Los que tienen buena evidencia son creatina monohidrato (3 a 5 g al día), cafeína antes de entrenar y proteína en polvo si no llegas con la comida.',
      'Consulta con tu médico si tomas medicamentos, estás embarazada o tienes alguna enfermedad.'] },
  ]},
  { t: 'Dolor y seguridad', l: [
    { id: 'agujetas', q: 'Me duele todo al día siguiente', r: [
      'Es normal al empezar o cambiar ejercicios. Aparece entre 24 y 72 horas después y se siente como músculo cansado y sensible.',
      'Muévete suave, camina, duerme. Puedes entrenar si al calentar mejora.',
      'No necesitas que te duela para progresar: el dolor no mide un buen entrenamiento.'] },
    { id: 'dolor', q: '¿Cuándo debo parar?', r: [
      'Para el ejercicio si sientes dolor punzante, dolor en una articulación, hormigueo o pérdida de fuerza repentina. Marca "Me dolió" y dejaré de proponerlo.',
      'Detén todo y busca atención médica de inmediato si sientes dolor u opresión en el pecho, falta de aire fuera de lo normal, desmayo o un dolor de cabeza repentino y muy fuerte.',
      'Ve al médico si hay hinchazón, si no puedes apoyar o si el dolor sigue después de una o dos semanas.',
      'Orina color té oscuro con dolor muscular muy fuerte también es una urgencia.'] },
    { id: 'espalda', q: 'Me molesta la espalda baja', r: [
      'Marca "Espalda baja" en tu perfil y quitaré los ejercicios que más la cargan.',
      'Suele ayudar mantenerse en movimiento: caminar, bicho muerto, perro de caza y puente de glúteos.',
      'Si el dolor baja por la pierna, hay adormecimiento o pierdes el control para orinar, ve al médico cuanto antes.'] },
    { id: 'enfermo', q: '¿Entreno si estoy enfermo?', r: [
      'Con un resfrío leve, sin fiebre, puedes hacer algo suave si te sientes bien.',
      'Con fiebre, dolor de cuerpo, tos de pecho o malestar de estómago, descansa. Vuelve con una sesión corta cuando te recuperes.'] },
  ]},
  { t: 'Mantenerse', l: [
    { id: 'motivacion', q: 'No tengo ganas hoy', r: [
      'Haz un trato: solo el calentamiento y el primer ejercicio. Si después quieres parar, paras. Casi nunca pasa.',
      'También puedes elegir 20 minutos en la pantalla Hoy, o el Express de 15.',
      'Entrena a la misma hora y deja la ropa lista. Decidir menos ayuda más que tener más ganas.'] },
    { id: 'estancado', q: 'Ya no avanzo', r: [
      'Revisa en este orden: ¿duermes 7 horas?, ¿comes suficiente proteína?, ¿cumples tus días?, ¿descansas bien entre series?',
      'Si todo está bien, cambia a una variante parecida del ejercicio por 4 a 6 semanas.',
      'Cada seis semanas, si ya no eres principiante, te programo una semana suave para que el cuerpo se recupere.'] },
    { id: 'viaje', q: 'Voy de viaje o dejé de entrenar', r: [
      'Con una o dos sesiones por semana mantienes casi todo lo ganado. Elige Casa y 20 minutos.',
      'Si paraste más de dos semanas, vuelve con cerca del 80 % del peso. Lo recuperas rápido: el músculo tiene memoria.'] },
    { id: 'genero', q: '¿Hombres y mujeres entrenan distinto?', r: [
      'La técnica, los ejercicios y la forma de progresar son los mismos. No hay ejercicios prohibidos ni exclusivos para nadie.',
      'En promedio las mujeres empiezan con menos peso, sobre todo en el tren superior. Por eso la app ajusta el peso inicial; después manda lo que tú registras.',
      'La zona a priorizar es cuestión de gusto. Cámbiala en Perfil cuando quieras.'] },
    { id: 'regla', q: '¿Puedo entrenar con la regla?', r: [
      'Sí. Si te sientes bien, entrena normal. Si hay dolor o cansancio, baja el peso, haz menos series o elige Movilidad y estirar.',
      'Si el dolor es muy fuerte, el sangrado es abundante o tu regla desaparece por meses, consulta con un médico.'] },
    { id: 'embarazo', q: 'Embarazo y posparto', r: [
      'Esta app no tiene un plan para embarazo ni posparto. Habla primero con tu médico o matrona: moverse suele ser bueno, pero el plan debe adaptarse a ti.',
      'Detente y busca atención si hay sangrado, pérdida de líquido, dolor en el pecho, mareo, contracciones o falta de aire antes de esforzarte.'] },
    { id: 'mitos', q: 'Mitos que puedes olvidar', r: [
      'Las pesas no vuelven voluminosas a las mujeres de un día para otro. Ganar mucho músculo toma años de trabajo a propósito.',
      'Sudar más no es quemar más grasa: es perder agua.',
      'El músculo no se convierte en grasa al dejar de entrenar. Son tejidos distintos.',
      'Las sentadillas bien hechas no dañan las rodillas sanas: las fortalecen.'] },
  ]},
];
export const ARTICULOS = TEMAS.flatMap(t => t.l.map(a => ({ ...a, tema: t.t })));

// Uno por día en la pantalla Hoy, para quien busca ganar músculo
export const CONSEJOS_MASA = [
  'Termina cada serie cerca del límite, cuando solo te queden de 1 a 3 repeticiones buenas. Ahí es donde crece el músculo.',
  'Una repetición más que la semana pasada ya es progreso. Anótala.',
  'Baja el peso en 2 o 3 segundos. No lo dejes caer.',
  'Mete proteína en el desayuno: huevos, leche o yogur. Es la comida donde más se olvida.',
  'Hoy acuéstate media hora antes. Dormir bien es parte del entrenamiento.',
  'Haz el recorrido completo. Medias repeticiones con mucho peso dan menos músculo.',
  'No te saltes las piernas. Son los músculos más grandes del cuerpo.',
  'Si no subes de peso en dos semanas, agrega un vaso de leche y un plátano al día.',
  'Descansa el tiempo que marca el reloj. Apurarte hace peor la siguiente serie.',
  'Los días de descanso también construyen músculo. Camina, come bien y duerme.',
  'Come carbohidratos antes de entrenar: arroz, avena, pan o plátano. Vas a rendir más.',
  'La técnica primero, el peso después. Si tienes que balancearte, baja un poco la carga.',
  'Pésate en la mañana, 2 o 3 veces por semana, y mira la tendencia.',
  'En los jalones, piensa en llevar los codos atrás, no en jalar con las manos.',
];
export const CONSEJOS_SERIE = [ // entre series
  '¿Te sobraron más de 3 repeticiones? Sube un poco el peso en la próxima.',
  'Que las últimas 2 repeticiones cuesten, pero salgan bien.',
  'Piensa en el músculo que trabajas, no en mover el peso.',
];
export const CONSEJOS = [
  'Suelta los hombros y respira por la nariz.',
  'Toma un sorbo de agua.',
  'Piensa en la próxima serie: primera repetición perfecta.',
  'Camina un poco, no te sientes de golpe.',
  'La última repetición debe verse igual que la primera.',
  'Baja el peso con control. Ahí también se gana fuerza.',
  'Guarda el celular, quédate en el entrenamiento.',
];
