/* Lupa a pantalla completa para el cómic: pellizcar, doble toque, arrastrar y pasar página.
   Uso: window.ampliar(fotos, indiceInicial, nombre, alCambiarDePagina) */
(() => {
  "use strict";
  const MAXIMO = 5;       // zoom máximo
  const DOBLE_TOQUE = 2.5; // zoom al tocar dos veces

  window.ampliar = (fotos, inicio, nombre, alCambiar) => {
    const crear = (etiqueta, clase, texto) => {
      const el = document.createElement(etiqueta);
      if (clase) el.className = clase;
      if (texto) el.textContent = texto;
      return el;
    };
    const boton = (texto, etiqueta, accion) => {
      const b = crear("button", "btn btn--suave", texto);
      b.type = "button";
      b.setAttribute("aria-label", etiqueta);
      b.addEventListener("click", accion);
      return b;
    };

    const lupa = crear("dialog", "lupa");
    lupa.setAttribute("aria-label", `${nombre} ampliada`);
    const lienzo = crear("div", "lupa__lienzo");
    const img = crear("img");
    img.draggable = false;
    lienzo.append(img);
    const cuenta = crear("span", "lupa__cuenta");
    const atras = boton("‹", "Página anterior", () => ir(i - 1));
    const sigue = boton("›", "Página siguiente", () => ir(i + 1));
    const barra = crear("div", "lupa__barra");
    barra.append(atras, cuenta, sigue,
      boton("−", "Alejar", () => zoom(escala / 1.5)),
      boton("+", "Acercar", () => zoom(escala * 1.5)),
      boton("Cerrar", "Cerrar", () => lupa.close()));
    lupa.append(lienzo, barra);

    let i = 0, escala = 1, x = 0, y = 0;

    // Mantiene la página dentro de la pantalla
    function pintar() {
      const W = lienzo.clientWidth, H = lienzo.clientHeight;
      const ajuste = Math.min(W / (img.naturalWidth || W), H / (img.naturalHeight || H));
      const mx = Math.max(0, ((img.naturalWidth || W) * ajuste * escala - W) / 2);
      const my = Math.max(0, ((img.naturalHeight || H) * ajuste * escala - H) / 2);
      x = Math.max(-mx, Math.min(mx, x));
      y = Math.max(-my, Math.min(my, y));
      img.style.transform = `translate(${x}px, ${y}px) scale(${escala})`;
    }
    // Acerca o aleja sin mover el punto (px, py), medido desde el centro
    function zoom(nueva, px = 0, py = 0) {
      nueva = Math.max(1, Math.min(MAXIMO, nueva));
      x = px - (px - x) * (nueva / escala);
      y = py - (py - y) * (nueva / escala);
      escala = nueva;
      pintar();
    }
    function ir(n) {
      i = Math.max(0, Math.min(fotos.length - 1, n));
      escala = 1; x = 0; y = 0;
      img.src = fotos[i];
      img.alt = `${nombre} ${i + 1}`;
      cuenta.textContent = `${i + 1} / ${fotos.length}`;
      atras.disabled = i === 0;
      sigue.disabled = i === fotos.length - 1;
      pintar();
      if (alCambiar) alCambiar(i);
    }
    img.addEventListener("load", pintar);

    const desdeCentro = (cx, cy) => {
      const r = lienzo.getBoundingClientRect();
      return [cx - r.left - r.width / 2, cy - r.top - r.height / 2];
    };
    const dedos = new Map();
    let gesto = null;        // recorrido del gesto, para distinguir toque, deslizamiento y pellizco
    let ultimoToque = null;
    const medidas = () => {
      const [a, b] = [...dedos.values()];
      return { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
    };

    lienzo.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      lienzo.setPointerCapture(e.pointerId);
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (dedos.size === 1) gesto = { x: e.clientX, y: e.clientY, movido: false, pellizco: false };
      else gesto.pellizco = true;
    });
    lienzo.addEventListener("pointermove", (e) => {
      const d = dedos.get(e.pointerId);
      if (!d) return;
      const antes = dedos.size === 2 ? medidas() : null;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      d.x = e.clientX; d.y = e.clientY;
      if (Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) > 10) gesto.movido = true;
      if (antes) {
        const ahora = medidas();
        x += ahora.cx - antes.cx;
        y += ahora.cy - antes.cy;
        if (antes.d) zoom(escala * (ahora.d / antes.d), ...desdeCentro(ahora.cx, ahora.cy));
      } else if (dedos.size === 1 && escala > 1) {
        x += dx; y += dy;
        pintar();
      }
    });
    const soltar = (e) => {
      if (!dedos.delete(e.pointerId) || dedos.size) return;
      if (e.type !== "pointerup" || gesto.pellizco) return;
      const dx = e.clientX - gesto.x, dy = e.clientY - gesto.y;
      if (gesto.movido) {
        // sin zoom, deslizar de lado pasa de página
        if (escala === 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) ir(i + (dx < 0 ? 1 : -1));
        return;
      }
      const t = { t: e.timeStamp, x: e.clientX, y: e.clientY };
      if (ultimoToque && t.t - ultimoToque.t < 320 && Math.hypot(t.x - ultimoToque.x, t.y - ultimoToque.y) < 30) {
        zoom(escala > 1 ? 1 : DOBLE_TOQUE, ...desdeCentro(t.x, t.y));
        ultimoToque = null;
      } else ultimoToque = t;
    };
    lienzo.addEventListener("pointerup", soltar);
    lienzo.addEventListener("pointercancel", soltar);
    lienzo.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoom(escala * (e.deltaY < 0 ? 1.2 : 1 / 1.2), ...desdeCentro(e.clientX, e.clientY));
    }, { passive: false });
    lupa.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") ir(i + 1);
      if (e.key === "ArrowLeft") ir(i - 1);
      if (e.key === "+") zoom(escala * 1.5);
      if (e.key === "-") zoom(escala / 1.5);
    });
    addEventListener("resize", pintar);
    lupa.addEventListener("close", () => { removeEventListener("resize", pintar); lupa.remove(); });

    document.body.append(lupa);
    lupa.showModal();
    ir(inicio);
  };
})();
