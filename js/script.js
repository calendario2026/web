/* Funcionamiento general: memoria, puertas, bloqueo, sonido y apertura. */
(() => {
  "use strict";
  const { CONFIG, MODO, SORPRESAS, PORTADAS } = window;
  const $ = (s) => document.querySelector(s);
  const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Claves distintas para que tus pruebas nunca marquen la versión final
  const CLAVE = `adviento-${CONFIG.anio}-${MODO.pruebas ? "pruebas" : "final"}-v2`;

  /* ---------- Utilidades ---------- */
  function crear(etiqueta, clase, texto) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined && texto !== "") el.textContent = texto;
    return el;
  }
  function boton(texto, clase, accion) {
    const b = crear("button", clase || "btn", texto);
    b.type = "button";
    if (accion) b.addEventListener("click", accion);
    return b;
  }
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const anunciar = (t) => { $("#anuncios").textContent = t; };

  /* ---------- Memoria (localStorage con plan B) ---------- */
  const vacio = () => ({ abiertos: [], datos: {} });
  let estado = vacio();
  let hayMemoria = true;

  function leer() {
    let texto;
    try { texto = localStorage.getItem(CLAVE); }
    catch { hayMemoria = false; return estado; }
    try {
      const d = JSON.parse(texto);
      if (!d) return vacio();
      return {
        abiertos: (Array.isArray(d.abiertos) ? d.abiertos : []).filter((n) => Number.isInteger(n) && n >= 1 && n <= 24),
        datos: d.datos && typeof d.datos === "object" ? d.datos : {}
      };
    } catch { return vacio(); }
  }
  function escribir() {
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); hayMemoria = true; }
    catch { hayMemoria = false; }
    $("#aviso-memoria").hidden = hayMemoria;
  }

  const memoria = {
    abierto: (dia) => estado.abiertos.includes(dia),
    abrir(dia) {
      if (hayMemoria) estado = leer();
      if (!estado.abiertos.includes(dia)) estado.abiertos.push(dia);
      escribir();
      pintar();
    },
    // Datos de cada juego (premio rascado, letras del crucigrama...)
    dato: (dia) => estado.datos[dia],
    guardar(dia, valor) {
      if (hayMemoria) estado = leer();
      estado.datos[dia] = valor;
      escribir();
    },
    borrar() { estado = vacio(); escribir(); pintar(); }
  };

  /* ---------- Fechas ---------- */
  let fechaSimulada = null; // solo en la versión de pruebas
  function hoy() {
    if (fechaSimulada) return fechaSimulada;
    // Fecha en España, aunque el dispositivo tenga otra zona horaria
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(new Date());
    const v = (t) => p.find((x) => x.type === t).value;
    return `${v("year")}-${v("month")}-${v("day")}`;
  }
  const fechaDe = (dia) => `${CONFIG.anio}-12-${String(dia).padStart(2, "0")}`;
  function bloqueado(dia) {
    if (MODO.pruebas && !fechaSimulada) return false;
    if (hoy() >= fechaDe(dia)) return false;
    // En pruebas, al simular una fecha se ignora lo que ya hubieras abierto
    return MODO.pruebas || !memoria.abierto(dia);
  }

  /* ---------- Sonido de puerta bloqueada ---------- */
  const sonido = new Audio();
  let sonidoPropio = Boolean(CONFIG.sonidoBloqueado);
  sonido.addEventListener("error", () => { sonidoPropio = false; });
  if (sonidoPropio) { sonido.preload = "auto"; sonido.src = CONFIG.sonidoBloqueado; }
  let contexto;
  function tocToc() { // sonido provisional generado por el navegador
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    contexto = contexto || new Contexto();
    contexto.resume();
    [0, 0.16].forEach((retraso) => {
      const o = contexto.createOscillator();
      const g = contexto.createGain();
      const t = contexto.currentTime + retraso;
      o.type = "triangle";
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(70, t + 0.1);
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g).connect(contexto.destination);
      o.start(t);
      o.stop(t + 0.13);
    });
  }
  function sonarBloqueado() {
    if (!sonidoPropio) return tocToc();
    sonido.currentTime = 0;
    sonido.play().catch((e) => { if (e.name !== "AbortError") tocToc(); });
  }

  /* ---------- Puertas ---------- */
  const arteDe = (item) => `<svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${(PORTADAS[item.portada] || PORTADAS.misterio).arte}</svg>`;

  function crearLamina(item) {
    const nombre = PORTADAS[item.portada] ? item.portada : "misterio";
    const lamina = crear("span", `lamina p-${nombre}`);
    const [c1, c2] = PORTADAS[nombre].fondo;
    lamina.style.setProperty("--c1", c1);
    lamina.style.setProperty("--c2", c2);
    lamina.setAttribute("aria-hidden", "true");
    lamina.innerHTML = arteDe(item); // dibujo fijo del proyecto
    if (item.imagenPortada) {
      const img = crear("img", "lamina__propia");
      img.alt = "";
      img.addEventListener("error", () => img.remove()); // si falta, queda el dibujo
      img.src = item.imagenPortada;
      lamina.append(img);
    }
    return lamina;
  }

  function construir() {
    [...SORPRESAS].sort((a, b) => a.dia - b.dia).forEach((item) => {
      const li = crear("li");
      const puerta = crear("button", "puerta");
      if (item.dia === 24) puerta.classList.add("puerta--24");
      puerta.type = "button";
      puerta.id = `dia-${item.dia}`;
      puerta.append(crearLamina(item), crear("span", "numero", String(item.dia)), crear("span", "sello"));
      puerta.addEventListener("click", () => pulsar(puerta, item));
      li.append(puerta);
      $("#calendario").append(li);
    });
  }

  function pintar() {
    const fecha = hoy();
    SORPRESAS.forEach(({ dia }) => {
      const p = $(`#dia-${dia}`);
      const cerrado = bloqueado(dia);
      const abierta = memoria.abierto(dia) && !cerrado;
      p.classList.toggle("abierta", abierta);
      p.classList.toggle("bloqueada", cerrado);
      p.classList.toggle("de-hoy", fecha === fechaDe(dia) && !abierta);
      p.querySelector(".sello").textContent = cerrado ? "🔒" : abierta ? "✓" : "";
      p.setAttribute("aria-label", `Día ${dia}: ${cerrado ? `bloqueado hasta el ${dia} de diciembre` : abierta ? "ya abierto, ver otra vez" : "abrir sorpresa"}`);
    });
    const n = SORPRESAS.filter((s) => memoria.abierto(s.dia) && !bloqueado(s.dia)).length;
    $("#progreso").textContent = `${n} de 24 sorpresas abiertas`;
    $("#barra-progreso").style.width = `${(n / 24) * 100}%`;
  }

  /* ---------- Destellos y confeti ---------- */
  function destellos(x, y, cantidad = 30, alcance = 200) {
    if (menosMovimiento.matches) return;
    // Dentro del visor para que se vean por encima de la ventana abierta
    const capa = $("#visor").open ? $("#visor") : $("#escenario").open ? $("#escenario") : document.body;
    const colores = ["#ffd27a", "#fff1c9", "#ff8d8d", "#8fe3c8", "#c9a7ff"];
    for (let i = 0; i < cantidad; i++) {
      const c = crear("i", i % 3 ? "chispa" : "chispa chispa--papel");
      c.style.left = `${x}px`;
      c.style.top = `${y}px`;
      c.style.background = colores[i % colores.length];
      capa.append(c);
      const a = Math.random() * Math.PI * 2;
      const d = alcance * (0.3 + Math.random() * 0.7);
      c.animate([
        { transform: "translate(0,0) scale(1.4) rotate(0)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 90}px) scale(.2) rotate(${Math.random() * 720}deg)`, opacity: 0 }
      ], { duration: 900 + Math.random() * 900, easing: "cubic-bezier(.12,.7,.3,1)" })
        .finished.finally(() => c.remove());
    }
  }
  const celebrar = (cantidad = 60) => destellos(innerWidth / 2, innerHeight * 0.4, cantidad, Math.min(innerWidth, 600) * 0.7);

  /* ---------- Apertura ---------- */
  let ocupado = false;
  async function pulsar(puerta, item) {
    if (ocupado || $("#visor").open) return;
    const { dia } = item;
    if (bloqueado(dia)) {
      sonarBloqueado();
      avisar(`Todavía no. Esta puerta se abre el ${dia} de diciembre.`);
      puerta.classList.remove("temblor");
      void puerta.offsetWidth;
      puerta.classList.add("temblor");
      return;
    }
    if (memoria.abierto(dia)) return mostrar(item); // directo, sin animación
    ocupado = true;
    try {
      if (!menosMovimiento.matches) await animarApertura(puerta, item);
      memoria.abrir(dia);
      mostrar(item);
    } finally {
      $("#escenario").close();
      ocupado = false;
    }
  }

  // La puerta vuela al centro, se abre a lo grande y da paso a la sorpresa
  async function animarApertura(puerta, item) {
    const escenario = $("#escenario");
    const esFinal = item.dia === 24;
    const copia = crear("div", `gigante${esFinal ? " gigante--24" : ""}`);
    copia.append(crearLamina(item));
    escenario.replaceChildren(copia);
    escenario.showModal();
    escenario.focus();
    const a = puerta.getBoundingClientRect();
    const b = copia.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (b.left + b.width / 2);
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    await copia.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${a.width / b.width})` },
      { transform: "none" }
    ], { duration: 650, easing: "cubic-bezier(.3,1.25,.5,1)" }).finished;

    if (esFinal) {
      copia.classList.add("tiembla");
      anunciar("La caja misteriosa empieza a moverse");
      await esperar(2200);
      copia.classList.remove("tiembla");
    }
    copia.classList.add("animando");
    void copia.offsetWidth;
    copia.classList.add("abierta");
    await esperar(esFinal ? 500 : 750);
    const c = copia.getBoundingClientRect();
    destellos(c.left + c.width / 2, c.top + c.height / 2, esFinal ? 120 : 34, esFinal ? 460 : 240);
    if (esFinal) {
      await esperar(700);
      celebrar(120);
      await esperar(1100);
      escenario.classList.add("fogonazo");
      await esperar(600);
      escenario.classList.remove("fogonazo");
    } else await esperar(1050);
  }

  let temporizadorAviso;
  function avisar(texto) {
    const t = $("#tostada");
    t.textContent = texto;
    t.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => t.classList.remove("visible"), 3200);
  }

  /* ---------- Visor ---------- */
  const visor = $("#visor");
  let limpiezas = [];

  function mostrar(item) {
    const cuerpo = $("#visor-contenido");
    visor.dataset.dia = item.dia;
    visor.className = `visor visor--${item.tipo}`;
    $("#visor-dia").textContent = `${item.dia} de diciembre`;
    $("#visor-titulo").textContent = item.titulo || `Sorpresa del día ${item.dia}`;
    cuerpo.replaceChildren();
    visor.showModal();
    const experiencia = window.EXPERIENCIAS[item.tipo];
    const herramientas = {
      crear, boton, memoria, destellos, celebrar, anunciar, menosMovimiento,
      alCerrar: (f) => limpiezas.push(f),
      sigueAbierto: () => cuerpo.isConnected && visor.open && Number(visor.dataset.dia) === item.dia
    };
    try {
      if (!experiencia) throw new Error(`El tipo "${item.tipo}" no existe`);
      experiencia(cuerpo, item, herramientas);
    } catch (error) {
      console.error(error);
      cuerpo.append(crear("p", "falta", `Hay un error en el día ${item.dia} de contenidos.js: ${error.message}`));
    }
    visor.scrollTop = 0;
    $("#visor-titulo").focus({ preventScroll: true });
    anunciar(`Sorpresa del día ${item.dia} abierta`);
  }

  $("#visor-cerrar").addEventListener("click", () => visor.close());
  // Cerrar al pulsar fuera (solo si la pulsación empezó también fuera)
  let empezoFuera = false;
  visor.addEventListener("pointerdown", (e) => { empezoFuera = e.target === visor; });
  visor.addEventListener("click", (e) => { if (e.target === visor && empezoFuera) visor.close(); });
  visor.addEventListener("close", () => {
    limpiezas.forEach((f) => f());
    limpiezas = [];
    visor.querySelectorAll("video, audio").forEach((m) => m.pause());
    $("#visor-contenido").replaceChildren();
    $(`#dia-${visor.dataset.dia}`)?.focus({ preventScroll: true });
  });
  $("#escenario").addEventListener("cancel", (e) => e.preventDefault());

  /* ---------- Nieve ---------- */
  function nieve() {
    /* ===== AJUSTES DE LA NIEVE (cambia solo estos números) ===== */
    const MAXIMO_COPOS = 60;     // cantidad máxima de copos (menos = menos nieve)
    const COPOS_POR_PIXEL = 14;  // en pantallas estrechas salen menos: ancho ÷ este número
    const TAMANO_MIN = 1;        // tamaño del copo más pequeño
    const TAMANO_EXTRA = 1.8;    // cuánto más grande puede ser (copo = MIN hasta MIN+EXTRA)
    const OPACIDAD = 0.75;       // 0 = invisible, 1 = blanco total
    const VELOCIDAD = 0.35;      // velocidad de caída
    const lienzo = $("#nieve");
    const ctx = lienzo.getContext("2d");
    let copos = [], cuadro;
    function ajustar() {
      lienzo.width = innerWidth;
      lienzo.height = innerHeight;
      copos = Array.from({ length: Math.min(MAXIMO_COPOS, innerWidth / COPOS_POR_PIXEL) | 0 }, () =>
        ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: TAMANO_MIN + Math.random() * TAMANO_EXTRA, f: Math.random() * 7 }));
    }
    function caer(t) {
      ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      ctx.fillStyle = `rgba(255,255,255,${OPACIDAD})`;
      ctx.beginPath();
      copos.forEach((c) => {
        c.y += c.r * (menosMovimiento.matches ? VELOCIDAD / 3 : VELOCIDAD);
        c.x += Math.sin(t / 1600 + c.f) * (menosMovimiento.matches ? 0.1 : 0.35);
        if (c.y > lienzo.height + 4) { c.y = -4; c.x = Math.random() * lienzo.width; }
        ctx.moveTo(c.x + c.r, c.y);
        ctx.arc(c.x, c.y, c.r, 0, 7);
      });
      ctx.fill();
      cuadro = requestAnimationFrame(caer);
    }
    function actualizar() {
      cancelAnimationFrame(cuadro);
      // La nieve se ve siempre; con "reducir movimiento" cae mucho más despacio
      lienzo.hidden = false;
      cuadro = requestAnimationFrame(caer);
    }
    menosMovimiento.addEventListener("change", actualizar);
    addEventListener("resize", ajustar);
    ajustar();
    actualizar();
  }

  /* ---------- Herramientas solo para la versión de pruebas ---------- */
  function panelPruebas() {
    if (!MODO.pruebas) return;
    const panel = $("#panel-pruebas");
    panel.hidden = false;
    const etiqueta = crear("label", "", "Simular fecha ");
    const lista = crear("select");
    lista.id = "simular";
    lista.append(new Option("Todo desbloqueado", ""), new Option("30 de noviembre", `${CONFIG.anio}-11-30`));
    for (let d = 1; d <= 24; d++) lista.append(new Option(`${d} de diciembre`, fechaDe(d)));
    lista.addEventListener("change", () => { fechaSimulada = lista.value || null; pintar(); });
    etiqueta.append(lista);
    panel.append(
      crear("strong", "", "Modo pruebas"), etiqueta,
      boton("Probar sonido", "btn btn--suave", sonarBloqueado),
      boton("Borrar mis pruebas", "btn btn--suave", () => {
        if (confirm("¿Cerrar todas las puertas y borrar premios, test y juegos de esta versión de pruebas?")) memoria.borrar();
      })
    );
  }

  /* ---------- Arranque ---------- */
  $("#titulo").textContent = CONFIG.titulo;
  $("#subtitulo").textContent = CONFIG.subtitulo;
  document.title = CONFIG.titulo;
  estado = leer();
  construir();
  panelPruebas();
  escribir(); // comprueba que se puede guardar
  pintar();
  nieve();
  addEventListener("storage", (e) => { if (e.key === CLAVE || e.key === null) { estado = leer(); pintar(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintar(); });
  setInterval(pintar, 30000); // la puerta se desbloquea sola al llegar medianoche
})();