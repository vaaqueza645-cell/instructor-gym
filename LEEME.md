# Instructor Gym

App de entrenamiento para casa y gym. Se instala en el celular y funciona sin internet. No necesita cuentas ni servidores: los datos quedan en el celular.

- `js/ejercicios.js`: biblioteca de ejercicios. Para agregar uno, copia una línea `E(...)`.
  Incluye las máquinas del gym del usuario (fotos de diciembre 2026): prensa sentado, curl femoral sentado y tumbado, aductores, empuje de cadera en máquina, extensión de espalda, dominadas y fondos asistidos, silla de abdominales, press inclinado con barra, elíptica, patada de glúteo en máquina, curl de bíceps y press de tríceps en máquina, y aperturas inversas. El campo `alias` guarda el nombre que trae la máquina, para encontrarla en la búsqueda.
- `js/instructor.js`: arma las rutinas y decide series, descansos y aumentos de peso. `SESIONES` y `REPARTO` dicen qué parte manda cada día; `elegir` evita repetir ejercicios en la misma semana. `MI_GYM` lista lo que se ve en las fotos de su gym: en el gym esos ejercicios tienen prioridad, y no se proponen bandas ni las versiones caseras de `SOLO_CASA`. El reparto se ajustó para que cada músculo grande reciba unas 9 a 15 series semanales con 3 o 4 días.
- `js/figura.js`: posturas de cada ejercicio y dibujo plano (se usa si el celular no puede dibujar en 3D).
- `js/cuerpo3d.js`: persona en 3D (huesos, músculos y dibujo). `js/escena3d.js`: pasa cada postura al cuerpo y pone el equipo. `js/ajustes3d.js`: cámara y detalles de cada ejercicio. `js/vista3d.js`: muestra las figuras en la app. Las máquinas copian las fotos de su gym: mariposa con brazos y manijas (`brazoAlto`), remo con palancas, banco plano y sentadilla con rack (`RACK`), prensa con discos y hack con hombreras y discos. En los ejercicios colgados los pies nunca tocan el piso. `herramientas/choques.mjs` revisa todas las figuras y avisa si una parte del cuerpo entra en otra o en una máquina (correr `node herramientas/choques.mjs todo H,M`; menos de 3 suele ser un roce). Las manos que cuelgan nunca entran en los muslos: `escena3d.js` las aparta solas. También mira barras, cables y bandas (son delgados: recorre su eje). La barra que se lleva con las manos pasa siempre por delante de muslos y piernas: `escena3d.js` adelanta las manos lo necesario. Que una banda pise bajo el pie es normal.
- `iconos/`: el logo (hombre y mujer en un aro rojo). Todos salen de `herramientas/logo-original.webp` con la página `herramientas/iconos.html`. Si cambia el logo, cambia también el nombre de los archivos: así los celulares notan el ícono nuevo.
- `img/cuerpo.bin`: cuerpo de hombre y de mujer. Sale de MakeHuman (licencia libre CC0) con `node herramientas/cuerpo.mjs <carpeta de MakeHuman>`.
- `pruebas/tresd.html`: revisa los ejercicios cuadro por cuadro (`?solo=sentadilla&c=5&g=M`).
- `pruebas/cuerpo.html`: revisión del personaje de las estadísticas (cuánto crecen los músculos y sus colores). Las cuentas están en `js/instructor.js` (`ZONAS`, `trabajo`, `crecimiento`) y cuánto se abulta cada músculo en `CRECE`, en `js/cuerpo3d.js`.
- `js/guia.js`: respuestas de la guía.
- `js/app.js`, `css/app.css`: pantallas.
- `sw.js`: guarda la app para usarla sin internet.

Comandos: `npm start` (abrir en http://localhost:4173), `npm test` (pruebas), `npm run version` (obligatorio antes de publicar cambios).

## Animaciones en todos los celulares

Las figuras de los ejercicios se mueven siempre, aunque el celular tenga activado "Quitar animaciones" (Android) o "Reducir movimiento" (iPhone): el movimiento es la explicación. Con esa opción solo el giro de cámara es instantáneo. Si un dibujo 3D falla, los demás siguen; si falla muchas veces, la app vuelve al dibujo plano.

## Cómo se reparten los días

- Los repartos (`REPARTO` en `js/instructor.js`) son ruedas: ningún músculo grande está en dos rutinas vecinas, tampoco entre la última y la primera. Por eso nunca toca lo mismo dos días seguidos, empiece donde empiece la fila. Una prueba lo revisa en las 127 combinaciones de días.
- Cuerpo completo solo con días separados. Con días seguidos, o en hombres con 3 días, se alterna parte de arriba y piernas.
- `atleta` ("Cuerpo atlético en V") es la zona por defecto de los hombres y solo se les ofrece a ellos (`enfoquesPara`, `esAtleta`). Prefiere press inclinado, jalones, elevaciones laterales, curl inclinado, tríceps sobre la cabeza y abdomen con carga (`CLAVE_ATLETA`); las piernas llevan hasta 7 ejercicios, con abdomen doble si entrena menos de 5 días. Los hombres que ya usaban la app y nunca eligieron zona cambian solos; a los demás se les pregunta en Hoy (`conAtleta` y `bloqueAtleta` en `app.js`). `curl-inclinado`, `triceps-polea-alta` y `pullover-polea` en los otros planes solo salen como reemplazo.
- Lo que agrega la zona elegida o el relleno de tiempo respeta a los vecinos (`vecinos`) y un tope de series por músculo y sesión.
- `alinear` mueve la fila si cambió el plan o si una sesión quedó a medias, para no repetir lo de ayer.
- Bases: unas 10 series por músculo y semana (ACSM 2026), 1.6 a 2.2 g/kg de proteína y subir 0.25 a 0.5 % del peso por semana (Iraki 2019), descansos de más de 60 s (Singer 2024), series cerca del fallo (Robinson 2024).
- Al tocar un día pasado (`verDia`) se ve lo entrenado: personaje pintado (`cuerpoDe`) y cada ejercicio con peso y repeticiones (`htmlHecho`). El historial de Progreso usa lo mismo (`verSesion`).

## Peso para empezar

- Se pide altura y peso al crear el perfil (o en Hoy y Perfil, si ya existía). `pesoCalculado` en `js/instructor.js` = fuerza de referencia del ejercicio (`FUERZA`) × peso corporal útil, a las repeticiones del plan, con 3 de reserva y 10 % menos por prudencia.
- La altura solo limita: lo que pasa de lo habitual para esa altura suma una parte (`pesoUtil`). Con historial, siempre manda lo registrado.
- `ajustar` corrige el peso entre series; la primera vez el cambio puede ser mayor, hasta 30 %.
- `asistida`: dominadas y fondos en máquina usan peso de ayuda. Avanzar es quitar peso, y no cuentan como kilos movidos.
- Fuentes: método de peso corporal por factor (Baechle y Earle, Weight Training) y tablas de Strength Level. `FUERZA` incluye estimaciones propias donde no hay tabla.

## Reto de 3 meses

- `perfil.reto = { inicio, meta, ajuste, ajustado, desde, dias, medidas, antes }`. Todo cuelga de `inicio` (`semanaReto`, `etapaDe` en `js/instructor.js`); sin reto, las rutinas salen igual que siempre.
- Etapas de 4 semanas: Base, Volumen (4 series y hasta 8 minutos más) e Intensidad (6 a 10 repeticiones en los principales). Los principales no cambian en las 12 semanas. Semana 8 suave desde el nivel 2: la descarga alivia, pero no da más músculo ([Coleman 2024](https://pubmed.ncbi.nlm.nih.gov/38274324/)).
- Comida (`comida`): Mifflin-St Jeor por actividad. Déficit de hasta 500 kcal ([Murphy 2022](https://pubmed.ncbi.nlm.nih.gov/34623696/)), que solo se corrige con la balanza y nunca baja del gasto en reposo. Ritmo de bajada cercano al 0.7 % semanal ([Garthe 2011](https://pubmed.ncbi.nlm.nih.gov/21558571/)).
- Menores de 18: sin calorías ni meta de bajar grasa. Con condición médica el reto no se ofrece.
- Lo que se promete sale de [Benito 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7068252/): unos 1.5 kg de músculo de media.

## Avatar y tienda

- `js/avatar.js` tiene la lista de prendas (`TIENDA`: zona, precio y colores de fábrica), los colores, los premios y las cuentas de monedas (`monedasDe`). No dibuja nada. `js/ropa3d.js` convierte lo que lleva puesto en telas y piezas. Las telas se pintan en el mismo cuerpo 3D (`FS_A` en `cuerpo3d.js`); gorras, lentes, capa y demás son piezas pegadas a los huesos. Las poses están al final de `escena3d.js` (`POSES3`).
- Para agregar una prenda: una línea en `TIENDA` y, si es polo o pantalón, su medida en `ARRIBA` o `ABAJO` de `ropa3d.js`; si es un accesorio, su pieza en `piezas()`. Revísala en `pruebas/avatar.html` (`?s=arriba`, `?solo=gorra&z=cabeza&g=M&yaw=62,-120`).
- Monedas por sesión: 60 según las series hechas, 40 según las que llegan a lo pedido, 20 por terminar todo, 15 por récord (hasta 3), 100 por completar la semana y 10 por cada semana de racha (hasta 50). La sesión corta da 15, una al día. Los 3 hábitos del reto dan 15 por día. Una segunda sesión en el día, o más de un día extra por semana, da 10: no se premia entrenar de más. Cada sesión guarda sus `monedas` y al borrarla se descuentan.
- Las sesiones de antes de la tienda valen 80 (15 las cortas). Medalla, laurel y corona no se venden: se ganan (`premiosGanados`).
- Armaduras: los conjuntos están en `CONJUNTOS` (`js/avatar.js`; completos cuestan 15 % menos y nunca se cobra una pieza que ya se tiene). Las placas y escamas se pintan sobre el cuerpo (`placas` en `cuerpo3d.js`) y las piezas duras, armas y escudos están en `js/armadura3d.js`. Con arma o escudo cada pose cambia los brazos (`CON_ARMA` y `CON_ESCUDO` en `escena3d.js`) para que nada atraviese el cuerpo. Para revisarlas: `pruebas/avatar.html?solo=acero,oscuro,real,dragon&con=espada,escudo` o `?s=pose&con=oscuro,hacha`.
- Si el celular no puede dibujar en 3D, el avatar no se muestra. Las figuras de los ejercicios siempre llevan la ropa de siempre, para que se distingan los músculos.
