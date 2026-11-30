# Kick It Healthy 3D (Babylon.js)

A first playable 3D version of the penalty quiz. The 2D prototype in `../game/` is untouched.

Play it locally: from the repo root run `python3 -m http.server 8000`, then open
http://localhost:8000/game3d/ (opening the file directly with `file://` won't work, browsers block it).

| URL | What you get |
| --- | --- |
| `game3d/` | Preview page, with little links bottom-left |
| `game3d/?wall=front` | Goal wall only, full screen, no cursor, 60s idle reset |
| `game3d/?wall=room` | Three walls side by side (4698x1080). Three cameras make a panorama, words sit on the front wall |
| `?low=1` | No shadows, no glow, fewer fans. Try this if the venue PC is slow |
| `?debug=1` | Shows frames per second bottom-right |

Keys 1 to 6 shoot at that answer, which is handy for testing on a laptop.

## How it works, in plain English

There are three files you'll touch:

- **`questions.js`** is the content: every question, the answers, which one is right, the "why" message,
  the job behind each round, and where the answer boards sit in the goal (in metres). Change words here, nothing else breaks.
- **`index.html`** is the page. The 3D scene is drawn into one `<canvas>`. Everything with words on it
  (the question, score, cards, "GOAL!") is normal HTML and CSS on top of the canvas, so you style it like any web page.
- **`game.js`** is the game. It is split into numbered sections:
  1. **SETTINGS** at the top: rounds to play, timings, camera position, keeper kit colour. Start here.
  2. **Set up**: Babylon makes an *engine* (talks to the graphics card) and a *scene* (holds everything).
     A *camera* is where the player stands. Lights make things visible; one light casts shadows.
  3. **Build the world**: the pitch, goal and net, stands, crowd, floodlights, ad boards and scoreboard.
     Everything is made from simple shapes (boxes, spheres, cylinders, flat planes) with colours or
     textures drawn on a canvas. No 3D model files are needed, so there's nothing to license.
  4. **Keeper and ball**: the keeper is a puppet made of shapes joined together (hips > body, head, arms, legs).
     Moving the hips moves the whole body; turning an arm's `rotation.z` swings it out to the side.
     `keeperDive()` works out where the hips go and how far to tip so the gloves reach the ball.
  5. **Answer targets**: one flat board per answer floating in the goal. Tapping the screen asks Babylon
     "which board is under this finger?" (that's called *picking*).
  6. **Game flow**: start card > question > shot > GOAL!/SAVED! > "why" message with a countdown ring
     > next question > job card at the end of the round > full time. Same flow as the 2D game.
  7. **Input and wall mode**: on the walls, buttons fire the moment they're touched (`pointerdown`), the cursor is
     hidden, and after 60 seconds with no touches it goes back to the start screen.

Animations use a tiny helper, `tween(seconds, t => {...})`, which calls your function every frame with `t`
going from 0 to 1. For example, the ball flies by blending its start and end positions by `t` and adding an arc.

## Easy tweaks to try

- **Play all three rounds**: in `game.js` set `roundsToPlay: 3`.
- **Keeper kit colour**: `keeperKit: "#2fd67b"`. Any hex colour.
- **Move answer boards**: change the `x`/`y` numbers in `KIH_TARGETS` in `questions.js`. The posts are at x = ±3.66, the bar at y = 2.44.
- **Camera**: `camera: { y, z, fov }`. Lower `z` (e.g. -15) stands further back; bigger `fov` sees more.
- **Ad board messages**: the `msgs` list in `buildBoards()`.
- **Crowd colours**: the `kits` list in `buildStands()`.
- **Make the game faster on a weak PC**: `?low=1`, or raise `crowdSpacing`.

Tip: open the browser console (F12) and type `KIH.SETTINGS` or `KIH.shoot(0)` to poke at the running game.
The Babylon docs (doc.babylonjs.com) and the Playground (playground.babylonjs.com) are great for trying one idea at a time.

## Swapping in real 3D models later

Shapes keep this simple and fast. When you want a proper keeper or stadium, free CC0 models from Kenney
(kenney.nl) or Poly Pizza (poly.pizza) can be loaded as `.glb` files. That needs the Babylon loaders script vendored
next to `babylon.js` and a call to `BABYLON.ImportMeshAsync("models/keeper.glb", scene)`. Keep them low-poly,
because we don't know the venue PC's graphics card yet.

## Babylon.js

`vendor/babylonjs-9.35.0/babylon.js` is an unmodified copy of Babylon.js 9.35.0 from npm (Apache 2.0 licence,
`license.md` next to it). It's kept in the repo so the game runs even if the venue has no internet, and there's
no build step: Cloudflare serves the files as they are.
