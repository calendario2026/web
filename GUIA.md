# Guía de tu calendario de Adviento

## Las dos versiones

| Carpeta | Qué hace | Para quién |
|---|---|---|
| `calendario-PRUEBAS` | Todo desbloqueado. Panel para simular fechas, probar el sonido y borrar pruebas | Solo para ti |
| `calendario-FINAL` | Cada puerta se abre a partir de su fecha (1 a 24 de diciembre de 2026, hora de España) | Para ella |

El único archivo que cambia entre las dos es `modo.js`. Cada una guarda su progreso por separado:
lo que abras o rasques en PRUEBAS no cuenta en FINAL.

## Cómo trabajar

1. Descomprime los dos zips.
2. En VS Code: **Archivo > Abrir carpeta** y elige `calendario-PRUEBAS`.
3. Abre `index.html` con doble clic. Cambia `contenidos.js`, guarda y recarga.
4. Cuando esté todo bien, copia de PRUEBAS a FINAL **el archivo `contenidos.js` y la carpeta `assets`**.
   No copies `modo.js`.

No uses la versión FINAL para probar: lo que abras o rasques ahí queda guardado en ese navegador.

## Dónde va cada archivo

Usa exactamente estos nombres, en minúsculas. Si prefieres otros, cambia la ruta en `contenidos.js`.

| Día | Qué es | Qué haces |
|---|---|---|
| 1 | Carta | Escribe `saludo`, `parrafos` y `firma` |
| 2 | Foto y mensaje | `assets/fotos/dia-02.jpg` y `mensaje` |
| 3 | Lista | Escribe en `cosas` (las que quieras). Se descubren una a una |
| 4 | Crucigrama | Cambia `palabras` (respuesta y pista). Se monta solo |
| 5 | Mapa del tesoro | De 2 a 7 `paradas`. La última es el tesoro |
| 6, 11, 16 | Código 26, 04, 36 | Ya está puesto |
| 7, 15, 22 | Test | `preguntas`, `opciones`, `correcta` y `resultados` |
| 8, 13 | Rasca y gana | Escribe tus `premios` |
| 9, 19 | Vales | Cambia `condiciones` |
| 10 | Título | `assets/fotos/dia-10.jpg` (horizontal) y `mensaje` |
| 12, 18 | Invitaciones | `lugar`, `fecha`, `hora` y `texto` |
| 14 | Vídeo | `assets/videos/dia-14.mp4` |
| 17 | Cómic | `assets/comic/pagina-1.jpg`, `pagina-2.jpg`... y una línea por página en `paginas` |
| 20 | Máquina del tiempo | Fotos en `assets/futuro/boda/` y `assets/futuro/recuerdos/` |
| 21 | Videojuego | Pega la dirección en `url` |
| 23 | Pista | Escribe en `texto` |
| 24 | Caja misteriosa | Rellena `titulo` y `bloques` cuando lo decidas |

Hasta que añadas un archivo, verás un recuadro de «Archivo pendiente» con el nombre que espera.
**Antes de compartirlo, revisa que no quede ningún texto entre [corchetes]** y cambia también las
palabras de ejemplo del crucigrama.

### Tu sonido
Guárdalo como `assets/audio/bloqueado.mp3` (mejor si dura 1 o 2 segundos). Sin ese archivo suena
un «toc-toc» provisional. Si usas otro nombre, cambia `sonidoBloqueado`. Pruébalo con **Probar sonido**.
En el móvil, el volumen o el modo silencio pueden impedir que se oiga.

### Fotos del futuro (día 20)
Dentro de cada carpeta: `01.jpg`, `02.jpg`, `03.jpg`... seguidas y sin saltos (hasta 80). No hay que
tocar el código. También valen `.jpeg`, `.png` y `.webp`. Si falta el `02`, no se verán las siguientes.

### Crucigrama
Cada palabra debe compartir letras con las demás. Si alguna no se puede cruzar, PRUEBAS te avisa dentro
del día 4. Comprueba que no salga ese aviso. Las tildes y los espacios se ignoran; la Ñ se mantiene.
Si cambias las palabras, las letras escritas se reinician.

### Test
`correcta: 0` es la primera opción, `1` la segunda... Sin `correcta`, la respuesta no puntúa.
Si cambias las preguntas, el test se reinicia. Se puede repetir.

### Mapa con tu dibujo
Añade `imagen: "assets/fotos/mapa.jpg"` al día 5. Las paradas aparecen como botones debajo.

### Portadas propias
Cualquier puerta puede usar una imagen tuya: añade, por ejemplo,
`imagenPortada: "assets/portadas/dia-20.png"` a ese día. Proporción 5:6 (por ejemplo, 1000 x 1200).
Si el archivo no existe, se ve el dibujo incluido.

La portada incluida del día 20 es una máquina del tiempo de diseño propio. No reproduce el coche ni
el panel de la película, que son diseños protegidos.

### Consejos para no romper `contenidos.js`
- Los textos van entre comillas. Para citar dentro de un texto, usa « ».
- No borres comas, llaves `{ }` ni corchetes `[ ]` que rodean los datos.
- Si de repente no salen las puertas, deshaz el último cambio con `Ctrl+Z`. La consola (`F12`)
  indica la línea del error.
- Vídeo en MP4 (H.264 y audio AAC). Fotos en JPG, PNG o WebP, no HEIC.

## Rasca y gana
- El premio se sortea al empezar a rascar y se guarda en ese momento.
- Si cierra a medias, al volver encuentra lo que llevaba rascado y el mismo premio.
- Al rascar más o menos la mitad, se descubre entero. Después solo se puede consultar.
- Hay un botón «Rascar todo de golpe» para quien no pueda arrastrar.
- El 8 y el 13 son sorteos independientes con sus propias listas.

## Fechas
Un día se desbloquea a las 00:00 (hora de España) y **sigue disponible después**: si no entra un día,
puede abrirlo más tarde. A partir del 24 se pueden abrir todos.

## Lo que debes saber (límites)
- El progreso, los premios y los juegos se guardan en **ese navegador y ese dispositivo**. En otro
  móvil, en modo privado o al borrar los datos del navegador, empieza de cero y podría volver a rascar.
  Algunos navegadores también borran datos de webs que llevan tiempo sin visitarse.
- Si el navegador no permite guardar, aparece un aviso.
- Es una web sin servidor: el bloqueo no es de seguridad. Quien cambie la fecha del dispositivo o mire
  los archivos puede ver las sorpresas, el código y los premios.

## Cómo hacérselo llegar
Para que lo use en su móvil, lo práctico es subir **la carpeta FINAL completa** a un alojamiento de webs
estáticas y enviarle la dirección. No hace falta programar nada más. Ten en cuenta:
- Si el alojamiento es público, cualquiera con el enlace puede ver tus fotos y vídeos.
- Mantén siempre la misma dirección: si cambia, se pierde el progreso. Actualizar los archivos en la
  misma dirección lo conserva.
- Pídele que use siempre el mismo navegador. Un enlace abierto dentro de otra app puede usar otro distinto.
- Si ves una versión antigua tras actualizar, recarga la página.

## Lista de comprobación antes de enviarlo
- [ ] En PRUEBAS, he abierto los 24 días y no quedan textos entre [corchetes]
- [ ] El crucigrama no muestra avisos
- [ ] El vídeo, el cómic, las fotos y el enlace del juego funcionan
- [ ] He escuchado mi sonido
- [ ] He copiado `contenidos.js` y `assets` a FINAL
- [ ] Lo he probado en un móvil real

## Archivos
`contenidos.js` (tus sorpresas) · `modo.js` (versión) · `js/portadas.js` (dibujos) ·
`js/experiencias.js` (juegos) · `js/script.js` (puertas, fechas, guardado) · `css/` (diseño).
El pueblo del pie de página es decorativo (`assets/pueblo.svg`).
Las letras Fraunces y Caveat van incluidas en `assets/fuentes` con sus licencias; no necesitan internet.
