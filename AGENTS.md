# Gameathon project: #wifedat? (ChatGPT App game)

Team project, 4-hour deadline. Several people/agents work on this repo at once.
**Pull `main` before you start. Make small commits. Don't rewrite files you weren't asked to touch.**

## What it is
A horror-comedy dating app that runs as a widget inside ChatGPT (OpenAI Apps SDK: MCP server + HTML widget).
Swipe → text (3 questions) → meet in person → the date ENDS IN A FORCED KISS (cinematic). Leave earlier = −1 life. Some matches are human, some are monsters pretending.
Kiss a human = happily ever after (win). Kiss a monster = eaten (run over, even at full lives).
ChatGPT's role: it plays the date LIVE when the player types their own message (character sheets in `widget/dates.js`),
and reacts in the chat when a run ends (creepy in-character text after being eaten, wedding toast after a win).

## Rules that must never break (tests in the README)
- 3 lives. Skip/Unmatch/Leave at ANY stage = exactly −1 life. 3rd skip ends the run.
- Swipe left = skip. Swipe right = go to texting for free.
- Kissing a monster ends the run immediately, even at full lives. Kissing a human wins.
- Lineup is shuffled each run; the first 3 profiles are always exactly 2 monsters + 1 human. Identities (`human: true/false`) are fixed.
- Every monster has 2+ discoverable clues across the 3 stages; every human has suspicious moments with findable explanations.
- Every sound has a caption. PG-13: eerie and scary, no gore, nothing sexual (ChatGPT apps must suit all audiences).

## Files
| File | What |
|---|---|
| `widget/photos.js` | the team's 8 hand-drawn character cards (base64 JPEG, originals in `art/`) |
| `widget/dates.js` | ALL content: 8 dates (4 human, 4 monster), face coords for the kiss cinematic, profiles, texts, follow-ups, meet scenes, clues, endings, AI character sheets |
| `widget/game.js` | engine: stages, lives, swipe, voice notes, scares, endings (`window.LastSeen` = test hook) |
| `widget/index.html`, `style.css` | app shell + phone-screen UI styling |
| `widget/scene.js`, `scene.css` | pure-CSS 3D presentation: phone in hand (stage 1), room cutscene with 3D character (desk → "Yes! No way!" → bed), thumb-typing view (stage 2), dreamy cafe with 3D table (stage 3), and the kiss cinematic (`Scene.kiss`: sudden monster jumpscare + newspaper, or slow human glow + trophy + sunset). Modes via `body[data-mode]` |
| `widget/bridge.js` | the ONLY file that talks to ChatGPT (`window.openai`) or the network |
| `lib/mcp.js` | zero-dependency MCP server: tools `start_game`, `date_reply`, `record_ending`; widget resource `ui://widget/last-seen.html` (internal name kept) |
| `lib/ai.js` | live date replies via OpenAI API (`OPENAI_API_KEY` env var, model `OPENAI_MODEL`, default gpt-4.1-mini), scripted fallback |
| `api/*.js` | Vercel entry points: `/mcp`, `/api/chat`, `/` (play in browser) |
| `dev-server.js` | local: `node dev-server.js` → http://localhost:3000 (`?fast=1` skips delays) |

## Adding a date
Copy one object in `widget/dates.js`. Line formats are documented at the top of that file
(`~ ` narration, `> ` you, `[snd:NAME] caption`, `[voice:ID]`, `[photo] caption`, `{name} {snack} {trait}`).
Monsters need `lose: { title, scare[], clues[] }`; humans need `win: { title, text }`. Both need `reveal` and `ai`.

## Rules for the team
- No secrets in the repo. The API key lives only in Vercel env vars.
- No npm dependencies unless truly needed.
- Widget must keep working in a plain browser at http://localhost:3000.
- Code freeze 30 min before the deadline: bug fixes only.
