# Calendarios musicales · Diciembre de 2026

## Línea editorial

- Nhoa: canciones que cuentan quién es Leo y por qué le marcaron. No se inventan recuerdos, motivos ni elecciones. Se retiran las propuestas anteriores.
- Mery: momentos juntos; canciones y lista en YouTube, no Spotify.
- Manu: momentos juntos y lista propia en Spotify.
- Dawid: descubrimientos de metal, metalcore y hardcore; lista propia en Spotify.

Los regalos y enlaces se completan desde el panel de administrador. Se admiten texto enriquecido, vídeos de YouTube, Spotify (salvo Mery), imágenes subidas al sitio y enlaces adicionales. La lista personal se configura para cada receptor y aparece en la última puerta. Los títulos y textos son libres: no modifican los retos.

Cada canción terminada (Spotify o YouTube) debe incluir una pregunta relacionada para su receptor. Se permite guardar primero el enlace y completar la historia y la pregunta después, sin inventar contenido para rellenar los campos. El campo **Pregunta para esta persona** se muestra en un bloque al final del regalo, también después de la lista del día 24; si está vacío, el bloque no aparece. El texto de la historia y la pregunta se guardan por separado. La pregunta queda oculta junto con el regalo hasta superar el reto de su día. Las peticiones antiguas que no incluyen el campo conservan la pregunta ya guardada.

Por ahora se muestra la pregunta, sin formulario de respuestas. Las condiciones de la experiencia y las reglas del día 1 quedan pendientes de redactar con Leo.

La ventana de reto/regalo se centra con un contenedor fijo al viewport, sin combinar traslaciones de Tailwind y del tema. El contenido largo tiene desplazamiento interno y conserva márgenes de seguridad.

## Ambiente de Nhoa

Solo el modo Nhoa monta el disco de neón y su motor de dibujo. La escena se dibuja en espejo, con el disco a la izquierda, como fondo de todo el ancho y alto de la página. Se funde gradualmente con el negro hacia abajo; las tarjetas permanecen por delante a la derecha. En móvil el disco ocupa la zona superior. El modo Navidad y los otros receptores conservan sus diseños.

Los tubos lila y menta tienen núcleos claros, halos y reflejos especulares. El fallo eléctrico ocurre aleatoriamente cada 30–45 segundos de actividad visible. El sonido es opcional, empieza apagado y sincroniza el zumbido y el crujido eléctrico con la misma curva que la luz. Se pausa al abrir cualquier tarjeta, al ocultar la página o al salir de pantalla. Cambiar de tema, usuario o salir desmonta el motor y cierra el audio. Se respetan las preferencias de movimiento reducido.

Los halos, la pared y los reflejos se calculan una sola vez por tamaño y se reutilizan durante la animación. El lienzo ocupa únicamente la habitación visible (680–900 px de alto); el negro del fondo continúa por toda la página sin repintar el calendario completo. La resolución se limita a 2,4 millones de píxeles. El bucle se cancela al abrir una tarjeta, al pausar los efectos, al ocultar la pestaña o al salir el neón de pantalla, y se reanuda sin duplicarse. `node scripts/check-neon.mjs` comprueba caché, pausas, fallos aleatorios, cambios de tamaño y limpieza.

Las tarjetas de Nhoa añaden bordes luminosos, reflejo y brillo del número al pasar el puntero o recibir foco de teclado. Estos efectos son visuales: no modifican los retos, las fechas, el contenido ni la opacidad de los regalos bloqueados. Las fechas se abrevian como «2 dic.» en este modo para dejar espacio al icono en móvil.

El modo Nhoa incorpora 18 fotografías de Freddie, en blanco y negro y atenuadas bajo los números. Las primeras 18 tarjetas usan fotos distintas; las seis últimas repiten algunas de ellas. Cada fotografía tiene un punto de encuadre propio, que se adapta al tamaño de la tarjeta sin animaciones continuas. Los archivos WebP suman aproximadamente 1,9 MB. El modo Navidad y los otros receptores no muestran estas fotos. La comparación con las tarjetas originales permanece únicamente en la vista local de diseño.

## Calendario de retos

Las cuatro personas tienen esta estructura, con variantes deterministas cuando encajan. No hace falta acertar canciones ni tener conocimientos musicales. Sin cronómetro, vidas, intentos limitados ni recursos externos.

| Día | Reto | Tipo |
| --- | --- | --- |
| 1 | Encontrar cuatro parejas | Juego |
| 2 | Ordenar la cola del concierto | Juego |
| 3 | Apagar las luces del escenario | Juego |
| 4 | Ordenar una portada de ocho piezas | Juego |
| 5 | Repetir una melodía de colores | Juego |
| 6 | Teclas que no abren puertas | Acertijo: palabra |
| 7 | Repetir un patrón de batería | Juego |
| 8 | Equilibrar el peso del vinilo | Juego |
| 9 | Recorrer el laberinto hasta el escenario | Juego |
| 10 | Encontrar NOTA en una sopa de letras | Juego |
| 11 | Encontrar el símbolo diferente | Juego |
| 12 | Contar baquetas | Acertijo: número |
| 13 | Completar un sudoku 4 × 4 | Juego |
| 14 | Abrir la caja de tres dígitos | Juego |
| 15 | Unir seis puntos | Juego |
| 16 | Clasificar instrumentos | Juego |
| 17 | Combinar interruptores con valores binarios | Juego |
| 18 | La pausa entre dos sonidos | Acertijo: palabra |
| 19 | Montar una cadena de dominó | Juego |
| 20 | Orientar cuatro flechas | Juego |
| 21 | Conectar dos codos de un cable | Juego |
| 22 | Encender las seis estrellas de la sala | Juego |
| 23 | Ajustar una mesa de mezclas | Juego |
| 24 | El número de puertas | Acertijo: número |

## Disponibilidad y privacidad

- Del 1 al 24 de diciembre de 2026. Desbloqueo a las 00:00, zona Europe/Madrid. Los días anteriores siguen disponibles y el calendario se conserva tras Navidad.
- Antes del 1 de diciembre no hay excepciones para el día 1 del receptor.
- El servidor no entrega títulos, mensajes, medios ni enlaces de regalos futuros o cuyo reto no esté resuelto. También verifica la fecha al registrar aperturas y validar soluciones.
- El progreso queda guardado en D1 por usuario, día y versión. El servidor valida una prueba del juego o la respuesta, no acepta un simple indicador «ganado».
- El administrador puede revisar todos los retos y saltar al regalo. Sus pruebas no se registran como aperturas o partidas del receptor.
- La ruta `/nhoa-preview` es solo de desarrollo, para los cuatro diseños; en producción devuelve 404 y no modifica cuentas ni datos.

## Verificación

`node scripts/check-calendar.mjs`, `npx tsc --noEmit` y `npm run build`. Las migraciones anteriores son inmutables. La limpieza de Nhoa se realiza fuera de migraciones, con copia de sus datos existentes y sin tocar las cuentas ni los calendarios de otras personas.
