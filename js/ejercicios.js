// Biblioteca de ejercicios. Todo vive en el celular: no se descarga nada al entrenar.
//
// slot   = patrón de movimiento que el instructor usa para armar rutinas y buscar reemplazos
// eq     = equipo necesario (TODO lo de la lista). Vacío = solo el cuerpo, silla, mesa o pared
// nivel  = 1 principiante, 2 intermedio, 3 avanzado
// evita  = molestias con las que el instructor NO lo propone

export const GRUPOS = {
  piernas:   { n: 'Piernas y glúteos', c: 'rojo' },
  espalda:   { n: 'Espalda',           c: 'azul' },
  pecho:     { n: 'Pecho',             c: 'amarillo' },
  hombros:   { n: 'Hombros',           c: 'verde' },
  brazos:    { n: 'Brazos',            c: 'acero' },
  core:      { n: 'Abdomen',           c: 'negro' },
  cardio:    { n: 'Cardio',            c: 'naranja' },
  movilidad: { n: 'Movilidad',         c: 'acero' },
};

export const EQUIPO = {
  mancuernas: 'Mancuernas',
  banda: 'Banda elástica',
  barraDom: 'Barra de dominadas',
  kettlebell: 'Pesa rusa',
  banco: 'Banco',
  barra: 'Barra y discos',
  rack: 'Rack',
  polea: 'Polea',
  maquina: 'Máquina',
  cardioMaq: 'Máquina de cardio',
};
export const EQUIPO_CASA = ['mancuernas', 'banda', 'barraDom', 'kettlebell', 'banco', 'barra'];

const L = [];
const E = (id, n, g, slot, eq, nivel, anim, sec, pasos, err, tip, x = {}) =>
  L.push({ id, n, g, slot, eq, nivel, anim, sec, pasos, err, tip, evita: [], ...x });

/* ---------- PIERNAS: sentadilla ---------- */
E('sent-silla', 'Sentadilla a la silla', 'piernas', 'sentadilla', [], 1, 'sentSilla', ['Cuádriceps', 'Glúteos'],
  ['Párate delante de una silla, pies al ancho de los hombros.', 'Lleva la cadera atrás y baja hasta rozar el asiento.', 'Empuja el piso con todo el pie y sube.'],
  ['Dejarte caer sobre la silla', 'Juntar las rodillas al subir'], 'Baja en 3 segundos. El control vale más que la velocidad.', { alias: 'ranas' });
E('sentadilla', 'Sentadilla libre', 'piernas', 'sentadilla', [], 1, 'sentadilla', ['Cuádriceps', 'Glúteos'],
  ['Pies al ancho de los hombros, puntas un poco hacia afuera.', 'Toma aire, aprieta el abdomen y baja como si te sentaras.', 'Baja hasta donde mantengas la espalda firme y los talones pegados.', 'Sube botando el aire.'],
  ['Levantar los talones', 'Redondear la espalda baja', 'Dejar que las rodillas se metan hacia adentro'], 'Las rodillas apuntan siempre hacia donde apuntan los pies.', { alias: 'ranas', evita: ['rodilla'] });
E('sent-goblet', 'Sentadilla copa con mancuerna', 'piernas', 'sentadilla', ['mancuernas'], 1, 'goblet', ['Cuádriceps', 'Glúteos', 'Abdomen'],
  ['Sostén una mancuerna vertical pegada al pecho.', 'Baja entre tus caderas con el pecho alto.', 'Los codos rozan la cara interna de las rodillas abajo.', 'Sube empujando el piso.'],
  ['Alejar la mancuerna del cuerpo', 'Inclinar el pecho hacia adelante'], 'Es la mejor forma de aprender a hacer sentadilla con peso.', { evita: ['rodilla'] });
E('sent-kettle', 'Sentadilla copa con pesa rusa', 'piernas', 'sentadilla', ['kettlebell'], 1, 'gobletK', ['Cuádriceps', 'Glúteos', 'Abdomen'],
  ['Agarra la pesa por los lados del asa, pegada al pecho.', 'Baja con el pecho alto y los talones en el piso.', 'Sube empujando con todo el pie.'],
  ['Redondear la espalda', 'Subir primero la cadera'], 'Haz una pausa de un segundo abajo para ganar control.', { evita: ['rodilla'] });
E('sent-mochila', 'Sentadilla con mochila cargada', 'piernas', 'sentadilla', [], 1, 'gobletMoch', ['Cuádriceps', 'Glúteos'],
  ['Carga una mochila con libros o botellas y abrázala contra el pecho.', 'Baja controlando 3 segundos.', 'Sube firme sin despegar los talones.'],
  ['Llevar la mochila mal cerrada', 'Bajar rápido y rebotar'], 'Una botella de 2 litros llena pesa 2 kg: úsala para medir tu progreso.', { evita: ['rodilla'], carga: 'mochila', pref: 1 });
E('sent-barra', 'Sentadilla con barra', 'piernas', 'sentadilla', ['barra', 'rack'], 2, 'sentBarra', ['Cuádriceps', 'Glúteos', 'Espalda baja'],
  ['Apoya la barra sobre los trapecios, nunca sobre el cuello.', 'Toma aire, aprieta el abdomen y saca la barra con dos pasos cortos.', 'Baja cadera y rodillas a la vez hasta que el muslo quede paralelo al piso.', 'Sube empujando el piso; bota el aire al pasar la mitad.'],
  ['No poner los seguros del rack', 'Redondear la espalda baja', 'Levantar los talones'], 'Coloca siempre los seguros a la altura de tu punto más bajo.', { evita: ['rodilla', 'espalda', 'hombro'], alias: 'rack de sentadilla squat' });
E('sent-frontal', 'Sentadilla frontal', 'piernas', 'sentadilla', ['barra', 'rack'], 3, 'sentFrontal', ['Cuádriceps', 'Abdomen'],
  ['Apoya la barra sobre la parte delantera de los hombros, codos altos.', 'Baja con el torso vertical.', 'Sube empujando los codos hacia arriba.'],
  ['Dejar caer los codos', 'Cargar la barra en las muñecas'], 'Si te molestan las muñecas, cruza los brazos sobre la barra.', { evita: ['rodilla', 'muneca', 'espalda'] });
E('prensa', 'Prensa de piernas', 'piernas', 'sentadilla', ['maquina'], 1, 'prensa', ['Cuádriceps', 'Glúteos'],
  ['Apoya toda la espalda y la cadera en el respaldo.', 'Pies al ancho de los hombros, en el centro de la plataforma.', 'Baja hasta que la cadera esté a punto de despegarse.', 'Empuja sin bloquear las rodillas de golpe.'],
  ['Despegar la cadera del asiento', 'Estirar las rodillas con golpe', 'Empujar con las manos en las rodillas'], 'Pies más arriba trabajan más glúteo; más abajo, más cuádriceps.', { alias: 'prensa 45 leg press' });
E('hack', 'Sentadilla en máquina hack', 'piernas', 'sentadilla', ['maquina'], 2, 'hack', ['Cuádriceps', 'Glúteos'],
  ['Espalda pegada al respaldo, hombros bajo las almohadillas.', 'Suelta los seguros y baja controlando.', 'Sube sin despegar la espalda.'],
  ['Juntar las rodillas', 'Bajar sin control'], 'Coloca los seguros de nuevo antes de soltar la máquina.', { evita: ['rodilla'], alias: 'hack squat linear hack' });
E('sent-pared', 'Silla en la pared', 'piernas', 'cuadriceps', [], 1, 'pared', ['Cuádriceps'],
  ['Apoya la espalda en la pared y baja hasta donde estés cómodo.', 'Rodillas encima de los tobillos.', 'Mantén la posición respirando normal.'],
  ['Apoyar las manos en las piernas', 'Aguantar la respiración'], 'Si molesta la rodilla, quédate más arriba.', { seg: 35 });

E('prensa-sentado', 'Prensa de piernas sentado', 'piernas', 'sentadilla', ['maquina'], 1, 'prensaSentado', ['Cuádriceps', 'Glúteos'],
  ['Ajusta el asiento para que las rodillas queden dobladas en ángulo recto.', 'Pies al ancho de la cadera en el centro de la plataforma.', 'Empuja hasta casi estirar las piernas.', 'Vuelve lento sin que las placas choquen.'],
  ['Bloquear las rodillas al estirar', 'Despegar la espalda del respaldo'], 'Es la versión más fácil de controlar: ideal para empezar o volver después de un descanso.', { alias: 'prensa de pierna sentado seated leg press' });

/* ---------- PIERNAS: bisagra de cadera ---------- */
E('puente', 'Puente de glúteos', 'piernas', 'gluteo', [], 1, 'puente', ['Glúteos', 'Isquiotibiales'],
  ['Boca arriba, rodillas dobladas, pies cerca de la cadera.', 'Empuja con los talones y sube la cadera.', 'Aprieta glúteos 2 segundos arriba y baja lento.'],
  ['Arquear la espalda baja', 'Empujar con la punta de los pies'], 'Si lo sientes en la espalda, sube un poco menos y aprieta el abdomen.');
E('puente-una', 'Puente a una pierna', 'piernas', 'gluteo', [], 2, 'puenteUna', ['Glúteos', 'Isquiotibiales'],
  ['Boca arriba, un pie apoyado y la otra pierna estirada.', 'Sube la cadera sin que se tuerza.', 'Baja lento y repite antes de cambiar.'],
  ['Dejar caer un lado de la cadera', 'Subir con impulso'], 'Imagina que llevas un vaso de agua sobre la cadera.', { uni: true });
E('hip-thrust', 'Empuje de cadera con barra', 'piernas', 'gluteo', ['barra', 'banco'], 2, 'hipthrust', ['Glúteos', 'Isquiotibiales'],
  ['Apoya la parte alta de la espalda en el banco y la barra acolchada sobre la cadera.', 'Pies firmes, tibias verticales al subir.', 'Sube hasta que el torso quede paralelo al piso y aprieta glúteos.'],
  ['Arquear la espalda arriba', 'Mirar al techo con el cuello suelto'], 'Mentón hacia el pecho: protege la espalda y activa más el glúteo.', { alias: 'hip thrust' });
E('hip-thrust-m', 'Empuje de cadera con mancuerna', 'piernas', 'gluteo', ['mancuernas'], 1, 'hipthrustM', ['Glúteos', 'Isquiotibiales'],
  ['Espalda alta apoyada en un sofá o banco, mancuerna sobre la cadera.', 'Sube empujando con los talones.', 'Aprieta un segundo arriba y baja controlando.'],
  ['Usar un sofá que se mueve', 'Arquear la espalda baja'], 'Pon una toalla debajo de la mancuerna.', { alias: 'hip thrust' });
E('hip-thrust-maq', 'Empuje de cadera en máquina', 'piernas', 'gluteo', ['maquina'], 1, 'hipthrustMaq', ['Glúteos', 'Isquiotibiales'],
  ['Apoya la parte alta de la espalda en el respaldo.', 'Pon la almohadilla sobre el pliegue de la cadera.', 'Empuja con los talones hasta quedar en línea.', 'Baja controlando.'],
  ['Arquear la espalda arriba', 'Empujar con las puntas'], 'Mismo trabajo que con barra, pero más fácil de preparar y más seguro.', { alias: 'glute drive hip thrust', pref: 1 });
E('gluteo-maq', 'Patada de glúteo en máquina', 'piernas', 'gluteo', ['maquina'], 1, 'gluteoMaq', ['Glúteos', 'Isquiotibiales'],
  ['Apoya el pecho en el cojín y agarra las manijas.', 'Pon el pie de trabajo contra el rodillo.', 'Empuja la pierna hacia atrás hasta estirarla.', 'Vuelve lento, sin soltar la tensión.'],
  ['Arquear la espalda baja', 'Patear con impulso'], 'La pierna de apoyo queda un poco doblada; el glúteo de atrás hace todo el trabajo.', { uni: true, alias: 'glúteo glute kick' });
E('patada-gluteo', 'Patada de glúteo en cuatro apoyos', 'piernas', 'gluteo', [], 1, 'patada', ['Glúteos'],
  ['En cuatro apoyos, manos debajo de los hombros.', 'Lleva un talón hacia el techo con la rodilla doblada.', 'Baja sin apoyar del todo.'],
  ['Arquear la espalda', 'Girar la cadera'], 'El movimiento es corto: solo debe moverse la pierna.', { uni: true, evita: ['muneca'] });
E('abduccion-banda', 'Apertura de pierna con banda', 'piernas', 'gluteo', ['banda'], 1, 'abduccion', ['Glúteo medio'],
  ['De pie, banda en los tobillos, apóyate en una pared.', 'Separa una pierna hacia el lado sin inclinarte.', 'Regresa lento resistiendo la banda.'],
  ['Inclinar el torso', 'Dejar que la banda te jale'], 'Ayuda a que tus rodillas no se metan al hacer sentadillas.', { uni: true });
E('abductora', 'Máquina de abductores', 'piernas', 'gluteo', ['maquina'], 1, 'abductora', ['Glúteo medio'],
  ['Siéntate con la espalda apoyada.', 'Abre las piernas empujando con las rodillas.', 'Cierra lento, sin que choquen las placas.'],
  ['Usar impulso', 'Cerrar de golpe'], 'Haz una pausa de un segundo con las piernas abiertas.', { alias: 'abducción de caderas' });
E('rdl-mancuernas', 'Peso muerto rumano con mancuernas', 'piernas', 'bisagra', ['mancuernas'], 1, 'rdlManc', ['Isquiotibiales', 'Glúteos', 'Espalda baja'],
  ['De pie, mancuernas delante de los muslos.', 'Con rodillas apenas dobladas, lleva la cadera atrás.', 'Baja rozando las piernas hasta sentir el estiramiento atrás del muslo.', 'Sube apretando glúteos.'],
  ['Redondear la espalda', 'Convertirlo en sentadilla doblando mucho las rodillas'], 'Piensa en cerrar la puerta del carro con la cadera.', { evita: ['espalda'] });
E('rdl-barra', 'Peso muerto rumano con barra', 'piernas', 'bisagra', ['barra'], 2, 'rdlBarra', ['Isquiotibiales', 'Glúteos', 'Espalda baja'],
  ['Barra pegada a los muslos, hombros atrás.', 'Lleva la cadera atrás y baja la barra rozando las piernas.', 'Para cuando la espalda quiera doblarse.', 'Vuelve empujando la cadera adelante.'],
  ['Separar la barra del cuerpo', 'Redondear la espalda'], 'La mayoría llega a media canilla: no hace falta tocar el piso.', { evita: ['espalda'] });
E('peso-muerto', 'Peso muerto', 'piernas', 'bisagra', ['barra'], 3, 'pesoMuerto', ['Glúteos', 'Isquiotibiales', 'Espalda'],
  ['Barra encima de la mitad del pie, agárrala por fuera de las rodillas.', 'Pecho alto, espalda firme, brazos estirados.', 'Toma aire, tensa todo y empuja el piso.', 'Termina de pie apretando glúteos y baja controlando.'],
  ['Jalar con la espalda redonda', 'Arrancar con un tirón', 'Alejar la barra de las piernas'], 'Si la espalda se redondea, el peso es demasiado. Bájalo.', { evita: ['espalda', 'rodilla'] });
E('pm-kettle', 'Peso muerto con pesa rusa', 'piernas', 'bisagra', ['kettlebell'], 1, 'pesoMuertoK', ['Glúteos', 'Isquiotibiales'],
  ['Pesa entre los pies, espalda firme.', 'Cadera atrás y agarra el asa.', 'Ponte de pie empujando el piso.'],
  ['Agacharte con la espalda redonda', 'Jalar con los brazos'], 'Los brazos son solo cuerdas: la fuerza sale de la cadera.', { evita: ['espalda'] });
E('swing', 'Balanceo con pesa rusa', 'piernas', 'bisagra', ['kettlebell'], 2, 'swing', ['Glúteos', 'Isquiotibiales', 'Cardio'],
  ['Pesa un paso adelante, cadera atrás, espalda firme.', 'Pásala entre las piernas como una pelota.', 'Empuja la cadera con fuerza; la pesa flota hasta el pecho.'],
  ['Subirla con los hombros', 'Hacer sentadilla en vez de bisagra'], 'El golpe de cadera hace todo el trabajo.', { evita: ['espalda'] });
E('buenos-dias', 'Buenos días sin peso', 'piernas', 'bisagra', [], 1, 'buenosDias', ['Isquiotibiales', 'Espalda baja'],
  ['De pie, manos detrás de la cabeza.', 'Lleva la cadera atrás con la espalda recta.', 'Vuelve apretando los glúteos.'],
  ['Redondear la espalda', 'Bajar mirando al frente forzando el cuello'], 'Ponte a un paso de la pared e intenta tocarla con la cadera.', {});
E('rdl-una', 'Peso muerto a una pierna', 'piernas', 'bisagra', [], 2, 'rdlUna', ['Isquiotibiales', 'Glúteos', 'Equilibrio'],
  ['De pie sobre una pierna, rodilla apenas doblada.', 'Inclina el torso mientras la otra pierna sube atrás.', 'Vuelve sin apoyar el pie si puedes.'],
  ['Abrir la cadera hacia un lado', 'Doblar la espalda'], 'Apóyate con un dedo en la pared hasta dominar el equilibrio.', { uni: true });
E('hiperext', 'Extensión de espalda en banco romano', 'piernas', 'bisagra', ['maquina'], 1, 'hiperext', ['Espalda baja', 'Glúteos'],
  ['Ajusta la almohadilla debajo de la cadera.', 'Baja con la espalda recta.', 'Sube hasta quedar en línea, no más.'],
  ['Arquear demasiado arriba', 'Subir con impulso'], 'Cruza los brazos sobre el pecho; sostén un disco cuando sea fácil.', { evita: ['espalda'], carga: 'corporal' });

E('ext-espalda-maq', 'Extensión de espalda en máquina', 'piernas', 'bisagra', ['maquina'], 1, 'extEspaldaMaq', ['Espalda baja', 'Glúteos'],
  ['Siéntate con el rodillo a la altura de los omóplatos.', 'Cruza los brazos sobre el pecho.', 'Empuja hacia atrás hasta quedar derecho.', 'Vuelve adelante en 3 segundos.'],
  ['Echarte atrás más allá de la línea del cuerpo', 'Usar impulso'], 'Usa poco peso: aquí manda el control, no la carga.', { alias: 'extensión de espalda abdomen y lumbar', evita: ['espalda'] });

E('aductora', 'Máquina de aductores', 'piernas', 'aductor', ['maquina'], 1, 'aductora', ['Aductores'],
  ['Siéntate con la espalda apoyada y las almohadillas por dentro de las rodillas.', 'Cierra las piernas apretando con las rodillas.', 'Abre lento, sin que choquen las placas.'],
  ['Abrir más de lo cómodo', 'Cerrar de golpe'], 'Fortalece el muslo interno, que sostiene la rodilla y la cadera.', { alias: 'aducción de caderas aductor muslo interno' });

/* ---------- PIERNAS: zancada ---------- */
E('zancada-fija', 'Zancada en el sitio', 'piernas', 'zancada', [], 1, 'zancada', ['Cuádriceps', 'Glúteos'],
  ['Da un paso largo y quédate ahí.', 'Baja recto hasta que la rodilla de atrás casi toque el piso.', 'Empuja con el talón de adelante.'],
  ['Pararte como en una cuerda floja', 'Inclinarte hacia adelante'], 'Pies a lo ancho de la cadera, como sobre rieles de tren.', { uni: true, evita: ['rodilla'], alias: 'estocada lunge' });
E('zancada-atras', 'Zancada hacia atrás', 'piernas', 'zancada', [], 1, 'zancada', ['Glúteos', 'Cuádriceps'],
  ['De pie, da un paso largo hacia atrás.', 'Baja la rodilla de atrás cerca del piso.', 'Vuelve empujando con la pierna de adelante.'],
  ['Dar un paso muy corto', 'Impulsarte con la pierna de atrás'], 'Es más amable con las rodillas que la zancada hacia adelante.', { uni: true, alias: 'estocada lunge' });
E('zancada-manc', 'Zancada con mancuernas', 'piernas', 'zancada', ['mancuernas'], 2, 'zancadaManc', ['Cuádriceps', 'Glúteos'],
  ['Mancuernas a los lados, paso largo.', 'Baja recto controlando.', 'Empuja con todo el pie de adelante.'],
  ['Balancear las mancuernas', 'Rebotar la rodilla en el piso'], 'Empieza con la pierna más débil.', { uni: true, evita: ['rodilla'], alias: 'estocada lunge' });
E('bulgara', 'Sentadilla búlgara', 'piernas', 'zancada', [], 2, 'bulgara', ['Cuádriceps', 'Glúteos'],
  ['Empeine de atrás sobre una silla firme o banco.', 'Baja recto con el peso en la pierna de adelante.', 'Sube sin empujar con la de atrás.'],
  ['Ponerte muy cerca de la silla', 'Hundir la rodilla hacia adentro'], 'Apoya la silla contra la pared para que no se mueva.', { uni: true, evita: ['rodilla'] });
E('bulgara-manc', 'Sentadilla búlgara con mancuernas', 'piernas', 'zancada', ['mancuernas'], 3, 'bulgaraManc', ['Cuádriceps', 'Glúteos'],
  ['Empeine de atrás sobre el banco, mancuernas a los lados.', 'Baja controlando hasta el muslo paralelo.', 'Sube empujando con todo el pie.'],
  ['Perder el equilibrio por ir rápido', 'Usar demasiado peso'], 'Inclina un poco el torso para cargar más el glúteo.', { uni: true, evita: ['rodilla'] });
E('subida', 'Subida al escalón', 'piernas', 'zancada', [], 1, 'subida', ['Cuádriceps', 'Glúteos'],
  ['Usa un escalón o cajón firme.', 'Apoya todo el pie y sube sin impulsarte abajo.', 'Baja lento, en 2 o 3 segundos.'],
  ['Saltar con el pie de abajo', 'Usar algo inestable'], 'La altura ideal deja la rodilla a 90 grados o menos.', { uni: true });
E('zancada-lateral', 'Zancada lateral', 'piernas', 'zancada', [], 1, 'lateral', ['Aductores', 'Glúteos'],
  ['Da un paso amplio hacia un lado.', 'Dobla esa rodilla llevando la cadera atrás; la otra queda estirada.', 'Empuja y vuelve al centro.'],
  ['Levantar el talón', 'Doblar la espalda'], 'Trabaja músculos que casi nunca entrenas de frente.', { uni: true, evita: ['rodilla'] });

/* ---------- PIERNAS: aislamiento ---------- */
E('ext-cuad', 'Extensión de cuádriceps', 'piernas', 'cuadriceps', ['maquina'], 1, 'extCuad', ['Cuádriceps'],
  ['Alinea la rodilla con el eje de la máquina.', 'Estira las piernas y aprieta un segundo.', 'Baja en 3 segundos.'],
  ['Patear con impulso', 'Despegar la cadera'], 'Usa peso moderado y buen control.', { evita: ['rodilla'], alias: 'extensión de pierna leg extension' });
E('curl-fem', 'Curl femoral tumbado', 'piernas', 'femoral', ['maquina'], 1, 'curlFem', ['Isquiotibiales'],
  ['La almohadilla va justo encima del talón.', 'Lleva los talones hacia los glúteos.', 'Regresa lento.'],
  ['Levantar la cadera', 'Soltar el peso'], 'Baja más lento de lo que subes.', { alias: 'curl femoral acostado lying leg curl' });
E('curl-desliz', 'Curl femoral deslizante', 'piernas', 'femoral', [], 2, 'curlDesliz', ['Isquiotibiales', 'Glúteos'],
  ['Boca arriba, talones sobre una toalla o medias en piso liso.', 'Sube la cadera y aleja los talones lento.', 'Jálalos de vuelta sin bajar la cadera.'],
  ['Dejar caer la cadera', 'Alejar los pies muy rápido'], 'Si es muy duro, haz solo la parte de alejar los talones.');
E('curl-fem-banda', 'Curl femoral con banda', 'piernas', 'femoral', ['banda'], 1, 'curlFemBanda', ['Isquiotibiales'],
  ['Boca abajo, banda sujeta a algo firme y al tobillo.', 'Dobla la rodilla acercando el talón.', 'Regresa lento.'],
  ['Levantar la cadera', 'Anclar la banda a algo flojo'], 'Revisa la banda antes de usarla: si tiene cortes, cámbiala.');
E('pantorrilla', 'Elevación de talones', 'piernas', 'pantorrilla', [], 1, 'pantorrilla', ['Pantorrillas'],
  ['De pie en el borde de un escalón, sujétate de la pared.', 'Sube lo más alto que puedas.', 'Baja el talón por debajo del escalón.'],
  ['Rebotar', 'Hacer medio recorrido'], 'Pausa de un segundo arriba. Cuando sea fácil, hazlo con una pierna.');
E('pantorrilla-manc', 'Elevación de talones con mancuernas', 'piernas', 'pantorrilla', ['mancuernas'], 1, 'pantorrillaManc', ['Pantorrillas'],
  ['Mancuernas a los lados, puntas sobre un escalón.', 'Sube, aprieta un segundo.', 'Baja estirando bien.'],
  ['Rebotar abajo', 'Doblar las rodillas'], 'El recorrido completo importa más que el peso.');
E('pantorrilla-maq', 'Pantorrillas en máquina', 'piernas', 'pantorrilla', ['maquina'], 1, 'pantorrillaMaq', ['Pantorrillas'],
  ['Puntas sobre la plataforma, talones libres.', 'Sube alto y aprieta.', 'Baja hasta sentir el estiramiento.'],
  ['Rebotar', 'Cargar tanto que no puedas subir completo'], 'Estira 2 segundos abajo en cada repetición.');

E('curl-fem-sentado', 'Curl femoral sentado', 'piernas', 'femoral', ['maquina'], 1, 'curlFemSentado', ['Isquiotibiales'],
  ['Rodilla alineada con el eje de la máquina y el rodillo detrás del tobillo.', 'Baja la almohadilla sobre los muslos para que no se levanten.', 'Lleva los talones hacia abajo y atrás.', 'Vuelve lento.'],
  ['Despegar los muslos del asiento', 'Soltar el peso de golpe'], 'Sentado, el músculo trabaja más estirado: suele dar más resultado que acostado.', { alias: 'seated leg curl curl de pierna', pref: 0.5 });

/* ---------- PECHO ---------- */
E('flex-pared', 'Flexiones en la pared', 'pecho', 'empujeH', [], 1, 'flexPared', ['Pecho', 'Tríceps'],
  ['Manos en la pared a la altura del pecho.', 'Cuerpo recto, acerca el pecho a la pared.', 'Empuja hasta estirar los brazos.'],
  ['Doblar la cadera', 'Abrir los codos en cruz'], 'Mientras más lejos pongas los pies, más difícil se pone.', { alias: 'planchas lagartijas push up', pref: -2 });
E('flex-inclinada', 'Flexiones inclinadas', 'pecho', 'empujeH', [], 1, 'flexMesa', ['Pecho', 'Tríceps', 'Hombros'],
  ['Manos en una mesa firme, banco o escalón.', 'Cuerpo recto de cabeza a talones.', 'Baja el pecho al borde y empuja.'],
  ['Hundir la cadera', 'Usar una mesa que se mueve'], 'Cada semana busca un apoyo más bajo hasta llegar al piso.', { alias: 'planchas lagartijas push up', evita: ['muneca'] });
E('flex-rodillas', 'Flexiones con rodillas apoyadas', 'pecho', 'empujeH', [], 1, 'flexRodillas', ['Pecho', 'Tríceps'],
  ['Rodillas en el piso, cuerpo recto hasta los hombros.', 'Baja con los codos a 45 grados del cuerpo.', 'Empuja el piso.'],
  ['Dejar la cadera atrás', 'Adelantar la cabeza'], 'Aprieta glúteos y abdomen para no quebrar la línea.', { alias: 'planchas lagartijas push up', evita: ['muneca'] });
E('flexiones', 'Flexiones de pecho', 'pecho', 'empujeH', [], 2, 'flexion', ['Pecho', 'Tríceps', 'Abdomen'],
  ['Manos un poco más abiertas que los hombros.', 'Cuerpo recto, abdomen y glúteos firmes.', 'Baja hasta que el pecho quede cerca del piso.', 'Empuja sin hundir la cadera.'],
  ['Abrir los codos en T', 'Hundir la cadera', 'Medio recorrido'], 'Codos a 45 grados: cuida los hombros.', { alias: 'planchas lagartijas push up', evita: ['muneca', 'hombro'] });
E('flex-declinada', 'Flexiones con pies elevados', 'pecho', 'empujeH', [], 3, 'flexDeclinada', ['Pecho superior', 'Hombros'],
  ['Pies sobre una silla firme o banco.', 'Baja con el cuerpo recto.', 'Empuja fuerte.'],
  ['Arquear la espalda', 'Dejar caer la cabeza'], 'Más altura significa más trabajo de hombro.', { alias: 'planchas lagartijas push up', evita: ['muneca', 'hombro'] });
E('flex-mochila', 'Flexiones con mochila', 'pecho', 'empujeH', [], 3, 'flexMochila', ['Pecho', 'Tríceps'],
  ['Mochila cargada y bien ajustada en la espalda alta.', 'Haz la flexión sin perder la línea del cuerpo.', 'Baja en 2 segundos.'],
  ['Mochila suelta que se va a la nuca', 'Perder recorrido por el peso'], 'Sube la carga de a un kilo.', { carga: 'mochila', alias: 'planchas lagartijas push up', evita: ['muneca', 'hombro'] });
E('press-banca', 'Press de banca con barra', 'pecho', 'empujeH', ['barra', 'banco', 'rack'], 2, 'pressBanca', ['Pecho', 'Tríceps', 'Hombros'],
  ['Ojos debajo de la barra, pies firmes en el piso.', 'Junta los omóplatos contra el banco.', 'Baja la barra a la mitad del pecho con control.', 'Empuja hacia arriba y un poco atrás.'],
  ['Rebotar en el pecho', 'Agarre sin el pulgar', 'Levantar la cadera'], 'Pide ayuda o usa seguros cuando vayas pesado.', { evita: ['hombro'], alias: 'banco plano olímpico bench press' });
E('press-manc', 'Press de pecho con mancuernas', 'pecho', 'empujeH', ['mancuernas', 'banco'], 1, 'pressBancaManc', ['Pecho', 'Tríceps', 'Hombros'],
  ['Acostado, mancuernas a los lados del pecho.', 'Empuja juntándolas arriba sin chocarlas.', 'Baja hasta sentir estiramiento, sin dolor.'],
  ['Bajar los codos en T', 'Perder el control al bajar'], 'Para levantarte, lleva las mancuernas a las rodillas primero.', {});
E('press-piso', 'Press de pecho en el piso', 'pecho', 'empujeH', ['mancuernas'], 1, 'pressPiso', ['Pecho', 'Tríceps'],
  ['Acostado en el piso, rodillas dobladas.', 'Baja hasta que los brazos toquen suave el piso.', 'Haz pausa y empuja.'],
  ['Golpear los codos contra el piso', 'Doblar las muñecas'], 'Recorrido corto: ideal si te molestan los hombros.', {});
E('press-inclinado', 'Press inclinado con mancuernas', 'pecho', 'empujeH', ['mancuernas', 'banco'], 2, 'pressInclinado', ['Pecho superior', 'Hombros'],
  ['Banco a 30 grados.', 'Baja las mancuernas a los lados del pecho alto.', 'Empuja hacia arriba y al centro.'],
  ['Poner el banco muy vertical', 'Despegar la espalda baja en exceso'], 'Con más de 45 grados pasa a ser ejercicio de hombro.', { evita: ['hombro'] });
E('press-maq', 'Press de pecho en máquina', 'pecho', 'empujeH', ['maquina'], 1, 'pressMaq', ['Pecho', 'Tríceps'],
  ['Ajusta el asiento: agarres a mitad del pecho.', 'Empuja sin bloquear los codos con golpe.', 'Regresa lento hasta sentir el estiramiento.'],
  ['Hombros encogidos', 'Dejar chocar las placas'], 'Perfecto para aprender a empujar con seguridad.', { alias: 'chest press' });
E('press-banda', 'Press de pecho con banda', 'pecho', 'empujeH', ['banda'], 1, 'pressBanda', ['Pecho', 'Tríceps'],
  ['Pasa la banda por la espalda o ánclala detrás.', 'Empuja al frente hasta estirar los brazos.', 'Vuelve lento.'],
  ['Arquear la espalda', 'Dejar que la banda te regrese'], 'Un pie adelante te da más estabilidad.');
E('aperturas', 'Aperturas con mancuernas', 'pecho', 'apertura', ['mancuernas', 'banco'], 2, 'apertura', ['Pecho'],
  ['Acostado, brazos arriba con codos apenas doblados.', 'Abre en arco hasta la altura del pecho.', 'Cierra como si abrazaras un árbol.'],
  ['Bajar demasiado', 'Usar mucho peso'], 'Peso ligero y mucho control.', { evita: ['hombro'] });
E('cruce-polea', 'Cruce de poleas', 'pecho', 'apertura', ['polea'], 1, 'cruce', ['Pecho'],
  ['Poleas a la altura del hombro, un pie adelante.', 'Junta las manos delante del pecho.', 'Abre lento hasta sentir el estiramiento.'],
  ['Doblar y estirar los codos', 'Echarte hacia adelante'], 'Aprieta un segundo cuando las manos se junten.', { alias: 'poleas dobles crossover' });
E('peck-deck', 'Máquina de aperturas', 'pecho', 'apertura', ['maquina'], 1, 'peckDeck', ['Pecho'],
  ['Espalda apoyada, codos a la altura del pecho.', 'Junta los brazos al frente.', 'Abre lento sin pasarte atrás.'],
  ['Abrir más de lo cómodo', 'Cerrar de golpe'], 'Mantén los hombros abajo y atrás.', { alias: 'pec deck mariposa pectoral fly' });

E('press-inclinado-barra', 'Press inclinado con barra', 'pecho', 'empujeH', ['barra', 'banco'], 2, 'pressInclinadoBarra', ['Pecho superior', 'Hombros', 'Tríceps'],
  ['Acuéstate en el banco inclinado con los ojos debajo de la barra.', 'Agarra la barra un poco más ancho que los hombros.', 'Baja la barra a la parte alta del pecho.', 'Empuja hacia arriba hasta estirar los brazos.'],
  ['Rebotar la barra en el pecho', 'Abrir los codos en cruz', 'Levantar la cadera'], 'Pide ayuda a alguien cuando subas el peso.', { evita: ['hombro'], alias: 'banco inclinado olímpico' });

/* ---------- HOMBROS ---------- */
E('pica', 'Flexiones en pica', 'hombros', 'empujeV', [], 2, 'pica', ['Hombros', 'Tríceps'],
  ['Cadera alta, cuerpo en forma de V invertida.', 'Baja la cabeza hacia el piso entre las manos.', 'Empuja hasta estirar los brazos.'],
  ['Bajar la cadera y hacer una flexión normal', 'Golpear la cabeza'], 'Acerca los pies a las manos para hacerlo más difícil.', { evita: ['muneca', 'hombro'] });
E('press-botellas', 'Press de hombros con botellas', 'hombros', 'empujeV', [], 1, 'pressBotellas', ['Hombros', 'Tríceps'],
  ['Una botella llena en cada mano, a la altura de los hombros.', 'Empuja arriba sin arquear la espalda.', 'Baja en 3 segundos.'],
  ['Arquear la espalda baja', 'Subir con las piernas'], 'Con bidones de 5 u 8 litros avanzas bastante.', { carga: 'mochila' });
E('press-hombro-manc', 'Press de hombros con mancuernas', 'hombros', 'empujeV', ['mancuernas'], 1, 'pressHombro', ['Hombros', 'Tríceps'],
  ['Mancuernas a la altura de las orejas, abdomen firme.', 'Empuja arriba hasta casi estirar los brazos.', 'Baja controlando.'],
  ['Arquear la espalda', 'Encoger los hombros'], 'Sentado con respaldo cuidas más la espalda.', { evita: ['hombro'] });
E('press-militar', 'Press militar con barra', 'hombros', 'empujeV', ['barra'], 2, 'pressMilitar', ['Hombros', 'Tríceps', 'Abdomen'],
  ['Barra en la clavícula, codos un poco adelante.', 'Aprieta glúteos y abdomen.', 'Empuja recto y mete la cabeza al pasar la barra.', 'Baja controlando a la clavícula.'],
  ['Echarte hacia atrás', 'Empujar la barra hacia adelante'], 'Es el levantamiento que más lento sube. Avanza de a poco.', { evita: ['hombro', 'espalda'] });
E('press-hombro-maq', 'Press de hombros en máquina', 'hombros', 'empujeV', ['maquina'], 1, 'pressHombroMaq', ['Hombros', 'Tríceps'],
  ['Agarres a la altura de los hombros, espalda apoyada.', 'Empuja sin encoger los hombros.', 'Baja lento.'],
  ['Asiento muy bajo', 'Bloquear los codos con golpe'], 'Si hay agarre paralelo, úsalo: es más cómodo para el hombro.', { evita: ['hombro'], alias: 'press de hombro shoulder press' });
E('press-banda-h', 'Press de hombros con banda', 'hombros', 'empujeV', ['banda'], 1, 'pressHombroBanda', ['Hombros', 'Tríceps'],
  ['Pisa la banda y lleva las manos a los hombros.', 'Empuja hacia arriba.', 'Baja resistiendo la banda.'],
  ['Arquear la espalda', 'Pisar la banda muy en la punta'], 'Pisa con los dos pies para más resistencia.', { evita: ['hombro'] });
E('elev-lateral', 'Elevaciones laterales', 'hombros', 'lateral', ['mancuernas'], 1, 'elevLateral', ['Hombro lateral'],
  ['Mancuernas a los lados, codos apenas doblados.', 'Sube hasta la altura de los hombros.', 'Baja en 3 segundos.'],
  ['Balancear el cuerpo', 'Subir por encima de los hombros'], 'Guía el movimiento con los codos, no con las manos.');
E('elev-lateral-polea', 'Elevación lateral en polea', 'hombros', 'lateral', ['polea'], 2, 'elevPolea', ['Hombro lateral'],
  ['Polea abajo, agarra con la mano más lejana.', 'Sube hasta la altura del hombro.', 'Baja lento.'],
  ['Girar el torso', 'Usar demasiado peso'], 'La polea mantiene tensión en todo el recorrido.', { uni: true });
E('elev-lateral-casa', 'Elevaciones laterales con botellas', 'hombros', 'lateral', [], 1, 'elevBotellas', ['Hombro lateral'],
  ['Una botella llena en cada mano.', 'Sube hasta la altura de los hombros.', 'Pausa un segundo y baja lento.'],
  ['Balancearte', 'Encoger los hombros'], 'Parece poco peso, pero con pausa arriba se siente.', { carga: 'mochila' });
E('elev-lateral-banda', 'Elevaciones laterales con banda', 'hombros', 'lateral', ['banda'], 1, 'elevBanda', ['Hombro lateral'],
  ['Pisa la banda y agarra los extremos.', 'Sube los brazos hasta la altura de los hombros.', 'Baja resistiendo.'],
  ['Encoger los hombros', 'Bajar de golpe'], 'Cruza la banda para hacerla más dura.');
E('pajaros', 'Elevaciones posteriores con mancuernas', 'hombros', 'posterior', ['mancuernas'], 1, 'pajaros', ['Hombro posterior', 'Espalda alta'],
  ['Inclina el torso con la espalda recta.', 'Abre los brazos hacia los lados.', 'Aprieta los omóplatos y baja lento.'],
  ['Usar impulso', 'Redondear la espalda'], 'Mejora la postura si pasas muchas horas sentado.', { alias: 'pajaros', evita: ['espalda'] });
E('pajaros-maq', 'Aperturas inversas en máquina', 'hombros', 'posterior', ['maquina'], 1, 'pajarosMaq', ['Hombro posterior', 'Espalda alta'],
  ['Siéntate mirando al respaldo, con el pecho apoyado.', 'Agarra las manijas con los brazos al frente.', 'Abre los brazos hacia atrás hasta la línea de los hombros.', 'Vuelve lento.'],
  ['Encoger los hombros', 'Doblar mucho los codos'], 'Es la misma máquina de mariposa pectoral, pero sentado al revés.', { alias: 'mariposa invertida rear delt deltoides posterior' });
E('face-pull', 'Jalón a la cara', 'hombros', 'posterior', ['polea'], 1, 'facePull', ['Hombro posterior', 'Espalda alta'],
  ['Polea a la altura de la cara, con cuerda.', 'Jala hacia la frente abriendo las manos.', 'Aprieta los omóplatos y vuelve lento.'],
  ['Echarte hacia atrás', 'Usar mucho peso'], 'Uno de los mejores ejercicios para hombros sanos.', { alias: 'face pull' });
E('separa-banda', 'Separaciones con banda', 'hombros', 'posterior', ['banda'], 1, 'separaBanda', ['Hombro posterior', 'Espalda alta'],
  ['Banda al frente a la altura del pecho, brazos estirados.', 'Ábrela hasta que toque el pecho.', 'Vuelve lento.'],
  ['Encoger los hombros', 'Doblar los codos'], 'Puedes hacerlo todos los días.');
E('angeles', 'Ángeles en el piso', 'hombros', 'posterior', [], 1, 'angeles', ['Hombro posterior', 'Espalda alta'],
  ['Boca abajo, frente apoyada, brazos estirados adelante.', 'Levanta un poco los brazos y llévalos en arco hasta la cadera.', 'Regresa sin tocar el piso.'],
  ['Levantar mucho la cabeza', 'Ir rápido'], 'Con 8 repeticiones lentas ya se siente fuerte.');

/* ---------- ESPALDA ---------- */
E('remo-mesa', 'Remo invertido en mesa', 'espalda', 'jalonH', [], 2, 'remoInv', ['Dorsales', 'Bíceps'],
  ['Acuéstate debajo de una mesa pesada y firme.', 'Agarra el borde, cuerpo recto.', 'Jala el pecho hacia la mesa y baja lento.'],
  ['Usar una mesa liviana o de vidrio', 'Hundir la cadera'], 'Antes de empezar, prueba que la mesa no se incline. Dobla las rodillas para hacerlo más fácil.', { alias: 'australiana' });
E('remo-toalla', 'Remo con toalla en la puerta', 'espalda', 'jalonH', [], 1, 'remoDePie', ['Dorsales', 'Bíceps'],
  ['Pasa una toalla resistente por las dos manijas de una puerta abierta, pies a los lados del canto.', 'Échate hacia atrás con el cuerpo recto.', 'Jala el pecho hacia la puerta y vuelve lento.'],
  ['Usar una puerta floja', 'Doblar la cadera'], 'Adelanta los pies para más dificultad. Prueba la firmeza de la puerta primero.');
E('remo-mochila', 'Remo con mochila', 'espalda', 'jalonH', [], 1, 'remoMoch', ['Dorsales', 'Bíceps'],
  ['Apoya una mano en una silla, espalda recta.', 'Con la otra mano jala la mochila hacia la cadera.', 'Baja lento hasta estirar el brazo.'],
  ['Girar el torso', 'Jalar hacia el hombro'], 'Lleva el codo hacia el bolsillo de atrás.', { uni: true, carga: 'mochila', pref: 1 });
E('remo-manc', 'Remo con mancuerna a una mano', 'espalda', 'jalonH', ['mancuernas'], 1, 'remoUna', ['Dorsales', 'Bíceps'],
  ['Mano y rodilla apoyadas en un banco o silla.', 'Jala la mancuerna hacia la cadera.', 'Baja estirando bien la espalda.'],
  ['Girar el cuerpo para subir', 'Encoger el hombro'], 'Lleva el codo hacia el bolsillo de atrás.', { uni: true });
E('remo-barra', 'Remo con barra', 'espalda', 'jalonH', ['barra'], 2, 'remoBarra', ['Dorsales', 'Trapecio', 'Bíceps'],
  ['Cadera atrás, torso inclinado unos 45 grados.', 'Jala la barra hacia el ombligo.', 'Baja controlando sin perder la espalda recta.'],
  ['Enderezarte en cada repetición', 'Redondear la espalda'], 'Si tienes que balancearte, baja el peso.', { evita: ['espalda'] });
E('remo-polea', 'Remo sentado en polea', 'espalda', 'jalonH', ['polea'], 1, 'remoSentado', ['Dorsales', 'Trapecio', 'Bíceps'],
  ['Sentado, rodillas un poco dobladas, pecho alto.', 'Jala el agarre hacia el ombligo.', 'Junta los omóplatos y vuelve lento.'],
  ['Balancearte atrás y adelante', 'Encoger los hombros'], 'Primero se mueven los omóplatos, después los codos.');
E('remo-maq', 'Remo en máquina', 'espalda', 'jalonH', ['maquina'], 1, 'remoMaq', ['Dorsales', 'Trapecio', 'Bíceps'],
  ['Pecho apoyado en la almohadilla.', 'Jala llevando los codos atrás.', 'Vuelve lento hasta estirar.'],
  ['Despegar el pecho', 'Usar impulso'], 'Con el pecho apoyado la espalda baja descansa.', { alias: 'remo row' });
E('remo-banda', 'Remo con banda', 'espalda', 'jalonH', ['banda'], 1, 'remoBanda', ['Dorsales', 'Bíceps'],
  ['Sentado, banda alrededor de los pies.', 'Jala los codos hacia atrás.', 'Vuelve lento.'],
  ['Redondear la espalda', 'Dejar que la banda se salga de los pies'], 'Dale una vuelta extra a la banda en los pies para que no se suelte.');
E('dominadas', 'Dominadas', 'espalda', 'jalonV', ['barraDom'], 3, 'dominada', ['Dorsales', 'Bíceps'],
  ['Cuélgate con agarre un poco más ancho que los hombros.', 'Baja los hombros y jala los codos hacia las costillas.', 'Sube hasta pasar la barbilla y baja completo.'],
  ['Balancearte', 'Medio recorrido', 'Encoger los hombros'], 'Si haces más de 10, cuélgate una mochila con peso.', { alias: 'barras pull up', evita: ['hombro'] });
E('dominadas-neg', 'Dominadas negativas', 'espalda', 'jalonV', ['barraDom'], 2, 'dominada', ['Dorsales', 'Bíceps'],
  ['Sube con un salto o una silla hasta pasar la barbilla.', 'Baja lo más lento que puedas, 3 a 5 segundos.', 'Vuelve a subir con ayuda.'],
  ['Soltarte de golpe abajo', 'Saltar sin control'], 'Es el camino más rápido hacia tu primera dominada.', { alias: 'barras pull up', evita: ['hombro'], reps: [3, 6] });
E('dominadas-banda', 'Dominadas con banda de ayuda', 'espalda', 'jalonV', ['barraDom', 'banda'], 1, 'dominadaBanda', ['Dorsales', 'Bíceps'],
  ['Cuelga la banda en la barra y apoya un pie o rodilla.', 'Jala los codos hacia las costillas.', 'Baja lento.'],
  ['Rebotar con la banda', 'Soltar el pie sin sujetarte'], 'Usa bandas más delgadas conforme avances.', { alias: 'barras pull up' });
E('colgarse', 'Colgarse de la barra', 'espalda', 'jalonV', ['barraDom'], 1, 'colgado', ['Agarre', 'Dorsales'],
  ['Cuélgate con los brazos estirados.', 'Baja los hombros, alejándolos de las orejas.', 'Aguanta respirando.'],
  ['Colgarte sin tensión', 'Soltarte saltando desde muy alto'], 'Llegar a 45 segundos te prepara para las dominadas.', { seg: 25, evita: ['hombro'] });
E('jalon-pecho', 'Jalón al pecho', 'espalda', 'jalonV', ['polea'], 1, 'jalon', ['Dorsales', 'Bíceps'],
  ['Muslos firmes bajo las almohadillas.', 'Jala la barra a la parte alta del pecho.', 'Sube lento hasta estirar los brazos.'],
  ['Jalar detrás de la nuca', 'Echarte muy atrás'], 'Piensa en llevar los codos al piso, no las manos.', { alias: 'lat pulldown tracción lateral' });
E('jalon-cerrado', 'Jalón con agarre cerrado', 'espalda', 'jalonV', ['polea'], 1, 'jalon', ['Dorsales', 'Bíceps'],
  ['Usa el agarre en V, pecho alto.', 'Jala hacia la parte alta del pecho.', 'Vuelve lento estirando.'],
  ['Balancear el torso', 'Cortar el recorrido arriba'], 'Suele ser el agarre más cómodo para los hombros.');
E('pullover-polea', 'Jalón con brazos estirados', 'espalda', 'jalonV', ['polea'], 1, 'pullPolea', ['Dorsales', 'Tríceps'],
  ['De pie frente a la polea alta, torso un poco inclinado.', 'Con los brazos casi estirados, lleva la barra a los muslos.', 'Sube lento hasta la altura de la frente.'],
  ['Doblar los codos', 'Balancear el torso'], 'Trabaja los lados de la espalda sin cansar los bíceps.', { alias: 'pullover en polea straight arm pulldown jalon brazos rectos' });
E('jalon-banda', 'Jalón con banda', 'espalda', 'jalonV', ['banda'], 1, 'jalonBanda', ['Dorsales', 'Bíceps'],
  ['Ancla la banda en lo alto de una puerta bien cerrada.', 'De rodillas o sentado, jala hacia el pecho.', 'Sube lento.'],
  ['Anclaje flojo', 'Encoger los hombros'], 'Jala la puerta hacia su marco, para que no pueda abrirse.');
E('jalon-piso', 'Jalón en el piso con toalla', 'espalda', 'jalonV', [], 1, 'jalonPiso', ['Dorsales', 'Espalda baja'],
  ['Boca abajo, sostén una toalla tensa con los brazos adelante.', 'Levanta apenas el pecho y jala la toalla hacia la clavícula.', 'Estira los brazos de nuevo manteniendo la tensión.'],
  ['Levantar demasiado el pecho', 'Soltar la tensión de la toalla'], 'Tira de los extremos de la toalla como si quisieras romperla.');
E('superman', 'Superman', 'espalda', 'jalonV', [], 1, 'superman', ['Espalda baja', 'Glúteos'],
  ['Boca abajo, brazos estirados adelante.', 'Levanta pecho y piernas a la vez.', 'Aguanta 2 segundos y baja suave.'],
  ['Tirar la cabeza hacia atrás', 'Subir con impulso'], 'Mira el piso: el cuello va en línea con la espalda.', { evita: ['espalda'] });

E('dominadas-asistida', 'Dominadas en máquina asistida', 'espalda', 'jalonV', ['maquina'], 1, 'dominadaAsist', ['Dorsales', 'Bíceps'],
  ['Elige el peso de ayuda: más peso es más ayuda.', 'Sube, agarra las manijas de arriba y apoya las rodillas en la almohadilla.', 'Jala hasta que la barbilla pase las manos.', 'Baja lento hasta estirar los brazos.'],
  ['Bajar de golpe', 'Encoger los hombros'], 'Cada semana quita un poco de ayuda: así llegas a la dominada libre.', { alias: 'ascenso asistido pull up', pref: 1 });

/* ---------- BRAZOS ---------- */
E('curl-manc', 'Curl de bíceps con mancuernas', 'brazos', 'biceps', ['mancuernas'], 1, 'curl', ['Bíceps'],
  ['De pie, codos pegados al cuerpo.', 'Sube girando las palmas hacia arriba.', 'Baja en 3 segundos.'],
  ['Balancear la espalda', 'Adelantar los codos'], 'Si te balanceas, baja el peso.');
E('curl-martillo', 'Curl martillo', 'brazos', 'biceps', ['mancuernas'], 1, 'curl', ['Bíceps', 'Antebrazo'],
  ['Palmas mirándose, codos pegados.', 'Sube sin girar las muñecas.', 'Baja lento.'],
  ['Usar impulso', 'Mover los codos'], 'Da grosor al brazo y cuida las muñecas.');
E('curl-barra', 'Curl con barra', 'brazos', 'biceps', ['barra'], 2, 'curlBarra', ['Bíceps'],
  ['Agarre al ancho de los hombros.', 'Sube sin mover los codos.', 'Baja completo y lento.'],
  ['Echar la espalda atrás', 'Medio recorrido'], 'La barra en zigzag (Z) es más cómoda para las muñecas.', { evita: ['muneca'] });
E('curl-polea', 'Curl en polea', 'brazos', 'biceps', ['polea'], 1, 'curlPolea', ['Bíceps'],
  ['Polea abajo, codos pegados al cuerpo.', 'Sube y aprieta un segundo.', 'Baja resistiendo.'],
  ['Echarte atrás', 'Adelantar los codos'], 'Buena opción para terminar la sesión.');
E('curl-inclinado', 'Curl en banco inclinado', 'brazos', 'biceps', ['mancuernas', 'banco'], 1, 'curlInclinado', ['Bíceps'],
  ['Banco a unos 45 grados, espalda y cabeza apoyadas.', 'Deja colgar los brazos con las palmas hacia adelante.', 'Sube las mancuernas sin mover los codos.', 'Baja en 3 segundos hasta estirar.'],
  ['Adelantar los codos al subir', 'Despegar los hombros del banco'], 'Usa menos peso que de pie: aquí el bíceps trabaja estirado.', { alias: 'incline curl curl inclinado' });
E('curl-maq', 'Curl de bíceps en máquina', 'brazos', 'biceps', ['maquina'], 1, 'curlMaq', ['Bíceps'],
  ['Ajusta el asiento para que los codos queden en el borde del cojín.', 'Apoya la parte de atrás de los brazos.', 'Sube las manijas doblando los codos.', 'Baja lento hasta casi estirar.'],
  ['Despegar los codos del cojín', 'Soltar el peso al bajar'], 'Con el brazo apoyado no puedes hacer trampa con la espalda.', { alias: 'biceps curl' });
E('curl-banda', 'Curl con banda', 'brazos', 'biceps', ['banda'], 1, 'curlBanda', ['Bíceps'],
  ['Pisa la banda con ambos pies.', 'Sube sin mover los codos.', 'Baja lento.'],
  ['Soltar la banda al bajar', 'Mover los hombros'], 'Separa más los pies para aumentar la resistencia.');
E('curl-mochila', 'Curl con mochila', 'brazos', 'biceps', [], 1, 'curlMoch', ['Bíceps'],
  ['Sostén la mochila cargada del asa con ambas manos.', 'Sube con los codos pegados.', 'Baja en 3 segundos.'],
  ['Balancearte', 'Doblar las muñecas'], 'También sirve un bidón con agua.', { carga: 'mochila' });
E('fondos-silla', 'Fondos en silla', 'brazos', 'triceps', [], 1, 'fondosSilla', ['Tríceps', 'Hombros'],
  ['Manos en el borde de una silla apoyada en la pared.', 'Baja doblando los codos hacia atrás, no más de 90 grados.', 'Empuja hasta estirar.'],
  ['Alejar la cadera de la silla', 'Bajar demasiado'], 'Con rodillas dobladas es más fácil.', { evita: ['hombro', 'muneca'] });
E('flex-diamante', 'Flexiones diamante', 'brazos', 'triceps', [], 2, 'flexion', ['Tríceps', 'Pecho'],
  ['Manos juntas debajo del pecho formando un diamante.', 'Baja con los codos cerca del cuerpo.', 'Empuja sin perder la línea.'],
  ['Abrir los codos', 'Hundir la cadera'], 'Hazlas con rodillas apoyadas si todavía no te salen.', { evita: ['muneca', 'hombro'] });
E('flex-cerrada-mesa', 'Flexión cerrada en mesa', 'brazos', 'triceps', [], 1, 'flexMesa', ['Tríceps', 'Pecho'],
  ['Manos juntas en el borde de una mesa firme.', 'Baja con los codos pegados al cuerpo.', 'Empuja hasta estirar los brazos.'],
  ['Abrir los codos', 'Doblar la cadera'], 'Mientras más bajo el apoyo, más difícil.', {});
E('ext-triceps', 'Extensión de tríceps sobre la cabeza', 'brazos', 'triceps', ['mancuernas'], 1, 'triceps', ['Tríceps'],
  ['Una mancuerna con ambas manos sobre la cabeza.', 'Baja detrás de la nuca doblando los codos.', 'Estira hacia el techo.'],
  ['Abrir mucho los codos', 'Arquear la espalda'], 'Aprieta el abdomen durante toda la serie.', { evita: ['hombro'] });
E('patada-triceps', 'Patada de tríceps', 'brazos', 'triceps', ['mancuernas'], 1, 'patadaTri', ['Tríceps'],
  ['Torso inclinado, codo alto pegado al cuerpo.', 'Estira el brazo hacia atrás.', 'Aprieta un segundo y vuelve.'],
  ['Bajar el codo', 'Balancear la mancuerna'], 'Poco peso y pausa arriba.');
E('triceps-polea', 'Extensión de tríceps en polea', 'brazos', 'triceps', ['polea'], 1, 'triPolea', ['Tríceps'],
  ['Codos pegados al cuerpo.', 'Empuja hacia abajo hasta estirar los brazos.', 'Sube lento hasta la altura del pecho.'],
  ['Separar los codos', 'Empujar con el cuerpo'], 'Con cuerda, separa las manos al final.', { alias: 'polea con cuerda' });
E('triceps-polea-alta', 'Tríceps en polea sobre la cabeza', 'brazos', 'triceps', ['polea'], 1, 'triPoleaAlta', ['Tríceps'],
  ['De espaldas a la polea alta, cuerda detrás de la cabeza.', 'Codos cerca de las orejas, apuntando al frente.', 'Estira los brazos hacia arriba y adelante.', 'Vuelve lento hasta sentir estiramiento.'],
  ['Abrir mucho los codos', 'Arquear la espalda'], 'Con los brazos arriba trabaja más la parte larga del tríceps.', { evita: ['hombro'], alias: 'overhead triceps extension polea alta cuerda' });
E('triceps-maq', 'Press de tríceps en máquina', 'brazos', 'triceps', ['maquina'], 1, 'triMaq', ['Tríceps'],
  ['Siéntate con la espalda pegada al respaldo.', 'Agarra las manijas a los lados con los codos doblados.', 'Empuja hacia abajo hasta estirar los brazos.', 'Sube lento hasta que el codo quede en ángulo recto.'],
  ['Separar la espalda del respaldo', 'Abrir los codos hacia afuera'], 'Los codos van pegados al cuerpo, como rieles.', { alias: 'press de tríceps triceps press fondos sentado fondos en máquina' });
E('triceps-banda', 'Extensión de tríceps con banda', 'brazos', 'triceps', ['banda'], 1, 'triBanda', ['Tríceps'],
  ['Ancla la banda arriba, codos pegados.', 'Empuja hacia abajo hasta estirar.', 'Sube lento.'],
  ['Mover los codos', 'Anclaje flojo'], 'Retrocede un paso para más tensión.');
E('fondos-par', 'Fondos en paralelas', 'brazos', 'triceps', ['maquina'], 3, 'fondosPar', ['Tríceps', 'Pecho'],
  ['Súbete con los brazos estirados y hombros abajo.', 'Baja hasta doblar los codos a 90 grados.', 'Empuja hasta estirar.'],
  ['Bajar demasiado', 'Encoger los hombros'], 'Inclínate adelante para trabajar más el pecho.', { evita: ['hombro'], carga: 'corporal' });

E('fondos-asistidos', 'Fondos en máquina asistida', 'brazos', 'triceps', ['maquina'], 1, 'fondosAsist', ['Tríceps', 'Pecho'],
  ['Elige el peso de ayuda: más peso es más ayuda.', 'Agarra las paralelas y apoya las rodillas en la almohadilla.', 'Baja hasta doblar los codos a 90 grados.', 'Empuja hasta estirar los brazos.'],
  ['Bajar demasiado', 'Encoger los hombros'], 'Cuerpo derecho trabaja más el tríceps; inclinado, más el pecho.', { evita: ['hombro'], alias: 'descenso asistido dip' });

/* ---------- ABDOMEN ---------- */
E('plancha', 'Plancha abdominal', 'core', 'core', [], 1, 'plancha', ['Abdomen', 'Hombros'],
  ['Antebrazos en el piso, codos debajo de los hombros.', 'Cuerpo recto: aprieta abdomen y glúteos.', 'Respira sin perder la posición.'],
  ['Hundir la cadera', 'Subir mucho la cadera', 'Aguantar la respiración'], '30 segundos bien hechos valen más que 2 minutos flojos.', { seg: 30, alias: 'isometrica plank' });
E('plancha-lateral', 'Plancha lateral', 'core', 'core', [], 2, 'planchaLateral', ['Oblicuos', 'Hombros'],
  ['De lado, codo debajo del hombro.', 'Sube la cadera hasta formar una línea.', 'Aguanta y cambia de lado.'],
  ['Dejar caer la cadera', 'Girar el pecho al piso'], 'Con la rodilla de abajo apoyada es más fácil.', { seg: 25, uni: true, evita: ['hombro'] });
E('bicho', 'Bicho muerto', 'core', 'core', [], 1, 'bicho', ['Abdomen profundo'],
  ['Boca arriba, brazos al techo y rodillas a 90 grados.', 'Pega la espalda baja al piso.', 'Estira el brazo y la pierna contraria; vuelve y alterna.'],
  ['Despegar la espalda baja', 'Ir rápido'], 'El mejor ejercicio de abdomen si te molesta la espalda.', { alias: 'dead bug' });
E('perro-pajaro', 'Perro de caza', 'core', 'core', [], 1, 'birddog', ['Abdomen', 'Espalda baja', 'Glúteos'],
  ['En cuatro apoyos, espalda plana.', 'Estira un brazo y la pierna contraria.', 'Aguanta 2 segundos y alterna.'],
  ['Arquear la espalda', 'Girar la cadera'], 'Imagina una taza de café sobre tu espalda.', { alias: 'bird dog', evita: ['muneca'] });
E('crunch', 'Abdominales cortos', 'core', 'core', [], 1, 'crunch', ['Abdomen'],
  ['Boca arriba, rodillas dobladas, manos en las sienes.', 'Despega los omóplatos botando el aire.', 'Baja lento sin soltar la tensión.'],
  ['Jalar el cuello', 'Subir todo el torso'], 'Sube poco: acerca las costillas a la cadera.', { evita: ['espalda'], alias: 'crunch' });
E('bicicleta-abd', 'Abdominales bicicleta', 'core', 'core', [], 2, 'bicicletaAbd', ['Oblicuos', 'Abdomen'],
  ['Boca arriba, manos en las sienes, piernas elevadas.', 'Lleva un codo hacia la rodilla contraria.', 'Alterna lento, estirando la otra pierna.'],
  ['Ir muy rápido', 'Jalar el cuello'], 'Gira desde las costillas, no desde los codos.', { evita: ['espalda'] });
E('elev-piernas', 'Elevación de piernas acostado', 'core', 'core', [], 2, 'elevPiernas', ['Abdomen bajo'],
  ['Boca arriba, manos debajo de la cadera.', 'Sube las piernas hasta la vertical.', 'Baja lento hasta donde la espalda siga pegada.'],
  ['Arquear la espalda baja', 'Dejar caer las piernas'], 'Dobla un poco las rodillas si la espalda se despega.', { evita: ['espalda'] });
E('rodillas-colgado', 'Elevación de rodillas colgado', 'core', 'core', ['barraDom'], 2, 'rodillasColgado', ['Abdomen bajo', 'Agarre'],
  ['Cuélgate con los hombros activos.', 'Sube las rodillas hacia el pecho.', 'Baja lento sin balancearte.'],
  ['Balancearte', 'Subir con impulso'], 'Cuando sea fácil, hazlo con piernas estiradas.', { evita: ['hombro'] });
E('rueda', 'Rueda abdominal o toalla deslizante', 'core', 'core', [], 3, 'rueda', ['Abdomen', 'Dorsales'],
  ['De rodillas, manos en la rueda o en una toalla sobre piso liso.', 'Avanza lento con el abdomen apretado.', 'Vuelve jalando con el abdomen.'],
  ['Hundir la espalda baja', 'Ir más lejos de lo que controlas'], 'Practica frente a una pared para limitar el recorrido.', { evita: ['espalda', 'hombro', 'muneca'] });
E('pallof', 'Press Pallof', 'core', 'core', ['polea'], 1, 'pallof', ['Oblicuos', 'Abdomen'],
  ['De lado a la polea, agarre en el pecho.', 'Empuja al frente y aguanta 2 segundos.', 'Vuelve sin dejar que te gire.'],
  ['Girar el torso', 'Aguantar la respiración'], 'Tu trabajo es no dejarte girar.', { uni: true });
E('pallof-banda', 'Press Pallof con banda', 'core', 'core', ['banda'], 1, 'pallofBanda', ['Oblicuos', 'Abdomen'],
  ['Banda anclada a un lado, manos en el pecho.', 'Empuja al frente y aguanta 2 segundos.', 'Vuelve sin girar.'],
  ['Girar la cadera', 'Anclaje flojo'], 'Aléjate un paso para hacerlo más duro.', { uni: true });
E('crunch-polea', 'Abdominal en polea', 'core', 'core', ['polea'], 2, 'crunchPolea', ['Abdomen'],
  ['De rodillas, cuerda junto a la cabeza.', 'Enrolla el torso llevando los codos a los muslos.', 'Sube lento.'],
  ['Bajar solo con la cadera', 'Jalar con los brazos'], 'Piensa en enrollarte como una alfombra.', { evita: ['espalda'] });
E('giros-rusos', 'Giros rusos', 'core', 'core', [], 2, 'giros', ['Oblicuos'],
  ['Sentado, torso inclinado atrás, espalda recta.', 'Gira llevando las manos a un lado.', 'Alterna de forma controlada.'],
  ['Redondear la espalda', 'Mover solo los brazos'], 'Talones en el piso si recién empiezas.', { evita: ['espalda'] });
E('caminata-granjero', 'Caminata del granjero', 'core', 'core', ['mancuernas'], 1, 'granjero', ['Agarre', 'Abdomen', 'Trapecio'],
  ['Una mancuerna pesada en cada mano.', 'Camina erguido con pasos cortos.', 'Apoya las pesas con la espalda recta al terminar.'],
  ['Encorvarte', 'Balancear las pesas'], 'Fortalece el agarre para todo lo demás.', { seg: 40 });

E('rodillas-silla', 'Elevación de rodillas en silla', 'core', 'core', ['maquina'], 1, 'rodillasSilla', ['Abdomen bajo'],
  ['Apoya los antebrazos y pega la espalda al respaldo.', 'Sube las rodillas hacia el pecho.', 'Baja lento sin balancearte.'],
  ['Balancear las piernas', 'Despegar la espalda'], 'Más fácil que colgado porque los brazos descansan.', { carga: 'corporal', alias: 'silla romana captain chair' });

/* ---------- CARDIO ---------- */
E('jacks', 'Saltos de tijera', 'cardio', 'cardio', [], 1, 'jack', ['Todo el cuerpo'],
  ['Salta abriendo piernas y brazos.', 'Vuelve al centro con otro salto.', 'Cae suave con las rodillas blandas.'],
  ['Caer con las piernas rígidas', 'Aguantar la respiración'], 'Sin impacto: abre una pierna a la vez, sin saltar.', { seg: 30, evita: ['rodilla'], alias: 'jumping jacks' });
E('marcha', 'Marcha con rodillas altas', 'cardio', 'cardio', [], 1, 'rodillas', ['Piernas', 'Abdomen'],
  ['De pie, marcha levantando las rodillas.', 'Acompaña con los brazos.', 'Mantén el pecho alto.'],
  ['Encorvarte', 'Pisar fuerte'], 'Es silenciosa: ideal si vives en departamento.', { seg: 40 });
E('rodillas-altas', 'Carrera en el sitio', 'cardio', 'cardio', [], 2, 'rodillas', ['Piernas', 'Abdomen'],
  ['Corre en el sitio llevando las rodillas a la cadera.', 'Apoya la punta del pie.', 'Mueve los brazos con ritmo.'],
  ['Echarte hacia atrás', 'Caer sobre el talón'], 'Elige un ritmo que puedas sostener todo el intervalo.', { seg: 30, evita: ['rodilla'] });
E('escaladores', 'Escaladores', 'cardio', 'cardio', [], 2, 'escalador', ['Abdomen', 'Hombros'],
  ['Posición de flexión, brazos estirados.', 'Lleva una rodilla al pecho y cambia rápido.', 'Cadera baja y estable.'],
  ['Subir la cadera', 'Rebotar'], 'Hazlo lento con buena forma antes de acelerar.', { seg: 30, evita: ['muneca', 'hombro'], alias: 'mountain climbers' });
E('burpees', 'Burpees', 'cardio', 'cardio', [], 3, 'burpee', ['Todo el cuerpo'],
  ['Baja y apoya las manos.', 'Lleva los pies atrás hasta la posición de flexión.', 'Trae los pies y salta con los brazos arriba.'],
  ['Hundir la cadera', 'Caer con las rodillas rígidas'], 'Versión suave: camina los pies atrás y no saltes.', { seg: 30, evita: ['rodilla', 'muneca', 'espalda', 'hombro'] });
E('sent-salto', 'Sentadilla con salto', 'cardio', 'cardio', [], 2, 'sentSalto', ['Cuádriceps', 'Glúteos'],
  ['Baja a media sentadilla.', 'Salta con fuerza.', 'Cae suave y vuelve a bajar.'],
  ['Caer ruidoso', 'Juntar las rodillas'], 'Si tu caída hace ruido, baja la intensidad.', { seg: 25, evita: ['rodilla', 'espalda'] });
E('boxeo', 'Boxeo de sombra', 'cardio', 'cardio', [], 1, 'boxeo', ['Hombros', 'Abdomen'],
  ['Guardia arriba, un pie adelante.', 'Lanza golpes girando la cadera.', 'Muévete sin cruzar los pies.'],
  ['Estirar el codo de golpe', 'Bajar las manos'], 'Combina: recto, recto, gancho.', { seg: 45 });
E('cuerda', 'Saltar la cuerda', 'cardio', 'cardio', [], 2, 'cuerda', ['Pantorrillas', 'Hombros'],
  ['Saltos bajos, con la punta de los pies.', 'Gira la cuerda con las muñecas.', 'Mira al frente.'],
  ['Saltar muy alto', 'Girar con los hombros'], '¿Sin cuerda? Haz el mismo movimiento sin ella.', { seg: 40, evita: ['rodilla'], alias: 'soga' });
E('caminadora', 'Caminata inclinada en caminadora', 'cardio', 'cardio', ['cardioMaq'], 1, 'caminar', ['Glúteos', 'Cardio'],
  ['Inclinación de 5 a 10 %, velocidad 4 a 5.5 km/h.', 'Camina erguido.', 'Evita agarrarte de las barandas.'],
  ['Colgarte de las barandas', 'Bajarte con la faja en marcha'], 'Debes poder hablar en frases cortas.', { seg: 480, unaSerie: true, alias: 'trotadora cinta treadmill' });
E('bici', 'Bicicleta estática', 'cardio', 'cardio', ['cardioMaq'], 1, 'bici', ['Cuádriceps', 'Cardio'],
  ['Asiento a la altura de la cadera.', 'Pedalea a ritmo constante.', 'Alterna 1 minuto fuerte y 1 suave.'],
  ['Asiento muy bajo', 'Encoger los hombros'], 'La mejor opción si te molestan las rodillas.', { seg: 480, unaSerie: true });
E('remo-erg', 'Máquina de remo', 'cardio', 'cardio', ['cardioMaq'], 2, 'remoErg', ['Espalda', 'Piernas', 'Cardio'],
  ['Empuja primero con las piernas.', 'Luego inclina el torso y jala al abdomen.', 'Vuelve en orden: brazos, torso, piernas.'],
  ['Jalar solo con los brazos', 'Redondear la espalda'], 'Busca entre 20 y 24 remadas por minuto.', { seg: 420, unaSerie: true, evita: ['espalda'] });

E('eliptica', 'Elíptica', 'cardio', 'cardio', ['cardioMaq'], 1, 'eliptica', ['Piernas', 'Cardio'],
  ['Sube con las manos en los mangos y los pies completos en los pedales.', 'Pedalea empujando y jalando los mangos a la vez.', 'Alterna 1 minuto fuerte y 1 suave.'],
  ['Apoyarte con todo el peso en los mangos', 'Levantar los talones'], 'No tiene impacto: cuida rodillas y espalda.', { seg: 480, unaSerie: true });

/* ---------- CALENTAMIENTO ---------- */
const M = (id, n, slot, anim, seg, pasos, tip, x = {}) =>
  E(id, n, 'movilidad', slot, [], 1, anim, [], pasos, [], tip, { seg, ...x });

M('c-marcha', 'Marcha suave', 'calentar', 'rodillas', 45, ['Marcha en el sitio moviendo los brazos.', 'Sube el ritmo poco a poco.'], 'Busca entrar en calor, no cansarte.', { zona: 'todo' });
M('c-brazos', 'Círculos de brazos', 'calentar', 'circulos', 30, ['Círculos grandes hacia adelante 15 segundos.', 'Luego hacia atrás 15 segundos.'], 'Empieza chico y agranda el círculo.', { sec: ['Hombros'], zona: 'arriba' });
M('c-gato', 'Gato y vaca', 'calentar', 'gato', 30, ['En cuatro apoyos, redondea la espalda botando el aire.', 'Luego arquéala suave tomando aire.'], 'Muévete al ritmo de tu respiración.', { sec: ['Espalda'], zona: 'todo' });
M('c-piernas', 'Balanceo de piernas', 'calentar', 'balanceo', 30, ['Apóyate en una pared.', 'Balancea una pierna adelante y atrás; cambia a la mitad.'], 'Sin forzar la altura.', { sec: ['Cadera'], zona: 'abajo' });
M('c-sentadilla', 'Sentadillas lentas', 'calentar', 'sentadilla', 30, ['Baja hasta donde te sea cómodo.', 'Sube lento, sin peso.'], 'Baja un poco más en cada repetición.', { sec: ['Cuádriceps'], zona: 'abajo' });
M('c-cadera', 'Zancada con apertura', 'calentar', 'flexorCadera', 40, ['Da un paso largo y baja la cadera.', 'Estira el brazo hacia arriba; cambia a la mitad.'], 'Abre cadera y espalda a la vez.', { sec: ['Cadera'], zona: 'abajo' });
M('c-oruga', 'Caminata de manos', 'calentar', 'oruga', 40, ['Dóblate y camina con las manos hasta la posición de flexión.', 'Camina de vuelta con las manos y ponte de pie.'], 'Dobla las rodillas si no llegas al piso.', { sec: ['Isquiotibiales'], zona: 'arriba', evita: ['muneca', 'espalda'] });
M('c-omoplatos', 'Deslizamiento de brazos en pared', 'calentar', 'omoplatos', 30, ['Espalda en la pared, brazos en forma de W.', 'Deslízalos hacia arriba y baja.'], 'Intenta no despegar la espalda baja.', { sec: ['Espalda alta'], zona: 'arriba' });
M('c-jacks', 'Pasos laterales con brazos', 'calentar', 'pasoLateral', 40, ['Abre un pie y sube los brazos.', 'Vuelve y cambia de lado, sin saltar.'], 'Termina con la respiración un poco acelerada.', { sec: ['Glúteo medio'], zona: 'todo' });

/* ---------- ESTIRAMIENTOS ---------- */
M('e-femoral', 'Estiramiento de isquiotibiales', 'estirar', 'estFemoral', 40, ['Sentado con las piernas estiradas.', 'Inclínate desde la cadera con la espalda larga.'], 'Tensión suave, nunca dolor.', { sec: ['Isquiotibiales'], zona: 'abajo' });
M('e-cuad', 'Estiramiento de cuádriceps', 'estirar', 'estCuad', 40, ['De pie, lleva un talón al glúteo.', 'Cambia de pierna a la mitad.'], 'Apóyate en la pared. Rodillas juntas.', { sec: ['Cuádriceps'], zona: 'abajo', evita: ['rodilla'] });
M('e-cadera', 'Estiramiento de cadera', 'estirar', 'flexorCadera', 40, ['Una rodilla en el piso, la otra adelante.', 'Aprieta el glúteo y empuja la cadera adelante. Cambia a la mitad.'], 'Muy útil si trabajas sentado.', { sec: ['Cadera'], zona: 'abajo' });
M('e-gluteo', 'Estiramiento de glúteo', 'estirar', 'estGluteo', 40, ['Boca arriba, cruza un tobillo sobre la otra rodilla.', 'Acerca la pierna al pecho. Cambia a la mitad.'], 'Relaja los hombros en el piso.', { sec: ['Glúteos'], zona: 'abajo' });
M('e-pantorrilla', 'Estiramiento de pantorrilla', 'estirar', 'estPantorrilla', 40, ['Manos en la pared, una pierna atrás.', 'Talón pegado al piso. Cambia a la mitad.'], 'La pierna de atrás va estirada.', { sec: ['Pantorrillas'], zona: 'abajo' });
M('e-nino', 'Postura del niño', 'estirar', 'nino', 40, ['De rodillas, siéntate sobre los talones.', 'Estira los brazos adelante y respira hondo.'], 'Bota el aire más largo de lo que lo tomas.', { sec: ['Espalda'], zona: 'todo' });
M('e-cobra', 'Cobra suave', 'estirar', 'cobra', 30, ['Boca abajo, manos junto al pecho.', 'Sube el pecho sin levantar la cadera.'], 'Sube solo hasta donde la espalda esté cómoda.', { sec: ['Abdomen'], zona: 'todo', evita: ['espalda'] });
M('e-pecho', 'Estiramiento de pecho', 'estirar', 'estPecho', 40, ['Antebrazos en el marco de una puerta.', 'Da un paso adelante hasta sentir el pecho.'], 'Compensa las horas de celular y computadora.', { sec: ['Pecho'], zona: 'arriba' });
M('e-hombro', 'Estiramiento de hombro', 'estirar', 'estHombro', 40, ['Cruza un brazo frente al pecho.', 'Acércalo con el otro brazo. Cambia a la mitad.'], 'Mantén el hombro abajo.', { sec: ['Hombros'], zona: 'arriba' });

export const EJERCICIOS = L;
export const POR_ID = Object.fromEntries(L.map(e => [e.id, e]));

// Ejercicios que usan una sola pesa. En los demás con mancuernas se anota el peso de cada una.
const UNA = ['sent-goblet', 'sent-kettle', 'hip-thrust-m', 'pm-kettle', 'swing', 'remo-manc', 'ext-triceps'];
export const pesas = e => tipoCarga(e) === 'mancuernas' && !UNA.includes(e.id) ? 2 : 1;

// Máquinas donde el peso AYUDA: progresar es usar menos
export const asistida = e => e.id === 'dominadas-asistida' || e.id === 'fondos-asistidos';

// Cómo se mide la carga de cada ejercicio
export function tipoCarga(e) {
  if (e.carga) return e.carga;
  if (e.eq.includes('barra')) return 'barra';
  if (e.eq.includes('mancuernas') || e.eq.includes('kettlebell')) return 'mancuernas';
  if (e.eq.includes('cardioMaq')) return 'corporal';
  if (e.eq.includes('polea') || e.eq.includes('maquina')) return 'maquina';
  return 'corporal';
}
