# Memory Orbs

An interactive Three.js scene with two worlds you can fly between.

## Worlds

**Current World** — a moody, foggy island with floating orbs that glow when you hover over them and play video on click.

**Happy World** — a bright, kiddy-land island with rainbow orbs, sparkles, candy trees, lollipops, a glowing sun, and a daily quote card powered by [ZenQuotes](https://zenquotes.io).

Switching worlds triggers a 3-second camera flight animation that carries you from one island to the other.

## Features

- Procedural decorations (clouds, trees, lollipops, sky dome) built entirely in Three.js
- Smooth palette crossfade between world themes
- Orbs bounce, glow, and cycle through rainbow colors in the happy world
- Quote card fetches an inspirational quote from ZenQuotes, with a loading spinner, refresh button, and open/close toggle
- MCP server wired to ZenQuotes for use with Claude Code

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Project structure

```
src/
  three/scene.js     # All Three.js scene logic — worlds, orbs, camera flight
  App.jsx            # Root — world state, controls
  SceneCanvas.jsx    # Canvas mount + animation loop
  QuoteCard.jsx      # ZenQuotes quote card UI
  WorldToggle.jsx    # World-switcher button
api/
  quote.js           # Vercel serverless proxy for ZenQuotes (avoids CORS)
mcp-server/
  index.js           # MCP server exposing ZenQuotes tools to Claude Code
```

## Deployment

Deploys to Vercel out of the box — `api/quote.js` is picked up as a serverless function automatically.

```bash
npx vite build
```
