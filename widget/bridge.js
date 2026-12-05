// Owner: Person C (ui branch). The only file that talks to ChatGPT (window.openai).
// Outside ChatGPT (plain browser) it installs a mock so the game is testable anywhere.
(function () {
  const inChatGPT = !!window.openai;
  if (!inChatGPT) {
    window.openai = {
      toolOutput: {
        gameId: "dev", trackName: "Local Test Loop", theme: "neon", speed: 5, traffic: 5, best: 0,
        commentary: ["Lights out, rookie!", "Traffic's heavy tonight...", "Okay, okay, you can drive."],
      },
      callTool: async (name, args) => {
        console.log("[mock] callTool", name, args);
        return { structuredContent: { score: args.score, best: args.score, newRecord: true } };
      },
      sendFollowUpMessage: async (m) => console.log("[mock] followUp", m),
      setWidgetState: (s) => console.log("[mock] widgetState", s),
    };
  }

  const Bridge = {
    inChatGPT,
    // Level config from start_game. May arrive after load inside ChatGPT, hence onLevel().
    getLevel() {
      return window.openai.toolOutput || null;
    },
    onLevel(cb) {
      const lvl = Bridge.getLevel();
      if (lvl && lvl.gameId) cb(lvl);
      window.addEventListener("openai:set_globals", (e) => {
        const out = (e.detail && e.detail.globals && e.detail.globals.toolOutput) || window.openai.toolOutput;
        if (out && out.gameId) cb(out);
      });
    },
    async submitScore({ gameId, score, coins, crashedInto }) {
      let res = null;
      try {
        res = await window.openai.callTool("submit_score", { gameId, score, coins, crashedInto });
      } catch (e) {
        console.warn("submit_score failed", e);
      }
      try {
        window.openai.setWidgetState && window.openai.setWidgetState({ lastScore: score });
      } catch {}
      return (res && res.structuredContent) || null;
    },
    async askChatGPT(prompt) {
      try {
        await window.openai.sendFollowUpMessage({ prompt });
      } catch (e) {
        console.warn("followUp failed", e);
      }
    },
  };
  window.Bridge = Bridge;
})();
