# Gameathon project: Neon Rush (ChatGPT App game)

Team project, 4-hour deadline. Several people each run Claude on their own branch.
**Stay inside the files you were assigned. Never rewrite files someone else owns.**

## What we're building
A game that runs as a widget *inside ChatGPT* using the OpenAI Apps SDK (MCP server + HTML widget).
Game: top-down car dodge racer. Steer left/right, dodge traffic, grab coins, speed ramps up until you crash.
How ChatGPT is part of the game: ChatGPT designs each track (calls `start_game` with theme, speed, traffic,
trash-talk lines) and reacts to your score as a hype race commentator, then offers a harder track.

## Stack
- Zero-dependency Node MCP server (`lib/mcp.js`), JSON-RPC over HTTP POST at `/mcp`. **Don't add npm deps unless truly needed.**
- Widget = `widget/index.html` + `style.css` + `bridge.js` + `game.js`, inlined into one HTML string by the server
- Hosting: Vercel (`vercel.json`), each branch gets a preview URL. Local: `node dev-server.js`

## Ownership
| Files | Owner | Branch |
|---|---|---|
| `lib/`, `api/` | Person A (server) | `server` |
| `widget/game.js` | Person B (game) | `game` |
| `widget/index.html`, `widget/style.css`, `widget/bridge.js` | Person C (ui) | `ui` |
| `README.md`, deploy, ChatGPT testing, demo video | Person D (ship) | `main` |

## Contract (change only with the whole team's agreement)
### `start_game` → structuredContent
`{ gameId, trackName, theme: "neon"|"desert"|"snow"|"night"|"retro", speed: 1-10, traffic: 1-10, commentary: string[], seed, best }`
Tool `_meta["openai/outputTemplate"] = "ui://widget/game.html"`

### `submit_score` input
`{ gameId, score, coins?, crashedInto? }` → structuredContent `{ score, coins, best, newRecord, track, crashedInto }`

### Widget API (from bridge.js, the only file that touches window.openai)
- `Bridge.onLevel(cb)`: cb(level) when start_game output arrives
- `Bridge.submitScore({gameId, score, coins, crashedInto})` → result or null
- `Bridge.askChatGPT(prompt)`: posts a follow-up message into the chat
- In a plain browser, bridge.js installs a mock `window.openai`, so everything runs without ChatGPT.

## Rules
- Merge to `main` small and often (at least every 45 min). `git pull origin main` before each chunk.
- The widget must always work at http://localhost:3000 with the mock.
- Canvas is 360x480; keep it fitting ChatGPT's inline view. Support keyboard (←→/AD) and touch.
- No secrets in the repo. No user data collection.
- Code freeze 30 min before deadline: bug fixes only.
