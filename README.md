# Neon Rush: OpenAI Gameathon (ChatGPT App)

A car-dodging racer that runs inside ChatGPT. ChatGPT designs each track (theme, speed, traffic, trash talk) and reacts to your score.

**Everyone: read `CLAUDE.md` first.** Your Claude reads it automatically.

## Join in 2 minutes
```bash
git clone https://github.com/rux-zhang/gameathon-chatgpt-game.git
cd gameathon-chatgpt-game
git checkout -b <your-branch>   # server | game | ui  (see CLAUDE.md)
node dev-server.js              # no npm install needed, zero dependencies
```
- http://localhost:3000 → play the widget in a browser (fake ChatGPT)
- http://localhost:3000/mcp → MCP endpoint

Merge into `main` small and often. Pull `main` before each chunk of work.

## Test inside ChatGPT
1. Deploy: import this repo on vercel.com (no settings needed), or run `ngrok http 3000` locally.
2. ChatGPT → Settings → Apps & Connectors → Advanced → turn on **Developer mode**.
3. Create a connector with URL `https://<your-deploy>/mcp`, no auth.
4. In a chat: "Let's race on Neon Rush, make me a snowy night track."

## Layout
```
lib/mcp.js        MCP server (tools: start_game, submit_score; widget resource)  [Person A]
api/mcp.js        Vercel entry for /mcp                                          [Person A]
api/play.js       "/" serves the game as a normal web page                       [Person A]
widget/game.js    the game itself                                                [Person B]
widget/index.html, style.css, bridge.js   UI + window.openai glue                [Person C]
dev-server.js     local server                                                   [anyone]
```
