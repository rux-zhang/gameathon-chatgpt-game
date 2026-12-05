// The only file that talks to ChatGPT (window.openai) or the network.
// Outside ChatGPT (plain browser) it uses /api/chat for live replies and a mock for everything else.
(function () {
  const inChatGPT = !!(window.openai && typeof window.openai.callTool === "function");
  const log = (...a) => console.log("[bridge]", ...a);

  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);

  const Bridge = {
    inChatGPT,

    // Live in-character reply from ChatGPT/OpenAI. Returns a string, or null (caller falls back to scripted lines).
    async askDate(payload) {
      try {
        if (inChatGPT) {
          const res = await withTimeout(window.openai.callTool("date_reply", payload), 15000);
          const sc = res && (res.structuredContent || (res.result && res.result.structuredContent));
          return (sc && sc.reply) || null;
        }
        const r = await withTimeout(
          fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
          15000
        );
        if (!r.ok) return null;
        const j = await r.json();
        return j.reply || null;
      } catch (e) {
        log("askDate failed", e && e.message);
        return null;
      }
    },

    // AI voice for a voice-note line. Returns a playable URL or null.
    async speak(text, voice, style) {
      const key = voice + "|" + text; Bridge._tts = Bridge._tts || {};
      if (Bridge._tts[key]) return Bridge._tts[key];
      const p = (async () => {
        try {
          if (inChatGPT) {
            const res = await withTimeout(window.openai.callTool("voice_line", { text, voice, style }), 20000);
            const sc = res && (res.structuredContent || (res.result && res.result.structuredContent));
            return sc && sc.audio ? "data:audio/mpeg;base64," + sc.audio : null;
          }
          const r = await withTimeout(fetch("/api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, voice, style }) }), 20000);
          if (r.status !== 200) return null;
          return URL.createObjectURL(await r.blob());
        } catch (e) { log("speak failed", e && e.message); return null; }
      })();
      Bridge._tts[key] = p; return p;
    },

    // Tell the server + ChatGPT how the run ended, and let ChatGPT react in the chat.
    async recordEnding(ending) {
      if (!inChatGPT) return log("ending", ending);
      try { await window.openai.callTool("record_ending", ending); } catch (e) { log("record_ending failed", e); }
      try { window.openai.setWidgetState && window.openai.setWidgetState({ lastEnding: ending }); } catch {}
    },

    async askChatGPT(prompt) {
      if (!inChatGPT) return log("followUp", prompt);
      try { await window.openai.sendFollowUpMessage({ prompt }); } catch (e) { log("followUp failed", e); }
    },

    notifyHeight(px) { try { window.openai && window.openai.notifyIntrinsicHeight && window.openai.notifyIntrinsicHeight(Math.ceil(px)); } catch {} },
    canFullscreen() { return inChatGPT ? !!window.openai.requestDisplayMode : !!document.documentElement.requestFullscreen; },
    async fullscreen() {
      try {
        if (inChatGPT) return await window.openai.requestDisplayMode({ mode: "fullscreen" });
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch (e) { log("fullscreen failed", e); }
    },
  };
  window.Bridge = Bridge;
})();
