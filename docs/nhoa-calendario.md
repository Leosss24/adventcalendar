# Calendario de Nhoa · Propuestas de diciembre

Solo para Nhoa (Ainhoa). Los diseños se adaptan al modo Navidad y al modo Nhoa.
El contenido del día 1 se conserva. Las tarjetas ya escritas en administración tienen prioridad sobre las propuestas.
Las copias literales de las antiguas propuestas de los días 2, 9, 11, 17, 21 y 23 se actualizan automáticamente; un texto personalizado sigue teniendo prioridad. No se modifica la base de datos.

| Día | Propuesta | Experiencia |
| --- | --- | --- |
| 1 | Instrucciones de uso | Texto a máquina y puerta del primer regalo |
| 2 | Freddie contra el mundo | Tres expedientes imaginarios de Freddie / Fred / Fre |
| 3 | Arqueología del sandungueo | Casete con Daddy Yankee y Don Omar |
| 4 | Licencia para no hacer nada | Certificado descargable |
| 5 | Control de bordes | Test de tres preguntas |
| 6 | Hoy no hay campanitas | Berri Txarrak · Ikusi Arte |
| 7 | El expediente Bloom | Carpetas científicas muy cuestionables |
| 8 | Excusas de bolsillo | Generador de excusas sociales |
| 9 | Sábado, mediodía. Dos patatas. | Test sobre nuestro dúo de Valorant |
| 10 | La concesión prometida | Bad Gyal · Fiebre |
| 11 | Radio Nhoa · Edición de madrugada | Recreación escrita del aviso de vuelta, 02:00–02:30 |
| 12 | Ticket de mitad de camino | Recibo de doce pequeñas molestias |
| 13 | Fútbol para gente con cosas que hacer | Traductor irónico |
| 14 | Un pie sí se puede mover | Huntza · Aldapan Gora |
| 15 | Bingo del «yo estoy bien» | Cartón interactivo de nueve casillas |
| 16 | Seis letras y una prioridad | Anagrama con pista |
| 17 | Otra cinta. No la misma otra vez. | Casete con dos canciones nuevas por elegir |
| 18 | Museo de cosas innecesarias | Tres piezas con cartelas |
| 19 | Un libro que sí cabe | Microrrelato de tres capítulos |
| 20 | Hoy podemos hablar menos | Constelación de seis estrellas |
| 21 | Baskonia · Abono a tu manera | Abono sentimental simbólico, sin entradas reales |
| 22 | Informe sobre este desastre | Desclasificación en tres carpetas |
| 23 | Comunicado del Gobierno Felino | Sobre firmado por Nala «Nalito» y Coco «Cocaino» |
| 24 | Era esto, al final | Nota, dos temas finales, listado completo y Spotify |

Los juegos se reinician al abrir de nuevo la tarjeta. No son regalos materiales ni promesas de entradas reales.
La música se carga al seleccionar una canción; siempre tiene un enlace alternativo a YouTube.
Los huecos musicales pendientes no cargan reproductores ni enlaces ficticios.

## Selección musical de Leo

Leo elige las canciones. El día 1 ya está elegido; las demás canciones existentes son propuestas, no una selección definitiva. No se han añadido temas nuevos sin su elección.

| Día | Selección actual | Estado |
| --- | --- | --- |
| 1 | Berri Txarrak · Zerbait asmatuko dugu | Elegida por Leo |
| 3 | Daddy Yankee · Gasolina / Don Omar · Salió el Sol | Borrador, revisable |
| 6 | Berri Txarrak · Ikusi Arte | Borrador, revisable |
| 10 | Bad Gyal · Fiebre | Borrador, revisable |
| 14 | Huntza · Aldapan Gora | Borrador, revisable |
| 17 | Dos temas nuevos | Pendientes de Leo; no repiten los del 3 |
| 24 | Otros dos temas finales | Pendientes de Leo |

`nhoaMusicPlan` en `lib/nhoa-days.ts` es el único índice musical; el listado del día 24 se deriva de él en orden cronológico, sin mantener una segunda lista a mano. Para añadir un tema: título, artista, ID de YouTube verificado y nota; quitar `pending` y sustituir el ID nulo. Los títulos y mensajes de las tarjetas se revisarán con cada elección para que encajen con la canción.

Leo hará la lista personalizada de Spotify. Su enlace se añadirá en `nhoaSpotifyPlaylistUrl`; hasta entonces el cierre muestra «en preparación», sin botón engañoso. Solo se aceptan enlaces HTTPS de listas en `open.spotify.com/playlist/…`.

No se han copiado audios privados ni inventado grabaciones de los animales. El boletín y el comunicado son textos humorísticos basados en el contexto proporcionado por Leo.

## Revisión

En el panel de administrador: seleccionar Nhoa → Abrir calendario → abrir cualquier día. Dentro de la tarjeta, Anterior / Siguiente recorre los 24 días.
Durante desarrollo existe `/nhoa-preview`, una vista de diseño sin lecturas ni escrituras de cuentas. En producción devuelve 404.

El texto se puede editar en el panel. Cambiar el título opta por una tarjeta libre, sin la interacción de la propuesta anterior.
Las experiencias y sus datos se definen en `lib/nhoa-days.ts`; sus componentes en `components/nhoa-surprises.tsx`.

## Fuentes musicales verificadas

- Berri Txarrak · [Ikusi Arte](https://www.youtube.com/watch?v=1q6D34_xYRM), canal oficial btxchannel.
- Daddy Yankee · [Gasolina](https://www.youtube.com/watch?v=CCF1_jI8Prk), canal oficial.
- Don Omar · [Salió el Sol](https://www.youtube.com/watch?v=Z-3su2ov8Vg), canal oficial.
- Bad Gyal · [Fiebre](https://www.youtube.com/watch?v=h_W5X7PpcVg), canal oficial.
- Huntza · [Aldapan Gora](https://www.youtube.com/watch?v=ONsp-SMT6is), Huntza Official.
- Berri Txarrak · [Zerbait asmatuko dugu](https://www.youtube.com/watch?v=Td7XW61oURA), enlace del día 1 proporcionado por Leo.

No se reproducen letras de canciones ni se inventan recuerdos compartidos. Verificación de enlaces: 9 de octubre de 2026; la disponibilidad de YouTube puede cambiar.
