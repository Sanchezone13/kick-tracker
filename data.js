// Biblioteca de ejercicios, plantillas de sesión, tests y referencias.
// levels: 5 niveles de dosis [series, cantidad]; unit 'reps', 's' o 'pyr' (pirámide 1→N→1); perSide = por lado.
// videos: claves de VIDEO_LABELS. Los enlaces NO están en el código: el usuario los carga en Perfil.
// next: variante más difícil cuando ya dominas el nivel 5.
// Los niveles suben el volumen solo hasta la dosis con respaldo (ver PLAN.md §4); después se progresa con la variante.

const PILLARS = {
  warm:  { name: 'Calentamiento', color: '#f59e0b' },
  mob:   { name: 'Movilidad articular', color: '#eab308' },
  tech:  { name: 'Técnica', color: '#3b82f6' },
  flex:  { name: 'Flexibilidad activa', color: '#a855f7' },
  pflex: { name: 'Estiramiento (F)', color: '#8b5cf6' },
  str:   { name: 'Fuerza', color: '#ef4444' },
  pow:   { name: 'Potencia', color: '#f97316' },
  spd:   { name: 'Velocidad y reacción', color: '#10b981' },
  kb:    { name: 'Kickboxing', color: '#e11d48' },
  end:   { name: 'Resistencia específica', color: '#06b6d4' },
  prev:  { name: 'Prevención', color: '#84cc16' },
  cool:  { name: 'Vuelta a la calma', color: '#64748b' },
};

const NEXT_DEFAULT = 'Sube la dificultad (más carga, más altura, menos apoyo o una variante más difícil) y vuelve al nivel 3.';

const EXERCISES = {
  // ---------- Movilidad articular (inicio del calentamiento) ----------
  m1: { name: 'Rutina articular (tobillos → rodillas → cadera)', pillar: 'mob', unit: 's', perSide: false, rest: 0,
    levels: [[1,120],[1,120],[1,120],[1,120],[1,120]],
    muscles: 'Tobillos, rodillas, cadera, columna',
    how: 'De abajo hacia arriba, lento y en todo el rango sin dolor: círculos de tobillo (10 por lado), círculos de rodilla con las manos en las rodillas (10 a cada lado), círculos amplios de cadera de pie (8 por lado) y rotaciones de tronco. Sirve para preparar el movimiento y detectar molestias antes de patear.' },
  m2: { name: 'Rodilla a la pared (tobillo del pie de apoyo)', pillar: 'mob', unit: 'reps', perSide: true, rest: 0,
    levels: [[1,8],[1,10],[1,10],[1,10],[1,10]],
    muscles: 'Tobillo (dorsiflexión), sóleo',
    how: 'Pie a unos 10 cm de la pared, lleva la rodilla a tocar la pared sin despegar el talón. Si la tocas fácil, aleja el pie 1 cm. El tobillo del pie de apoyo gira en cada mawashi.' },
  m3: { name: 'Círculos controlados de cadera (CARs)', pillar: 'mob', unit: 'reps', perSide: true, rest: 0,
    levels: [[1,3],[1,4],[1,5],[1,5],[1,5]],
    muscles: 'Rotadores y flexores de cadera, glúteo',
    how: 'De pie apoyado en una pared, sube la rodilla al frente, ábrela al lado como cámara de mawashi, llévala atrás y bájala. Lento (5-8 s por círculo), sin mover el tronco. Luego en sentido inverso.' },

  // ---------- Calentamiento dinámico ----------
  w1: { name: 'Cuerda o skipping', pillar: 'warm', unit: 's', perSide: false, rest: 15,
    levels: [[1,90],[1,120],[1,120],[1,120],[1,120]],
    muscles: 'Pantorrillas, sistema cardiovascular',
    how: 'Salta con la punta de los pies, ritmo ligero. Sube pulsaciones y temperatura.' },
  w2: { name: 'Balanceos de pierna (frontal y lateral)', pillar: 'warm', unit: 'reps', perSide: true, rest: 10,
    levels: [[1,10],[1,12],[1,12],[1,12],[1,12]], videos: ['warmup'],
    muscles: 'Isquiotibiales, aductores, flexores de cadera',
    how: 'Apóyate en una pared. Balancea la pierna con control, aumentando la amplitud poco a poco. Primero adelante-atrás y luego de lado a lado.' },
  w3: { name: 'Aperturas de cadera ("abrir la puerta")', pillar: 'warm', unit: 'reps', perSide: true, rest: 10,
    levels: [[1,8],[1,10],[1,10],[1,10],[1,10]],
    muscles: 'Rotadores de cadera, glúteo medio',
    how: 'Sube la rodilla al frente y ábrela hacia el lado como en la cámara del mawashi. Luego haz el movimiento inverso.' },
  w4: { name: 'Patadas progresivas', pillar: 'warm', unit: 'reps', perSide: true, rest: 15,
    levels: [[1,5],[1,6],[2,5],[2,5],[2,5]],
    muscles: 'Cadena completa de la patada',
    how: 'Mae, mawashi y low kick empezando a la altura gedan y subiendo hasta jodan. Velocidad al 50→80 %. Nunca patees al máximo en frío.' },

  // ---------- Técnica (karate) ----------
  t1: { name: 'Mawashi geri lento con pausa en cámara', pillar: 'tech', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,5],[2,6],[3,6],[3,7],[3,8]],
    muscles: 'Flexores y abductores de cadera, cuádriceps, pierna de apoyo',
    how: 'Cámara (2 s), extensión lenta (2 s), pausa extendida (2 s), recogida a cámara (2 s). Sin apoyar la pierna entre repeticiones si puedes. Gira el pie de apoyo.',
    next: 'Hazlo a jodan (altura de tu cara) con 3 s de pausa extendida.' },
  t2: { name: 'Mae geri técnico (sombra o saco)', pillar: 'tech', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,6],[2,8],[3,8],[3,9],[3,10]],
    muscles: 'Flexores de cadera, cuádriceps',
    how: 'Rodilla alta, impacto con el koshi (bola del pie) y recogida rápida. Cadera hacia adelante al impactar.' },
  t3: { name: 'Yoko geri lento con pausa', pillar: 'tech', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,4],[2,5],[3,5],[3,6],[3,7]],
    muscles: 'Glúteo medio, abductores, cuádriceps',
    how: 'Cámara lateral con rodilla al pecho, extensión con el canto del pie (sokuto) y pausa de 2 s. Talón por encima de los dedos.',
    next: 'Pausa a la altura de tu hombro o más, sin apoyo.' },
  t4: { name: 'Ura mawashi lento', pillar: 'tech', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,4],[2,5],[3,5],[3,6],[3,7]],
    muscles: 'Isquiotibiales, glúteo, abductores',
    how: 'Extiende la pierna por enfrente del blanco y engancha con el talón o la planta flexionando la rodilla. Controla la vuelta.' },
  t5: { name: 'Patadas sin apoyar la pierna', pillar: 'tech', unit: 'reps', perSide: true, rest: 60,
    levels: [[2,3],[2,4],[3,4],[3,5],[3,6]], videos: ['rhPyramid'],
    muscles: 'Flexores de cadera, pierna de apoyo, core',
    how: 'Mawashi seguidos sin bajar el pie al piso: chudan → jodan → chudan. Mantén la guardia y el equilibrio. Es la base del doble mawashi.' },
  t6: { name: 'Kizami mawashi con desplazamiento', pillar: 'tech', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,5],[2,6],[3,6],[3,7],[3,8]],
    muscles: 'Cadena completa',
    how: 'Desde la guardia: deslizamiento y mawashi con la pierna adelantada, a chudan o jodan. Vuelve a la guardia de inmediato. Prioriza la velocidad de recogida.' },
  t7: { name: 'Ushiro geri lento', pillar: 'tech', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,3],[2,4],[3,4],[3,5],[3,6]],
    muscles: 'Glúteo mayor, isquiotibiales, core',
    how: 'Gira mirando por encima del hombro, recoge la rodilla y empuja el talón en línea recta hacia el blanco. Vuelve a la guardia sin perder la vista del rival.' },

  // ---------- Flexibilidad activa (altura con tu propia fuerza) ----------
  f1: { name: 'Elevaciones de pierna activas (frente y lado)', pillar: 'flex', unit: 'reps', perSide: true, rest: 30,
    levels: [[2,6],[2,8],[3,8],[3,9],[3,10]], videos: ['frontRaise', 'lateralRaise'],
    muscles: 'Flexores de cadera, abductores',
    how: 'De pie junto a una pared, sube la pierna recta al frente y luego al lado solo con tu fuerza, sin balanceo. Sostén 1 s arriba. Los videos muestran las dos variantes del programa de flexibilidad.' },
  f2: { name: 'Sostener yoko (side kick hold)', pillar: 'flex', unit: 's', perSide: true, rest: 45,
    levels: [[2,5],[2,8],[3,8],[3,10],[3,12]], videos: ['sideHold'],
    muscles: 'Glúteo medio, flexores de cadera, pierna de apoyo',
    how: 'Extiende un yoko a la altura máxima que puedas mantener sin apoyarte y sostenlo. Mano en la pared solo en los niveles 1-2.',
    next: 'Sube la marca de altura en la pared y vuelve al nivel 3.' },
  f5: { name: 'Sostener mae geri (front kick hold)', pillar: 'flex', unit: 's', perSide: true, rest: 45,
    levels: [[2,5],[2,8],[3,8],[3,10],[3,12]], videos: ['frontHold'],
    muscles: 'Flexores de cadera, cuádriceps, pierna de apoyo',
    how: 'Extiende el mae geri a la máxima altura que controles y sostenlo con la cadera estable. Mano en la pared solo en los niveles 1-2.' },
  f3: { name: 'Sentadilla cosaca', pillar: 'flex', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,5],[2,6],[3,6],[3,7],[3,8]],
    muscles: 'Aductores, glúteo, tobillo',
    how: 'Piernas muy abiertas. Baja sobre una pierna con la otra estirada y la punta hacia arriba. Pecho erguido. Con mancuerna al pecho a partir del nivel 4.' },
  f4: { name: 'Transiciones 90/90 de cadera', pillar: 'flex', unit: 'reps', perSide: true, rest: 30,
    levels: [[1,6],[2,6],[2,8],[3,8],[3,8]],
    muscles: 'Rotadores internos y externos de cadera',
    how: 'Sentado con ambas rodillas a 90°, cambia de lado rotando las caderas sin usar las manos.' },
  f7: { name: 'Pirámide de yoko (sin bajar la pierna)', pillar: 'flex', unit: 'pyr', perSide: true, rest: 60,
    levels: [[2,3],[2,4],[2,5],[2,6],[2,7]], videos: ['skPyramid'],
    muscles: 'Glúteo medio, pierna de apoyo, control de cadera',
    how: 'Patea 1 yoko y recoge, luego 2 seguidos, 3… hasta N, y vuelve a bajar hasta 1, sin apoyar el pie entre patadas de la misma tanda. Altura constante.' },
  f8: { name: 'Pirámide de mawashi (sin bajar la pierna)', pillar: 'flex', unit: 'pyr', perSide: true, rest: 60,
    levels: [[2,3],[2,4],[2,5],[2,6],[2,7]], videos: ['rhPyramid'],
    muscles: 'Flexores y abductores de cadera, pierna de apoyo',
    how: 'Igual que la pirámide de yoko pero con mawashi: 1, 2, 3… N patadas seguidas y de vuelta a 1. La rodilla vuelve a cámara en cada patada.' },
  f9: { name: 'Figura de 8 (figure of 8)', pillar: 'flex', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,6],[2,8],[3,8],[3,9],[3,10]], videos: ['figure8'],
    muscles: 'Control de cadera en rango alto',
    how: 'Sigue el video del programa: con la pierna elevada, dibuja un 8 en el aire controlando la cadera, sin apoyar el pie.' },
  f10: { name: 'El cuadrado (square exercise)', pillar: 'flex', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,6],[2,8],[3,8],[3,9],[3,10]], videos: ['square'],
    muscles: 'Flexores y abductores de cadera',
    how: 'Sigue el video del programa: con la pierna en el aire, recorre las esquinas de un cuadrado (arriba, lado, abajo, centro) sin apoyar el pie.' },
  f11: { name: 'Pulsos de yoko (side kick pulse)', pillar: 'flex', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,8],[2,10],[3,10],[3,11],[3,12]], videos: ['skPulse'],
    muscles: 'Glúteo medio, abductores',
    how: 'Sigue el video del programa: con el yoko extendido arriba, haz pequeños impulsos hacia arriba sin bajar la pierna entre ellos.' },

  // ---------- Estiramiento (sesión F, del programa de flexibilidad recortado) ----------
  // Dosis: ~3-4 min por grupo muscular y sesión; la ganancia se estanca hacia los 10 min/semana.
  x1: { name: 'Split lateral', pillar: 'pflex', unit: 's', perSide: false, rest: 30,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]], videos: ['sideSplit'],
    muscles: 'Aductores', how: 'Abre las piernas al lado hasta sentir tensión fuerte pero sin dolor. Pelvis neutra, respira lento y relaja en cada exhalación.' },
  x2: { name: 'Split de rana (frog)', pillar: 'pflex', unit: 's', perSide: false, rest: 30,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]], videos: ['frog'],
    muscles: 'Aductores, rotadores de cadera', how: 'En cuatro puntos (manos y rodillas), abre las rodillas a los lados con los tobillos en línea con las rodillas y lleva la cadera atrás.' },
  x3: { name: 'Isquiotibiales sentado', pillar: 'pflex', unit: 's', perSide: false, rest: 30,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]], videos: ['seatedHam'],
    muscles: 'Isquiotibiales', how: 'Sentado con las piernas estiradas, inclínate desde la cadera con la espalda larga, no redondeada.' },
  x4: { name: 'Isquiotibiales en la pared', pillar: 'pflex', unit: 's', perSide: false, rest: 30,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]], videos: ['wallHam'],
    muscles: 'Isquiotibiales', how: 'Acostado boca arriba con las piernas apoyadas en la pared. Acércate a la pared para aumentar la tensión.' },
  x5: { name: 'Isquiotibiales de pie', pillar: 'pflex', unit: 's', perSide: true, rest: 20,
    levels: [[2,30],[2,40],[2,45],[3,40],[3,45]], videos: ['standingHam'],
    muscles: 'Isquiotibiales', how: 'Talón apoyado en un escalón o silla, pierna estirada, inclínate desde la cadera.' },
  x6: { name: 'Medio split (half split)', pillar: 'pflex', unit: 's', perSide: true, rest: 20,
    levels: [[2,30],[2,40],[2,45],[3,40],[3,45]], videos: ['halfSplit'],
    muscles: 'Isquiotibiales', how: 'Rodilla trasera en el piso, pierna delantera estirada y punta arriba. Cadera atrás y pecho al frente.' },
  x7: { name: 'Estiramiento de vallista (hurdler)', pillar: 'pflex', unit: 's', perSide: true, rest: 20,
    levels: [[2,30],[2,40],[2,45],[3,40],[3,45]], videos: ['hurdler'],
    muscles: 'Isquiotibiales y aductores', how: 'Sentado con una pierna estirada y la otra doblada, inclínate hacia la pierna estirada. Si te molesta la rodilla doblada, apoya la planta en el muslo contrario.' },
  x8: { name: 'Extensión de cadera (flexor)', pillar: 'pflex', unit: 's', perSide: true, rest: 20,
    levels: [[2,30],[2,40],[2,45],[3,40],[3,45]], videos: ['hipExt'],
    muscles: 'Psoas, recto femoral', how: 'Rodilla trasera en el piso, aprieta el glúteo de atrás y lleva la pelvis al frente. Tronco recto.' },
  x9: { name: 'Sentadilla profunda (squat stretch)', pillar: 'pflex', unit: 's', perSide: false, rest: 30,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]], videos: ['squat'],
    muscles: 'Aductores, tobillos, cadera', how: 'Baja a sentadilla profunda con los talones en el piso y los codos empujando las rodillas hacia afuera.' },
  x10: { name: 'Sentadilla en la pared (wall squat stretch)', pillar: 'pflex', unit: 's', perSide: false, rest: 30,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]], videos: ['wallSquat'],
    muscles: 'Aductores, cadera', how: 'Sigue el video del programa: sentadilla amplia con la espalda apoyada, abriendo las rodillas.' },
  x11: { name: 'Sentadilla a de pie (squat to stand)', pillar: 'pflex', unit: 's', perSide: false, rest: 30,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]], videos: ['squatToStand'],
    muscles: 'Isquiotibiales, aductores, cadera', how: 'Agarra la punta de los pies, baja a sentadilla y estira las piernas sin soltar. Movimiento continuo y lento durante todo el tiempo.' },
  x12: { name: 'Split en la pared (wall split)', pillar: 'pflex', unit: 's', perSide: false, rest: 30,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]], videos: ['wallSplit'],
    muscles: 'Aductores', how: 'Acostado con la cadera pegada a la pared y las piernas abiertas en V. La gravedad hace el trabajo; relájate.' },
  x13: { name: 'Media sentadilla lateral (half squat stretch)', pillar: 'pflex', unit: 's', perSide: true, rest: 20,
    levels: [[2,30],[2,40],[2,45],[3,40],[3,45]], videos: ['halfSquat1', 'halfSquat2'],
    muscles: 'Aductores', how: 'Baja sobre una pierna con la otra estirada al lado. Variante 1 al principio; variante 2 cuando la 1 ya te quede cómoda (ver videos).' },

  // ---------- Fuerza (mancuernas y bandas) ----------
  s1: { name: 'Sentadilla búlgara con mancuernas', pillar: 'str', unit: 'reps', perSide: true, rest: 90, load: true,
    levels: [[3,8],[3,6],[4,6],[4,5],[4,5]],
    muscles: 'Cuádriceps, glúteo (pierna de apoyo)',
    how: 'Pie trasero en una silla o banco, mancuerna en cada mano. Baja controlado (2 s) y sube rápido. Usa un peso con el que te sobren 2-3 repeticiones.',
    next: 'Sube el peso de las mancuernas y vuelve al nivel 3.' },
  s2: { name: 'Peso muerto rumano a una pierna con mancuerna', pillar: 'str', unit: 'reps', perSide: true, rest: 75, load: true,
    levels: [[2,8],[3,8],[3,10],[4,8],[4,8]],
    muscles: 'Isquiotibiales, glúteo, estabilizadores de tobillo',
    how: 'Mancuerna en la mano contraria a la pierna de apoyo. Bisagra de cadera con la espalda neutra y la pierna libre alineada con el tronco. Lento al bajar.' },
  s10: { name: 'Hip thrust con mancuerna', pillar: 'str', unit: 'reps', perSide: false, rest: 90, load: true,
    levels: [[3,10],[3,8],[4,8],[4,6],[4,6]],
    muscles: 'Glúteo mayor (extensión de cadera)',
    how: 'Espalda alta apoyada en un sillón o banco, mancuerna sobre la cadera (con una toalla). Sube la cadera apretando glúteos, pausa 1 s arriba.',
    next: 'Hazlo a una pierna y vuelve al nivel 3.' },
  s11: { name: 'Peso muerto rumano con mancuernas', pillar: 'str', unit: 'reps', perSide: false, rest: 90, load: true,
    levels: [[3,8],[3,6],[4,6],[4,5],[4,5]],
    muscles: 'Isquiotibiales, glúteo, espalda baja',
    how: 'Mancuernas pesadas. Rodillas ligeramente flexionadas, lleva la cadera atrás con la espalda neutra hasta sentir los isquiotibiales y sube empujando la cadera.' },
  s3: { name: 'Elevación de rodilla con banda (cámara)', pillar: 'str', unit: 'reps', perSide: true, rest: 60,
    levels: [[2,8],[3,8],[3,10],[3,12],[3,12]],
    muscles: 'Psoas, recto femoral',
    how: 'Amarra la banda larga en lazo alrededor de ambos pies (doblada si queda suave). Sube la rodilla por encima de la cadera de forma explosiva y sostén 1 s. Es la fuerza de la cámara.' },
  s4: { name: 'Abducción de cadera de pie con banda', pillar: 'str', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,10],[3,10],[3,12],[3,15],[3,15]],
    muscles: 'Glúteo medio y menor',
    how: 'Banda larga amarrada en lazo a los tobillos (dóblala para más tensión). Lleva la pierna al lado sin inclinar el tronco. Clave para la altura del mawashi y el yoko.' },
  s7: { name: 'Plancha lateral con elevación de pierna', pillar: 'str', unit: 's', perSide: true, rest: 45,
    levels: [[2,15],[3,20],[3,25],[3,30],[3,30]],
    muscles: 'Oblicuos, glúteo medio',
    how: 'Plancha lateral sobre el antebrazo con la pierna de arriba elevada. Cuerpo recto.' },
  s8: { name: 'Pallof press con banda (antirrotación)', pillar: 'str', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,8],[3,8],[3,10],[3,12],[3,12]],
    muscles: 'Core, oblicuos',
    how: 'Banda larga anclada a un lado (puerta o poste). Extiende los brazos al frente resistiendo la rotación. Transfiere la fuerza de la cadera al golpe.' },

  // ---------- Prevención ----------
  s5: { name: 'Plancha Copenhagen (aductores)', pillar: 'prev', unit: 's', perSide: true, rest: 60,
    levels: [[2,10],[2,15],[3,15],[3,20],[3,25]],
    muscles: 'Aductores (prevención de lesiones de ingle)',
    how: 'Plancha lateral con la pierna de arriba apoyada en una silla o banco. Niveles 1-2: apoya la rodilla (palanca corta). Niveles 3-5: apoya el tobillo (palanca larga).' },
  s6: { name: 'Curl nórdico de isquiotibiales', pillar: 'prev', unit: 'reps', perSide: false, rest: 90,
    levels: [[2,3],[2,4],[2,5],[3,5],[3,6]],
    muscles: 'Isquiotibiales (excéntrico)',
    how: 'De rodillas con los tobillos sujetos (debajo de un sillón o que alguien te los sostenga), déjate caer hacia adelante lo más lento posible. Usa las manos para amortiguar. Al principio deja los músculos muy adoloridos los días siguientes.' },
  s9: { name: 'Elevación de talón a una pierna', pillar: 'prev', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,10],[3,10],[3,12],[3,12],[3,15]],
    muscles: 'Pantorrillas, sóleo (pie de apoyo)',
    how: 'En un escalón, sube y baja lento. Con mancuerna a partir del nivel 4. La pierna de apoyo gira sobre la planta en cada mawashi.' },
  r1: { name: 'Equilibrio monopodal (ojos cerrados)', pillar: 'prev', unit: 's', perSide: true, rest: 20,
    levels: [[2,15],[2,20],[3,20],[3,25],[3,30]],
    muscles: 'Propiocepción de tobillo y rodilla',
    how: 'Sobre una pierna, con la rodilla ligeramente flexionada. Cierra los ojos (niveles 3+) o usa una almohada como superficie inestable (nivel 5).' },
  r2: { name: 'Salto monopodal y estabilización', pillar: 'prev', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,4],[2,5],[3,5],[3,6],[3,6]],
    muscles: 'Tobillo, rodilla (control del aterrizaje)',
    how: 'Salta hacia adelante sobre una pierna y aguanta el aterrizaje 2 s sin que la rodilla se vaya hacia adentro.' },

  // ---------- Potencia (progresión pliométrica) ----------
  p1: { name: 'Salto con contramovimiento (CMJ)', pillar: 'pow', unit: 'reps', perSide: false, rest: 60,
    levels: [[3,4],[3,5],[4,5],[4,5],[4,6]],
    muscles: 'Triple extensión: cadera, rodilla y tobillo',
    how: 'Baja rápido y salta al máximo. Aterriza suave y estable. Calidad máxima en cada salto: si la altura baja, para.' },
  p2: { name: 'Saltos laterales tipo patinador', pillar: 'pow', unit: 'reps', perSide: true, rest: 60,
    levels: [[2,4],[3,4],[3,5],[3,6],[4,5]],
    muscles: 'Glúteo medio, aductores, tobillo',
    how: 'Salta lateralmente de una pierna a la otra y estabiliza 1 s al caer (niveles 1-2). Luego, de forma continua y reactiva.' },
  p3: { name: 'Saltos de rodilla alterna (switch)', pillar: 'pow', unit: 'reps', perSide: true, rest: 60,
    levels: [[2,4],[3,4],[3,5],[3,6],[4,5]],
    muscles: 'Flexores de cadera explosivos',
    how: 'Desde posición de desplante, salta e intercambia las piernas en el aire llevando la rodilla de adelante muy alta.' },
  p4: { name: 'Tuck jumps (rodillas al pecho)', pillar: 'pow', unit: 'reps', perSide: false, rest: 75,
    levels: [[2,4],[3,4],[3,5],[3,6],[4,5]],
    muscles: 'Flexores de cadera, potencia reactiva',
    how: 'Salta y lleva las rodillas al pecho. Poco tiempo de contacto con el piso.' },
  p7: { name: 'Salto a escalón alto', pillar: 'pow', unit: 'reps', perSide: false, rest: 75,
    levels: [[3,4],[3,5],[4,5],[4,5],[4,6]],
    muscles: 'Potencia de piernas',
    how: 'Salta con los dos pies a un escalón o cajón firme (30-50 cm) y aterriza suave. Baja caminando, no saltando.' },
  p8: { name: 'Salto de caída (drop jump) desde escalón', pillar: 'pow', unit: 'reps', perSide: false, rest: 90,
    levels: [[2,4],[3,4],[3,5],[4,4],[4,5]],
    muscles: 'Fuerza reactiva (ciclo estiramiento-acortamiento)',
    how: 'Déjate caer desde un escalón de 20-30 cm y rebota hacia arriba al instante, con el menor tiempo de contacto posible. Si el rebote se vuelve lento, para.' },
  p9: { name: 'Salto de caída + patada', pillar: 'pow', unit: 'reps', perSide: true, rest: 90,
    levels: [[2,3],[3,3],[3,4],[4,3],[4,4]],
    muscles: 'Fuerza reactiva aplicada a la patada',
    how: 'Cae desde el escalón (20-30 cm), aterriza en guardia y lanza al instante un mawashi o low kick explosivo al saco.' },
  p5: { name: 'Patadas con banda (resistidas)', pillar: 'pow', unit: 'reps', perSide: true, rest: 90,
    levels: [[2,4],[2,5],[3,5],[3,6],[3,6]],
    muscles: 'Cadena completa de la patada',
    how: 'Banda larga amarrada al tobillo y anclada detrás o al lado. Mawashi explosivos contra la resistencia, con técnica limpia. Después haz otros ejercicios 5-8 min y luego las patadas máximas sin banda: la potenciación aparece a los minutos, no al instante.' },
  p6: { name: 'Lanzamiento rotacional (balón medicinal)', pillar: 'pow', unit: 'reps', perSide: true, rest: 60,
    levels: [[2,5],[3,5],[3,6],[3,8],[4,6]],
    muscles: 'Rotación de cadera, core',
    how: 'Requiere balón medicinal. De lado a la pared, lanza el balón rotando la cadera primero. Es la misma secuencia de la rotación pélvica del mawashi.' },

  // ---------- Velocidad y reacción ----------
  v1: { name: 'Patadas máximas en 10 s (saco)', pillar: 'spd', unit: 's', perSide: false, rest: 90,
    levels: [[2,10],[3,10],[3,10],[4,10],[4,10]],
    muscles: 'Velocidad específica',
    how: 'Mawashi chudan alternando piernas al saco, lo más rápido posible con técnica limpia, desde la misma distancia de siempre. Cuenta las patadas. Descanso completo.', countable: true },
  v2: { name: 'Reacción a señal (entrenador de reacción)', pillar: 'spd', unit: 's', perSide: false, rest: 60,
    levels: [[2,45],[2,60],[3,45],[3,60],[3,60]],
    muscles: 'Tiempo de reacción y decisión',
    how: 'La app da una técnica al azar (voz o pantalla) y la ejecutas al instante desde la guardia. Configura las técnicas y el modo en la pestaña Reacción.', reaction: true },
  v3: { name: 'Combinaciones con patada alta (sombra)', pillar: 'spd', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,5],[2,6],[3,6],[3,7],[3,8]],
    muscles: 'Coordinación y transiciones',
    how: 'Jab → cross → mawashi jodan. Kizami zuki → mawashi jodan. Mawashi chudan → jodan sin apoyar. Gyaku zuki → ura mawashi. Cambia la combinación en cada serie.' },
  v4: { name: 'Cambio de guardia + patada (switch kick)', pillar: 'spd', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,5],[2,6],[3,6],[3,7],[3,8]],
    muscles: 'Velocidad de pies y cadera',
    how: 'Cambio de guardia rápido en tu lugar y mawashi inmediato con la pierna que queda atrás, al cuerpo o a la cabeza.' },

  // ---------- Kickboxing (patadas funcionales) ----------
  k1: { name: 'Low kick al saco (espinilla al muslo)', pillar: 'kb', unit: 'reps', perSide: true, rest: 45,
    levels: [[3,6],[3,8],[4,8],[4,10],[4,10]],
    muscles: 'Rotación de cadera, pierna de apoyo',
    how: 'Paso de ángulo hacia afuera, gira el pie de apoyo y la cadera, golpea con la espinilla (no con el pie) a la altura del muslo del rival. Brazo del mismo lado baja como contrapeso y la otra mano protege la cara. Vuelve a la guardia.' },
  k2: { name: 'Teep (mae geri de empuje) al saco', pillar: 'kb', unit: 'reps', perSide: true, rest: 45,
    levels: [[3,6],[3,8],[4,8],[4,10],[4,10]],
    muscles: 'Flexores y extensores de cadera',
    how: 'Rodilla arriba y empuja con la planta o el koshi al abdomen, metiendo la cadera. Sirve para frenar y mantener la distancia. Recoge rápido a la guardia.' },
  k3: { name: 'Mawashi al cuerpo con potencia (saco)', pillar: 'kb', unit: 'reps', perSide: true, rest: 60,
    levels: [[3,5],[3,6],[4,6],[4,8],[4,8]],
    muscles: 'Cadena completa, rotación de cadera',
    how: 'Mawashi de kickboxing al cuerpo: rotación completa de cadera y pie de apoyo, impacto con la espinilla o el empeine, atravesando el blanco. Máxima potencia, cada patada como si fuera la única.' },
  k4: { name: 'Combinaciones manos + patada al saco', pillar: 'kb', unit: 'reps', perSide: false, rest: 45,
    levels: [[3,5],[3,6],[4,6],[4,8],[4,8]],
    muscles: 'Coordinación, potencia, guardia',
    how: 'Cada repetición es una combinación completa: jab-cross-low kick · jab-cross-mawashi al cuerpo · cross-hook-low kick · teep-cross-hook · jab-cross-patada alta. Termina siempre en guardia, saliendo en ángulo.' },
  k5: { name: 'Chequeo de low kick + contra', pillar: 'kb', unit: 'reps', perSide: true, rest: 45,
    levels: [[2,6],[3,6],[3,8],[4,8],[4,8]],
    muscles: 'Equilibrio, flexores de cadera, reflejo defensivo',
    how: 'En sombra: levanta la espinilla en ángulo hacia afuera para chequear una patada baja imaginaria, bájala y contraataca al instante (cross o low kick). Con compañero si tienes con quién.' },

  // ---------- Resistencia específica ----------
  e4: { name: 'Round de saco (kickboxing)', pillar: 'end', unit: 's', perSide: false, rest: 60,
    levels: [[2,120],[2,150],[3,120],[3,150],[3,180]],
    muscles: 'Resistencia de combate',
    how: 'Round al saco con ritmo de pelea: combinaciones, low kicks, teeps y al menos una patada alta cada 30 s. Descanso de 1 min entre rounds, como en kickboxing. La técnica no se pierde por el cansancio.' },
  e3: { name: 'Ráfagas de patadas 6 s / 10 s', pillar: 'end', unit: 's', perSide: false, rest: 10,
    levels: [[6,6],[8,6],[9,6],[10,6],[12,6]],
    muscles: 'Resistencia de esfuerzos repetidos',
    how: '6 s de patadas máximas al saco (mawashi alterno) y 10 s de descanso. Formato respaldado por un ensayo en deportistas de combate: más parecido al ritmo de pelea que el Tabata.' },
  e1: { name: 'Rounds de sombra con patadas', pillar: 'end', unit: 's', perSide: false, rest: 60,
    levels: [[2,60],[2,90],[3,90],[3,120],[3,120]],
    muscles: 'Resistencia específica',
    how: 'Desplazamientos de combate. Mete al menos una patada cada 5 s, mezclando mae, mawashi, low kick y teep. Intensidad de pelea real.' },
  e2: { name: 'Tabata de patadas (20 s / 10 s)', pillar: 'end', unit: 's', perSide: false, rest: 10,
    levels: [[4,20],[5,20],[6,20],[7,20],[8,20]],
    muscles: 'Capacidad anaeróbica',
    how: 'Mawashi alterno al máximo durante 20 s y descanso de 10 s. Úsalo como variante ocasional; el formato principal es el round de saco.' },

  // ---------- Vuelta a la calma ----------
  c1: { name: 'Estiramiento PNF de aductores', pillar: 'cool', unit: 's', perSide: false, rest: 15,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]],
    muscles: 'Aductores (split lateral)',
    how: 'Sentado con las piernas abiertas, empuja 5 s contra el piso (contracción), relaja y profundiza 10 s. Repite durante todo el tiempo. Solo al final de la sesión.' },
  c2: { name: 'Estiramiento PNF de isquiotibiales', pillar: 'cool', unit: 's', perSide: true, rest: 15,
    levels: [[2,30],[2,40],[3,30],[3,40],[3,45]],
    muscles: 'Isquiotibiales',
    how: 'Pierna estirada en alto. Contrae 5 s empujando hacia abajo, relaja y gana rango. Respira lento.' },
  c3: { name: 'Estiramiento de flexor de cadera de rodillas', pillar: 'cool', unit: 's', perSide: true, rest: 10,
    levels: [[1,30],[2,30],[2,40],[2,45],[3,40]], videos: ['hipExt'],
    muscles: 'Psoas, recto femoral',
    how: 'Hincado sobre una rodilla, aprieta el glúteo de la pierna de atrás y lleva la pelvis hacia adelante. Mantén el tronco recto.' },
};

// Calentamiento de todas las sesiones A-D (~13-15 min): movilidad → dinámico → patadas progresivas
const WARMUP = ['m1', 'm2', 'm3', 'w1', 'w2', 'w3', 'w4'];
// Las sesiones F (después del dojo o por la noche) solo llevan la rutina articular
const FLEX_WARMUP = ['m1'];

// Progresión pliométrica por semana (mini-fases de 2 semanas, como en el ensayo de Yu & Tian 2026)
const PLYO_BY_WEEK = {
  1: ['p1', 'p2'], 2: ['p1', 'p2'], 3: ['p1', 'p2'], 4: ['p1', 'p2'],
  5: ['p1', 'p3'], 6: ['p7', 'p3'], 7: ['p8', 'p2'], 8: ['p9', 'p2'],
  9: ['p9', 'p2'], 10: ['p9', 'p2'], 11: ['p9', 'p2'], 12: ['p1'],
};

// Plantillas por fase. 'PLYO' se sustituye por la pliometría de la semana.
// A = Jodan (técnica + fuerza), B = Potencia + velocidad, C = Flexibilidad activa + prevención, D = Kickboxing
const TEMPLATES = {
  base: {
    A: { name: 'Jodan: técnica + fuerza', main: ['t1','t3','f2','f5','s1','s10','s4','s5'], cool: ['c3'] },
    B: { name: 'Potencia inicial + patada al saco', main: ['PLYO','k3','k2','s2','s7','s6'], cool: ['c2'] },
    C: { name: 'Flexibilidad activa + prevención', main: ['f1','f3','f4','f7','f9','s6','r1','r2','s9'], cool: ['c1','c2'] },
    D: { name: 'Kickboxing: técnica y combinaciones', main: ['k1','k5','k4','v3','t5','e4','r2'], cool: ['c1','c3'] },
  },
  power: {
    A: { name: 'Jodan: técnica + fuerza pesada', main: ['t5','t1','f2','s1','s11','s10','s3','s5'], cool: ['c3'] },
    B: { name: 'Potencia + velocidad de patada', main: ['PLYO','p5','s7','s8','v1','k3','s6'], cool: ['c2'] },
    C: { name: 'Flexibilidad activa + prevención', main: ['f2','f7','f8','f10','f3','s6','r2','s9'], cool: ['c1','c2'] },
    D: { name: 'Kickboxing: potencia y rounds', main: ['k4','k1','k2','v3','k5','e4'], cool: ['c1','c3'] },
  },
  specific: {
    A: { name: 'Jodan en combinación + fuerza', main: ['t6','t5','t7','v4','s1','s10','s3','s5'], cool: ['c3'] },
    B: { name: 'Potencia reactiva + velocidad', main: ['PLYO','p5','s7','v1','e3','s6'], cool: ['c2'] },
    C: { name: 'Flexibilidad activa + prevención', main: ['f2','f5','f7','f11','s6','r1','r2','s9'], cool: ['c1','c2'] },
    D: { name: 'Kickboxing: rounds + reacción', main: ['v2','k4','k5','k1','e4'], cool: ['c1','c3'] },
  },
  deload: {
    A: { name: 'Jodan suave', main: ['t1','t3','f2','s4','s5'], cool: ['c3'] },
    B: { name: 'Potencia corta (calidad)', main: ['PLYO','v1','s6'], cool: ['c2'] },
    C: { name: 'Movilidad', main: ['f1','f2','f4','r1'], cool: ['c1','c2'] },
    D: { name: 'Kickboxing ligero', main: ['k4','v2','k5'], cool: ['c1','c3'] },
  },
};

// Sesiones F: el programa de flexibilidad del PDF, recortado a la dosis útil (~3-4 min por grupo y sesión).
// Rotan en orden. Cada una lleva un estiramiento de aductores para llegar a ~10 min/semana.
const FLEX_SESSIONS = [
  { key: 'F1', name: 'F1 · Split lateral', main: ['x1','x7','x12','f8','f11'] },
  { key: 'F2', name: 'F2 · Isquiotibiales y split frontal', main: ['x3','x6','x8','x2','f5','f1'] },
  { key: 'F3', name: 'F3 · Cadera y aductores', main: ['x13','x8','x4','f9','f2'] },
  { key: 'F4', name: 'F4 · Sentadillas', main: ['x9','x10','x5','x11','f7','f10'] },
];

const PHASES = [
  { id: 'base', name: 'Base', weeks: [1,2,3,4], desc: 'Movilidad, fuerza con mancuernas, técnica lenta de jodan y bases de kickboxing.' },
  { id: 'power', name: 'Potencia', weeks: [5,6,7,8], desc: 'Pliometría progresiva (hasta salto de caída + patada), fuerza pesada y patadas con banda.' },
  { id: 'specific', name: 'Específica', weeks: [9,10,11], desc: 'Patada alta en combinación, rounds de kickboxing y reacción.' },
  { id: 'deload', name: 'Descarga y tests', weeks: [12], desc: 'Volumen −40 %. Repite los tests y la autoevaluación técnica.' },
];
// Semanas ligeras: volumen −40 % y tests, con el cuerpo fresco
const LIGHT_WEEKS = [4, 8, 12];

// Sesiones según el número de días elegidos (mínimo 3)
const WEEK_SPLITS = {
  2: ['A','D'],
  3: ['A','B','D'],
  4: ['A','B','C','D'],
  5: ['A','B','C','D','B'],
  6: ['A','B','C','D','A','B'],
};
// Si es kata, la sesión D se cambia por C
const GOAL_SWAP = { kata: { D: 'C' } };

// Días de la semana (0 = domingo, como Date.getDay). La semana se muestra de lunes a domingo.
const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const WEEKDAYS_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const MIN_TRAIN_DAYS = 3, MAX_TRAIN_DAYS = 6;
// Días por defecto si el perfil es antiguo (solo tenía un número de días)
const DEFAULT_TRAIN_DAYS = { 2: [2, 4, 6], 3: [2, 4, 6], 4: [1, 2, 4, 6], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };

// Videos del programa de flexibilidad. Los enlaces se cargan en Perfil (no se publican con la app).
const VIDEO_LABELS = {
  intro: 'Introducción al programa', warmup: 'Calentamiento',
  halfSquat1: 'Media sentadilla (variante 1)', halfSquat2: 'Media sentadilla (variante 2)',
  frog: 'Split de rana', seatedHam: 'Isquiotibiales sentado', sideSplit: 'Split lateral', squat: 'Sentadilla profunda',
  wallHam: 'Isquiotibiales en la pared', hipExt: 'Extensión de cadera', standingHam: 'Isquiotibiales de pie',
  squatToStand: 'Sentadilla a de pie', hurdler: 'Vallista', wallSquat: 'Sentadilla en la pared',
  halfSplit: 'Medio split', wallSplit: 'Split en la pared', lateralRaise: 'Elevaciones laterales',
  figure8: 'Figura de 8', sideHold: 'Sostener yoko', square: 'El cuadrado', frontRaise: 'Elevación frontal',
  frontHold: 'Sostener mae geri', rhPyramid: 'Pirámide de mawashi', skPyramid: 'Pirámide de yoko', skPulse: 'Pulsos de yoko',
};

// ---------- Tests ----------
// Orden fijo de la batería: flexibilidad → altura → fuerza → saltos → velocidad → resistencia (al final).
// score: umbrales para puntuar 1-5 (orientativos, no normas científicas). ratio: se divide entre la estatura.
// noise: cambio mínimo que se puede considerar real (estimación, sin fuente publicada para la mayoría).
// legacy: métrica antigua; ya no se pide, pero se muestra si tienes datos.
const METRICS = [
  { id: 'splitAngle', pillar: 'flex', name: 'Apertura de split lateral (ángulo)', unit: '°', dir: 'up', noise: 5,
    th: [90, 110, 130, 150],
    how: 'Tras calentar, abre las piernas al lado al máximo. Toma una foto de frente con el teléfono a la altura de la cadera y mide el ángulo entre las piernas (con cualquier app de transportador o en pantalla). No depende del largo de tus piernas.' },
  { id: 'kickFront', pillar: 'flex', name: 'Altura de elevación frontal activa', unit: 'cm', dir: 'up', ratio: true, noise: 3,
    th: [0.45, 0.55, 0.65, 0.75],
    how: 'De pie junto a una pared, sube la pierna recta al frente SIN impulso y sostenla 2 s. Mide del piso al talón.' },
  { id: 'hold', pillar: 'flex', name: 'Sostener yoko a la altura de la cadera', unit: 's', dir: 'up', noise: 3,
    th: [3, 8, 15, 25],
    how: 'Marca en la pared la altura de tu cadera. Extiende el yoko por encima de la marca, sin apoyo, y cronometra hasta que el talón baja de la marca. Peor lado.' },
  { id: 'kickSide', pillar: 'tech', name: 'Altura máxima de mawashi (meta: tu cara)', unit: 'cm', dir: 'up', ratio: true, noise: 3,
    th: [0.6, 0.7, 0.8, 0.88],
    how: 'Mawashi a la máxima altura con técnica controlada contra una marca de cinta adhesiva en la pared o el saco. Mide del piso al empeine. Tu cara está a ~88 % de tu estatura: esa es la meta jodan.' },
  { id: 'bulgarian', pillar: 'str', name: 'Sentadilla búlgara (máx. reps)', unit: 'reps', dir: 'up', noise: 2,
    th: [8, 15, 22, 30],
    how: 'Con peso corporal, repeticiones completas con buena técnica en la pierna más débil.' },
  { id: 'kneeHold', pillar: 'str', name: 'Rodilla arriba sostenida (cámara)', unit: 's', dir: 'up', noise: 4,
    th: [10, 20, 30, 45],
    how: 'De pie, sube la rodilla por encima de la cadera sin apoyo y sostén. Segundos hasta que baja (peor lado).' },
  { id: 'copenhagen', pillar: 'prev', name: 'Plancha Copenhagen (palanca corta)', unit: 's', dir: 'up', noise: 4,
    th: [10, 20, 30, 45],
    how: 'Plancha lateral con la rodilla de arriba apoyada en un banco y la pierna de abajo en el aire. Segundos (peor lado).' },
  { id: 'nordic', pillar: 'prev', name: 'Curl nórdico: control de caída', unit: 'nivel', dir: 'up', choice: true, noise: 1,
    th: [2, 3, 4, 5],
    options: ['1 · Caigo casi de inmediato', '2 · Controlo ~30°', '3 · Controlo ~45°', '4 · Controlo ~60°', '5 · Controlo hasta el piso'],
    how: 'De rodillas con los tobillos sujetos, déjate caer lento. ¿Hasta dónde controlas la caída?' },
  { id: 'calf', pillar: 'prev', name: 'Elevación de talón a una pierna', unit: 'reps', dir: 'up', noise: 2,
    th: [10, 15, 20, 25],
    how: 'Repeticiones completas a una pierna hasta el fallo (pierna más débil).' },
  { id: 'balanceErr', pillar: 'prev', name: 'Equilibrio ojos cerrados: errores en 20 s', unit: 'errores', dir: 'down', noise: 2,
    th: [8, 5, 3, 1],
    how: 'Sobre la pierna más débil, manos en la cadera, ojos cerrados, 20 s. Cuenta un error cada vez que abres los ojos, apoyas el otro pie, quitas las manos de la cadera o das un salto. Más fiable que cronometrar.' },
  { id: 'cmj', pillar: 'pow', name: 'Salto vertical (CMJ)', unit: 'cm', dir: 'up', noise: 2,
    th: [25, 32, 40, 48],
    how: 'Graba el salto en cámara lenta, con manos en la cadera. Mide el tiempo de vuelo (despegue → aterrizaje) y escríbelo abajo: la app calcula la altura. Es más fiable que la marca en la pared.' },
  { id: 'broad', pillar: 'pow', name: 'Salto horizontal a pies juntos', unit: 'cm', dir: 'up', noise: 6,
    th: [170, 200, 225, 250],
    how: 'Desde parado, salta hacia adelante y aterriza estable. Mide hasta el talón más atrasado.' },
  { id: 'kicks10', pillar: 'spd', name: 'Patadas en 10 s (FSKT-10)', unit: 'patadas', dir: 'up', noise: 2,
    th: [12, 16, 20, 24],
    how: 'Mawashi chudan alternando piernas al saco, siempre a la misma distancia (marca el piso) y desde la misma guardia. Usa el cronómetro de test. Cuenta solo las limpias; mejor si grabas y cuentas en el video.' },
  { id: 'reactionChoice', pillar: 'spd', name: 'Reacción de elección (mediana)', unit: 'ms', dir: 'down', noise: 25,
    th: [560, 500, 450, 400],
    how: 'Test de la pestaña Reacción: toca el lado que se enciende. Mediana de 10 intentos. Hazlo siempre en el mismo teléfono. Es un dato secundario: en combate pesa más anticipar al rival.' },
  { id: 'fsktMult', pillar: 'end', name: 'Patadas en 5 × 10 s (FSKT-mult)', unit: 'patadas', dir: 'up', parts: 5, noise: 6,
    th: [60, 75, 90, 105],
    how: 'Cinco series de 10 s de mawashi alterno al saco con 10 s de descanso (usa el cronómetro de test). Escribe las patadas de cada serie: la app calcula el total y el índice de fatiga. Hazlo al final de la batería.' },
  { id: 'fsktDI', pillar: 'end', name: 'Índice de fatiga (FSKT-mult)', unit: '%', dir: 'down', computed: true, noise: 4,
    th: [25, 18, 12, 7],
    how: 'Se calcula solo: cuánto cae tu rendimiento entre series. Menos es mejor.' },
  // Antiguas
  { id: 'splitSide', legacy: true, pillar: 'flex', name: 'Split lateral (pelvis-piso)', unit: 'cm', dir: 'down', th: [40, 25, 15, 5] },
  { id: 'splitFront', legacy: true, pillar: 'flex', name: 'Split frontal (pelvis-piso)', unit: 'cm', dir: 'down', th: [40, 25, 15, 5] },
  { id: 'balance', legacy: true, pillar: 'prev', name: 'Equilibrio ojos cerrados (segundos)', unit: 's', dir: 'up', th: [5, 12, 20, 30] },
  { id: 'reaction', legacy: true, pillar: 'spd', name: 'Tiempo de reacción simple', unit: 'ms', dir: 'down', th: [400, 340, 290, 250] },
  { id: 'kicks60', legacy: true, pillar: 'end', name: 'Patadas en 60 s', unit: 'patadas', dir: 'up', th: [35, 50, 60, 70] },
];

// Pilares que heredan la puntuación de otro cuando no tienen métrica propia
const PILLAR_FALLBACK = { warm: 'flex', cool: 'flex', mob: 'flex', pflex: 'flex', kb: 'spd' };

// Referencias publicadas para comparar tus resultados (solo datos con fuente).
const REFERENCES = [
  { metric: 'kickSide', text: 'Meta jodan: tu cara está a ~88 % de tu estatura. No hay normas publicadas de altura de patada; la referencia es tu propia cara.' },
  { metric: 'kicks10', text: 'Taekwondistas adolescentes entrenados: de 22 a 26 patadas en 10 s tras 4 semanas de ráfagas 6 s / 10 s (Ouergui et al. 2020).', url: 'https://doi.org/10.3390/ijerph17124506' },
  { metric: 'fsktMult', text: 'Taekwondistas: de 90 a 107 patadas en el FSKT-mult tras 9 semanas de entrenamiento específico (+19 %; Santos & Franchini 2016).', url: 'https://doi.org/10.1007/s11332-016-0300-2' },
  { metric: 'cmj', text: 'La pliometría mejora el salto ~8,7 % de media (metaanálisis, Markovic 2007). En taekwondo de élite, +4,2 % en 8 semanas (Yu & Tian 2026).', url: 'https://pubmed.ncbi.nlm.nih.gov/17347316/' },
  { metric: 'reactionChoice', text: 'La reacción simple o de elección no predice el éxito en kumite: los expertos son más rápidos porque anticipan al rival. Espera pocos cambios aquí.' },
];

// ---------- Autoevaluación técnica por video ----------
const TECH_CRITERIA = [
  { id: 'chamber', name: 'Cámara: la rodilla sube alta y apunta al blanco antes de extender' },
  { id: 'pivot', name: 'Pivote del pie de apoyo (gira lo necesario, talón hacia el blanco en mawashi)' },
  { id: 'hip', name: 'Cadera: rota o empuja hacia el blanco' },
  { id: 'height', name: 'Altura con control (sin inclinar el tronco de más)' },
  { id: 'recoil', name: 'Recogida rápida a cámara' },
  { id: 'guard', name: 'Guardia de manos durante la patada' },
  { id: 'balance', name: 'Equilibrio al terminar y vuelta a la guardia' },
];
const TECH_KICKS = [
  { id: 'mae', name: 'Mae geri', group: 'Karate', tip: 'Impacto con el koshi y cadera al frente.' },
  { id: 'mawashiJ', name: 'Mawashi geri jodan', group: 'Karate', tip: 'Llega a la altura de tu cara con control y recoge.' },
  { id: 'yoko', name: 'Yoko geri', group: 'Karate', tip: 'Talón por encima de los dedos, golpe con el sokuto.' },
  { id: 'ura', name: 'Ura mawashi', group: 'Karate', tip: 'Extiende por enfrente y engancha con el talón.' },
  { id: 'ushiro', name: 'Ushiro geri', group: 'Karate', tip: 'Mira por encima del hombro y empuja en línea recta.' },
  { id: 'low', name: 'Low kick', group: 'Kickboxing', tip: 'Impacta con la espinilla, no con el pie. Mano contraria protege la cara.' },
  { id: 'teep', name: 'Teep (mae geri de empuje)', group: 'Kickboxing', tip: 'Empuja con la cadera y recupera la distancia.' },
  { id: 'body', name: 'Mawashi al cuerpo', group: 'Kickboxing', tip: 'Atraviesa el blanco con rotación completa.' },
  { id: 'highCombo', name: 'Patada alta en combinación', group: 'Kickboxing', tip: 'Llega a la cabeza después de las manos sin telegrafiarla.' },
];

const REACTION_CUES = {
  'Mae geri': ['Mae geri izquierda', 'Mae geri derecha'],
  'Mawashi chudan': ['Mawashi chudan izquierda', 'Mawashi chudan derecha'],
  'Mawashi jodan': ['Mawashi jodan izquierda', 'Mawashi jodan derecha'],
  'Ura mawashi': ['Ura mawashi izquierda', 'Ura mawashi derecha'],
  'Yoko geri': ['Yoko geri izquierda', 'Yoko geri derecha'],
  'Ushiro geri': ['Ushiro geri'],
  'Low kick': ['Low kick izquierda', 'Low kick derecha'],
  'Teep': ['Teep izquierda', 'Teep derecha'],
  'Patada al cuerpo': ['Patada al cuerpo izquierda', 'Patada al cuerpo derecha'],
  'Chequeo': ['Chequea izquierda', 'Chequea derecha'],
  'Jab-cross-low kick': ['Jab, cross, low kick'],
  'Jab-cross-patada alta': ['Jab, cross, patada alta'],
  'Esquiva': ['Esquiva atrás', 'Esquiva lateral'],
};
