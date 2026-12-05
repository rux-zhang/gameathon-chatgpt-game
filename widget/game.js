// LAST SEEN: game engine. Rules live in Game.skip / Game.kiss; content lives in dates.js.
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const FAST = /[?&]fast=1/.test(location.search);
  const sleep = (ms) => new Promise((r) => setTimeout(r, FAST ? Math.min(ms, 5) : ms));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const MAX_Q = 3, MAX_SAY = 2, START_LIVES = 3;

  // ─────────────── state ───────────────
  const S = {
    player: { name: "", snack: "", trait: "" },
    lineup: [], idx: 0, lives: START_LIVES, stage: "intro",
    asked: new Set(), flags: new Set(), seen: new Set(), said: 0, history: [], left: [], over: false, busy: false,
  };
  const cur = () => S.lineup[S.idx];
  const t = (s) => String(s).replace(/\{name\}/g, S.player.name || "you").replace(/\{snack\}/g, S.player.snack || "pancakes").replace(/\{trait\}/g, S.player.trait || "I talk to my plants");

  // ─────────────── sound (WebAudio synth, every sound also gets a caption) ───────────────
  const Sfx = (() => {
    let ctx = null, muted = false, hb = null;
    const ac = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } if (ctx && ctx.state === "suspended") ctx.resume(); return ctx; };
    function tone(freq, dur, type = "sine", vol = 0.2, delay = 0, slide = 0) {
      const c = ac(); if (!c || muted) return;
      const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(freq, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    function noise(dur, vol = 0.2, delay = 0, hp = 800, lp = 8000) {
      const c = ac(); if (!c || muted) return;
      const b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const s = c.createBufferSource(), g = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), t0 = c.currentTime + delay;
      f1.type = "highpass"; f1.frequency.value = hp; f2.type = "lowpass"; f2.frequency.value = lp; g.gain.value = vol;
      s.buffer = b; s.connect(f1).connect(f2).connect(g).connect(c.destination); s.start(t0);
    }
    const lib = {
      ping: () => { tone(880, 0.12, "sine", 0.12); tone(1320, 0.18, "sine", 0.1, 0.09); },
      send: () => tone(660, 0.08, "triangle", 0.08),
      bell: () => { [2093, 2637, 3136].forEach((f, i) => tone(f, 1.1, "sine", 0.09, i * 0.06)); tone(1568, 1.3, "triangle", 0.05, 0.12); },
      clatter: () => { noise(0.25, 0.12, 0, 2000); tone(3200, 0.15, "square", 0.02, 0.05); },
      clink: () => { tone(3400, 0.35, "sine", 0.18); tone(5100, 0.25, "sine", 0.08, 0.02); noise(0.06, 0.15, 0, 4000); tone(3300, 0.3, "sine", 0.1, 0.18); },
      flash: () => { noise(0.05, 0.2, 0, 3000); tone(1800, 0.3, "sine", 0.05, 0.02, 2000); },
      water: () => { noise(1.6, 0.06, 0, 200, 900); },
      bubbles: () => { for (let i = 0; i < 6; i++) tone(300 + Math.random() * 500, 0.08, "sine", 0.08, i * 0.12, 400); },
      splash: () => { noise(1.2, 0.35, 0, 150, 2500); tone(90, 1.2, "sine", 0.2, 0, -50); },
      sting: () => { noise(1.4, 0.4, 0, 100, 6000); [110, 116.5, 155, 233].forEach((f) => tone(f, 2.2, "sawtooth", 0.07, 0, -30)); },
      thud: () => { tone(60, 0.18, "sine", 0.35); tone(55, 0.2, "sine", 0.25, 0.22); },
      cheer: () => { [392, 523, 659].forEach((f, i) => tone(f, 0.18, "triangle", 0.12, i * 0.08)); },
      win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, "triangle", 0.1, i * 0.12)); },
      lose: () => { tone(220, 0.5, "sine", 0.12, 0, -110); },
    };
    return {
      play(name) { if (lib[name]) lib[name](); },
      heart(on) { clearInterval(hb); hb = null; if (on) { lib.thud(); hb = setInterval(() => lib.thud(), 1100); } },
      toggle() { muted = !muted; if (muted) this.heart(false); return muted; },
      get muted() { return muted; }, unlock: ac,
    };
  })();

  let capTimer;
  function caption(text) {
    const c = $("#caption"); c.textContent = text; c.classList.add("show");
    clearTimeout(capTimer); capTimer = setTimeout(() => c.classList.remove("show"), 2600);
  }
  // "[snd:bell] 🔔 caption" -> plays + captions, returns caption text
  function sound(line) {
    const m = /^\[snd:(\w+)\]\s*(.*)$/.exec(line);
    if (!m) return null;
    Sfx.play(m[1]); caption(t(m[2])); return t(m[2]);
  }

  let toastTimer;
  function toast(text) { const el = $("#toast"); el.textContent = text; el.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 1900); }

  // ─────────────── portraits (hand-coded SVG) ───────────────
  function avatar(d, variant = "normal") {
    const L = d.look, uid = d.id + variant + Math.random().toString(36).slice(2, 6);
    const dead = variant === "dead";
    const skin = L.skin, hair = L.hair;
    const shirt = L.acc === "scrubs" ? "#4fa58d" : L.acc === "pin" ? "#e9e2d0" : "#2d2a35";
    const back = {
      long: `<path d="M48 100 Q46 38 100 36 Q154 38 152 100 L162 222 Q100 236 38 222 Z" fill="${hair}"/>`,
      wet: `<path d="M50 100 Q46 38 100 36 Q154 38 150 100 L158 226 Q140 214 130 230 Q112 216 100 232 Q86 216 70 230 Q58 214 42 226 Z" fill="${hair}"/>`,
      bob: `<path d="M50 104 Q48 40 100 38 Q152 40 150 104 L154 162 Q100 172 46 162 Z" fill="${hair}"/>`,
      curly: [[60, 70, 22], [140, 70, 22], [100, 46, 26], [74, 50, 20], [126, 50, 20], [52, 104, 20], [148, 104, 20], [50, 140, 18], [150, 140, 18], [60, 172, 16], [140, 172, 16]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}"/>`).join(""),
      pony: `<path d="M140 70 Q182 92 166 176 Q160 196 150 178 Q160 120 136 92 Z" fill="${hair}"/>`,
      bun: `<circle cx="100" cy="40" r="21" fill="${hair}"/>`,
    }[L.style] || "";
    const front = {
      long: `<path d="M54 98 Q58 48 100 46 Q142 48 146 98 Q132 66 100 64 Q70 66 54 98 Z" fill="${hair}"/>`,
      wet: `<path d="M54 102 Q56 46 100 44 Q144 46 146 102 Q138 70 118 66 L112 92 L104 64 Q76 64 54 102 Z" fill="${hair}"/>`,
      bob: `<path d="M54 100 Q56 46 100 44 Q144 46 146 100 Q148 74 136 66 Q100 82 64 68 Q52 76 54 100 Z" fill="${hair}"/>`,
      curly: [[70, 62, 14], [90, 54, 15], [112, 54, 15], [132, 62, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}"/>`).join(""),
      pony: `<path d="M54 94 Q56 46 100 44 Q144 46 146 94 Q126 62 100 62 Q74 62 54 94 Z" fill="${hair}"/>`,
      bun: `<path d="M54 94 Q56 50 100 48 Q144 50 146 94 Q126 64 100 64 Q74 64 54 94 Z" fill="${hair}"/>`,
    }[L.style] || "";
    const eyes = dead
      ? `<ellipse cx="82" cy="110" rx="11" ry="9" fill="#050505"/><ellipse cx="118" cy="110" rx="11" ry="9" fill="#050505"/><circle cx="84" cy="108" r="1.4" fill="#fff"/><circle cx="120" cy="108" r="1.4" fill="#fff"/>`
      : `<ellipse cx="82" cy="110" rx="9.5" ry="6.5" fill="#fff"/><ellipse cx="118" cy="110" rx="9.5" ry="6.5" fill="#fff"/>
         <circle cx="83" cy="110" r="5" fill="${L.eyes}"/><circle cx="119" cy="110" r="5" fill="${L.eyes}"/>
         <circle cx="83" cy="110" r="2.3" fill="#111"/><circle cx="119" cy="110" r="2.3" fill="#111"/>
         <circle cx="85" cy="108" r="1.3" fill="#fff"/><circle cx="121" cy="108" r="1.3" fill="#fff"/>
         <path d="M72 104 Q82 99 92 103" stroke="#2a1d17" stroke-width="1.6" fill="none" opacity=".6"/><path d="M108 103 Q118 99 128 104" stroke="#2a1d17" stroke-width="1.6" fill="none" opacity=".6"/>`;
    const mouth = dead
      ? `<ellipse cx="100" cy="150" rx="15" ry="22" fill="#120006"/><path d="M86 136 L90 144 L94 136 L98 145 L102 136 L106 145 L110 136 L114 144" stroke="#e8e1d6" stroke-width="2.2" fill="none"/><path d="M87 164 L91 157 L96 166 L100 157 L104 166 L109 157 L113 164" stroke="#e8e1d6" stroke-width="2.2" fill="none"/>`
      : `<path d="M87 145 Q100 156 113 145 Q100 151 87 145 Z" fill="${L.lips}"/><path d="M87 145 Q94 141 100 143 Q106 141 113 145 Q100 147 87 145 Z" fill="${L.lips}" opacity=".85"/>`;
    const brows = dead ? `<path d="M70 98 L94 104" stroke="#1a1010" stroke-width="3"/><path d="M130 98 L106 104" stroke="#1a1010" stroke-width="3"/>`
      : `<path d="M71 95 Q82 89 93 93" stroke="${hair}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M107 93 Q118 89 129 95" stroke="${hair}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    const acc = {
      glasses: `<g fill="none" stroke="#1f1a17" stroke-width="2.4"><circle cx="82" cy="110" r="14"/><circle cx="118" cy="110" r="14"/><path d="M96 109 Q100 106 104 109"/></g>`,
      freckles: [[72, 124], [77, 128], [82, 125], [118, 125], [123, 128], [128, 124], [98, 122], [103, 121]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#a9674a" opacity=".7"/>`).join(""),
      earrings: `<circle cx="55" cy="130" r="5" fill="none" stroke="#e2b23a" stroke-width="2.5"/><circle cx="145" cy="130" r="5" fill="none" stroke="#e2b23a" stroke-width="2.5"/>`,
      pin: `<rect x="122" y="200" width="26" height="12" rx="3" fill="#f4c542"/><text x="135" y="209" font-size="8" text-anchor="middle" font-family="Arial" font-weight="700" fill="#5a3b00">DELIA</text>`,
      scrubs: `<path d="M84 186 L100 210 L116 186" fill="none" stroke="#2f7d68" stroke-width="3"/>`,
      drips: `<g fill="#9fd3e6"><path class="drip" d="M62 222 q3 6 0 9 q-3 -3 0 -9z"/><path class="drip" style="animation-delay:.8s" d="M138 224 q3 6 0 9 q-3 -3 0 -9z"/><path class="drip" style="animation-delay:1.5s" d="M100 230 q3 6 0 9 q-3 -3 0 -9z"/></g>`,
    }[L.acc] || "";
    const tint = dead ? `<rect width="200" height="240" fill="${d.id === "juniper" ? "#0a3a44" : d.id === "wren" ? "#8a95a8" : "#5a0010"}" opacity=".45" style="mix-blend-mode:multiply"/>` : "";
    return `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(d.name)}">
      <defs><linearGradient id="g${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dead ? "#140c10" : L.bg[0]}"/><stop offset="1" stop-color="${dead ? "#000" : L.bg[1]}"/></linearGradient></defs>
      <rect width="200" height="240" fill="url(#g${uid})"/>
      ${back}
      <path d="M28 240 Q34 186 100 180 Q166 186 172 240 Z" fill="${shirt}"/>
      <rect x="86" y="148" width="28" height="40" rx="12" fill="${skin}"/><rect x="86" y="160" width="28" height="10" fill="#000" opacity=".08"/>
      <ellipse cx="54" cy="114" rx="7" ry="10" fill="${skin}"/><ellipse cx="146" cy="114" rx="7" ry="10" fill="${skin}"/>
      <ellipse cx="100" cy="108" rx="46" ry="56" fill="${skin}" ${dead ? 'filter="saturate(.2)"' : ""}/>
      ${front}${brows}${eyes}
      <path d="M100 114 Q95 128 99 132 Q103 133 106 130" stroke="#000" stroke-opacity=".22" stroke-width="2" fill="none"/>
      ${dead ? "" : `<circle cx="74" cy="132" r="8" fill="#ff7b8a" opacity=".18"/><circle cx="126" cy="132" r="8" fill="#ff7b8a" opacity=".18"/>`}
      ${mouth}${acc}${tint}
    </svg>`;
  }

  // ─────────────── header ───────────────
  function renderLives(hit) {
    const el = $("#lives");
    el.innerHTML = Array.from({ length: START_LIVES }, (_, i) => `<span class="${i < S.lives ? "" : "lost"}">❤️</span>`).join("");
    el.setAttribute("aria-label", `${S.lives} lives left`);
    if (hit) { el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); }
  }
  let clockFrozen = null;
  function tickClock() {
    const el = $("#clock");
    if (clockFrozen) { el.textContent = clockFrozen; return; }
    const d = new Date(); el.textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
  setInterval(tickClock, 5000);

  function atmosphere(d) {
    document.body.dataset.stage = S.stage;
    document.body.classList.toggle("glitch", !!(d && d.meet.glitch && S.stage === "meet"));
    clockFrozen = d && d.id === "delia" && (S.stage === "meet" || S.stage === "decide") ? "2:47" : null;
    tickClock();
  }

  // ─────────────── screens ───────────────
  const screen = () => $("#screen");
  function setScreen(html) { screen().innerHTML = html; screen().scrollTop = 0; }

  // INTRO: build your own profile (used for callbacks)
  const SNACKS = ["pancakes", "spicy ramen", "gas station sushi", "cold pizza"];
  const TRAITS = ["I reply to texts 3 days late", "I talk to my plants", "I've never finished a TV show", "I laugh at my own jokes first"];
  function renderIntro() {
    S.stage = "intro"; Scene.set("hand"); Scene.leaveCafe(); atmosphere(null); renderLives();
    setScreen(`<div class="scroll"><div class="intro">
      <h1>Find your <em>forever</em> person.</h1>
      <p>Last Seen matches you with real singles near you. Probably real. Set up your profile, then start swiping.</p>
      <label for="pname">Your first name</label>
      <input id="pname" maxlength="18" placeholder="e.g. Sam" autocomplete="off" value="${esc(S.player.name)}"/>
      <label>Your go-to order</label>
      <div class="chips" id="snacks">${SNACKS.map((s) => `<button class="chip ${S.player.snack === s ? "on" : ""}" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <label>Your toxic trait</label>
      <div class="chips" id="traits">${TRAITS.map((s) => `<button class="chip ${S.player.trait === s ? "on" : ""}" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <div class="rules"><b>How it works</b><br>❤️ You have 3 lives. Skipping someone, at any point, costs 1 life.<br>💬 Match, text her (3 questions), then meet in person.<br>💋 Kiss a human: happily ever after. Kiss a monster: she eats you. Game over.<br>🔍 Pay attention. Some of them aren't what they say they are.</div>
      <button class="btn primary" id="go">Start swiping</button>
    </div></div>`);
    ["snacks", "traits"].forEach((id) => $("#" + id).addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      [...$("#" + id).children].forEach((c) => c.classList.remove("on")); b.classList.add("on");
    }));
    $("#go").onclick = () => {
      Sfx.unlock();
      S.player.name = ($("#pname").value.trim() || "Sam").slice(0, 18);
      S.player.snack = ($("#snacks .on") || {}).dataset?.v || SNACKS[0];
      S.player.trait = ($("#traits .on") || {}).dataset?.v || TRAITS[0];
      Game.newRun();
    };
  }

  function profileHTML(d) {
    return `<div class="sect"><h4>About ${esc(d.name)}</h4><p>${esc(t(d.bio))}</p></div>
      <div class="sect">${d.prompts.map((p) => `<div class="prompt"><h5>${esc(p.q)}</h5><p>${esc(t(p.a))}</p></div>`).join("")}</div>
      <div class="sect"><h4>Photos</h4><ul class="photos">${d.photos.map((p) => `<li>${esc(t(p))}</li>`).join("")}</ul></div>
      <div class="sect"><p class="meta">💼 ${esc(t(d.job))} · 📍 ${esc(d.distance)}</p><p class="meta ${/tomorrow|3:33/.test(d.lastActive) ? "weird" : ""}">● ${esc(d.lastActive)}</p></div>`;
  }

  // STAGE 1: SWIPE
  function renderSwipe() {
    const d = cur(); S.stage = "swipe"; Scene.set("hand"); Scene.leaveCafe(); atmosphere(d);
    setScreen(`<div class="deck"><div class="card" id="card">
        <div class="pic" id="pic">${avatar(d)}<div class="stamp yes">DATE</div><div class="stamp no">SKIP</div>
          <div class="name"><b>${esc(d.name)}</b> <span>${d.age}</span><small>📍 ${esc(d.distance)} · ${esc(d.lastActive)}</small></div></div>
        ${profileHTML(d)}
        <p class="hint">Scroll to read her profile · drag the photo ← skip / date →</p>
      </div></div>
      <div class="foot"><button class="btn skip" id="skip">✕ Skip · −1 life</button><button class="btn primary" id="date">♥ Date</button></div>`);
    $("#skip").onclick = () => Game.skip();
    $("#date").onclick = () => Game.toText();
    bindSwipe($("#card"), $("#pic"));
  }

  function bindSwipe(card, handle) {
    let x0 = null, dx = 0, id = null;
    const yes = $(".stamp.yes", card), no = $(".stamp.no", card);
    handle.addEventListener("pointerdown", (e) => { x0 = e.clientX; dx = 0; id = e.pointerId; handle.setPointerCapture(id); card.classList.add("drag"); });
    handle.addEventListener("pointermove", (e) => {
      if (x0 === null) return; dx = e.clientX - x0;
      card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
      yes.style.opacity = Math.max(0, Math.min(1, dx / 90)); no.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    });
    const end = () => {
      if (x0 === null) return; x0 = null; card.classList.remove("drag");
      if (dx > 90) { card.style.transform = "translateX(140%) rotate(20deg)"; setTimeout(() => Game.toText(), 200); }
      else if (dx < -90) { card.style.transform = "translateX(-140%) rotate(-20deg)"; setTimeout(() => Game.skip(), 200); }
      else { card.style.transform = ""; yes.style.opacity = 0; no.style.opacity = 0; }
    };
    handle.addEventListener("pointerup", end); handle.addEventListener("pointercancel", end);
  }

  // STAGE 2: TEXT
  function chatHead(d, sub) {
    return `<div class="chathead"><div class="mini">${avatar(d)}</div><div class="who"><b id="hername">${esc(d.name)}</b><small>${esc(sub)}</small></div>
      <button class="link" id="prof">Profile</button></div>`;
  }
  function renderText() {
    const d = cur(); S.stage = "text"; Scene.set("text"); atmosphere(d);
    setScreen(`${chatHead(d, "You matched! 💘")}
      <div class="scroll" id="logwrap"><div class="log" id="log"></div></div>
      <div class="choices" id="choices"></div>
      <div class="foot"><button class="btn skip" id="skip">Unmatch · −1 life</button><button class="btn primary" id="meet" disabled>Meet in person →</button></div>`);
    $("#prof").onclick = () => openSheet("profile");
    $("#skip").onclick = () => Game.skip();
    $("#meet").onclick = () => Game.toMeet();
    S.chat = [];
    (async () => { S.busy = true; await herSays(d.text.opener); S.busy = false; renderChoices(); })();
  }

  function addMsg(html, cls) {
    const log = $("#log"); if (!log) return null;
    const el = document.createElement("div"); el.className = cls; el.innerHTML = html; log.appendChild(el);
    const w = $("#logwrap"); if (w) w.scrollTop = w.scrollHeight; return el;
  }
  async function typing(ms) {
    const el = addMsg("<i></i><i></i><i></i>", "typing"); await sleep(ms); el && el.remove();
  }
  // Her chat bubbles, with typing delays. Also stored in S.chat for the Phone sheet.
  async function herSays(lines) {
    const d = cur(), tok = S.token;
    for (const raw of lines) {
      if (S.token !== tok) return;
      const line = t(raw);
      await typing(Math.min(1700, 450 + line.length * 16));
      if (!$("#log") || S.token !== tok) return;
      if (line.startsWith("[voice:")) { const id = line.slice(7, -1); S.chat.push({ who: "her", voice: id }); addVoice(d, id, $("#log")); }
      else if (line.startsWith("[photo]")) { const c = line.slice(7).trim(); S.chat.push({ who: "her", photo: c }); addMsg(esc(c), "msg her photo"); }
      else { S.chat.push({ who: "her", text: line }); addMsg(esc(line), "msg her"); }
      Sfx.play("ping");
    }
  }
  function meSays(text) { S.chat.push({ who: "me", text }); addMsg(esc(text), "msg me"); Sfx.play("send"); Scene.tap(); }

  // voice notes: waveform + live captions; replay re-reads the CURRENT recording (it can change)
  function addVoice(d, id, container) {
    const vn = d.voiceNotes[id];
    const el = document.createElement("div"); el.className = "msg her voice";
    el.innerHTML = `<div class="row"><button aria-label="Play voice note">▶</button><div class="wave">${Array.from({ length: 22 }, () => `<i style="height:${30 + Math.random() * 70}%"></i>`).join("")}</div><span class="dur">${vn.label}</span></div><div class="tx"></div>`;
    container.appendChild(el);
    const go = () => playVoice(d, id, el);
    $("button", el).onclick = go;
    const w = container.closest(".scroll"); if (w) w.scrollTop = w.scrollHeight;
    return el;
  }
  function voiceLines(d, id) {
    const vn = d.voiceNotes[id]; const lines = vn.lines.slice();
    if (vn.extra && S.flags.has(vn.extra.flag)) lines.splice(vn.extra.at, 0, ...vn.extra.lines);
    return lines;
  }
  async function playVoice(d, id, el) {
    if (el.classList.contains("playing")) return;
    el.classList.add("playing"); const tx = $(".tx", el); tx.innerHTML = ""; $("button", el).textContent = "■";
    const old = $(".replay", el); old && old.remove();
    for (const raw of voiceLines(d, id)) {
      const snd = sound(raw); const div = document.createElement("div");
      if (snd) { div.className = "snd"; div.textContent = snd; }
      else if (raw.startsWith("YOU:")) { div.className = "you"; div.textContent = "🎙️ " + t(raw); caption(t(raw)); }
      else { div.textContent = "“" + t(raw) + "”"; caption(`${d.name}: ${t(raw)}`); }
      tx.appendChild(div); await sleep(1500);
    }
    el.classList.remove("playing"); $("button", el).textContent = "▶";
    const r = document.createElement("button"); r.className = "replay"; r.textContent = "↻ Replay"; r.onclick = () => playVoice(d, id, el); el.appendChild(r);
  }

  function availableQs(d) {
    const unlocked = new Set(d.text.questions.filter((q) => S.asked.has(q.id) && q.unlocks).map((q) => q.unlocks));
    return d.text.questions.filter((q) => !S.asked.has(q.id) && (!q.hidden || unlocked.has(q.id))).map((q) => ({ ...q, isNew: q.hidden }));
  }
  function questionsLeft() { return MAX_Q - S.askedCount; }

  function renderChoices() {
    const d = cur(), box = $("#choices"); if (!box) return;
    const left = questionsLeft();
    $("#meet").disabled = S.askedCount < 1 || S.busy;
    if (left <= 0) {
      box.innerHTML = `<p class="count">That's your 3 questions. Check her profile again if you like, then decide: meet her, or unmatch.</p>`;
      $("#meet").disabled = S.busy; return;
    }
    const qs = availableQs(d);
    box.innerHTML = `<p class="count">Ask ${left} more question${left > 1 ? "s" : ""}</p>
      ${qs.map((q) => `<button class="q ${q.isNew ? "new" : ""}" data-id="${q.id}">${esc(t(q.q))}</button>`).join("")}
      <form class="own" id="own"><input id="ownq" maxlength="140" placeholder="…or type your own message" autocomplete="off"/><button>Send</button></form>
      <small class="muted" style="font-size:11px">Typed messages get a live reply from ChatGPT playing ${esc(d.name)}.</small>`;
    box.querySelectorAll(".q").forEach((b) => (b.onclick = () => Game.ask(b.dataset.id)));
    $("#own").onsubmit = (e) => { e.preventDefault(); const v = $("#ownq").value.trim(); if (v) Game.askOwn(v); };
  }

  // live AI reply (ChatGPT plays her), with scripted fallback
  async function liveReply(stage, message) {
    const d = cur();
    S.history.push({ role: "user", content: message });
    const payload = { dateId: d.id, stage, message, history: S.history.slice(-12), player: S.player };
    let reply = await Bridge.askDate(payload);
    if (!reply) reply = t(d.ai.fallback[Math.floor(Math.random() * d.ai.fallback.length)]);
    reply = String(reply).replace(/\s+/g, " ").trim().slice(0, 400);
    S.history.push({ role: "assistant", content: reply });
    return reply;
  }

  // STAGE 3: MEET
  function renderMeet() {
    const d = cur(); S.stage = "meet"; Scene.set("meet"); atmosphere(d);
    const m = d.meet;
    const cls = d.id === "juniper" ? "ripple" : d.id === "priya" ? "flicker" : "";
    setScreen(`<div class="scene ${cls}" style="position:relative"><small>${esc(m.time)}</small><h2>${esc(m.place)}</h2></div>
      <div class="scroll meet" id="logwrap"><div class="log" id="log"></div></div>
      <div class="choices" id="acts"></div>
      <div class="foot"><button class="btn skip" id="skip">Leave · −1 life</button><button class="btn primary" id="move" disabled>Make your move…</button></div>`);
    $("#skip").onclick = () => Game.skip();
    $("#move").onclick = () => Game.toDecide();
    (async () => {
      S.busy = true;
      await sceneLines(m.intro);
      if (m.carry && S.asked.has(m.carry.needs)) { await sleep(700); await sceneLines([m.carry.line]); }
      S.busy = false; renderActs();
    })();
  }

  async function sceneLines(lines) {
    const d = cur(), tok = S.token;
    for (const raw of lines) {
      if (!$("#log") || S.token !== tok) return;
      const speaker = S.flags.has("swap") ? S.player.name : d.name;
      const line = t(raw), snd = sound(line);
      if (snd) addMsg(esc(snd), "sndline");
      else if (line.startsWith("~ ")) addMsg(esc(line.slice(2)), "nar");
      else if (line.startsWith("> ")) addMsg(esc(line.slice(2)), "youSay");
      else addMsg(`<b>${esc(speaker)}</b>${esc(line.replace(/^"|"$/g, ""))}`, "say");
      await sleep(snd ? 1300 : Math.min(2200, 700 + line.length * 14));
    }
  }

  function renderActs() {
    const d = cur(), m = d.meet, box = $("#acts"); if (!box) return;
    const talks = m.talk.map((x, i) => ({ ...x, id: "talk" + i })).filter((x) => !S.seen.has(x.id));
    const looks = m.investigate.filter((x) => !S.seen.has(x.id));
    box.innerHTML = `
      ${talks.length ? `<span class="sec-label">Talk</span><div class="acts">${talks.map((x) => `<button class="act talk" data-id="${x.id}">${esc(t(x.q))}</button>`).join("")}</div>` : ""}
      ${looks.length ? `<span class="sec-label">Investigate</span><div class="acts">${looks.map((x) => `<button class="act look" data-id="${x.id}">${esc(x.label)}</button>`).join("")}</div>` : ""}
      <div class="acts"><button class="act phone" id="phonebtn">Check your phone (profile + texts)</button></div>
      ${S.said < MAX_SAY ? `<form class="own" id="own"><input id="ownq" maxlength="140" placeholder="Say something to ${esc(d.name)}…" autocomplete="off"/><button>Say</button></form>` : ""}`;
    box.querySelectorAll(".act[data-id]").forEach((b) => (b.onclick = () => Game.act(b.dataset.id)));
    $("#phonebtn").onclick = () => openSheet("chat");
    const own = $("#own"); if (own) own.onsubmit = (e) => { e.preventDefault(); const v = $("#ownq").value.trim(); if (v) Game.sayOwn(v); };
    $("#move").disabled = S.busy;
  }

  // Phone sheet: her profile + full text history (voice notes replayable here)
  function openSheet(tab) {
    const d = cur(), sh = $("#sheet");
    sh.classList.remove("hidden");
    sh.innerHTML = `<div class="panel"><div class="ph"><b>${esc(d.name)}, ${d.age}</b><button id="xs" aria-label="Close">×</button></div>
      <div class="tabs"><button data-t="profile" class="${tab === "profile" ? "on" : ""}">Profile</button><button data-t="chat" class="${tab === "chat" ? "on" : ""}">Texts</button></div>
      <div class="scroll" id="sheetbody"></div></div>`;
    const body = $("#sheetbody");
    if (tab === "profile") body.innerHTML = `<div style="height:200px;overflow:hidden">${avatar(d)}</div>${profileHTML(d)}`;
    else {
      body.innerHTML = `<div class="log" id="sheetlog"></div>`; const lg = $("#sheetlog");
      if (!S.chat.length) lg.innerHTML = `<p class="muted" style="font-size:13px">No messages.</p>`;
      S.chat.forEach((m) => {
        if (m.voice) addVoice(d, m.voice, lg);
        else { const el = document.createElement("div"); el.className = m.who === "me" ? "msg me" : m.photo ? "msg her photo" : "msg her"; el.textContent = m.text || m.photo; lg.appendChild(el); }
      });
    }
    $("#xs").onclick = closeSheet; sh.onclick = (e) => { if (e.target === sh) closeSheet(); };
    sh.querySelectorAll(".tabs button").forEach((b) => (b.onclick = () => openSheet(b.dataset.t)));
  }
  function closeSheet() { const sh = $("#sheet"); sh.classList.add("hidden"); sh.innerHTML = ""; }

  // DECISION
  function renderDecide() {
    const d = cur(); S.stage = "decide"; atmosphere(d); closeSheet();
    setScreen(`<div class="decide"><div class="portrait ${d.id === "wren" ? "mirror-glitch" : ""}">${avatar(d)}</div>
      <p id="dline"></p>
      <div class="opts" id="opts"><button class="btn primary" id="kiss">💋 Kiss her</button><button class="btn skip" id="leave">Leave · −1 life</button></div>
      <button class="back" id="back">Wait. Look around a bit more.</button></div>`);
    Sfx.heart(true);
    (async () => {
      const p = $("#dline"), text = t(d.meet.decide);
      for (let i = 0; i <= text.length; i++) { if (!$("#dline")) return; p.textContent = text.slice(0, i); await sleep(26); }
      await sleep(1800);
      const o = $("#opts"); if (o) o.classList.add("show");
    })();
    $("#kiss").onclick = () => Game.kiss();
    $("#leave").onclick = () => Game.skip();
    $("#back").onclick = () => { Sfx.heart(false); Game.backToMeet(); };
  }

  // ENDINGS
  async function scare(d) {
    const fx = $("#fx"); fx.classList.remove("hidden"); fx.innerHTML = `<button class="skipfx" id="skipfx">skip ›</button>`;
    let skipped = false; $("#skipfx").onclick = () => (skipped = true);
    const wait = async (ms) => { const end = Date.now() + (FAST ? 5 : ms); while (Date.now() < end && !skipped) await sleep(50); };
    Sfx.heart(false);
    await wait(1700); // silence
    for (const raw of d.lose.scare) {
      if (skipped) break;
      const line = t(raw), snd = sound(line), el = document.createElement("div");
      el.className = "line" + (snd ? " snd" : ""); el.textContent = snd || line;
      fx.querySelectorAll(".line").forEach((x) => (x.style.opacity = ".35"));
      fx.appendChild(el); await wait(snd ? 1500 : 2300);
    }
    if (!skipped) {
      fx.querySelectorAll(".line").forEach((x) => x.remove());
      const face = document.createElement("div"); face.className = "face"; face.innerHTML = avatar(d, "dead"); fx.appendChild(face);
      await wait(1200); Sfx.play("sting"); fx.classList.add("flash"); face.classList.add("show"); caption("[a sharp, wet scream of static]");
      await wait(2600);
    }
    fx.classList.add("hidden"); fx.classList.remove("flash"); fx.innerHTML = "";
  }

  function renderWin(d) {
    S.stage = "end"; Scene.set("hand"); Scene.leaveCafe(); atmosphere(null); Sfx.heart(false); Sfx.play("win");
    setScreen(`<div class="scroll end win"><div class="end win">
      <p class="muted" style="font-size:12px;letter-spacing:1px;text-transform:uppercase">💍 It's a match. Forever.</p>
      <div class="portrait">${avatar(d)}</div>
      <h2>${esc(d.win.title)}</h2><p>${esc(t(d.win.text))}</p>
      <div class="clues" style="background:#f3fff6;border-color:#c8f0d4"><h4 style="color:#1e8a46">She was human</h4><ul><li>${esc(t(d.reveal))}</li></ul></div>
      <button class="btn primary" id="again">Play again (new lineup)</button></div></div>`);
    $("#again").onclick = () => Game.newRun();
  }
  function renderEaten(d) {
    S.stage = "end"; Scene.set("hand"); Scene.leaveCafe(); atmosphere(null);
    setScreen(`<div class="scroll end dead" style="background:#0c0a0e"><div class="end dead">
      <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#7a6f80">Last seen: with ${esc(d.name)}</p>
      <h2>${esc(d.lose.title)}</h2>
      <p>${esc(d.name)} was never human. ${esc(t(d.kind))}.</p>
      <div class="clues"><h4>What you missed</h4><ul>${d.lose.clues.map((c) => `<li>${esc(t(c))}</li>`).join("")}</ul></div>
      <button class="btn primary" id="again">Try again (new lineup)</button></div></div>`);
    $("#again").onclick = () => Game.newRun();
  }
  function renderAlone() {
    S.stage = "end"; Scene.set("hand"); Scene.leaveCafe(); atmosphere(null); Sfx.heart(false); Sfx.play("lose");
    setScreen(`<div class="scroll"><div class="end">
      <h2>Out of lives. Single forever.</h2>
      <p>You walked away from everyone. Some of them would have eaten you. Some of them really, really wouldn't have.</p>
      <div class="clues"><h4>Who you left</h4><ul class="left">${S.left.map((d) => `<li><b>${esc(d.name)}</b> (${d.human ? "human 💔" : "monster 👀"}): ${esc(t(d.reveal))}</li>`).join("")}</ul></div>
      <button class="btn primary" id="again">Try again (new lineup)</button></div></div>`);
    $("#again").onclick = () => Game.newRun();
  }

  // ─────────────── rules / transitions ───────────────
  const Game = {
    S,
    newRun() {
      closeSheet(); Sfx.heart(false);
      // First three profiles: exactly 2 monsters + 1 human (a careful player can always win). Rest shuffled.
      const hum = shuffle(window.DATES.filter((d) => d.human)), mon = shuffle(window.DATES.filter((d) => !d.human));
      const first = shuffle([hum[0], mon[0], mon[1]]);
      const lineup = first.concat(shuffle(window.DATES.filter((d) => !first.includes(d))));
      Object.assign(S, { lineup, idx: 0, lives: START_LIVES, left: [], over: false });
      renderLives(); this.startDate();
    },
    startDate() {
      S.token = (S.token || 0) + 1;
      Object.assign(S, { asked: new Set(), askedCount: 0, flags: new Set(), seen: new Set(), said: 0, history: [], chat: [], busy: false });
      renderSwipe();
    },
    // Skip at ANY stage costs exactly 1 life. The 3rd skip ends the run.
    skip() {
      if (S.over || S.stage === "intro" || S.stage === "end" || S.stage === "cut") return;
      const d = cur(); Sfx.heart(false); closeSheet();
      S.lives -= 1; S.left.push(d); renderLives(true); toast("You left. −1 life 💔");
      if (S.lives <= 0) { S.over = true; Bridge.recordEnding({ outcome: "alone", dateName: d.name, human: d.human, left: S.left.map((x) => x.name) }); Bridge.askChatGPT(`I ran out of lives on Last Seen and ended up single forever. I walked away from ${S.left.map((x) => x.name).join(", ")}. Roast me gently, then invite me to try again.`); return renderAlone(); }
      S.idx = (S.idx + 1) % S.lineup.length;
      this.startDate();
    },
    async toText() {
      if (S.stage !== "swipe") return;
      const d = cur(); S.stage = "cut"; atmosphere(d);
      setScreen(`<div class="matched"><p>It's a</p><h1>Match!</h1><div class="pair"><div>${avatar(d)}</div></div><p class="muted">You and ${esc(d.name)} liked each other.</p></div>`);
      Sfx.play("win"); await sleep(1300);
      await Scene.matchCut(S.player.name, d.name, (n) => Sfx.play(n));
      renderText();
    },
    async ask(id) {
      if (S.busy || questionsLeft() <= 0) return;
      const d = cur(), q = d.text.questions.find((x) => x.id === id); if (!q) return;
      S.busy = true; S.asked.add(id); S.askedCount++; $("#choices").innerHTML = ""; $("#meet").disabled = true;
      meSays(t(q.q)); S.history.push({ role: "user", content: t(q.q) }, { role: "assistant", content: q.a.map(t).join(" ") });
      await herSays(q.a); S.busy = false; renderChoices();
    },
    async askOwn(text) {
      if (S.busy || questionsLeft() <= 0) return;
      S.busy = true; S.askedCount++; $("#choices").innerHTML = ""; $("#meet").disabled = true;
      meSays(text); const tw = addMsg("<i></i><i></i><i></i>", "typing");
      const reply = await liveReply("text", text); tw && tw.remove();
      await herSays([reply]); S.busy = false; renderChoices();
    },
    async toMeet() {
      if (S.stage !== "text" || S.busy || S.askedCount < 1) return;
      const d = cur(); S.stage = "cut"; atmosphere(d);
      await Scene.cafeCut(d.meet.place, d.meet.time, avatar(d), d.meet.glitch);
      renderMeet();
    },
    async act(id) {
      if (S.busy) return;
      const d = cur(); S.busy = true; S.seen.add(id); $("#acts").innerHTML = ""; $("#move").disabled = true;
      if (id.startsWith("talk")) { const x = d.meet.talk[+id.slice(4)]; await sceneLines(["> " + x.q]); await sceneLines(x.a.map((l) => (l.startsWith("~") ? l : "~ " + l))); }
      else { const x = d.meet.investigate.find((i) => i.id === id); if (x.flag) S.flags.add(x.flag); await sceneLines(x.lines); }
      if (d.id === "wren" && S.seen.size >= 2 && !S.flags.has("swap")) { S.flags.add("swap"); await sceneLines(["~ Her name tag on the arcade card reads " + S.player.name.toUpperCase() + ". You don't remember giving it to her."]); }
      S.busy = false; renderActs();
    },
    async sayOwn(text) {
      if (S.busy || S.said >= MAX_SAY) return;
      S.busy = true; S.said++; $("#acts").innerHTML = ""; $("#move").disabled = true;
      await sceneLines(["> " + text]);
      const reply = await liveReply("meet", text);
      await sceneLines([reply]); S.busy = false; renderActs();
    },
    toDecide() { if (S.stage === "meet" && !S.busy) renderDecide(); },
    backToMeet() {
      const d = cur(); S.stage = "meet"; atmosphere(d);
      // rebuild the meet screen without replaying the intro
      renderMeetQuiet();
    },
    // Kissing a monster ends the run immediately, even at full lives. Kissing a human wins.
    async kiss() {
      if (S.over || S.stage !== "decide") return;
      const d = cur(); S.over = true; Sfx.heart(false);
      if (d.human) {
        Bridge.recordEnding({ outcome: "win", dateName: d.name, human: true });
        Bridge.askChatGPT(`I just married ${d.name} on Last Seen! ${t(d.win.title)}. Give us a short, funny wedding toast.`);
        return renderWin(d);
      }
      Bridge.recordEnding({ outcome: "eaten", dateName: d.name, human: false, kind: d.kind, clue: t(d.lose.clues[0]) });
      await scare(d); renderEaten(d);
      Bridge.askChatGPT(`I kissed ${d.name} on Last Seen and she ate me. Stay in character as ${d.name} and send me one short, creepy text, then tell me what clue I missed.`);
    },
  };

  function renderMeetQuiet() {
    const d = cur(), m = d.meet; Scene.set("meet");
    const cls = d.id === "juniper" ? "ripple" : d.id === "priya" ? "flicker" : "";
    setScreen(`<div class="scene ${cls}" style="position:relative"><small>${esc(m.time)}</small><h2>${esc(m.place)}</h2></div>
      <div class="scroll meet" id="logwrap"><div class="log" id="log"><p class="nar">${esc(t(m.decide))}</p><p class="nar">You hesitate. Take another look around.</p></div></div>
      <div class="choices" id="acts"></div>
      <div class="foot"><button class="btn skip" id="skip">Leave · −1 life</button><button class="btn primary" id="move">Make your move…</button></div>`);
    $("#skip").onclick = () => Game.skip(); $("#move").onclick = () => Game.toDecide();
    S.busy = false; renderActs();
  }

  // ─────────────── boot ───────────────
  Scene.init();
  function fit() {
    const st = $("#stage"), full = document.body.classList.contains("full");
    const s = Math.min(1, window.innerWidth / 420, full ? window.innerHeight / 720 : 1);
    st.style.transform = s < 1 ? `scale(${s})` : ""; document.body.style.height = 720 * s + "px";
    Bridge.notifyHeight && Bridge.notifyHeight(720 * s);
  }
  window.addEventListener("resize", fit); fit();
  document.addEventListener("keydown", (e) => { if (e.target.tagName === "INPUT") Scene.tap(); });
  $("#mute").onclick = () => { const m = Sfx.toggle(); $("#mute").textContent = m ? "🔇" : "🔊"; caption(m ? "Sound off (captions stay on)" : "Sound on"); };
  if (Bridge.canFullscreen()) $("#full").onclick = () => { document.body.classList.toggle("full"); Bridge.fullscreen(); setTimeout(fit, 300); };
  else $("#full").classList.add("hidden");
  document.addEventListener("keydown", (e) => {
    if (S.stage !== "swipe" || e.target.tagName === "INPUT") return;
    if (e.key === "ArrowLeft") Game.skip(); if (e.key === "ArrowRight") Game.toText();
  });
  window.LastSeen = Game; // test hook
  tickClock(); renderIntro();
})();
