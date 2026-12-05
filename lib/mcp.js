// Zero-dependency MCP server (JSON-RPC over Streamable HTTP, stateless, JSON responses) for LAST SEEN.
// Works on Vercel (api/mcp.js) and locally (dev-server.js).
const fs = require("fs");
const path = require("path");
const { dateReply, tts, DATES } = require("./ai");

const WIDGET_URI = "ui://widget/last-seen.html";
const SERVER_INFO = { name: "last-seen", version: "2.0.0" };
const ROOT = path.join(__dirname, "..");

// ---------- widget: inline css + js into one HTML string ----------
function widgetHtml() {
  const read = (f) => fs.readFileSync(path.join(ROOT, "widget", f), "utf8");
  return read("index.html")
    .replace("/*__STYLE__*/", () => read("style.css") + "\n" + read("scene.css"))
    .replace("/*__PHOTOS__*/", () => read("photos.js"))
    .replace("/*__DATEART__*/", () => read("dateart.js"))
    .replace("/*__SCARE__*/", () => read("scare.js"))
    .replace("/*__DATES__*/", () => read("dates.js"))
    .replace("/*__BRIDGE__*/", () => read("bridge.js"))
    .replace("/*__SCENE__*/", () => read("scene.js"))
    .replace("/*__GAME__*/", () => read("game.js"));
}

// ---------- tiny in-memory stats (reset on cold start; fine for a demo) ----------
const stats = { runs: 0, wins: 0, eaten: 0, alone: 0 };
const rid = () => Math.random().toString(36).slice(2, 10);

const widgetMeta = {
  "openai/outputTemplate": WIDGET_URI,
  "openai/widgetAccessible": true,
  "openai/toolInvocation/invoking": "Finding singles near you…",
  "openai/toolInvocation/invoked": "You have new matches 💘",
};

const tools = [
  {
    name: "start_game",
    title: "Open #wifedat?",
    description:
      "Open #wifedat?, a funny-eerie horror dating game, inside the chat. The player swipes, texts and goes on dates; " +
      "some matches are human and some are monsters pretending to be human. Every date ends in a kiss: human = win, monster = eaten. Players can leave early for −1 life. " +
      "Use this whenever the user wants to play, date, or try again. Don't spoil which characters are monsters.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: widgetMeta,
  },
  {
    name: "date_reply",
    title: "Date replies in character",
    description: "Used by the #wifedat? widget to get the date's live in-character reply. Not for direct use.",
    inputSchema: {
      type: "object",
      properties: {
        dateId: { type: "string", enum: DATES.map((d) => d.id) },
        stage: { type: "string", enum: ["text", "meet"] },
        message: { type: "string" },
        history: { type: "array", items: { type: "object", properties: { role: { type: "string" }, content: { type: "string" } } } },
        player: { type: "object", properties: { name: { type: "string" }, snack: { type: "string" }, trait: { type: "string" } } },
      },
      required: ["dateId", "message"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: { "openai/widgetAccessible": true, "openai/visibility": "private" },
  },
  {
    name: "voice_line",
    title: "Speak a voice note line",
    description: "Used by the #wifedat? widget to voice a line of a character's voice note. Not for direct use.",
    inputSchema: { type: "object", properties: { text: { type: "string" }, voice: { type: "string" }, style: { type: "string" } }, required: ["text"] },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: { "openai/widgetAccessible": true, "openai/visibility": "private" },
  },
  {
    name: "record_ending",
    title: "Record how the date ended",
    description:
      "Called by the #wifedat? widget when a run ends. outcome = win (married a human), eaten (kissed a monster), or alone (ran out of lives). " +
      "Afterwards react in the chat: for 'eaten', send ONE short creepy text in character as that monster, then reveal the clue they missed; " +
      "for 'win', give a short funny wedding toast; for 'alone', roast gently. Then offer another run.",
    inputSchema: {
      type: "object",
      properties: {
        outcome: { type: "string", enum: ["win", "eaten", "alone"] },
        dateName: { type: "string" },
        human: { type: "boolean" },
        kind: { type: "string" },
        clue: { type: "string" },
        left: { type: "array", items: { type: "string" } },
      },
      required: ["outcome"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    _meta: { "openai/widgetAccessible": true },
  },
];

async function callTool(name, args = {}) {
  if (name === "start_game") {
    stats.runs++;
    return {
      content: [{ type: "text", text: "#wifedat? is open. The player is swiping now. Don't reveal who is human or a monster; wait for the ending." }],
      structuredContent: { runId: rid(), stats },
      _meta: widgetMeta,
    };
  }
  if (name === "date_reply") {
    const out = await dateReply(args);
    return { content: [{ type: "text", text: out.reply || "" }], structuredContent: out };
  }
  if (name === "voice_line") {
    const audio = await tts(args);
    return { content: [{ type: "text", text: audio ? "voiced" : "unavailable" }], structuredContent: { audio: audio || null } };
  }
  if (name === "record_ending") {
    const o = ["win", "eaten", "alone"].includes(args.outcome) ? args.outcome : "alone";
    stats[o === "win" ? "wins" : o]++;
    const who = String(args.dateName || "her").slice(0, 40);
    const text =
      o === "win" ? `The player married ${who} (human). Give a short funny wedding toast, then offer another run.`
      : o === "eaten" ? `The player kissed ${who}, who was a monster (${String(args.kind || "").slice(0, 160)}), and got eaten. Send ONE short creepy text as ${who}, then explain the missed clue: ${String(args.clue || "").slice(0, 240)}`
      : `The player ran out of lives and is single forever. They walked away from: ${(args.left || []).join(", ")}. Roast gently and offer another run.`;
    return { content: [{ type: "text", text }], structuredContent: { outcome: o, dateName: who, stats } };
  }
  throw rpcError(-32602, `Unknown tool: ${name}`);
}

// ---------- JSON-RPC ----------
function rpcError(code, message) { const e = new Error(message); e.rpc = { code, message }; return e; }

async function handleMessage(msg) {
  const { id, method, params = {} } = msg || {};
  const isNotification = id === undefined || id === null;
  try {
    let result;
    switch (method) {
      case "initialize":
        result = { protocolVersion: params.protocolVersion || "2025-06-18", capabilities: { tools: { listChanged: false }, resources: { listChanged: false } }, serverInfo: SERVER_INFO };
        break;
      case "ping": result = {}; break;
      case "tools/list": result = { tools }; break;
      case "tools/call": result = await callTool(params.name, params.arguments); break;
      case "resources/list": result = { resources: [{ uri: WIDGET_URI, name: "#wifedat?", mimeType: "text/html+skybridge" }] }; break;
      case "resources/templates/list": result = { resourceTemplates: [] }; break;
      case "resources/read":
        if (params.uri !== WIDGET_URI) throw rpcError(-32602, `Unknown resource: ${params.uri}`);
        result = { contents: [{ uri: WIDGET_URI, mimeType: "text/html+skybridge", text: widgetHtml(), _meta: { "openai/widgetPrefersBorder": true, "openai/widgetDescription": "A horror-comedy dating app game. The player is swiping and dating; don't spoil the twists." } }] };
        break;
      default:
        if (isNotification) return null;
        throw rpcError(-32601, `Method not found: ${method}`);
    }
    return isNotification ? null : { jsonrpc: "2.0", id, result };
  } catch (e) {
    if (isNotification) return null;
    return { jsonrpc: "2.0", id, error: e.rpc || { code: -32603, message: String(e.message || e) } };
  }
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS, DELETE");
}
const parse = (body) => (typeof body === "string" ? JSON.parse(body || "null") : body);

async function handleHttp(req, res, body) {
  cors(res);
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  if (req.method !== "POST") {
    res.writeHead(405, { "Content-Type": "application/json", Allow: "POST" });
    return res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Use POST" } }));
  }
  let payload;
  try { payload = parse(body); } catch {
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }));
  }
  const out = Array.isArray(payload) ? (await Promise.all(payload.map(handleMessage))).filter(Boolean) : await handleMessage(payload);
  if (!out || (Array.isArray(out) && !out.length)) return res.writeHead(202).end();
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(out));
}

// Plain JSON endpoint for the standalone web version: POST /api/chat
async function handleChat(req, res, body) {
  cors(res);
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  let args = {};
  try { args = parse(body) || {}; } catch {}
  const out = await dateReply(args);
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(out));
}

// Plain endpoint for the browser version: POST /api/tts {text, voice, style} -> audio/mpeg
async function handleTts(req, res, body) {
  cors(res);
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  let args = {}; try { args = parse(body) || {}; } catch {}
  const b64 = await tts(args);
  if (!b64) { res.writeHead(204); return res.end(); }
  res.writeHead(200, { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" });
  res.end(Buffer.from(b64, "base64"));
}

module.exports = { handleHttp, handleChat, handleTts, handleMessage, widgetHtml };
