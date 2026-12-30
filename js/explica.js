// Explicación completa de cada ejercicio. Todo el texto vive en el celular.
// ini = cómo colocarte, mov = el movimiento paso a paso, fix = cómo corregir cada error (mismo orden que "err" en ejercicios.js),
// siente = dónde se debe notar, facil / dificil = a qué ejercicio pasar.
const D = {};
const X = (id, ini, mov, fix, siente, x = {}) => { D[id] = { ini, mov, fix, siente, ...x }; };

/* ---------- por patrón: para qué sirve, respiración y ritmo ---------- */
const BAJA_SUBE = 'Toma aire al bajar y bótalo al subir.', EMPUJA = 'Toma aire al bajar el peso y bótalo al empujar.', JALA = 'Bota el aire al jalar y tómalo al volver.';
export const PATRON = {
  sentadilla: { para: 'Da fuerza para sentarte, levantarte, subir escaleras y cargar cosas.', resp: 'Toma aire antes de bajar, mantén el abdomen firme y bótalo al subir.', ritmo: '3 segundos al bajar, 1 al subir.' },
  bisagra: { para: 'Enseña a levantar cosas del piso con la cadera y no con la espalda.', resp: 'Toma aire arriba, baja con el abdomen firme y bótalo al subir.', ritmo: '3 segundos al bajar, 1 al subir.' },
  zancada: { para: 'Trabaja una pierna a la vez: mejora el equilibrio y empareja un lado con el otro.', resp: BAJA_SUBE, ritmo: '2 a 3 segundos al bajar, 1 al subir.' },
  gluteo: { para: 'Fortalece los glúteos, que dan estabilidad a la cadera, las rodillas y la espalda.', resp: 'Bota el aire al hacer fuerza y tómalo al volver.', ritmo: '1 segundo al subir, 1 de pausa apretando y 2 al volver.' },
  femoral: { para: 'Fortalece la parte de atrás del muslo, que protege la rodilla.', resp: 'Bota el aire al doblar la rodilla y tómalo al estirarla.', ritmo: '1 segundo al doblar, 3 al volver.' },
  aductor: { para: 'Fortalece el muslo interno, que mantiene firmes la rodilla y la cadera.', resp: 'Bota el aire al cerrar las piernas y tómalo al abrir.', ritmo: '1 segundo al cerrar, 1 de pausa y 3 al abrir.' },
  cuadriceps: { para: 'Fortalece la parte de adelante del muslo.', resp: 'Bota el aire al estirar la rodilla y tómalo al volver.', ritmo: '1 segundo al estirar, 1 de pausa y 3 al bajar.' },
  pantorrilla: { para: 'Da fuerza y resistencia al tobillo para caminar, correr y saltar.', resp: 'Respira parejo: bota el aire al subir.', ritmo: '1 segundo al subir, 1 de pausa arriba y 2 al bajar.' },
  empujeH: { para: 'Desarrolla el pecho y la fuerza para empujar.', resp: EMPUJA, ritmo: '2 a 3 segundos al bajar, 1 al empujar.' },
  empujeV: { para: 'Da fuerza para subir cosas por encima de la cabeza.', resp: EMPUJA, ritmo: '1 segundo al subir, 2 a 3 al bajar.' },
  jalonH: { para: 'Fortalece la espalda media y mejora la postura.', resp: JALA, ritmo: '1 segundo al jalar, 1 de pausa y 2 a 3 al volver.' },
  jalonV: { para: 'Da amplitud a la espalda y fuerza para trepar o colgarte.', resp: JALA, ritmo: '1 segundo al jalar, 2 a 3 al volver.' },
  apertura: { para: 'Trabaja el pecho casi solo, sin que los tríceps ayuden.', resp: 'Toma aire al abrir y bótalo al cerrar.', ritmo: '3 segundos al abrir, 1 al cerrar y 1 de pausa.' },
  lateral: { para: 'Da forma al costado del hombro.', resp: 'Bota el aire al subir y tómalo al bajar.', ritmo: '1 segundo al subir, 3 al bajar.' },
  posterior: { para: 'Fortalece la parte de atrás del hombro, que casi nunca usamos. Ayuda a no encorvarte.', resp: 'Bota el aire al abrir o jalar y tómalo al volver.', ritmo: '1 segundo al abrir, 1 de pausa y 2 al volver.' },
  biceps: { para: 'Da fuerza para doblar el codo: cargar bolsas, jalar, levantar.', resp: 'Bota el aire al subir y tómalo al bajar.', ritmo: '1 segundo al subir, 3 al bajar.' },
  triceps: { para: 'Da fuerza para estirar el codo. Es la mayor parte del volumen del brazo.', resp: 'Toma aire al doblar el codo y bótalo al estirarlo.', ritmo: '2 a 3 segundos al doblar, 1 al estirar.' },
  core: { para: 'Enseña al centro del cuerpo a proteger la espalda.', resp: 'Bota el aire en la parte difícil. Nunca aguantes la respiración.', ritmo: 'Lento y controlado en todo el recorrido.' },
  cardio: { para: 'Mejora el corazón, los pulmones y la resistencia.', resp: 'Respira con ritmo, por nariz y boca. No aguantes el aire.', ritmo: 'Un paso que puedas sostener hasta el final.' },
  calentar: { para: 'Sube la temperatura del cuerpo y prepara las articulaciones.', resp: 'Respira normal y profundo.', ritmo: 'Suave al inicio; aumenta poco a poco.' },
  estirar: { para: 'Relaja la zona trabajada y ayuda a ganar movilidad.', resp: 'Toma aire por la nariz y bótalo largo por la boca.', ritmo: 'Quieto y sin rebotes.' },
};

/* ---------- sentadillas ---------- */
X('sent-silla', 'Pon una silla firme contra la pared. Párate de espaldas a ella, a un palmo del asiento. Pies al ancho de los hombros, puntas un poco hacia afuera y brazos al frente para equilibrarte.',
  ['Lleva la cadera hacia atrás, como si buscaras la silla.', 'Dobla las rodillas y baja hasta rozar el asiento, sin descansar en él.', 'Empuja el piso con todo el pie y ponte de pie hasta estirar la cadera.'],
  ['Cuenta 3 segundos al bajar y toca el asiento como si fuera de vidrio.', 'Empuja las rodillas hacia afuera, en la misma dirección que los pies.'], 'Delante de los muslos y en los glúteos.', { dificil: 'sentadilla' });
X('sentadilla', 'De pie, pies al ancho de los hombros y puntas abiertas como las agujas de un reloj a las 11 y la 1. Pecho alto y mirada al frente. Reparte el peso entre el talón y la base de los dedos.',
  ['Toma aire y aprieta el abdomen como si te fueran a empujar.', 'Baja cadera y rodillas a la vez; los brazos van al frente para equilibrar.', 'Llega hasta donde la espalda siga firme y los talones pegados.', 'Empuja el piso y sube botando el aire. Termina de pie, sin echar la cadera adelante.'],
  ['Abre un poco más los pies o baja menos. También puedes poner un libro delgado bajo los talones.', 'Detente antes de que la espalda se curve. Ganarás recorrido con las semanas.', 'Imagina que separas el piso con los pies; las rodillas siguen a las puntas.'], 'Delante de los muslos y en los glúteos. No en la espalda baja.', { facil: 'sent-silla', dificil: 'sent-goblet' });
X('sent-goblet', 'Sujeta una mancuerna parada con las dos palmas bajo el disco de arriba, pegada al pecho. Codos apuntando al piso. Pies al ancho de los hombros, puntas un poco abiertas.',
  ['Toma aire y aprieta el abdomen.', 'Baja entre tus caderas con el pecho alto, sin separar la mancuerna del cuerpo.', 'Abajo, los codos quedan por dentro de las rodillas.', 'Empuja el piso con todo el pie y sube.'],
  ['Pégala al esternón durante toda la serie: si se aleja, pesa más y te jala.', 'Mira un punto al frente y piensa en mostrar el logo de tu camiseta.'], 'Muslos y glúteos; el abdomen trabaja para mantenerte recto.', { facil: 'sentadilla', dificil: 'sent-barra' });
X('sent-kettle', 'Agarra la pesa rusa por los lados del asa, pegada al pecho y con los codos hacia abajo. Pies al ancho de los hombros, puntas un poco abiertas.',
  ['Toma aire y aprieta el abdomen.', 'Baja recto con los talones en el piso y el pecho alto.', 'Haz una pausa de un segundo abajo.', 'Empuja el piso y sube; cadera y pecho suben juntos.'],
  ['Baja solo hasta donde puedas mantener el pecho alto.', 'Piensa en subir el pecho primero. Si no puedes, usa menos peso.'], 'Muslos, glúteos y abdomen.', { facil: 'sentadilla', dificil: 'sent-barra' });
X('sent-mochila', 'Mete libros o botellas en una mochila, ciérrala bien y abrázala contra el pecho con los dos brazos. Pies al ancho de los hombros, puntas un poco abiertas.',
  ['Toma aire y aprieta el abdomen.', 'Baja en 3 segundos con la mochila pegada al cuerpo.', 'Frena un instante abajo, sin rebotar.', 'Sube empujando con todo el pie.'],
  ['Revisa los cierres y acomoda el peso antes de cada serie.', 'Cuenta en voz alta "uno, dos, tres" al bajar.'], 'Muslos y glúteos.', { facil: 'sentadilla', dificil: 'zancada-atras' });
X('sent-barra', 'Ajusta la barra a la altura de la clavícula y los seguros justo debajo de tu punto más bajo. Métete debajo, apoya la barra sobre los músculos de los trapecios y agárrala firme. Da dos pasos cortos atrás, pies al ancho de los hombros.',
  ['Toma aire profundo y aprieta el abdomen contra él.', 'Baja cadera y rodillas a la vez, con la barra siempre encima de la mitad del pie.', 'Llega hasta que el muslo quede paralelo al piso, si tu espalda sigue firme.', 'Empuja el piso; el pecho y la cadera suben juntos. Bota el aire al pasar la mitad.'],
  ['Colócalos siempre, aunque el peso sea ligero: te salvan si no puedes subir.', 'Reduce el peso y la profundidad hasta que la espalda no se mueva.', 'Abre un poco los pies o trabaja el tobillo. Evita zapatillas muy blandas.'], 'Muslos y glúteos. La espalda trabaja para sostener, pero no debe doler.', { facil: 'sent-goblet', dificil: 'sent-frontal' });
X('sent-frontal', 'Apoya la barra sobre la parte delantera de los hombros, muy cerca del cuello. Codos altos apuntando al frente y dos o tres dedos debajo de la barra. Pies al ancho de los hombros.',
  ['Toma aire, aprieta el abdomen y sube los codos.', 'Baja recto, como por un tubo, con el torso casi vertical.', 'Llega abajo sin perder la altura de los codos.', 'Sube pensando en llevar los codos hacia el techo.'],
  ['Si caen, la barra se va adelante: baja el peso y haz series más cortas.', 'La barra descansa en los hombros, los dedos solo evitan que ruede.'], 'Sobre todo delante de los muslos, y en el abdomen.', { facil: 'sent-goblet' });
X('prensa', 'Siéntate con la espalda y la cadera pegadas al respaldo. Pies en el centro de la plataforma, al ancho de los hombros. Agarra las manijas y quita los seguros con las piernas estiradas, pero sin trabar las rodillas.',
  ['Toma aire y baja la plataforma doblando las rodillas hacia el pecho.', 'Las rodillas apuntan hacia donde apuntan los pies.', 'Detente antes de que la cadera se despegue del asiento.', 'Empuja con todo el pie hasta casi estirar las piernas.'],
  ['Baja un poco menos: cuando la cadera se enrolla, la espalda baja recibe la carga.', 'Termina con las rodillas apenas dobladas.', 'Deja las manos en las manijas; si necesitas ayuda, hay demasiado peso.'], 'Muslos y glúteos.', { facil: 'sentadilla', dificil: 'sent-barra' });
X('prensa-sentado', 'Ajusta el asiento para que las rodillas queden dobladas en ángulo recto. Espalda pegada al respaldo, pies al ancho de la cadera en el centro de la plataforma. Agarra las manijas.',
  ['Empuja con todo el pie.', 'Estira las piernas hasta casi bloquear las rodillas.', 'Vuelve en 3 segundos hasta el ángulo recto.'],
  ['Termina con las rodillas apenas dobladas.', 'Pega la espalda y empuja con los talones.'], 'Muslos y glúteos.', { dificil: 'prensa' });
X('hack', 'Apoya toda la espalda en el respaldo y los hombros bajo las almohadillas. Pies al ancho de los hombros, un poco adelante en la plataforma. Estira las piernas y suelta los seguros.',
  ['Toma aire y baja en 3 segundos.', 'Mantén la espalda y la cadera pegadas al respaldo.', 'Llega hasta que el muslo quede paralelo a la plataforma.', 'Empuja con todo el pie sin trabar las rodillas arriba.'],
  ['Empuja las rodillas hacia afuera durante toda la subida.', 'Quita peso hasta que puedas frenar en cualquier punto.'], 'Delante de los muslos.', { facil: 'prensa' });
X('sent-pared', 'Apoya la espalda en una pared lisa y camina con los pies hacia adelante, unos dos pasos. Pies al ancho de la cadera.',
  ['Deslízate hacia abajo hasta donde estés cómodo. La meta es que los muslos queden paralelos al piso.', 'Acomoda los pies para que las rodillas queden encima de los tobillos.', 'Quédate quieto y reparte el peso en todo el pie.', 'Para terminar, apoya las manos en la pared y sube despacio.'],
  ['Déjalas cruzadas en el pecho o a los lados: apoyarlas le quita trabajo al muslo.', 'Cuenta en voz alta; si puedes hablar, estás respirando.'], 'Un ardor parejo delante de los muslos.', { resp: 'Respira corto y continuo. No aguantes el aire.', ritmo: 'Sin moverte hasta que termine el tiempo.', dificil: 'sentadilla' });

/* ---------- glúteos ---------- */
X('puente', 'Boca arriba, rodillas dobladas y pies al ancho de la cadera, a un palmo de los glúteos. Brazos a los lados con las palmas hacia abajo.',
  ['Aprieta el abdomen para que la espalda baja toque el piso.', 'Empuja con los talones y sube la cadera.', 'Arriba, hombros, cadera y rodillas forman una línea. Aprieta los glúteos 2 segundos.', 'Baja despacio, sin dejarte caer.'],
  ['Sube solo hasta la línea recta y mantén las costillas abajo.', 'Levanta un poco los dedos dentro de la zapatilla para cargar el talón.'], 'En los glúteos. Si se acalambra atrás del muslo, acerca los pies a la cadera.', { dificil: 'puente-una' });
X('puente-una', 'Boca arriba, un pie apoyado cerca del glúteo y la otra pierna estirada en el aire. Brazos a los lados.',
  ['Aprieta el abdomen y empuja con el talón apoyado.', 'Sube con los dos lados de la cadera a la misma altura.', 'Aprieta el glúteo un segundo arriba.', 'Baja lento. Termina todas las repeticiones antes de cambiar.'],
  ['Pon las manos en los huesos de la cadera para notar si un lado cae.', 'Pausa un segundo abajo y arranca desde cero.'], 'En el glúteo de la pierna apoyada.', { facil: 'puente', dificil: 'hip-thrust-m' });
X('hip-thrust', 'Siéntate delante del banco con el borde justo debajo de los omóplatos. Haz rodar la barra acolchada hasta el pliegue de la cadera. Pies al ancho de los hombros, de modo que arriba las canillas queden verticales.',
  ['Baja el mentón, aprieta el abdomen y sujeta la barra.', 'Empuja con los talones y sube la cadera.', 'Para cuando el torso quede paralelo al piso y aprieta los glúteos un segundo.', 'Baja controlando, sin soltar la tensión.'],
  ['Termina con los glúteos, no con la espalda. Las costillas se quedan abajo.', 'Mira al frente durante toda la subida, como si leyeras tus rodillas.'], 'Muy fuerte en los glúteos.', { facil: 'hip-thrust-m' });
X('hip-thrust-m', 'Apoya la parte alta de la espalda en un banco o sofá pegado a la pared. Pon una toalla y la mancuerna sobre el pliegue de la cadera, sujeta con las manos. Pies al ancho de la cadera.',
  ['Baja el mentón y aprieta el abdomen.', 'Empuja con los talones hasta que el torso quede paralelo al piso.', 'Aprieta los glúteos un segundo.', 'Baja en 2 segundos.'],
  ['Pégalo a la pared y pruébalo antes sin peso.', 'Mantén las costillas abajo y sube un poco menos.'], 'En los glúteos.', { facil: 'puente', dificil: 'hip-thrust' });
X('hip-thrust-maq', 'Siéntate en la máquina con la parte alta de la espalda en el respaldo. Pasa la almohadilla sobre el pliegue de la cadera y pon los pies en la plataforma, al ancho de la cadera.',
  ['Baja el mentón y agarra las manijas.', 'Empuja con los talones y sube la cadera.', 'Para cuando el torso quede en línea con los muslos y aprieta un segundo.', 'Baja controlando, sin soltar la tensión.'],
  ['Termina con los glúteos; las costillas se quedan abajo.', 'Pasa el peso a los talones; puedes despegar un poco las puntas.'], 'Muy fuerte en los glúteos.', { facil: 'hip-thrust-m', dificil: 'hip-thrust' });
X('gluteo-maq', 'Párate de frente a la máquina con el pecho en el cojín y agarra las manijas. Pon la planta del pie de trabajo contra el rodillo, con la rodilla doblada.',
  ['Aprieta el abdomen.', 'Empuja el rodillo hacia atrás y arriba hasta estirar la pierna.', 'Aprieta el glúteo un segundo.', 'Vuelve en 3 segundos.'],
  ['Para cuando la pierna quede en línea con el cuerpo; más arriba solo arquea la espalda.', 'Muévete lento, como si empujaras una pared.'], 'Glúteo de la pierna que empuja.', { facil: 'patada-gluteo', dificil: 'hip-thrust-maq' });
X('patada-gluteo', 'En cuatro apoyos: manos debajo de los hombros y rodillas debajo de la cadera. Espalda plana y mirada al piso.',
  ['Aprieta el abdomen para fijar la espalda.', 'Sin cambiar el ángulo de la rodilla, empuja el talón hacia el techo.', 'Detente cuando el muslo quede en línea con la espalda y aprieta.', 'Baja lento sin apoyar la rodilla del todo.'],
  ['Sube menos la pierna: el movimiento termina donde empieza a arquearse la espalda.', 'Mantén los dos huesos de la cadera mirando al piso.'], 'En el glúteo de la pierna que se mueve.', { dificil: 'puente-una' });
X('abduccion-banda', 'De pie, banda alrededor de los tobillos y una mano en la pared. Peso en la pierna de apoyo, con la rodilla apenas doblada.',
  ['Aprieta el abdomen y mantén el torso recto.', 'Lleva la pierna libre hacia el costado, con la punta del pie mirando al frente.', 'Para un segundo en el punto más alto sin inclinarte.', 'Vuelve lento, resistiendo la banda.'],
  ['Abre menos la pierna. Si te inclinas, ya no trabaja el glúteo.', 'Cuenta 2 segundos al regresar.'], 'Al costado de la cadera, en las dos piernas.', {});
X('abductora', 'Siéntate con la espalda pegada al respaldo y las almohadillas por fuera de las rodillas. Agarra las manijas.',
  ['Empuja con las rodillas hacia afuera, no con los pies.', 'Abre hasta donde estés cómodo.', 'Haz una pausa de un segundo.', 'Cierra en 3 segundos sin que choquen las placas.'],
  ['Usa un peso con el que puedas frenar en cualquier punto.', 'Detente un dedo antes de cerrar del todo.'], 'Al costado de los glúteos.', { ritmo: '1 segundo al abrir, 1 de pausa y 3 al cerrar.' });

/* ---------- bisagras ---------- */
X('aductora', 'Siéntate con la espalda pegada al respaldo y las almohadillas por dentro de las rodillas. Abre solo hasta donde estés cómodo y agarra las manijas.',
  ['Junta las rodillas apretando el muslo interno.', 'Cierra hasta que las almohadillas casi se toquen.', 'Haz una pausa de un segundo.', 'Abre en 3 segundos sin que choquen las placas.'],
  ['Elige una apertura que no tire de la ingle.', 'Detente antes de que las placas choquen.'], 'Muslo interno, cerca de la ingle.', { ritmo: '1 segundo al cerrar, 1 de pausa y 3 al abrir.' });
X('rdl-mancuernas', 'De pie, pies al ancho de la cadera y una mancuerna en cada mano delante de los muslos. Hombros atrás y rodillas apenas dobladas.',
  ['Toma aire y lleva la cadera hacia atrás, como para cerrar una puerta.', 'Deja que las mancuernas bajen rozando las piernas.', 'Para al sentir estiramiento atrás del muslo, casi siempre a media canilla.', 'Empuja la cadera hacia adelante y termina de pie apretando los glúteos.'],
  ['Saca pecho y baja menos. El recorrido lo marca tu espalda, no el piso.', 'Dobla las rodillas solo al inicio y déjalas quietas; lo que se mueve es la cadera.'], 'Estiramiento atrás del muslo al bajar y glúteos al subir.', { facil: 'buenos-dias', dificil: 'rdl-barra' });
X('rdl-barra', 'De pie, barra pegada a los muslos con las manos por fuera de las piernas. Pies al ancho de la cadera y rodillas apenas dobladas.',
  ['Toma aire y junta los omóplatos como para guardarlos en los bolsillos.', 'Lleva la cadera atrás y deja que la barra baje pegada a las piernas.', 'Detente cuando ya no puedas bajar sin doblar la espalda.', 'Empuja la cadera adelante y aprieta los glúteos arriba.'],
  ['La barra debe rozar la ropa todo el tiempo. Piensa en jalarla hacia ti.', 'Reduce el recorrido o el peso hasta mantener la espalda recta.'], 'Atrás del muslo y en los glúteos.', { facil: 'rdl-mancuernas', dificil: 'peso-muerto' });
X('peso-muerto', 'Barra encima de la mitad del pie, a unos dos dedos de las canillas. Pies al ancho de la cadera. Baja y agarra la barra justo por fuera de las piernas, con los brazos estirados.',
  ['Saca pecho hasta que la espalda quede recta y tensa los brazos, como si doblaras la barra.', 'Toma aire y aprieta el abdomen.', 'Empuja el piso con los pies. La barra sube pegada a las piernas.', 'Termina de pie apretando los glúteos. Baja llevando primero la cadera atrás.'],
  ['Si no puedes mantenerla recta, sube la barra sobre discos o quita peso.', 'Tensa primero hasta oír que la barra hace "clic" con los discos y recién ahí empuja.', 'Empieza con la barra cerca y mantenla rozando las piernas.'], 'Glúteos, atrás del muslo y toda la espalda sosteniendo.', { facil: 'pm-kettle', ritmo: 'Sube firme, baja en 2 segundos y acomódate antes de cada repetición.' });
X('pm-kettle', 'Pesa rusa en el piso entre los tobillos. Pies un poco más abiertos que la cadera. Espalda recta y mirada al piso, un metro adelante.',
  ['Lleva la cadera atrás y dobla un poco las rodillas hasta agarrar el asa.', 'Estira los brazos y saca pecho.', 'Empuja el piso y ponte de pie.', 'Aprieta los glúteos y baja por el mismo camino.'],
  ['Lleva la cadera más atrás y pon la pesa sobre un libro grueso si no llegas.', 'Déjalos estirados: solo sostienen el asa.'], 'Glúteos y atrás del muslo.', { facil: 'buenos-dias', dificil: 'rdl-mancuernas' });
X('swing', 'Pesa rusa en el piso, un paso delante de ti. Pies un poco más abiertos que los hombros. Cadera atrás, espalda recta y las dos manos en el asa.',
  ['Jala la pesa hacia atrás, entre las piernas y por encima de las rodillas.', 'Estira la cadera de golpe, como si saltaras sin despegar los pies.', 'Deja que la pesa flote hasta la altura del pecho con los brazos sueltos.', 'Espera a que baje y recíbela llevando la cadera atrás.'],
  ['Relaja los brazos: si el golpe de cadera es bueno, la pesa sube sola.', 'Dobla poco las rodillas y lleva la cadera atrás, no abajo.'], 'Glúteos y atrás del muslo. También te falta el aire.', { facil: 'pm-kettle', resp: 'Bota el aire con fuerza en cada golpe de cadera.', ritmo: 'Rápido al subir; deja que la pesa baje sola.' });
X('buenos-dias', 'De pie, pies al ancho de la cadera, manos detrás de la cabeza y codos abiertos. Rodillas apenas dobladas.',
  ['Aprieta el abdomen y lleva la cadera hacia atrás.', 'Inclina el torso con la espalda recta hasta sentir estiramiento atrás del muslo.', 'Empuja la cadera adelante y vuelve apretando los glúteos.'],
  ['Pega un palo de escoba a la espalda: debe tocar cabeza, espalda y cadera todo el tiempo.', 'Mira el piso un metro adelante, con el cuello en línea con la espalda.'], 'Atrás del muslo.', { dificil: 'rdl-una' });
X('rdl-una', 'De pie sobre una pierna, rodilla apenas doblada. Ten una pared o silla cerca para apoyarte con un dedo.',
  ['Fija la mirada en un punto del piso.', 'Inclina el torso mientras la otra pierna sube hacia atrás, como una balanza.', 'Para cuando el torso y la pierna queden casi paralelos al piso.', 'Vuelve apretando el glúteo de la pierna de apoyo.'],
  ['Haz que los dos huesos de la cadera miren al piso y que la punta del pie libre apunte abajo.', 'Baja menos y alarga la espalda, como si te jalaran de la cabeza.'], 'Glúteo y atrás del muslo de la pierna de apoyo.', { facil: 'buenos-dias', dificil: 'rdl-mancuernas' });
X('hiperext', 'Ajusta la almohadilla justo debajo del hueso de la cadera para poder doblarte sin tope. Asegura los talones y cruza los brazos en el pecho.',
  ['Aprieta el abdomen y baja con la espalda recta.', 'Llega hasta sentir estiramiento atrás del muslo.', 'Sube apretando los glúteos.', 'Para cuando el cuerpo forme una línea recta.'],
  ['Detente en línea recta: pasarte aplasta la espalda baja.', 'Pausa un segundo abajo y sube sin balanceo.'], 'Glúteos, atrás del muslo y espalda baja.', { facil: 'superman', dificil: 'rdl-barra' });

/* ---------- una pierna ---------- */
X('ext-espalda-maq', 'Siéntate con la cadera al fondo, los pies en el apoyo y el rodillo en la parte alta de la espalda. Cruza los brazos sobre el pecho.',
  ['Empieza un poco inclinado hacia adelante, con la espalda recta.', 'Empuja el rodillo hacia atrás con la espalda y los glúteos.', 'Detente cuando quedes derecho.'],
  ['Para en la línea del cuerpo; más atrás solo carga la columna.', 'Elige un peso que puedas mover lento.'], 'Espalda baja y glúteos.', { facil: 'hiperext' });
X('zancada-fija', 'Da un paso largo hacia adelante y quédate ahí. Pies separados al ancho de la cadera, como sobre dos rieles. El talón de atrás va levantado.',
  ['Aprieta el abdomen y mantén el torso recto.', 'Baja en línea recta, como un ascensor, hasta que la rodilla de atrás casi toque el piso.', 'Empuja con el pie de adelante y sube sin mover los pies.'],
  ['Separa los pies hacia los costados; puedes apoyar un dedo en la pared.', 'Alarga un poco el paso y mira al frente.'], 'Muslo y glúteo de la pierna de adelante.', { dificil: 'zancada-atras' });
X('zancada-atras', 'De pie, pies al ancho de la cadera y manos en la cintura o juntas al frente.',
  ['Da un paso largo hacia atrás y apoya la punta del pie.', 'Baja hasta que la rodilla de atrás quede cerca del piso.', 'Empuja el piso con el pie de adelante y vuelve a juntar los pies.'],
  ['El paso ideal deja las dos rodillas cerca de 90 grados abajo.', 'Deja casi todo tu peso en la pierna de adelante; la de atrás solo equilibra.'], 'Glúteo y muslo de la pierna de adelante.', { facil: 'zancada-fija', dificil: 'zancada-manc' });
X('zancada-manc', 'De pie con una mancuerna en cada mano, brazos estirados a los lados y hombros atrás. Da un paso largo al frente.',
  ['Baja recto en 2 a 3 segundos con las mancuernas quietas.', 'Para justo antes de que la rodilla de atrás toque el piso.', 'Empuja con todo el pie de adelante y sube.'],
  ['Aprieta el agarre y haz una pausa abajo.', 'Frena a dos dedos del piso.'], 'Muslo y glúteo de la pierna de adelante.', { facil: 'zancada-atras', dificil: 'bulgara-manc' });
X('bulgara', 'Pon una silla firme contra la pared. Párate de espaldas a ella, a un paso largo, y apoya el empeine del pie de atrás en el asiento.',
  ['Carga el peso en la pierna de adelante.', 'Baja recto hasta que el muslo quede casi paralelo al piso.', 'Sube empujando con todo el pie de adelante.'],
  ['Aleja el pie de adelante: abajo, el talón debe seguir pegado al piso.', 'Empuja la rodilla hacia el dedo pequeño del pie.'], 'Muslo y glúteo de la pierna de adelante. Es normal sentir estiramiento en la cadera de atrás.', { facil: 'zancada-atras', dificil: 'bulgara-manc' });
X('bulgara-manc', 'Empeine de atrás sobre el banco y el otro pie a un paso largo. Una mancuerna en cada mano, brazos estirados.',
  ['Inclina el torso apenas hacia adelante y aprieta el abdomen.', 'Baja en 3 segundos hasta que el muslo quede paralelo al piso.', 'Empuja con todo el pie de adelante y sube.'],
  ['Baja más lento y fija la mirada en un punto.', 'Empieza con la mitad del peso que usas en zancadas.'], 'Glúteo y muslo de la pierna de adelante.', { facil: 'bulgara' });
X('subida', 'Usa un escalón o cajón firme, con una altura que deje la rodilla a 90 grados o menos. Apoya el pie completo encima.',
  ['Inclina un poco el torso y carga el peso en el pie de arriba.', 'Sube empujando solo con esa pierna hasta quedar de pie.', 'Baja el otro pie al piso en 2 o 3 segundos.'],
  ['Levanta los dedos del pie de abajo: así no puedes impulsarte.', 'Prueba el escalón con una mano antes de subir.'], 'Muslo y glúteo de la pierna que está arriba.', { dificil: 'bulgara' });
X('zancada-lateral', 'De pie, pies juntos y manos en la cintura o al frente. Deja libre un paso amplio hacia el costado.',
  ['Da un paso amplio hacia un lado con el pie apuntando al frente.', 'Dobla esa rodilla y lleva la cadera atrás; la otra pierna queda estirada.', 'Empuja el piso y vuelve al centro.'],
  ['Baja menos hasta que el pie completo quede apoyado.', 'Saca pecho y lleva la cadera atrás antes de bajar.'], 'Cara interna del muslo estirado y glúteo del lado que se dobla.', { facil: 'zancada-fija' });
X('ext-cuad', 'Siéntate con la espalda pegada. Ajusta el respaldo para que la rodilla quede en línea con el eje de la máquina y el rodillo justo encima del empeine.',
  ['Agarra las manijas y estira las rodillas.', 'Aprieta el muslo un segundo arriba.', 'Baja en 3 segundos sin soltar el peso.'],
  ['Arranca suave y haz una pausa abajo en cada repetición.', 'Sujétate de las manijas y baja el peso.'], 'Solo delante de los muslos.', { facil: 'sent-pared' });
X('curl-fem', 'Acuéstate boca abajo con las rodillas justo fuera del borde y el rodillo encima del talón. Agarra las manijas.',
  ['Pega la cadera al banco.', 'Dobla las rodillas llevando los talones hacia los glúteos.', 'Aprieta un instante y vuelve en 3 segundos.'],
  ['Aprieta los glúteos y quita peso: la cadera no debe moverse.', 'Frena toda la bajada; ahí se gana mucha fuerza.'], 'Atrás del muslo.', { facil: 'curl-fem-banda' });
X('curl-fem-sentado', 'Siéntate con la espalda apoyada y la rodilla alineada con el eje de la máquina. El rodillo va detrás del tobillo y la almohadilla de arriba fija los muslos.',
  ['Agarra las manijas del costado.', 'Dobla las rodillas llevando los talones hacia abajo y atrás.', 'Aprieta un instante y vuelve en 3 segundos.'],
  ['Ajusta la almohadilla de arriba hasta que los muslos no se muevan.', 'Frena toda la vuelta; ahí se gana mucha fuerza.'], 'Atrás del muslo.', { facil: 'curl-fem-banda' });
X('curl-desliz', 'Boca arriba, talones sobre una toalla o medias en un piso liso. Rodillas dobladas y brazos a los lados. Sube la cadera como en el puente.',
  ['Con la cadera arriba, desliza los talones lejos de ti en 3 segundos.', 'Llega hasta donde puedas sostener la cadera.', 'Jala los talones de vuelta hacia los glúteos.'],
  ['Aleja menos los pies hasta que puedas sostenerla.', 'Cuenta 3 segundos en la ida.'], 'Atrás del muslo, con bastante intensidad.', { facil: 'puente', dificil: 'curl-fem' });
X('curl-fem-banda', 'Ata la banda a algo firme y bajo, detrás de ti. Acuéstate boca abajo con la banda en los tobillos, ya un poco tensa. Apoya la frente en las manos.',
  ['Pega la cadera al piso.', 'Dobla las rodillas acercando los talones a los glúteos.', 'Vuelve lento sin que la banda se afloje.'],
  ['Aprieta los glúteos y acerca menos el talón.', 'Usa la pata de una cama pesada y jálala antes de empezar.'], 'Atrás del muslo.', { dificil: 'curl-desliz' });
X('pantorrilla', 'Párate en el borde de un escalón con la mitad delantera del pie. Talones en el aire y una mano en la pared.',
  ['Baja los talones por debajo del escalón hasta sentir estiramiento.', 'Sube lo más alto que puedas sobre la base del dedo gordo.', 'Aprieta un segundo y vuelve a bajar lento.'],
  ['Pausa un segundo abajo y uno arriba.', 'Cuenta solo las repeticiones que llegan arriba del todo.'], 'En las pantorrillas.', { dificil: 'pantorrilla-manc' });
X('pantorrilla-manc', 'Puntas de los pies sobre un escalón, talones libres y una mancuerna en cada mano con los brazos estirados. Si pierdes el equilibrio, usa una sola y apóyate con la otra mano.',
  ['Baja los talones hasta estirar bien.', 'Sube recto, sin inclinarte, y aprieta un segundo.', 'Baja en 2 segundos.'],
  ['Pausa un segundo abajo antes de subir.', 'Mantén las rodillas casi estiradas durante toda la serie.'], 'En las pantorrillas.', { facil: 'pantorrilla' });
X('pantorrilla-maq', 'Hombros bajo las almohadillas y puntas de los pies sobre la plataforma, con los talones libres. Espalda recta y rodillas casi estiradas.',
  ['Baja los talones y estira 2 segundos.', 'Sube lo más alto que puedas.', 'Aprieta un segundo y baja lento.'],
  ['Empieza cada repetición desde una pausa abajo.', 'Baja el peso hasta que llegues arriba en todas las repeticiones.'], 'En las pantorrillas.', { facil: 'pantorrilla' });

/* ---------- pecho ---------- */
X('flex-pared', 'De pie frente a una pared, a un brazo de distancia. Manos a la altura del pecho, un poco más abiertas que los hombros. Cuerpo recto de la cabeza a los talones.',
  ['Aprieta abdomen y glúteos.', 'Dobla los codos y acerca el pecho a la pared, con los codos a 45 grados del cuerpo.', 'Empuja la pared hasta estirar los brazos.'],
  ['Mueve el cuerpo entero como una tabla.', 'Acerca los codos: tus brazos y tu torso forman una flecha, no una T.'], 'Pecho y parte de atrás de los brazos.', { dificil: 'flex-inclinada' });
X('flex-inclinada', 'Manos en el borde de una mesa firme o banco, un poco más abiertas que los hombros. Camina con los pies hacia atrás hasta que el cuerpo quede recto.',
  ['Aprieta abdomen y glúteos.', 'Baja el pecho hacia el borde con los codos a 45 grados.', 'Empuja hasta estirar los brazos sin perder la línea.'],
  ['Aprieta los glúteos como si sostuvieras una moneda.', 'Pega la mesa a la pared y empújala fuerte antes de empezar.'], 'Pecho, tríceps y parte delantera del hombro.', { facil: 'flex-pared', dificil: 'flex-rodillas' });
X('flex-rodillas', 'Rodillas en una toalla o colchoneta y manos un poco más abiertas que los hombros. Cuerpo recto desde las rodillas hasta la cabeza.',
  ['Aprieta abdomen y glúteos.', 'Baja el pecho en 2 segundos, con los codos a 45 grados.', 'Empuja el piso hasta estirar los brazos.'],
  ['Adelanta la cadera hasta formar una línea recta con los hombros y las rodillas.', 'Mira el piso un palmo delante de tus manos.'], 'Pecho y tríceps.', { facil: 'flex-inclinada', dificil: 'flexiones' });
X('flexiones', 'Manos un poco más abiertas que los hombros, dedos hacia adelante. Pies juntos o al ancho de la cadera. Cuerpo recto como una tabla.',
  ['Aprieta abdomen, glúteos y piernas.', 'Baja en 2 segundos con los codos a 45 grados del cuerpo.', 'Llega con el pecho a un puño del piso.', 'Empuja el piso hasta estirar los brazos.'],
  ['Gira las manos un poco hacia afuera y acerca los codos a las costillas.', 'Aprieta los glúteos; si igual se hunde, apoya las rodillas.', 'Haz menos repeticiones, pero completas. Un puño debajo del pecho te sirve de marca.'], 'Pecho, tríceps y abdomen.', { facil: 'flex-rodillas', dificil: 'flex-mochila' });
X('flex-declinada', 'Pies sobre una silla firme contra la pared, manos en el piso un poco más abiertas que los hombros. Cuerpo recto.',
  ['Aprieta abdomen y glúteos.', 'Baja controlando, con los codos a 45 grados, hasta acercar el pecho al piso.', 'Empuja fuerte hasta estirar los brazos.'],
  ['Baja la altura del apoyo hasta mantener la línea recta.', 'Mira el piso entre tus manos, con el cuello largo.'], 'Parte alta del pecho y hombros.', { facil: 'flexiones' });
X('flex-mochila', 'Mochila cargada y bien ajustada en la parte alta de la espalda. Manos un poco más abiertas que los hombros y cuerpo recto.',
  ['Aprieta abdomen y glúteos.', 'Baja en 2 segundos hasta que el pecho quede cerca del piso.', 'Empuja hasta estirar los brazos sin que la cadera se hunda.'],
  ['Ajusta las correas al máximo; si tiene cinta de pecho, ciérrala.', 'Quita un kilo: el recorrido completo va primero.'], 'Pecho y tríceps.', { facil: 'flexiones' });
X('press-banca', 'Acostado con los ojos debajo de la barra, pies firmes en el piso. Junta los omóplatos y saca un poco el pecho. Agarre algo más ancho que los hombros, con el pulgar rodeando la barra.',
  ['Saca la barra del soporte y llévala encima de los hombros.', 'Baja en 2 a 3 segundos hacia la mitad del pecho, codos a unos 45 a 60 grados.', 'Toca el pecho suave, sin soltar la tensión.', 'Empuja hacia arriba y un poco hacia tu cara.'],
  ['Pausa un segundo en el pecho; si no puedes, hay demasiado peso.', 'Rodéala siempre con el pulgar: evita que se te resbale.', 'Empuja el piso con los pies, pero con los glúteos pegados al banco.'], 'Pecho, tríceps y parte delantera del hombro.', { facil: 'press-manc' });
X('press-manc', 'Siéntate con las mancuernas en los muslos y acuéstate llevándolas al pecho. Omóplatos juntos, pies firmes y mancuernas a los lados del pecho.',
  ['Empuja hacia arriba, acercándolas sin chocarlas.', 'Para con los brazos casi estirados encima de los hombros.', 'Baja en 3 segundos hasta que los codos queden apenas por debajo del banco.'],
  ['Acerca los codos al cuerpo, a unos 45 grados.', 'Usa menos peso y cuenta 3 segundos al bajar.'], 'Pecho, con estiramiento abajo. No debe doler el hombro.', { facil: 'press-piso', dificil: 'press-banca' });
X('press-piso', 'Acostado en el piso, rodillas dobladas y pies apoyados. Una mancuerna en cada mano, codos en el piso a unos 45 grados del cuerpo y antebrazos verticales.',
  ['Aprieta los omóplatos contra el piso.', 'Empuja hacia el techo hasta casi estirar los brazos.', 'Baja lento hasta que los brazos toquen suave el piso y haz una pausa.'],
  ['Baja en 3 segundos y apóyalos como si hubiera un huevo debajo.', 'Mantén los nudillos mirando al techo.'], 'Pecho y tríceps.', { facil: 'flex-rodillas', dificil: 'press-manc' });
X('press-inclinado', 'Banco a unos 30 grados. Espalda apoyada, omóplatos juntos y pies firmes. Mancuernas a los lados de la parte alta del pecho.',
  ['Empuja hacia arriba, en línea con los hombros.', 'Acerca las mancuernas sin chocarlas.', 'Baja en 3 segundos hasta sentir estiramiento en el pecho.'],
  ['Bájalo uno o dos puntos: 30 grados son suficientes.', 'Aprieta el abdomen y apoya bien los pies.'], 'Parte alta del pecho y delante del hombro.', { facil: 'press-maq' });
X('press-inclinado-barra', 'Acuéstate en el banco inclinado con los ojos debajo de la barra. Omóplatos juntos, pies firmes en el piso. Agarra la barra un poco más ancho que los hombros y sácala del soporte con los brazos estirados.',
  ['Baja la barra en 3 segundos a la parte alta del pecho.', 'Los codos van un poco por debajo de la barra, no en cruz.', 'Empuja hacia arriba y un poco atrás, sobre los hombros.'],
  ['Toca el pecho suave y empuja sin rebote.', 'Acerca los codos al cuerpo, como una flecha.', 'Deja la cadera pegada al banco y baja el peso.'], 'Parte alta del pecho, hombros y tríceps.', { facil: 'press-inclinado' });
X('press-maq', 'Ajusta el asiento para que los agarres queden a la mitad del pecho. Espalda pegada, omóplatos atrás y pies firmes.',
  ['Empuja hacia adelante hasta casi estirar los brazos.', 'Aprieta el pecho un instante.', 'Regresa en 3 segundos hasta sentir estiramiento.'],
  ['Baja los hombros, lejos de las orejas, antes de empujar.', 'Detente un dedo antes de que se toquen.'], 'Pecho y tríceps.', { facil: 'flex-inclinada', dificil: 'press-manc' });
X('press-banda', 'Ancla la banda detrás de ti a la altura del pecho, o pásala por tu espalda. Un pie adelante, manos al lado del pecho y codos un poco abajo.',
  ['Aprieta el abdomen.', 'Empuja al frente hasta estirar los brazos.', 'Vuelve en 3 segundos sin que los codos pasen mucho detrás del cuerpo.'],
  ['Aprieta los glúteos y lleva las costillas abajo.', 'Resiste el regreso; si no puedes, usa una banda más suave.'], 'Pecho y tríceps.', { facil: 'flex-pared', dificil: 'flexiones' });
X('aperturas', 'Acostado en el banco, mancuernas encima del pecho con las palmas enfrentadas. Codos apenas doblados, como abrazando un barril.',
  ['Abre los brazos en arco sin cambiar el ángulo de los codos.', 'Para cuando las manos lleguen a la altura del pecho.', 'Cierra apretando el pecho, como en un abrazo.'],
  ['Detente al nivel del banco; más abajo carga el hombro.', 'Usa la mitad o menos de lo que levantas en el press.'], 'Pecho, con un buen estiramiento al abrir.', { facil: 'peck-deck' });
X('cruce-polea', 'Poleas a la altura de los hombros. Agarra las manijas, da un paso al frente y deja un pie adelante. Brazos abiertos con los codos apenas doblados.',
  ['Saca pecho y mantén los hombros abajo.', 'Junta las manos delante del pecho en un arco.', 'Aprieta un segundo y abre en 3 segundos.'],
  ['Fija el ángulo del codo: solo se mueve el hombro.', 'Quédate firme sobre el pie de adelante y baja el peso.'], 'En el centro del pecho.', { facil: 'peck-deck' });
X('peck-deck', 'Ajusta el asiento para que los codos queden a la altura del pecho. Espalda pegada y hombros abajo.',
  ['Junta los brazos al frente apretando el pecho.', 'Aprieta un segundo.', 'Abre en 3 segundos hasta donde estés cómodo.'],
  ['Pon el tope de la máquina un punto más adelante.', 'Frena el cierre y cuenta un segundo apretando.'], 'En el pecho.', { dificil: 'cruce-polea' });

/* ---------- hombros ---------- */
X('pica', 'Desde la posición de flexión, camina con los pies hacia las manos y sube la cadera hasta formar una V invertida. Manos al ancho de los hombros.',
  ['Mira hacia tus pies.', 'Dobla los codos y baja la coronilla hacia un punto un poco delante de las manos.', 'Para justo antes de tocar el piso.', 'Empuja hasta estirar los brazos.'],
  ['Mantén la cadera como el punto más alto todo el tiempo.', 'Pon un cojín debajo y baja en 3 segundos.'], 'Hombros y tríceps.', { facil: 'press-botellas' });
X('press-botellas', 'De pie, pies al ancho de la cadera. Una botella llena en cada mano a la altura de los hombros y codos un poco adelante del cuerpo.',
  ['Aprieta abdomen y glúteos.', 'Empuja hacia arriba hasta casi estirar los brazos.', 'Baja en 3 segundos hasta los hombros.'],
  ['Aprieta los glúteos y baja las costillas. Sentado también funciona.', 'Deja las rodillas quietas; si necesitas impulso, usa menos peso.'], 'Hombros y parte de atrás de los brazos.', { dificil: 'pica' });
X('press-hombro-manc', 'De pie o sentado con respaldo. Mancuernas a la altura de las orejas, codos un poco adelante del cuerpo y muñecas rectas.',
  ['Aprieta abdomen y glúteos.', 'Empuja hacia arriba y un poco hacia adentro.', 'Para con los brazos casi estirados, sin encoger los hombros.', 'Baja en 2 a 3 segundos hasta las orejas.'],
  ['Siéntate con respaldo o baja el peso.', 'Piensa en alejar los hombros de las orejas.'], 'Hombros y tríceps.', { facil: 'press-hombro-maq', dificil: 'press-militar' });
X('press-militar', 'Barra apoyada en la parte alta del pecho, manos justo por fuera de los hombros y antebrazos verticales. Pies al ancho de la cadera.',
  ['Aprieta glúteos y abdomen y toma aire.', 'Echa la cabeza un poco atrás y empuja la barra recto hacia arriba.', 'Cuando pase la frente, mete la cabeza entre los brazos.', 'Baja controlando hasta la clavícula.'],
  ['Aprieta los glúteos con fuerza; si igual te arqueas, baja el peso.', 'La barra sube pegada a la cara, en línea recta.'], 'Hombros, tríceps y abdomen.', { facil: 'press-hombro-manc' });
X('press-hombro-maq', 'Ajusta el asiento para que los agarres queden a la altura de los hombros. Espalda pegada y pies firmes.',
  ['Empuja hacia arriba hasta casi estirar los brazos.', 'Mantén los hombros lejos de las orejas.', 'Baja en 3 segundos.'],
  ['Súbelo hasta que las manos queden al nivel de las orejas al empezar.', 'Para un poco antes de estirar del todo.'], 'Hombros y tríceps.', { dificil: 'press-hombro-manc' });
X('press-banda-h', 'Pisa la banda con la mitad del pie y lleva las manos a los hombros. Pies al ancho de la cadera y muñecas rectas.',
  ['Aprieta abdomen y glúteos.', 'Empuja hacia arriba hasta estirar los brazos.', 'Baja en 3 segundos, resistiendo la banda.'],
  ['Baja las costillas; si cuesta, pisa con un solo pie para quitar tensión.', 'Pásala por la mitad de la zapatilla y pruébala antes.'], 'Hombros y tríceps.', { dificil: 'pica' });
X('elev-lateral', 'De pie, mancuernas a los lados, palmas hacia el cuerpo y codos apenas doblados. Inclina el torso un poquito hacia adelante.',
  ['Baja los hombros, lejos de las orejas.', 'Sube los brazos hacia los costados guiando con los codos.', 'Para a la altura de los hombros.', 'Baja en 3 segundos.'],
  ['Apoya la espalda en una pared o usa menos peso.', 'Frena cuando los codos lleguen al hombro.'], 'Al costado del hombro. Si lo sientes en el cuello, baja el peso.', {});
X('elev-lateral-polea', 'Polea en el punto más bajo. Párate de costado y agarra la manija con la mano más lejana, con el cable pasando delante del cuerpo.',
  ['Apoya la otra mano en la cintura o en la máquina.', 'Sube el brazo hacia el costado hasta la altura del hombro.', 'Baja en 3 segundos sin soltar la tensión.'],
  ['Mantén el pecho mirando al frente.', 'Empieza con la placa más liviana.'], 'Al costado del hombro.', { facil: 'elev-lateral' });
X('elev-lateral-casa', 'De pie, una botella llena en cada mano a los lados del cuerpo. Codos apenas doblados y hombros abajo.',
  ['Sube los brazos hacia los costados hasta la altura de los hombros.', 'Haz una pausa de un segundo arriba.', 'Baja en 3 segundos.'],
  ['Apoya la espalda en la pared.', 'Alarga el cuello y baja los hombros antes de cada repetición.'], 'Al costado del hombro.', { dificil: 'elev-lateral-banda' });
X('elev-lateral-banda', 'Pisa la banda con los dos pies y agarra los extremos, con las manos a los lados. Codos apenas doblados.',
  ['Baja los hombros.', 'Sube los brazos hacia los costados hasta la altura de los hombros.', 'Baja en 3 segundos, resistiendo.'],
  ['Pisa con un solo pie para quitar tensión y alarga el cuello.', 'Cuenta 3 segundos en cada bajada.'], 'Al costado del hombro.', { facil: 'elev-lateral-casa' });
X('pajaros', 'Pies al ancho de la cadera. Lleva la cadera atrás e inclina el torso con la espalda recta hasta casi quedar paralelo al piso. Mancuernas colgando debajo del pecho.',
  ['Mira el piso, con el cuello en línea con la espalda.', 'Abre los brazos hacia los lados con los codos apenas doblados.', 'Aprieta los omóplatos un segundo.', 'Baja lento.'],
  ['Usa muy poco peso; 2 a 4 kg suelen bastar.', 'Saca pecho. También puedes apoyar la frente en un respaldo alto.'], 'Atrás del hombro y entre los omóplatos.', { facil: 'angeles', dificil: 'face-pull' });
X('pajaros-maq', 'Ajusta las manijas hacia atrás para trabajar la espalda. Siéntate mirando al respaldo, con el pecho apoyado y los brazos estirados al frente.',
  ['Baja los hombros.', 'Abre los brazos hacia atrás, con los codos apenas doblados.', 'Para a la altura de los hombros y aprieta un segundo.', 'Vuelve en 3 segundos.'],
  ['Baja los hombros, lejos de las orejas.', 'Deja los codos casi estirados todo el tiempo.'], 'Atrás de los hombros y entre los omóplatos.', { facil: 'separa-banda', dificil: 'pajaros' });
X('face-pull', 'Polea a la altura de la cara, con la cuerda. Agárrala con los pulgares hacia ti y retrocede hasta tensar el cable. Un pie adelante.',
  ['Saca pecho y baja los hombros.', 'Jala hacia la frente separando las manos.', 'Termina con los codos altos y las manos al lado de las orejas. Aprieta un segundo.', 'Vuelve lento hasta estirar los brazos.'],
  ['Pon un pie adelante y aprieta el abdomen.', 'Baja el peso hasta que puedas hacer la pausa.'], 'Atrás de los hombros y en la espalda alta.', { facil: 'separa-banda' });
X('separa-banda', 'De pie, banda al frente a la altura del pecho. Brazos estirados y manos al ancho de los hombros, con la banda apenas tensa.',
  ['Baja los hombros.', 'Abre los brazos hacia los lados hasta que la banda toque el pecho.', 'Aprieta los omóplatos un segundo y vuelve lento.'],
  ['Alarga el cuello y empieza con las manos más separadas.', 'Déjalos estirados; usa una banda más suave si hace falta.'], 'Atrás de los hombros y entre los omóplatos.', { dificil: 'pajaros' });
X('angeles', 'Boca abajo, frente apoyada en una toalla, brazos estirados adelante y pulgares hacia el techo. Piernas relajadas.',
  ['Levanta las manos unos centímetros del piso.', 'Llévalas en un arco amplio hasta la cadera, como un ángel en la nieve.', 'Aprieta los omóplatos.', 'Regresa por el mismo camino sin tocar el piso.'],
  ['Deja la frente apoyada o a un dedo del piso.', 'Cuenta 3 segundos de ida y 3 de vuelta.'], 'Entre los omóplatos y atrás de los hombros.', { dificil: 'separa-banda', ritmo: '3 segundos de ida y 3 de vuelta.' });

/* ---------- espalda ---------- */
X('remo-mesa', 'Elige una mesa pesada y comprueba que no se incline. Acuéstate debajo con el pecho bajo el borde y agárralo con las manos al ancho de los hombros. Cuerpo recto y talones en el piso.',
  ['Aprieta abdomen y glúteos.', 'Junta los omóplatos y jala el pecho hacia la mesa.', 'Para un instante arriba.', 'Baja en 3 segundos hasta estirar los brazos.'],
  ['Cámbiala por una que no se mueva al jalar con todo tu peso, o haz remo con mochila.', 'Aprieta los glúteos o dobla las rodillas.'], 'Espalda y bíceps.', { facil: 'remo-toalla' });
X('remo-toalla', 'Pasa una toalla resistente por las dos manijas de una puerta abierta y párate con los pies a los lados del canto. Agarra un extremo en cada mano.',
  ['Échate hacia atrás con los brazos estirados y el cuerpo recto.', 'Junta los omóplatos y jala el pecho hacia la puerta.', 'Vuelve en 3 segundos.'],
  ['Prueba primero con poco peso; si algo cruje o se mueve, no la uses.', 'Aprieta los glúteos para quedar como una tabla.'], 'Entre los omóplatos, a los lados de la espalda y en los bíceps.', { facil: 'remo-mochila', dificil: 'remo-mesa' });
X('remo-mochila', 'Apoya una mano en el asiento de una silla firme. Lleva la cadera atrás hasta que la espalda quede casi paralela al piso. Con la otra mano agarra el asa de la mochila cargada.',
  ['Aprieta el abdomen y mira el piso.', 'Lleva el codo hacia el bolsillo de atrás del pantalón.', 'Aprieta un segundo arriba.', 'Baja en 3 segundos hasta estirar el brazo.'],
  ['Mantén los dos hombros a la misma altura.', 'Jala hacia la cadera, rozando el cuerpo con el codo.'], 'Al costado de la espalda, debajo de la axila.', { dificil: 'remo-toalla' });
X('remo-manc', 'Apoya una mano en el banco y lleva la cadera atrás, con la espalda plana. También puedes apoyar la rodilla del mismo lado. La mancuerna cuelga con el brazo estirado.',
  ['Aprieta el abdomen y mira el piso.', 'Lleva el codo hacia el bolsillo de atrás del pantalón.', 'Aprieta la espalda un segundo.', 'Baja en 3 segundos dejando que la espalda se estire.'],
  ['Baja el peso; el torso se queda quieto como una mesa.', 'Baja el hombro, lejos de la oreja, antes de jalar.'], 'Al costado de la espalda y en el bíceps.', { facil: 'remo-maq', dificil: 'remo-barra' });
X('remo-barra', 'Barra en las manos, un poco más abiertas que los hombros. Dobla apenas las rodillas y lleva la cadera atrás hasta inclinar el torso unos 45 grados. Espalda recta.',
  ['Aprieta el abdomen.', 'Jala la barra hacia el ombligo con los codos pegados al cuerpo.', 'Junta los omóplatos un segundo.', 'Baja en 2 segundos sin cambiar la inclinación.'],
  ['Fija el torso; si sube y baja, hay demasiado peso.', 'Saca pecho e inclínate un poco menos.'], 'Toda la espalda media y los bíceps.', { facil: 'remo-manc' });
X('remo-polea', 'Siéntate con los pies en las plataformas y las rodillas un poco dobladas. Agarra la manija, endereza el torso y estira los brazos.',
  ['Saca pecho y baja los hombros.', 'Lleva los omóplatos atrás y luego jala la manija hacia el ombligo.', 'Aprieta un segundo.', 'Vuelve en 3 segundos hasta estirar los brazos.'],
  ['Mantén el torso vertical; solo se mueven los brazos y los omóplatos.', 'Baja los hombros antes de cada repetición.'], 'Espalda media y bíceps.', { facil: 'remo-maq', dificil: 'remo-manc' });
X('remo-maq', 'Ajusta el asiento para que los agarres queden a la altura del pecho. Pecho pegado a la almohadilla y pies firmes.',
  ['Baja los hombros.', 'Jala llevando los codos hacia atrás, cerca del cuerpo.', 'Aprieta los omóplatos un segundo.', 'Vuelve en 3 segundos hasta estirar.'],
  ['Baja el peso hasta que el pecho no se mueva.', 'Pausa con los brazos estirados antes de cada repetición.'], 'Espalda media y bíceps.', { dificil: 'remo-polea' });
X('remo-banda', 'Sentado en el piso, piernas casi estiradas. Pasa la banda por la planta de los pies con una vuelta extra y agarra los extremos. Espalda recta.',
  ['Saca pecho y baja los hombros.', 'Jala los codos hacia atrás, rozando las costillas.', 'Aprieta los omóplatos un segundo.', 'Vuelve en 3 segundos.'],
  ['Siéntate sobre un cojín o dobla más las rodillas.', 'Dale otra vuelta y lleva las puntas de los pies hacia ti.'], 'Entre los omóplatos y en los bíceps.', { dificil: 'remo-mochila' });
X('dominadas', 'Agarra la barra con las palmas hacia adelante, un poco más abiertas que los hombros. Cuélgate con los brazos estirados y el abdomen firme.',
  ['Baja los hombros, lejos de las orejas.', 'Lleva los codos hacia las costillas y sube.', 'Pasa la barbilla por encima de la barra.', 'Baja en 3 segundos hasta estirar los brazos.'],
  ['Cruza los pies, aprieta los glúteos y empieza quieto.', 'Baja completo siempre; si no puedes, usa banda de ayuda.', 'Empieza cada repetición bajando los hombros.'], 'A los lados de la espalda y en los bíceps.', { facil: 'dominadas-banda' });
X('dominadas-neg', 'Pon una silla firme debajo de la barra. Sube hasta que la barbilla quede encima, con el agarre un poco más ancho que los hombros.',
  ['Quita los pies de la silla y quédate arriba un segundo.', 'Baja lo más lento que puedas, de 3 a 5 segundos.', 'Al estirar los brazos, apoya los pies y vuelve a subir con la silla.'],
  ['Frena también el último tramo y ten la silla al alcance del pie.', 'Sube con la silla en vez de saltar.'], 'Espalda y bíceps frenando la bajada.', { facil: 'dominadas-banda', dificil: 'dominadas', ritmo: '3 a 5 segundos al bajar.' });
X('dominadas-banda', 'Cuelga la banda en la barra y pásala por dentro de sí misma. Apoya un pie o una rodilla en ella y agarra la barra un poco más ancho que los hombros.',
  ['Baja los hombros.', 'Lleva los codos hacia las costillas hasta pasar la barbilla.', 'Baja en 3 segundos.', 'Para terminar, sujeta la banda antes de sacar el pie.'],
  ['Pausa un segundo abajo en cada repetición.', 'Súbete a una silla para soltar la banda: puede golpearte.'], 'A los lados de la espalda y en los bíceps.', { facil: 'jalon-banda', dificil: 'dominadas-neg' });
X('dominadas-asistida', 'Elige el peso de ayuda en la columna: más peso es más ayuda. Sube por los escalones, agarra las manijas de arriba y apoya las rodillas en la almohadilla.',
  ['Baja los hombros.', 'Lleva los codos hacia las costillas hasta pasar la barbilla.', 'Baja en 3 segundos hasta estirar los brazos.'],
  ['Elige más ayuda y baja contando hasta 3.', 'Aleja los hombros de las orejas antes de jalar.'], 'A los lados de la espalda y en los bíceps.', { facil: 'jalon-pecho', dificil: 'dominadas-banda' });
X('colgarse', 'Agarra la barra con las palmas hacia adelante, al ancho de los hombros. Usa una silla para llegar sin saltar.',
  ['Cuélgate con los brazos estirados.', 'Baja los hombros, lejos de las orejas, y aprieta el abdomen.', 'Aguanta respirando.', 'Apoya los pies en la silla para bajar.'],
  ['Baja los hombros como para guardarlos en los bolsillos.', 'Usa una silla para subir y bajar.'], 'Manos, antebrazos y lados de la espalda.', { resp: 'Respira corto y continuo.', ritmo: 'Quieto hasta que termine el tiempo.', dificil: 'dominadas-banda' });
X('jalon-pecho', 'Ajusta la almohadilla para que sujete tus muslos. Agarra la barra un poco más ancho que los hombros y siéntate con los brazos estirados.',
  ['Saca pecho e inclínate apenas hacia atrás.', 'Baja los hombros y lleva los codos hacia el piso.', 'Para con la barra en la parte alta del pecho.', 'Sube en 3 segundos hasta estirar los brazos.'],
  ['Bájala siempre por delante de la cara.', 'Mantén el torso casi vertical; si te balanceas, baja el peso.'], 'A los lados de la espalda y en los bíceps.', { facil: 'jalon-cerrado', dificil: 'dominadas-banda' });
X('jalon-cerrado', 'Coloca el agarre en V y ajusta la almohadilla sobre los muslos. Palmas enfrentadas y brazos estirados.',
  ['Saca pecho y baja los hombros.', 'Jala hacia la parte alta del pecho con los codos cerca del cuerpo.', 'Aprieta un segundo.', 'Sube en 3 segundos.'],
  ['Aprieta el abdomen y baja el peso.', 'Estira los brazos del todo y siente cómo se alarga la espalda.'], 'A los lados de la espalda y en los bíceps.', { dificil: 'jalon-pecho' });
X('pullover-polea', 'Polea arriba del todo con barra. Da un paso atrás, inclina un poco el torso desde la cadera y agarra la barra al ancho de los hombros, con los brazos casi estirados.',
  ['Baja los hombros y saca pecho.', 'Lleva la barra a los muslos en un arco, sin doblar más los codos.', 'Aprieta un segundo los lados de la espalda.', 'Sube en 3 segundos hasta la altura de la frente.'],
  ['Deja el codo apenas doblado y fijo; si se dobla, baja el peso.', 'Pon un pie adelante y aprieta el abdomen.'], 'A los lados de la espalda, debajo de las axilas.', { dificil: 'jalon-pecho' });
X('jalon-banda', 'Ancla la banda en lo alto de una puerta cerrada que se abra hacia el otro lado. Arrodíllate frente a ella con los brazos estirados hacia arriba.',
  ['Saca pecho y baja los hombros.', 'Lleva los codos hacia las costillas.', 'Aprieta un segundo.', 'Sube en 3 segundos hasta estirar los brazos.'],
  ['Cierra la puerta con seguro y jala fuerte una vez antes de empezar.', 'Aleja los hombros de las orejas antes de jalar.'], 'A los lados de la espalda.', { facil: 'jalon-piso', dificil: 'dominadas-banda' });
X('jalon-piso', 'Boca abajo, una toalla sujeta por los extremos y los brazos estirados adelante. Cuello en línea con la espalda.',
  ['Levanta apenas el pecho y tensa la toalla.', 'Jala la toalla hacia la clavícula, llevando los codos a las costillas.', 'Aprieta la espalda un segundo.', 'Estira los brazos sin aflojar la toalla.'],
  ['Despega el pecho solo unos centímetros.', 'Jala los extremos hacia afuera todo el tiempo.'], 'Lados de la espalda y entre los omóplatos.', { dificil: 'remo-toalla', ritmo: '2 segundos al jalar, 1 de pausa y 2 al volver.' });
X('superman', 'Boca abajo, brazos estirados adelante y piernas juntas. Frente cerca del piso.',
  ['Aprieta los glúteos.', 'Levanta a la vez el pecho, los brazos y las piernas unos centímetros.', 'Aguanta 2 segundos.', 'Baja suave.'],
  ['Mira el piso durante todo el ejercicio.', 'Sube en 2 segundos y poca altura.'], 'Espalda baja y glúteos, sin dolor.', { dificil: 'angeles', ritmo: '2 segundos al subir, 2 de pausa y 2 al bajar.', resp: 'Bota el aire al subir y respira suave en la pausa.' });

/* ---------- brazos ---------- */
X('curl-manc', 'De pie, una mancuerna en cada mano, palmas hacia el cuerpo y codos pegados a las costillas. Hombros atrás.',
  ['Dobla los codos y gira las palmas hacia arriba mientras subes.', 'Aprieta un instante arriba.', 'Baja en 3 segundos hasta estirar los brazos.'],
  ['Apoya la espalda en una pared o siéntate.', 'Imagina que sujetas un libro entre el codo y las costillas.'], 'Delante del brazo.', { facil: 'curl-banda', dificil: 'curl-barra' });
X('curl-martillo', 'De pie, una mancuerna en cada mano con las palmas enfrentadas, como sujetando un martillo. Codos pegados al cuerpo.',
  ['Sube sin girar las muñecas.', 'Para cuando el antebrazo quede casi vertical.', 'Baja en 3 segundos.'],
  ['Pausa un segundo abajo en cada repetición.', 'Déjalos pegados a las costillas; solo se mueve el antebrazo.'], 'Brazo y parte de arriba del antebrazo.', {});
X('curl-barra', 'De pie, barra con las palmas hacia arriba y las manos al ancho de los hombros. Codos pegados y rodillas sueltas.',
  ['Aprieta abdomen y glúteos.', 'Sube la barra sin adelantar los codos.', 'Aprieta un instante arriba.', 'Baja en 3 segundos hasta estirar los brazos.'],
  ['Quita peso y apoya la espalda en una pared.', 'Estira del todo abajo en cada repetición.'], 'Delante del brazo.', { facil: 'curl-manc' });
X('curl-polea', 'Polea en el punto más bajo, con barra corta. Da un paso atrás, codos pegados al cuerpo y palmas hacia arriba.',
  ['Sube la barra hasta la altura del pecho.', 'Aprieta un segundo.', 'Baja en 3 segundos, resistiendo.'],
  ['Pon un pie adelante y aprieta el abdomen.', 'Pégalos a las costillas toda la serie.'], 'Delante del brazo.', {});
X('curl-inclinado', 'Pon el banco a unos 45 grados. Siéntate con la espalda y la cabeza apoyadas, una mancuerna en cada mano. Los brazos cuelgan a los lados del banco, con las palmas hacia adelante.',
  ['Deja los codos quietos, apuntando al piso.', 'Dobla los brazos y sube las mancuernas.', 'Aprieta un segundo.', 'Baja en 3 segundos hasta estirar los brazos.'],
  ['Deja la parte de arriba del brazo colgando toda la serie.', 'Usa menos peso y pega los hombros al respaldo.'], 'Delante del brazo, con estiramiento abajo.', { facil: 'curl-manc' });
X('curl-maq', 'Ajusta el asiento para que la axila quede apoyada arriba del cojín y los codos en línea con el eje de la máquina. Agarra las manijas con las palmas hacia arriba.',
  ['Deja la parte de atrás de los brazos pegada al cojín.', 'Sube las manijas doblando los codos.', 'Aprieta un segundo arriba.', 'Baja en 3 segundos hasta casi estirar.'],
  ['Deja los codos pegados al cojín todo el tiempo.', 'Frena toda la bajada.'], 'Delante del brazo.', { facil: 'curl-polea', dificil: 'curl-barra' });
X('curl-banda', 'Pisa la banda con los dos pies y agarra los extremos con las palmas hacia arriba. Codos pegados al cuerpo.',
  ['Sube las manos hacia los hombros.', 'Aprieta un segundo.', 'Baja en 3 segundos sin que la banda se afloje.'],
  ['Resiste la bajada contando hasta 3.', 'Baja los hombros y mueve solo los antebrazos.'], 'Delante del brazo.', { dificil: 'curl-mochila' });
X('curl-mochila', 'Sujeta el asa de la mochila cargada con las dos manos, palmas hacia arriba. Codos pegados al cuerpo.',
  ['Aprieta el abdomen.', 'Sube la mochila hacia el pecho.', 'Baja en 3 segundos hasta estirar los brazos.'],
  ['Apoya la espalda en una pared.', 'Mantén los nudillos en línea con el antebrazo.'], 'Delante del brazo.', { facil: 'curl-banda' });
X('fondos-silla', 'Silla firme contra la pared. Manos en el borde, al lado de la cadera y con los dedos hacia adelante. Saca la cadera del asiento y apoya los talones.',
  ['Baja los hombros y saca pecho.', 'Dobla los codos hacia atrás hasta 90 grados como máximo.', 'Empuja el asiento hasta estirar los brazos.'],
  ['La espalda pasa rozando el borde de la silla.', 'Para cuando el brazo quede paralelo al piso; si molesta el hombro, cambia de ejercicio.'], 'Atrás del brazo.', { facil: 'flex-cerrada-mesa', dificil: 'flex-diamante' });
X('flex-diamante', 'Posición de flexión con las manos juntas debajo del pecho; pulgares e índices forman un diamante. Cuerpo recto.',
  ['Aprieta abdomen y glúteos.', 'Baja con los codos rozando las costillas.', 'Empuja hasta estirar los brazos.'],
  ['Separa un poco las manos y acerca los codos al cuerpo.', 'Apoya las rodillas antes que perder la línea.'], 'Atrás del brazo y centro del pecho.', { facil: 'flex-cerrada-mesa' });
X('flex-cerrada-mesa', 'Manos en el borde de una mesa firme, a la distancia de un puño entre ellas. Pies atrás y cuerpo recto.',
  ['Aprieta abdomen y glúteos.', 'Baja con los codos pegados al cuerpo hasta acercar el pecho al borde.', 'Empuja hasta estirar los brazos.'],
  ['Apúntalos hacia los pies, no hacia los lados.', 'Mueve el cuerpo entero como una tabla.'], 'Atrás del brazo.', { dificil: 'flex-diamante' });
X('ext-triceps', 'De pie o sentado. Sujeta una mancuerna con las dos palmas bajo el disco de arriba y estírala sobre la cabeza. Brazos cerca de las orejas.',
  ['Aprieta el abdomen.', 'Dobla los codos y baja la mancuerna detrás de la nuca en 3 segundos.', 'Estira los brazos hacia el techo.'],
  ['Apunta los codos al frente, tan cerca de la cabeza como estés cómodo.', 'Siéntate con respaldo y aprieta el abdomen.'], 'Atrás del brazo, con estiramiento abajo.', { facil: 'patada-triceps' });
X('patada-triceps', 'Inclina el torso con la espalda recta. Codos pegados al cuerpo y a la altura de la espalda, antebrazos colgando.',
  ['Estira los brazos hacia atrás sin mover los codos.', 'Aprieta un segundo con los brazos rectos.', 'Vuelve en 2 segundos.'],
  ['Pega el brazo a las costillas y déjalo ahí.', 'Usa menos peso y haz la pausa completa.'], 'Atrás del brazo.', { dificil: 'ext-triceps' });
X('triceps-polea', 'Polea alta con barra o cuerda. Párate cerca, inclina apenas el torso y pega los codos a las costillas.',
  ['Baja los hombros.', 'Empuja hacia abajo hasta estirar los brazos.', 'Aprieta un segundo.', 'Sube en 3 segundos hasta la altura del pecho.'],
  ['Imagina que sujetas una toalla bajo cada axila.', 'Mantén el torso quieto y baja el peso.'], 'Atrás del brazo.', { dificil: 'ext-triceps' });
X('triceps-polea-alta', 'Polea arriba con cuerda. Ponte de espaldas a la polea, con la cuerda detrás de la cabeza. Un pie adelante, abdomen apretado y codos cerca de las orejas.',
  ['Deja los codos quietos, apuntando al frente.', 'Estira los brazos hacia arriba y un poco adelante.', 'Aprieta un segundo.', 'Vuelve en 3 segundos hasta sentir que se estira atrás del brazo.'],
  ['Acerca los codos a la cabeza, hasta donde estés cómodo.', 'Aprieta el abdomen y baja las costillas.'], 'Atrás del brazo, con estiramiento al volver.', { facil: 'triceps-polea' });
X('triceps-maq', 'Ajusta el asiento para que las manijas queden a la altura del pecho bajo. Pega la espalda al respaldo y agarra las manijas con los codos doblados junto al cuerpo.',
  ['Empuja las manijas hacia abajo.', 'Estira los brazos sin trabar los codos.', 'Sube en 3 segundos hasta el ángulo recto.'],
  ['Pega la espalda; si te despegas, baja el peso.', 'Lleva los codos atrás, cerca de las costillas.'], 'Atrás del brazo.', { facil: 'triceps-polea', dificil: 'fondos-asistidos' });
X('triceps-banda', 'Ancla la banda en lo alto de una puerta bien cerrada. Agárrala con las dos manos y pega los codos al cuerpo.',
  ['Empuja hacia abajo hasta estirar los brazos.', 'Aprieta un segundo.', 'Sube en 3 segundos.'],
  ['Déjalos pegados a las costillas; solo se mueve el antebrazo.', 'Jala fuerte una vez antes de empezar para comprobarlo.'], 'Atrás del brazo.', { dificil: 'flex-diamante' });
X('fondos-par', 'Sube a las paralelas con los brazos estirados. Hombros abajo, pecho alto y pies cruzados atrás.',
  ['Inclina apenas el torso hacia adelante.', 'Baja en 3 segundos hasta que el codo llegue a 90 grados.', 'Empuja hasta estirar los brazos.'],
  ['Para cuando el brazo quede paralelo al piso.', 'Empuja las barras hacia abajo y alarga el cuello.'], 'Atrás del brazo y parte baja del pecho.', { facil: 'fondos-silla' });

/* ---------- abdomen ---------- */
const QUIETO = 'Quieto hasta que termine el tiempo.', CORTO = 'Respira corto y continuo. No aguantes el aire.';
X('fondos-asistidos', 'Elige el peso de ayuda en la columna: más peso es más ayuda. Agarra las paralelas, apoya las rodillas en la almohadilla y estira los brazos.',
  ['Hombros abajo y pecho alto.', 'Baja en 3 segundos hasta que el codo llegue a 90 grados.', 'Empuja hasta estirar los brazos.'],
  ['Para cuando el brazo quede paralelo al piso.', 'Empuja las barras hacia abajo y alarga el cuello.'], 'Atrás del brazo y parte baja del pecho.', { facil: 'triceps-polea', dificil: 'fondos-par' });
X('plancha', 'Antebrazos en el piso con los codos justo debajo de los hombros. Pies al ancho de la cadera, apoyados en las puntas.',
  ['Sube la cadera hasta formar una línea de la cabeza a los talones.', 'Aprieta abdomen, glúteos y muslos.', 'Empuja el piso con los antebrazos para no hundir los hombros.', 'Mira el piso entre tus manos y respira.'],
  ['Aprieta los glúteos y lleva el ombligo hacia adentro. Si no puedes, para y descansa.', 'Baja hasta que la cadera quede en línea con los hombros.', 'Cuenta en voz alta mientras aguantas.'], 'Todo el abdomen. Si lo sientes en la espalda baja, descansa.', { resp: CORTO, ritmo: QUIETO, facil: 'bicho', dificil: 'rueda' });
X('plancha-lateral', 'De lado, apoyado en el antebrazo con el codo debajo del hombro. Piernas estiradas y un pie sobre el otro, o uno delante del otro para más equilibrio.',
  ['Aprieta el abdomen y sube la cadera.', 'Forma una línea recta de la cabeza a los pies.', 'Estira el otro brazo hacia el techo o ponlo en la cintura.', 'Aguanta respirando y cambia de lado.'],
  ['Empuja la cadera hacia el techo; si cae, apoya la rodilla de abajo.', 'Mantén los dos hombros uno encima del otro.'], 'Costado del abdomen más cerca del piso.', { resp: CORTO, ritmo: QUIETO });
X('bicho', 'Boca arriba, brazos estirados hacia el techo. Rodillas encima de la cadera, dobladas a 90 grados.',
  ['Pega la espalda baja al piso y mantenla así.', 'Bota el aire y estira a la vez un brazo hacia atrás y la pierna contraria.', 'Para antes de que la espalda se despegue.', 'Vuelve al centro y cambia de lado.'],
  ['Estira menos la pierna o baja solo el talón.', 'Cuenta 3 segundos de ida.'], 'Abdomen profundo, sin nada en la espalda.', { dificil: 'plancha' });
X('perro-pajaro', 'En cuatro apoyos: manos debajo de los hombros y rodillas debajo de la cadera. Espalda plana y mirada al piso.',
  ['Aprieta el abdomen.', 'Estira un brazo al frente y la pierna contraria hacia atrás, hasta la altura de la espalda.', 'Aguanta 2 segundos sin moverte.', 'Vuelve y cambia de lado.'],
  ['Sube menos la pierna.', 'Haz que la cadera mire al piso; abre un poco más la rodilla de apoyo.'], 'Abdomen, espalda baja y glúteo.', { dificil: 'plancha' });
X('crunch', 'Boca arriba, rodillas dobladas y pies apoyados. Yemas de los dedos en las sienes y codos abiertos.',
  ['Bota el aire y acerca las costillas a la cadera.', 'Despega solo los omóplatos del piso.', 'Aguanta un segundo.', 'Baja en 2 segundos.'],
  ['Deja un puño de espacio entre el mentón y el pecho, y no entrelaces las manos.', 'La espalda baja se queda siempre en el piso.'], 'Delante del abdomen.', { dificil: 'bicicleta-abd' });
X('bicicleta-abd', 'Boca arriba, yemas de los dedos en las sienes. Piernas en el aire con las rodillas a 90 grados y omóplatos despegados.',
  ['Pega la espalda baja al piso.', 'Gira el torso y acerca un hombro a la rodilla contraria mientras estiras la otra pierna.', 'Para un instante y cambia de lado.'],
  ['Cuenta un segundo en cada lado.', 'Abre los codos; gira desde las costillas.'], 'Costados y centro del abdomen.', { facil: 'crunch' });
X('elev-piernas', 'Boca arriba, piernas estiradas y manos debajo de la cadera, con las palmas hacia abajo.',
  ['Pega la espalda baja al piso.', 'Sube las piernas juntas hasta la vertical, botando el aire.', 'Baja en 3 segundos.', 'Para antes de que la espalda se despegue.'],
  ['Baja menos o dobla las rodillas.', 'Frena el descenso contando hasta 3.'], 'Parte baja del abdomen.', { facil: 'bicho', dificil: 'rodillas-colgado' });
X('rodillas-colgado', 'Cuélgate con las manos al ancho de los hombros. Baja los hombros y aprieta el abdomen. Pies juntos.',
  ['Sube las rodillas hacia el pecho, botando el aire.', 'Enrolla un poco la cadera hacia arriba al final.', 'Baja en 3 segundos hasta quedar quieto.'],
  ['Espera a estar quieto antes de la siguiente.', 'Sube en 2 segundos, sin patear.'], 'Parte baja del abdomen. El agarre también trabaja.', { facil: 'elev-piernas' });
X('rodillas-silla', 'Sube a la silla, apoya los antebrazos en los cojines y agarra las manijas. Pega la espalda al respaldo y deja las piernas colgando.',
  ['Sube las rodillas hacia el pecho, botando el aire.', 'Enrolla un poco la cadera al final.', 'Baja en 3 segundos hasta estirar las piernas.'],
  ['Espera a estar quieto antes de la siguiente.', 'Deja la espalda pegada al respaldo.'], 'Parte baja del abdomen.', { facil: 'elev-piernas', dificil: 'rodillas-colgado' });
X('rueda', 'De rodillas sobre una toalla o colchoneta. Manos en la rueda, o sobre una toalla en piso liso, debajo de los hombros.',
  ['Aprieta abdomen y glúteos y redondea apenas la espalda.', 'Avanza lento, con la cadera y los brazos moviéndose juntos.', 'Para antes de que la espalda baja se hunda.', 'Vuelve jalando con el abdomen.'],
  ['Avanza menos: el límite es donde la espalda empieza a ceder.', 'Ponte frente a una pared para que te frene.'], 'Todo el abdomen y los lados de la espalda.', { facil: 'plancha', resp: 'Toma aire al avanzar y bótalo al volver.', ritmo: '3 segundos al avanzar, 2 al volver.' });
const PALLOF = ['Aprieta abdomen y glúteos.', 'Empuja las manos al frente hasta estirar los brazos.', 'Aguanta 2 segundos sin girar.', 'Vuelve lento al pecho. Termina y cambia de lado.'];
X('pallof', 'Polea a la altura del pecho. Párate de costado a ella, agarra la manija con las dos manos y pégala al pecho. Aléjate un paso, pies al ancho de los hombros.', PALLOF,
  ['Baja el peso hasta que el pecho mire siempre al frente.', 'Bota el aire mientras empujas.'], 'Costados del abdomen, resistiendo el giro.', { dificil: 'plancha-lateral' });
X('pallof-banda', 'Ata la banda a algo firme a la altura del pecho. Párate de costado, con las manos juntas en el pecho y la banda tensa. Pies al ancho de los hombros.', PALLOF,
  ['Acércate un paso al anclaje para quitar tensión.', 'Jala fuerte una vez antes de empezar.'], 'Costados del abdomen, resistiendo el giro.', { dificil: 'plancha-lateral' });
X('crunch-polea', 'Polea alta con cuerda. Arrodíllate frente a ella y sujeta la cuerda al lado de la cabeza. Cadera encima de las rodillas.',
  ['Bota el aire y enrolla la espalda, llevando las costillas hacia la cadera.', 'Acerca los codos a los muslos.', 'Aguanta un segundo.', 'Sube en 3 segundos.'],
  ['Fija la cadera: lo que se dobla es el torso.', 'Mantén las manos pegadas a la cabeza toda la serie.'], 'Delante del abdomen.', { facil: 'crunch' });
X('giros-rusos', 'Sentado, rodillas dobladas y talones apoyados. Inclina el torso atrás con la espalda recta hasta que el abdomen trabaje. Manos juntas al frente, con o sin peso.',
  ['Saca pecho y aprieta el abdomen.', 'Gira el torso hacia un lado, con la mirada siguiendo las manos.', 'Para un instante y gira al otro lado.'],
  ['Inclínate menos y saca pecho.', 'Gira los hombros; las manos solo los acompañan.'], 'Costados del abdomen.', { facil: 'pallof-banda' });
X('caminata-granjero', 'Pon una mancuerna pesada a cada lado de los pies. Dobla la cadera y las rodillas, agárralas con la espalda recta y ponte de pie.',
  ['Hombros atrás, pecho alto y abdomen firme.', 'Camina con pasos cortos, sin que las pesas se balanceen.', 'Al terminar, apóyalas doblando cadera y rodillas.'],
  ['Crece como si te jalaran de la coronilla; si no puedes, baja el peso.', 'Da pasos más cortos y aprieta el agarre.'], 'Manos, hombros, trapecios y abdomen.', { resp: CORTO, ritmo: 'Pasos cortos y parejos.' });

/* ---------- cardio ---------- */
X('jacks', 'De pie, pies juntos y brazos a los lados. Rodillas sueltas.',
  ['Salta abriendo las piernas y lleva los brazos por encima de la cabeza.', 'Cae con la punta del pie y las rodillas blandas.', 'Salta de nuevo y vuelve al centro.'],
  ['Dobla un poco las rodillas y cae en silencio.', 'Bota el aire cada dos saltos.'], 'El corazón se acelera; trabajan piernas y hombros.', { facil: 'marcha', dificil: 'burpees' });
X('marcha', 'De pie, pecho alto y codos doblados a 90 grados.',
  ['Sube una rodilla hasta la altura de la cadera.', 'Acompaña con el brazo contrario.', 'Baja suave y cambia de pierna sin parar.'],
  ['Crece y mira al frente.', 'Apoya primero la punta y luego el talón.'], 'Piernas, abdomen y respiración más rápida.', { dificil: 'rodillas-altas' });
X('rodillas-altas', 'De pie, pies al ancho de la cadera y codos a 90 grados. Inclina el cuerpo apenas hacia adelante.',
  ['Corre en el sitio llevando las rodillas a la altura de la cadera.', 'Apoya la punta del pie y sal rápido del piso.', 'Mueve los brazos al ritmo de las piernas.'],
  ['Aprieta el abdomen y adelanta un poco el pecho.', 'Baja la velocidad y apoya en la punta.'], 'Piernas y abdomen; te falta el aire.', { facil: 'marcha', dificil: 'burpees' });
X('escaladores', 'Posición de flexión: manos debajo de los hombros, brazos estirados y cuerpo recto.',
  ['Aprieta el abdomen.', 'Lleva una rodilla hacia el pecho.', 'Cambia de pierna con ritmo, sin mover la cadera.'],
  ['Baja la cadera a la altura de los hombros y ve más lento.', 'Apoya suave la punta del pie en cada cambio.'], 'Abdomen, hombros y piernas.', { facil: 'marcha', dificil: 'burpees' });
X('burpees', 'De pie, pies al ancho de los hombros. Deja espacio libre atrás para estirar las piernas.',
  ['Dobla las rodillas y apoya las manos delante de los pies.', 'Lleva los pies atrás hasta la posición de flexión, con el abdomen firme.', 'Trae los pies de vuelta cerca de las manos.', 'Salta con los brazos arriba y cae suave.'],
  ['Aprieta abdomen y glúteos antes de llevar los pies atrás.', 'Cae con la punta del pie y dobla las rodillas.'], 'Todo el cuerpo; es muy intenso.', { facil: 'escaladores' });
X('sent-salto', 'De pie, pies al ancho de los hombros y brazos listos para impulsar.',
  ['Baja a media sentadilla con los brazos atrás.', 'Salta empujando el piso y lanza los brazos hacia arriba.', 'Cae con la punta, apoya el talón y dobla las rodillas.', 'Acomódate y repite.'],
  ['Salta menos alto y frena con las piernas.', 'Empuja las rodillas hacia afuera al caer.'], 'Muslos y glúteos; te falta el aire.', { facil: 'sentadilla' });
X('boxeo', 'Un pie adelante y el otro atrás, al ancho de los hombros. Rodillas sueltas, puños a la altura de los pómulos y codos cerca del cuerpo.',
  ['Lanza un golpe recto girando el hombro y la cadera.', 'Regresa la mano rápido a la guardia.', 'Alterna manos y muévete con pasos cortos.'],
  ['Detén el golpe un poco antes de estirar del todo.', 'Vuelve a tocar el pómulo después de cada golpe.'], 'Hombros, abdomen y respiración rápida.', {});
X('cuerda', 'Codos cerca del cuerpo y manos a la altura de la cadera. La cuerda descansa detrás de los talones.',
  ['Gira la cuerda con las muñecas.', 'Salta bajito, lo justo para que pase.', 'Cae con la punta del pie y las rodillas blandas.'],
  ['Despega solo 2 o 3 centímetros.', 'Pega los codos al cuerpo y mueve solo las muñecas.'], 'Pantorrillas, hombros y respiración rápida.', { facil: 'jacks' });
X('caminadora', 'Párate en los bordes, enciende la faja a velocidad baja y engancha el clip de seguridad. Sube poco a poco a 4 a 5.5 km/h con 5 a 10 % de inclinación.',
  ['Camina erguido, con pasos completos.', 'Mueve los brazos con naturalidad.', 'En los últimos 2 minutos baja la velocidad y la inclinación.'],
  ['Baja la inclinación hasta que puedas caminar con las manos libres.', 'Detén la faja por completo antes de bajarte.'], 'Glúteos, pantorrillas y respiración más profunda.', {});
X('bici', 'Ajusta el asiento a la altura del hueso de la cadera. Con el pedal abajo, la rodilla queda apenas doblada.',
  ['Empieza con 2 minutos suaves.', 'Alterna 1 minuto fuerte y 1 minuto suave.', 'Termina con 1 o 2 minutos tranquilos.'],
  ['Súbelo hasta que la rodilla quede casi estirada abajo.', 'Suelta el agarre y baja los hombros.'], 'Muslos y respiración profunda.', {});
X('eliptica', 'Sube agarrando los mangos fijos. Pon los pies completos en los pedales y luego pasa las manos a los mangos que se mueven.',
  ['Empieza con 2 minutos suaves.', 'Empuja con los pies y acompaña con los brazos.', 'Alterna 1 minuto fuerte y 1 minuto suave.', 'Termina con 1 o 2 minutos tranquilos.'],
  ['Apoya solo las manos; el peso va en las piernas.', 'Empuja con todo el pie, no con la punta.'], 'Piernas, glúteos y respiración profunda.', {});
X('remo-erg', 'Sujeta los pies con las correas. Adelanta el asiento con las canillas verticales, los brazos estirados y la espalda recta.',
  ['Empuja primero con las piernas.', 'Cuando estén casi estiradas, inclina el torso apenas atrás.', 'Jala el agarre hacia la parte baja del pecho.', 'Vuelve al revés: brazos, torso y piernas.'],
  ['La mayor parte de la fuerza sale de las piernas: empújalas antes de jalar.', 'Saca pecho y mantén la espalda larga al volver.'], 'Piernas, espalda y respiración.', { resp: 'Bota el aire al empujar y tómalo al volver.', ritmo: 'Rápido al empujar, el doble de lento al volver.' });

/* ---------- calentamiento y estiramiento ---------- */
X('c-marcha', 'De pie, con espacio a los lados.', ['Marcha en el sitio moviendo los brazos.', 'Cada 15 segundos sube un poco más las rodillas.', 'Termina con la respiración algo más rápida.'], [], 'Calor en todo el cuerpo.');
X('c-brazos', 'De pie, pies al ancho de la cadera y brazos estirados a los lados.', ['Haz círculos pequeños hacia adelante y agrándalos poco a poco.', 'A la mitad del tiempo, cambia hacia atrás.', 'Mantén los hombros lejos de las orejas.'], [], 'Hombros sueltos y tibios.');
X('c-gato', 'En cuatro apoyos: manos debajo de los hombros y rodillas debajo de la cadera.', ['Bota el aire, redondea la espalda y lleva el mentón al pecho.', 'Toma aire, baja el ombligo y mira un poco al frente.', 'Pasa de una posición a otra sin detenerte.'], [], 'La espalda se suelta, sin dolor.', { resp: 'Bota el aire al redondear y tómalo al arquear.' });
X('c-piernas', 'De pie, de costado o frente a una pared, con una mano apoyada.', ['Balancea una pierna adelante y atrás, como un péndulo.', 'Mantén el torso quieto y la pierna de apoyo suave.', 'Cambia de pierna a la mitad del tiempo.'], [], 'La cadera se suelta.');
X('c-sentadilla', 'De pie, pies al ancho de los hombros y brazos al frente.', ['Baja en 3 segundos hasta donde estés cómodo.', 'Pausa un segundo.', 'Sube en 2 segundos. Baja un poco más cada vez.'], [], 'Rodillas, cadera y tobillos más sueltos.');
X('c-cadera', 'De pie, con espacio adelante.', ['Da un paso largo y baja la rodilla de atrás cerca del piso.', 'Aprieta el glúteo de atrás y estira los brazos hacia arriba.', 'Respira una vez y cambia de pierna a la mitad del tiempo.'], [], 'Delante de la cadera de la pierna de atrás.');
X('c-oruga', 'De pie, pies al ancho de la cadera.', ['Dobla la cadera y apoya las manos en el piso; dobla las rodillas si hace falta.', 'Camina con las manos hasta la posición de flexión.', 'Aprieta el abdomen un segundo.', 'Camina de vuelta con las manos y ponte de pie.'], [], 'Atrás del muslo, hombros y abdomen.');
X('c-omoplatos', 'Espalda, cabeza y cadera pegadas a la pared, pies a un paso. Brazos en W con el dorso de las manos en la pared.', ['Desliza los brazos hacia arriba sin despegarlos.', 'Para cuando la espalda baja quiera separarse.', 'Baja juntando los omóplatos.'], [], 'Entre los omóplatos y en los hombros.');
X('c-jacks', 'De pie, pies juntos y brazos a los lados.', ['Da un paso al costado y sube los brazos.', 'Vuelve al centro y bájalos.', 'Cambia de lado sin saltar.'], [], 'El pulso sube poco a poco.');
X('e-femoral', 'Sentado con las piernas estiradas. Si la espalda se redondea, siéntate sobre un cojín.', ['Crece y saca pecho.', 'Inclínate desde la cadera, con las manos hacia los pies.', 'Para cuando sientas tensión suave y afloja al botar el aire.'], [], 'Atrás del muslo.');
X('e-cuad', 'De pie, con una mano en la pared.', ['Dobla una rodilla y agarra el pie por detrás.', 'Junta las rodillas y aprieta el glúteo.', 'Cambia de pierna a la mitad del tiempo.'], [], 'Delante del muslo.');
X('e-cadera', 'Una rodilla en el piso sobre una toalla y el otro pie adelante, con la rodilla a 90 grados.', ['Aprieta el glúteo de la pierna de atrás.', 'Empuja la cadera hacia adelante sin arquear la espalda.', 'Sube el brazo del mismo lado. Cambia a la mitad del tiempo.'], [], 'Delante de la cadera de la pierna de atrás.');
X('e-gluteo', 'Boca arriba, rodillas dobladas. Cruza un tobillo sobre la otra rodilla, formando un 4.', ['Agarra el muslo de la pierna de abajo.', 'Acércalo al pecho con la cabeza apoyada en el piso.', 'Cambia de lado a la mitad del tiempo.'], [], 'En el glúteo de la pierna cruzada.');
X('e-pantorrilla', 'De pie frente a una pared, con las manos apoyadas. Un pie adelante y el otro atrás.', ['Estira la rodilla de atrás y pega el talón al piso.', 'Lleva la cadera hacia la pared.', 'Cambia de pierna a la mitad del tiempo.'], [], 'En la pantorrilla de atrás.');
X('e-nino', 'De rodillas, con los dedos gordos juntos y las rodillas abiertas como te sea cómodo.', ['Lleva la cadera hacia los talones.', 'Estira los brazos al frente y apoya la frente.', 'En cada respiración, deja caer un poco más el pecho.'], [], 'A lo largo de la espalda.');
X('e-cobra', 'Boca abajo, manos al lado del pecho y codos pegados. Piernas relajadas.', ['Empuja suave y levanta el pecho.', 'Deja la cadera en el piso y los hombros lejos de las orejas.', 'Baja si molesta la espalda.'], [], 'Delante del abdomen.');
X('e-pecho', 'En el marco de una puerta, con un antebrazo a cada lado.', ['Pon un pie adelante.', 'Lleva el pecho hacia adelante hasta sentir tensión suave.', 'Baja los hombros y respira.'], [], 'Delante del pecho y de los hombros.');
X('e-hombro', 'De pie o sentado, con la espalda recta.', ['Cruza un brazo estirado delante del pecho.', 'Acércalo con el otro brazo, sujetándolo por encima del codo.', 'Cambia de lado a la mitad del tiempo.'], [], 'Atrás del hombro.');

export function explicar(e) {
  const d = D[e.id], p = PATRON[e.slot];
  return { para: p.para, resp: p.resp, ritmo: p.ritmo, ...d };
}
