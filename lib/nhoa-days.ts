import type { NhoaDay, Track } from "./nhoa-types";

// Source defaults are only used for Nhoa. Admin-authored cards take precedence.
// Music links verified against the artists' own YouTube channels, 9 October 2026.
const tracks: Record<string, Track> = {
  zerbait: {
    title: "Zerbait asmatuko dugu",
    artist: "Berri Txarrak",
    youtubeId: "Td7XW61oURA",
    note: "El origen de este pequeño problema de programación.",
  },
  ikusi: {
    title: "Ikusi Arte",
    artist: "Berri Txarrak",
    youtubeId: "1q6D34_xYRM",
    note: "Guitarras. Euskera. Cero campanitas. Así sí.",
  },
  gasolina: {
    title: "Gasolina",
    artist: "Daddy Yankee",
    youtubeId: "CCF1_jI8Prk",
    note: "Patrimonio del sandungueo. No se discute con un clásico.",
  },
  sol: {
    title: "Salió el Sol",
    artist: "Don Omar",
    youtubeId: "Z-3su2ov8Vg",
    note: "Una subida de energía que no exige levantarse. Aunque puedes.",
  },
  fiebre: {
    title: "Fiebre",
    artist: "Bad Gyal",
    youtubeId: "h_W5X7PpcVg",
    note: "La concesión estaba anunciada. Esto ya constaba en el contrato.",
  },
  aldapan: {
    title: "Aldapan Gora",
    artist: "Huntza",
    youtubeId: "ONsp-SMT6is",
    note: "Hoy cambiamos las guitarras por otra forma de mover un pie.",
  },
};

// Musical editorial plan: Leo chooses every replacement. Never invent video IDs
// or a Spotify playlist. A null ID is rendered as a non-playable reserved slot.
const pendingTrack = (title: string): Track => ({
  title,
  artist: "Selección pendiente",
  youtubeId: null,
  pending: true,
  note: "Esta canción todavía está esperando su elección. Sin relleno y sin repetir por accidente.",
});
export const nhoaMusicPlan = {
  1: [tracks.zerbait],
  3: [tracks.gasolina, tracks.sol],
  6: [tracks.ikusi],
  10: [tracks.fiebre],
  14: [tracks.aldapan],
  17: [pendingTrack("Cara A · Por elegir"), pendingTrack("Cara B · Por elegir")],
  24: [pendingTrack("Penúltima canción · Por elegir"), pendingTrack("Última canción · Por elegir")],
} satisfies Record<number, Track[]>;
export const nhoaSpotifyPlaylistUrl: string | null = null;
export const nhoaMusicCollection = Object.entries(nhoaMusicPlan).flatMap(
  ([number, selection]) => selection.map((track) => ({ day: Number(number), track })),
);

// Upgrade only verbatim copies of our previous proposals saved in Admin.
// Any personalized title or message still wins; no database edits are needed.
const previousNhoaProposals: Record<number, [string, string]> = {
  2: ["El tribunal de los perros", "Hoy te toca impartir justicia. Hay tres sospechosos y absolutamente ninguna intención de ser imparcial.\n**Abre sus expedientes.** La objetividad está sobrevalorada cuando hay patas."],
  9: ["A ver dónde estaba el perro", "Un pequeño ejercicio de memoria. Sin notas, sin cronómetro y sin un señor diciendo que tienes que mejorar.\nEncuentra las cuatro parejas. Si tardas, diremos que estabas disfrutando del diseño."],
  11: ["Una aventura sin salir de casa", "Hoy vas a protagonizar una aventura. No te asustes: la distancia máxima al sofá está controlada.\nToma decisiones importantes. O decisiones de estar por casa, que también agotan."],
  17: ["Duelo sin daño a la dignidad", "La cara A quiere gasolina. La cara B dice que salió el sol. Tú puedes elegir sin hacer una declaración pública de gustos musicales.\nEl sandungueo también es cultura. Lo pone en las instrucciones, así que es jurídicamente vinculante en este navegador."],
  21: ["Entrada para el Sofá Arena", "La cola es corta, los baños están cerca y nadie te va a levantar el móvil delante de la cara.\nConcierto doméstico: elige Berri Txarrak o Bad Gyal. El cartel no teme a las contradicciones."],
  23: ["La cinta para después", "Penúltima puerta. He reunido las canciones para que no tengas que hacer arqueología del calendario.\nPuedes volver a la primera o saltar directamente a Bad Gyal. No voy a auditar tus decisiones. Tengo suficiente con mis archivos."],
};

const day = (
  number: number,
  title: string,
  category: string,
  message: string,
  experience: NhoaDay["experience"],
): NhoaDay => ({
  day: number,
  title,
  category,
  message,
  experience,
  accent: ["ruby", "pine", "gold"][(number - 1) % 3],
  mediaType: "none",
  mediaUrl: "",
  linkUrl: "",
});

export const nhoaDays: NhoaDay[] = [
  {
    day: 1,
    title: "Instrucciones de uso",
    accent: "ruby",
    mediaType: "youtube",
    mediaUrl: "https://www.youtube.com/watch?v=Td7XW61oURA",
    linkUrl: "",
    message: `**Bienvenida a tu calendario.**
Durante los próximos 24 días vas a ir encontrando canciones, recuerdos, tonterías, cosas que probablemente te hagan gracia y alguna que otra prueba de que presto más atención de la que parece.

No hace falta emocionarse.
Puedes seguir siendo borde con normalidad.

Solo hay tres normas:

1. **Una puerta al día.** Nada de intentar adelantar acontecimientos como una señora impaciente.
2. Si aparece un perro, se considera automáticamente contenido de calidad.
3. Si algo te da vergüenza ajena, recuerda que yo he tenido que programarlo, así que aquí sufrimos todos.

Habrá rock en euskera.
Habrá alguna concesión al reguetón antiguo porque el sandungueo también es cultura.
Puede aparecer Bad Gyal.
Puede aparecer Orlando Bloom por motivos estrictamente científicos.
Y prometo intentar mantener el fútbol en niveles legalmente tolerables.

**Día 1 desbloqueado.**

_Ahora puedes abrir la puerta. Y luego irte a dormir, que seguramente ya tienes sueño._
---gift---
**TRACK 01 // ZERBAIT ASMATUKO DUGU**
Debía empezar esto con algo digno, y los villancicos descartados por motivos de salud pública.
Así que Berri Txarrak. _Ya se me ocurrirá algo._ Quedan 23 días más.`,
  },
  day(
    2,
    "Freddie contra el mundo",
    "Contenido de calidad",
    "Hoy el tribunal se reúne por Freddie. Fred. Fre. Mi perro, según yo; tu perro, según la aburrida realidad administrativa.\n**Abre los expedientes.** Son cargos imaginarios: no tengo pruebas de nada y tampoco intención de ser imparcial.",
    {
      kind: "files",
      label: "Expediente FRE · Custodia sentimental compartida",
      verdict:
        "FREDDIE, ABSUELTO. La jueza lo quiere, el fiscal también y el perro ni siquiera sabe que existe este juicio. Mi perro. Bueno, vale: el tuyo.",
      items: [
        {
          label: "Freddie · Identidad oficial",
          symbol: "🐕",
          text: "Cargo imaginario: monopolizar la atención. Defensa: es Freddie. El tribunal considera que esto ya es un argumento jurídico completo.",
        },
        {
          label: "Fred · Alias de confianza",
          symbol: "🐶",
          text: "Cargo imaginario: provocar que yo diga «mi perro» con una seguridad documental bastante discutible. La propietaria puede protestar. Se admitirá su protesta mientras acariciamos al acusado.",
        },
        {
          label: "Fre · Versión de bolsillo",
          symbol: "🐾",
          text: "Cargo imaginario: tener tres nombres y conseguir que todos sean mejores que cualquier contraseña. Prueba decisiva: sigue siendo el mismo perro. Contenido de calidad, sin apelación.",
        },
      ],
    },
  ),
  day(
    3,
    "Arqueología del sandungueo",
    "Cara A / Cara B",
    "Hay canciones que envejecen. Y luego están las que convierten cualquier cocina en una discoteca con mala iluminación.\nHoy excavamos dos piezas de patrimonio. **Elige una cara de la cinta.**",
    {
      kind: "music",
      label: "Mixtape 01 · Perreo de archivo",
      tracks: nhoaMusicPlan[3],
    },
  ),
  day(
    4,
    "Licencia para no hacer nada",
    "Documento muy poco oficial",
    "He consultado a un comité compuesto por mí mismo y una pestaña del navegador. La conclusión es unánime: hoy no necesitas justificar tu cansancio.\nTu certificado está listo. La productividad puede presentar una reclamación por escrito.",
    {
      kind: "certificate",
      label: "Ministerio del sofá",
      heading: "Nhoa tiene permiso",
      lines: [
        "Para quedarse en casa.",
        "Para no contestar inmediatamente.",
        "Para tener sueño sin aportar documentación.",
      ],
      footer:
        "Válido hasta que te apetezca. Firma: alguien que tampoco quiere madrugar.",
    },
  ),
  day(
    5,
    "Control de bordes",
    "Test sin rigor alguno",
    "No vamos a cambiar tu personalidad. Bastante trabajo ha dado programar el calendario.\nTres preguntas para calibrar el nivel de contacto humano admisible hoy. **Aquí ninguna respuesta suspende.**",
    {
      kind: "quiz",
      questions: [
        {
          text: "Alguien te dice «sonríe un poco». Tú…",
          answers: [
            "Sonrío por educación. Qué esfuerzo.",
            "Le miro hasta que entienda.",
            "Solicito una orden judicial.",
          ],
        },
        {
          text: "Te proponen un plan sin hora de volver.",
          answers: [
            "Pregunto si hay comida.",
            "Pregunto si hay perros.",
            "Pregunto si puedo no ir.",
          ],
        },
        {
          text: "¿Cuánta conversación soportas ahora?",
          answers: [
            "Un rato. No os vengáis arriba.",
            "La justa para pedir la cena.",
            "Este botón ya cuenta como conversación.",
          ],
        },
      ],
      results: [
        {
          title: "Borde de cortesía",
          text: "Todavía hay margen de negociación. Que nadie lo confunda con entusiasmo.",
        },
        {
          title: "Borde con denominación de origen",
          text: "Trato selectivo, ironía estable y una excepción si aparece un perro.",
        },
        {
          title: "Borde de edición limitada",
          text: "Hoy el acceso al público está cerrado. Las visitas pueden dejar una canción y retirarse.",
        },
      ],
    },
  ),
  day(
    6,
    "Hoy no hay campanitas",
    "Track 02",
    "Volvemos a terreno seguro: Berri Txarrak.\nPuedes escucharla muy seria, como si estuvieras evaluando la selección. Yo aceptaré ese gesto como una crítica musical bastante generosa.",
    {
      kind: "music",
      label: "Guitarras antes que villancicos",
      tracks: nhoaMusicPlan[6],
    },
  ),
  day(
    7,
    "El expediente Bloom",
    "Investigación cuestionable",
    "Orlando Bloom tenía que aparecer. Lo advertí el primer día; esto es transparencia institucional.\nTres carpetas, una investigación y un presupuesto científico de cero euros. **Desclasifica las pruebas.**",
    {
      kind: "files",
      label: "Archivo O.B. · Confidencial, más o menos",
      items: [
        {
          label: "Hipótesis elfo",
          symbol: "🏹",
          text: "Posible variable relevante: pelo impecable después de combatir. Nuestra capacidad para sobrevivir al viento queda en evidencia.",
        },
        {
          label: "Hipótesis pirata",
          symbol: "⛵",
          text: "Posible variable relevante: camisa y espada. No hace falta un doctorado para sospechar que el vestuario ayuda.",
        },
        {
          label: "Conclusión provisional",
          symbol: "🔬",
          text: "Los datos son insuficientes. Habrá que seguir mirando. Qué sacrificio tan enorme por el avance del conocimiento.",
        },
      ],
    },
  ),
  day(
    8,
    "Excusas de bolsillo",
    "Servicio de utilidad dudosa",
    "A veces no te apetece un plan, pero sí te apetece evitar la explicación. He creado un departamento para eso.\nPulsa y recoge una excusa. No me hago responsable si la dices con tu cara habitual y se nota todo.",
    {
      kind: "generator",
      label: "Departamento de bajas sociales",
      button: "Necesito otra excusa",
      entries: [
        "Tengo un compromiso inaplazable con la parte horizontal de mi casa.",
        "Estoy esperando una entrega. De energía. Lleva semanas de retraso.",
        "Freddie ha presentado una solicitud de atención prioritaria. Es mi perro. Tu perro. Nuestro conflicto administrativo favorito.",
        "He alcanzado el límite de palabras de hoy. Esta explicación es un gasto extraordinario.",
        "Estoy realizando una auditoría de mantas. El procedimiento exige inmovilidad.",
        "Tengo que escuchar una canción en euskera y mirar al vacío con intensidad.",
      ],
    },
  ),
  day(
    9,
    "Sábado, mediodía. Dos patatas.",
    "Valorant · Dúo de riesgo moderado",
    "Hay parejas que dedican el sábado al mediodía a hacer cosas productivas. Nosotros jugamos a Valorant y ofrecemos al rango una experiencia experimental.\n**Prepara la siguiente partida.** Nuestra puntería puede fallar; la cita de los sábados tiene bastante más precisión.",
    {
      kind: "quiz",
      retryLabel: "Otra partida. Qué puede salir mal.",
      questions: [
        { text: "Es sábado al mediodía. ¿El plan?", answers: ["Valorant contigo. El rango que se apañe.", "Entrenar la puntería antes. Suena sospechosamente serio.", "Entrar y confiar en que hoy las patatas vengan mejor cocinadas."] },
        { text: "La ronda se complica. ¿Diagnóstico?", answers: ["Nos falta coordinación. Un concepto precioso.", "El rival ha cometido la grosería de apuntar bien.", "Patata yo, patata tú. Agricultura cooperativa."] },
        { text: "¿Qué salvamos del marcador?", answers: ["Que hemos jugado juntos.", "Las risas. El informe de bajas mejor no lo imprimimos.", "El sábado siguiente. Evidentemente reincidiremos."] },
      ],
      results: [
        { title: "Dúo estable. Rango discutible.", text: "No prometemos subir. Sí repetir el plan contigo. A estas alturas eso tiene más mérito que una buena estadística." },
        { title: "Táctica: pasarlo bien y negar las pruebas.", text: "La partida no se ha perdido: se ha convertido en material para la siguiente broma del sábado." },
        { title: "Patatas de confianza.", text: "Dos jugadores, pocas garantías competitivas y una cita al mediodía que merece conservarse. GG. Más o menos." },
      ],
    },
  ),
  day(
    10,
    "La concesión prometida",
    "Track 03",
    "Bad Gyal. Para que conste que aquel aviso del día 1 no era publicidad engañosa.\nSi mueves un pie, cuenta. Si haces como que no lo has movido, también.",
    {
      kind: "music",
      label: "Una pequeña subida de temperatura",
      tracks: nhoaMusicPlan[10],
    },
  ),
  day(
    11,
    "Radio Nhoa · Edición de madrugada",
    "Entre las 02:00 y las 02:30",
    "A veces sales de fiesta y llega uno de esos audios avisando de que vuelves a casa. Entre las dos y las dos y media: tu franja de emisión, sin patrocinadores.\nNo he puesto aquí ninguno de tus audios. Esto es una pequeña recreación en texto del servicio de noticias que sí me gusta recibir.",
    {
      kind: "adventure",
      label: "RADIO NHOA · BOLETÍN DE VUELTA A CASA",
      nodes: [
        {
          text: "Noche de fiesta. Llega tu aviso de vuelta a casa. La radio más pequeña del mundo acaba de iniciar la emisión. ¿Qué hacemos?",
          choices: [
            { label: "Escuchar el parte de vuelta", next: 1 },
            { label: "Consultar el horario de emisión", next: 2 },
          ],
        },
        {
          text: "No hacen falta locutora profesional, sintonía ni una dicción premiada. Me gusta que me avises. Ya está: esa era toda la noticia importante.",
          choices: [
            { label: "Ir al cierre de emisión", next: 3 },
            { label: "¿Y el horario?", next: 2 },
          ],
        },
        {
          text: "Entre las 02:00 y las 02:30, aproximadamente. Una franja muy específica para un medio de comunicación con una audiencia de uno. Estoy bastante contento con la programación.",
          choices: [{ label: "Cerrar el boletín", next: 3 }],
        },
        {
          text: "Fin del boletín. Gracias por el aviso. Vuelve tranquila; lo siguiente puede ser dormir. Esta emisora no exige horas extra ni un discurso de despedida.",
          choices: [],
        },
      ],
    },
  ),
  day(
    12,
    "Ticket de mitad de camino",
    "Balance muy poco contable",
    "Doce puertas. Esto parecía una idea pequeña y ya tiene contabilidad propia.\nTe dejo el recibo. Si quieres devolver alguna tontería, tendrás que conservar el embalaje imaginario.",
    {
      kind: "receipt",
      label: "No hay espacio S.L. · Caja 01",
      rows: [
        { label: "Puertas de esta primera mitad", value: "12" },
        { label: "Estanterías ocupadas", value: "0" },
        { label: "Villancicos de dudosa calidad", value: "0" },
        { label: "Dignidad del programador", value: "En revisión" },
        { label: "Perros injustamente condenados", value: "0" },
      ],
      total: "Quedan 12 pequeñas molestias",
      footer:
        "Gracias por no cerrar el navegador. Política de devoluciones: poner los ojos en blanco.",
    },
  ),
  day(
    13,
    "Fútbol para gente con cosas que hacer",
    "Traductor de sobremesa",
    "Prometí mantener el fútbol en niveles tolerables. Esta es la dosis: tres frases y una traducción para poder irte antes.\n**Elige una frase.** No habrá examen sobre el fuera de juego.",
    {
      kind: "translator",
      entries: [
        {
          input: "«Hay que ir partido a partido»",
          output:
            "Traducción: no sabemos qué va a pasar, pero hay que rellenar la entrevista.",
        },
        {
          input: "«El resultado no refleja lo visto»",
          output:
            "Traducción: hemos perdido y me gustaría negociar con el marcador.",
        },
        {
          input: "«Estamos en un proceso»",
          output: "Traducción: mejor cambiamos de tema. ¿Ponemos música?",
        },
      ],
    },
  ),
  day(
    14,
    "Un pie sí se puede mover",
    "Track 04",
    "Hoy entra Huntza. Otra canción en euskera para variar el paisaje sonoro.\nNo necesitas convertirte en la alegría de la fiesta. Con un pie moviéndose discretamente debajo de la mesa nos conformamos.",
    {
      kind: "music",
      label: "Desvío musical · Huntza",
      tracks: nhoaMusicPlan[14],
    },
  ),
  day(
    15,
    "Bingo del «yo estoy bien»",
    "Marca sin dar explicaciones",
    "Marca las casillas que te representen hoy. Una línea vale. No hace falta justificar las respuestas ante este humilde servicio de molestias.\nEl premio es una frase. He tenido que ajustar el presupuesto.",
    {
      kind: "bingo",
      squares: [
        "Tengo sueño",
        "Ese perro merece mi atención",
        "Hoy no salgo",
        "Una canción más",
        "Mi cara no es un problema",
        "Me quedo con la manta",
        "Ya es mucho hablar",
        "No pienso madrugar por gusto",
        "Me reí. Un poco.",
      ],
    },
  ),
  day(
    16,
    "Seis letras y una prioridad",
    "Un misterio bastante cómodo",
    "Hoy hay una contraseña. No es difícil: tampoco quiero convertir diciembre en unas oposiciones.\nOrdena estas letras. La pista debería resultar ofensivamente sencilla.",
    {
      kind: "puzzle",
      letters: "A T S I E S",
      clue: "Se puede practicar en el sofá. Es más convincente con los ojos cerrados.",
      answer: "SIESTA",
      reveal:
        "Acceso concedido. Has descubierto un plan sin gente, sin zapatos y sin necesidad de ser simpática. Excelente investigación.",
    },
  ),
  day(
    17,
    "Otra cinta. No la misma otra vez.",
    "Dos canciones nuevas · En preparación",
    "Aquí iba a aparecer la misma música del día 3. Hemos detectado el intento de reciclar el regalo y el departamento de control de calidad ha intervenido.\nEsta cinta tendrá dos canciones distintas. La selección sigue en preparación: tu paciencia ya está haciendo bastante trabajo sin tener que escuchar el mismo regalo dos veces.",
    {
      kind: "music",
      label: "Mixtape 02 · Dos huecos, cero reciclaje",
      tracks: nhoaMusicPlan[17],
    },
  ),
  day(
    18,
    "Museo de cosas innecesarias",
    "Tres piezas. Ninguna estantería.",
    "Una exposición que no ocupa espacio, no recoge polvo y no obliga a fingir que entiendes arte contemporáneo.\nToca las piezas para leer la cartela. Mirarlas muy seria mejora mucho la experiencia.",
    {
      kind: "files",
      label: "Colección permanente de tonterías",
      items: [
        {
          label: "La cucharilla solemne",
          symbol: "🥄",
          text: "Objeto cotidiano que, colocado sobre una peana, pasa a costar 800 euros. Aquí es gratis porque no hay ni cucharilla ni peana.",
        },
        {
          label: "Un calcetín sin pareja",
          symbol: "🧦",
          text: "Metáfora de la ausencia. También de no mirar debajo de la cama. Técnica mixta: lavadora y negación.",
        },
        {
          label: "El cable que nadie reconoce",
          symbol: "🔌",
          text: "Conservado por si acaso desde una fecha indeterminada. Su función es ocupar un cajón y generar una falsa sensación de prudencia.",
        },
      ],
    },
  ),
  day(
    19,
    "Un libro que sí cabe",
    "Edición de bolsillo digital",
    "No hay espacio en las estanterías. Así que he fabricado un libro de tres capítulos que no puede caerse sobre tu pie.\nLa literatura gana accesibilidad. La trama, en cambio, hace lo que puede.",
    {
      kind: "book",
      chapters: [
        {
          title: "I · La gran misión",
          text: "La protagonista abrió la puerta con una expresión de entusiasmo perfectamente invisible. Al otro lado había una canción. «Podría ser peor», pensó. El narrador decidió tomárselo como un cumplido.",
        },
        {
          title: "II · El giro inesperado",
          text: "Apareció un perro. La trama perdió toda importancia. El villano tuvo que esperar, porque alguien tenía unas orejas que merecían atención inmediata.",
        },
        {
          title: "III · Un final razonable",
          text: "La protagonista se fue a dormir. No hubo discurso, batalla ni moraleja sobre salir de la zona de confort. El perro ganó. Por fin una novela con prioridades.",
        },
      ],
    },
  ),
  day(
    20,
    "Hoy podemos hablar menos",
    "Seis luces y una pausa",
    "Hoy la sorpresa es pequeña: un cielo al que puedes encenderle las luces.\nNo hay instrucciones profundas. Ni una lección sobre aprovechar cada segundo. **Toca las seis estrellas**, y luego haz lo que te apetezca.",
    {
      kind: "stars",
      messages: [
        "Cero conversaciones obligatorias.",
        "Cero planes que debes aceptar.",
        "Una canción si te apetece.",
        "Una manta si la tienes cerca.",
        "Un perro en nuestros pensamientos.",
        "Y un poco de silencio.",
      ],
      final:
        "Ya está. A veces prestar atención también consiste en no añadir más ruido.",
    },
  ),
  day(
    21,
    "Baskonia · Abono a tu manera",
    "Exsocia. Afición sin examen.",
    "Te gusta Baskonia y fuiste socia. No hace falta seguir cada partido ni memorizar la clasificación para conservar ese sitio.\nHoy recuperamos un abono simbólico: afición a tu ritmo, cero exámenes sorpresa de baloncesto. Ni yo me atrevería a poner deberes en este calendario.",
    {
      kind: "ticket",
      heading: "BASKONIA, A TU RITMO",
      rows: [
        { label: "Asistente", value: "Nhoa" },
        { label: "Vínculo", value: "Exsocia del club" },
        { label: "Seguimiento", value: "Cuando te apetezca" },
        { label: "Obligaciones", value: "Ningún examen de triples" },
      ],
      footer:
        "Abono de broma, no una entrada real ni un documento del club. No da acceso a partidos; sí permiso para que te guste sin justificar cuánto lo sigues.",
      admission: "ABONO SENTIMENTAL VALIDADO. Puedes alegrarte si ganan, protestar si pierden y preguntar qué ha pasado sin que nadie te retire el carnet imaginario.",
    },
  ),
  day(
    22,
    "Informe sobre este desastre",
    "Desclasificación voluntaria",
    "A estas alturas conviene reconocer algunas cosas. No todas a la vez: hay que dosificar la vergüenza ajena.\nAbre las carpetas. Puedes seguir poniendo cara de «vaya tontería». Ya cuento con ello.",
    {
      kind: "files",
      label: "Documentación del responsable",
      items: [
        {
          label: "Lo que parecía fácil",
          symbol: "⌨️",
          text: "«Un calendario y cuatro textos». Una frase peligrosa. Ahora hay perros juzgados, un museo y contabilidad. Claramente he sabido poner límites.",
        },
        {
          label: "Lo que sí tenía claro",
          symbol: "🎧",
          text: "Quería que hubiera cosas elegidas pensando en ti. No una felicitación genérica con purpurina y una frase que pudiera ir en una taza.",
        },
        {
          label: "Lo que no pienso exigir",
          symbol: "🌙",
          text: "Una reacción de película. Si algo te hizo gracia, o te quedaste escuchando una canción, ya ha merecido la pena.",
        },
      ],
    },
  ),
  day(
    23,
    "Comunicado del Gobierno Felino",
    "Nala y Coco · Comparecencia extraordinaria",
    "No conoces en persona a Nala y Coco, pero ya los llamas «mis gatos». El Gobierno Felino ha decidido pronunciarse sobre esta apropiación de patrimonio peludo.\n**Abre el comunicado.** Texto imaginario, por supuesto: no hemos conseguido que dejen una huella legible en el teclado.",
    {
      kind: "letter",
      label: "Comunicado conjunto · Gobierno Felino",
      paragraphs: [
        "A la atención de Nhoa: hemos tenido noticia de que te refieres a nosotros como «mis gatos» sin haber completado la visita diplomática. Un procedimiento atrevido. Nos interesa.",
        "No lo consideramos un problema. Nos resulta coherente que Leo diga «mi perro» hablando de Freddie y que tú respondas ampliando tu inventario felino. La propiedad afectiva de esta casa funciona bastante mal, pero con entusiasmo.",
        "Se concede reconocimiento provisional como humana de nuestra delegación. No incluye obediencia, disponibilidad para caricias ni una respuesta rápida. Esas condiciones también parecen encajarte bastante bien.",
        "Queda pendiente conocernos. Hasta entonces puedes seguir diciendo «mis gatos». Cualquier reclamación será atendida después de la siesta y antes de la siguiente, si se produce un hueco administrativo.",
      ],
      closing: "Firmado: Nala «Nalito», Secretaría de Asuntos Propios. Coco «Cocaino», Ministerio de No Dar Explicaciones. Gobierno Felino. Sin sello: nos lo hemos quedado.",
    },
  ),
  day(
    24,
    "Era esto, al final",
    "Última puerta. Sin discurso largo.",
    "Has llegado a la última puerta. Hay una nota doblada. Prometo no convertirla en un anuncio de Navidad con música de piano.\n**Ábrela.** Luego puedes emitir tu veredicto habitual.",
    {
      kind: "letter",
      label: "Para Nhoa · Sin obligación de emocionarse",
      paragraphs: [
        "Me apetecía hacerte algo que no necesitara hueco en una estantería. Al final ha ocupado bastante más espacio en mi cabeza del que tenía previsto.",
        "Quería dejarte canciones, alguna risa y pequeñas pruebas de que escucho. Aunque luego lo disimule haciendo bromas bastante cuestionables.",
        "No tienes que responder con un discurso ni volverte encantadora de repente. Puedes seguir siendo tú. Era, de hecho, toda la idea.",
        "Si una de estas puertas te acompañó un rato, la misión está cumplida. Y si un perro te gustó más que todo lo demás, aceptaré la derrota con elegancia. Más o menos.",
      ],
      closing:
        "Eguberri on, Ainhoa. Antes de irte a dormir, dos canciones más. Evidentemente tenía que molestarte un poco hasta el final.",
      finale: {
        tracks: nhoaMusicPlan[24],
        collection: nhoaMusicCollection,
        spotifyUrl: nhoaSpotifyPlaylistUrl,
      },
    },
  ),
];

export function resolveNhoaDay<
  T extends {
    day: number;
    title?: string;
    message?: string;
    updatedAt?: string;
  },
>(username: string, stored: T): T & Partial<NhoaDay> {
  if (username.toLowerCase() !== "nhoa") return stored;
  const proposed = nhoaDays.find((d) => d.day === stored.day);
  if (!proposed) return stored;
  const empty =
    !stored.title ||
    (stored.title === "Una sorpresa para ti" &&
      stored.message === "Este rincón está esperando su historia.");
  const previous = previousNhoaProposals[stored.day];
  const unchangedPrevious = previous && stored.title === previous[0] && stored.message === previous[1];
  if (empty) return { ...stored, ...proposed };
  if (unchangedPrevious)
    return {
      ...proposed,
      ...stored,
      title: proposed.title,
      message: proposed.message,
      category: proposed.category,
      experience: proposed.experience,
    };
  // A different authored title opts out of the proposed interaction, so a custom
  // card cannot accidentally show a quiz or music belonging to the old proposal.
  if (stored.title === proposed.title)
    return {
      ...proposed,
      ...stored,
      category: proposed.category,
      experience: proposed.experience,
    };
  return stored;
}
