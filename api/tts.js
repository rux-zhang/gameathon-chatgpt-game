// Browser version: AI-voiced voice notes. Only lines that exist in the game can be spoken.
const { handleTts } = require("../lib/mcp");

module.exports = async (req, res) => {
  let body = req.body;
  if (body === undefined && req.method === "POST") {
    body = await new Promise((resolve) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => resolve(d)); });
  }
  return handleTts(req, res, body);
};
