// Standalone web version: live in-character replies. vercel.json routes /api/chat here automatically.
const { handleChat } = require("../lib/mcp");

module.exports = async (req, res) => {
  let body = req.body;
  if (body === undefined && req.method === "POST") {
    body = await new Promise((resolve) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => resolve(d)); });
  }
  return handleChat(req, res, body);
};
