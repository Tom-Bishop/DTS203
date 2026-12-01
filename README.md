# Kick It Healthy (DTS203, Team Blue)

Static site, no build step.

- `index.html`: promotional website (B2)
- `game/index.html`: playable quiz prototype (A7 / B6)
- `game3d/`: first 3D version in Babylon.js (see `game3d/README.md`), same wall modes

The home page links to both games (hero buttons and the "Fancy a penalty?" cards). The 2D page uses the
same nav, fonts, colours and footer as the home page, and has a 2D / 3D switch at the top.

## Cloudflare Pages
- Framework preset: None
- Build command: (leave empty)
- Build output directory: `/`
- Custom domain: add it under the Pages project > Custom domains

## Running it on the touch walls
- `game/?wall=front`: goal wall only, full screen, 1 player (one 1566x1080 surface)
- `game/?wall=room`: left, front and right walls side by side, full screen, 1 or 2 players (one 4698x1080 output)
- `game/`: normal preview page with notes

Wall mode hides the page chrome and cursor, sizes text to the wall height, fires answers on the first
touch (`pointerdown`) so a quick slap or ball hit counts, and goes back to the start screen after 60s idle.
