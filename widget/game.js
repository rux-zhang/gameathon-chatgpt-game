// Owner: Person B (game branch). STARTER STUB: replace with the real game.
// Contract: read level from Bridge.onLevel(cb); on game over call Bridge.submitScore(...) then Bridge.askChatGPT(...).
(function () {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("overlay");
  const btn = document.getElementById("ov-btn");
  let level = null;

  Bridge.onLevel((lvl) => {
    level = lvl;
    document.getElementById("track").textContent = lvl.trackName || "Neon Rush";
    document.getElementById("best").textContent = lvl.best || 0;
  });

  function draw() {
    ctx.fillStyle = "#0b0b12";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ff2bd6";
    ctx.font = "16px monospace";
    ctx.fillText("game.js goes here", 100, 240);
  }
  draw();

  btn.onclick = async () => {
    overlay.classList.add("hidden");
    // Demo game-over after 1s so the full ChatGPT round trip can be tested end to end.
    setTimeout(async () => {
      const score = Math.floor(Math.random() * 1000);
      document.getElementById("score").textContent = score;
      await Bridge.submitScore({ gameId: level && level.gameId, score, coins: 0, crashedInto: "a stub" });
      await Bridge.askChatGPT(`I just scored ${score} on ${level ? level.trackName : "the track"}. React to it!`);
      overlay.classList.remove("hidden");
    }, 1000);
  };
})();
