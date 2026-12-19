/* =====================================================================
   TUS SORPRESAS. Este es el único archivo que necesitas editar.
   Todo lo que está entre [corchetes] es PROVISIONAL: cámbialo.
   Guarda y recarga el navegador para ver los cambios.
   ===================================================================== */

window.CONFIG = {
  titulo: "Nuestro calendario de Adviento",
  subtitulo: "Una sorpresa cada día hasta Nochebuena",

  // Fechas: diciembre de este año
  anio: 2026,

  // TU SONIDO para las puertas que aún no se pueden abrir.
  // Mientras no exista el archivo, suena un "toc-toc" provisional.
  sonidoBloqueado: "assets/audio/bloqueado.mp3"
};

/*  "portada" es el dibujo de la puerta. "tipo" es lo que hay dentro.
    Para usar una imagen tuya como portada, añade a ese día:
    imagenPortada: "assets/portadas/dia-20.png"                        */

window.SORPRESAS = [

  /* 1 · CARTA. Cada texto entre comillas es un párrafo. */
  { dia: 1, portada: "sobre", tipo: "carta",
    titulo: "Para Marta",
    saludo: "Hola princesita",
    parrafos: [
      "Hoy empieza diciembre, uno de mis meses favoritos del año. Aunque sé que no vives la Navidad de la misma manera, además del calendario de los Minions, te he preparado este calendario para que te haga un poco más de ilusión.",
      "Espero que te guste peque <3"
    ],
    firma: "Adrián :)" },

  /* 2 · FOTO CON MENSAJE DEBAJO */
  { dia: 2, portada: "camara", tipo: "foto",
    titulo: "Nuestra primera navidad juntos",
    src: "assets/fotos/fotonavidad.JPEG",
    alt: "foto",
    mensaje: "25/12/2024 en Baeza" },

  /* 3 · LISTA. Ella las va descubriendo una a una. Añade todas las que quieras. */
  { dia: 3, portada: "libreta", tipo: "lista",
    titulo: "Cosas que me gustan de ti",
    cosas: ["Tus ojos", "Tu sonrisa", "Tu forma de ser", "Tu empatía", "Tus bromas", "Tu culo", "Tus te...", "Ya paro", "Eres perfecta nena"],
    final: "ME ENCANTASSS" },

  /* 4 · CRUCIGRAMA. Solo escribe respuestas y pistas: se monta solo.
     Cada palabra debe compartir alguna letra con otra. Se ignoran tildes y espacios.
     Intenta que no pasen de 12 letras para que se vea bien en el móvil. */
  { dia: 4, portada: "periodico", tipo: "crucigrama",
    titulo: "Nuestro crucigrama",
    palabras: [
      { respuesta: "CHIHUAHUA",    pista: "Animal cuya personalidad se parece a la de Marta" },
      { respuesta: "GNOCCHIS",     pista: "Una de las comidas favoritas de Marta" },
      { respuesta: "SANCHEZ",   pista: "Apellido de un político recién dimitido" },
      { respuesta: "PANCHITO",     pista: "Término coloquial para referirse a un latino" },
      { respuesta: "PIÑA",      pista: "Frase de Ladybug brasileña: ''Chao chao popo de . . . . . . . ''" },
      { respuesta: "BLOOM",      pista: "Winx favorita de Marta" },
      { respuesta: "DELITO",      pista: "Frase de Ábalos: ''Amar no es . . . . . . . ''" },
      { respuesta: "ADRIAN",      pista: "Mejor personaje de la triología de Marta Cruz" }
    ],
    mensajeFinal: "muy bien jeje" },

  /* 5 · MAPA DEL TESORO. Entre 2 y 7 paradas; la última es el tesoro (la X).
     Si prefieres tu propio dibujo, añade:  imagen: "assets/fotos/mapa.jpg"  */
  { dia: 5, portada: "brujula", tipo: "mapa",
    titulo: "EL QUESO PERDIDO",
    codigo: "RAT",   // código que abre la última parada. Borra esta línea para quitarlo.
    paradas: [
      { nombre: "Primera letra", pista: "Negro soy, y cuanto más me giras más lejos hablo" },
      { nombre: "Segunda letra", pista: "La pared donde descansa la gran manzana" },
      { nombre: "Tercera letra", pista: "Entre lujosas botellas de oro encontrarás la última letra" },
      { nombre: "Queso perdido", pista: "El queso se esconde tras una tormenta japonesa" }
    ] },

  /* 6 · PRIMER FRAGMENTO DEL CÓDIGO */
  { dia: 6, portada: "cajafuerte", tipo: "codigo",
    titulo: "Algo se ha desbloqueado",
    fragmento: "26", numero: 1,
    mensaje: "Guárdalo bien. Lo necesitarás más adelante." },

  /* 7 · TEST SOBRE NUESTRA RELACIÓN
     "correcta" es la posición de la respuesta buena empezando por 0 (0 = la primera).
     Si una pregunta no tiene respuesta correcta, borra "correcta". */
  { dia: 7, portada: "cuestionario", tipo: "test",
    titulo: "¿Cuánto sabes de nosotros?",
    preguntas: [
      { pregunta: "¿Cuál fue el primer sitio al que fuimos juntos (fuera de Baeza y Linares)?", opciones: [
        { texto: "Málaga", foto: "assets/fotos/siete/torremolinos.jpg" },
        { texto: "Granada", foto: "assets/fotos/siete/granada.jpg" },
        { texto: "Valencia", foto: "assets/fotos/siete/biopark.jpg" }], correcta: 1 },
      { pregunta: "¿Qué ropa llevaba Adri la primera vez que nos vimos?", opciones: ["Sudadera nike negra, camiseta negra de deporte y pantalones chandal grises.", "Sudadera puma blanca, camiseta negra de deporte y pantalones chandal negros", "Sudadera bershka morada, camiseta negra de deporte y pantalones vaqueros negros"], correcta: 2 },
      { pregunta: "¿Qué detalle tuyo me hizo enamorarme de ti?", opciones: ["Que me pasaras la lengua por la nariz", "Que te fliparan mis brazos", "Que te sentaras encima mía gran parte de la noche"], correcta: 0 },
      { pregunta: "¿Donde fué nuestra primera cena fuera juntos?", opciones: [
        { texto: "Burguer King en Linares", foto: "assets/fotos/siete/bk.png" },
        { texto: "Bar en Baeza", foto: "assets/fotos/siete/bar.png" },
        { texto: "Kebab en Baeza", foto: "assets/fotos/siete/kbb.png" }], correcta: 1 }
    ],
    resultados: [
      { desde: 0,   texto: "Vaya tela Marta, no me quieres" },
      { desde: 33,  texto: "Uff 2 aciertos solo, duro" },
      { desde: 66,  texto: "Casi, pero no :(" },
      { desde: 100, texto: "Muy bien Martita" }
    ] },

  /* 8 · RASCA Y GANA. Sale UN premio al azar y solo se rasca una vez. */
  { dia: 8, portada: "boleto", tipo: "rasca",
    titulo: "Rasca y gana",
    premios: [
      { texto: "Masaje en los pies", probabilidad: 20 },
      { texto: "Ver una serie/peli, la que tú quieras", probabilidad: 35 },
      { texto: "Elige mi ropa para la próxima cita", probabilidad: 35 },
      { texto: "Te pago el próximo capricho (premio gordo)", probabilidad: 10 }
    ] },

  /* 9 · TIER LIST. Ella arrastra cada cosa al nivel que quiera.
     "cosas" es lo que ella tiene que colocar (puede ser texto, o { texto, foto } con una imagen cuadrada pequeña).
     "niveles" son las filas, de mejor (arriba) a peor. Por defecto: S, A, B, C, D (puedes cambiar "letra" y "color"). */
  { dia: 9, portada: "tier", tipo: "tierlist",
    titulo: "TIER LIST DE TUS PERSONAJES",
    cosas: [
      { texto: "DANI", foto: "assets/fotos/nueve/dani.jpg" },
      { texto: "ALEX", foto: "assets/fotos/nueve/alex.jpg" },
      { texto: "LAURA", foto: "assets/fotos/nueve/laura.jpg" },
      { texto: "HUGO", foto: "assets/fotos/nueve/hugo.jpg" },
      { texto: "MATEO", foto: "assets/fotos/nueve/mateo.jpg" },
      { texto: "RAQUEL", foto: "assets/fotos/nueve/raquel.jpg" },
      { texto: "MANU", foto: "assets/fotos/nueve/manu.jpg" },
      { texto: "SERGIO", foto: "assets/fotos/nueve/sergio.jpg" },
      { texto: "VALERIA", foto: "assets/fotos/nueve/valeria.jpg" },
      { texto: "PABLO", foto: "assets/fotos/nueve/pablo.jpg" },
      { texto: "CRISTINA", foto: "assets/fotos/nueve/cristina.jpg" },
      { texto: "LUCIA", foto: "assets/fotos/nueve/lucia.jpg" },
      { texto: "MARTÍN", foto: "assets/fotos/nueve/martin.jpg" },
      { texto: "NICO", foto: "assets/fotos/nueve/nico.jpg" },
      { texto: "CARLA", foto: "assets/fotos/nueve/carla.jpg" },
      { texto: "HELENA", foto: "assets/fotos/nueve/helena.jpg" },
      { texto: "ADRIÁN", foto: "assets/fotos/nueve/adri.jpg" },
      { texto: "ANDREA", foto: "assets/fotos/nueve/andrea.jpg" },
      { texto: "FATIMA", foto: "assets/fotos/nueve/fatima.jpg" },
      { texto: "RAÚL", foto: "assets/fotos/nueve/raul.png" },
      { texto: "MOHAMED", foto: "assets/fotos/nueve/moha.jpg" },
      { texto: "MIGUEL", foto: "assets/fotos/nueve/miguel.jpg" }
      
    ],
    niveles: [
      { letra: "S" }, { letra: "A" }, { letra: "B" }, { letra: "C" }, { letra: "D" }
    ],
    mensaje: "" },   // frase opcional que sale cuando ha colocado todo

  /* 10 · TÍTULO A LA MEJOR NOVIA (tu foto en horizontal) */
  { dia: 10, portada: "roseta", tipo: "diploma",
    titulo: "Un reconocimiento muy merecido",
    src: "assets/fotos/diploma.png",
    alt: "Título a la mejor novia" },

  /* 11 · SEGUNDO FRAGMENTO */
  { dia: 11, portada: "candado", tipo: "codigo",
    titulo: "Otro trozo del código",
    fragmento: "04", numero: 2,
    mensaje: "No lo pierdas de vista." },

  /* 12 · RETO: ¿DÓNDE SE TOMÓ LA FOTO? Puedes poner las fotos que quieras: una por cada bloque de "fotos".
     "recorte": vuestra imagen en PNG con fondo transparente o negro (se ve sobre negro). Es opcional: sin él se ve la foto directamente.
     "original": la foto completa. Al elegir una opción (acierte o no) el recorte se funde y aparece la original.
     Las dos imágenes deberían tener las mismas proporciones. "correcta" es el número de la opción buena (0 = la primera);
     bórralo si no quieres que haya acierto o fallo. "mensaje" es un recuerdo opcional que sale tras responder.
     Para añadir otra foto, copia un bloque { ... } entero (con su coma) dentro de "fotos". */
  { dia: 12, portada: "chincheta", tipo: "dondefoto",
    titulo: "AYUDA AL DETECTIVE",
    pregunta: "¿Dónde nos hicimos esta foto?",   // vale para todas; cada foto puede tener la suya propia
    fotos: [
      { recorte: "assets/fotos/doce/ALBACARA.png", original: "assets/fotos/doce/ALBACARA.JPEG", opciones: ["Plaza del Ayuntamiento, Linares", "Terraza Albacara, Baeza", "C/ Pedro Antonio de Alarcón, Granada"], correcta: 1, mensaje: "" },
      { recorte: "assets/fotos/doce/ALHAMBRA.png", original: "assets/fotos/doce/ALHAMBRA.JPEG", opciones: ["BIOPARC, Valencia", "Paseo de Linarejos, Linares", "Alhambra, Granada"], correcta: 2, mensaje: "" },
      { recorte: "assets/fotos/doce/BAEZA.png", original: "assets/fotos/doce/BAEZA.JPEG", opciones: ["C/ Camelia, Linares", "P.º las Murallas, Baeza", "Plaza de Toros, Granada"], correcta: 1, mensaje: "" },
      { recorte: "assets/fotos/doce/BK.png", original: "assets/fotos/doce/BK.JPEG", opciones: ["Piso con ambiente hetero-gay, Torremolinos", "Casa de Marta, Baeza", "Burger King, Linares"], correcta: 2, mensaje: "¿Por qué estábamos tan felices en un burger? jajajajaja" },
      { recorte: "assets/fotos/doce/GRANADA.png", original: "assets/fotos/doce/GRANADA.JPEG", opciones: ["Bus Urbano ALSA, Granada", "Parque Deportivo La Garza, Linares", "Casa de Marta, Baeza"], correcta: 0, mensaje: "" },
      { recorte: "assets/fotos/doce/LINARES.png", original: "assets/fotos/doce/LINARES.JPEG", opciones: ["P.º las Murallas, Baeza", "Plaza de San Francisco, Linares", "Jardines del Triunfo, Granada"], correcta: 1, mensaje: "" },
      { recorte: "assets/fotos/doce/TITANIC.png", original: "assets/fotos/doce/TITANIC.JPEG", opciones: ["El Albaicín, Granada", "Playa Rincón del Sol, Torremolinos", "Parque del Titanic, Baeza"], correcta: 2, mensaje: "" },
      { recorte: "assets/fotos/doce/TORREMOLINOS.png", original: "assets/fotos/doce/TORREMOLINOS.JPEG", opciones: ["Heladería Los Valencianos, Linares", "Heladería y Panadería Méndez, Baeza", "Heladería San Miguel, Torremolinos"], correcta: 2, mensaje: "" },
    ],
    resultados: [
      { desde: 0,   texto: "Madre de Dios ni una... qué barbaridad." },
      { desde: 33,  texto: "Pocas, pero al menos has acertado algunas" },
      { desde: 66,  texto: "El detective ha podido recoger algunos datos, pero no muchos..." },
      { desde: 100, texto: "¡Todas! Has ayudado al detective." }
    ],
    mensaje: "" },   // frase final opcional, tras la última foto

  /* 13 · SEGUNDO RASCA Y GANA */
  { dia: 13, portada: "ruleta", tipo: "rasca",
    titulo: "¿Vuelves a probar suerte?",
    premios: [
      { texto: "Día de mimos y atención exclusiva", probabilidad: 30 },
      { texto: "Masaje relajante completo", probabilidad: 25 },
      { texto: "Te hago la comida/cena que quieras", probabilidad: 35 },
      { texto: "A tus órdenes por un día (premio gordo)", probabilidad: 10 }
    ] },

  /* 14 · VÍDEO (MP4). "poster" es una imagen previa opcional. */
  { dia: 14, portada: "claqueta", tipo: "video",
    titulo: "Un recuerdo de 2026",
    src: "assets/videos/video14.mp4",
    poster: "" },

  /* 15 · TEST: CUÁNTO ME CONOCE */
  { dia: 15, portada: "lupa", tipo: "test",
    titulo: "¿Cuánto conoces a Adri?",
    preguntas: [
      { pregunta: "¿Cuál es su canción favorita?", opciones: [
        { texto: "Creep - Radiohead", foto: "assets/fotos/quince/creep.jpg" },
        { texto: "SKELETONS - Travis Scott", foto: "assets/fotos/quince/skeletons.jpg" },
        { texto: "90210 - Travis Scott", foto: "assets/fotos/quince/90210.jpg" },
        { texto: "The Show Must Go On - Queen", foto: "assets/fotos/quince/tsmgo.jpg" }], correcta: 1 },
      { pregunta: "¿Cuál es su grupo musical favorito?", opciones: [
        { texto: "Tame Impala", foto: "assets/fotos/quince/tame.jpg" },
        { texto: "Queen", foto: "assets/fotos/quince/queen.jpg" },
        { texto: "Gorillaz", foto: "assets/fotos/quince/gorillaz.jpg" },
        { texto: "Estopa", foto: "assets/fotos/quince/estopa.jpg" }], correcta: 0 },
      { pregunta: "De estos países, ¿Cuál le gustaría visitar antes?", opciones: [
        { texto: "Japón", foto: "assets/fotos/quince/tk.jpg" },
        { texto: "Alemania", foto: "assets/fotos/quince/gmny.jpg" },
        { texto: "Estados Unidos", foto: "assets/fotos/quince/la.jpg" },
        { texto: "Noruega", foto: "assets/fotos/quince/nw.jpg" }], correcta: 3 },
      { pregunta: "¿Cuál fué su primera videoconsola?", opciones: [
        { texto: "PlayStation 3", foto: "assets/fotos/quince/ps3.jpg" },
        { texto: "Nintendo DS", foto: "assets/fotos/quince/ds.png" },
        { texto: "PSP", foto: "assets/fotos/quince/psp.png" },
        { texto: "Xbox 360", foto: "assets/fotos/quince/360.jpg" }], correcta: 1 },
      { pregunta: "¿Cuál es su album favorito de Travis Scott?", opciones: [
        { texto: "Rodeo", foto: "assets/fotos/quince/90210.jpg" },
        { texto: "Birds In The Trap Sing McKnight", foto: "assets/fotos/quince/bitt.jpg" },
        { texto: "ASTROWORLD", foto: "assets/fotos/quince/skeletons.jpg" },
        { texto: "UTOPIA", foto: "assets/fotos/quince/utopia.jpg" }], correcta: 2 },
      { pregunta: "¿Cuál es su rubia favorita?", opciones: [
        { texto: "Estrella Damm", foto: "assets/fotos/quince/damm.jpg" },
        { texto: "Alhambra Reserva 1925", foto: "assets/fotos/quince/1925.png" },
        { texto: "La Milnueve (1906 Reserva Especial)", foto: "assets/fotos/quince/1906.jpg" },
        { texto: "Victoria Málaga", foto: "assets/fotos/quince/vm.jpg" }], correcta: 2 },
      { pregunta: "¿Cuál es su videojuego favorito de todos los tiempos?", opciones: [
        { texto: "Red Dead Redemption II", foto: "assets/fotos/quince/rdr2.jpg" },
        { texto: "Minecraft", foto: "assets/fotos/quince/mine.png" },
        { texto: "The Legend of Zelda: Breath of the Wild", foto: "assets/fotos/quince/botw.png" },
        { texto: "ARK Survival Evolved", foto: "assets/fotos/quince/ark.png" }], correcta: 0 },
      { pregunta: "¿Cuál es el coche de sus sueños?", opciones: [
        { texto: "Ferrari F40 Competizione", foto: "assets/fotos/quince/f40.jpg" },
        { texto: "Lamborghini Revuelto", foto: "assets/fotos/quince/lambo.jpg" },
        { texto: "Mercedes AMG GT 63 S BRABUS", foto: "assets/fotos/quince/g63.jpg" },
        { texto: "Ferrari Enzo Argento Nürburgring", foto: "assets/fotos/quince/enzo.jpg" }], correcta: 3 },
      { pregunta: "¿Cuál es su plan favorito?", opciones: [
        { texto: "Ir al gimnasio", foto: "assets/fotos/quince/gym.png" },
        { texto: "Noche de pelis/serie", foto: "assets/fotos/quince/peli.jpg" },
        { texto: "Ir sin rumbo por el campo", foto: "assets/fotos/quince/ruta.jpg" },
        { texto: "Previa con los amigos", foto: "assets/fotos/quince/previa.jpg" }], correcta: 2 },
      { pregunta: "¿Cuál es su princesa favorita?", opciones: [
        { texto: "Marta Cruz", foto: "assets/fotos/quince/mt.jpg" }], correcta: 0 }
    ],
    resultados: [
      { desde: 10,   texto: "Bastante penoso de tu parte." },
      { desde: 30,  texto: "Pfff q poquitas no?, vaya tela." },
      { desde: 50,  texto: "La mitad... uf." },
      { desde: 60,  texto: "Casi al límite... pero bueno." },
      { desde: 70,  texto: "Bueeeno... está bien. Es complicado la verdad." },
      { desde: 100, texto: "¡Muy bien! ¿A la primera? No me lo creo." }
    ] },

  /* 16 · TERCER FRAGMENTO */
  { dia: 16, portada: "expediente", tipo: "codigo",
    titulo: "Información clasificada",
    fragmento: "36", numero: 3,
    mensaje: "Ya tienes los tres. Pronto sabrás para qué sirven." },

  /* 17 · CÓMIC. Añade una línea por cada página, en orden. */
  { dia: 17, portada: "comic", tipo: "comic",
    titulo: "EL ENCUENTRO MÁGICO - vol. 1",
    paginas: [
      "assets/comic/comicuno.png",
      "assets/comic/comicdos.png",
      "assets/comic/comictres.jpg"
    ] },

  /* 18 · VERDADERO O FALSO CONTRARRELOJ
     "segundos": tiempo por pregunta. "foto": imagen cuadrada (1:1) de cada pregunta.
     "correcta": 0 = Verdadero, 1 = Falso. */
  { dia: 18, portada: "pulsador", tipo: "vf", segundos: 10,
    titulo: "VERDADERO O FALSO",
    preguntas: [
      { pregunta: "El primer regalo que te hice fué un oso de peluche, bombones y una carta", foto: "assets/fotos/dieciocho/regalo.jpg", opciones: ["Verdadero", "Falso"], correcta: 1},
      { pregunta: "En el zoo de Valencia vimos tigres", foto: "assets/fotos/dieciocho/tigre.jpg", opciones: ["Verdadero", "Falso"], correcta: 1},
      { pregunta: "Nos conocimos un Sábado", foto: "assets/fotos/dieciocho/calendario.jpg", opciones: ["Verdadero", "Falso"], correcta: 0 },
      { pregunta: "En madrid cenamos kebab", foto: "assets/fotos/dieciocho/kebab.jpg", opciones: ["Verdadero", "Falso"], correcta: 0 },
      { pregunta: "Marta conduce genial, es la mejor conductora del mundo", foto: "assets/fotos/dieciocho/coche.png", opciones: ["Verdadero", "Falso"], correcta: 1 },
      { pregunta: "Ymir Fritz estaba enamorada del rey Fritz", foto: "assets/fotos/dieciocho/ymir.jpg", opciones: ["Verdadero", "Falso"], correcta: 0 },
      { pregunta: "¿Has tenido pesadillas con este señor?", foto: "assets/fotos/dieciocho/sanxe.jpg", opciones: ["Verdadero", "Falso"], correcta: 0 },
    ],
    resultados: [
      { desde: 0,   texto: "Bastante penoso de tu parte." },
      { desde: 30,  texto: "Vaya tela." },
      { desde: 50,  texto: "La mitad... uf." },
      { desde: 70,  texto: "Bueeeno..." },
      { desde: 100, texto: "Siete de siete como CR7 SIUUU" }
    ] },

/* 19 · INVITACIÓN AL CINE */
  { dia: 19, portada: "palomitas", tipo: "invitacion", estilo: "doomsday", icono: "🎬",
    titulo: "Te invito al cine",
    lugar: "Cine Bowling Linares",
    foto: "assets/fotos/entradas.png",
    fecha: "Hoy", hora: "16:00",
    texto: "" },

  /* 20 · VALE PARA UNA TARDE DE REPOSTERÍA */
  {
    dia: 20, tipo: "wrapped", portada: "cupcake", titulo: "Nuestro 2026",
    diasJuntos: 73,                        
    ciudades: ["Granada", "Valencia"],
    cafeterias: { visitas: 26, top: [{ nombre: "Cafetería ''Cafés Cástulo''", veces: 3}, { nombre: "Cafetería Fleming", veces: 3}, { nombre: "Cafetería Méndez", veces: 3}, { nombre: "Villa Kunterbunt", veces: 3}, { nombre: "Café Himilce", veces: 2}] },
    restaurantes: { visitas: 32, top: [{ nombre: "Burger King", veces: 5 }, { nombre: "Harlem Smash Burger", veces: 4 }, { nombre: "Bar Bowling Linares", veces: 3 }, { nombre: "Rajar Dones Kebap (Baeza)", veces: 3 }, { nombre: "Telepizza", veces: 3 }] },
    teQuiero: 498,
    alsa: {
      trayectos: [
        { origen: "Linares", destino: "Baeza", km: 25, veces: 46 },
        { origen: "Baeza", destino: "Linares", km: 25, veces: 30 }
      ], nota: "Sin contar tus viajes a Granada"
    },
    contadores: [{ emoji: "👉👌", antes: "Lo hemos hecho", valor: 46, despues: "veces" }],
    /* Los datos están actualizados hasta el dia tal */
  },

  /* 21 · MÁQUINA DEL TIEMPO
     Las fotos se detectan solas: guárdalas como 01.jpg, 02.jpg, 03.jpg...
     seguidas y sin saltos, dentro de cada carpeta. */
  { dia: 21, portada: "tiempo", tipo: "maquina",
    titulo: "La máquina del tiempo",
    codigo: { dia: "26", mes: "04", anio: "36" },
    carpetas: [
      { nombre: "FOTOS BODA", ruta: "assets/futuro/boda" },
      { nombre: "RECUERDOS",  ruta: "assets/futuro/recuerdos" }
    ] },

  /* 22 · TU VIDEOJUEGO. Pega la dirección completa (empieza por https://) */
  { dia: 22, portada: "mando", tipo: "juego",
    titulo: "HORA DE JUGAR",
    url: "https://calendario2026.github.io/juego/JUGAR.html",
    textoBoton: "Jugar ahora" },

  /* 23 · PISTA SOBRE EL DÍA 24 */
  { dia: 23, portada: "llave", tipo: "fotolenta",
  titulo: "Una pista para mañana",
  src: "assets/fotos/pista.jpg",
  alt: "pista",
  segundos: 5,
  mensaje: "" },

  /* 24 · CAJA MISTERIOSA
     Cuando sepas qué es, rellena "bloques". Puedes combinar:
       { tipo: "texto", texto: "..." }
       { tipo: "foto",  src: "assets/fotos/dia-24.jpg", alt: "..." }
       { tipo: "video", src: "assets/videos/dia-24.mp4" }
       { tipo: "enlace", url: "https://...", textoBoton: "Abrir" }        */
  { dia: 24, portada: "misterio", tipo: "final",
    titulo: "RELAGO FINAL",
    bloques: [
      { tipo: "video", texto: "El verdadero regalo es mi presencia" }
    ] }
];