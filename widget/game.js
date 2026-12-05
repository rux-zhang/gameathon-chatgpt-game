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
      jumpscare: () => { noise(1.6, 0.9, 0, 60, 9000); [97, 103, 146, 207, 293].forEach((f) => tone(f, 1.6, "sawtooth", 0.16, 0, -60)); tone(1800, 0.9, "square", 0.08, 0, -1500); },
      paper: () => { noise(0.5, 0.25, 0, 1500, 7000); noise(0.3, 0.18, 0.35, 2500, 8000); },
      swell: () => { [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(f, 3.2, "sine", 0.07, i * 0.12)); for (let i = 0; i < 14; i++) tone(1800 + Math.random() * 2400, 0.25, "sine", 0.04, 0.3 + i * 0.15); },
      triumph: () => { [523.3, 659.3, 784, 1046.5, 784, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.45, "triangle", 0.12, i * 0.13)); [261.6, 329.6, 392].forEach((f) => tone(f, 2.4, "sine", 0.08, 0.9)); },
      sunset: () => { [392, 493.9, 587.3, 740].forEach((f, i) => tone(f, 3.5, "sine", 0.05, i * 0.5)); },
      screech: () => { tone(2400, 1.1, "sawtooth", 0.14, 0, -1900); tone(1700, 1.0, "square", 0.08, 0.05, 900); noise(1.2, 0.6, 0, 1500, 9000); },
      step: () => { noise(0.07, 0.12, 0, 120, 900); tone(70, 0.08, "sine", 0.12); },
      creak: () => { tone(180, 0.5, "sawtooth", 0.03, 0, 60); noise(0.3, 0.05, 0, 400, 1600); },
      flop: () => { noise(0.45, 0.22, 0, 80, 700); tone(60, 0.3, "sine", 0.18); },
      cheer: () => { [392, 523, 659].forEach((f, i) => tone(f, 0.18, "triangle", 0.12, i * 0.08)); },
      win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, "triangle", 0.1, i * 0.12)); },
      lose: () => { tone(220, 0.5, "sine", 0.12, 0, -110); },
    };
    // ── background music: soft generative lo-fi (lofi) / dreamy date version (dreamy) ──
    let bgmKind = null, bgmT = null, beat = 0;
    const PROG = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 349.2]];
    function bgTick() {
      const c = ac(); if (!c || muted || !bgmKind || mus) { beat++; return; }
      const dreamy = bgmKind === "dreamy", ch = PROG[Math.floor(beat / 8) % 4];
      if (beat % 8 === 0) { ch.forEach((f) => tone(f, dreamy ? 4.2 : 3.4, dreamy ? "sine" : "triangle", dreamy ? 0.022 : 0.018)); tone(ch[0] / 2, 0.9, "sine", 0.05); }
      if (beat % 4 === 2 && !dreamy) tone(ch[0] / 2, 0.5, "sine", 0.035);
      if (!dreamy && beat % 2 === 1) noise(0.04, 0.025, 0, 6000, 12000);
      if (!dreamy && beat % 8 === 4) noise(0.12, 0.05, 0, 900, 4000);
      if (Math.random() < (dreamy ? 0.35 : 0.45)) { const n = ch[Math.floor(Math.random() * 4)] * (dreamy ? 4 : 2); tone(n, dreamy ? 0.9 : 0.35, dreamy ? "sine" : "triangle", dreamy ? 0.02 : 0.025); }
      beat++;
    }
    function bgm(kind) { bgmKind = kind; if (kind && !bgmT) bgmT = setInterval(bgTick, 430); if (!kind) { clearInterval(bgmT); bgmT = null; } }
    let mus = null;
    function music(kind) {
      const c = ac();
      if (kind === "stop" || kind === "distort") {
        if (!mus) return;
        const m = mus; mus = null;
        if (kind === "distort" && c) {
          m.osc.forEach((o) => o.frequency.exponentialRampToValueAtTime(o.frequency.value * 0.42, c.currentTime + 0.35));
          noise(0.4, 0.25, 0, 100, 1200);
          m.g.gain.setValueAtTime(m.g.gain.value, c.currentTime + 0.3); m.g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.38);
        } else if (c) m.g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.4);
        setTimeout(() => m.osc.forEach((o) => { try { o.stop(); } catch {} }), 600);
        clearInterval(m.t); return;
      }
      if (!c || muted || mus) return;
      const g = c.createGain(); g.gain.value = 0.0001; g.connect(c.destination); g.gain.linearRampToValueAtTime(0.09, c.currentTime + 1.2);
      const osc = [261.6, 329.6, 392, 493.9].map((f, i) => { const o = c.createOscillator(); o.type = i ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = (i - 1.5) * 4; o.connect(g); o.start(); return o; });
      const notes = [783.99, 659.25, 587.33, 659.25, 523.25, 587.33]; let n = 0;
      const t = setInterval(() => tone(notes[n++ % notes.length], 0.6, "sine", 0.05), 480);
      mus = { g, osc, t };
    }
    return {
      music, bgm,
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
  function avatar(d, variant = "face") {
    const P = (window.PHOTOS || {})[d.id] || { src: "", x0: 0, y0: 0, w: 1024, h: 1536 };
    if (variant === "card") return `<img class="cardimg" src="${P.src}" alt="${esc(d.name)}" draggable="false">`;
    const [e1, e2] = d.face.eyes, m = d.face.mouth;
    const ed = Math.hypot(e2[0] - e1[0], e2[1] - e1[1]);
    const bust = variant === "bust";
    const cx = (e1[0] + e2[0] + m[0]) / 3 - P.x0, cy = (e1[1] + e2[1] + m[1]) / 3 - P.y0 + (bust ? ed * 0.75 : 0);
    const w = (P.w * (bust ? 0.2 : 0.36) / ed) * 100; // eye distance as a share of the frame width
    return `<div class="facecrop" style="width:100%;height:100%"><img src="${P.src}" alt="${esc(d.name)}" draggable="false" style="width:${w.toFixed(1)}%;transform:translate(-${(cx / P.w * 100).toFixed(2)}%,-${(cy / P.h * 100).toFixed(2)}%)"></div>`;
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
    clockFrozen = d && d.id === "asha" && (S.stage === "meet" || S.stage === "decide") ? "2:47" : null;
    tickClock();
  }

  // ─────────────── screens ───────────────
  const screen = () => $("#screen");
  function setScreen(html) { screen().innerHTML = html; screen().scrollTop = 0; }

  // INTRO: build your own profile (used for callbacks)
  const SNACKS = ["pancakes", "spicy ramen", "gas station sushi", "cold pizza", "matcha + cake", "late-night tacos", "cereal at 2 AM"];
  const TRAITS = ["I reply to texts 3 days late", "I talk to my plants", "I've never finished a TV show", "I laugh at my own jokes first", "I fall in love way too fast", "I narrate my life like a movie", "I trust everyone immediately"];
  const LOOKING = ["my soulmate", "someone who won't eat me", "pure chaos", "a plus-one for a wedding", "a 10/10, no notes"];
  const VIBES = ["golden retriever", "black cat", "main character", "background NPC", "hopeless romantic"];
  function renderIntro() {
    S.stage = "intro"; Scene.set("app"); Scene.leaveCafe(); atmosphere(null); renderLives();
    setScreen(`<div class="scroll"><div class="intro">
      <h1>Find your <em>forever</em> person. #wifedat?</h1>
      <p>#wifedat? matches you with real singles near you. Probably real. Set up your profile, then start swiping.</p>
      <label for="pname">Your first name</label>
      <input id="pname" maxlength="18" placeholder="e.g. Sam" autocomplete="off" value="${esc(S.player.name)}"/>
      <label>Your go-to order</label>
      <div class="chips" id="snacks">${SNACKS.map((s) => `<button class="chip ${S.player.snack === s ? "on" : ""}" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <label>Your toxic trait</label>
      <div class="chips" id="traits">${TRAITS.map((s) => `<button class="chip ${S.player.trait === s ? "on" : ""}" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <label>Looking for</label>
      <div class="chips" id="looking">${LOOKING.map((s) => `<button class="chip ${S.player.looking === s ? "on" : ""}" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <label>Your vibe</label>
      <div class="chips" id="vibes">${VIBES.map((s) => `<button class="chip ${S.player.vibe === s ? "on" : ""}" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <button class="btn primary" id="go">Start swiping</button>
      <button class="howto" id="howto">How to play</button>
    </div></div>`);
    const showRules = () => {
      const m = document.createElement("div"); m.className = "modal";
      m.innerHTML = `<div class="mcard"><div class="audio-note">🔊 <b>Turn your sound on!</b> Music, voice notes and the scares are a big part of it. Headphones recommended.</div><h2>How to play <span>#wifedat?</span></h2>
        <ul><li>❤️ <b>3 lives.</b> Skipping someone at any point costs 1 life. Lose all 3 and you die alone.</li>
        <li>💬 <b>Match → text → date.</b> Ask her 3 questions, then meet in person.</li>
        <li>💋 <b>Every date ends in a kiss.</b> Human? Happily ever after. Monster? She eats you.</li>
        <li>🔍 <b>Look for clues</b> in her profile, texts and the date. Leave before the kiss if something feels off.</li>
        <li>✍️ Type your own messages: ChatGPT plays her live.</li></ul>
        <button class="btn primary" id="gotit">Got it, let's date</button></div>`;
      screen().appendChild(m); $("#gotit").onclick = () => { Sfx.unlock(); m.remove(); S.rulesSeen = true; };
    };
    $("#howto").onclick = showRules;
    if (!S.rulesSeen) showRules();
    ["snacks", "traits", "looking", "vibes"].forEach((id) => $("#" + id).addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      [...$("#" + id).children].forEach((c) => c.classList.remove("on")); b.classList.add("on");
    }));
    $("#go").onclick = () => {
      Sfx.unlock();
      S.player.name = ($("#pname").value.trim() || "Sam").slice(0, 18);
      S.player.snack = ($("#snacks .on") || {}).dataset?.v || SNACKS[0];
      S.player.trait = ($("#traits .on") || {}).dataset?.v || TRAITS[0];
      S.player.looking = ($("#looking .on") || {}).dataset?.v || LOOKING[0];
      S.player.vibe = ($("#vibes .on") || {}).dataset?.v || VIBES[0];
      Sfx.bgm("lofi");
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
    const d = cur(); S.stage = "swipe"; Scene.set("app"); if (S.player.name) Sfx.bgm("lofi"); Scene.leaveCafe(); atmosphere(d);
    setScreen(`<div class="deck"><div class="card" id="card">
        <div class="pic" id="pic">${avatar(d, "card")}<div class="stamp yes">DATE</div><div class="stamp no">SKIP</div>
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
    if (!FAST) voiceLines(d, id).forEach((l) => { const sp = speechOf(d, id, l); if (sp) Bridge.speak(sp.text, sp.voice, sp.style); }); // prefetch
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
  function speechOf(d, id, raw) {
    if (/^\[snd:/.test(raw)) return null;
    const vn = d.voiceNotes[id];
    if (raw.startsWith("YOU:")) return { text: raw.slice(4).trim().replace(/^"|"$/g, ""), voice: "echo", style: "A startled, nervous young man, recorded faintly from across a table." };
    return { text: raw.replace(/^"|"$/g, ""), voice: vn.voice || "shimmer", style: vn.style || "" };
  }
  function playClip(url) {
    return new Promise((res) => {
      if (!url || Sfx.muted) return res(false);
      const a = new Audio(url); let done = false; const fin = (ok) => { if (!done) { done = true; res(ok); } };
      a.onended = () => fin(true); a.onerror = () => fin(false); setTimeout(() => fin(true), 9000);
      a.play().catch(() => fin(false));
    });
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
      tx.appendChild(div);
      const sp = !snd && !FAST ? speechOf(d, id, raw) : null;
      const url = sp ? await Bridge.speak(sp.text, sp.voice, sp.style) : null;
      if (!(url && (await playClip(url)))) await sleep(1500);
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
  // STAGE 3: MEET, visual-novel style: her lines pop up in a dialogue box, choices pop up on screen
  function renderMeet() {
    const d = cur(); S.stage = "meet"; Scene.set("meet"); atmosphere(d); Sfx.bgm("dreamy");
    const m = d.meet;
    setScreen(`<div class="vn">
      <div class="log hidden-log" id="log"></div>
      <div class="vn-choices" id="acts"></div>
      <div class="vn-box" id="vnbox" role="button" tabindex="0" aria-label="Next line">
        <div class="vn-name" id="vnname"></div>
        <div class="vn-text" id="vntext"></div>
        <div class="vn-menu"><button id="vnhist">History</button><button id="phonebtn">Phone</button><button id="skip">Leave · −1 life</button><span class="vn-next" id="vnnext">▶</span></div>
      </div></div>`);
    $("#skip").onclick = (e) => { e.stopPropagation(); Game.skip(); };
    $("#phonebtn").onclick = (e) => { e.stopPropagation(); openSheet("chat"); };
    $("#vnhist").onclick = (e) => { e.stopPropagation(); openHistory(); };
    (async () => {
      S.busy = true;
      await sceneLines([`~ ${m.place} · ${m.time}`]);
      await sceneLines(m.intro);
      if (m.carry && S.asked.has(m.carry.needs)) await sceneLines([m.carry.line]);
      S.busy = false; renderActs();
    })();
  }

  // advance on tap / Enter / Space, or automatically after a while
  let advance = null;
  function waitAdvance(ms) {
    if (FAST) return Promise.resolve();
    return new Promise((res) => {
      const done = () => { clearTimeout(tm); advance = null; res(); };
      const tm = setTimeout(done, ms); advance = done;
    });
  }
  document.addEventListener("click", (e) => { if (advance && e.target.closest("#vnbox") && !e.target.closest("button")) advance(); });
  document.addEventListener("keydown", (e) => { if (advance && (e.key === "Enter" || e.key === " ") && e.target.tagName !== "INPUT") { e.preventDefault(); advance(); } });

  async function typeInto(el, text) {
    el.textContent = ""; let skip = false;
    const sk = () => (skip = true); const box = $("#vnbox"); box && box.addEventListener("click", sk, { once: true });
    for (let i = 1; i <= text.length; i++) { if (skip || FAST) { el.textContent = text; break; } el.textContent = text.slice(0, i); await sleep(18); }
    box && box.removeEventListener("click", sk);
  }

  async function sceneLines(lines) {
    const d = cur(), tok = S.token;
    for (const raw of lines) {
      if (!$("#log") || S.token !== tok) return;
      const speaker = S.flags.has("swap") ? S.player.name : d.name;
      const line = t(raw), snd = sound(line);
      let name = "", text = line, kind = "her";
      if (snd) { kind = "snd"; text = snd; addMsg(esc(snd), "sndline"); }
      else if (line.startsWith("~ ")) { kind = "nar"; text = line.slice(2); addMsg(esc(text), "nar"); }
      else if (line.startsWith("> ")) { kind = "you"; name = S.player.name || "You"; text = line.slice(2); addMsg(esc(text), "youSay"); }
      else { name = speaker; text = line.replace(/^"|"$/g, ""); addMsg(`<b>${esc(speaker)}</b>${esc(text)}`, "say"); }
      const box = $("#vnbox"); if (!box) return;
      box.className = "vn-box pop k-" + kind; void box.offsetWidth; box.classList.add("in");
      $("#vnname").textContent = name; $("#vnname").style.display = name ? "" : "none";
      $("#vnnext").style.visibility = "hidden";
      await typeInto($("#vntext"), text);
      if (S.token !== tok) return;
      $("#vnnext").style.visibility = "visible";
      await waitAdvance(snd ? 1600 : Math.min(6500, 2200 + text.length * 35));
    }
  }

  function openHistory() {
    const sh = $("#sheet"); sh.classList.remove("hidden");
    sh.innerHTML = `<div class="panel"><div class="ph"><b>History</b><button id="xs" aria-label="Close">×</button></div><div class="scroll"><div class="log">${$("#log").innerHTML}</div></div></div>`;
    $("#xs").onclick = closeSheet; sh.onclick = (e) => { if (e.target === sh) closeSheet(); };
  }

  function renderActs() {
    const d = cur(), m = d.meet, box = $("#acts"); if (!box) return;
    const talks = m.talk.map((x, i) => ({ ...x, id: "talk" + i })).filter((x) => !S.seen.has(x.id));
    const looks = m.investigate.filter((x) => !S.seen.has(x.id));
    box.innerHTML = `
      ${talks.map((x) => `<button class="act talk vn-choice" data-id="${x.id}">${esc(t(x.q))}</button>`).join("")}
      ${looks.map((x) => `<button class="act look vn-choice" data-id="${x.id}">${esc(x.label)}</button>`).join("")}
      ${S.said < MAX_SAY ? `<form class="own vn-own" id="own"><input id="ownq" maxlength="140" placeholder="Say something to ${esc(d.name)}…" autocomplete="off"/><button>Say</button></form>` : ""}
      <button class="vn-choice kiss" id="move">💋 Kiss her</button>`;
    box.classList.remove("show"); void box.offsetWidth; box.classList.add("show");
    box.querySelectorAll(".act[data-id]").forEach((b) => (b.onclick = () => Game.act(b.dataset.id)));
    $("#move").onclick = () => Game.toDecide();
    const own = $("#own"); if (own) own.onsubmit = (e) => { e.preventDefault(); const v = $("#ownq").value.trim(); if (v) Game.sayOwn(v); };
    const nb = $("#vnnext"); if (nb) nb.style.visibility = "hidden";
  }

  // Phone sheet: her profile + full text history (voice notes replayable here)
  function openSheet(tab) {
    const d = cur(), sh = $("#sheet");
    sh.classList.remove("hidden");
    sh.innerHTML = `<div class="panel"><div class="ph"><b>${esc(d.name)}, ${d.age}</b><button id="xs" aria-label="Close">×</button></div>
      <div class="tabs"><button data-t="profile" class="${tab === "profile" ? "on" : ""}">Profile</button><button data-t="chat" class="${tab === "chat" ? "on" : ""}">Texts</button></div>
      <div class="scroll" id="sheetbody"></div></div>`;
    const body = $("#sheetbody");
    if (tab === "profile") body.innerHTML = `${avatar(d, "card")}${profileHTML(d)}`;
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
    setScreen(`<div class="decide"><div class="portrait ${d.id === "yuri" ? "mirror-glitch" : ""}">${avatar(d)}</div>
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
    S.stage = "end"; Scene.set("app"); Scene.leaveCafe(); atmosphere(null); Sfx.heart(false); Sfx.play("win");
    setScreen(`<div class="scroll end win"><div class="end win">
      <p class="muted" style="font-size:12px;letter-spacing:1px;text-transform:uppercase">💍 It's a match. Forever.</p>
      <div class="portrait">${avatar(d)}</div>
      <h2>${esc(d.win.title)}</h2><p>${esc(t(d.win.text))}</p>
      <div class="clues" style="background:#f3fff6;border-color:#c8f0d4"><h4 style="color:#1e8a46">She was human</h4><ul><li>${esc(t(d.reveal))}</li></ul></div>
      <button class="btn primary" id="again">Play again (new lineup)</button></div></div>`);
    $("#again").onclick = () => Game.newRun();
  }
  function renderEaten(d) {
    S.stage = "end"; Scene.set("app"); Scene.leaveCafe(); atmosphere(null);
    setScreen(`<div class="scroll end dead" style="background:#0c0a0e"><div class="end dead">
      <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#7a6f80">Last seen: with ${esc(d.name)}</p>
      <h2>${esc(d.lose.title)}</h2>
      <p>${esc(d.name)} was never human. ${esc(t(d.kind))}.</p>
      <div class="clues"><h4>What you missed</h4><ul>${d.lose.clues.map((c) => `<li>${esc(t(c))}</li>`).join("")}</ul></div>
      <button class="btn primary" id="again">Try again (new lineup)</button></div></div>`);
    $("#again").onclick = () => Game.newRun();
  }
  function renderAlone() {
    S.stage = "end"; Scene.set("app"); Scene.leaveCafe(); atmosphere(null); Sfx.heart(false); Sfx.play("lose");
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
      if (S.lives <= 0) { S.over = true; Bridge.recordEnding({ outcome: "alone", dateName: d.name, human: d.human, left: S.left.map((x) => x.name) }); Bridge.askChatGPT(`I ran out of lives on #wifedat? and ended up single forever. I walked away from ${S.left.map((x) => x.name).join(", ")}. Roast me gently, then invite me to try again.`); return renderAlone(); }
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
      await Scene.cafeCut(d.meet.place, d.meet.time, avatar(d, "bust"), d.meet.glitch, (window.DATE_ART || {})[d.id]);
      renderMeet();
    },
    async act(id) {
      if (S.busy) return;
      const d = cur(); S.busy = true; S.seen.add(id); $("#acts").innerHTML = "";
      if (id.startsWith("talk")) { const x = d.meet.talk[+id.slice(4)]; await sceneLines(["> " + x.q]); await sceneLines(x.a.map((l) => (/^"[^"]+"$/.test(l) ? l : l.startsWith("~") ? l : "~ " + l))); }
      else { const x = d.meet.investigate.find((i) => i.id === id); if (x.flag) S.flags.add(x.flag); await sceneLines(x.lines); }
      if (d.id === "yuri" && S.seen.size >= 2 && !S.flags.has("swap")) { S.flags.add("swap"); await sceneLines(["~ Her teacup has a name painted on it: " + S.player.name.toUpperCase() + ". It's your cup. From your kitchen."]); }
      S.busy = false; renderActs();
    },
    async sayOwn(text) {
      if (S.busy || S.said >= MAX_SAY) return;
      S.busy = true; S.said++; $("#acts").innerHTML = "";
      await sceneLines(["> " + text]);
      const reply = await liveReply("meet", text);
      await sceneLines([reply]); S.busy = false; renderActs();
    },
    toDecide() { if (S.stage === "meet" && !S.busy) { S.stage = "decide"; this.kiss(); } },
    backToMeet() {
      const d = cur(); S.stage = "meet"; atmosphere(d);
      // rebuild the meet screen without replaying the intro
      renderMeetQuiet();
    },
    // Kissing a monster ends the run immediately, even at full lives. Kissing a human wins.
    async kiss() {
      if (S.over || S.stage !== "decide") return;
      const d = cur(); S.over = true; Sfx.heart(false); closeSheet(); Sfx.bgm(null);
      await Scene.kiss({ d, photo: (window.PHOTOS || {})[d.id], human: d.human, playerName: S.player.name, sfx: Sfx });
      Sfx.bgm("lofi");
      if (d.human) {
        Bridge.recordEnding({ outcome: "win", dateName: d.name, human: true });
        Bridge.askChatGPT(`I just married ${d.name} on #wifedat?! ${t(d.win.title)}. Give us a short, funny wedding toast.`);
        return renderWin(d);
      }
      Bridge.recordEnding({ outcome: "eaten", dateName: d.name, human: false, kind: d.kind, clue: t(d.lose.clues[0]) });
      renderEaten(d);
      Bridge.askChatGPT(`I kissed ${d.name} on #wifedat? and she ate me. Stay in character as ${d.name} and send me one short, creepy text, then tell me what clue I missed.`);
    },
  };

  function renderMeetQuiet() {
    const d = cur(), m = d.meet; Scene.set("meet");
    const cls = d.id === "naomi" ? "ripple" : d.id === "haneul" ? "flicker" : "";
    setScreen(`<div class="scene ${cls}" style="position:relative"><small>${esc(m.time)}</small><h2>${esc(m.place)}</h2></div>
      <div class="scroll meet" id="logwrap"><div class="log" id="log"><p class="nar">${esc(t(m.decide))}</p><p class="nar">You hesitate. Take another look around.</p></div></div>
      <div class="choices" id="acts"></div>
      <div class="foot"><button class="btn skip" id="skip">Leave · −1 life</button><button class="btn primary" id="move">💋 Kiss her</button></div>`);
    $("#skip").onclick = () => Game.skip(); $("#move").onclick = () => Game.toDecide();
    S.busy = false; renderActs();
  }

  // ─────────────── boot ───────────────
  Scene.init();
  if (window.SCARE && window.SCARE.holdphone) document.body.classList.add("has-hold");
  function fit() {
    const st = $("#stage"), full = document.body.classList.contains("full");
    // Fill the screen: in a browser (or ChatGPT fullscreen) scale to the whole window; inline in ChatGPT, scale to the width.
    const s = Bridge.inChatGPT && !full ? Math.min(1.25, window.innerWidth / 420) : Math.min(window.innerWidth / 420, window.innerHeight / 720);
    st.style.transform = `scale(${s})`; document.body.style.height = (Bridge.inChatGPT && !full ? 720 * s : window.innerHeight) + "px";
    document.body.classList.toggle("bigscreen", !Bridge.inChatGPT || full);
    Bridge.notifyHeight && Bridge.notifyHeight(720 * s);
  }
  window.addEventListener("resize", fit); fit();
  window.addEventListener("scroll", () => { if (window.scrollY || window.scrollX) window.scrollTo(0, 0); });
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
