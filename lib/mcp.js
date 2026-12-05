// Zero-dependency MCP server (JSON-RPC over Streamable HTTP, stateless, JSON responses).
// Owner: Person A (server branch). Works on Vercel (api/mcp.js) and locally (dev-server.js).
const fs = require("fs");
const path = require("path");

const WIDGET_URI = "ui://widget/game.html";
const SERVER_INFO = { name: "neon-rush", version: "1.0.0" };
const ROOT = path.join(__dirname, "..");

// ---------- widget: inline css + js into one HTML string ----------
function widgetHtml() {
  const read = (f) => fs.readFileSync(path.join(ROOT, "widget", f), "utf8");
  return read("index.html")
    .replace("/*__STYLE__*/", () => read("style.css"))
    .replace("/*__BRIDGE__*/", () => read("bridge.js"))
    .replace("/*__GAME__*/", () => read("game.js"));
}

// ---------- in-memory game state (resets on cold start; fine for a demo) ----------
const games = new Map();
let globalBest = 0;
const THEMES = ["neon", "desert", "snow", "night", "retro"];
const rid = () => Math.random().toString(36).slice(2, 10);
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

// ---------- tools ----------
const widgetMeta = {
  "openai/outputTemplate": WIDGET_URI,
  "openai/widgetAccessible": true,
  "openai/toolInvocation/invoking": "Building your track…",
  "openai/toolInvocation/invoked": "Track ready. Start your engine!",
};

const tools = [
  {
    name: "start_game",
    title: "Start a Neon Rush race",
    description:
      "Start a top-down car dodging race inside the chat. YOU are the track designer: pick a theme, " +
      "speed, traffic and write short trash-talk commentary lines that fit the user's vibe or request. " +
      "Use this whenever the user wants to play, race, or try another track. Raise difficulty after good scores.",
    inputSchema: {
      type: "object",
      properties: {
        trackName: { type: "string", description: "Fun name for the track, e.g. 'Midnight Montreal Loop'" },
        theme: { type: "string", enum: THEMES, description: "Visual theme" },
        speed: { type: "number", minimum: 1, maximum: 10, description: "Base speed 1-10 (5 = normal)" },
        traffic: { type: "number", minimum: 1, maximum: 10, description: "Traffic density 1-10" },
        commentary: {
          type: "array",
          items: { type: "string" },
          maxItems: 6,
          description: "3-6 short (<60 chars) commentator lines shown during the race",
        },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    _meta: widgetMeta,
  },
  {
    name: "submit_score",
    title: "Submit race score",
    description:
      "Record the score from a finished race. Usually called by the game widget itself. " +
      "After it returns, react to the score in character as the race commentator and offer a harder track.",
    inputSchema: {
      type: "object",
      properties: {
        gameId: { type: "string" },
        score: { type: "number", minimum: 0 },
        coins: { type: "number", minimum: 0 },
        crashedInto: { type: "string", description: "What the player crashed into" },
      },
      required: ["gameId", "score"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    _meta: { "openai/widgetAccessible": true },
  },
];

function callTool(name, args = {}) {
  if (name === "start_game") {
    const level = {
      gameId: rid(),
      trackName: String(args.trackName || "Neon Rush Circuit").slice(0, 60),
      theme: THEMES.includes(args.theme) ? args.theme : "neon",
      speed: clamp(Number(args.speed) || 5, 1, 10),
      traffic: clamp(Number(args.traffic) || 5, 1, 10),
      commentary: (Array.isArray(args.commentary) ? args.commentary : [])
        .map((s) => String(s).slice(0, 80))
        .slice(0, 6),
      seed: Math.floor(Math.random() * 1e9),
      best: globalBest,
    };
    if (!level.commentary.length)
      level.commentary = ["Lights out and away we go!", "Mind the traffic, rookie.", "Is that all you've got?"];
    games.set(level.gameId, { ...level, scores: [] });
    return {
      content: [
        {
          type: "text",
          text: `Race "${level.trackName}" is live (theme ${level.theme}, speed ${level.speed}/10, traffic ${level.traffic}/10). The user is playing it in the widget now; wait for their score.`,
        },
      ],
      structuredContent: level,
      _meta: widgetMeta,
    };
  }

  if (name === "submit_score") {
    const score = Math.max(0, Math.floor(Number(args.score) || 0));
    const g = games.get(args.gameId);
    if (g) g.scores.push(score);
    const newRecord = score > globalBest;
    if (newRecord) globalBest = score;
    const result = {
      score,
      coins: Math.floor(Number(args.coins) || 0),
      best: globalBest,
      newRecord,
      track: g ? g.trackName : "unknown track",
      crashedInto: args.crashedInto || "traffic",
    };
    return {
      content: [
        {
          type: "text",
          text:
            `Player scored ${score} on ${result.track} (crashed into ${result.crashedInto}). ` +
            (newRecord ? "NEW RECORD! " : `Record is ${globalBest}. `) +
            "React as a hype race commentator, then offer a harder track.",
        },
      ],
      structuredContent: result,
    };
  }
  throw rpcError(-32602, `Unknown tool: ${name}`);
}

// ---------- JSON-RPC ----------
function rpcError(code, message) {
  const e = new Error(message);
  e.rpc = { code, message };
  return e;
}

function handleMessage(msg) {
  const { id, method, params = {} } = msg || {};
  const isNotification = id === undefined || id === null;
  try {
    let result;
    switch (method) {
      case "initialize":
        result = {
          protocolVersion: params.protocolVersion || "2025-06-18",
          capabilities: { tools: { listChanged: false }, resources: { listChanged: false } },
          serverInfo: SERVER_INFO,
        };
        break;
      case "ping":
        result = {};
        break;
      case "tools/list":
        result = { tools };
        break;
      case "tools/call":
        result = callTool(params.name, params.arguments);
        break;
      case "resources/list":
        result = {
          resources: [{ uri: WIDGET_URI, name: "Neon Rush widget", mimeType: "text/html+skybridge" }],
        };
        break;
      case "resources/templates/list":
        result = { resourceTemplates: [] };
        break;
      case "resources/read":
        if (params.uri !== WIDGET_URI) throw rpcError(-32602, `Unknown resource: ${params.uri}`);
        result = {
          contents: [
            {
              uri: WIDGET_URI,
              mimeType: "text/html+skybridge",
              text: widgetHtml(),
              _meta: { "openai/widgetPrefersBorder": true },
            },
          ],
        };
        break;
      default:
        if (isNotification) return null; // notifications/initialized etc.
        throw rpcError(-32601, `Method not found: ${method}`);
    }
    return isNotification ? null : { jsonrpc: "2.0", id, result };
  } catch (e) {
    if (isNotification) return null;
    return { jsonrpc: "2.0", id, error: e.rpc || { code: -32603, message: String(e.message || e) } };
  }
}

// Node-style (req, res) handler. body may already be parsed (Vercel) or a string.
async function handleHttp(req, res, body) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS, DELETE");
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  if (req.method !== "POST") {
    res.writeHead(405, { "Content-Type": "application/json", Allow: "POST" });
    return res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Use POST" } }));
  }
  let payload;
  try {
    payload = typeof body === "string" ? JSON.parse(body) : body;
  } catch {
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }));
  }
  const out = Array.isArray(payload)
    ? payload.map(handleMessage).filter(Boolean)
    : handleMessage(payload);
  if (!out || (Array.isArray(out) && !out.length)) return res.writeHead(202).end();
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(out));
}

module.exports = { handleHttp, handleMessage, widgetHtml };
