// Local dev: `node dev-server.js`
//   http://localhost:3000/      -> play the widget in a normal browser (mock ChatGPT)
//   http://localhost:3000/mcp   -> MCP endpoint (tunnel with ngrok to test inside ChatGPT)
const http = require("http");
const { handleHttp, widgetHtml } = require("./lib/mcp");
const PORT = process.env.PORT || 3000;

http
  .createServer((req, res) => {
    if (req.url.startsWith("/mcp")) {
      let d = "";
      req.on("data", (c) => (d += c));
      req.on("end", () => handleHttp(req, res, d));
      return;
    }
    if (req.url === "/" || req.url.startsWith("/?")) {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(widgetHtml()); // re-reads files every request, so just refresh after edits
    }
    res.writeHead(404).end("not found");
  })
  .listen(PORT, () => console.log(`Neon Rush dev server: http://localhost:${PORT}  (MCP at /mcp)`));
