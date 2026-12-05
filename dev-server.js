// Local dev: `node dev-server.js`   (optional: OPENAI_API_KEY=sk-... node dev-server.js for live replies)
//   http://localhost:3000/          -> play in a normal browser
//   http://localhost:3000/mcp       -> MCP endpoint (tunnel with ngrok to test inside ChatGPT)
//   http://localhost:3000/api/chat  -> live date replies for the browser version
const http = require("http");
const { handleHttp, handleChat, handleTts, widgetHtml } = require("./lib/mcp");
const PORT = process.env.PORT || 3000;

http
  .createServer((req, res) => {
    const route = (fn) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => fn(req, res, d)); };
    if (req.url.startsWith("/mcp")) return route(handleHttp);
    if (req.url.startsWith("/api/chat")) return route(handleChat);
    if (req.url.startsWith("/api/tts")) return route(handleTts);
    if (req.url === "/" || req.url.startsWith("/?")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(widgetHtml()); // re-reads files every request: just refresh after edits
    }
    res.writeHead(404).end("not found");
  })
  .listen(PORT, () => console.log(`Last Seen dev server: http://localhost:${PORT}  (MCP at /mcp)`));
