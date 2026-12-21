/* Lo que se ve dentro de cada puerta. Cada "tipo" tiene su función.
   cuerpo = donde se dibuja, item = datos del día, h = herramientas. */
(() => {
  "use strict";
  const X = (window.EXPERIENCIAS = {});

  /* ---------- Piezas comunes ---------- */
  // Muestra una caja "provisional" si el archivo todavía no existe
  function medio(h, etiqueta, ruta, alt) {
    const el = h.crear(etiqueta);
    el.addEventListener("error", () => {
      el.replaceWith(h.crear("p", "falta", `Archivo pendiente. Guárdalo como ${ruta} (el nombre y la extensión deben coincidir).`));
    });
    if (etiqueta === "img") el.alt = alt || "";
    else { el.controls = true; el.preload = "metadata"; el.playsInline = true; }
    el.src = ruta;
    return el;
  }
  const parrafo = (h, texto, clase = "") => h.crear("p", clase, texto);
  function enlace(h, url, texto) {
    if (!url) return parrafo(h, "Enlace pendiente: pega la dirección en la propiedad url de contenidos.js.", "falta");
    if (!/^https?:\/\//i.test(url)) return parrafo(h, "El enlace debe empezar por https://", "falta");
    const a = h.crear("a", "btn btn--grande", texto || "Abrir");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }
  const centrado = (h, ...hijos) => { const d = h.crear("div", "centrado"); d.append(...hijos); return d; };

  /* ---------- 1. Carta ---------- */
  X.carta = (cuerpo, item, h) => {
    const hoja = h.crear("article", "carta");
    if (item.saludo) hoja.append(parrafo(h, item.saludo, "carta__saludo"));
    (item.parrafos || []).forEach((p) => hoja.append(parrafo(h, p)));
    if (item.firma) hoja.append(parrafo(h, item.firma, "carta__firma"));
    cuerpo.append(hoja);
  };

  /* ---------- 2. Foto con mensaje ---------- */
  X.foto = (cuerpo, item, h) => {
    const marco = h.crear("figure", "polaroid");
    marco.append(medio(h, "img", item.src, item.alt));
    if (item.mensaje) marco.append(h.crear("figcaption", "", item.mensaje));
    cuerpo.append(marco);
  };

  /* ---------- Imagen que aparece lentamente sola (pista del 23) ---------- */
  X.fotolenta = (cuerpo, item, h) => {
    const total = Math.max(3, Number(item.segundos) || 25) * 1000;
    let visto = Math.min(Number(h.memoria.dato(item.dia)) || 0, total); // ms ya contemplados (se guarda)
    const marco = h.crear("figure", "lenta");
    const img = medio(h, "img", item.src, item.alt);
    marco.append(img);
    const leyenda = h.crear("figcaption", "", item.mensaje || "");
    leyenda.hidden = true;
    cuerpo.append(marco, leyenda);
    function pintar() {
      const t = visto / total;                 // 0 → 1
      const f = 1 - (1 - t) * (1 - t);        // empieza algo más rápido y se remansa
      img.style.opacity = String(0.05 + 0.95 * f);
      img.style.filter = `blur(${((1 - t) * 18).toFixed(1)}px) brightness(${(0.35 + 0.65 * f).toFixed(2)})`;
      leyenda.hidden = !(t >= 1 && item.mensaje);
    }
    pintar();
    if (visto >= total) return;
    let antes = performance.now(), guardado = 0;
    const cuadro = (ahora) => {
      if (!h.sigueAbierto()) return;
      visto = Math.min(total, visto + (ahora - antes));
      antes = ahora;
      pintar();
      if (visto - guardado > 1000 || visto >= total) { h.memoria.guardar(item.dia, Math.round(visto)); guardado = visto; }
      if (visto >= total) { h.celebrar(60); return; }
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
    // al cerrar, se guarda por dónde iba
    h.alCerrar(() => h.memoria.guardar(item.dia, Math.round(visto)));
  };

  /* ---------- Tier list (día 9): ella arrastra las cosas a su nivel ---------- */
  const NIVELES_TIER = [
    { letra: "S", color: "#ff7f7f" }, { letra: "A", color: "#ffbf7f" }, { letra: "B", color: "#ffdf7f" },
    { letra: "C", color: "#bfff7f" }, { letra: "D", color: "#7fbfff" }
  ];
  X.tierlist = (cuerpo, item, h) => {
    const niveles = (item.niveles || []).slice(0, 8);
    // Todas las cosas arrancan en el banco. Si alguna estuviera dentro de un nivel (formato antiguo), también se suelta en el banco.
    const todas = [...(item.cosas || []), ...niveles.flatMap((n) => n.cosas || [])]
      .map((c) => (c && typeof c === "object" ? c : { texto: String(c) }));
    const tabla = h.crear("div", "tier");
    const ayuda = parrafo(h);
    ayuda.setAttribute("role", "status");
    const banco = h.crear("div", "tier__banco");
    banco.tabIndex = 0;
    banco.setAttribute("aria-label", "Cosas por colocar");
    const final = parrafo(h, item.mensaje || "", "frase-final");
    final.hidden = true;
    const reiniciar = h.boton("Empezar de nuevo", "btn btn--suave", () => {
      els.forEach((el) => banco.append(el));
      seleccion = null;
      els.forEach((el) => el.classList.remove("elegida"));
      guardar();
      actualizarFin(false);
    });
    reiniciar.hidden = true;

    const zonas = [];   // zonas[k] = contenedor del nivel k
    const els = todas.map((o, i) => {
      const el = h.boton("", "tier__cosa", null);
      el.dataset.i = String(i);
      if (o.foto) { el.classList.add("tier__cosa--foto"); el.append(medio(h, "img", o.foto, o.texto || "")); }
      if (o.texto) el.append(h.crear("span", "", o.texto));
      return el;
    });
    let seleccion = null;

    niveles.forEach((n, i) => {
      const def = NIVELES_TIER[Math.min(i, NIVELES_TIER.length - 1)];
      const fila = h.crear("div", "tier__fila");
      fila.style.setProperty("--i", String(i));
      const letra = h.crear("div", "tier__letra", n.letra ?? def.letra);
      letra.style.background = n.color || def.color;
      const cosas = h.crear("div", "tier__cosas");
      cosas.tabIndex = 0;
      cosas.setAttribute("aria-label", `Nivel ${n.letra ?? def.letra}`);
      zonas.push(cosas);
      fila.append(letra, cosas);
      tabla.append(fila);
    });
    if (!niveles.length) tabla.append(parrafo(h, "Añade los niveles en contenidos.js", "falta"));

    const todasLasZonas = () => [...zonas, banco];
    function guardar() {
      h.memoria.guardar(item.dia, { z: zonas.map((z) => [...z.children].map((e) => Number(e.dataset.i))), b: [...banco.children].map((e) => Number(e.dataset.i)) });
    }
    function actualizarFin(celebrar) {
      const completo = els.length > 0 && !banco.children.length;
      const algo = zonas.some((z) => z.children.length);
      final.hidden = !(completo && item.mensaje);
      reiniciar.hidden = !algo;
      banco.hidden = completo;                    // el banco vacío sobra
      ayuda.hidden = completo;
      if (completo && celebrar) h.celebrar(70);
    }
    // Dónde insertar dentro de una zona según el puntero
    function antesDe(zona, el, x, y) {
      return [...zona.children].find((c) => {
        if (c === el) return false;
        const r = c.getBoundingClientRect();
        return y < r.top || (y <= r.bottom && x < r.left + r.width / 2);
      }) || null;
    }
    function colocar(el, zona, x, y) {
      const ref = x === undefined ? null : antesDe(zona, el, x, y);
      zona.insertBefore(el, ref);
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
      guardar();
      actualizarFin(true);
    }
    function zonaEn(el, x, y) {
      const previo = el.style.pointerEvents;
      el.style.pointerEvents = "none";
      const bajo = document.elementFromPoint(x, y);
      el.style.pointerEvents = previo;
      const z = bajo && bajo.closest(".tier__cosas, .tier__banco, .tier__fila");
      if (!z || !tabla.parentNode.contains(z)) return null;
      return z.classList.contains("tier__fila") ? z.querySelector(".tier__cosas") : z;
    }
    function elegir(el) {
      els.forEach((e) => e.classList.toggle("elegida", e === el && seleccion !== el));
      seleccion = seleccion === el ? null : el;
    }

    els.forEach((el) => {
      el.addEventListener("pointerdown", (e) => {
        if (e.button > 0) return;
        const x0 = e.clientX, y0 = e.clientY;
        const tira = el.parentElement, scroll0 = tira.scrollLeft;
        let modo = null, encima = null, copia = null;   // modo: "arrastrar" o "deslizar"
        el.setPointerCapture(e.pointerId);
        // La copia flota bajo el dedo o el ratón (fuera de la tabla, para que nada la recorte)
        const seguir = (ev) => {
          copia.style.left = `${ev.clientX}px`;
          copia.style.top = `${ev.clientY}px`;
        };
        const mover = (ev) => {
          const dx = ev.clientX - x0, dy = ev.clientY - y0;
          if (!modo) {
            if (Math.hypot(dx, dy) < 8) return;
            // con el dedo, un gesto de lado en una tira llena la desliza; el resto arrastra la foto
            const llena = tira.scrollWidth > tira.clientWidth + 1;
            modo = ev.pointerType === "touch" && llena && Math.abs(dx) > Math.abs(dy) * 1.5 ? "deslizar" : "arrastrar";
            if (modo === "arrastrar") {
              copia = el.cloneNode(true);
              copia.classList.add("tier__fantasma");
              copia.classList.remove("elegida");
              copia.setAttribute("aria-hidden", "true");
              el.closest("dialog").append(copia);
              el.classList.add("arrastrando");
            }
          }
          if (modo === "deslizar") { tira.scrollLeft = scroll0 - dx; return; }
          seguir(ev);
          const z = zonaEn(el, ev.clientX, ev.clientY);
          if (z !== encima) { if (encima) encima.classList.remove("encima"); encima = z; if (z) z.classList.add("encima"); }
        };
        const fin = (ev) => {
          el.removeEventListener("pointermove", mover);
          el.removeEventListener("pointerup", fin);
          el.removeEventListener("pointercancel", fin);
          if (el.hasPointerCapture(ev.pointerId)) el.releasePointerCapture(ev.pointerId);
          if (encima) encima.classList.remove("encima");
          if (copia) copia.remove();
          el.classList.remove("arrastrando");
          if (!modo) { if (ev.type === "pointerup") elegir(el); return; }
          if (modo !== "arrastrar" || ev.type !== "pointerup") return;
          const destino = zonaEn(el, ev.clientX, ev.clientY);
          if (destino) { seleccion = null; els.forEach((x) => x.classList.remove("elegida")); colocar(el, destino, ev.clientX, ev.clientY); }
        };
        el.addEventListener("pointermove", mover);
        el.addEventListener("pointerup", fin);
        el.addEventListener("pointercancel", fin);
      });
      el.addEventListener("dragstart", (e) => e.preventDefault());
      el.addEventListener("contextmenu", (e) => e.preventDefault());
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(el); } });
    });

    // Tocar una zona con una cosa elegida la coloca ahí (alternativa a arrastrar)
    todasLasZonas().forEach((z) => {
      const poner = () => {
        if (!seleccion) return;
        const el = seleccion;
        seleccion = null;
        els.forEach((x) => x.classList.remove("elegida"));
        colocar(el, z);
      };
      z.addEventListener("click", (e) => { if (e.target === z) poner(); });
      z.addEventListener("keydown", (e) => { if (e.target === z && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); poner(); } });
    });
    tabla.querySelectorAll(".tier__letra").forEach((l, i) => l.addEventListener("click", () => {
      if (!seleccion) return;
      const el = seleccion;
      seleccion = null;
      els.forEach((x) => x.classList.remove("elegida"));
      colocar(el, zonas[i]);
    }));

    // Estado guardado (solo si es coherente con las cosas actuales)
    const g = h.memoria.dato(item.dia);
    const usados = new Set();
    const valido = g && Array.isArray(g.z) && g.z.length === zonas.length && Array.isArray(g.b)
      && [...g.z.flat(), ...g.b].every((n) => Number.isInteger(n) && n >= 0 && n < els.length && !usados.has(n) && usados.add(n))
      && usados.size === els.length;
    if (valido) {
      g.z.forEach((ids, k) => ids.forEach((n) => zonas[k].append(els[n])));
      g.b.forEach((n) => banco.append(els[n]));
    } else {
      els.forEach((el) => banco.append(el));
    }
    actualizarFin(false);
    cuerpo.append(ayuda, tabla, banco, final, centrado(h, reiniciar));
  };

  /* ---------- Reto: ¿dónde se tomó la foto? (día 12) ----------
     Una o varias fotos. Cada una: { recorte, original, alt, opciones, correcta, mensaje, pregunta }.
     "recorte" es opcional: sin él, se ve la foto directamente. */
  X.dondefoto = (cuerpo, item, h) => {
    const rondas = (Array.isArray(item.fotos) && item.fotos.length ? item.fotos : [item]).map((r) => ({
      pregunta: r.pregunta || item.pregunta || "¿Dónde nos hicimos esta foto?",
      original: r.original, recorte: r.recorte, alt: r.alt,
      opciones: (r.opciones || []).slice(0, 4),
      correcta: Number.isInteger(r.correcta) ? r.correcta : null,
      mensaje: r.mensaje || ""
    }));
    const total = rondas.length;
    const guardado = h.memoria.dato(item.dia);
    const previas = guardado && Array.isArray(guardado.elegidas) ? guardado.elegidas
      : guardado && Number.isInteger(guardado.elegida) ? [guardado.elegida] : [];
    const elegidas = rondas.map((r, i) => (Number.isInteger(previas[i]) && previas[i] < r.opciones.length ? previas[i] : null));
    const primeraSinResponder = elegidas.findIndex((e) => e === null);
    let vista = primeraSinResponder === -1 ? (total > 1 ? total : 0) : primeraSinResponder;
    const zona = h.crear("div", "rondas");
    cuerpo.append(zona);

    let celebrado = vista >= total;   // el confeti del resultado sale una sola vez
    function ir(n) {
      vista = Math.max(0, Math.min(total, n));
      pintar();
      if (vista >= total && !celebrado) { celebrado = true; h.celebrar(80); }
      // si se había bajado en la pantalla, vuelve arriba para tener los botones a mano
      if (zona.getBoundingClientRect().top < 0) zona.scrollIntoView({ block: "start" });
      const foco = zona.querySelector(vista >= total ? ".resultado" : "h3");
      if (foco) { foco.tabIndex = -1; foco.focus({ preventScroll: true }); }
    }
    const todasRespondidas = () => elegidas.every((e) => e !== null);
    // Fichas 1 · 2 · 3 · ♥: muestran cómo vas y llevan a cualquier foto. El ♥ (resultado) se abre al responder todas.
    function puntos() {
      const nav = h.crear("div", "rondas__puntos");
      rondas.forEach((_, i) => {
        const b = h.boton(String(i + 1), "rondas__punto" + (i === vista ? " actual" : "") + (elegidas[i] !== null ? " hecha" : ""), () => ir(i));
        b.setAttribute("aria-label", `Foto ${i + 1} de ${total}`);
        if (i === vista) b.setAttribute("aria-current", "step");
        nav.append(b);
      });
      const final = h.boton("♥", "rondas__punto rondas__punto--fin" + (vista >= total ? " actual" : ""), () => ir(total));
      final.disabled = !todasRespondidas();
      final.setAttribute("aria-label", "Resultado");
      if (vista >= total) final.setAttribute("aria-current", "step");
      nav.append(final);
      return nav;
    }
    // «Volver a intentar»: borra las respuestas y vuelve a la primera foto
    function reintentar() {
      elegidas.fill(null);
      h.memoria.guardar(item.dia, { elegidas });
      celebrado = false;
      ir(0);
    }
    // Resultado: redondel rojo con los aciertos y un mensaje según el porcentaje (item.resultados)
    function resumen() {
      const conAcierto = rondas.filter((r) => r.correcta !== null);
      const aciertos = conAcierto.filter((r) => elegidas[rondas.indexOf(r)] === r.correcta).length;
      const porcentaje = conAcierto.length ? Math.round((aciertos / conAcierto.length) * 100) : 100;
      const premio = conAcierto.length
        ? [...(item.resultados || [])].sort((a, b) => b.desde - a.desde).find((r) => porcentaje >= r.desde)
        : null;
      const caja = h.crear("div", "resultado");
      caja.append(h.crear("div", "resultado__marca", conAcierto.length ? `${aciertos}/${conAcierto.length}` : "♥"));
      if (!conAcierto.length) caja.append(parrafo(h, `Ya has visto las ${total} fotos ♥`, "test__veredicto"));
      if (premio) caja.append(parrafo(h, premio.texto, "frase-final"));
      if (item.mensaje) caja.append(parrafo(h, item.mensaje, "frase-final"));
      caja.append(centrado(h, h.boton("Volver a intentar", "btn btn--grande", reintentar)));
      return caja;
    }
    function ronda(i) {
      const r = rondas[i];
      let elegida = elegidas[i];
      const frag = h.crear("div", "ronda");
      const escena = h.crear("figure", "escena");
      const original = medio(h, "img", r.original, r.alt || "La foto original");
      original.classList.add("escena__original");
      original.addEventListener("load", () => {
        if (original.naturalWidth) escena.style.aspectRatio = `${original.naturalWidth} / ${original.naturalHeight}`;
      });
      escena.append(original);
      if (r.recorte) {
        const recorte = medio(h, "img", r.recorte, "Silueta de la foto");
        recorte.classList.add("escena__recorte");
        escena.append(recorte);
      } else escena.classList.add("revelada", "escena--ya", "escena--sin-recorte");

      const titulo = h.crear("h3", "", r.pregunta);
      const caja = h.crear("div", "test__opciones");
      const veredicto = parrafo(h, "", "test__veredicto");
      veredicto.setAttribute("role", "status");
      const recuerdo = parrafo(h, r.mensaje, "frase-final");
      recuerdo.hidden = true;
      const siguiente = h.boton(i + 1 < total ? "Siguiente foto" : "Ver resultado", "btn btn--grande", () => ir(i + 1));
      siguiente.hidden = true;

      function marcar() {
        [...caja.children].forEach((o, k) => {
          o.disabled = true;
          if (r.correcta !== null && k === r.correcta) o.classList.add("correcta");
        });
        caja.children[elegida].classList.add(r.correcta === null ? "elegida" : elegida === r.correcta ? "correcta" : "fallo");
        veredicto.textContent = r.correcta === null ? "Apuntado ♥" : elegida === r.correcta ? "¡Correcto! ♥" : "Casi. La respuesta buena está en verde.";
        recuerdo.hidden = !r.mensaje;
        siguiente.hidden = total < 2;
      }
      r.opciones.forEach((texto, n) => {
        caja.append(h.boton(String(texto), "opcion", () => {
          if (elegida !== null) return;
          elegida = n;
          elegidas[i] = n;
          h.memoria.guardar(item.dia, { elegidas });
          escena.classList.add("revelada"); // la silueta se funde y se abre la foto original
          marcar();
          if (r.correcta !== null && n === r.correcta) h.celebrar(60);
          // se actualizan las fichas (el ♥ se activa al responder la última)
          const nav = zona.querySelector(".rondas__puntos");
          if (nav) nav.replaceWith(puntos());
        }));
      });
      if (elegida !== null) { escena.classList.add("revelada", "escena--ya"); marcar(); }
      frag.append(escena, titulo, caja, veredicto, recuerdo, centrado(h, siguiente));
      return frag;
    }
    function pintar() {
      zona.replaceChildren();
      if (total > 1) zona.append(puntos());
      if (vista >= total) { zona.append(resumen()); return; }
      zona.append(ronda(vista));
    }
    pintar();
  };

  /* ---------- 3. Lista: se descubre una a una ---------- */
  X.lista = (cuerpo, item, h) => {
    const cosas = item.cosas || [];
    const lista = h.crear("ol", "libreta");
    let vistas = Math.min(Number(h.memoria.dato(item.dia)) || 1, cosas.length);
    const final = parrafo(h, item.final, "frase-final");
    const mas = h.boton("Descubrir otra", "btn btn--grande");
    const pintar = () => lista.append(...cosas.slice(lista.children.length, vistas).map((c) => h.crear("li", "", c)));
    const actualizar = () => {
      const completa = vistas >= cosas.length;
      mas.hidden = completa;
      final.hidden = !completa || !item.final;
    };
    mas.addEventListener("click", () => {
      vistas++;
      h.memoria.guardar(item.dia, vistas);
      pintar();
      actualizar();
      lista.lastElementChild.scrollIntoView({ block: "nearest" });
      if (vistas >= cosas.length) { h.celebrar(50); $enfocar(final); }
    });
    pintar();
    actualizar();
    cuerpo.append(lista, final, centrado(h, mas));
  };
  function $enfocar(el) { el.tabIndex = -1; el.focus(); }

  /* ---------- 4. Crucigrama ---------- */
  const normalizar = (t) => String(t).toUpperCase().replace(/Ñ/g, "\u0001").normalize("NFD")
    .replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "Ñ").replace(/[^A-ZÑ]/g, "");

  // Coloca las palabras cruzándolas. Siempre da el mismo resultado.
  function montarCrucigrama(palabras) {
    const lista = palabras.map((p) => ({ ...p, letras: normalizar(p.respuesta) })).filter((p) => p.letras.length > 1);
    const ordenBase = [...lista].sort((a, b) => b.letras.length - a.letras.length);
    let mejor = null;
    for (let intento = 0; intento < ordenBase.length * 2; intento++) {
      const orden = [...ordenBase];
      const k = intento % ordenBase.length;
      orden.unshift(...orden.splice(k, 1));
      if (intento >= ordenBase.length) orden.push(...orden.splice(1, Math.ceil(orden.length / 2)));
      const r = intentar(orden);
      if (!mejor || r.puntos < mejor.puntos) mejor = r;
    }
    return mejor;

    function intentar(orden) {
      const celdas = new Map();
      const puestas = [];
      const k = (x, y) => `${x},${y}`;
      const limites = (extra = []) => {
        const todas = [...celdas.keys()].map((c) => c.split(",").map(Number)).concat(extra);
        const xs = todas.map((c) => c[0]), ys = todas.map((c) => c[1]);
        return { x0: Math.min(...xs), y0: Math.min(...ys), ancho: Math.max(...xs) - Math.min(...xs) + 1, alto: Math.max(...ys) - Math.min(...ys) + 1 };
      };
      function cruces(p, x, y, h) {
        const dx = h ? 1 : 0, dy = h ? 0 : 1;
        if (celdas.has(k(x - dx, y - dy)) || celdas.has(k(x + dx * p.length, y + dy * p.length))) return -1;
        let n = 0;
        for (let i = 0; i < p.length; i++) {
          const cx = x + dx * i, cy = y + dy * i;
          const c = celdas.get(k(cx, cy));
          if (c) {
            if (c.letra !== p[i] || c[h ? "h" : "v"]) return -1;
            n++;
          } else if (celdas.has(k(cx + dy, cy + dx)) || celdas.has(k(cx - dy, cy - dx))) return -1;
        }
        return n === p.length ? -1 : n;
      }
      function poner(palabra, x, y, h) {
        [...palabra.letras].forEach((letra, i) => {
          const id = k(x + (h ? i : 0), y + (h ? 0 : i));
          const c = celdas.get(id) || { letra };
          c[h ? "h" : "v"] = true;
          celdas.set(id, c);
        });
        puestas.push({ ...palabra, x, y, h });
      }
      let pendientes = [...orden];
      if (pendientes.length) poner(pendientes.shift(), 0, 0, true);
      let avanzado = true;
      while (pendientes.length && avanzado) {
        avanzado = false;
        pendientes = pendientes.filter((palabra) => {
          let sitio = null;
          celdas.forEach((c, id) => {
            const [cx, cy] = id.split(",").map(Number);
            [...palabra.letras].forEach((letra, i) => {
              if (letra !== c.letra) return;
              const h = !c.h;
              const x = cx - (h ? i : 0), y = cy - (h ? 0 : i);
              const n = cruces(palabra.letras, x, y, h);
              if (n < 1) return;
              const L = limites([[x, y], [x + (h ? palabra.letras.length - 1 : 0), y + (h ? 0 : palabra.letras.length - 1)]]);
              const coste = L.ancho * L.alto + Math.max(0, L.ancho - 11) * 100 + Math.abs(L.ancho - L.alto) * 2 - n * 12;
              if (!sitio || coste < sitio.coste) sitio = { x, y, h, coste };
            });
          });
          if (!sitio) return true;
          poner(palabra, sitio.x, sitio.y, sitio.h);
          avanzado = true;
          return false;
        });
      }
      const L = limites();
      puestas.forEach((p) => { p.x -= L.x0; p.y -= L.y0; });
      return { puestas, fuera: pendientes, ancho: L.ancho, alto: L.alto,
        puntos: pendientes.length * 10000 + L.ancho * L.alto + Math.max(0, L.ancho - 11) * 100 };
    }
  }

  X.crucigrama = (cuerpo, item, h) => {
    const { puestas, fuera, ancho, alto } = montarCrucigrama(item.palabras || []);
    // Numeración como en un periódico
    const inicios = [...new Set([...puestas].sort((a, b) => a.y - b.y || a.x - b.x).map((p) => `${p.x},${p.y}`))];
    puestas.forEach((p) => {
      p.num = inicios.indexOf(`${p.x},${p.y}`) + 1;
      p.celdas = [...p.letras].map((_, i) => `${p.x + (p.h ? i : 0)},${p.y + (p.h ? 0 : i)}`);
    });
    const firma = puestas.map((p) => p.letras + p.x + p.y).join("|");
    const guardado = h.memoria.dato(item.dia);
    const escritas = guardado && guardado.firma === firma ? guardado.letras : {};

    if (fuera.length && window.MODO.pruebas) {
      cuerpo.append(parrafo(h, `Aviso para ti: no se han podido cruzar estas palabras: ${fuera.map((p) => p.respuesta).join(", ")}. Cambia alguna.`, "falta"));
    }
    const pistaActual = parrafo(h, "Toca una casilla o una pista para empezar.", "pista-actual");
    const rejilla = h.crear("div", "crucigrama");
    rejilla.style.setProperty("--cols", ancho);
    const entradas = new Map();
    for (let y = 0; y < alto; y++) {
      for (let x = 0; x < ancho; x++) {
        const id = `${x},${y}`;
        const letraDe = puestas.find((p) => p.celdas.includes(id));
        if (!letraDe) continue;
        const celda = h.crear("label", "crucigrama__celda");
        celda.style.gridArea = `${y + 1} / ${x + 1}`;
        const n = inicios.indexOf(id) + 1;
        if (n) celda.append(h.crear("small", "", String(n)));
        const input = h.crear("input");
        Object.assign(input, { autocomplete: "off", spellcheck: false, value: escritas[id] || "" });
        input.setAttribute("autocapitalize", "characters");
        input.setAttribute("aria-label", `Fila ${y + 1}, columna ${x + 1}`);
        input.dataset.id = id;
        celda.append(input);
        rejilla.append(celda);
        entradas.set(id, input);
      }
    }

    let actual = null, ultimaCelda = null;
    const botonesPista = new Map();
    function elegir(palabra) {
      actual = palabra;
      entradas.forEach((i) => i.parentElement.classList.toggle("activa", palabra.celdas.includes(i.dataset.id)));
      botonesPista.forEach((b, p) => b.classList.toggle("activa", p === palabra));
      pistaActual.textContent = `${palabra.num} ${palabra.h ? "horizontal" : "vertical"}: ${palabra.pista} (${palabra.letras.length} letras)`;
    }
    function guardar() {
      const letras = {};
      entradas.forEach((i, id) => { if (i.value) letras[id] = i.value; });
      h.memoria.guardar(item.dia, { firma, letras });
    }
    const enhorabuena = parrafo(h, `¡Crucigrama completado! ${item.mensajeFinal || ""}`, "frase-final");
    enhorabuena.hidden = true;
    enhorabuena.setAttribute("role", "status");
    const solucion = new Map();
    puestas.forEach((p) => p.celdas.forEach((id, i) => solucion.set(id, p.letras[i])));
    function comprobarFin(fiesta) {
      const bien = [...solucion].every(([id, l]) => entradas.get(id).value === l);
      if (bien && enhorabuena.hidden && fiesta) { h.celebrar(80); setTimeout(() => enhorabuena.scrollIntoView({ block: "nearest" }), 50); }
      enhorabuena.hidden = !bien;
    }
    function mover(paso) {
      const i = actual.celdas.indexOf(document.activeElement.dataset.id);
      const destino = entradas.get(actual.celdas[i + paso]);
      if (destino) destino.focus();
      return destino;
    }
    entradas.forEach((input, id) => {
      const opciones = () => puestas.filter((p) => p.celdas.includes(id));
      input.addEventListener("focus", () => {
        if (!actual || !actual.celdas.includes(id)) elegir(opciones()[0]);
        input.select();
      });
      // Pulsar dos veces en un cruce cambia entre horizontal y vertical
      input.addEventListener("pointerdown", () => {
        const o = opciones();
        if (ultimaCelda === id && document.activeElement === input && o.length > 1) elegir(o.find((p) => p !== actual));
        ultimaCelda = id;
      });
      input.addEventListener("input", (e) => {
        const nuevo = e.data ? e.data : input.value;
        input.value = normalizar(nuevo).slice(-1);
        input.parentElement.classList.remove("mal", "bien");
        guardar();
        if (input.value) mover(1);
        comprobarFin(true);
      });
      input.addEventListener("keydown", (e) => {
        const flechas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        if (flechas[e.key]) {
          e.preventDefault();
          const [x, y] = id.split(",").map(Number);
          entradas.get(`${x + flechas[e.key][0]},${y + flechas[e.key][1]}`)?.focus();
        } else if (e.key === "Backspace" && !input.value) {
          e.preventDefault();
          const anterior = mover(-1);
          if (anterior) { anterior.value = ""; guardar(); comprobarFin(false); }
        }
      });
    });

    const pistas = h.crear("div", "pistas");
    [["Horizontales", true], ["Verticales", false]].forEach(([nombre, horizontal]) => {
      const col = h.crear("div");
      col.append(h.crear("h3", "", nombre));
      puestas.filter((p) => p.h === horizontal).sort((a, b) => a.num - b.num).forEach((p) => {
        const b = h.boton(`${p.num}. ${p.pista}`, "pista", () => {
          elegir(p);
          (p.celdas.map((c) => entradas.get(c)).find((i) => !i.value) || entradas.get(p.celdas[0])).focus();
        });
        botonesPista.set(p, b);
        col.append(b);
      });
      pistas.append(col);
    });

    const comprobar = h.boton("Comprobar", "btn", () => {
      let errores = 0;
      entradas.forEach((i, id) => {
        const bien = i.value === solucion.get(id);
        i.parentElement.classList.toggle("bien", Boolean(i.value) && bien);
        i.parentElement.classList.toggle("mal", Boolean(i.value) && !bien);
        if (i.value && !bien) errores++;
      });
      pistaActual.textContent = errores ? `Hay ${errores} letras que revisar (en rojo).` : "Lo que has escrito está bien.";
      comprobarFin(true);
    });
    const borrar = h.boton("Vaciar", "btn btn--suave", () => {
      entradas.forEach((i) => { i.value = ""; i.parentElement.classList.remove("bien", "mal"); });
      guardar();
      comprobarFin(false);
    });
    cuerpo.append(pistaActual, rejilla, enhorabuena, centrado(h, comprobar, borrar), pistas);
    comprobarFin(false);
  };

  /* ---------- 5. Mapa del tesoro ---------- */
  const QUESO = `<svg viewBox="0 0 46 34" aria-hidden="true" focusable="false"><g stroke="#6b4c25" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M3 29Q2 27 4.5 26L38 6.5Q43 5 43 9.5V28Q43 30 41 30H5Q3.4 30 3 29Z" fill="#f5cf58"/><path d="M4.5 26L38 8" fill="none" stroke-width="1" opacity=".5"/><ellipse cx="12" cy="26" rx="2.4" ry="1.7" fill="#d6a229" stroke-width="1"/><ellipse cx="34" cy="14" rx="2.6" ry="2" fill="#d6a229" stroke-width="1"/><ellipse cx="22" cy="21" rx="3" ry="2.2" fill="#d6a229" stroke-width="1" opacity="0"/></g><text x="27" y="26" text-anchor="middle" font-size="15" font-weight="700" fill="#5a3a06" font-family="inherit">?</text></svg>`;
  X.mapa = (cuerpo, item, h) => {
    const paradas = (item.paradas || []).slice(0, 7);
    let vistas = Math.min(Number(h.memoria.dato(item.dia)) || 0, paradas.length);
    const puntos = [[12, 84], [30, 60], [15, 36], [40, 18], [62, 40], [54, 72], [84, 22]];
    const n = paradas.length;
    // El tesoro siempre acaba en la esquina superior derecha
    const sitios = [...puntos.slice(0, Math.max(n - 1, 0)), puntos[6]];
    const mapa = h.crear("div", "mapa");
    if (item.imagen) { mapa.classList.add("mapa--propio"); mapa.append(medio(h, "img", item.imagen, "Mapa del tesoro")); }
    else {
      const camino = sitios.map(([x, y], i) => (i ? "L" : "M") + `${x} ${y * 0.75}`).join(" ");
      mapa.innerHTML = `<svg viewBox="0 0 100 75" aria-hidden="true">
        <g fill="none" stroke="#9c7a47" stroke-width=".6"><path d="M66 62q4-4 8 0t8 0t8 0M70 68q4-4 8 0t8 0"/><path d="M44 36l6-10 6 10M52 36l6-8 5 8"/><path d="M6 12q8-8 18-3q4 8-6 10q-12 2-12-7Z"/></g>
        <g fill="#6f8350"><path d="M73 48l3-7 3 7ZM79 51l3-8 3 8ZM26 70l3-7 3 7ZM33 73l3-8 3 8Z"/></g>
        <path d="${camino}" fill="none" stroke="#9a3324" stroke-width=".9" stroke-dasharray="2 1.6"/>
        <defs><filter id="boceto" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.1"/></filter></defs>
        <g transform="translate(40 53) scale(.62)" filter="url(#boceto)" opacity=".88" fill="none" stroke="#6b4c25" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-4 27.5Q16 29.5 44 27M2 30Q14 31 30 30" stroke-width=".6" opacity=".7"/>
          <path d="M3 25Q2 23.5 4 22.5L35 8Q38.5 6.8 38.8 10L39 24.5Q39 26 37 26H5Q3.4 26 3 25Z" fill="#f0cf7a" fill-opacity=".75"/>
          <path d="M4 22.8L35 9" stroke-width=".5" opacity=".6"/>
          <ellipse cx="33" cy="17" rx="2.3" ry="1.8" fill="#c99a3c" fill-opacity=".55"/><ellipse cx="10.5" cy="23.2" rx="1.8" ry="1.2" fill="#c99a3c" fill-opacity=".55"/><ellipse cx="31" cy="23.2" rx="1.6" ry="1.1" fill="#c99a3c" fill-opacity=".55"/>
          <ellipse cx="21" cy="20.2" rx="6.2" ry="5" fill="#9a7433" fill-opacity=".6"/>
          <circle cx="17.6" cy="14.6" r="2.5" fill="#cdbfa6"/><circle cx="24.4" cy="14.6" r="2.5" fill="#cdbfa6"/>
          <circle cx="17.6" cy="14.6" r="1.2" fill="#e9b3a6" stroke="none"/><circle cx="24.4" cy="14.6" r="1.2" fill="#e9b3a6" stroke="none"/>
          <path d="M15.8 19.6Q15.5 14.8 21 14.6Q26.5 14.8 26.2 19.6Q25.5 23 21 23Q16.5 23 15.8 19.6Z" fill="#d6c9b0"/>
          <circle cx="18.9" cy="18.3" r=".7" fill="#4a3318" stroke="none"/><circle cx="23.1" cy="18.3" r=".7" fill="#4a3318" stroke="none"/>
          <path d="M20.2 20.2Q21 21 21.8 20.2" stroke-width=".5"/><circle cx="21" cy="19.6" r=".6" fill="#d98a8a" stroke="none"/>
          <path d="M15.4 19.6L11.4 18.8M15.5 20.6L11.6 21.4M26.6 19.6L30.6 18.8M26.5 20.6L30.4 21.4" stroke-width=".4"/>
          <path d="M18.4 23.2Q18 25 19.4 25M23.6 23.2Q24 25 22.6 25" stroke-width=".6"/>
          <path d="M39 24Q46 24 45 18Q44 14 47 13" stroke-width=".7"/>
        </g>
        <g transform="translate(90 63)" stroke="#7a5a34" stroke-width=".5" fill="#7a5a34"><circle r="6" fill="none"/><path d="M0-8L1.5-1.5L8 0L1.5 1.5L0 8L-1.5 1.5L-8 0L-1.5-1.5Z"/></g></svg>`;
    }
    const nota = h.crear("div", "pergamino");
    nota.setAttribute("aria-live", "polite");
    const marcas = h.crear("div", item.imagen ? "paradas-fila" : "paradas");
    const botones = paradas.map((p, i) => {
      const b = h.boton(i === n - 1 ? "?" : String(i + 1), "parada", () => {
        if (i > vistas) return;
        if (i === vistas) {
          // La última parada (el queso) se abre con un código, si lo has puesto en contenidos.js
          if (i === n - 1 && item.codigo) return pedirCodigo(b);
          vistas++;
          h.memoria.guardar(item.dia, vistas);
          if (i === n - 1) h.celebrar(80);
        }
        leer(i);
        actualizar();
      });
      if (!item.imagen) { b.style.left = `${sitios[i][0]}%`; b.style.top = `${sitios[i][1]}%`; }
      if (i === n - 1) {
        b.classList.add("parada--x");
        b.innerHTML = QUESO;
      }
      marcas.append(b);
      return b;
    });
    function pedirCodigo(origen) {
      const f = h.crear("form", "codigo-queso");
      f.noValidate = true;
      const l = h.crear("label", "", "Para abrir el queso escribe el código:");
      const campo = h.crear("input");
      Object.assign(campo, { maxLength: 12, autocomplete: "off", spellcheck: false });
      campo.setAttribute("autocapitalize", "characters");
      l.append(campo);
      const aviso = h.crear("p", "codigo-queso__aviso");
      aviso.setAttribute("role", "status");
      const ok = h.crear("button", "btn", "Abrir");
      ok.type = "submit";
      f.append(l, ok, aviso);
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const limpio = (t) => String(t).trim().toUpperCase();
        if (limpio(campo.value) !== limpio(item.codigo)) {
          aviso.textContent = "Ese no es el código. Prueba otra vez.";
          f.classList.remove("error");
          void f.offsetWidth;
          f.classList.add("error");
          campo.select();
          return;
        }
        vistas++;
        h.memoria.guardar(item.dia, vistas);
        h.celebrar(90);
        leer(n - 1);
        actualizar();
      });
      nota.replaceChildren(f);
      campo.focus();
    }
    function leer(i) {
      nota.replaceChildren(h.crear("h3", "", paradas[i].nombre), parrafo(h, paradas[i].pista));
    }
    function actualizar() {
      botones.forEach((b, i) => {
        b.classList.toggle("hecha", i < vistas);
        b.classList.toggle("siguiente", i === vistas);
        b.setAttribute("aria-disabled", String(i > vistas));
        b.setAttribute("aria-label", `${i === n - 1 ? "Queso del tesoro" : "Parada " + (i + 1)}${i > vistas ? ", todavía bloqueada" : ""}`);
      });
    }
    mapa.append(marcas);
    if (vistas) leer(vistas - 1);
    else nota.append(parrafo(h, "Sigue el camino. Toca el número 1 para empezar."));
    actualizar();
    cuerpo.append(mapa, nota);
  };

  /* ---------- 6, 11, 16. Fragmentos del código ---------- */
  X.codigo = (cuerpo, item, h) => {
    const caja = h.crear("div", "fragmento");
    caja.append(parrafo(h, `Fragmento ${item.numero} de 3`));
    const digitos = h.crear("div", "digitos");
    digitos.setAttribute("role", "img");
    digitos.setAttribute("aria-label", `Código: ${item.fragmento}`);
    [...String(item.fragmento)].forEach((d, i) => {
      const c = h.crear("span", "", d);
      c.style.animationDelay = `${0.3 + i * 0.35}s`;
      digitos.append(c);
    });
    const puntos = h.crear("div", "progreso-codigo");
    for (let i = 1; i <= 3; i++) puntos.append(h.crear("i", i === item.numero ? "ya" : ""));
    caja.append(digitos, puntos, parrafo(h, item.mensaje, "frase-final"));
    cuerpo.append(caja);
  };

  /* ---------- 7, 15, 22. Test ---------- */
  // Una opción puede ser un texto o { texto, foto }
  const textoOpcion = (o) => (o && typeof o === "object" ? o.texto || "" : String(o));
  X.test = (cuerpo, item, h) => {
    const preguntas = item.preguntas || [];
    const firma = JSON.stringify(preguntas);
    const guardado = h.memoria.dato(item.dia);
    let respuestas = guardado && guardado.firma === firma ? guardado.respuestas : [];
    const zona = h.crear("div", "test");
    cuerpo.append(zona);

    function pregunta() {
      const i = respuestas.length;
      if (i >= preguntas.length) return resultado();
      const q = preguntas[i];
      const barra = h.crear("div", "test__barra");
      const relleno = h.crear("i");
      relleno.style.width = `${(i / preguntas.length) * 100}%`;
      barra.append(relleno);
      const titulo = h.crear("h3", "", q.pregunta);
      titulo.tabIndex = -1;
      const opciones = h.crear("div", "test__opciones");
      const seguir = h.boton(i === preguntas.length - 1 ? "Ver resultado" : "Siguiente", "btn btn--grande", pregunta);
      seguir.hidden = true;
      const veredicto = parrafo(h, "", "test__veredicto");
      veredicto.setAttribute("role", "status");
      if (q.opciones.some((o) => o && o.foto)) opciones.classList.add("test__opciones--fotos", `test__opciones--n${q.opciones.length}`);
      q.opciones.forEach((op, n) => {
        const texto = textoOpcion(op);
        const b = h.boton(op && op.foto ? "" : texto, "opcion", () => {
          if (respuestas.length > i) return;
          respuestas.push(n);
          h.memoria.guardar(item.dia, { firma, respuestas });
          const puntua = Number.isInteger(q.correcta);
          [...opciones.children].forEach((o, k) => {
            o.disabled = true;
            if (puntua && k === q.correcta) o.classList.add("correcta");
          });
          b.classList.add(!puntua ? "elegida" : n === q.correcta ? "correcta" : "fallo");
          veredicto.textContent = !puntua ? "Apuntado ♥" : n === q.correcta ? "¡Correcto! ♥" : "Casi. La respuesta buena está en verde.";
          seguir.hidden = false;
          seguir.focus();
        });
        if (op && op.foto) {
          b.classList.add("opcion--foto");
          b.append(medio(h, "img", op.foto, op.fotoAlt || texto || `Opción ${n + 1}`));
          if (texto) b.append(h.crear("span", "", texto));
        }
        opciones.append(b);
      });
      const partes = [parrafo(h, `Pregunta ${i + 1} de ${preguntas.length}`), barra, titulo];
      if (q.foto) {
        const marco = h.crear("figure", "test__foto");
        marco.append(medio(h, "img", q.foto, q.fotoAlt || `Foto de la pregunta ${i + 1}`));
        partes.push(marco);
      }
      zona.replaceChildren(...partes, opciones, veredicto, centrado(h, seguir));
      if (i) titulo.focus();
    }

    function resultado() {
      const puntuables = preguntas.map((q, i) => ({ q, r: respuestas[i] })).filter((x) => Number.isInteger(x.q.correcta));
      const aciertos = puntuables.filter((x) => x.r === x.q.correcta).length;
      const porcentaje = puntuables.length ? Math.round((aciertos / puntuables.length) * 100) : 100;
      const premio = [...(item.resultados || [])].sort((a, b) => b.desde - a.desde).find((r) => porcentaje >= r.desde);
      const caja = h.crear("div", "resultado");
      caja.tabIndex = -1;
      caja.append(h.crear("div", "resultado__marca", puntuables.length ? `${aciertos}/${puntuables.length}` : "♥"));
      if (premio) caja.append(parrafo(h, premio.texto, "frase-final"));
      const repaso = h.crear("details");
      repaso.append(h.crear("summary", "", "Ver mis respuestas"));
      preguntas.forEach((q, i) => repaso.append(parrafo(h, `${q.pregunta} → ${textoOpcion(q.opciones[respuestas[i]])}`)));
      const otra = h.boton("Repetir el test", "btn btn--suave", () => {
        respuestas = [];
        h.memoria.guardar(item.dia, { firma, respuestas });
        pregunta();
      });
      zona.replaceChildren(caja, repaso, centrado(h, otra));
      if (!guardado || guardado.respuestas.length < preguntas.length) { h.celebrar(60); caja.focus(); }
    }
    pregunta();
  };

  /* ---------- 18. Verdadero o falso contrarreloj ----------
     Cada pregunta: { pregunta, foto, opciones: ["Verdadero", "Falso"], correcta: 0 o 1 }.
     "segundos" es el tiempo por pregunta. Si se agota, cuenta como fallada. */
  X.vf = (cuerpo, item, h) => {
    const preguntas = item.preguntas || [];
    const total = Math.max(3, Number(item.segundos) || 10) * 1000;
    const AGOTADO = -1;
    const firma = JSON.stringify(preguntas);
    const g = h.memoria.dato(item.dia);
    const vale = g && g.firma === firma;
    let respuestas = vale && Array.isArray(g.respuestas) ? g.respuestas : [];
    // Momento en que vence la pregunta en curso: cerrar y volver a abrir no regala tiempo
    let limite = vale && Number.isFinite(g.limite) ? g.limite : null;
    let reloj = null, espera = null;
    const cabecera = cuerpo.closest("dialog").querySelector("#visor-dia");
    const zona = h.crear("div", "vf");
    cuerpo.append(zona);

    const parar = () => { cancelAnimationFrame(reloj); clearTimeout(espera); };
    h.alCerrar(parar);
    const guardar = () => h.memoria.guardar(item.dia, { firma, respuestas, limite });
    // Segundos enteros; en los 3 últimos, con dos decimales (x.xx)
    const marcador = (ms) => (ms > 3000 ? String(Math.ceil(ms / 1000)) : (ms / 1000).toFixed(2));

    function pregunta() {
      parar();
      const i = respuestas.length;
      if (i >= preguntas.length) return resultado();
      const q = preguntas[i];

      cabecera.textContent = `Pregunta ${i + 1} de ${preguntas.length}`;
      const crono = h.crear("div", "vf__crono");
      const pista = h.crear("div", "vf__pista");
      const barra = h.crear("i");
      pista.append(barra);
      const cifra = h.crear("strong", "vf__cifra", marcador(total));
      crono.append(pista, cifra);
      const aviso = h.crear("p", "solo-lectores");
      aviso.setAttribute("aria-live", "assertive");

      const marco = h.crear("figure", "vf__foto");
      const foto = medio(h, "img", q.foto || `assets/fotos/dieciocho/${i + 1}.jpg`, q.fotoAlt || `Foto de la pregunta ${i + 1}`);
      marco.append(foto);
      const titulo = h.crear("h3", "", q.pregunta);
      titulo.tabIndex = -1;

      const opciones = h.crear("div", "vf__opciones");
      const botones = q.opciones.slice(0, 2).map((op, n) => {
        const b = h.boton("", `vf__boton vf__boton--${n ? "no" : "si"}`, () => responder(n));
        const icono = h.crear("i", "vf__icono");
        icono.setAttribute("aria-hidden", "true");
        b.append(icono, h.crear("span", "", textoOpcion(op)));
        b.disabled = true; // se activan cuando arranca el reloj
        opciones.append(b);
        return b;
      });
      const veredicto = h.crear("p", "vf__veredicto");
      veredicto.setAttribute("role", "status");
      const seguir = h.boton(i === preguntas.length - 1 ? "Ver resultado" : "Siguiente", "btn btn--grande", pregunta);
      seguir.hidden = true;

      const restante = () => Math.max(0, limite - Date.now());
      function pintarReloj(ms) {
        cifra.textContent = marcador(ms);
        barra.style.transform = `scaleX(${ms / total})`;
        const apurado = ms > 0 && ms <= 3000;
        if (apurado && !zona.classList.contains("vf--apurado")) aviso.textContent = "Quedan 3 segundos";
        zona.classList.toggle("vf--apurado", apurado);
      }

      function responder(n) {
        if (respuestas.length > i) return;
        const ms = restante();
        if (ms <= 0) n = AGOTADO;
        parar();
        respuestas.push(n);
        zona.querySelector(".vf__avance .actual").className = n === q.correcta ? "bien" : "mal";
        limite = null;
        guardar();
        pintarReloj(n === AGOTADO ? 0 : ms);
        // el contador se queda parado donde estaba
        zona.classList.add("vf--parado");
        botones.forEach((b, k) => {
          b.disabled = true;
          if (k === q.correcta) b.classList.add("es-correcta");
          if (k === n) b.classList.add("es-elegida", n === q.correcta ? "es-acierto" : "es-fallo");
        });
        const buena = textoOpcion(q.opciones[q.correcta]);
        veredicto.textContent = n === q.correcta ? "¡Correcto! ♥"
          : n === AGOTADO ? `Se acabó el tiempo. Era «${buena}».`
          : `Fallaste. Era «${buena}».`;
        seguir.hidden = false;
        seguir.focus({ preventScroll: true });
        seguir.scrollIntoView({ block: "nearest" });
      }

      // El reloj arranca cuando la foto ya se ve (o a los 3 s si la conexión va lenta)
      let enMarcha = false;
      function arrancar() {
        if (enMarcha || !zona.isConnected || !crono.isConnected) return;
        enMarcha = true;
        clearTimeout(espera);
        if (limite === null) { limite = Date.now() + total; guardar(); }
        botones.forEach((b) => { b.disabled = false; });
        const tic = () => {
          if (!crono.isConnected || !h.sigueAbierto()) return parar();
          const ms = restante();
          pintarReloj(ms);
          if (ms <= 0) return responder(AGOTADO);
          reloj = requestAnimationFrame(tic);
        };
        tic();
      }

      zona.className = "vf";
      // puntos de avance: verde acertada, rojo fallada, dorado la actual
      const avance = h.crear("div", "vf__avance");
      avance.setAttribute("aria-hidden", "true");
      preguntas.forEach((p, k) => avance.append(h.crear("i", k === i ? "actual" : k < i ? (respuestas[k] === p.correcta ? "bien" : "mal") : "")));
      zona.replaceChildren(avance, titulo, marco, crono, opciones, veredicto, centrado(h, seguir), aviso);
      cuerpo.closest("dialog").scrollTop = 0;
      if (i) titulo.focus({ preventScroll: true });
      foto.addEventListener("load", arrancar);
      foto.addEventListener("error", arrancar);
      espera = setTimeout(arrancar, 3000);
      // la foto siguiente se va descargando
      const proxima = preguntas[i + 1];
      if (proxima && proxima.foto) new Image().src = proxima.foto;
    }

    function resultado() {
      cabecera.textContent = `${item.dia} de diciembre`;
      zona.className = "vf";
      const aciertos = preguntas.filter((q, i) => respuestas[i] === q.correcta).length;
      const porcentaje = preguntas.length ? Math.round((aciertos / preguntas.length) * 100) : 100;
      const premio = [...(item.resultados || [])].sort((a, b) => b.desde - a.desde).find((r) => porcentaje >= r.desde);
      const caja = h.crear("div", "resultado");
      caja.tabIndex = -1;
      caja.append(h.crear("div", "resultado__marca", `${aciertos}/${preguntas.length}`));
      if (premio) caja.append(parrafo(h, premio.texto, "frase-final"));
      const repaso = h.crear("details");
      repaso.append(h.crear("summary", "", "Ver mis respuestas"));
      preguntas.forEach((q, i) => {
        const r = respuestas[i];
        const dicho = r === AGOTADO ? "Sin responder (tiempo agotado)" : textoOpcion(q.opciones[r]);
        repaso.append(parrafo(h, `${r === q.correcta ? "✓" : "✗"} ${q.pregunta} → ${dicho}`));
      });
      const otra = h.boton("Repetir el test", "btn btn--suave", () => {
        respuestas = [];
        limite = null;
        guardar();
        pregunta();
      });
      zona.replaceChildren(caja, repaso, centrado(h, otra));
      if (h.sigueAbierto()) { h.celebrar(60); caja.focus(); }
    }
    pregunta();
  };

  /* ---------- 8, 13. Rasca y gana ---------- */
  // Un premio puede ser un texto o { texto, probabilidad } (en %). Los que no llevan
  // probabilidad se reparten a partes iguales lo que falta hasta 100. Si no suman 100, se ajusta proporcionalmente.
  function pesosPremios(premios) {
    const lista = (premios || []).map((p) => (p && typeof p === "object"
      ? { texto: String(p.texto ?? ""), peso: Number.isFinite(Number(p.probabilidad)) && p.probabilidad !== "" && p.probabilidad != null ? Math.max(0, Number(p.probabilidad)) : null }
      : { texto: String(p), peso: null }));
    const fijo = lista.reduce((t, p) => t + (p.peso ?? 0), 0);
    const libres = lista.filter((p) => p.peso === null);
    libres.forEach((p) => { p.peso = Math.max(0, 100 - fijo) / libres.length; });
    if (lista.length && lista.every((p) => p.peso === 0)) lista.forEach((p) => { p.peso = 1; });
    return lista;
  }
  function sortearPremio(premios) {
    const lista = pesosPremios(premios);
    const total = lista.reduce((t, p) => t + p.peso, 0);
    // número aleatorio entre 0 y total (criptográfico)
    let r = (crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) * total;
    for (const p of lista) { if (r < p.peso) return p.texto; r -= p.peso; }
    return lista[lista.length - 1].texto;
  }
  X.rasca = (cuerpo, item, h) => {
    const leer = () => h.memoria.dato(item.dia) || {};
    const zona = h.crear("div", "boleto");
    const premio = h.crear("div", "boleto__premio");
    const etiqueta = h.crear("small", "", "Te ha tocado");
    const texto = h.crear("strong", "", leer().premio || "");
    premio.append(etiqueta, texto);
    zona.append(premio);
    const ayuda = parrafo(h, "Rasca con el dedo o el ratón. Solo tienes una oportunidad.", "ayuda");
    ayuda.setAttribute("role", "status");
    const terminado = () => {
      ayuda.textContent = `Premio: ${leer().premio}. Este boleto ya está rascado; puedes volver a verlo cuando quieras.`;
      // Los demás premios: solo se enseñan cuando el boleto ya está rascado
      const perdidos = pesosPremios(item.premios).map((p) => p.texto);
      const ganado = perdidos.indexOf(leer().premio);
      if (ganado !== -1) perdidos.splice(ganado, 1);
      if (!perdidos.length) return;
      const caja = h.crear("div", "perdidos");
      const lista = h.crear("ul");
      perdidos.forEach((p) => lista.append(h.crear("li", "", p)));
      caja.append(h.crear("h3", "", "Lo que se te ha escapado"), lista);
      ayuda.after(caja);
    };
    // Solo en la versión de pruebas: volver a sortear para comprobar las probabilidades
    const repetirPruebas = () => {
      if (typeof MODO === "undefined" || !MODO.pruebas) return;
      const otra = h.boton("🔁 Sortear otra vez (solo en pruebas)", "btn btn--suave", () => {
        h.memoria.guardar(item.dia, {});
        cuerpo.replaceChildren();
        X.rasca(cuerpo, item, h);
      });
      cuerpo.append(centrado(h, otra));
    };
    cuerpo.append(zona, ayuda);
    if (leer().revelado) { terminado(); return repetirPruebas(); }
    if (!item.premios || !item.premios.length) throw new Error("la lista de premios está vacía");

    const lienzo = h.crear("canvas", "boleto__lamina");
    lienzo.width = 600;
    lienzo.height = 340;
    lienzo.setAttribute("aria-hidden", "true");
    const ctx = lienzo.getContext("2d", { willReadFrequently: true });
    function pintarLamina() {
      const g = ctx.createLinearGradient(0, 0, 600, 340);
      ["#b78a2e", "#f8df8b", "#c99a36", "#f3d476", "#a97b22"].forEach((c, i) => g.addColorStop(i / 4, c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 600, 340);
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.font = "bold 26px Georgia";
      for (let y = 30; y < 340; y += 52) for (let x = (y % 104 ? 0 : 40); x < 600; x += 86) ctx.fillText("✦", x, y);
      ctx.fillStyle = "#4d340a";
      ctx.textAlign = "center";
      ctx.font = "bold 54px Fraunces, Georgia";
      ctx.fillText("RASCA AQUÍ", 300, 188);
    }
    pintarLamina();
    // Si lo dejó a medias, se recupera tal como estaba
    if (leer().trazos) {
      const img = new Image();
      img.onload = () => { ctx.globalCompositeOperation = "source-over"; ctx.clearRect(0, 0, 600, 340); ctx.drawImage(img, 0, 0); };
      img.src = leer().trazos;
    }

    // El premio se sortea y se guarda en cuanto empieza a rascar
    function sortear() {
      let d = leer();
      if (!d.premio) {
        d = { premio: sortearPremio(item.premios), revelado: false };
        h.memoria.guardar(item.dia, d);
      }
      texto.textContent = d.premio;
    }
    function revelar() {
      sortear();
      h.memoria.guardar(item.dia, { premio: leer().premio, revelado: true });
      lienzo.remove();
      teclado.remove();
      terminado();
      repetirPruebas();
      h.celebrar(90);
    }
    let anterior = null;
    const posicion = (e) => {
      const r = lienzo.getBoundingClientRect();
      return [(e.clientX - r.left) * (600 / r.width), (e.clientY - r.top) * (340 / r.height)];
    };
    function rascar(desde, hasta) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineWidth = 62;
      ctx.beginPath();
      ctx.moveTo(...desde);
      ctx.lineTo(hasta[0] + 0.1, hasta[1]);
      ctx.stroke();
    }
    function porcentaje() {
      const p = ctx.getImageData(0, 0, 600, 340).data;
      let vacios = 0, total = 0;
      for (let i = 3; i < p.length; i += 64) { total++; if (p[i] < 30) vacios++; }
      return vacios / total;
    }
    function soltar() {
      if (!anterior) return;
      anterior = null;
      if (porcentaje() > 0.5) return revelar();
      h.memoria.guardar(item.dia, { ...leer(), trazos: lienzo.toDataURL() });
    }
    lienzo.addEventListener("pointerdown", (e) => {
      sortear();
      lienzo.setPointerCapture(e.pointerId);
      anterior = posicion(e);
      rascar(anterior, anterior);
    });
    lienzo.addEventListener("pointermove", (e) => {
      if (!anterior) return;
      const p = posicion(e);
      rascar(anterior, p);
      anterior = p;
    });
    lienzo.addEventListener("pointerup", soltar);
    lienzo.addEventListener("pointercancel", soltar);
    h.alCerrar(soltar);
    zona.append(lienzo);
    const teclado = centrado(h, h.boton("Rascar todo de golpe", "btn btn--suave", revelar));
    cuerpo.append(teclado);
  };

  /* ---------- 9, 19. Vales ---------- */
  X.vale = (cuerpo, item, h) => {
    const vale = h.crear("article", "vale");
    const principal = h.crear("div", "vale__principal");
    principal.append(h.crear("div", "vale__icono", item.icono), h.crear("h3", "", item.titulo), parrafo(h, item.texto));
    if (item.condiciones) principal.append(parrafo(h, item.condiciones, "vale__letra"));
    const matriz = h.crear("div", "vale__matriz");
    matriz.append(h.crear("span", "", "VALE PARA DOS"));
    vale.append(principal, matriz);
    cuerpo.append(vale);
  };

  /* ---------- 10. Diploma con foto horizontal ---------- */
  X.diploma = (cuerpo, item, h) => {
    const marco = h.crear("div", "diploma");
    marco.append(medio(h, "img", item.src, item.alt));
    cuerpo.append(marco);
    if (item.mensaje) cuerpo.append(parrafo(h, item.mensaje, "frase-final"));
  };

  /* ---------- 12, 18. Invitaciones ---------- */
  X.invitacion = (cuerpo, item, h) => {
    const carta = h.crear("article", "invitacion");
    if (item.estilo) carta.classList.add(`invitacion--${item.estilo}`);
    carta.append(h.crear("div", "invitacion__icono", item.icono), parrafo(h, "Estás invitada"), h.crear("h3", "", item.lugar));
    if (item.foto) {
      const marco = h.crear("figure", "invitacion__foto");
      marco.append(medio(h, "img", item.foto, item.fotoAlt || item.lugar));
      carta.append(marco);
    }
    if (item.texto) carta.append(parrafo(h, item.texto, "invitacion__texto"));
    const datos = h.crear("dl");
    [["Cuándo", item.fecha], ["Hora", item.hora]].forEach(([k, v]) => {
      const d = h.crear("div");
      d.append(h.crear("dt", "", k), h.crear("dd", "", v));
      datos.append(d);
    });
    const sello = h.crear("div", "invitacion__sello", "¡Cita confirmada!");
    const si = h.boton("¡Sí, quiero ir!", "btn btn--grande btn--invitacion", () => {
      h.memoria.guardar(item.dia, true);
      aceptar();
      h.celebrar(70);
    });
    const aceptar = () => { si.hidden = true; sello.hidden = false; };
    sello.hidden = true;
    sello.setAttribute("role", "status");
    carta.append(datos, sello, si);
    if (h.memoria.dato(item.dia)) aceptar();
    cuerpo.append(carta);
  };

  /* ---------- 14. Vídeo ---------- */
  X.video = (cuerpo, item, h) => {
    const v = medio(h, "video", item.src);
    if (item.poster) v.poster = item.poster;
    const pantalla = h.crear("div", "pantalla");
    pantalla.append(v);
    cuerpo.append(pantalla);
  };

  /* ---------- Visor de imágenes (cómic y fotos del futuro) ---------- */
  function pasaPaginas(h, fotos, nombre, conLupa) {
    let i = 0;
    const caja = h.crear("div", "paginas");
    const hueco = h.crear("div", "paginas__hueco");
    const cuenta = h.crear("span");
    cuenta.setAttribute("aria-live", "polite");
    const ir = (n) => {
      i = Math.max(0, Math.min(fotos.length - 1, n));
      hueco.replaceChildren(medio(h, "img", fotos[i], `${nombre} ${i + 1}`));
      cuenta.textContent = `${i + 1} / ${fotos.length}`;
      atras.disabled = i === 0;
      sigue.disabled = i === fotos.length - 1;
    };
    const atras = h.boton("‹ Anterior", "btn btn--suave", () => ir(i - 1));
    const sigue = h.boton("Siguiente ›", "btn btn--suave", () => ir(i + 1));
    let inicio = null, deslizado = false;
    const abrirLupa = () => window.ampliar(fotos, i, nombre, ir);
    if (conLupa) {
      hueco.classList.add("paginas__hueco--lupa");
      // un toque en la página la abre a pantalla completa (un deslizamiento no)
      hueco.addEventListener("click", (e) => { if (!deslizado && e.target.tagName === "IMG") abrirLupa(); });
    }
    hueco.addEventListener("pointerdown", (e) => { inicio = e.clientX; deslizado = false; });
    hueco.addEventListener("pointerup", (e) => {
      deslizado = inicio !== null && Math.abs(e.clientX - inicio) > 10;
      if (inicio !== null && Math.abs(e.clientX - inicio) > 50) ir(i + (e.clientX < inicio ? 1 : -1));
      inicio = null;
    });
    caja.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") ir(i + 1);
      if (e.key === "ArrowLeft") ir(i - 1);
    });
    const mandos = centrado(h, atras, cuenta, sigue);
    caja.append(hueco, mandos);
    if (conLupa) {
      const lupa = h.boton("🔍 Ampliar página", "btn btn--grande", abrirLupa);
      caja.append(centrado(h, lupa));
    }
    ir(0);
    return caja;
  }

  /* ---------- 17. Cómic ---------- */
  X.comic = (cuerpo, item, h) => {
    if (!item.paginas || !item.paginas.length) throw new Error("no hay páginas");
    cuerpo.append(pasaPaginas(h, item.paginas, "Página", true));
  };

  /* ---------- 21. Máquina del tiempo ---------- */
  // Entrega cada foto en cuanto carga, sin esperar al resto del álbum.
  async function* fotosDelFuturo(ruta, activo) {
    for (let n = 1; n <= 80; n++) {
      let foto;
      for (const ext of ["jpg", "jpeg", "png", "webp"]) {
        if (!activo()) return;
        foto = await new Promise(resolve => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = ruta + "/" + String(n).padStart(2, "0") + "." + ext;
        });
        if (foto) break;
      }
      if (!foto || !activo()) return;
      yield foto;
    }
  }

  X.maquina = (cuerpo, item, h) => {
    const destino = 2000 + Number(item.codigo.anio);
    const zona = h.crear("div", "maquina");
    cuerpo.append(zona);

    function archivos() {
      const titulo = h.crear("h3", "maquina__llegada", "✦ Bienvenidos a " + destino + " ✦");
      titulo.tabIndex = -1;
      const carpetas = h.crear("div", "carpetas");
      const interior = h.crear("div", "carpeta-abierta");
      for (const c of item.carpetas) {
        const b = h.boton("", "carpeta", async () => {
          for (const otro of carpetas.children) otro.setAttribute("aria-pressed", String(otro === b));
          const album = h.crear("div", "album");
          const ayuda = h.crear("p", "ayuda", "Abriendo el álbum…");
          ayuda.setAttribute("role", "status");
          interior.replaceChildren(ayuda, album);
          const fotos = [];
          let actualizarCuenta;
          for await (const img of fotosDelFuturo(c.ruta, () => album.isConnected)) {
            const i = fotos.push(img.src) - 1;
            actualizarCuenta?.();
            if (!i) ayuda.textContent = "Toca una foto para abrirla. Amplíala con dos dedos o con un doble toque.";
            const foto = h.boton("", "album__foto", () => {
              actualizarCuenta = window.ampliar(fotos, i, c.nombre);
            });
            foto.setAttribute("aria-label", "Ampliar foto " + (i + 1));
            img.alt = "";
            foto.append(img, h.crear("span", "", String(i + 1).padStart(2, "0")));
            album.append(foto);
          }
          if (!fotos.length) ayuda.textContent = "Este álbum todavía está esperando sus primeras fotos.";
        });
        b.setAttribute("aria-pressed", "false");
        b.append(h.crear("span", "carpeta__icono"), h.crear("span", "", c.nombre));
        carpetas.append(b);
      }
      const repetir = h.boton("Volver al DeLorean", "btn btn--suave", () => {
        zona.replaceChildren(consola);
        consola.reset();
        consola.classList.remove("error");
        estado.textContent = pista;
        viajar.disabled = false;
        campos[0].input.focus();
      });
      zona.replaceChildren(titulo, carpetas, interior, repetir);
      return titulo;
    }

    const consola = h.crear("form", "consola");
    const panel = h.crear("div", "circuitos");
    const campos = [];
    function fila(nombre, clase, valores) {
      const linea = h.crear("div", "circuito " + clase);
      linea.append(h.crear("strong", "", nombre));
      ["Día", "Mes", "Año", "Hora", "Min"].forEach((texto, i) => {
        const celda = h.crear("div");
        celda.append(h.crear("span", "", texto));
        const digitos = h.crear("div", "circuito__led", valores[i]);
        if (!valores[i]) {
          const clave = ["dia", "mes", "anio"][i];
          const input = h.crear("input");
          Object.assign(input, { inputMode: "numeric", maxLength: 2, placeholder: "--", autocomplete: "off" });
          input.setAttribute("aria-label", texto + " de destino" + (i === 2 ? ", dos últimas cifras" : ""));
          if (i === 2) digitos.append("20");
          digitos.append(input);
          campos.push({ clave, input });
        }
        celda.append(digitos);
        linea.append(celda);
      });
      panel.append(linea);
    }
    const ahora = new Intl.DateTimeFormat("es-ES", {
      timeZone: "Europe/Madrid", day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    });
    function presente() {
      const partes = Object.fromEntries(ahora.formatToParts().map(p => [p.type, p.value]));
      return [partes.day, partes.month, partes.year, partes.hour, partes.minute];
    }
    fila("Destino", "destino", [null, null, null, "00", "00"]);
    fila("Presente", "presente", presente());
    fila("Última salida", "salida", ["01", "12", String(window.CONFIG.anio), "00", "00"]);
    const reloj = panel.querySelectorAll(".presente .circuito__led");
    const actualizar = setInterval(() => {
      if (consola.isConnected) presente().forEach((v, i) => reloj[i].textContent = v);
    }, 1000);
    h.alCerrar(() => clearInterval(actualizar));
    campos.forEach(({ input }, i) => {
      input.addEventListener("focus", () => input.select());
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(0, 2);
        if (input.value.length === 2) campos[i + 1]?.input.focus();
      });
      input.addEventListener("keydown", e => {
        if (e.key === "Backspace" && !input.value && i) {
          e.preventDefault();
          campos[i - 1].input.focus();
        }
      });
    });
    const pista = "Introduce las claves del calendario para completar la fecha de destino.";
    const estado = parrafo(h, pista, "consola__estado");
    estado.setAttribute("role", "status");
    const viajar = h.crear("button", "btn btn--grande", "Viajar al futuro");
    viajar.type = "submit";
    consola.append(panel, estado, viajar);
    consola.addEventListener("submit", async e => {
      e.preventDefault();
      if (viajar.disabled) return;
      const fallo = campos.find(({ clave, input }) => !input.value || input.value.padStart(2, "0") !== String(item.codigo[clave]).padStart(2, "0"));
      if (fallo) {
        estado.textContent = "La máquina no arranca. Revisa la fecha.";
        consola.classList.remove("error");
        void consola.offsetWidth;
        consola.classList.add("error");
        fallo.input.focus();
        return;
      }
      viajar.disabled = true;
      h.memoria.guardar(item.dia, true);
      if (!h.menosMovimiento.matches) {
        const tunel = h.crear("div", "tunel");
        const anio = h.crear("strong");
        const velocidad = h.crear("span");
        for (let i = 0; i < 72; i++) {
          const rayo = h.crear("i");
          rayo.style.setProperty("--angulo", i * 5 + "deg");
          rayo.style.animationDelay = -(i * 13 % 37) / 40 + "s";
          tunel.append(rayo);
        }
        tunel.append(anio, velocidad);
        zona.replaceChildren(tunel);
        tunel.scrollIntoView({block: "nearest"});
        const desde = Number(presente()[2]);
        for (let paso = 0; paso <= 44; paso++) {
          if (!tunel.isConnected) return;
          velocidad.textContent = paso * 2 + " MPH";
          anio.textContent = Math.round(desde + (destino - desde) * (paso / 44) ** 2);
          await new Promise(r => setTimeout(r, 55));
        }
        tunel.classList.add("salto");
        await new Promise(r => setTimeout(r, 550));
        if (!tunel.isConnected) return;
      }
      archivos().focus();
      if (!h.menosMovimiento.matches) h.celebrar(50);
    });
    if (h.memoria.dato(item.dia)) archivos();
    else zona.append(consola);
  };

  /* ---------- 22. Nintendo 2DS ---------- */
  X.juego = (cuerpo, item, h) => {
    const visor = cuerpo.closest("dialog");
    const ds = h.crear("div", "ds");
    const lienzo = (w, alto, clase) => {
      const canvas = h.crear("canvas", clase);
      canvas.width = w;
      canvas.height = alto;
      canvas.setAttribute("aria-hidden", "true");
      return canvas.getContext("2d");
    };
    const base = lienzo(224, 200, "ds__base");
    const lcd = lienzo(240, 144, "ds__lcd");
    const boton = h.crear("button", "ds__jugar");
    boton.type = "button";
    boton.setAttribute("aria-label", "Jugar");
    const tactil = lienzo(96, 72);
    boton.append(tactil.canvas);
    ds.append(base.canvas, lcd.canvas, boton);
    cuerpo.append(ds);
    ds.setAttribute("role", "group");
    ds.setAttribute("aria-label", "Nintendo 2DS rosa · Marta Cruz Adventures");

    // Todas las coordenadas del dibujo son píxeles de la consola.
    function rect(c, x, y, w, alto, color) {
      c.fillStyle = color;
      c.fillRect(x, y, w, alto);
    }
    function caja(c, x, y, w, alto, radio, color) {
      for (let fila = 0; fila < alto; fila++) {
        const d = Math.max(0, radio - Math.min(fila, alto - 1 - fila) - .5);
        const margen = Math.round(radio - Math.sqrt(radio * radio - d * d));
        rect(c, x + margen, y + fila, w - margen * 2, 1, color);
      }
    }
    // Fuente de mapa de bits de 5 × 7.
    const letras = {
      A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30],
      C:[15,16,16,16,16,16,15], D:[30,17,17,17,17,17,30],
      E:[31,16,16,30,16,16,31], G:[15,16,16,23,17,17,15],
      I:[14,4,4,4,4,4,14], J:[31,2,2,2,2,18,12],
      L:[16,16,16,16,16,16,31], M:[17,27,21,21,17,17,17],
      N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
      R:[30,17,17,30,20,18,17], S:[15,16,16,14,1,1,30],
      T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
      V:[17,17,17,17,17,10,4], X:[17,17,10,4,10,17,17],
      Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
      u:[0,0,17,17,17,19,13], g:[0,0,15,17,17,15,1,14],
      a:[0,0,14,1,15,17,15], r:[0,0,22,25,16,16,16],
      0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14],
      2:[14,17,1,2,4,8,31], 3:[30,1,1,14,1,1,30],
      4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30],
      6:[14,16,16,30,17,17,14], 7:[31,1,2,4,8,8,8],
      8:[14,17,17,14,17,17,14], 9:[14,17,17,15,1,1,14],
      "/":[1,1,2,4,8,16,16], ":":[0,4,4,0,4,4,0]
    };
    function texto(c, s, x, y, color, k = 1) {
      x -= Math.floor((s.length * 6 - 1) * k / 2);
      for (const letra of s) {
        letras[letra]?.forEach((bits, j) => {
          for (let i = 0; i < 5; i++) {
            if (bits & (16 >> i)) rect(c, x + i * k, y + j * k, k, k, color);
          }
        });
        x += 6 * k;
      }
    }

    const rosa = "#ffadc2", borde = "#bd526f", tinta = "#392a48";
    const pieza = (...args) => caja(base, ...args);
    const pixel = (...args) => rect(base, ...args);
    function circulo(x, y, r, color) {
      pieza(x - r, y - r, r * 2, r * 2, r, color);
    }
    // Carcasa, hombros y biseles.
    pieza(0,0,224,200,40,tinta);
    pieza(0,113,224,87,16,tinta);
    pieza(2,2,220,196,38,borde);
    pieza(2,112,220,86,14,borde);
    pieza(3,2,218,191,37,"#ffe7e6");
    pieza(3,110,218,85,12,"#f3819e");
    pieza(5,5,214,186,35,rosa);
    pieza(5,112,214,79,10,rosa);
    pixel(40,4,144,2,"#ffced5");
    pixel(4,40,2,133,"#ffcfda");
    pixel(217,40,2,135,"#ff93b0");
    pixel(15,191,194,2,"#ff9bb4");
    for (const [x,y,w] of [[52,24,120],[64,108,96]]) {
      pieza(x-5,y-4,w+10,82,3,"#ffcfda");
      pieza(x-5,y-5,w+10,81,3,"#e87c97");
      pieza(x-4,y-4,w+8,80,2,"#fd99af");
      pieza(x-2,y-2,w+4,76,1,tinta);
    }
    circulo(112,12,5,"#ffd6df");
    circulo(112,11,4,tinta);
    circulo(112,11,2,"#76677a");
    pixel(111,10,1,1,"white");
    for (let i=0; i<9; i++) pixel(20+i%3*4,25+Math.floor(i/3)*4,2,2,tinta);
    pieza(196,27,6,4,2,"#966377");
    pixel(197,27,4,1,"#e0c3be");
    pixel(218,53,2,4,"#fff492");
    // Palanca, cruceta y botones blancos.
    circulo(26,73,18,"#ffcbd5");
    circulo(26,72,18,"#ee849f");
    circulo(26,73,16,"#ff9cb5");
    circulo(26,75,12,borde);
    circulo(26,73,12,"#8b7b90");
    circulo(26,72,11,"#f7f3f5");
    circulo(26,73,10,"#c0bdc9");
    circulo(26,72,9,"#d4d2da");
    for (const [m,dy,color] of [[1,2,borde],[1,0,tinta],[0,0,"#ccc3cd"],[0,-1,"#fffaf5"]]) {
      pixel(22-m,99+dy-m,8+2*m,26+2*m,color);
      pixel(13-m,108+dy-m,26+2*m,8+2*m,color);
    }
    for (const n of [-10,6]) {
      pixel(25,111+n,2,5,"#c9b9c3");
      pixel(26+n,110,5,2,"#c9b9c3");
    }
    for (const [x,y,l] of [[198,60,"X"],[210,72,"A"],[186,72,"Y"],[198,84,"B"]]) {
      circulo(x,y+2,7,borde);
      circulo(x,y,7,"#984f66");
      circulo(x,y,6,"#d5c8cb");
      circulo(x,y-1,6,"#fffaf4");
      texto(base,l,x,y-4,"#ae919e");
    }
    for (const [y,l] of [[119,"START"],[135,"SELECT"]]) {
      circulo(175,y+1,5,borde);
      circulo(175,y,4,"#fff9ef");
      texto(base,l,199,y-3,"#c3607e");
    }
    pixel(32,171,2,2,tinta);
    texto(base,"MIC",33,176,"#d6758a");
    pieza(102,184,20,12,6,borde);
    pieza(102,184,20,10,5,"#ffcedb");
    for (let j=0;j<4;j++) pixel(112-j,185+j,1+2*j,1,"#a47789");
    pixel(109,189,7,3,"#a47789");
    pixel(112,190,2,2,"#ffcedb");
    circulo(188,175,6,borde);
    circulo(188,175,5,rosa);
    circulo(188,175,3,borde);
    circulo(188,175,2,rosa);
    pixel(186,171,4,3,rosa);
    pixel(187,170,2,5,borde);
    circulo(200,175,2,"#059acf");
    pixel(199,174,2,2,"#8effff");
    pieza(181,193,23,4,1,borde);
    for(let i=0;i<5;i++) pixel(183+2*i,193,1,4,rosa);

    // Pantalla táctil: toda la superficie es un único botón.
    rect(tactil,0,0,96,72,"#c0d0d5");
    caja(tactil,1,1,94,70,6,"#248e95");
    caja(tactil,1,1,94,67,6,"#53e1ca");
    caja(tactil,3,3,90,63,5,"#fff");
    caja(tactil,5,6,86,59,4,"#e2f5f6");
    rect(tactil,5,34,86,23,"#d2ecef");
    rect(tactil,6,57,84,5,"#c2e0e5");
    for (let i=0;i<8;i++) {
      rect(tactil,43+i,12+i,1,15-2*i,"#178b8e");
      rect(tactil,43+i,11+i,1,15-2*i,"#33c7a6");
    }
    texto(tactil,"Jugar",48,35,"#fff",2);
    texto(tactil,"Jugar",48,33,"#245368",2);

    const frontal = lienzo(64,68), reverso = lienzo(64,68);
    for (const cara of [frontal,reverso]) {
      caja(cara,0,0,64,68,5,"#465363");
      caja(cara,1,1,62,65,4,"#bbc5d0");
      caja(cara,2,3,60,62,3,"#919eaf");
      rect(cara,3,2,57,1,"#d8e3ea");
    }
    caja(frontal,7,7,50,51,3,"#536777");
    caja(frontal,9,9,46,47,2,"#fff297");
    rect(frontal,9,40,46,15,"#ffce5c");
    for (let i=0;i<4;i++) rect(frontal,28+i,60+i,8-2*i,1,"#647284");
    for (const x of [13,49]) for (const y of [13,50]) {
      rect(frontal,x-2,y,5,1,"#fff");
      rect(frontal,x,y-2,1,5,"#fff");
    }
    caja(reverso,6,7,52,24,3,"#768495");
    texto(reverso,"MC 22",32,16,"#54667a");
    rect(reverso,5,39,54,27,"#354152");
    for (let i=0;i<9;i++) {
      rect(reverso,7+6*i,41,4,21,"#d19e50");
      rect(reverso,7+6*i,41,3,18,"#ffdc87");
    }
    const logo = new Image();
    logo.onload = () => {
      frontal.drawImage(logo,10,23,44,18);
      pintar(0);
    };
    logo.src = "assets/juego/marta-cruz.webp";

    const hora = new Intl.DateTimeFormat("es-ES", {timeZone:"Europe/Madrid",hour:"2-digit",minute:"2-digit"});
    const fondo = lienzo(240,144);
    for (let j=0;j<144;j++) {
      const v = Math.floor(j/12);
      rect(fondo,0,j,240,1,"rgb("+(246-v*2)+","+(252-v)+",255)");
    }
    for (let i=0;i<4;i++) rect(fondo,6+i*3,11-i*2,2,2+i*2,"#6195a6");
    texto(fondo,"ON",29,6,"#7093a0");
    texto(fondo,"22/12",147,6,"#6a8592");
    rect(fondo,215,5,20,9,"#65899b");
    rect(fondo,213,8,2,3,"#65899b");
    rect(fondo,216,6,18,7,"white");
    rect(fondo,218,7,15,5,"#56cbe7");
    caja(fondo,69,92,102,5,3,"#c3d9e8");
    caja(fondo,53,102,134,25,7,"#f8fdff");
    texto(fondo,"MARTA CRUZ",120,106,"#638193");
    texto(fondo,"ADVENTURES",120,116,"#638193");
    for (const x of [9,199]) {
      rect(fondo,x,134,12,8,"#7793a9");
      rect(fondo,x+3,132,5,2,"#7793a9");
      caja(fondo,x+3,135,6,6,3,"#e5f4ff");
      rect(fondo,x+5,137,2,2,"#7793a9");
    }
    texto(fondo,"Y",30,134,"#7793a9");
    texto(fondo,"L R",225,134,"#7793a9");

    // Proyección de un cartucho de 64 × 68 × 8. Dibuja columnas enteras
    // según su profundidad para conservar bordes de píxel al girar.
    lcd.imageSmoothingEnabled = false;
    function pintar(angulo) {
      lcd.drawImage(fondo.canvas,0,0);
      texto(lcd,hora.format(new Date()),190,6,"#6a8592");
      const cos = Math.cos(angulo), sin = Math.sin(angulo);
      const cara = cos >= 0 ? frontal : reverso;
      const giro = cos >= 0 ? 1 : -1;
      function proyectar(x,z) {
        const escala = 280/(280+x*sin-z*cos);
        return [Math.round(120+(x*cos+z*sin)*escala),Math.round(34*escala)];
      }
      function superficie(inicio, fin, textura) {
        const [x0,h0] = inicio, [x1,h1] = fin;
        for (let x=x0;x<x1;x++) {
          const t = (x-x0)/(x1-x0);
          const alto = Math.round(h0+(h1-h0)*t);
          if (textura) {
            lcd.drawImage(textura.canvas,Math.floor(t*64),0,1,68,x,55-alto,1,2*alto);
          } else {
            rect(lcd,x,56-alto,1,2*alto-2,t<.25?"#96a6b8":"#617082");
          }
        }
      }
      const lado = sin>0 ? -32 : 32;
      const z = sin>0 ? -4 : 4;
      superficie(proyectar(lado,z),proyectar(lado,-z));
      superficie(proyectar(-32*giro,4*giro),proyectar(32*giro,4*giro),cara);
    }
    let frame, ultimo = 0;
    const inicio = performance.now();
    function girar(t) {
      if (t-ultimo >= 32) {
        const fase = (t-inicio)/4400 * 2 * Math.PI;
        pintar(fase - .68 * Math.sin(fase));
        ultimo = t;
      }
      frame = requestAnimationFrame(girar);
    }
    function movimiento() {
      cancelAnimationFrame(frame);
      pintar(0);
      if (!h.menosMovimiento.matches) frame = requestAnimationFrame(girar);
    }
    movimiento();
    h.menosMovimiento.addEventListener("change", movimiento);

    let salida;
    function restaurar() {
      clearTimeout(salida);
      visor.classList.remove("ds-saliendo");
      boton.disabled = false;
    }
    boton.addEventListener("click", () => {
      if (boton.disabled) return;
      boton.disabled = true;
      const ancho = lcd.canvas.getBoundingClientRect().width;
      const zoom = Math.max(innerWidth/ancho, innerHeight/(ancho*.6))*1.15;
      ds.style.setProperty("--zoom",zoom);
      visor.classList.add("ds-saliendo");
      salida = setTimeout(() => {
        if (h.sigueAbierto() && ds.isConnected) location.assign(item.url);
      }, h.menosMovimiento.matches ? 150 : 970);
    });
    window.addEventListener("pageshow", restaurar);
    h.alCerrar(() => {
      restaurar();
      cancelAnimationFrame(frame);
      h.menosMovimiento.removeEventListener("change", movimiento);
      window.removeEventListener("pageshow", restaurar);
    });
  };


  /* ---------- 23. Pista ---------- */
  X.mensaje = (cuerpo, item, h) => {
    cuerpo.append(parrafo(h, item.texto, "pista-final"));
  };

  /* ---------- 24. La gran sorpresa ---------- */
  X.final = (cuerpo, item, h) => {
    (item.bloques || []).forEach((b) => {
      if (b.tipo === "texto") cuerpo.append(parrafo(h, b.texto, "pista-final"));
      else if (b.tipo === "foto") X.foto(cuerpo, b, h);
      else if (b.tipo === "video") X.video(cuerpo, b, h);
      else if (b.tipo === "enlace") cuerpo.append(centrado(h, enlace(h, b.url, b.textoBoton)));
      else cuerpo.append(parrafo(h, `Tipo de bloque desconocido: ${b.tipo}`, "falta"));
    });
    cuerpo.append(parrafo(h, "Feliz Nochebuena ♥", "feliz"));
    if (!h.menosMovimiento.matches) setTimeout(() => { if (h.sigueAbierto()) h.celebrar(90); }, 500);
  };

  /* ---------- 20. Wrapped del año (tipo "wrapped") ----------
     Todo se lee de contenidos.js (ver GUIA). Cada bloque es opcional: si falta, esa pantalla no sale.
     nombres: ["A","B"] · teQuiero: 0 · diasJuntos: 0 · ciudades: ["A","B"] (o un número) · cafeterias / restaurantes: { visitas, top: [{ nombre, veces }] }
     contadores: [{ emoji, antes, valor, despues, extra }]
     alsa: { trayectos: [{ origen, destino, km, veces }], nota: "..." } (veces = billetes entre los dos; km = por trayecto) · final: "texto" */
  X.wrapped = (cuerpo, item, h) => {
    const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const fmt = (n) => Math.round(n).toLocaleString("es-ES");
    const menos = h.menosMovimiento.matches;
    const st = (i) => `style="--i:${i}"`;
    const anio = (window.CONFIG && window.CONFIG.anio) || new Date().getFullYear();
    const nombres = (item.nombres || []).filter(Boolean);
    const S = []; // { html, enter(el), leave(el) }

    const contador = (emoji, antes, valor, despues, extra) =>
      `<span class="wr__ico in" ${st(0)}>${emoji}</span><p class="wr__antes in" ${st(1)}>${antes}</p>` +
      `<div class="wr__num in" ${st(2)} data-n="${Number(valor) || 0}">0</div><h3 class="in" ${st(3)}>${despues}</h3>` +
      (extra ? `<p class="wr__extra in" ${st(4)}>${extra}</p>` : "");
    const top5 = (lista) => [...(lista || [])].sort((p, q) => (Number(q.veces) || 0) - (Number(p.veces) || 0)).slice(0, 5);
    const ranking = (titulo, sub, lista, unidad) => {
      const top = top5(lista), max = Math.max(1, ...top.map((x) => Number(x.veces) || 0));
      return `<h3 class="in" ${st(0)}>${titulo}</h3><p class="wr__sub in" ${st(1)}>${sub}</p><ol class="wr__rank">` +
        top.map((x, i) => `<li class="in" style="--i:${i + 2};--w:${(Number(x.veces) || 0) / max}"><span class="wr__n">${i + 1}</span><b>${esc(x.nombre)}</b><em>${esc(x.veces)} ${unidad}</em></li>`).join("") + `</ol>`;
    };

    /* Portada */
    S.push({ html: `<span class="wr__ico in" ${st(0)}>✨</span><h3 class="wr__gran in" ${st(1)}>Wrapped<br>${anio}</h3>` +
      `<p class="wr__extra in" ${st(2)}>${nombres.length ? esc(nombres.join(" y ")) + " resumen" : "Nuestro resumen"} del año con datos reales</p><p class="wr__pista in" ${st(3)}>` });

    if (item.diasJuntos != null) {
      const bisiesto = anio % 4 === 0 && (anio % 100 !== 0 || anio % 400 === 0), diasAnio = bisiesto ? 366 : 365;
      const v = Math.max(0, Number(item.diasJuntos) || 0), pct = Math.min(100, (v / diasAnio) * 100);
      S.push({ html: `<p class="wr__antes in" ${st(0)}>Este año nos hemos visto</p>` +
        `<div class="wr__aro in" ${st(1)}><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="wr__pista" cx="50" cy="50" r="44" pathLength="100"/><circle class="wr__val" cx="50" cy="50" r="44" pathLength="100" style="--v:${pct.toFixed(2)}"/></svg>` +
        `<div class="wr__aro-c"><div class="wr__num wr__num--aro" data-n="${v}">0</div><span>de ${diasAnio}</span></div></div>` +
        `<h3 class="in" ${st(2)}>días juntos</h3><p class="wr__extra in" ${st(3)}>El ${pct.toLocaleString("es-ES", { maximumFractionDigits: 1 })} % del año</p>` });
    }

    const c = item.cafeterias, r = item.restaurantes;
    if (c) {
      const v = Number(c.visitas) || 0;
      S.push({ html: contador("☕", "Este año hemos ido a una cafetería", v, "veces") });
      if (c.top?.length) S.push({ html: ranking("Nuestro top 5 de cafeterías", `La ganadora: ${esc(top5(c.top)[0].nombre)}`, c.top, "veces") });
    }
    if (r) {
      const v = Number(r.visitas) || 0;
      S.push({ html: contador("🍽️", "Nos hemos sentado a la mesa de un restaurante", v, "veces", "") });
      if (r.top?.length) S.push({ html: ranking("Nuestro top 5 de restaurantes", `Wrapped patrocinado por: ${esc(top5(r.top)[0].nombre)}`, r.top, "veces") });
    }
    (item.contadores || []).forEach((k) => S.push({ tema: "vino", html: contador(esc(k.emoji || "💛"), esc(k.antes), k.valor, esc(k.despues), k.extra ? esc(k.extra) : "") }));

    if (item.ciudades != null) {
      const lista = Array.isArray(item.ciudades) ? item.ciudades.filter(Boolean) : [];
      const n = Array.isArray(item.ciudades) ? lista.length : Number(item.ciudades) || 0;
      S.push({ html: contador("🗺️", "Juntos hemos viajado a", n, n === 1 ? "ciudad" : "ciudades", "") +
        (lista.length ? `<div class="wr__chips">${lista.map((x, i) => `<span class="in" style="--i:${i * 0.4 + 4}">${esc(x)}</span>`).join("")}</div>` : "") });
    }

    const a = item.alsa;
    if (a?.trayectos?.length) {
      const T = a.trayectos;
      const viajes = a.viajes ?? T.reduce((s, t) => s + (Number(t.veces) || 0), 0);
      const km = a.km ?? T.reduce((s, t) => s + (Number(t.km) || 0) * (Number(t.veces) || 0), 0);
      const horas = km / 90;
      const nota = a.nota ?? "Sin contar los que ella ha hecho de Baeza a Granada";
      const notaHtml = (i) => (nota ? `<p class="wr__nota in" ${st(i)}>${esc(nota)}</p>` : "");
      let raf = 0;
      S.push({
        html: `<span class="wr__ico in" ${st(0)}>🚌</span><p class="wr__antes in" ${st(1)}>Entre los dos hemos cogido el Alsa</p><div class="wr__num in" ${st(2)} data-n="${viajes}">0</div><h3 class="in" ${st(3)}>veces</h3>` +
          `<div class="wr__ruta in" ${st(4)}><svg viewBox="0 0 300 80" aria-hidden="true"><path d="M20 55 C 80 5, 140 85, 200 35 S 270 20, 280 40"/><circle cx="20" cy="55" r="6"/><circle cx="280" cy="40" r="6"/></svg>` +
          `<span class="wr__eti wr__eti--a">${esc(T[0].origen)}</span><span class="wr__eti wr__eti--b">${esc(T[0].destino)}</span><span class="wr__bus">🚌</span></div>` +
          `<ul class="wr__trays">${T.map((t, i) => `<li class="in" ${st(i + 5)}><b>${esc(t.origen)} → ${esc(t.destino)}</b><em>${esc(t.veces)} ${Number(t.veces) === 1 ? "vez" : "veces"}</em></li>`).join("")}</ul>` + notaHtml(T.length + 5),
        enter(el) {
          const p = el.querySelector("path"), bus = el.querySelector(".wr__bus"), svg = el.querySelector("svg"), L = p.getTotalLength();
          const poner = (k) => { const pt = p.getPointAtLength(L * k), w = svg.getBoundingClientRect(); bus.style.left = (pt.x / 300) * w.width + "px"; bus.style.top = (pt.y / 80) * w.height + "px"; };
          cancelAnimationFrame(raf);
          if (menos) return poner(1);
          // ida y vuelta, como los trayectos
          let t0; const vuelta = (ts) => { t0 ??= ts; const f = ((ts - t0) % 6000) / 6000, x = f < 0.5 ? f * 2 : (1 - f) * 2; poner(1 - (1 - x) ** 2); raf = requestAnimationFrame(vuelta); };
          setTimeout(() => { raf = requestAnimationFrame(vuelta); }, 500);
        },
        leave() { cancelAnimationFrame(raf); }
      });
      S.push({ html: `<p class="wr__antes in" ${st(0)}>Eso significa que hemos recorrido unos</p><div class="wr__num wr__num--km in" ${st(1)} data-n="${km}">0</div><h3 class="in" ${st(2)}>kilómetros juntos</h3>` +
        `<p class="wr__extra in" ${st(3)}>Eso es como de aquí a Milán (Italia)</p>` + notaHtml(4) });
    }

    if (item.teQuiero != null) {
      const n = Number(item.teQuiero) || 0, dA = anio % 4 === 0 && (anio % 100 !== 0 || anio % 400 === 0) ? 366 : 365;
      S.push({ tema: "vino", html: contador("💌", "Nos hemos dicho “te quiero”", n, "veces", n > 0 ? `${(n / dA).toLocaleString("es-ES", { maximumFractionDigits: 1 })} al día de media (solo mensajes)` : "") });
    }

    S.push({
      html: `<span class="wr__ico in" ${st(0)}>💛</span><h3 class="wr__gran in" ${st(1)}>${anio}<br>Wrapped</h3>${item.final ? `<p class="wr__extra in" ${st(2)}>${esc(item.final)}</p>` : ""}` +
        `<div class="centrado in" ${st(3)}><button type="button" class="btn" data-acc="confeti">🎉 Más confeti</button><button type="button" class="btn btn--suave" data-acc="otra">Volver a verlo</button></div>`,
      enter() { if (!menos) setTimeout(() => { if (h.sigueAbierto() && cur === S.length - 1) h.celebrar(110); }, 450); }
    });

    /* ---------- Montaje ---------- */
    const raiz = h.crear("div", "wr");
    const barras = h.crear("div", "wr__barras");
    const diapos = S.map((s, i) => {
      const e = h.crear("section", "wr__s");
      e.dataset.t = s.tema || i % 5;
      e.innerHTML = s.html;
      raiz.append(e); barras.append(h.crear("i"));
      return e;
    });
    raiz.append(barras);
    cuerpo.append(raiz);

    let cur = -1; const relojes = new Set();
    h.alCerrar(() => { relojes.forEach(cancelAnimationFrame); relojes.clear(); S.forEach((s, i) => s.leave?.(diapos[i])); dialogo.removeEventListener("keydown", teclas); });
    const contar = (el) => {
      const hasta = Number(el.dataset.n) || 0;
      if (menos) { el.textContent = fmt(hasta); return; }
      const t0 = performance.now() + 450, dur = 1500;
      const paso = (n) => { const k = Math.min(1, Math.max(0, (n - t0) / dur)); el.textContent = fmt(hasta * (k === 1 ? 1 : 1 - 2 ** (-10 * k)));
        if (k < 1) relojes.add(requestAnimationFrame(paso)); };
      relojes.add(requestAnimationFrame(paso));
    };
    function ir(n) {
      if (n < 0 || n >= S.length || n === cur) return;
      if (cur >= 0) { diapos[cur].classList.remove("on"); S[cur].leave?.(diapos[cur]); }
      cur = n;
      const el = diapos[n];
      el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
      el.querySelectorAll("[data-n]").forEach((x) => { x.textContent = "0"; contar(x); });
      S[n].enter?.(el);
      [...barras.children].forEach((b, j) => b.classList.toggle("hecho", j <= n));
      h.anunciar(`Pantalla ${n + 1} de ${S.length}`);
    }
    const sigue = () => ir(cur + 1), antes = () => ir(cur - 1);
    const dialogo = cuerpo.closest("dialog");
    const teclas = (e) => { if (e.key === "ArrowRight") sigue(); else if (e.key === "ArrowLeft") antes(); };
    dialogo.addEventListener("keydown", teclas);

    let sx = 0, sy = 0, deslizo = false;
    raiz.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; deslizo = false; }, { passive: true });
    raiz.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { deslizo = true; dx < 0 ? sigue() : antes(); }
    });
    raiz.addEventListener("click", (e) => {
      if (deslizo) { deslizo = false; return; }
      const acc = e.target.closest("[data-acc]");
      if (acc) { acc.dataset.acc === "otra" ? ir(0) : h.celebrar(110); return; }
      if (e.target.closest("button, a")) return;
      const r = raiz.getBoundingClientRect();
      (e.clientX - r.left < r.width * 0.3) ? antes() : sigue();
    });
    ir(0);
  };

  window.montarCrucigrama = montarCrucigrama;
})();