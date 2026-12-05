// LAST SEEN: 3D presentation layer (pure CSS 3D, no libraries).
//  mode "hand"  : stage 1 – first-person, phone held in your hand at the desk (2D blurred room behind)
//  mode "room"  : cutscene – 3D you at your desk, walk to the bed, lie down (2D painted room)
//  mode "text"  : stage 2 – phone front-on in your hand, thumb taps when you type
//  mode "meet"  : stage 3 – dreamy 2D cafe, 3D table + mugs, her portrait across the table, dialogue panel
(function () {
  "use strict";
  const FAST = /[?&]fast=1/.test(location.search);
  const sleep = (ms) => new Promise((r) => setTimeout(r, FAST ? 5 : ms));
  const $ = (s, el = document) => el.querySelector(s);
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };

  // A CSS 3D box: 6 faces. colors = {front, back, left, right, top, bottom}
  function box(cls, w, h_, d, c) {
    const f = (name, fw, fh, tf, col) => `<i class="face ${name}" style="width:${fw}px;height:${fh}px;left:${(w - fw) / 2}px;top:${(h_ - fh) / 2}px;transform:${tf};background:${col}"></i>`;
    return `<div class="box ${cls}" style="width:${w}px;height:${h_}px">
      ${f("fr", w, h_, `translateZ(${d / 2}px)`, c.front)}
      ${f("bk", w, h_, `rotateY(180deg) translateZ(${d / 2}px)`, c.back || c.front)}
      ${f("rt", d, h_, `rotateY(90deg) translateZ(${w / 2}px)`, c.right || c.side || c.front)}
      ${f("lt", d, h_, `rotateY(-90deg) translateZ(${w / 2}px)`, c.left || c.side || c.front)}
      ${f("tp", w, d, `rotateX(90deg) translateZ(${h_ / 2}px)`, c.top || c.front)}
      ${f("bt", w, d, `rotateX(-90deg) translateZ(${h_ / 2}px)`, c.bottom || c.front)}
    </div>`;
  }

  // ── the player character (blocky, Roblox-ish) ──
  const SKIN = "#f0c7a4", SKIN_D = "#d9a985", HOOD = "#3e4a7a", HOOD_D = "#2e3760", JEANS = "#2b3a55", JEANS_D = "#1f2a40", HAIR = "#2a1c14";
  function guyHTML() {
    return `<div id="guy"><div class="gbody">
      <div class="part head">${box("", 34, 34, 32, { front: SKIN, back: HAIR, side: SKIN_D, top: HAIR, bottom: SKIN_D })}
        <div class="hairback"></div><div class="face-f"><i class="eye l"></i><i class="eye r"></i><i class="smile"></i></div></div>
      <div class="part torso">${box("", 48, 56, 26, { front: HOOD, back: HOOD_D, side: HOOD_D, top: HOOD, bottom: HOOD_D })}</div>
      <div class="part arm l">${box("", 14, 52, 14, { front: HOOD, side: HOOD_D, bottom: SKIN })}</div>
      <div class="part arm r">${box("", 14, 52, 14, { front: HOOD, side: HOOD_D, bottom: SKIN })}<i class="handglow"></i></div>
      <div class="part leg l">${box("", 20, 30, 20, { front: JEANS, side: JEANS_D })}<div class="part shin">${box("", 18, 28, 18, { front: JEANS, side: JEANS_D, bottom: "#eee" })}<div class="part shoe">${box("", 20, 8, 26, { front: "#f2f2f2", side: "#d8d8d8", top: "#fff", bottom: "#333" })}</div></div></div>
      <div class="part leg r">${box("", 20, 30, 20, { front: JEANS, side: JEANS_D })}<div class="part shin">${box("", 18, 28, 18, { front: JEANS, side: JEANS_D, bottom: "#eee" })}<div class="part shoe">${box("", 20, 8, 26, { front: "#f2f2f2", side: "#d8d8d8", top: "#fff", bottom: "#333" })}</div></div></div>
    </div></div>`;
  }

  // ── 2D painted backdrops ──
  const ROOM_SVG = `<svg viewBox="0 0 420 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2a4f"/><stop offset="1" stop-color="#4b3d6b"/></linearGradient>
    <radialGradient id="lamp" cx=".18" cy=".5" r=".55"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a36"/><stop offset="1" stop-color="#3e2a1f"/></linearGradient></defs>
    <rect width="420" height="470" fill="url(#wall)"/>
    <rect width="420" height="720" fill="url(#lamp)"/>
    <rect x="236" y="70" width="140" height="120" rx="6" fill="#141a36" stroke="#8a7fb0" stroke-width="5"/>
    <circle cx="340" cy="105" r="18" fill="#f4efd2"/><circle cx="333" cy="100" r="18" fill="#141a36"/>
    <g fill="#fff" opacity=".8"><circle cx="262" cy="96" r="1.5"/><circle cx="292" cy="150" r="1.2"/><circle cx="356" cy="160" r="1.4"/><circle cx="280" cy="125" r="1"/></g>
    <line x1="306" y1="70" x2="306" y2="190" stroke="#8a7fb0" stroke-width="3"/><line x1="236" y1="130" x2="376" y2="130" stroke="#8a7fb0" stroke-width="3"/>
    <rect x="40" y="110" width="110" height="70" rx="3" fill="#d84a3a"/><path d="M58 160 q12 -22 38 -22 q22 0 34 22 z" fill="#1d1d24"/><circle cx="72" cy="162" r="7" fill="#eee"/><circle cx="118" cy="162" r="7" fill="#eee"/><text x="95" y="128" font-family="Arial" font-weight="900" font-size="11" fill="#fff" text-anchor="middle">GT · R</text>
    <rect y="460" width="420" height="260" fill="url(#floor)"/>
    <g stroke="#2e1f17" stroke-width="2" opacity=".5"><line x1="0" y1="510" x2="420" y2="510"/><line x1="0" y1="570" x2="420" y2="570"/><line x1="0" y1="640" x2="420" y2="640"/><line x1="90" y1="460" x2="70" y2="510"/><line x1="260" y1="510" x2="250" y2="570"/><line x1="150" y1="570" x2="140" y2="640"/></g>
    <rect x="10" y="372" width="180" height="16" rx="3" fill="#8b5e3c"/><rect x="18" y="388" width="10" height="110" fill="#6d4a2f"/><rect x="170" y="388" width="10" height="110" fill="#6d4a2f"/>
    <rect x="36" y="286" width="120" height="76" rx="5" fill="#111"/><rect x="42" y="292" width="108" height="64" rx="2" fill="#3a6df0" opacity=".85"/><rect x="88" y="362" width="16" height="12" fill="#222"/>
    <rect x="150" y="330" width="16" height="42" rx="3" fill="#f2e6c9"/><path d="M144 330 h28 l-6 -22 h-16 z" fill="#ffd39a"/>
    <rect x="232" y="438" width="180" height="80" rx="8" fill="#5b4a7a"/><rect x="226" y="470" width="192" height="64" rx="10" fill="#e9e4f3"/><rect x="226" y="482" width="192" height="52" rx="10" fill="#7f8fd6"/>
    <rect x="356" y="452" width="52" height="28" rx="12" fill="#fff"/><rect x="232" y="534" width="12" height="40" fill="#4a3a63"/><rect x="400" y="534" width="12" height="40" fill="#4a3a63"/>
  </svg>`;

  const CAFE_SVG = `<svg viewBox="0 0 420 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3ec"/><stop offset="1" stop-color="#ffd2c2"/></linearGradient>
    <radialGradient id="sun" cx=".75" cy=".18" r=".7"><stop offset="0" stop-color="#fff7d6" stop-opacity=".95"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient></defs>
    <rect width="420" height="720" fill="url(#cw)"/>
    <rect x="220" y="40" width="170" height="230" rx="80" fill="#fff8e8" stroke="#f3b7c6" stroke-width="6"/>
    <path d="M305 40 v230 M220 160 h170" stroke="#f3b7c6" stroke-width="4"/>
    <g fill="#bfe3c0"><circle cx="250" cy="250" r="22"/><circle cx="280" cy="238" r="18"/><circle cx="360" cy="246" r="24"/></g>
    <rect width="420" height="720" fill="url(#sun)"/>
    <g opacity=".55" fill="#fff"><path d="M300 0 L190 720 L250 720 L330 0 z"/><path d="M360 0 L300 720 L330 720 L380 0 z" opacity=".6"/></g>
    <path d="M0 70 Q105 110 210 70" stroke="#c98da0" stroke-width="2" fill="none"/>
    ${[20, 55, 90, 125, 160, 195].map((x, i) => `<circle class="bulb" style="animation-delay:${i * 0.4}s" cx="${x}" cy="${78 + Math.sin(i) * 10 + (i === 0 || i === 5 ? -6 : 4)}" r="6" fill="#ffe9a8"/>`).join("")}
    <rect x="18" y="130" width="120" height="90" rx="8" fill="#fff" opacity=".85"/><text x="78" y="160" font-family="Georgia" font-style="italic" font-size="14" fill="#d0607e" text-anchor="middle">tonight at</text><text id="sign1" x="78" y="184" font-family="Georgia" font-size="12.5" font-weight="700" fill="#7a5a66" text-anchor="middle">somewhere cute</text><text id="sign2" x="78" y="204" font-family="Georgia" font-size="11" fill="#7a5a66" text-anchor="middle">♡</text>
    <rect y="470" width="420" height="250" fill="#f6c3b4"/><g opacity=".35" fill="#fff"><rect x="0" y="470" width="40" height="250"/><rect x="80" y="470" width="40" height="250"/><rect x="160" y="470" width="40" height="250"/><rect x="240" y="470" width="40" height="250"/><rect x="320" y="470" width="40" height="250"/><rect x="400" y="470" width="40" height="250"/></g>
    ${Array.from({ length: 14 }, (_, i) => `<circle class="bokeh" style="animation-delay:${(i * 0.7) % 5}s" cx="${(i * 67) % 420}" cy="${60 + ((i * 113) % 380)}" r="${8 + (i % 4) * 5}" fill="#fff" opacity=".35"/>`).join("")}
  </svg>`;

  const CEIL_SVG = `<svg viewBox="0 0 420 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="cg" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="#3a3560"/><stop offset="1" stop-color="#15132a"/></radialGradient>
    <radialGradient id="pg" cx=".5" cy=".9" r=".7"><stop offset="0" stop-color="#9fd0ff" stop-opacity=".35"/><stop offset="1" stop-color="#9fd0ff" stop-opacity="0"/></radialGradient></defs>
    <rect width="420" height="720" fill="url(#cg)"/>
    <rect width="420" height="720" fill="url(#pg)"/>
    <circle cx="210" cy="250" r="46" fill="#2a2748" stroke="#4a4570" stroke-width="4"/><circle cx="210" cy="250" r="20" fill="#4a4570"/>
    ${Array.from({ length: 22 }, (_, i) => `<path class="gstar" style="animation-delay:${(i * 0.37) % 3}s" transform="translate(${(i * 97) % 400 + 10} ${(i * 151) % 640 + 30}) scale(${0.5 + (i % 3) * 0.3})" d="M0 -8 L2 -2 8 -2 3 2 5 8 0 4 -5 8 -3 2 -8 -2 -2 -2Z" fill="#d6ffb0" opacity=".75"/>`).join("")}
    <path d="M0 40 Q105 80 210 46 T420 50" stroke="#2b2845" stroke-width="2" fill="none"/>
    ${Array.from({ length: 9 }, (_, i) => `<circle class="bulb" style="animation-delay:${i * 0.3}s" cx="${i * 52 + 4}" cy="${52 + Math.sin(i) * 12}" r="5" fill="#ffd68a"/>`).join("")}
    <rect x="300" y="560" width="140" height="190" rx="4" fill="#5b2a3a" transform="rotate(-8 370 650)"/><text x="360" y="640" font-family="Arial" font-weight="900" font-size="16" fill="#ffcfa0" text-anchor="middle" transform="rotate(-8 370 650)">GT-R</text>
  </svg>`;

  // ── hands ──
  // Hands drawn to match the girls' art: dark line art, soft cel shading, nails, knuckle creases.
  const INK = "#4a2618", SK = "#f2c4a2", SK_S = "#d89a78", SK_H = "#fde3cf", NAIL = "#f9d9cf", SLEEVE = "#3e4a7a", SLEEVE_S = "#2c3560";
  const PALM = `<svg class="palm-svg" viewBox="0 0 260 380" xmlns="http://www.w3.org/2000/svg">
    <path d="M70 380 L58 300 Q60 280 82 272 L196 262 Q214 266 214 290 L222 380Z" fill="${SLEEVE}" stroke="${INK}" stroke-width="3"/>
    <path d="M70 296 Q140 282 214 288 L214 306 Q140 300 66 314Z" fill="${SLEEVE_S}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M84 278 C70 220 74 160 104 112 C126 76 160 54 196 50 C224 48 246 70 244 104 C242 150 232 196 214 238 C204 258 196 268 190 276Z" fill="${SK}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M196 50 C224 48 246 70 244 104 C242 150 232 196 214 238 C204 258 196 268 190 276 C200 230 212 176 210 128 C208 96 200 70 196 50Z" fill="${SK_S}"/>
    <path d="M112 122 C128 98 150 82 174 76" stroke="${SK_H}" stroke-width="9" stroke-linecap="round" fill="none" opacity=".8"/>
    <path d="M196 50 C204 30 214 12 230 8 C246 6 254 20 250 36 C246 52 236 64 226 72" fill="${SK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M232 12 C242 10 250 18 247 30 C244 40 234 42 229 34 C225 26 226 16 232 12Z" fill="${NAIL}" stroke="${INK}" stroke-width="2"/>
    <path d="M150 196 Q170 206 190 198" stroke="${INK}" stroke-width="2" fill="none" opacity=".45"/><path d="M130 236 Q160 246 186 238" stroke="${INK}" stroke-width="2" fill="none" opacity=".35"/>
  </svg>`;
  const THUMB = `<svg class="thumb-svg" viewBox="0 0 120 270" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 270 C14 214 10 150 20 98 C28 56 42 22 64 12 C86 4 104 18 104 44 C104 86 94 128 88 168 C83 208 82 238 86 270Z" fill="${SK}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M104 44 C104 86 94 128 88 168 C83 208 82 238 86 270 L70 270 C70 230 76 190 84 150 C92 110 98 72 96 40Z" fill="${SK_S}"/>
    <path d="M36 110 C40 80 50 54 62 40" stroke="${SK_H}" stroke-width="8" stroke-linecap="round" fill="none" opacity=".85"/>
    <path d="M60 22 C74 14 94 20 96 38 C98 54 86 62 72 60 C58 58 50 32 60 22Z" fill="${NAIL}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M64 26 C72 22 82 24 86 30" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>
    <path d="M30 128 Q52 138 80 130" stroke="${INK}" stroke-width="2.2" fill="none" opacity=".5"/><path d="M34 140 Q54 146 76 140" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".35"/>
  </svg>`;
  // first-person hand resting palm-down on the table (fingers pointing away from you)
  const TABLE_HAND = `<svg viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="thg" x1="0" x2="1"><stop offset="0" stop-color="${SK_S}"/><stop offset=".35" stop-color="${SK}"/><stop offset=".7" stop-color="${SK}"/><stop offset="1" stop-color="${SK_S}"/></linearGradient>
    <linearGradient id="slv" x1="0" x2="1"><stop offset="0" stop-color="${SLEEVE_S}"/><stop offset=".5" stop-color="#4b5891"/><stop offset="1" stop-color="${SLEEVE_S}"/></linearGradient></defs>
    <ellipse cx="104" cy="96" rx="80" ry="26" fill="rgba(70,30,15,.25)"/>
    <path d="M44 330 L40 210 Q40 196 56 192 L150 186 Q166 188 166 204 L170 330Z" fill="url(#slv)" stroke="${INK}" stroke-width="3"/>
    <path d="M40 214 Q102 200 166 206 L166 224 Q102 218 40 232Z" fill="${SLEEVE_S}" stroke="${INK}" stroke-width="2.4"/>
    ${[[52, 70, 26, 74], [80, 52, 27, 86], [110, 50, 26, 86], [138, 64, 24, 72]].map(([x, y, w, h]) => `
      <path d="M${x} ${y + h} L${x} ${y + 12} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + 12} L${x + w} ${y + h}Z" fill="url(#thg)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M${x + 5} ${y + 16} Q${x + 5} ${y + 5} ${x + w / 2} ${y + 5} Q${x + w - 5} ${y + 5} ${x + w - 5} ${y + 16} L${x + w - 5} ${y + 22} Q${x + w / 2} ${y + 26} ${x + 5} ${y + 22}Z" fill="${NAIL}" stroke="${INK}" stroke-width="1.6"/>
      <path d="M${x + 5} ${y + h * 0.55} Q${x + w / 2} ${y + h * 0.62} ${x + w - 5} ${y + h * 0.55}" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".45"/>`).join("")}
    <path d="M46 140 Q44 116 56 110 L162 104 Q176 108 172 132 L166 196 Q104 206 46 200Z" fill="url(#thg)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${[[66, 118], [94, 112], [122, 112], [150, 118]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="${SK_H}" opacity=".9"/>`).join("")}
    <path d="M68 150 Q100 138 150 146" stroke="${SK_S}" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>
    <path d="M46 172 C26 160 14 138 18 118 C21 104 32 102 40 112 C48 124 52 140 58 152Z" fill="url(#thg)" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M20 118 C22 108 32 106 36 114 C38 122 30 126 24 124Z" fill="${NAIL}" stroke="${INK}" stroke-width="1.6"/>
  </svg>`;

  const HAND_HOLD = `<div class="palm l">${PALM}</div><div class="palm r">${PALM}</div>`;

  const Scene = {
    mode: "hand",
    init() {
      const stage = $("#stage");
      stage.insertBefore(h(`<div id="world">
          <div id="room" class="backdrop">${ROOM_SVG}</div>
          <div id="cafe" class="backdrop">${CAFE_SVG}</div>
          <div id="dateBg" class="backdrop"></div>
          <div id="cafe3d"><div class="cam">
            <div id="herBody"><div class="her-img"></div><i class="her-light"></i></div>
            <div class="table3d"><div class="ttop"></div><i class="tshadow"></i></div>
            <div class="plate"><i class="cake2"></i></div>
            <div class="cup far"><i class="rim"></i><i class="steam"></i></div>
            <div class="myarm l">${TABLE_HAND}</div>
            <div class="cup near"><i class="rim"></i><i class="steam"></i><i class="steam s2"></i></div>
            <div class="myarm r">${TABLE_HAND}</div>
            <div id="placeTag"></div>
          </div></div>
          ${guyHTML()}
          <div id="chair"></div>
        </div>`), stage.firstChild);
      const rig = $("#rig");
      rig.insertAdjacentHTML("beforeend", `<div id="hold">${HAND_HOLD}</div><div id="thumbL">${THUMB}</div><div id="thumb">${THUMB}</div>${window.SCARE && window.SCARE.hands ? `<img id="phhands" src="${window.SCARE.hands}" alt="">` : ""}`);
      if (window.SCARE && window.SCARE.holdphone) stage.insertBefore(h(`<img id="holdphone" src="${window.SCARE.holdphone}" alt="">`), $("#rig").nextSibling);
      stage.insertAdjacentHTML("beforeend", `<div id="vignette"></div>`);
      stage.insertBefore(h(`<div id="ceiling">${CEIL_SVG}</div>`), $("#rig"));
      stage.insertAdjacentHTML("beforeend", `<div id="subs"></div><div id="flashw"></div><button id="skipcut" class="hidden">skip ›</button>`);
      this.set("app");
      const g = $("#guy"); g.className = "sit noanim";
    },
    set(mode) {
      this.mode = mode;
      document.body.dataset.mode = mode;
    },
    // first-person thumb tap while typing
    tap() {
      if (this.mode !== "text") return;
      document.body.classList.remove("tapdip"); void document.body.offsetWidth; document.body.classList.add("tapdip");
      this._side = !this._side;
      const t = $(this._side ? "#thumb" : "#thumbL"); t.classList.remove("tap"); void t.offsetWidth; t.classList.add("tap");
    },
    subtitle(text, ms = 2200) {
      const s = $("#subs"); s.textContent = text; s.classList.add("show");
      clearTimeout(this._st); this._st = setTimeout(() => s.classList.remove("show"), FAST ? 5 : ms);
    },
    setGuy(state) { $("#guy").className = state; },

    // Stage 1 → 2: zoom out of the phone, "Yes! No way!", walk to the bed, lie down, zoom into the phone.
    async matchCut(playerName, herName, sfx) {
      let skipped = false;
      const sk = $("#skipcut"); sk.classList.remove("hidden"); sk.onclick = () => (skipped = true);
      const wait = async (ms) => { const end = Date.now() + (FAST ? 5 : ms); while (!skipped && Date.now() < end) await new Promise((r) => setTimeout(r, 40)); };
      const B = document.body, cams = ["cam-seat", "cam-stand", "cam-walk", "cam-bed", "cam-fall", "walking", "cheering"];
      const cam = (...c) => { cams.forEach((x) => B.classList.remove(x)); c.forEach((x) => B.classList.add(x)); };
      // first person: you lower the phone at your desk
      cam("cam-seat"); this.set("room");
      await wait(1100);
      cam("cam-seat", "cheering"); sfx && sfx("cheer");
      this.subtitle(`${playerName}: "Yes! No way!"`, 2000);
      await wait(1800);
      cam("cam-stand"); sfx && sfx("creak"); await wait(900);
      const steps = setInterval(() => sfx && sfx("step"), 360);
      cam("cam-walk", "walking"); await wait(2700);
      clearInterval(steps);
      cam("cam-bed"); await wait(700);
      this.subtitle(`${playerName}: *flops onto the bed*`, 1200);
      cam("cam-fall", "blink"); sfx && sfx("flop"); await wait(1300);
      this.subtitle(`${playerName}: "Okay. Be cool. Text ${herName}."`, 1700);
      await wait(1600);
      sk.classList.add("hidden");
      cam(); this.set("text");
      $("#subs").classList.remove("show");
    },

    // Stage 2 → 3: dreamy fade into the cafe
    async cafeCut(place, time, herAvatar, eerie, art) {
      const fw = $("#flashw"); fw.className = "on"; await sleep(700);
      $("#herBody .her-img").innerHTML = herAvatar;
      document.body.classList.toggle("hasart", !!art);
      $("#dateBg").innerHTML = art ? `<img src="${art}" alt="">` : "";
      $("#placeTag").innerHTML = `<b>${place}</b><span>${time}</span>`;
      const s1 = document.getElementById("sign1"), s2 = document.getElementById("sign2");
      if (s1) s1.textContent = place.length > 22 ? place.slice(0, 21) + "…" : place;
      if (s2) s2.textContent = "♡ " + time.split("·").pop().trim() + " ♡";
      document.body.classList.toggle("eerie", !!eerie);
      this.set("meet"); await sleep(250); fw.className = "";
    },

    // ───────── FORCED KISS CINEMATIC (two endings) ─────────
    // o = { d, photo, human, playerName, sfx }
    async kiss(o) {
      const { d, photo, human, playerName, sfx } = o;
      const st = $("#stage");
      const F = d.face, [e1r, e2r] = F.eyes, mr = F.mouth, PX = photo.x0, PY = photo.y0;
      const e1 = [e1r[0] - PX, e1r[1] - PY], e2 = [e2r[0] - PX, e2r[1] - PY], m = [mr[0] - PX, mr[1] - PY];
      const ed = Math.hypot(e2[0] - e1[0], e2[1] - e1[1]), f = 150 / ed;
      const cx = (e1[0] + e2[0] + m[0]) / 3, cy = (e1[1] + e2[1] + m[1]) / 3, CX = 210, CY = 330;
      const P = (x, y) => [CX + (x - cx) * f, CY + (y - cy) * f];
      const [E1x, E1y] = P(...e1), [E2x, E2y] = P(...e2), [Mx, My] = P(...m);
      const k = h(`<div id="kiss">
        <div class="kcam" style="transform-origin:${Mx}px ${My}px">
          <img class="kimg" src="${photo.src}" style="left:${CX - cx * f}px;top:${CY - cy * f}px;width:${photo.w * f}px" alt="">
          <div class="kmon">
            <i class="keye" style="left:${E1x}px;top:${E1y}px"></i><i class="keye" style="left:${E2x}px;top:${E2y}px"></i>
            <svg class="kmaw" style="left:${Mx - 95}px;top:${My - 70}px" viewBox="0 0 190 170"><path d="M10 40 Q95 -10 180 40 Q190 120 95 168 Q0 120 10 40Z" fill="#0a0003"/>
              <path d="M18 44 L30 78 L42 46 L55 84 L68 48 L82 88 L95 50 L108 88 L122 48 L135 84 L148 46 L160 78 L172 44" fill="#f3ece0"/>
              <path d="M30 128 L42 100 L55 132 L68 98 L82 136 L95 100 L108 136 L122 98 L135 132 L148 100 L160 128" fill="#f3ece0"/>
              <ellipse cx="95" cy="112" rx="40" ry="14" fill="#5a0010" opacity=".8"/></svg>
            <i class="kvein v1"></i><i class="kvein v2"></i><i class="kvein v3"></i>
          </div>
        </div>
        <div class="kvig"></div><div class="kwhite"></div><div class="kspark"></div><div class="kred"></div>
        <div class="kblack"></div><div class="kfinal"></div>
        <button class="kskip">skip ›</button>
      </div>`);
      st.appendChild(k);
      let skipped = false;
      $(".kskip", k).onclick = () => { skipped = true; k.classList.add("skipping"); };
      const wait = async (ms) => { const end = Date.now() + (FAST ? 5 : ms); while (!skipped && Date.now() < end) await new Promise((r) => setTimeout(r, 30)); };
      const final = $(".kfinal", k);
      const show = (html, cls = "") => { final.className = "kfinal show " + cls; final.innerHTML = html; };

      // approach: soft, romantic, slow push-in toward her lips
      sfx.music("romance");
      await wait(80); k.classList.add("approach");
      await wait(2700);

      if (!human) {
        // MONSTER: sudden. freeze → distort → transform → lunge → black. Under a second.
        sfx.music("distort"); k.classList.add("freeze");
        await wait(320);
        sfx.music("stop"); k.classList.add("dread");          // dead silence. her face drains of color. she doesn't blink.
        await wait(950);
        const SC = window.SCARE || {}, main = (SC.main || {})[d.id], fl = SC.flash || [];
        if (main && !skipped) {
          // her real face: subliminal flashes, then she lunges at the camera
          const js = h(`<div class="kscare"><img alt=""></div>`); k.appendChild(js); const im = $("img", js);
          const frame = (src, cls) => { im.src = src; js.className = "kscare on " + (cls || ""); };
          sfx.play("jumpscare"); sfx.play("screech");
          frame(fl[Math.floor(Math.random() * fl.length)] || main, "flash"); await wait(70);
          frame(main, "hit"); await wait(420);
          frame(fl[Math.floor(Math.random() * fl.length)] || main, "flash inv"); await wait(55);
          frame(main, "hit lunge2"); sfx.play("jumpscare"); await wait(330);
          js.remove(); k.classList.add("black");
        } else {
          k.classList.add("monster", "strobe"); sfx.play("jumpscare"); sfx.play("screech");
          await wait(140); k.classList.add("lunge");
          await wait(230); k.classList.remove("strobe"); k.classList.add("black");
        }
        await wait(500); sfx.play("thud"); await wait(650); sfx.play("thud");
        await wait(900);
        show(`<p class="instinct">YOU SHOULD HAVE TRUSTED YOUR INSTINCTS.</p>`, "dark");
        await wait(3000);
        sfx.play("paper");
        show(`<div class="paper"><div class="mast">THE DAILY HERALD</div><div class="date">${new Date().toDateString().toUpperCase()} · LATE EDITION · 50¢</div>
          <h1>LOCAL STUDENT MISSING AFTER MYSTERIOUS DATE</h1>
          <div class="cols"><img src="${photo.src}" alt=""><p><b>${playerName}</b>, a local student, was last seen on a first date at <b>${d.meet.place}</b> with a woman who called herself "<b>${d.name}</b>". Police say her dating profile no longer exists. Friends describe ${playerName} as "a hopeless romantic" and "honestly kind of asking for it". The investigation continues.</p></div>
          <div class="lines"><i></i><i></i><i></i><i></i></div></div>`, "dark news");
        await wait(4200);
      } else {
        // HUMAN: everything freezes, warm light floods in, sparkles, triumph, sunset walk.
        k.classList.add("freeze", "glow"); sfx.music("stop"); sfx.play("swell");
        const sp = $(".kspark", k);
        for (let i = 0; i < 46; i++) sp.insertAdjacentHTML("beforeend", `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(Math.random() * 2).toFixed(2)}s;font-size:${10 + Math.random() * 18}px">✦</i>`);
        await wait(2200);
        sfx.play("triumph");
        show(`<div class="victory"><div class="confetti">${Array.from({ length: 40 }, () => `<i style="left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,60%);animation-delay:${(Math.random() * 1.2).toFixed(2)}s"></i>`).join("")}</div>
          <h1>MISSION ACCOMPLISHED</h1><h2>— YOU FOUND A HUMAN BADDIE! —</h2>
          <svg class="trophy" viewBox="0 0 120 140"><defs><linearGradient id="gold" x1="0" x2="1"><stop offset="0" stop-color="#b8860b"/><stop offset=".5" stop-color="#ffe680"/><stop offset="1" stop-color="#c9971b"/></linearGradient></defs>
            <path d="M30 10 h60 v30 q0 34 -30 40 q-30 -6 -30 -40z" fill="url(#gold)"/><path d="M30 18 q-24 0 -18 22 q6 16 22 16" fill="none" stroke="url(#gold)" stroke-width="7"/><path d="M90 18 q24 0 18 22 q-6 16 -22 16" fill="none" stroke="url(#gold)" stroke-width="7"/>
            <rect x="52" y="80" width="16" height="24" fill="url(#gold)"/><rect x="32" y="104" width="56" height="14" rx="3" fill="url(#gold)"/><rect x="24" y="118" width="72" height="16" rx="3" fill="#6b4a12"/>
            <path d="M60 24 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1z" fill="#fff8d0"/></svg>
          <p class="sub">Against all odds, love was real.</p></div>`, "light");
        await wait(4200);
        sfx.play("sunset");
        show(`<div class="sunset"><div class="sun"></div><div class="hill h1"></div><div class="hill h2"></div>
          <div class="couple"><div class="sil him"><i class="hd"></i><i class="bd"></i><i class="lg a"></i><i class="lg b"></i></div><div class="sil her"><i class="hr"></i><i class="hd"></i><i class="dr"></i><i class="lg a"></i><i class="lg b"></i></div><i class="hold"></i></div>
          <p class="cap">${d.name} &amp; ${playerName}</p><p class="cap2">${d.win.title}</p></div>`, "sunsetwrap");
        await wait(5200);
      }
      // both: title card
      show(`<div class="titlecard ${human ? "warm" : "cold"}"><h1>#wifedat?</h1><p>SOME LOVE STORIES ARE WORTH DYING FOR.</p><button class="kgo">Continue</button></div>`, human ? "light tc" : "dark tc");
      $(".kskip", k).remove();
      await new Promise((res) => { $(".kgo", k).onclick = res; if (FAST || skipped) setTimeout(res, FAST ? 5 : 600); });
      sfx.music("stop"); k.remove();
    },
    leaveCafe() { document.body.classList.remove("eerie", "hasart"); },
  };
  window.Scene = Scene;
})();
