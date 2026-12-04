# Kick It Healthy (DTS203, Team Blue)

Static site, no build step.

- `index.html`: promotional website (B2)
- `game/index.html`: the game (A7 / B6). A 2D page drawn in perspective so it looks 3D. Content in `game/questions.js`
- `game3d/`: Babylon.js 3D experiment, on hold since 4 Dec 2026 (kept, but no longer linked from the site)

Since the client meeting on 4 Dec 2026 the game is about real jobs at a football club: four jobs, left-or-right
answers, three age bands (Primary, Secondary, 16+), Squad or Home v Away, and foam-ball friendly input (a hit
anywhere on that half of the goal counts). Facilitators can skip the start screens with
`game/?age=primary|secondary|adult&mode=squad|vs` (add `&wall=room` for the walls).

## Cloudflare Pages
- Framework preset: None
- Build command: (leave empty)
- Build output directory: `/`
- Custom domain: add it under the Pages project > Custom domains

## Running it on the touch walls
- `game/?wall=front`: goal wall only, full screen, Squad mode (one 1566x1080 surface)
- `game/?wall=room`: left, front and right walls side by side, full screen, Squad or Home v Away (one 4698x1080 output)
- `game/`: normal preview page with notes

Wall mode hides the page chrome and cursor, sizes text to the wall height, fires answers on the first
touch (`pointerdown`) so a quick slap or ball hit counts, and goes back to the start screen after 60s idle.
