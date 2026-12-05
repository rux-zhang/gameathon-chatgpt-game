// Vercel serverless entry. vercel.json rewrites /mcp -> /api/mcp
const { handleHttp } = require("../lib/mcp");

module.exports = async (req, res) => {
  let body = req.body;
  if (body === undefined && req.method === "POST") {
    body = await new Promise((resolve) => {
      let d = "";
      req.on("data", (c) => (d += c));
      req.on("end", () => resolve(d));
    });
  }
  return handleHttp(req, res, body);
};
