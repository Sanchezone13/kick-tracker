// Guía detallada de cada ejercicio, pensada para alguien sin experiencia.
// steps: pasos en orden · errors: errores comunes · feel: dónde se debe sentir · easier: versión más fácil.
// Los términos técnicos están explicados en GLOSSARY (se abre desde la biblioteca).

const GUIDES = {
  // ---------- Movilidad ----------
  m1: {
    steps: [
      'De pie, pies al ancho de la cadera. Si te cuesta el equilibrio, apóyate con una mano en la pared.',
      'Tobillos: levanta un pie y dibuja círculos grandes con la punta, 10 hacia un lado y 10 hacia el otro. Cambia de pie.',
      'Rodillas: pies juntos, rodillas un poco dobladas y manos sobre ellas. Haz círculos pequeños, 10 hacia cada lado.',
      'Cadera: manos en la cintura y dibuja círculos grandes con la cadera, como con un hula hula, 8 hacia cada lado.',
      'Tronco: brazos cruzados al pecho, gira el tronco a un lado y al otro sin mover la cadera.',
    ],
    errors: ['Hacerlo rápido o con rebotes: va lento y controlado.', 'Forzar un movimiento que duele. Si algo duele, achica el círculo.'],
    feel: 'Las articulaciones se sienten "sueltas" y calientes, sin dolor.',
  },
  m2: {
    steps: [
      'Hincado frente a una pared: un pie adelante, con la punta a unos 10 cm de la pared. La otra rodilla en el piso.',
      'Sin despegar el talón del piso, lleva la rodilla de adelante hacia la pared hasta tocarla.',
      'Regresa y repite. La rodilla va en línea con el dedo gordo y el dedo de en medio del pie, no hacia adentro.',
      'Si tocas la pared muy fácil, aleja el pie 1 cm. Si no la alcanzas, acércalo.',
    ],
    errors: ['Levantar el talón para llegar a la pared.', 'Dejar que la rodilla se vaya hacia adentro.'],
    feel: 'Estiramiento en la parte de atrás del tobillo y la pantorrilla baja.',
    easier: 'Acerca el pie a la pared hasta que puedas tocarla sin levantar el talón.',
  },
  m3: {
    steps: [
      'De pie, de lado a la pared, con la mano más cercana apoyada en ella. Tronco recto, abdomen firme.',
      'Sube la rodilla de la pierna de afuera al frente, lo más alto que puedas sin inclinarte.',
      'Sin bajarla, ábrela hacia el lado como si fueras a lanzar un mawashi.',
      'Llévala hacia atrás y bájala hasta juntar los pies. Ese es un círculo: tarda 5 a 8 segundos.',
      'Repite y luego haz el círculo al revés: atrás, lado, frente y abajo.',
    ],
    errors: ['Mover o girar el tronco para que la pierna llegue más lejos.', 'Hacerlo rápido o con impulso.'],
    feel: 'Trabajo profundo en la cadera, sobre todo al pasar la pierna al lado y atrás.',
    easier: 'Haz el círculo más pequeño.',
  },

  // ---------- Calentamiento ----------
  w1: {
    steps: [
      'Con cuerda: brincos pequeños con las puntas de los pies, girando la cuerda con las muñecas (no con los brazos).',
      'Sin cuerda (skipping): trota en tu lugar subiendo las rodillas a media altura y apoyando solo las puntas.',
      'Ritmo cómodo: debes poder hablar con un poco de esfuerzo.',
    ],
    errors: ['Saltar muy alto: basta con 2 o 3 cm.', 'Caer con los talones o con las piernas rígidas.'],
    feel: 'Calor en las piernas, respiración y pulso más rápidos.',
  },
  w2: {
    steps: [
      'De pie, apoya una mano en la pared. Tronco recto.',
      'Frontal: balancea la pierna de afuera hacia adelante y hacia atrás, como un péndulo, con la rodilla casi estirada.',
      'Empieza bajo y sube un poco en cada balanceo, sin forzar. Termina las repeticiones y cambia de pierna.',
      'Lateral: de frente a la pared, con las dos manos apoyadas, balancea la pierna de un lado al otro por delante del cuerpo.',
    ],
    errors: ['Patear lo más alto posible desde el primer balanceo.', 'Encorvar la espalda o inclinarte para subir más la pierna.'],
    feel: 'Estiramiento suave y dinámico en la parte de atrás del muslo y en la ingle.',
  },
  w3: {
    steps: [
      'De pie, apoyado en la pared si lo necesitas.',
      'Sube la rodilla al frente a la altura de la cadera.',
      'Ábrela hacia el lado, como una puerta que se abre, y baja el pie.',
      'Al revés: sube la rodilla por el lado, llévala al frente ("cierra la puerta") y baja.',
    ],
    errors: ['Inclinar el tronco hacia el lado contrario.', 'Hacerlo con prisa.'],
    feel: 'Movimiento amplio en la cadera y un poco de trabajo en el glúteo de la pierna de apoyo.',
  },
  w4: {
    steps: [
      'Ponte en guardia (ver glosario) frente al saco o al aire.',
      'Lanza mae geri, mawashi y low kick bajos (gedan, a la altura de la rodilla) al 50 % de velocidad.',
      'En cada repetición sube un poco la altura y la velocidad: gedan → chudan (abdomen) → jodan (cabeza).',
      'Las últimas, ya a la altura de la cabeza y al 80 % de velocidad.',
    ],
    errors: ['Patear fuerte y alto desde la primera repetición: es la forma más fácil de jalarte un músculo.', 'Bajar la guardia.'],
    feel: 'La pierna se siente suelta y lista para patear rápido.',
  },

  // ---------- Técnica ----------
  t1: {
    steps: [
      'En guardia, de lado al blanco (saco, pared o al aire).',
      'Cámara (2 s): sube la rodilla de la pierna de atrás al lado, doblada, apuntando al blanco. El talón queda cerca del glúteo.',
      'Gira el pie de apoyo para que el talón apunte hacia el blanco.',
      'Extensión (2 s): estira la pierna lento, golpeando con el empeine o la espinilla. Pausa 2 s con la pierna estirada.',
      'Recogida (2 s): regresa a la cámara y luego al piso, o a la siguiente repetición sin bajar si puedes.',
    ],
    errors: ['No girar el pie de apoyo: la rodilla se tuerce y la patada pierde altura.', 'Echar el tronco muy atrás para subir más.', 'Bajar las manos.'],
    feel: 'Trabajo fuerte en la cadera de la pierna que patea y en el glúteo de la pierna de apoyo.',
    easier: 'Apoya una mano en la pared o en el respaldo de una silla.',
  },
  t2: {
    steps: [
      'En guardia, de frente al blanco.',
      'Sube la rodilla de la pierna de atrás al frente, alta, con el pie colgando.',
      'Estira la pierna hacia el blanco con los dedos del pie hacia arriba, golpeando con la bola del pie (koshi).',
      'Al impactar, empuja la cadera un poco hacia adelante.',
      'Recoge rápido la pierna a la misma posición de rodilla alta y regresa a guardia.',
    ],
    errors: ['Golpear con los dedos estirados: te puedes lastimar los dedos.', 'Lanzar la pierna estirada desde el piso, sin subir antes la rodilla.'],
    feel: 'Trabajo en el muslo de adelante y en la cadera.',
  },
  t3: {
    steps: [
      'De lado al blanco, en guardia.',
      'Sube la rodilla de la pierna de adelante hacia el pecho, con el pie flexionado (dedos hacia ti).',
      'Gira el pie de apoyo hasta que el talón apunte al blanco.',
      'Empuja la pierna en línea recta hacia el blanco golpeando con el canto exterior del pie (sokuto) y el talón. El talón queda un poco más alto que los dedos.',
      'Sostén 2 s, recoge la rodilla al pecho y baja.',
    ],
    errors: ['Dejar los dedos más altos que el talón: se convierte en un empujón débil.', 'Inclinar mucho el tronco hacia atrás.'],
    feel: 'El glúteo del lado que patea y el costado de la cadera.',
    easier: 'Apóyate con una mano en la pared.',
  },
  t4: {
    steps: [
      'De lado al blanco, en guardia.',
      'Sube la rodilla como para un yoko geri y gira el pie de apoyo.',
      'Estira la pierna pasando un poco por delante del blanco (por enfrente, no directo a él).',
      'Dobla la rodilla con fuerza para "enganchar" el blanco con el talón o la planta.',
      'Controla la recogida y vuelve a guardia.',
    ],
    errors: ['Estirar la rodilla de golpe hasta trabarla.', 'Perder el equilibrio por girar demasiado.'],
    feel: 'La parte de atrás del muslo (isquiotibiales) y el glúteo.',
    easier: 'Hazlo bajo, a la altura del abdomen, y con una mano en la pared.',
  },
  t5: {
    steps: [
      'De lado al blanco, cerca de una pared por si pierdes el equilibrio.',
      'Lanza un mawashi a la altura del abdomen (chudan) y regresa a la cámara sin bajar el pie al piso.',
      'Desde la cámara, lanza otro a la cabeza (jodan) y otro al abdomen.',
      'Cuenta cada patada como una repetición. Al terminar la serie, baja el pie y cambia de pierna.',
    ],
    errors: ['Bajar la rodilla entre patadas: la rodilla se queda arriba, en cámara.', 'Dejar caer las manos para equilibrarte.'],
    feel: 'Cansancio en la cadera de la pierna que patea y mucho trabajo de equilibrio en la de apoyo.',
    easier: 'Todas a la altura del abdomen, con un dedo apoyado en la pared.',
  },
  t6: {
    steps: [
      'En guardia, de lado al blanco, a una distancia de dos pasos.',
      'Desliza el pie de atrás hasta casi tocar el de adelante (desplazamiento corto y rápido).',
      'Al mismo tiempo, sube la rodilla de la pierna de adelante y lanza el mawashi al abdomen o a la cabeza.',
      'Recoge rápido y vuelve a tu guardia y a tu distancia.',
    ],
    errors: ['Hacer el desplazamiento y la patada en dos tiempos separados.', 'Quedarte cerca del blanco al terminar.'],
    feel: 'Velocidad de piernas y trabajo en la cadera de adelante.',
  },
  t7: {
    steps: [
      'En guardia, de lado al blanco.',
      'Gira el cuerpo dándole la espalda al blanco y mira por encima del hombro: nunca lo pierdas de vista.',
      'Sube la rodilla de la pierna de atrás hacia el pecho.',
      'Empuja el talón en línea recta hacia el blanco, con los dedos del pie apuntando al piso.',
      'Recoge la rodilla y termina de girar de nuevo a la guardia.',
    ],
    errors: ['Patear sin mirar el blanco.', 'Abrir la patada hacia un lado (se vuelve un giro circular sin fuerza).'],
    feel: 'El glúteo mayor y la parte de atrás del muslo.',
    easier: 'Hazlo bajo, a la altura de la rodilla, apoyándote en la pared.',
  },

  // ---------- Flexibilidad activa ----------
  f1: {
    steps: [
      'De pie junto a una pared, con una mano apoyada. Tronco recto, abdomen firme.',
      'Frente: sube la pierna de afuera, recta y con la punta hacia ti, solo con la fuerza de la cadera. Sin balanceo.',
      'Sostén 1 s arriba y baja lento.',
      'Lado: gira el pie de apoyo un poco hacia afuera y sube la pierna recta por el lado, con el canto del pie hacia arriba.',
    ],
    errors: ['Tomar impulso o balancearse.', 'Doblar la rodilla para subir más.', 'Inclinarte hacia atrás o hacia el lado.'],
    feel: 'Trabajo en la parte de adelante de la cadera (frente) y en el costado de la cadera (lado).',
  },
  f2: {
    steps: [
      'De lado a la pared, con la mano apoyada (solo en los niveles 1 y 2).',
      'Sube la rodilla al pecho, gira el pie de apoyo y extiende un yoko geri a la altura más alta que puedas sostener.',
      'Quédate quieto con la pierna estirada el tiempo indicado. Talón un poco más alto que los dedos.',
      'Respira normal. Recoge la rodilla y baja controlado.',
    ],
    errors: ['Contener la respiración.', 'Dejar que la pierna baje poco a poco: mejor una altura menor bien sostenida.'],
    feel: 'Ardor en el glúteo y el costado de la cadera de la pierna que patea, y en la pierna de apoyo.',
    easier: 'Sostén más bajo, a la altura de la cadera.',
  },
  f5: {
    steps: [
      'De frente a una pared, con la mano apoyada (solo niveles 1 y 2), o de lado a ella.',
      'Sube la rodilla al frente y extiende un mae geri a la altura más alta que puedas controlar.',
      'Sostén con la pierna estirada, la cadera estable y el tronco recto.',
      'Recoge la rodilla y baja controlado.',
    ],
    errors: ['Inclinarte hacia atrás para subir la pierna.', 'Doblar la pierna de apoyo de más.'],
    feel: 'Trabajo fuerte en la parte de adelante de la cadera y del muslo.',
    easier: 'Sostén más bajo.',
  },
  f3: {
    steps: [
      'De pie, con las piernas muy abiertas (el doble del ancho de los hombros) y las puntas un poco hacia afuera.',
      'Baja doblando una rodilla mientras la otra pierna queda estirada, con la punta del pie hacia arriba.',
      'El talón de la pierna doblada se queda en el piso. Pecho arriba, manos al frente para equilibrarte.',
      'Empuja con esa pierna para subir y baja hacia el otro lado.',
    ],
    errors: ['Despegar el talón de la pierna doblada.', 'Dejar caer el pecho hacia adelante.', 'Que la rodilla se vaya hacia adentro.'],
    feel: 'Estiramiento en la ingle de la pierna estirada y trabajo en el glúteo y el muslo de la pierna doblada.',
    easier: 'No bajes tanto y sostente de un mueble firme.',
  },
  f4: {
    steps: [
      'Sentado en el piso, con una pierna doblada al frente (rodilla a 90°) y la otra doblada hacia el lado (también a 90°), como un "4".',
      'Con las manos atrás si lo necesitas, levanta las rodillas y gíralas hacia el otro lado hasta formar el mismo "4" al revés.',
      'Cada cambio de lado es una repetición. Mantén la espalda recta.',
    ],
    errors: ['Redondear la espalda.', 'Hacerlo de golpe.'],
    feel: 'Movimiento de rotación en las dos caderas.',
    easier: 'Usa las manos en el piso detrás de ti.',
  },
  f7: {
    steps: [
      'De lado a la pared o al saco, con una mano apoyada si lo necesitas.',
      'Lanza 1 yoko geri y baja el pie. Luego 2 seguidos sin bajar el pie, y bájalo. Luego 3, y así hasta el número indicado.',
      'Después baja: N−1, N−2… hasta 1. Ejemplo con 4: 1, 2, 3, 4, 3, 2, 1.',
      'Mantén siempre la misma altura. Esa es una serie; cambia de pierna.',
    ],
    errors: ['Bajar la altura en las tandas largas.', 'Tirar las patadas sin regresar a la cámara.'],
    feel: 'Ardor intenso en el glúteo y el costado de la cadera.',
    easier: 'Patea más bajo y apoyado.',
  },
  f8: {
    steps: [
      'Igual que la pirámide de yoko, pero con mawashi.',
      'En cada patada la rodilla regresa a la cámara (rodilla arriba y doblada) antes de la siguiente.',
      'Ejemplo con 4: 1, 2, 3, 4, 3, 2, 1 patadas seguidas sin apoyar el pie dentro de cada tanda.',
    ],
    errors: ['Dejar caer la rodilla entre patadas.', 'No girar el pie de apoyo.'],
    feel: 'Ardor en la cadera de la pierna que patea y trabajo de equilibrio.',
    easier: 'Patea al abdomen, apoyado en la pared.',
  },
  f9: {
    steps: [
      'Mira primero el video del programa.',
      'De lado a la pared, apoyado, sube la pierna estirada al frente.',
      'Sin bajarla, dibuja con el pie un 8 grande en el aire, lento y controlado.',
      'Cada 8 completo es una repetición. Cambia de pierna.',
    ],
    errors: ['Bajar la pierna entre repeticiones.', 'Mover el tronco para que el pie llegue más lejos.'],
    feel: 'Cansancio en toda la cadera de la pierna que se mueve.',
    easier: 'Dibuja el 8 más pequeño o más bajo.',
  },
  f10: {
    steps: [
      'Mira primero el video del programa.',
      'Apoyado en la pared, sube la pierna estirada al frente.',
      'Sin bajarla, llévala hacia arriba, luego al lado, luego abajo y al centro, como recorriendo las esquinas de un cuadrado.',
      'Cada cuadrado completo es una repetición.',
    ],
    errors: ['Apoyar el pie entre esquinas.', 'Girar el tronco.'],
    feel: 'Trabajo en la parte de adelante y en el costado de la cadera.',
    easier: 'Haz el cuadrado más pequeño.',
  },
  f11: {
    steps: [
      'Mira primero el video del programa.',
      'De lado a la pared, apoyado, extiende un yoko geri alto y sostenlo.',
      'Desde ahí, da pequeños impulsos hacia arriba (2 o 3 cm) sin bajar la pierna entre ellos.',
      'Cada impulso es una repetición.',
    ],
    errors: ['Bajar mucho entre impulsos.', 'Inclinarte hacia atrás.'],
    feel: 'Ardor fuerte en el glúteo y el costado de la cadera.',
    easier: 'Hazlo a la altura de la cadera.',
  },

  // ---------- Estiramiento (sesiones F) ----------
  x1: {
    steps: [
      'De pie, abre las piernas hacia los lados con las puntas de los pies hacia el frente.',
      'Apoya las manos en el piso, en una silla o en el saco, y baja poco a poco abriendo más las piernas.',
      'Detente cuando sientas una tensión fuerte pero sin dolor punzante (un 7 de 10).',
      'Quédate quieto. Respira lento y en cada exhalación deja que las piernas se abran un poco más.',
      'Para salir, apóyate en las manos y junta las piernas despacio.',
    ],
    errors: ['Rebotar.', 'Forzar hasta sentir dolor punzante o en la rodilla.', 'Contener la respiración.'],
    feel: 'Estiramiento en la parte de adentro de los muslos (aductores).',
    easier: 'Sostén más arriba, con las manos en una silla.',
  },
  x2: {
    steps: [
      'Ponte en cuatro puntos sobre un tapete o una toalla doblada bajo las rodillas.',
      'Abre las rodillas hacia los lados todo lo que puedas cómodamente.',
      'Los tobillos quedan en línea con las rodillas y las plantas hacia los lados.',
      'Baja a los antebrazos y lleva la cadera despacio hacia atrás, hacia los talones, hasta sentir tensión.',
    ],
    errors: ['Arquear de más la espalda baja.', 'Apoyar las rodillas en el piso duro sin protección.'],
    feel: 'Estiramiento profundo en la ingle y la parte de adentro de los muslos.',
    easier: 'Junta un poco las rodillas.',
  },
  x3: {
    steps: [
      'Sentado en el piso con las piernas juntas y estiradas al frente, puntas de los pies hacia arriba.',
      'Siéntate derecho, como si alguien te jalara de la cabeza hacia arriba.',
      'Inclínate hacia adelante desde la cadera, llevando el ombligo hacia los muslos, con la espalda larga.',
      'Detente al sentir tensión fuerte detrás de los muslos. Respira y aflójate en cada exhalación.',
    ],
    errors: ['Redondear la espalda para llegar a tocar los pies.', 'Doblar las rodillas sin darte cuenta.'],
    feel: 'Estiramiento en la parte de atrás de los muslos.',
    easier: 'Siéntate sobre un cojín o una toalla doblada.',
  },
  x4: {
    steps: [
      'Acuéstate boca arriba con la cadera cerca de una pared o un marco de puerta.',
      'Sube las piernas estiradas y apóyalas en la pared.',
      'Acerca la cadera a la pared hasta sentir tensión detrás de los muslos.',
      'Relájate y respira. La espalda baja se queda apoyada en el piso.',
    ],
    errors: ['Despegar la cadera del piso.', 'Doblar las rodillas.'],
    feel: 'Estiramiento suave detrás de los muslos.',
    easier: 'Aléjate un poco de la pared.',
  },
  x5: {
    steps: [
      'De pie frente a un escalón o una silla firme.',
      'Apoya el talón de una pierna en el escalón con la pierna estirada y la punta hacia arriba.',
      'Con la espalda recta, inclínate hacia adelante desde la cadera, sacando el glúteo hacia atrás.',
      'Detente al sentir tensión detrás del muslo, sostén y cambia de pierna.',
    ],
    errors: ['Redondear la espalda.', 'Usar un apoyo muy alto al principio.'],
    feel: 'Estiramiento detrás del muslo de la pierna apoyada.',
    easier: 'Usa un apoyo más bajo.',
  },
  x6: {
    steps: [
      'Hincado, con una toalla bajo la rodilla de atrás.',
      'Estira la pierna de adelante con el talón en el piso y la punta hacia arriba.',
      'Lleva la cadera hacia atrás (hacia el talón de atrás) con la espalda recta.',
      'Apoya las manos en el piso o en bloques a los lados. Sostén y cambia de lado.',
    ],
    errors: ['Redondear la espalda.', 'Doblar la rodilla de adelante.'],
    feel: 'Estiramiento detrás del muslo y la pantorrilla de la pierna estirada.',
    easier: 'Apoya las manos en libros o bloques.',
  },
  x7: {
    steps: [
      'Sentado en el piso, una pierna estirada al frente.',
      'Dobla la otra y apoya la planta en la parte de adentro del muslo estirado (la forma más segura para la rodilla).',
      'Inclínate desde la cadera hacia la pierna estirada, con la espalda larga.',
      'Sostén y cambia de lado.',
    ],
    errors: ['Doblar la pierna hacia atrás si te molesta la rodilla: usa la planta en el muslo.', 'Redondear la espalda.'],
    feel: 'Estiramiento detrás del muslo de la pierna estirada y un poco en la ingle.',
  },
  x8: {
    steps: [
      'Hincado sobre una rodilla (toalla debajo), la otra pierna adelante con el pie apoyado.',
      'Aprieta el glúteo de la pierna de atrás y mete un poco la cadera hacia abajo, como para acortar la espalda baja.',
      'Sin arquear la espalda, lleva la cadera hacia adelante hasta sentir tensión en la parte de adelante del muslo de atrás.',
      'Sostén con el tronco recto y cambia de lado.',
    ],
    errors: ['Arquear la espalda baja en lugar de mover la cadera.', 'Soltar el glúteo.'],
    feel: 'Estiramiento al frente de la cadera y del muslo de la pierna de atrás.',
  },
  x9: {
    steps: [
      'De pie, pies un poco más abiertos que los hombros y puntas un poco hacia afuera.',
      'Baja a una sentadilla lo más profunda que puedas con los talones pegados al piso.',
      'Junta las manos al pecho y empuja las rodillas hacia afuera con los codos.',
      'Pecho arriba. Quédate abajo respirando.',
    ],
    errors: ['Levantar los talones.', 'Dejar caer la espalda como un arco.'],
    feel: 'Estiramiento en la ingle, la cadera y los tobillos.',
    easier: 'Pon un libro o una tabla bajo los talones, o sostente de un marco de puerta.',
  },
  x10: {
    steps: [
      'Mira primero el video del programa.',
      'De espaldas a la pared, pies abiertos y puntas hacia afuera.',
      'Baja a una sentadilla amplia apoyando la espalda en la pared.',
      'Abre las rodillas con las manos o los codos y sostén.',
    ],
    errors: ['Despegar la espalda de la pared.', 'Rodillas hacia adentro.'],
    feel: 'Estiramiento en la ingle y la cadera.',
  },
  x11: {
    steps: [
      'De pie, pies al ancho de la cadera.',
      'Dóblate y agarra las puntas de los pies (dobla las rodillas lo necesario).',
      'Sin soltar los pies, baja a una sentadilla con el pecho entre las rodillas.',
      'Sin soltar, estira las piernas despacio hasta sentir tensión detrás de los muslos. Vuelve a bajar. Movimiento lento y continuo.',
    ],
    errors: ['Soltar los pies.', 'Hacerlo rápido.'],
    feel: 'Estiramiento alternado en la ingle y detrás de los muslos.',
    easier: 'Agarra los tobillos o las espinillas en lugar de los pies.',
  },
  x12: {
    steps: [
      'Acuéstate boca arriba con la cadera pegada a una pared y las piernas estiradas hacia arriba, apoyadas en ella.',
      'Abre las piernas en forma de V y deja que bajen solas por su peso.',
      'Relájate por completo. No empujes: la gravedad hace el trabajo.',
      'Para salir, ayúdate con las manos para juntar las piernas.',
    ],
    errors: ['Empujar las piernas hacia abajo con las manos.', 'Despegar la cadera de la pared.'],
    feel: 'Estiramiento suave y constante en la parte de adentro de los muslos.',
  },
  x13: {
    steps: [
      'De pie, piernas muy abiertas.',
      'Baja sobre una pierna doblando la rodilla, con la otra estirada al lado y la punta hacia arriba (como la sentadilla cosaca, pero sostenida).',
      'Manos en el piso o en una silla para equilibrarte. Sostén y cambia de lado.',
      'Variante 1 al principio; variante 2 cuando la 1 ya te quede cómoda (ver los videos).',
    ],
    errors: ['Despegar el talón de la pierna doblada.', 'Que la rodilla se vaya hacia adentro.'],
    feel: 'Estiramiento en la ingle de la pierna estirada.',
  },

  // ---------- Fuerza ----------
  s1: {
    steps: [
      'De espaldas a una silla o banco firme, a un paso largo de distancia.',
      'Apoya el empeine del pie de atrás sobre la silla. Una mancuerna en cada mano, brazos colgando.',
      'Baja en 2 segundos doblando la rodilla de adelante, hasta que el muslo quede casi paralelo al piso.',
      'Sube rápido empujando con el talón de adelante. Termina todas las repeticiones y cambia de pierna.',
      'El peso correcto es el que te deja 2 o 3 repeticiones "en el tanque" al terminar la serie.',
    ],
    errors: ['Que la rodilla de adelante se vaya hacia adentro.', 'Poner el pie de adelante muy cerca de la silla.', 'Empujar con la pierna de atrás.'],
    feel: 'El muslo y el glúteo de la pierna de adelante.',
    easier: 'Sin mancuernas, o con el pie de atrás en el piso (desplante).',
  },
  s2: {
    steps: [
      'De pie sobre una pierna, con la rodilla un poco doblada. Mancuerna en la mano contraria.',
      'Bisagra de cadera: lleva la cadera hacia atrás e inclina el tronco al frente con la espalda recta.',
      'La pierna libre sube hacia atrás alineada con el tronco, como una "T". La mancuerna baja cerca de la pierna de apoyo.',
      'Baja lento hasta sentir tensión detrás del muslo y sube apretando el glúteo.',
    ],
    errors: ['Redondear la espalda.', 'Abrir la cadera de la pierna libre hacia un lado.'],
    feel: 'Detrás del muslo y en el glúteo de la pierna de apoyo, y trabajo de equilibrio en el tobillo.',
    easier: 'Sin peso y tocando la pared con una mano.',
  },
  s10: {
    steps: [
      'Siéntate en el piso con la espalda alta (debajo de los omóplatos) apoyada en el borde de un sillón o banco.',
      'Rodillas dobladas, pies apoyados al ancho de la cadera. Pon la mancuerna sobre la cadera, con una toalla, y sostenla con las manos.',
      'Empuja con los talones y sube la cadera hasta que el tronco y los muslos queden en línea recta.',
      'Aprieta los glúteos 1 s arriba y baja controlado.',
    ],
    errors: ['Arquear la espalda baja al subir.', 'Empujar con las puntas de los pies.'],
    feel: 'Los glúteos, no la espalda baja.',
    easier: 'Sin peso, o acostado con la espalda en el piso (puente de glúteo).',
  },
  s11: {
    steps: [
      'De pie, pies al ancho de la cadera, una mancuerna en cada mano frente a los muslos.',
      'Rodillas un poco dobladas, sin moverlas durante el ejercicio.',
      'Bisagra de cadera: lleva la cadera hacia atrás como para cerrar una puerta con el glúteo. Las mancuernas bajan pegadas a las piernas.',
      'Baja hasta sentir tensión detrás de los muslos (más o menos a media espinilla) con la espalda recta.',
      'Sube empujando la cadera hacia adelante y aprieta los glúteos.',
    ],
    errors: ['Redondear la espalda: es el error que lastima.', 'Doblar las rodillas como en una sentadilla.', 'Alejar las mancuernas del cuerpo.'],
    feel: 'Detrás de los muslos y los glúteos. No debe doler la espalda baja.',
    easier: 'Con poco peso, frente a un espejo para ver la espalda.',
  },
  s3: {
    steps: [
      'Amarra la banda en un lazo alrededor de los dos pies (dóblala si queda floja).',
      'De pie, junto a una pared por si pierdes el equilibrio.',
      'Sube una rodilla rápido y fuerte por encima de la cadera, contra la resistencia de la banda.',
      'Sostén 1 s arriba y baja lento.',
    ],
    errors: ['Inclinarte hacia atrás para subir la rodilla.', 'Bajar de golpe.'],
    feel: 'La parte de adelante de la cadera (el músculo que sube la rodilla para la cámara).',
    easier: 'Sin banda.',
  },
  s4: {
    steps: [
      'Amarra la banda en un lazo alrededor de los tobillos.',
      'De pie, de lado a la pared y con una mano apoyada.',
      'Lleva la pierna de afuera hacia el lado, recta y con la punta hacia el frente.',
      'Sube hasta donde puedas sin inclinar el tronco y regresa lento.',
    ],
    errors: ['Inclinar el tronco hacia el lado contrario.', 'Girar la punta del pie hacia arriba.'],
    feel: 'El costado de la cadera, arriba del glúteo.',
    easier: 'Sin banda o con la banda más floja.',
  },
  s7: {
    steps: [
      'Acostado de lado, apoya el antebrazo con el codo justo debajo del hombro.',
      'Sube la cadera hasta que el cuerpo quede recto de la cabeza a los pies.',
      'Levanta la pierna de arriba unos 30 cm y sostén el tiempo indicado.',
      'Cambia de lado.',
    ],
    errors: ['Dejar caer la cadera.', 'Adelantar la pierna de arriba.'],
    feel: 'El costado del abdomen y el costado de la cadera.',
    easier: 'Apoya la rodilla de abajo en el piso.',
  },
  s8: {
    steps: [
      'Amarra la banda a algo firme a la altura del pecho (una puerta cerrada o un poste).',
      'Párate de lado al anclaje, a un paso, con la banda en las dos manos pegadas al pecho y tensa.',
      'Estira los brazos al frente sin dejar que la banda te gire hacia el anclaje.',
      'Sostén 2 s y regresa las manos al pecho. Al terminar, cambia de lado.',
    ],
    errors: ['Girar el tronco hacia el anclaje.', 'Contener la respiración.'],
    feel: 'El abdomen y sus costados trabajan para que no gires.',
    easier: 'Acércate al anclaje para que la banda jale menos.',
  },

  // ---------- Prevención ----------
  s5: {
    steps: [
      'Acostado de lado junto a una silla o banco firme.',
      'Niveles 1 y 2: apoya la rodilla de la pierna de arriba sobre la silla (más fácil). Niveles 3 a 5: apoya el tobillo (más difícil).',
      'Apoya el antebrazo de abajo, con el codo bajo el hombro.',
      'Sube la cadera hasta quedar recto. La pierna de abajo puede quedar en el aire o tocar el piso.',
      'Sostén el tiempo indicado y cambia de lado.',
    ],
    errors: ['Dejar caer la cadera.', 'Saltar directo al apoyo en el tobillo.'],
    feel: 'La parte de adentro del muslo de la pierna apoyada en la silla.',
    easier: 'Apoya la rodilla y no el tobillo, y sostén menos tiempo.',
  },
  s6: {
    steps: [
      'De rodillas sobre un tapete o cojín, con el tronco recto.',
      'Fija los tobillos: debajo de un sillón pesado o que alguien te los sostenga.',
      'Con el cuerpo recto de las rodillas a la cabeza, déjate caer hacia adelante lo más lento que puedas.',
      'Cuando ya no aguantes, frena con las manos como en una lagartija y empújate de regreso arriba.',
      'Lo que cuenta es bajar lento: subir puedes ayudarte con las manos.',
    ],
    errors: ['Doblarte por la cadera (sacar el glúteo).', 'Dejarte caer rápido.', 'Hacer muchas series la primera vez: los días siguientes duele mucho.'],
    feel: 'La parte de atrás de los muslos, con mucha intensidad.',
    easier: 'Baja solo un poco y regresa, o pon un cojín frente a ti para llegar menos lejos.',
  },
  s9: {
    steps: [
      'Párate en la orilla de un escalón con la punta de un pie. El talón queda en el aire. Sostente de la pared o del barandal.',
      'Sube en las puntas lo más alto posible.',
      'Baja lento (2 o 3 s) hasta que el talón quede por debajo del escalón.',
      'Termina las repeticiones y cambia de pie.',
    ],
    errors: ['Rebotar abajo.', 'Doblar la rodilla para ayudarte.'],
    feel: 'La pantorrilla.',
    easier: 'Con los dos pies.',
  },
  r1: {
    steps: [
      'Párate sobre una pierna, con la rodilla un poco doblada y las manos en la cintura.',
      'Mantén el equilibrio el tiempo indicado con los ojos abiertos (niveles 1 y 2).',
      'Niveles 3 y 4: con los ojos cerrados. Nivel 5: de pie sobre una almohada o cojín, con los ojos abiertos.',
      'Hazlo cerca de una pared por si pierdes el equilibrio.',
    ],
    errors: ['Rodilla totalmente estirada y trabada.', 'Apoyar el pie libre en la otra pierna.'],
    feel: 'El tobillo y el pie trabajan con pequeños ajustes: es normal tambalearse un poco.',
  },
  r2: {
    steps: [
      'Sobre una pierna, salta hacia adelante unos 30 a 50 cm.',
      'Aterriza en la misma pierna, primero con la punta y luego el talón, doblando la rodilla para amortiguar.',
      'Quédate quieto 2 segundos sin tambalearte.',
      'La rodilla apunta al frente, en línea con el pie, nunca hacia adentro.',
    ],
    errors: ['Rodilla hacia adentro al caer (es lo que más lesiona).', 'Caer con la pierna rígida.'],
    feel: 'Tobillo, rodilla y glúteo trabajando para frenar.',
    easier: 'Salto más corto, o de dos pies a uno.',
  },

  // ---------- Pliometría y potencia ----------
  p1: {
    steps: [
      'De pie, pies al ancho de la cadera, manos en la cintura.',
      'Baja rápido a un cuarto o media sentadilla y, sin pausa, salta lo más alto que puedas.',
      'Aterriza suave en las puntas, doblando las rodillas, con las rodillas alineadas con los pies.',
      'Párate, respira y haz el siguiente salto. Cada salto debe ser de calidad máxima.',
      'Si notas que ya saltas menos alto, termina la serie.',
    ],
    errors: ['Caer con las piernas rígidas.', 'Rodillas hacia adentro al aterrizar.', 'Hacer saltos cansado: no mejora la potencia.'],
    feel: 'Explosión de piernas. No debe doler ninguna articulación.',
  },
  p2: {
    steps: [
      'De pie sobre la pierna derecha, con la rodilla un poco doblada.',
      'Salta hacia la izquierda, lo más lejos que puedas, y cae sobre la pierna izquierda.',
      'Niveles 1 y 2: quédate quieto 1 s en cada caída. Después, rebota de inmediato al otro lado.',
      'Al caer, la rodilla no se va hacia adentro y el pie libre no toca el piso.',
    ],
    errors: ['Caer con la rodilla hacia adentro.', 'Saltar tan lejos que pierdes el control.'],
    feel: 'El costado de la cadera, el glúteo y el tobillo.',
  },
  p3: {
    steps: [
      'En posición de desplante: un pie adelante y otro atrás, rodillas dobladas.',
      'Salta hacia arriba y, en el aire, cambia las piernas: la de atrás pasa adelante con la rodilla bien alta.',
      'Aterriza suave en desplante con la otra pierna adelante.',
      'Cada cambio es una repetición.',
    ],
    errors: ['Aterrizar con la rodilla de atrás golpeando el piso.', 'Rodilla de adelante hacia adentro.'],
    feel: 'La parte de adelante de la cadera y los muslos.',
    easier: 'Cambia de pierna sin saltar, solo con un paso rápido.',
  },
  p4: {
    steps: [
      'De pie, pies al ancho de la cadera.',
      'Salta y sube las dos rodillas hacia el pecho.',
      'Aterriza suave en las puntas y rebota al siguiente salto tocando el piso el menor tiempo posible.',
    ],
    errors: ['Caer con los talones.', 'Encorvarte para que las rodillas lleguen al pecho.'],
    feel: 'Explosividad en la cadera y las piernas.',
    easier: 'Salto normal subiendo las rodillas solo un poco.',
  },
  p7: {
    steps: [
      'Frente a un escalón firme o un cajón de 30 a 50 cm. Comprueba que no se mueva ni resbale.',
      'Baja rápido con un balanceo de brazos y salta con los dos pies hacia arriba del cajón.',
      'Aterriza suave con todo el pie y las rodillas dobladas.',
      'Bájate caminando, no saltando.',
    ],
    errors: ['Usar algo inestable o resbaloso.', 'Bajarse saltando: carga la rodilla sin necesidad.'],
    feel: 'Explosión de piernas.',
    easier: 'Un escalón más bajo.',
  },
  p8: {
    steps: [
      'Párate en un escalón de 20 a 30 cm.',
      'Da un paso al frente y déjate caer (no saltes del escalón).',
      'Al tocar el piso con los dos pies, rebota hacia arriba al instante, como si el piso quemara.',
      'Aterriza suave. Descansa y repite.',
    ],
    errors: ['Hundirte mucho al caer (el contacto se vuelve lento).', 'Rodillas hacia adentro.', 'Hacerlo cansado.'],
    feel: 'Rebote rápido y elástico en tobillos y piernas.',
    easier: 'Haz primero solo la caída y quédate quieto al aterrizar, sin rebotar.',
  },
  p9: {
    steps: [
      'Párate en un escalón de 20 a 30 cm, frente al saco.',
      'Déjate caer, aterriza en guardia con los dos pies.',
      'Al instante, sin pausa, lanza un mawashi o un low kick explosivo al saco.',
      'Regresa a guardia. Descansa y repite. Alterna pierna en cada serie.',
    ],
    errors: ['Hacer una pausa larga entre la caída y la patada.', 'Aterrizar sin equilibrio.'],
    feel: 'La patada sale con más "rebote" y potencia.',
    easier: 'Sin escalón: un salto pequeño en tu lugar y la patada.',
  },
  p5: {
    steps: [
      'Amarra la banda al tobillo de la pierna que patea y ánclala a algo firme detrás o al lado de ti, a la altura del tobillo.',
      'Aléjate hasta que la banda quede tensa en guardia.',
      'Lanza mawashi explosivos contra la resistencia, con la técnica completa (cámara, giro del pie de apoyo, extensión).',
      'Al terminar las series, haz otros ejercicios 5 a 8 minutos y después unas patadas rápidas sin banda: ahí se notan más rápidas.',
    ],
    errors: ['Dejar que la banda deforme la técnica.', 'Usar una banda tan fuerte que la patada sale lenta.'],
    feel: 'Esfuerzo en la cadera y el muslo de la pierna que patea.',
    easier: 'Banda más floja o más cerca del anclaje.',
  },
  p6: {
    steps: [
      'Necesitas un balón medicinal. De lado a una pared resistente, a un metro.',
      'Sostén el balón a la altura del abdomen, con las rodillas un poco dobladas.',
      'Gira primero la cadera hacia la pared y deja que los brazos sigan: lanza el balón con fuerza contra la pared.',
      'Atrápalo y repite. Cambia de lado.',
    ],
    errors: ['Lanzar solo con los brazos.', 'Usar un balón muy pesado.'],
    feel: 'El giro sale de la cadera y del abdomen, como en el mawashi.',
  },

  // ---------- Velocidad ----------
  v1: {
    steps: [
      'Marca en el piso tu distancia al saco y ponte en guardia.',
      'Al iniciar el cronómetro, lanza mawashi al abdomen alternando piernas, lo más rápido posible pero con técnica limpia.',
      'Cuenta las patadas que realmente tocan el saco.',
      'Descansa por completo (90 s o más) antes de la siguiente serie.',
    ],
    errors: ['Acercarte al saco para patear más rápido.', 'Patadas a medias que no llegan.'],
    feel: 'Velocidad máxima. Si la siguiente serie sale más lenta, descansa más.',
  },
  v2: {
    steps: [
      'Abre la pestaña Reacción y elige las técnicas y el modo (voz o pantalla).',
      'Ponte en guardia frente al saco o al aire, con el teléfono donde lo veas u oigas.',
      'Cuando la app diga o muestre una técnica, ejecútala lo más rápido posible.',
      'En el modo "no patees", cuando salga la señal de alto no te muevas.',
    ],
    errors: ['Adivinar la técnica antes de la señal.', 'Bajar la guardia entre señales.'],
    feel: 'Atención total y respuestas explosivas.',
  },
  v3: {
    steps: [
      'En guardia, al aire (sombra) o frente al saco.',
      'Ejemplo: jab (golpe recto con la mano de adelante) → cross (golpe recto con la de atrás) → mawashi a la cabeza.',
      'Otras: kizami zuki → mawashi jodan · mawashi al abdomen y luego a la cabeza sin bajar el pie · gyaku zuki → ura mawashi.',
      'Cada combinación completa es una repetición. Cambia de combinación en cada serie. Termina siempre en guardia.',
    ],
    errors: ['Hacer los golpes sin intención para llegar rápido a la patada.', 'Bajar las manos al patear.'],
    feel: 'Fluidez entre manos y piernas.',
  },
  v4: {
    steps: [
      'En guardia.',
      'Con un saltito rápido en tu lugar, cambia los pies: el de adelante pasa atrás y el de atrás adelante.',
      'Justo al caer, lanza mawashi con la pierna que ahora quedó atrás, al cuerpo o a la cabeza.',
      'Regresa a guardia.',
    ],
    errors: ['Saltar muy alto para cambiar los pies.', 'Pausar entre el cambio y la patada.'],
    feel: 'Velocidad de pies y de cadera.',
  },

  // ---------- Kickboxing ----------
  k1: {
    steps: [
      'En guardia frente al saco, a la distancia de una patada.',
      'Da un paso corto en diagonal hacia afuera con el pie de adelante, con la punta girada hacia afuera.',
      'Gira la cadera y golpea con la espinilla (no con el pie) a la altura del muslo, como si atravesaras el saco.',
      'El brazo del mismo lado baja hacia atrás como contrapeso; la otra mano protege la cara.',
      'Regresa la pierna por el mismo camino a la guardia.',
    ],
    errors: ['Golpear con el empeine o el pie: lastima.', 'No girar el pie de apoyo.', 'Bajar las dos manos.'],
    feel: 'Potencia que sale del giro de cadera. La espinilla se acostumbra poco a poco: empieza suave.',
  },
  k2: {
    steps: [
      'En guardia frente al saco.',
      'Sube la rodilla al frente, a la altura del abdomen.',
      'Empuja el saco con la planta o la bola del pie, metiendo la cadera hacia adelante, como si empujaras una puerta.',
      'Recoge rápido la pierna a la guardia.',
    ],
    errors: ['Golpear con la punta de los dedos.', 'Inclinarte hacia atrás sin meter la cadera.'],
    feel: 'Empuje de cadera, como para alejar a alguien.',
  },
  k3: {
    steps: [
      'En guardia frente al saco.',
      'Paso de ángulo hacia afuera y gira el pie de apoyo hasta que el talón apunte al saco.',
      'Gira toda la cadera y golpea el saco a la altura del cuerpo con la espinilla o el empeine, como si atravesaras el blanco.',
      'Recupera la guardia. Cada patada con máxima potencia y descanso suficiente.',
    ],
    errors: ['Frenar la patada en la superficie del saco.', 'No girar el pie de apoyo: castiga la rodilla.', 'Bajar las manos.'],
    feel: 'Potencia de todo el cuerpo, desde el pie de apoyo hasta la cadera.',
  },
  k4: {
    steps: [
      'En guardia frente al saco. Cada repetición es una combinación completa.',
      'jab-cross-low kick · jab-cross-mawashi al cuerpo · cross-hook-low kick · teep-cross-hook · jab-cross-patada alta.',
      'Jab: golpe recto con la mano de adelante. Cross: golpe recto con la de atrás girando la cadera. Hook: gancho lateral con el brazo doblado.',
      'Al terminar cada combinación, sal hacia un lado en ángulo y vuelve a la guardia.',
    ],
    errors: ['Quedarte parado enfrente al terminar.', 'Golpear con las muñecas dobladas (usa vendas o guantes).'],
    feel: 'Ritmo de pelea: rápido, con potencia y con las manos arriba.',
  },
  k5: {
    steps: [
      'En guardia, al aire.',
      'Imagina una patada baja a tu pierna de adelante: levántala doblada, con la espinilla apuntando en diagonal hacia afuera, para bloquear con ella.',
      'Baja la pierna y contraataca de inmediato con un cross o un low kick.',
      'Con compañero, si tienes con quién, que te lance patadas bajas suaves.',
    ],
    errors: ['Bloquear con la espinilla hacia el frente (te pueden golpear la rodilla).', 'Perder el equilibrio al levantar la pierna.'],
    feel: 'Equilibrio sobre una pierna y reacción rápida.',
  },
  e4: {
    steps: [
      'Pon un cronómetro con el tiempo del round y 1 minuto de descanso.',
      'Durante el round trabaja al saco con ritmo de pelea: combinaciones, low kicks, teeps y al menos una patada alta cada 30 s.',
      'Muévete entre combinaciones, no te quedes parado.',
      'En el descanso respira hondo y camina.',
    ],
    errors: ['Empezar a tope y acabar el round sin técnica.', 'Bajar las manos cuando llega el cansancio.'],
    feel: 'Cansancio de pelea. La técnica debe aguantar hasta el final.',
  },
  e3: {
    steps: [
      'En guardia frente al saco. Usa el cronómetro de la sesión.',
      '6 segundos: mawashi al abdomen alternando piernas, lo más rápido posible.',
      '10 segundos: descanso, en guardia.',
      'Repite el número de veces indicado.',
    ],
    errors: ['Bajar la calidad de las patadas por ir rápido.'],
    feel: 'Esfuerzo máximo y corto, varias veces.',
  },
  e1: {
    steps: [
      'Pon un cronómetro con el tiempo del round.',
      'Muévete como en una pelea: adelante, atrás y en ángulo, con la guardia arriba.',
      'Mete al menos una patada cada 5 segundos, mezclando mae, mawashi, low kick y teep, más golpes de manos.',
    ],
    errors: ['Quedarte parado en un lugar.', 'Patear sin guardia.'],
    feel: 'Ritmo constante y respiración agitada.',
  },
  e2: {
    steps: [
      'En guardia frente al saco.',
      '20 segundos de mawashi alternando piernas a máxima velocidad.',
      '10 segundos de descanso. Repite las veces indicadas (8 = 4 minutos).',
    ],
    errors: ['Hacerlo a menudo: es una variante ocasional, no el formato principal.'],
    feel: 'Esfuerzo máximo y mucha falta de aire.',
  },

  // ---------- Vuelta a la calma ----------
  c1: {
    steps: [
      'Sentado en el piso con las piernas abiertas hacia los lados, la espalda recta.',
      'Inclínate al frente hasta sentir tensión en la ingle.',
      'Contrae: empuja los talones contra el piso como si quisieras cerrar las piernas, 5 segundos y sin moverte.',
      'Relaja y aprovecha para inclinarte un poco más, 10 segundos.',
      'Repite contraer–relajar durante todo el tiempo indicado.',
    ],
    errors: ['Contraer con toda la fuerza: basta con un 50 %.', 'Rebotar.'],
    feel: 'Cada vez que relajas, ganas un poco de rango.',
  },
  c2: {
    steps: [
      'Acostado boca arriba, sube una pierna estirada y sostenla con una banda, toalla o con las manos detrás del muslo.',
      'Llévala hacia ti hasta sentir tensión detrás del muslo.',
      'Contrae: empuja la pierna hacia el piso contra la banda, 5 segundos y sin moverla.',
      'Relaja y acerca la pierna un poco más, 10 segundos. Repite. Cambia de pierna.',
    ],
    errors: ['Doblar la rodilla.', 'Despegar la otra pierna del piso.'],
    feel: 'Estiramiento detrás del muslo que crece en cada repetición.',
  },
  c3: {
    steps: [
      'Hincado sobre una rodilla, con una toalla debajo y el otro pie adelante.',
      'Aprieta el glúteo de la pierna de atrás.',
      'Lleva la cadera hacia adelante sin arquear la espalda, con el tronco recto.',
      'Sostén el tiempo indicado y cambia de lado.',
    ],
    errors: ['Arquear la espalda baja.'],
    feel: 'Estiramiento al frente de la cadera de la pierna de atrás.',
  },

  // ---------- Seiza y loto ----------
  y1: {
    steps: [
      'Hincado sobre un tapete, rodillas juntas y empeines apoyados en el piso (las plantas hacia arriba).',
      'Siéntate sobre los talones. Si ya así sientes mucho estiramiento, quédate ahí.',
      'Si no, apoya las manos en el piso detrás de ti y levanta un poco las rodillas del piso, inclinándote hacia atrás.',
      'Detente al sentir el estiramiento en el empeine y el frente del tobillo. Respira y sostén.',
    ],
    errors: ['Dejar que los talones se abran hacia afuera: van juntos o un poco abiertos, en línea.', 'Levantar las rodillas de golpe.'],
    feel: 'Estiramiento en el empeine y el frente del tobillo. Nunca dolor en la rodilla.',
    easier: 'Pon una toalla enrollada bajo los tobillos.',
  },
  y2: {
    steps: [
      'Acostado de lado, con la cabeza apoyada en el brazo de abajo.',
      'Dobla la rodilla de arriba y toma el empeine o el tobillo con la mano de arriba.',
      'Lleva el talón hacia el glúteo. Las rodillas quedan juntas.',
      'Aprieta un poco el glúteo y empuja la cadera ligeramente al frente para no arquear la espalda. Sostén y cambia de lado.',
    ],
    errors: ['Arquear la espalda baja.', 'Separar la rodilla hacia adelante.'],
    feel: 'Estiramiento al frente del muslo.',
    easier: 'Usa una banda o una toalla alrededor del pie si no lo alcanzas.',
  },
  y3: {
    steps: [
      'Hincado sobre un tapete, rodillas juntas y empeines en el piso, dedos gordos juntos o cruzados.',
      'Pon un cojín firme o una toalla doblada entre los glúteos y los talones.',
      'Siéntate con la espalda recta, manos sobre los muslos. Respira tranquilo.',
      'Si sientes dolor en la rodilla, usa un cojín más grueso. Si se te duermen los pies, sal de la postura y descansa.',
      'Para salir, apoya las manos, levántate a hincado y luego a pie.',
      'Cada vez que te resulte fácil, quita una capa al cojín. La meta es seiza sin cojín.',
    ],
    errors: ['Aguantar dolor en la rodilla: esa no es la meta.', 'Abrir los talones y sentarte en el piso entre ellos (eso es otra postura y carga la rodilla de otra forma).'],
    feel: 'Estiramiento en empeines y muslos. Las rodillas pueden sentir presión, pero no dolor.',
    easier: 'Cojín más grueso, o un banco de meditación.',
  },
  y4: {
    steps: [
      'Acostado boca arriba, rodillas dobladas y pies en el piso.',
      'Cruza el tobillo derecho sobre la rodilla izquierda, formando un "4". Flexiona el pie derecho (dedos hacia ti) para proteger la rodilla.',
      'Pasa las manos detrás del muslo izquierdo y jálalo hacia el pecho hasta sentir el estiramiento en el glúteo derecho.',
      'Sostén y cambia de lado.',
      'Cuando ya te quede fácil, pasa a la paloma: en cuatro puntos, lleva una rodilla al frente con la espinilla cruzada bajo el cuerpo y estira la otra pierna atrás, con la cadera bajando hacia el piso.',
    ],
    errors: ['Dejar el pie relajado (la rodilla se tuerce).', 'Levantar la cabeza y los hombros del piso.'],
    feel: 'Estiramiento en el glúteo y el costado de la cadera de la pierna cruzada, no en la rodilla.',
    easier: 'No jales el muslo: solo cruza el tobillo y empuja suave la rodilla hacia afuera.',
  },
  y5: {
    steps: [
      'Sentado en el piso, junta las plantas de los pies y deja caer las rodillas a los lados.',
      'Toma los pies con las manos y acércalos a la cadera hasta donde sea cómodo.',
      'Siéntate derecho, y luego inclínate un poco al frente desde la cadera, con la espalda larga.',
      'No empujes las rodillas con las manos ni con los codos: deja que bajen solas.',
    ],
    errors: ['Redondear la espalda.', 'Rebotar con las rodillas como "mariposa aleteando".'],
    feel: 'Estiramiento en la ingle y la parte de adentro de los muslos.',
    easier: 'Siéntate sobre un cojín o aleja los pies de la cadera.',
  },
  y6: {
    steps: [
      'Sentado con las piernas cruzadas de forma normal, sobre un cojín.',
      'Toma un pie con una mano por el tobillo y la rodilla con la otra.',
      'Lleva el pie suavemente sobre el muslo contrario, cerca de la cadera, girando la pierna desde la cadera (no desde la rodilla).',
      'El pie queda flexionado (sin dejarlo caer). Sostén y cambia de lado.',
      'Solo intenta el loto completo cuando el medio loto te quede cómodo de los dos lados.',
    ],
    errors: ['Jalar el pie con la rodilla torcida: es la lesión típica del loto.', 'Forzar cuando la rodilla queda muy levantada: falta rotación de cadera, vuelve a la figura 4.'],
    feel: 'Estiramiento en la cadera y el glúteo. Si sientes dolor o pinchazo en la rodilla, sal de inmediato.',
    easier: 'Deja el pie sobre la espinilla contraria en lugar del muslo.',
  },
};

// Glosario para quien empieza
const GLOSSARY = [
  ['Guardia', 'Posición de pelea: de lado, un pie adelante y otro atrás al ancho de los hombros, rodillas un poco dobladas, manos arriba protegiendo la cara y codos cerca del cuerpo.'],
  ['Pie de apoyo', 'El pie que se queda en el piso mientras la otra pierna patea.'],
  ['Cámara', 'Posición de la pierna antes de patear: rodilla arriba y doblada, apuntando al blanco. De ahí sale la patada y ahí regresa.'],
  ['Gedan / chudan / jodan', 'Alturas del golpe: gedan es bajo (piernas), chudan es medio (abdomen) y jodan es alto (cabeza).'],
  ['Mae geri', 'Patada frontal: la rodilla sube al frente y el pie empuja o golpea hacia adelante.'],
  ['Mawashi geri', 'Patada circular: la pierna gira de lado hacia el blanco, golpeando con el empeine o la espinilla.'],
  ['Yoko geri', 'Patada lateral: de lado al blanco, se empuja con el canto del pie y el talón.'],
  ['Ura mawashi', 'Patada circular inversa: la pierna pasa por delante del blanco y "engancha" con el talón.'],
  ['Ushiro geri', 'Patada hacia atrás: giras dando la espalda y empujas con el talón.'],
  ['Koshi', 'La bola del pie, la parte ancha justo debajo de los dedos. Se golpea con ella en mae geri con los dedos hacia arriba.'],
  ['Sokuto', 'El canto exterior del pie, con el que se golpea en yoko geri.'],
  ['Empeine', 'La parte de arriba del pie, donde van las agujetas del tenis.'],
  ['Kizami', 'Técnica con la pierna o la mano de adelante, rápida y sin dar paso largo.'],
  ['Kizami zuki / jab', 'Golpe recto rápido con la mano de adelante.'],
  ['Gyaku zuki / cross', 'Golpe recto con la mano de atrás, girando la cadera.'],
  ['Hook', 'Gancho: golpe lateral con el brazo doblado en ángulo.'],
  ['Low kick', 'Patada circular baja al muslo del rival, golpeando con la espinilla.'],
  ['Teep', 'Patada frontal de empuje del kickboxing, para frenar o alejar al rival.'],
  ['Chequeo', 'Bloquear una patada baja levantando la espinilla.'],
  ['Sombra', 'Practicar técnicas al aire, imaginando a un rival.'],
  ['Serie y repetición', 'Una repetición es un movimiento completo. Una serie es un grupo de repeticiones seguidas. "3 × 8" son 3 series de 8 repeticiones.'],
  ['Por lado', 'La cantidad se hace con cada lado: "8 por lado" son 8 con la pierna derecha y 8 con la izquierda.'],
  ['Pirámide', 'Subir y bajar la cantidad: 1, 2, 3… hasta el número indicado, y de regreso hasta 1.'],
  ['Bisagra de cadera', 'Inclinar el tronco al frente llevando la cadera hacia atrás, con la espalda recta, como para cerrar una puerta con el glúteo. No es doblar la espalda.'],
  ['Espalda neutra', 'La espalda recta, con su curva natural: ni redondeada ni arqueada de más.'],
  ['Desplante', 'Un pie adelante y otro atrás con las dos rodillas dobladas.'],
  ['Core', 'Los músculos del abdomen, la espalda baja y la cadera que estabilizan el cuerpo.'],
  ['Isométrico / sostener', 'Mantener una posición quieto, sin moverte, contrayendo el músculo.'],
  ['Excéntrico', 'La fase en que el músculo trabaja mientras se alarga, por ejemplo al bajar lento. Es muy eficaz y deja más adolorido.'],
  ['Pliometría', 'Saltos y rebotes rápidos que entrenan la potencia: el músculo se estira y se contrae al instante, como un resorte.'],
  ['PNF', 'Estiramiento en el que contraes el músculo estirado unos segundos, lo relajas y aprovechas para estirar un poco más.'],
  ['RPE', 'Qué tan duro se sintió, del 1 (nada) al 10 (máximo esfuerzo posible).'],
  ['Seiza', 'Sentado sobre los talones con las rodillas dobladas y los empeines en el piso. Es la postura formal del dojo.'],
  ['Flor de loto', 'Sentado con las piernas cruzadas y cada pie sobre el muslo contrario. Medio loto: solo un pie sobre el muslo.'],
  ['Calentar', 'Preparar el cuerpo con movimiento suave y progresivo antes de esforzarte. Nunca patees fuerte ni alto en frío.'],
];
