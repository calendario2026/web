/* PORTADAS: un dibujo propio para cada día (SVG de 200 x 240).
   Las clases m1, m2... son las piezas que se mueven al abrir (ver css/portadas.css).
   "fx" son efectos que solo se ven durante la apertura. */
(() => {
  "use strict";
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const corazon = (x, y, s, c, cl = "") =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cl}" d="M0 8C-14-2-12-14-5-14Q0-14 0-8Q0-14 5-14C12-14 14-2 0 8Z" fill="${c}"/></g>`;
  const estrella = (x, y, s, c = "#ffe39a", cl = "") =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cl}" d="M0-10L3-3L10 0L3 3L0 10L-3 3L-10 0L-3-3Z" fill="${c}"/></g>`;
  const T = (x, y, t, tam, c, extra = "") =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="700" font-size="${tam}" fill="${c}" ${extra}>${t}</text>`;
  const sombra = (y = 200, rx = 70) => `<ellipse cx="100" cy="${y}" rx="${rx}" ry="8" fill="#000" opacity=".22"/>`;

  window.PORTADAS = {
    /* Sobre lacrado */
    sobre: { fondo: ["#8e2433", "#4a0f1d"], arte: `${sombra(188, 78)}
      <rect x="22" y="82" width="156" height="102" rx="6" fill="#d9c49a"/>
      <path class="tapa-atras" d="M22 87L100 36L178 87Z" fill="#cfb578"/>
      <g class="m2"><rect x="36" y="90" width="128" height="86" rx="3" fill="#fffaf0"/>
        ${rep(4, i => `<path d="M50 ${108 + i * 13}H${i === 3 ? 110 : 150}" stroke="#b9a58a" stroke-width="3" stroke-linecap="round"/>`)}</g>
      <path d="M22 88L100 142L178 88V178Q178 184 172 184H28Q22 184 22 178Z" fill="#f1e2bd"/>
      <path d="M24 182L82 130M176 182L118 130" stroke="#cdb581" stroke-width="2"/>
      <path class="m1" d="M22 86Q22 82 28 82H172Q178 82 178 86L106 138Q100 142 94 138Z" fill="#e6d1a0" stroke="#cdb581" stroke-width="2"/>
      <g class="m3"><circle cx="100" cy="136" r="19" fill="#a51f2d"/><circle cx="100" cy="136" r="13" fill="none" stroke="#d65561" stroke-width="2"/>${corazon(100, 139, .75, "#f4a7ad")}</g>` },

    /* Cámara instantánea */
    camara: { fondo: ["#2f6f73", "#143c46"], arte: `${sombra(192)}
      <g class="m2"><rect x="62" y="132" width="76" height="76" rx="3" fill="#fffaf0"/><rect x="69" y="139" width="62" height="50" fill="#31415f"/>${corazon(100, 168, 1.2, "#ef8d8d")}</g>
      <rect x="64" y="52" width="46" height="20" rx="5" fill="#d9cdb6"/>
      <rect x="28" y="66" width="144" height="100" rx="18" fill="#f3ead8"/>
      <rect x="28" y="140" width="144" height="26" rx="10" fill="#d9cdb6"/><rect x="58" y="149" width="84" height="7" rx="3" fill="#22252f"/>
      ${["#d8504d", "#f09a45", "#f5cf55", "#67a96b"].map((c, i) => `<rect x="${42 + i * 6}" y="66" width="6" height="74" fill="${c}"/>`).join("")}
      <circle cx="112" cy="104" r="34" fill="#252a36"/><circle cx="112" cy="104" r="25" fill="#10131c"/><circle class="m1" cx="112" cy="104" r="15" fill="#3f6f9e"/><circle cx="104" cy="96" r="6" fill="#fff" opacity=".65"/>
      <rect x="146" y="76" width="18" height="14" rx="3" fill="#bfe3ee"/>
      <circle class="fx destello" cx="155" cy="83" r="70" fill="#fff"/>` },

    /* Libreta con corazones */
    libreta: { fondo: ["#c0607a", "#6f2748"], arte: `${sombra(204, 66)}
      <rect x="46" y="38" width="116" height="164" rx="8" fill="#fffaf0"/>
      ${rep(5, i => `<g>${corazon(64, 76 + i * 26, .62, "#d8506a", "latido l" + i)}<path d="M80 ${75 + i * 26}H${[144, 132, 148, 126, 140][i]}" stroke="#b7a6a6" stroke-width="4" stroke-linecap="round"/></g>`)}
      <g class="m1"><rect x="46" y="38" width="116" height="164" rx="8" fill="#e9a3ac"/><rect x="62" y="38" width="8" height="164" fill="#c8707f"/>${corazon(112, 128, 3, "#fff1ee")}</g>
      ${rep(9, i => `<path d="M38 ${50 + i * 18}H56" stroke="#e8d7a4" stroke-width="5" stroke-linecap="round"/>`)}
      <g class="m2"><path d="M164 66L178 74L148 172L137 185L134 168Z" fill="#f2c14e"/><path d="M134 168L137 185L148 172Z" fill="#f6dfba"/></g>` },

    /* Periódico con crucigrama */
    periodico: { fondo: ["#5d6a78", "#29323f"], arte: `${sombra(202, 74)}
      <g transform="rotate(-4 100 120)"><rect x="34" y="42" width="136" height="160" fill="#cfc6b0"/>
      <rect x="28" y="38" width="136" height="160" fill="#f0e9d8"/>
      ${T(96, 59, "El Diario", 19, "#222")}<path d="M38 66H154M38 70H154" stroke="#222" stroke-width="1.5"/>
      ${rep(5, y => rep(5, x => `<rect x="${51 + x * 18}" y="${78 + y * 18}" width="18" height="18" fill="${["10", "30", "11", "02", "42", "33", "14"].includes("" + x + y) ? "#222" : "#fff"}" stroke="#222" stroke-width="1.2"/>`))}
      ${rep(3, i => `<path d="M40 ${176 + i * 7}H90M102 ${176 + i * 7}H152" stroke="#8d877a" stroke-width="2.5"/>`)}
      ${["A", "M", "O", "R", "♥"].map((l, i) => T(96, 92 + i * 18, l, 13, i === 4 ? "#c9364b" : "#1d3a8a", `class="letra n${i}"`)).join("")}</g>
      <g class="m1"><path d="M150 96L166 104L130 188L120 200L118 184Z" fill="#d9534f"/><path d="M118 184L120 200L130 188Z" fill="#f6dfba"/></g>` },

    /* Brújula sobre pergamino */
    brujula: { fondo: ["#7a5a34", "#3d2a17"], arte: `${sombra(200)}
      <path d="M24 52L72 40L128 54L176 42V188L128 200L72 186L24 198Z" fill="#e4c88f"/><path d="M72 40V186M128 54V200" stroke="#c3a266" stroke-width="2"/>
      <path d="M38 176C60 150 40 120 66 94S130 84 152 62" fill="none" stroke="#9a3324" stroke-width="4" stroke-dasharray="7 6"/>
      <circle cx="100" cy="124" r="52" fill="#b98b2e"/><circle cx="100" cy="124" r="44" fill="#fbf3dc"/>
      ${rep(12, i => `<path d="M100 84V91" stroke="#7a5a34" stroke-width="2" transform="rotate(${i * 30} 100 124)"/>`)}
      ${T(100, 101, "N", 13, "#4a2f14")}${T(100, 158, "S", 13, "#4a2f14")}${T(130, 129, "E", 13, "#4a2f14")}${T(70, 129, "O", 13, "#4a2f14")}
      <g class="m1"><path d="M100 90L109 124H91Z" fill="#c23b2e"/><path d="M100 158L109 124H91Z" fill="#34415c"/></g><circle cx="100" cy="124" r="5" fill="#e8c56a"/>
      <circle cx="100" cy="66" r="9" fill="none" stroke="#b98b2e" stroke-width="5"/>` },

    /* Caja fuerte */
    cajafuerte: { fondo: ["#314266", "#111a33"], arte: `${sombra(204, 74)}
      <rect x="30" y="52" width="140" height="148" rx="12" fill="#6f7d91"/><rect x="42" y="64" width="116" height="124" rx="6" fill="#0b0f1c"/>
      ${T(100, 134, "• •", 40, "#ffd77a", 'class="fx brillo"')}
      <g class="m1"><rect x="40" y="62" width="120" height="128" rx="7" fill="#8e9cb0"/><rect x="50" y="72" width="100" height="108" rx="5" fill="none" stroke="#bfcada" stroke-width="3"/>
        <g class="m2"><circle cx="92" cy="122" r="30" fill="#252c3d"/><circle cx="92" cy="122" r="22" fill="#d9dee8"/>${rep(16, i => `<path d="M92 94V99" stroke="#fff" stroke-width="2" transform="rotate(${i * 22.5} 92 122)"/>`)}<path d="M92 122V104" stroke="#a51f2d" stroke-width="5" stroke-linecap="round"/></g>
        <path d="M132 102V142" stroke="#e7ecf4" stroke-width="8" stroke-linecap="round"/></g>
      <path d="M48 200V210M152 200V210" stroke="#4d596b" stroke-width="12"/>` },

    /* Tablilla de examen con corazones */
    cuestionario: { fondo: ["#a85a3c", "#5a2a1c"], arte: `${sombra(204, 66)}
      <rect x="40" y="42" width="120" height="162" rx="10" fill="#c99a61"/><rect x="50" y="56" width="100" height="138" rx="3" fill="#fffaf0"/>
      <rect x="76" y="32" width="48" height="26" rx="7" fill="#c7cfdb"/><circle cx="100" cy="40" r="4" fill="#6b7487"/>
      ${corazon(88, 88, 1.25, "#d8506a")}${corazon(113, 90, 1.05, "#f09aaa")}
      ${rep(3, i => `<rect x="61" y="${111 + i * 25}" width="16" height="16" rx="3" fill="none" stroke="#475170" stroke-width="2.5"/><path d="M86 ${119 + i * 25}H138" stroke="#b5b0bd" stroke-width="4" stroke-linecap="round"/><path class="marca k${i}" d="M64 ${119 + i * 25}L69 ${124 + i * 25}L80 ${108 + i * 25}" fill="none" stroke="#2e8b57" stroke-width="5" stroke-linecap="round"/>`)}` },

    /* Boleto dorado y moneda */
    boleto: { fondo: ["#5b2a78", "#28103d"], arte: `${sombra(192, 78)}
      <g transform="rotate(-8 100 112)"><path d="M22 66H178V96a14 14 0 0 0 0 28V164H22V124a14 14 0 0 0 0-28Z" fill="#f4c95d"/>
      <rect x="40" y="80" width="120" height="68" rx="8" fill="#fff4cf"/>
      ${estrella(70, 114, 1.7, "#d8504d", "gira")}${estrella(100, 114, 2.3, "#e6a52c")}${estrella(130, 114, 1.7, "#2f8f83", "gira")}
      <rect class="m1" x="40" y="80" width="120" height="68" rx="8" fill="#b9bfcc"/><path class="m1" d="M52 140L92 88M80 142L126 86M116 142L150 100" stroke="#e5e8ef" stroke-width="7"/></g>
      <g class="m2"><circle cx="146" cy="172" r="27" fill="#e0a830"/><circle cx="146" cy="172" r="20" fill="#f7d36b"/>${estrella(146, 172, 1.3, "#b9821c")}</g>` },

    /* Tier list: las letras S A B C D desperdigadas, con sus colores */
    tier: { fondo: ["#3a3f52", "#14161f"], arte: `
      ${[["S", 72, 78, -16, 76, "#ff7f7f"], ["A", 144, 66, 14, 62, "#ffbf7f"], ["B", 108, 134, -7, 68, "#ffdf7f"],
         ["C", 48, 178, 18, 60, "#bfff7f"], ["D", 150, 190, -19, 64, "#7fbfff"]].map(([l, x, y, g, t, c], i) =>
        `<g transform="translate(${x} ${y}) rotate(${g})"><g class="suelta s${i}">${T(3, t * .36 + 4, l, t, "#000", 'opacity=".35"')}${T(0, t * .36, l, t, c, 'stroke="#fffaf0" stroke-width="4" stroke-linejoin="round" paint-order="stroke"')}</g></g>`).join("")}
      ${[[30, 108, "#7fbfff"], [172, 122, "#ff7f7f"], [92, 208, "#ffbf7f"], [108, 32, "#bfff7f"], [66, 132, "#ffdf7f"]].map(([x, y, c], i) =>
        `<rect x="${x}" y="${y}" width="10" height="10" rx="2" fill="${c}" transform="rotate(${i * 23} ${x + 5} ${y + 5})"/>`).join("")}` },

    /* Trozo de pizza */
    pizza: { fondo: ["#3f7a52", "#143524"], arte: `
      <circle class="halo" cx="100" cy="124" r="78" fill="#ffd27a" opacity=".13"/>
      ${sombra(206, 48)}
      <g class="m1"><path d="M42 72Q100 48 158 72L106 192Q100 204 94 192Z" fill="#f6c94f" stroke="#e2a33b" stroke-width="4" stroke-linejoin="round"/>
        <path d="M34 74Q30 58 46 52Q100 28 154 52Q170 58 166 74Q162 84 150 78Q100 56 50 78Q38 84 34 74Z" fill="#d8913f"/>
        <path d="M52 60Q100 40 146 59" fill="none" stroke="#f2bd70" stroke-width="5" stroke-linecap="round"/>
        ${[[76, 90, 15], [124, 94, 14], [99, 128, 15], [101, 166, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c43a2b"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 5}" fill="#e8685a"/>`).join("")}
        <g fill="#3f8a45"><ellipse cx="102" cy="86" rx="9" ry="4.5" transform="rotate(-30 102 86)"/><ellipse cx="72" cy="116" rx="8" ry="4" transform="rotate(35 72 116)"/><ellipse cx="122" cy="124" rx="8" ry="4" transform="rotate(15 122 124)"/></g></g>
      ${estrella(34, 150, 1, "#ffe39a", "gira")}${estrella(168, 124, .8, "#ffe39a", "gira")}` },

    /* Gran roseta de premio */
    roseta: { fondo: ["#1f4e8c", "#0d2348"], arte: `
      <g class="m2"><path d="M82 130L58 208L78 198L90 214L106 140Z" fill="#c9364b"/><path d="M118 130L142 208L122 198L110 214L94 140Z" fill="#e0495e"/></g>
      <g class="m1">${rep(18, i => `<ellipse cx="100" cy="55" rx="13" ry="22" fill="${i % 2 ? "#f4c95d" : "#e0a830"}" transform="rotate(${i * 20} 100 102)"/>`)}
      <circle cx="100" cy="102" r="42" fill="#fff4cf"/><circle cx="100" cy="102" r="34" fill="none" stroke="#c99a2e" stroke-width="3"/>${T(100, 116, "1ª", 40, "#9a2436")}</g>
      ${estrella(40, 48, 1.1, "#ffe39a", "gira")}${estrella(166, 60, .8, "#ffe39a", "gira")}${estrella(168, 166, 1, "#ffe39a", "gira")}` },

    /* Candado */
    candado: { fondo: ["#23605a", "#0c2c2a"], arte: `${sombra(204, 58)}
      <path class="m1" d="M66 120V86a34 34 0 0 1 68 0V120" fill="none" stroke="#d6dde8" stroke-width="17" stroke-linecap="round"/>
      <rect x="46" y="108" width="108" height="92" rx="16" fill="#e0a830"/><rect x="56" y="118" width="88" height="72" rx="9" fill="#f4c95d"/>
      <circle cx="100" cy="146" r="13" fill="#3a2a0c"/><path d="M94 152L89 176H111L106 152Z" fill="#3a2a0c"/>
      <circle class="fx brillo" cx="100" cy="152" r="34" fill="#fff6c9" opacity=".7"/>
      ${rep(4, i => `<circle cx="${[66, 134, 66, 134][i]}" cy="${[128, 128, 180, 180][i]}" r="3.5" fill="#9d7318"/>`)}` },

    /* Detective con gabardina, gorra y lupa */
    chincheta: { fondo: ["#6a4b3d", "#1d120e"], arte: `
      <circle class="halo" cx="100" cy="112" r="80" fill="#ffd27a" opacity=".13"/>
      <path d="M26 240Q30 170 72 158H128Q170 170 174 240Z" fill="#b98f58"/>
      <path d="M78 156L100 182L122 156V148H78Z" fill="#fffaf0"/><path d="M96 170H104L108 214L100 224L92 214Z" fill="#8e2433"/>
      <ellipse cx="100" cy="116" rx="36" ry="44" fill="#f0c7a0"/>
      <path d="M64 92H136V112Q100 100 64 112Z" fill="#000" opacity=".18"/>
      <path d="M80 109q7-5 14 0M106 109q7-5 14 0" fill="none" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/>
      <circle cx="87" cy="115" r="3.5" fill="#231c1a"/><circle cx="113" cy="115" r="3.5" fill="#231c1a"/>
      <path d="M100 116L96 132H103" fill="none" stroke="#c9956c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M82 142Q92 134 100 141Q108 134 118 142Q108 148 100 144Q92 148 82 142Z" fill="#4a2c1a"/>
      <path d="M60 93Q60 44 100 44T140 93Z" fill="#8a6a43"/><path d="M62 78H138L140 90H60Z" fill="#4a3320"/>
      <path d="M46 94Q100 74 154 94Q150 104 136 101Q100 90 64 101Q50 104 46 94Z" fill="#6f5232"/>
      <path d="M72 158L100 188L80 202L56 172ZM128 158L100 188L120 202L144 172Z" fill="#d3ab72"/>
      <g class="m1">
        <path d="M156 188L178 220" stroke="#3d2414" stroke-width="14" stroke-linecap="round"/>
        <circle cx="140" cy="165" r="27" fill="#bfe3ee" opacity=".35"/>
        <g class="ojo"><circle cx="140" cy="165" r="24" fill="#f0c7a0"/><ellipse cx="140" cy="165" rx="17" ry="12" fill="#fff"/><circle cx="140" cy="165" r="8" fill="#5a3a24"/><circle cx="140" cy="165" r="4" fill="#111"/><circle cx="137" cy="162" r="2.5" fill="#fff"/></g>
        <circle cx="140" cy="165" r="27" fill="none" stroke="#e0a830" stroke-width="7"/>
        <path d="M123 156q4-11 16-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      </g>
      ${T(164, 74, "?", 44, "#ffe39a", 'class="duda"')}${T(34, 140, "?", 28, "#ffe39a", 'class="duda d2" opacity=".8"')}` },

    /* Hamburguesa */
    cena: { fondo: ["#a8432a", "#3d1209"], arte: `
      <ellipse class="halo" cx="100" cy="124" rx="84" ry="76" fill="#ffd27a" opacity=".16"/>
      <ellipse cx="100" cy="189" rx="74" ry="8" fill="#000" opacity=".28"/>
      <path class="capa c1" d="M38 160H162Q162 186 138 186H62Q38 186 38 160Z" fill="#e2a04c"/>
      <rect class="capa c2" x="34" y="144" width="132" height="20" rx="10" fill="#6b3320"/>
      <path class="capa c3" d="M40 138H160V146H138L124 161L110 146H40Z" fill="#ffc933"/>
      <rect class="capa c4" x="40" y="130" width="120" height="10" rx="5" fill="#d9402f"/>
      <path class="capa c5" d="M34 126Q34 118 44 118H156Q166 118 166 126Q159 138 149 130Q138 140 127 130Q116 140 105 130Q94 140 83 130Q72 140 61 130Q48 140 34 126Z" fill="#6fae45"/>
      <g class="capa c6"><path d="M36 116Q36 66 100 66T164 116Q164 122 156 122H44Q36 122 36 116Z" fill="#eaa950"/>
        <path d="M54 93q14-18 40-19" fill="none" stroke="#ffd08a" stroke-width="6" stroke-linecap="round"/>
        ${[[76, 92], [98, 80], [122, 88], [140, 105], [108, 100], [86, 108], [62, 107], [126, 110]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.4" fill="#fff1cf" transform="rotate(${i * 41} ${x} ${y})"/>`).join("")}</g>
      ${estrella(36, 56, 1.1, "#ffe39a", "gira")}${estrella(168, 70, .9, "#ffe39a", "gira")}` },

    /* Máquina de la suerte */
    ruleta: { fondo: ["#b9402f", "#581810"], arte: `${sombra(206, 72)}
      <rect x="34" y="52" width="122" height="150" rx="16" fill="#f4c95d"/><path d="M44 52Q95 14 146 52Z" fill="#e0a830"/>
      ${rep(7, i => `<circle class="bombilla b${i % 2}" cx="${50 + i * 15}" cy="${62}" r="4.5" fill="#fff6cf"/>`)}
      <rect x="45" y="80" width="100" height="62" rx="8" fill="#4a1710"/>
      ${[0, 1, 2].map(i => `<rect x="${51 + i * 31}" y="86" width="26" height="50" rx="4" fill="#fffaf0"/><svg x="${51 + i * 31}" y="86" width="26" height="50" viewBox="0 0 26 50"><g class="rodillo r${i}">${T(13, 34, "?", 28, "#b9402f")}${estrella(13, 75, 1.1, "#e0a830")}${corazon(13, 128, .8, "#d8506a")}${T(13, 184, "?", 28, "#b9402f")}</g></svg>`).join("")}
      <rect x="62" y="158" width="66" height="12" rx="6" fill="#4a1710"/><rect x="52" y="182" width="86" height="9" rx="4" fill="#c58d1e"/>
      <g class="m1"><path d="M156 130H172V82" fill="none" stroke="#d6dde8" stroke-width="8"/><circle cx="172" cy="76" r="13" fill="#d8303f"/></g>` },

    /* Botón de play */
    claqueta: { fondo: ["#394264", "#12162a"], arte: `
      <circle class="m2" cx="100" cy="120" r="56" fill="none" stroke="#fff" stroke-width="3"/>
      <circle class="m3" cx="100" cy="120" r="56" fill="none" stroke="#ffd27a" stroke-width="3"/>
      <g class="m1"><circle cx="100" cy="120" r="52" fill="#fbf5e8"/><path d="M85 94L130 120L85 146Z" fill="#394264" stroke="#394264" stroke-width="9" stroke-linejoin="round"/></g>` },

    /* Lupa sobre huella */
    lupa: { fondo: ["#42536e", "#18233a"], arte: `
      <rect x="32" y="50" width="136" height="150" rx="6" fill="#e9dfc6" transform="rotate(5 100 125)"/>
      <g fill="none" stroke="#6b5a45" stroke-width="3.5" stroke-linecap="round">${rep(6, i => `<path d="M${88 - i * 8} ${150 + i * 5}V${122}a${12 + i * 8} ${14 + i * 9} 0 0 1 ${24 + i * 16} 0V${140 + (i % 3) * 12}"/>`)}</g>
      <g class="m1"><path d="M126 148L166 192" stroke="#7a4a2a" stroke-width="18" stroke-linecap="round"/><circle cx="96" cy="112" r="48" fill="#bfe3ee" opacity=".28"/><circle cx="96" cy="112" r="48" fill="none" stroke="#d9a441" stroke-width="10"/><path d="M66 96q10-22 34-24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>
      ${corazon(150, 70, 1, "#d8506a")}` },

    /* Expediente secreto */
    expediente: { fondo: ["#4d5c36", "#202a12"], arte: `${sombra(200, 80)}
      <path d="M26 66H82L94 80H174V194H26Z" fill="#a77f45"/>
      <g class="m2"><rect x="42" y="74" width="116" height="104" fill="#fffaf0"/>${rep(5, i => `<rect x="54" y="${88 + i * 15}" width="${[88, 62, 94, 50, 76][i]}" height="8" fill="#262626"/>`)}</g>
      <g class="m1"><path d="M26 102H174L170 196H30Z" fill="#d6ac68"/>
        <g transform="rotate(-11 100 148)"><rect x="46" y="130" width="108" height="34" rx="4" fill="none" stroke="#a8262d" stroke-width="4"/>${T(100, 154, "SECRETO", 19, "#a8262d")}</g></g>
      <path d="M144 66V112" stroke="#d6dde8" stroke-width="5" stroke-linecap="round"/>` },

    /* Viñeta de cómic */
    comic: { fondo: ["#f2b632", "#d9632a"], arte: `
      ${rep(9, y => rep(9, x => `<circle cx="${12 + x * 23 + (y % 2) * 11}" cy="${14 + y * 26}" r="${2 + y * .45}" fill="#9c2f1a" opacity=".28"/>`))}
      <g class="m1"><path d="M100 34L117 72L156 50L146 93L188 102L151 124L178 160L134 150L134 196L104 165L76 202L69 157L27 171L50 132L14 108L56 97L40 54L83 73Z" fill="#fffaf0" stroke="#1c1c28" stroke-width="6" stroke-linejoin="round"/>
      ${T(100, 134, "¡ZAS!", 36, "#d8303f", 'stroke="#1c1c28" stroke-width="2" transform="rotate(-8 100 125)"')}</g>` },

    /* Un grano de maíz que estalla */
    palomitas: { fondo: ["#2c3568", "#0c1030"], arte: `
      <circle class="halo" cx="100" cy="122" r="66" fill="#ffd27a" opacity=".12"/>
      ${sombra(172, 34)}
      <g class="m1"><path d="M100 92C124 98 132 126 120 146Q112 160 100 162Q88 160 80 146C68 126 76 98 100 92Z" fill="#e8a92f"/><path d="M100 162Q88 160 84 150Q100 140 116 150Q112 160 100 162Z" fill="#fbe3a0"/><path d="M87 118q3-14 13-17" fill="none" stroke="#ffe08a" stroke-width="6" stroke-linecap="round"/></g>
      <g class="m2"><g fill="#fff3c9"><circle cx="82" cy="112" r="25"/><circle cx="115" cy="106" r="27"/><circle cx="122" cy="139" r="23"/><circle cx="85" cy="140" r="27"/><circle cx="101" cy="124" r="25"/></g><path d="M90 122q10 10 24 0M104 98q10 2 12 12M76 138q4 10 16 10" fill="none" stroke="#e8c675" stroke-width="3.5" stroke-linecap="round"/></g>
      ${estrella(46, 62, 1.1, "#ffe39a", "gira")}${estrella(156, 76, .8, "#ffe39a", "gira")}${estrella(150, 186, .7, "#ffe39a", "gira")}` },

    /* Galleta con pepitas de chocolate */
    cupcake: { fondo: ["#d98a9a", "#8b3f62"], arte: `
      <circle class="halo" cx="100" cy="120" r="78" fill="#fff1c9" opacity=".14"/>
      ${sombra(196, 60)}
      <g class="m1"><circle cx="100" cy="120" r="64" fill="#c98a45"/><circle cx="98" cy="117" r="57" fill="#e0a65c"/>
        <path d="M58 98q10-30 40-38" fill="none" stroke="#f2c583" stroke-width="7" stroke-linecap="round"/>
        ${[[84, 84, 20], [122, 90, -25], [68, 122, 40], [103, 118, 5], [134, 128, 30], [86, 150, -15], [118, 156, 50], [104, 72, -40]].map(([x, y, g]) => `<path d="M-10 3Q-9-9 2-9Q11-5 9 5Q0 11-10 3Z" fill="#5a2f1a" transform="translate(${x} ${y}) rotate(${g})"/>`).join("")}</g>
      <g class="m2" fill="#e0a65c"><circle cx="162" cy="164" r="6"/><circle cx="174" cy="146" r="3.5"/><circle cx="148" cy="182" r="4"/><circle cx="178" cy="172" r="2.5"/></g>
      ${estrella(36, 60, 1.1, "#fff1c9", "gira")}${estrella(166, 66, .8, "#fff1c9", "gira")}` },

    /* Coche del tiempo retro (diseño propio) */
    tiempo: { fondo: ["#27206b", "#07061f"], arte: `
      ${rep(30, i => `<circle cx="${(i * 73) % 190 + 5}" cy="${(i * 47) % 218 + 8}" r="${.8 + (i % 3) * .5}" fill="#dfe8ff"/>`)}
      <g class="m3" fill="none" stroke-linecap="round"><circle cx="100" cy="106" r="76" stroke="#56d9e8" stroke-width="4" stroke-dasharray="110 34 40 34"/><circle cx="100" cy="106" r="62" stroke="#b58cff" stroke-width="3" stroke-dasharray="60 26"/><circle cx="100" cy="106" r="49" stroke="#ffd27a" stroke-width="2" stroke-dasharray="18 18"/></g>
      <g class="fx estela" stroke="#bff8ff" stroke-width="5" stroke-linecap="round"><path d="M4 112H34M0 132H26M10 152H32"/></g>
      <g class="m1">
        <path d="M44 120C44 70 132 66 140 120Z" fill="#bfeaf2" opacity=".9" stroke="#fff6df" stroke-width="5"/>
        <path d="M60 108q8-24 34-27" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <path d="M104 82V120" stroke="#fff6df" stroke-width="4"/>
        <path d="M46 122L20 86Q50 90 74 120Z" fill="#e8584f"/>
        <path d="M30 138Q30 116 58 116H136Q182 118 184 144Q184 162 164 164H48Q30 162 30 138Z" fill="#42b8ad"/>
        <path d="M31 142H184Q183 162 164 164H48Q33 162 31 142Z" fill="#fff1d6"/>
        <path d="M40 130H150" stroke="#9fe3da" stroke-width="4" stroke-linecap="round"/>
        <circle cx="176" cy="136" r="8" fill="#ffe27a" stroke="#fff6df" stroke-width="3"/><rect x="25" y="136" width="9" height="14" rx="4" fill="#ff8d6b"/>
        <circle cx="96" cy="142" r="17" fill="#f7ecd0" stroke="#d89a36" stroke-width="4"/>
        <path class="m2" d="M96 142V130" stroke="#27206b" stroke-width="3.5" stroke-linecap="round"/><path d="M96 142H104" stroke="#a8262d" stroke-width="4" stroke-linecap="round"/><circle cx="96" cy="142" r="2.8" fill="#d89a36"/>
        <path d="M128 90L146 62" stroke="#d6dde8" stroke-width="2.5"/>${estrella(148, 59, 1.1, "#ffe39a", "gira")}
        ${[62, 148].map(x => `<circle cx="${x}" cy="166" r="18" fill="#171a2b"/><circle cx="${x}" cy="166" r="12" fill="#fff6df"/><circle cx="${x}" cy="166" r="6" fill="#e8584f"/>`).join("")}
      </g>
      ${[0, 1, 2].map(i => `<rect x="${43 + i * 40}" y="198" width="34" height="25" rx="5" fill="#080b14" stroke="#e0a830" stroke-width="2"/>${T(60 + i * 40, 216, "- -", 15, "#63f2c0")}`).join("")}
      <circle class="fx destello" cx="100" cy="116" r="95" fill="#bff8ff"/>` },

    /* Consola portátil */
    mando: { fondo: ["#4b2a8f", "#1a0c3f"], arte: `${sombra(192, 82)}
      <path d="M55 82H145C180 82 190 150 178 176C166 198 142 180 130 158H70C58 180 34 198 22 176C10 150 20 82 55 82Z" fill="#e9e6f5"/>
      <path d="M52 112h14V98h14v14h14v14H80v14H66v-14H52Z" fill="#35304f"/>
      ${[[142, 100, "#d8506a"], [160, 118, "#e0a830"], [124, 118, "#2f8fd0"], [142, 136, "#3da46a"]].map(([x, y, c], i) => `<circle class="tecla t${i}" cx="${x}" cy="${y}" r="10" fill="${c}"/>`).join("")}
      <path d="M88 96h9M104 96h9" stroke="#8b86a6" stroke-width="5" stroke-linecap="round"/>
      <path d="M100 82C100 60 128 66 126 40" fill="none" stroke="#cbc6e4" stroke-width="4"/>
      <g class="m1">${rep(1, () => "")}<path d="M44 34h8v8h8v-8h8v8h8v16h-8v8h-8v8h-8v-8h-8v-8h-8V42h8Z" fill="#ff6b7d"/></g>
      ${estrella(164, 46, 1.2, "#ffe39a", "gira")}` },

    /* Pulsador de concurso */
    pulsador: { fondo: ["#146c86", "#062c3c"], arte: `
      ${rep(10, i => `<path d="M100 130L88-20H112Z" fill="#fff" opacity=".07" transform="rotate(${i * 36} 100 130)"/>`)}
      ${sombra(200, 76)}
      <path d="M32 164H168V188Q100 212 32 188Z" fill="#b57e1d"/><ellipse cx="100" cy="164" rx="68" ry="22" fill="#f4c95d"/><ellipse cx="100" cy="160" rx="48" ry="14" fill="#6d5014"/>
      <g class="m1"><path d="M58 130V158Q100 178 142 158V130Z" fill="#a51f2d"/><path d="M58 132C58 82 142 82 142 132Q100 154 58 132Z" fill="#e63946"/><path d="M76 112q8-14 24-16" fill="none" stroke="#ff9aa2" stroke-width="7" stroke-linecap="round"/></g>
      <g class="fx brillo" stroke="#fff1a8" stroke-width="6" stroke-linecap="round"><path d="M100 56V34M52 74L36 58M148 74L164 58M36 118H16M164 118H184"/></g>` },

    /* Pieza de puzle que falta */
    llave: { fondo: ["#8a5f24", "#2f1d06"], arte: `
      <circle class="halo" cx="100" cy="118" r="78" fill="#ffd27a" opacity=".14"/>
      <g transform="translate(34 68)" stroke="#5b3a0f" stroke-width="2.5" stroke-linejoin="round">
        <path d="M0 0H66V26C80 18 88 28 88 33S80 48 66 40V66H40C48 52 38 44 33 44S18 52 26 66H0Z" fill="#e9d3a3"/>
        <path d="M66 0H132V66H106C114 80 104 88 99 88S84 80 92 66H66V40C80 48 88 38 88 33S80 18 66 26Z" fill="#d9bd84"/>
        <path d="M0 66H26C18 52 28 44 33 44S48 52 40 66H66V92C52 84 44 94 44 99S52 114 66 106V132H0Z" fill="#cfae72"/>
        <path d="M66 66H92C84 80 94 88 99 88S114 80 106 66H132V132H66V106C52 114 44 104 44 99S52 84 66 92Z" fill="none" stroke="#ffe6a8" stroke-dasharray="6 6"/>
      </g>
      <g class="m1"><path transform="translate(34 68)" d="M66 66H92C84 80 94 88 99 88S114 80 106 66H132V132H66V106C52 114 44 104 44 99S52 84 66 92Z" fill="#f4c95d" stroke="#fff1c4" stroke-width="3" stroke-linejoin="round"/></g>
      ${estrella(42, 46, 1, "#ffe39a", "gira")}${estrella(166, 58, 1.3, "#ffe39a", "gira")}` },

    /* Caja misteriosa */
    misterio: { fondo: ["#451a6b", "#12052b"], arte: `
      <g class="rayos">${rep(12, i => `<path d="M100 130L84-40H116Z" fill="#ffd77a" transform="rotate(${i * 30} 100 130)"/>`)}</g>
      <ellipse cx="100" cy="204" rx="76" ry="10" fill="#000" opacity=".35"/>
      <g class="m3"><rect x="40" y="110" width="120" height="92" rx="6" fill="#2b1148" stroke="#f4c95d" stroke-width="4"/><path d="M40 128H160M40 184H160" stroke="#f4c95d" stroke-width="2" opacity=".6"/>
        ${T(100, 180, "?", 66, "#ffe39a")}</g>
      <ellipse class="fx brillo" cx="100" cy="112" rx="66" ry="18" fill="#fff6c9"/>
      <g class="m1"><rect x="31" y="86" width="138" height="30" rx="6" fill="#3d1a63" stroke="#f4c95d" stroke-width="4"/><path d="M90 86h20v30H90Z" fill="#f4c95d"/>
        <path d="M100 85C70 40 46 76 100 85C154 76 130 40 100 85Z" fill="none" stroke="#f4c95d" stroke-width="8" stroke-linejoin="round"/></g>
      ${estrella(30, 58, 1.2, "#ffe39a", "gira")}${estrella(172, 44, .9, "#ffe39a", "gira")}${estrella(178, 150, 1.1, "#ffe39a", "gira")}${estrella(20, 154, .8, "#ffe39a", "gira")}` }
  };
})();