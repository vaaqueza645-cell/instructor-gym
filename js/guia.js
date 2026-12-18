// Lo que tu instructor quiere que sepas. Textos cortos, guardados en el celular.
// {proteina} y {agua} se calculan con tu peso si lo registraste.
export const TEMAS = [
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
      'Cada músculo grande trabaja unas 2 veces por semana: de 9 a 15 series semanales al empezar y hasta unas 20 cuando ya tienes base. Con 1 a 3 días hago cuerpo completo; con 4, dos días de torso y dos de piernas; con 5 o más, cada día tiene su parte.',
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
      'De 2 a 3 minutos en ejercicios pesados, cerca de 90 segundos para músculo y de 45 a 60 en ejercicios pequeños.',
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
    { id: 'musculo', q: '¿Cómo gano músculo?', r: [
      'Tres cosas: entrenar cada vez un poco más fuerte, comer suficiente proteína y dormir.',
      'Si estás delgado, necesitas comer un poco más de lo que gastas. Busca subir entre 0.25 y 0.5 % de tu peso por semana.',
      'Los cambios visibles toman de 8 a 12 semanas. La fuerza mejora mucho antes: mírala en Progreso.'] },
    { id: 'antes-despues', q: '¿Qué como antes y después?', r: [
      'Antes: una comida normal 2 o 3 horas antes, o algo ligero como un plátano 30 a 60 minutos antes.',
      'Después: tu siguiente comida con proteína y carbohidrato. No hay apuro de 30 minutos, lo que cuenta es todo el día.',
      'Entrenar en ayunas es opcional. No quema más grasa al final de la semana. Si te mareas, come algo.'] },
    { id: 'agua', q: '¿Cuánta agua tomo?', r: [
      '{agua}',
      'La mejor guía es el color de la orina: amarillo claro está bien, oscuro significa que te falta.'] },
    { id: 'dormir', q: '¿Importa tanto dormir?', r: [
      'Mucho. El músculo se repara cuando descansas. Apunta a 7 a 9 horas.',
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

export const CONSEJOS = [
  'Suelta los hombros y respira por la nariz.',
  'Toma un sorbo de agua.',
  'Piensa en la próxima serie: primera repetición perfecta.',
  'Camina un poco, no te sientes de golpe.',
  'La última repetición debe verse igual que la primera.',
  'Baja el peso con control. Ahí también se gana fuerza.',
  'Guarda el celular, quédate en el entrenamiento.',
];
