# #wifedat? 💘🩸

*A horror-comedy dating app that lives inside ChatGPT.*

You want to meet your dream girl. Every profile belongs to a woman who is either human, or a monster pretending to be one.
Swipe, text, go on the date. Every date ends in a kiss: if she's human, happily ever after; if she's a monster, she eats you. Leave early (−1 life) if something feels off.
By the end of a date you should be staring at the Kiss button thinking, *"I really like her, but how did she know that?"*

- 8 hand-drawn girls (4 human, 4 monster), shuffled every run; the first three are always 2 monsters + 1 human
- Pure-CSS 3D: hold the phone, match → watch yourself cheer and flop onto your bed, thumb-type your texts, meet her in a dreamy cafe
- 3 stages per match: swipe → text (3 questions, hidden follow-ups) → meet in person (talk, investigate, check your phone)
- **ChatGPT plays the date live**: type your own message and she answers in character, keeping her secret
- Voice notes you can replay (and sometimes they change...), captioned synth audio, UI that gets wrong in subtle ways
- After a loss, the game pays off every clue you missed

## Play
- Browser: **https://gameathon-chatgpt-game.vercel.app**
- In ChatGPT (web): Plugins → **+** → Add custom MCP server → URL `https://gameathon-chatgpt-game.vercel.app/mcp`, auth None. Then say *"Open #wifedat?"*

## Run locally
```bash
git clone https://github.com/rux-zhang/gameathon-chatgpt-game.git
cd gameathon-chatgpt-game
node dev-server.js                       # zero dependencies
# OPENAI_API_KEY=sk-... node dev-server.js   # optional: live AI replies
```
Open http://localhost:3000 (add `?fast=1` to skip all delays while testing).

## Live AI replies
Set `OPENAI_API_KEY` in Vercel → Project → Settings → Environment Variables, then redeploy. Optional `OPENAI_MODEL` (default `gpt-4.1-mini`).
Without a key the game still works with scripted lines.

## Verified rules (headless browser test)
- Skipping at swipe, text, and meet each removes exactly 1 life; the 3rd skip ends the run
- Kissing a monster at full lives ends the run; kissing each human wins
- Swipe right is free, swipe left costs a life
- 2,000 shuffles: every lineup's first three were exactly 2 monsters + 1 human
- Delia's voice note: after you drop the spoon, the replay contains the spoon and your own voice
