// Kick It Healthy 3D
// A Babylon.js version of the penalty quiz. Read README.md in this folder for the tour.
//
// How the file is laid out:
//   1. SETTINGS        numbers worth tweaking
//   2. Set up          engine, scene, cameras, lights
//   3. Build the world pitch, goal, stands, crowd, floodlights, boards, scoreboard
//   4. The keeper and the ball
//   5. Answer targets  the boards in the goal you tap
//   6. Game flow       start screen, questions, shots, feedback, job card, full time
//   7. Input + wall mode
(() => {
"use strict";
const B = BABYLON;

// ============================================================ 1. SETTINGS
const params = new URLSearchParams(location.search);
const WALL = params.get("wall");                 // "front", "room" or null
const KIOSK = WALL === "front" || WALL === "room";
const LOW = params.get("low") === "1";          // ?low=1 for a slow PC

const SETTINGS = {
  roundsToPlay: 4,        // how many jobs (rounds) to play. 4 = all of them, 3 questions each.
  answerSeconds: 7,       // how long the "why" message stays before the next penalty
  jobCardSeconds: 8,      // how long the "real job" card stays up
  idleResetMs: 60000,     // wall mode: back to the start screen after 60s with no touches
  kickSeconds: 0.65,      // how long the ball takes to reach the goal
  shadows: !LOW,
  glow: !LOW,
  crowdSpacing: LOW ? 1.3 : 0.85,   // metres between fans. Bigger = fewer fans = faster
  keeperKit: "#2fd67b",   // keeper shirt colour
  sound: true,            // a made-up crowd roar on goals (no audio files needed)
  // Camera: where the player "stands". z is distance from the goal line (negative = in front).
  camera: { x: 0, y: 1.45, z: -12.5, lookY: 0.95, fov: 0.62 },
  ballSpot: -8.5,         // where the ball sits. A real penalty spot is -11, closer reads better on a wall.
  // Foam ball: a ball hit lands wherever it lands. With this on, a hit anywhere on the LEFT half of the
  // front wall answers left, and anywhere on the RIGHT half answers right, even if it misses the board.
  halfWallAnswers: true,
  teams: [ { name: "Home", colour: "#e2231a" }, { name: "Away", colour: "#2f7bf5" } ]  // head-to-head mode
};
// The facilitator can skip the start screen from the iPad: ?age=primary|secondary|adult and ?mode=squad|vs

const QS = window.KIH_QUESTIONS, ROUNDS = window.KIH_ROUNDS, TARGETS = window.KIH_TARGETS, AGES = window.KIH_AGES;
const $ = id => document.getElementById(id);
const C3 = hex => B.Color3.FromHexString(hex);

// ============================================================ 2. SET UP
const canvas = $("c");
const engine = new B.Engine(canvas, !LOW, { stencil: true }, !LOW);
const scene = new B.Scene(engine);
scene.clearColor = new B.Color4(0.03, 0.05, 0.12, 1);     // night sky
scene.fogMode = B.Scene.FOGMODE_EXP2;
scene.fogDensity = 0.006;
scene.fogColor = new B.Color3(0.03, 0.05, 0.12);
scene.ambientColor = new B.Color3(0.3, 0.3, 0.35);

// Cameras. Normally one camera fills the screen.
// In ?wall=room the canvas is three walls side by side, so we use three cameras standing in the
// same spot: one looking at the goal, one turned left, one turned right. Together they make a panorama.
const cam = SETTINGS.camera;
function makeCam(name) {
  const c = new B.UniversalCamera(name, new B.Vector3(cam.x, cam.y, cam.z), scene);
  c.setTarget(new B.Vector3(0, cam.lookY, 0));
  c.fov = cam.fov;
  c.minZ = 0.1; c.maxZ = 400;
  c.inputs.clear();                // the player doesn't steer the camera
  return c;
}
const frontCam = makeCam("front");
let cameras = [frontCam];
const baseRotY = frontCam.rotation.y;
if (WALL === "room") {
  const leftCam = makeCam("left"), rightCam = makeCam("right");
  frontCam.viewport = new B.Viewport(1 / 3, 0, 1 / 3, 1);
  leftCam.viewport = new B.Viewport(0, 0, 1 / 3, 1);
  rightCam.viewport = new B.Viewport(2 / 3, 0, 1 / 3, 1);
  cameras = [leftCam, frontCam, rightCam];
  scene.activeCameras = cameras;
  scene.cameraToUseForPointers = frontCam;
}
function aimSideCams() {
  if (WALL !== "room") return;
  // Turn each side camera by exactly the width the front camera sees, so the walls join up.
  const wallAspect = (engine.getRenderWidth() / 3) / engine.getRenderHeight();
  const hFov = 2 * Math.atan(Math.tan(frontCam.fov / 2) * wallAspect);
  cameras[0].rotation.y = frontCam.rotation.y - hFov;
  cameras[2].rotation.y = frontCam.rotation.y + hFov;
}
scene.activeCamera = frontCam;
// Narrow screens (phones held upright): keep the whole goal in view by fixing the width instead of the height.
const WALL_ASPECT = 1566 / 1080;
function fitNarrow() {
  if (WALL === "room") return;
  const aspect = engine.getRenderWidth() / engine.getRenderHeight();
  if (aspect < WALL_ASPECT) {
    frontCam.fovMode = B.Camera.FOVMODE_HORIZONTAL_FIXED;
    frontCam.fov = 2 * Math.atan(Math.tan(cam.fov / 2) * WALL_ASPECT);
  } else { frontCam.fovMode = B.Camera.FOVMODE_VERTICAL_FIXED; frontCam.fov = cam.fov; }
}
fitNarrow();

// Lights: soft light from the sky, plus one strong "floodlight" that casts shadows.
const hemi = new B.HemisphericLight("hemi", new B.Vector3(0, 1, 0), scene);
hemi.intensity = 0.55;
hemi.groundColor = new B.Color3(0.15, 0.2, 0.15);
const sun = new B.DirectionalLight("flood", new B.Vector3(-0.35, -1, 0.45), scene);
sun.position = new B.Vector3(20, 40, -30);
sun.intensity = 1.1;
let shadows = null;
if (SETTINGS.shadows) {
  shadows = new B.ShadowGenerator(1024, sun);
  shadows.usePercentageCloserFiltering = true;
  shadows.bias = 0.002;
}
let glow = null; // only the floodlight lamps glow (added in buildFloodlights)
if (SETTINGS.glow) { glow = new B.GlowLayer("glow", scene); glow.intensity = 0.8; }

// A plain coloured material. Most things in the stadium use this.
const matCache = {};
function mat(hex, opts = {}) {
  const key = hex + JSON.stringify(opts);
  if (matCache[key]) return matCache[key];
  const m = new B.StandardMaterial("m" + hex, scene);
  m.diffuseColor = C3(hex);
  m.specularColor = new B.Color3(opts.shine || 0.05, opts.shine || 0.05, opts.shine || 0.05);
  if (opts.glow) m.emissiveColor = C3(hex).scale(opts.glow);
  return (matCache[key] = m);
}
// Draw on a canvas and use it as a texture (for the pitch, boards, labels, scoreboard).
function canvasTexture(name, w, h, draw, alpha = false) {
  const t = new B.DynamicTexture(name, { width: w, height: h }, scene, true);
  t.hasAlpha = alpha;
  const ctx = t.getContext();
  draw(ctx, w, h);
  t.update();
  return t;
}

// ============================================================ 3. BUILD THE WORLD
// Units are metres. The goal line is z = 0, the pitch runs towards negative z, the stands are behind.

function buildPitch() {
  const grass = canvasTexture("grass", 1024, 1024, (ctx, w, h) => {
    const bands = 16;
    for (let i = 0; i < bands; i++) {          // mowing stripes
      ctx.fillStyle = i % 2 ? "#2f8a3c" : "#36974a";
      ctx.fillRect(0, (i * h) / bands, w, h / bands + 1);
    }
  });
  const ground = B.MeshBuilder.CreateGround("pitch", { width: 110, height: 110 }, scene);
  ground.position.z = -35;
  const gm = new B.StandardMaterial("grassMat", scene);
  gm.diffuseTexture = grass;
  gm.specularColor = B.Color3.Black();
  ground.material = gm;
  ground.receiveShadows = true;

  // White lines are thin flat boxes, merged into one mesh so they draw in one go.
  const parts = [];
  const line = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const b = B.MeshBuilder.CreateBox("l", { width: 0.12, height: 0.01, depth: len }, scene);
    b.position.set((x1 + x2) / 2, 0.006, (z1 + z2) / 2);
    b.rotation.y = Math.atan2(x2 - x1, z2 - z1);
    parts.push(b);
  };
  line(-34, 0, 34, 0);                                     // goal line
  line(-20.16, -16.5, 20.16, -16.5); line(-20.16, 0, -20.16, -16.5); line(20.16, 0, 20.16, -16.5); // penalty area
  line(-9.16, -5.5, 9.16, -5.5); line(-9.16, 0, -9.16, -5.5); line(9.16, 0, 9.16, -5.5);           // six-yard box
  line(-34, 0, -34, -60); line(34, 0, 34, -60);            // touchlines
  for (let a = -0.93; a < 0.93; a += 0.08) {               // the "D" on the edge of the box
    const x1 = Math.sin(a) * 9.15, z1 = -11 - Math.cos(a) * 9.15;
    const x2 = Math.sin(a + 0.08) * 9.15, z2 = -11 - Math.cos(a + 0.08) * 9.15;
    if (z1 < -16.5) line(x1, z1, x2, z2);
  }
  const lines = B.Mesh.MergeMeshes(parts, true);
  lines.material = mat("#f4f4f4", { glow: 0.25 });
  lines.receiveShadows = true;
  const spot = B.MeshBuilder.CreateDisc("spot", { radius: 0.15, tessellation: 20 }, scene);
  spot.rotation.x = Math.PI / 2; spot.position.set(0, 0.007, SETTINGS.ballSpot);
  spot.material = lines.material;
}

// A flat four-cornered panel through four points (used for the net).
function quad(name, p, uScale, vScale, material) {
  const m = new B.Mesh(name, scene);
  const vd = new B.VertexData();
  vd.positions = p.flatMap(v => [v.x, v.y, v.z]);
  vd.indices = [0, 1, 2, 0, 2, 3];
  vd.uvs = [0, 0, uScale, 0, uScale, vScale, 0, vScale];
  vd.normals = [];
  B.VertexData.ComputeNormals(vd.positions, vd.indices, vd.normals);
  vd.applyToMesh(m);
  m.material = material;
  return m;
}

let netNode;
function buildGoal() {
  const white = mat("#ffffff", { shine: 0.4, glow: 0.15 });
  const post = (x) => {
    const p = B.MeshBuilder.CreateCylinder("post", { height: 2.44, diameter: 0.12 }, scene);
    p.position.set(x, 1.22, 0); p.material = white; shadows?.addShadowCaster(p);
  };
  post(-3.66); post(3.66);
  const bar = B.MeshBuilder.CreateCylinder("bar", { height: 7.44, diameter: 0.12 }, scene);
  bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.44, 0); bar.material = white; shadows?.addShadowCaster(bar);

  // Net: a see-through grid texture on 4 panels (back, roof, left, right).
  const netTex = canvasTexture("net", 128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, w, h);
  }, true);
  netTex.wrapU = netTex.wrapV = B.Texture.WRAP_ADDRESSMODE;
  const nm = new B.StandardMaterial("netMat", scene);
  nm.diffuseTexture = netTex; nm.useAlphaFromDiffuseTexture = true; nm.backFaceCulling = false;
  nm.emissiveColor = new B.Color3(0.35, 0.35, 0.35); nm.specularColor = B.Color3.Black();
  netNode = new B.TransformNode("net", scene);
  const D = 1.9, top = 2.0, V = (x, y, z) => new B.Vector3(x, y, z), cells = 7; // cells per metre
  [
    quad("netBack", [V(-3.66, 0, D), V(3.66, 0, D), V(3.66, top, D), V(-3.66, top, D)], 7.32 * cells, top * cells, nm),
    quad("netRoof", [V(-3.66, 2.44, 0), V(3.66, 2.44, 0), V(3.66, top, D), V(-3.66, top, D)], 7.32 * cells, D * cells, nm),
    quad("netL", [V(-3.66, 0, 0), V(-3.66, 0, D), V(-3.66, top, D), V(-3.66, 2.44, 0)], D * cells, 2.44 * cells, nm),
    quad("netR", [V(3.66, 0, 0), V(3.66, 0, D), V(3.66, top, D), V(3.66, 2.44, 0)], D * cells, 2.44 * cells, nm)
  ].forEach(m => (m.parent = netNode));
}

// Stands: rows of steps behind the goal and down both sides, with fans on every step.
let crowdGroups = [];
function buildStands() {
  const steps = [], seats = [];
  const ROWS = 12, STEP_D = 1.1, STEP_H = 0.55;
  // behind the goal: rows run along x
  for (let i = 0; i < ROWS; i++) {
    const b = B.MeshBuilder.CreateBox("s", { width: 92, height: STEP_H * (i + 1), depth: STEP_D }, scene);
    b.position.set(0, (STEP_H * (i + 1)) / 2, 9 + i * STEP_D);
    steps.push(b);
    for (let x = -45; x <= 45; x += SETTINGS.crowdSpacing) seats.push(new B.Vector3(x + (Math.random() - 0.5) * 0.2, STEP_H * (i + 1), 9 + i * STEP_D));
  }
  // down each side: rows run along z
  for (const side of [-1, 1]) {
    for (let i = 0; i < ROWS; i++) {
      const b = B.MeshBuilder.CreateBox("s", { width: STEP_D, height: STEP_H * (i + 1), depth: 85 }, scene);
      const x = side * (40 + i * STEP_D);
      b.position.set(x, (STEP_H * (i + 1)) / 2, -34);
      steps.push(b);
      for (let z = -76; z <= 8; z += SETTINGS.crowdSpacing) seats.push(new B.Vector3(x, STEP_H * (i + 1), z + (Math.random() - 0.5) * 0.2));
    }
  }
  const stand = B.MeshBuilder.CreateBox("backWall", { width: 92, height: 14, depth: 1 }, scene);
  stand.position.set(0, 7, 9 + ROWS * STEP_D + 0.5); steps.push(stand);
  const all = B.Mesh.MergeMeshes(steps, true);
  all.material = mat("#3a3f4b");

  // Fans: one box body + one ball head each, drawn with "thin instances" (thousands of copies, one draw call).
  // They are split into 3 groups so each group can jump at a slightly different moment when they cheer.
  const kits = ["#e2231a", "#e2231a", "#ffffff", "#ffffff", "#111111", "#1d2a5c", "#ffd23f"].map(C3);
  const skins = ["#f2c79b", "#d9a477", "#a8714a", "#6e452b"].map(C3);
  for (let g = 0; g < 3; g++) {
    const node = new B.TransformNode("crowd" + g, scene);
    const body = B.MeshBuilder.CreateBox("body" + g, { width: 0.48, height: 0.62, depth: 0.34 }, scene);
    const head = B.MeshBuilder.CreateSphere("head" + g, { diameter: 0.3, segments: 4 }, scene);
    body.parent = head.parent = node;
    body.material = head.material = mat("#ffffff");
    const mine = seats.filter((_, k) => k % 3 === g);
    const bm = new Float32Array(mine.length * 16), hm = new Float32Array(mine.length * 16);
    const bc = new Float32Array(mine.length * 4), hc = new Float32Array(mine.length * 4);
    mine.forEach((p, k) => {
      B.Matrix.Translation(p.x, p.y + 0.31, p.z).copyToArray(bm, k * 16);
      B.Matrix.Translation(p.x, p.y + 0.78, p.z).copyToArray(hm, k * 16);
      const kc = kits[(Math.random() * kits.length) | 0], sc = skins[(Math.random() * skins.length) | 0];
      bc.set([kc.r, kc.g, kc.b, 1], k * 4); hc.set([sc.r, sc.g, sc.b, 1], k * 4);
    });
    body.thinInstanceSetBuffer("matrix", bm, 16, true); body.thinInstanceSetBuffer("color", bc, 4, true);
    head.thinInstanceSetBuffer("matrix", hm, 16, true); head.thinInstanceSetBuffer("color", hc, 4, true);
    body.alwaysSelectAsActiveMesh = head.alwaysSelectAsActiveMesh = true;
    crowdGroups.push(node);
  }
}

function buildFloodlights() {
  const steel = mat("#2a2e36"), lamp = mat("#fffbe6", { glow: 1.4 });
  for (const [x, z] of [[-48, -70], [48, -70], [-48, 18], [48, 18]]) {
    const pole = B.MeshBuilder.CreateCylinder("pole", { height: 34, diameterTop: 0.6, diameterBottom: 1.2 }, scene);
    pole.position.set(x, 17, z); pole.material = steel;
    const head = B.MeshBuilder.CreateBox("lamp", { width: 8, height: 3.5, depth: 0.5 }, scene);
    head.position.set(x * 0.97, 35, z * 0.97); head.material = lamp;
    head.lookAt(new B.Vector3(0, 0, -25)); // point at the pitch
    glow?.addIncludedOnlyMesh(head);
  }
}

// Advertising boards with scrolling healthy messages (no club or sponsor logos).
let boardTex;
function buildBoards() {
  const msgs = ["KICK IT HEALTHY", "THE TEAM BEHIND THE TEAM", "GROUNDSPERSON", "PHYSIO", "NUTRITIONIST", "KIT MANAGER", "WHAT JOB WILL YOU DO?"];
  boardTex = canvasTexture("boards", 2048, 128, (ctx, w, h) => {
    ctx.fillStyle = "#111"; ctx.fillRect(0, 0, w, h);
    ctx.font = "700 74px Fredoka, sans-serif"; ctx.textBaseline = "middle";
    let x = 20;
    msgs.forEach((m, i) => {
      ctx.fillStyle = i % 2 ? "#ffffff" : "#e2231a";
      ctx.fillText(m, x, h / 2 + 4);
      x += ctx.measureText(m).width + 70;
    });
  });
  boardTex.wrapU = B.Texture.WRAP_ADDRESSMODE;
  boardTex.uScale = 4;   // repeat the messages along the board so the letters are not stretched
  const bm = new B.StandardMaterial("boardMat", scene);
  bm.diffuseTexture = boardTex; bm.emissiveTexture = boardTex; bm.disableLighting = true;
  const board = (w, x, z, rotY) => {
    const p = B.MeshBuilder.CreatePlane("board", { width: w, height: 0.9 }, scene);
    p.position.set(x, 0.45, z); p.rotation.y = rotY; p.material = bm;
  };
  board(60, 0, 5.5, 0);               // behind the goal, facing the pitch
  board(70, -36, -32, -Math.PI / 2);  // left side
  board(70, 36, -32, Math.PI / 2);    // right side
}

// Big screen above the stand behind the goal.
let scoreTex;
function buildScoreboard() {
  const frame = B.MeshBuilder.CreateBox("sbFrame", { width: 13, height: 4.6, depth: 0.4 }, scene);
  frame.position.set(0, 13.5, 22.6); frame.material = mat("#16181d");
  const screen = B.MeshBuilder.CreatePlane("sb", { width: 12.4, height: 4 }, scene);
  screen.position.set(0, 13.5, 22.35);
  scoreTex = new B.DynamicTexture("sbTex", { width: 1024, height: 330 }, scene, true);
  const sm = new B.StandardMaterial("sbMat", scene);
  sm.diffuseTexture = scoreTex; sm.emissiveTexture = scoreTex; sm.disableLighting = true;
  screen.material = sm;
  drawScoreboard();
}
function drawScoreboard() {
  if (!scoreTex) return;
  const ctx = scoreTex.getContext(), w = 1024, h = 330;
  ctx.fillStyle = "#05070d"; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#e2231a"; ctx.font = "700 64px Fredoka, sans-serif"; ctx.fillText("KICK IT HEALTHY", w / 2, 62);
  ctx.fillStyle = "#fff"; ctx.font = "700 120px Fredoka, sans-serif";
  const vs = S.mode === "vs";
  ctx.fillText(vs ? `${S.score[0]}  –  ${S.score[1]}` : `${S.goals}  –  ${S.saves}`, w / 2, 185);
  ctx.font = "600 40px Inter, sans-serif"; ctx.fillStyle = "#ffd23f";
  ctx.fillText(vs ? `${SETTINGS.teams[0].name.toUpperCase()}          ${SETTINGS.teams[1].name.toUpperCase()}` : "GOALS          SAVES", w / 2, 285);
  scoreTex.update();
}

// ============================================================ 4. THE KEEPER AND THE BALL
// The keeper is built from simple shapes, joined like a puppet:
//   root (feet on the goal line) > hips > torso, head, arms (at the shoulders), legs (at the hips)
// Moving "hips" moves the whole body. Rotating "hips" tips the body over for a dive.
const keeper = {};
function buildKeeper() {
  const kit = mat(SETTINGS.keeperKit), dark = mat("#15171c"), skin = mat("#e0b08a"), glove = mat("#ff8a1f", { glow: 0.2 });
  const box = (name, w, h, d, m, parent, y) => {
    const b = B.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.material = m; b.parent = parent; b.position.y = y; shadows?.addShadowCaster(b); return b;
  };
  keeper.root = new B.TransformNode("keeper", scene);
  keeper.root.position.set(0, 0, -0.7);
  keeper.hips = new B.TransformNode("hips", scene); keeper.hips.parent = keeper.root; keeper.hips.position.y = 0.92;
  box("torso", 0.54, 0.64, 0.3, kit, keeper.hips, 0.34);
  box("shorts", 0.52, 0.24, 0.32, dark, keeper.hips, -0.02);
  const head = B.MeshBuilder.CreateSphere("khead", { diameter: 0.3, segments: 12 }, scene);
  head.parent = keeper.hips; head.position.y = 0.82; head.material = skin; shadows?.addShadowCaster(head);
  const hair = B.MeshBuilder.CreateSphere("hair", { diameter: 0.32, segments: 12, slice: 0.5 }, scene);
  hair.parent = keeper.hips; hair.position.set(0, 0.86, 0.03); hair.material = dark;
  const limb = (side, isArm) => {
    const pivot = new B.TransformNode(isArm ? "arm" : "leg", scene);
    pivot.parent = keeper.hips;
    pivot.position.set(side * (isArm ? 0.34 : 0.13), isArm ? 0.6 : -0.1, 0);
    if (isArm) {
      box("upper", 0.14, 0.6, 0.14, kit, pivot, -0.28);
      const g = B.MeshBuilder.CreateSphere("glove", { diameter: 0.2, segments: 8 }, scene);
      g.parent = pivot; g.position.y = -0.64; g.material = glove; shadows?.addShadowCaster(g);
    } else {
      box("thigh", 0.17, 0.78, 0.18, dark, pivot, -0.39);
      const boot = box("boot", 0.16, 0.1, 0.28, mat("#ffffff"), pivot, -0.8); boot.position.z = -0.05;
    }
    return pivot;
  };
  keeper.armL = limb(-1, true); keeper.armR = limb(1, true);
  keeper.legL = limb(-1, false); keeper.legR = limb(1, false);
  keeper.mode = "idle";
}
// Arm angles. rotation.z on an arm swings it out to the side. 0 = hanging down, about 3 = straight up.
function setArms(left, right) { keeper.armL.rotation.z = -left; keeper.armR.rotation.z = right; }

let ball;
function buildBall() {
  const tex = canvasTexture("ballTex", 256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#fafafa"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1a1a1a";
    for (let i = 0; i < 12; i++) {           // dark patches, roughly like a classic ball
      const x = (i % 6) * (w / 6) + (i < 6 ? 0 : w / 12), y = i < 6 ? h * 0.3 : h * 0.72;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; ctx.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); }
      ctx.fill();
    }
  });
  ball = B.MeshBuilder.CreateSphere("ball", { diameter: 0.24, segments: 16 }, scene);
  const bm = new B.StandardMaterial("ballMat", scene);
  bm.diffuseTexture = tex; bm.specularColor = new B.Color3(0.4, 0.4, 0.4);
  ball.material = bm;
  shadows?.addShadowCaster(ball);
}

// ------------------------------------------------------------ tiny animation helper
// tween(seconds, t => {...}) calls your function every frame with t going 0 -> 1, then resolves.
const ease = { out: t => 1 - Math.pow(1 - t, 3), inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), linear: t => t };
function tween(seconds, fn, easing = ease.linear) {
  return new Promise(resolve => {
    let el = 0;
    const obs = scene.onBeforeRenderObservable.add(() => {
      el += engine.getDeltaTime() / 1000;
      const t = Math.min(1, el / seconds);
      fn(easing(t), t);
      if (t >= 1) { scene.onBeforeRenderObservable.remove(obs); resolve(); }
    });
  });
}
const lerp = (a, b, t) => a + (b - a) * t;
const wait = ms => new Promise(r => setTimeout(r, ms));

// Every frame: keeper idles, the crowd cheers, boards scroll, the camera sways on the start screen.
let clock = 0, cheerUntil = 0, attract = true, shake = 0;
scene.onBeforeRenderObservable.add(() => {
  const dt = engine.getDeltaTime() / 1000; clock += dt;
  if (keeper.mode === "idle") {
    keeper.root.position.x = Math.sin(clock * 1.7) * 0.32;                 // shuffle side to side
    keeper.hips.position.y = 0.86 - Math.abs(Math.sin(clock * 3.4)) * 0.05; // little bounce, knees bent
    keeper.hips.position.x = 0; keeper.hips.rotation.z = 0;
    setArms(0.55 + Math.sin(clock * 3.4) * 0.05, 0.55 + Math.sin(clock * 3.4) * 0.05);
    keeper.legL.rotation.z = 0.12; keeper.legR.rotation.z = -0.12;
  }
  crowdGroups.forEach((g, i) => {
    g.position.y = clock < cheerUntil ? Math.max(0, Math.sin(clock * 11 + i * 2.1)) * 0.35 : 0;
  });
  if (boardTex) boardTex.uOffset = (boardTex.uOffset + dt * 0.03) % 1;
  // gentle camera drift on the start screen, a quick shake on a goal
  const sway = attract ? Math.sin(clock * 0.25) * 0.08 : 0;
  const sh = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  shake = Math.max(0, shake - dt * 0.12);
  frontCam.rotation.y = baseRotY + sway + sh;
  frontCam.position.y = cam.y + (attract ? Math.sin(clock * 0.4) * 0.15 : 0) + sh;
  aimSideCams();
  if (fpsEl) fpsEl.textContent = engine.getFps().toFixed(0) + " fps";
});

// ============================================================ 5. ANSWER TARGETS
// One board per answer, floating in the goal mouth. Each has its own little canvas texture with the answer on it.
const targets = [];
function buildTargets() {
  for (let k = 0; k < 2; k++) {
    const p = B.MeshBuilder.CreatePlane("target" + k, { width: 1, height: 1 }, scene);
    const tex = new B.DynamicTexture("tt" + k, { width: 512, height: 256 }, scene, true);
    tex.hasAlpha = true;
    const m = new B.StandardMaterial("tm" + k, scene);
    m.diffuseTexture = tex; m.emissiveTexture = tex; m.useAlphaFromDiffuseTexture = true; m.disableLighting = true;
    m.backFaceCulling = false;
    p.material = m;
    p.metadata = { answer: k, tex };
    p.isPickable = true;
    p.setEnabled(false);
    targets.push(p);
  }
}
// state: "idle", "right", "wrong" (changes the colour)
function drawTarget(k, text, state = "idle") {
  const tex = targets[k].metadata.tex, ctx = tex.getContext(), w = 512, h = 256;
  ctx.clearRect(0, 0, w, h);
  const fill = { idle: "#ffffff", right: "#1e9b4f", wrong: "#555a63" }[state];
  const ink = state === "idle" ? "#141414" : "#ffffff";
  ctx.fillStyle = fill; ctx.strokeStyle = state === "idle" ? "#e2231a" : "#ffffff"; ctx.lineWidth = 14;
  roundRect(ctx, 10, 10, w - 20, h - 20, 46); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  // shrink the text until it fits on three lines
  let size = 84, lines;
  do { ctx.font = `700 ${size}px Fredoka, sans-serif`; lines = wrap(ctx, text, w - 70); size -= 4; }
  while ((lines.length > 3 || lines.length * size * 1.1 > h - 50) && size > 26);
  lines.forEach((ln, i) => ctx.fillText(ln, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.08 + 4));
  tex.update();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function wrap(ctx, text, max) {
  const words = text.split(" "), out = []; let cur = "";
  for (const wd of words) { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > max && cur) { out.push(cur); cur = wd; } else cur = t; }
  out.push(cur); return out;
}
function layoutTargets(q) {
  const L = TARGETS;
  targets.forEach((p, k) => {
    const on = k < q.a.length;
    p.setEnabled(on);
    if (!on) return;
    const s = L.spots[k];
    p.position.set(s.x, s.y, -0.02);
    p.scaling.set(L.w, L.h, 1);
    p.renderingGroupId = 1;    // while aiming, draw the boards on top so the keeper never hides one
    drawTarget(k, q.a[k]);
  });
}

// ============================================================ 6. GAME FLOW
// mode: "squad" (everyone together) or "vs" (Home v Away take turns, like a shootout)
const S = { i: 0, goals: 0, saves: 0, busy: true, age: null, mode: null, score: [0, 0], Q: [], fresh: true, timer: 0 };
const team = () => (S.mode === "vs" ? S.i % 2 : -1);   // whose penalty it is in head-to-head

function hud() {
  const q = S.Q[S.i], r = q ? ROUNDS[q.r] : null;
  $("hRound").textContent = r ? `Job ${q.r + 1} · ${r.host}` : "Kick It Healthy";
  $("hQ").textContent = Math.min(S.i + 1, S.Q.length || 1);
  $("hQn").textContent = S.Q.length || 12;
  const T = SETTINGS.teams;
  $("hScore").innerHTML = S.mode === "vs"
    ? `${T[0].name} <b>${S.score[0]}</b> – <b>${S.score[1]}</b> ${T[1].name}`
    : `Goals <b>${S.goals}</b>`;
  drawScoreboard();
}

function resetShot() {
  ball.position.set(0, 0.12, SETTINGS.ballSpot);
  ball.rotation.set(0, 0, 0);
  keeper.mode = "idle";
  keeper.root.rotation.set(0, 0, 0);
  netNode.position.z = 0;
  $("banner").className = "banner";
  $("fb").hidden = true;
}

function showQuestion() {
  resetShot();
  attract = false;
  const q = S.Q[S.i], r = ROUNDS[q.r];
  const t = team();
  $("qKicker").textContent = (t >= 0 ? `${SETTINGS.teams[t].name} to shoot · ` : "") + `${r.host} · left or right?`;
  $("qBox").style.borderBottomColor = t >= 0 ? SETTINGS.teams[t].colour : "";
  $("qText").textContent = q.q;
  $("qBox").hidden = false;
  layoutTargets(q);
  hud();
  S.busy = false;
}

async function shoot(k) {
  if (S.busy) return;
  S.busy = true;
  const q = S.Q[S.i], ok = k === q.c;
  const spot = TARGETS.spots[k];
  targets.forEach(p => (p.renderingGroupId = 0));   // now the keeper can be in front of the boards
  sfxKick();

  // Keeper: dives at the ball if the answer is wrong (save), the wrong way if it is right (goal).
  let dive;
  if (ok) {
    const away = spot.x === 0 ? (Math.random() < 0.5 ? -1 : 1) : -Math.sign(spot.x);
    dive = { x: away * 2.6, y: 0.9 };
  } else dive = { x: spot.x, y: spot.y };
  keeperDive(dive);

  // Ball: curves up and into the target spot. A save stops it at the keeper's gloves.
  const start = ball.position.clone();
  const end = new B.Vector3(spot.x, spot.y, ok ? 0.05 : keeper.root.position.z);
  const arc = 0.6 + spot.y * 0.25;
  await tween(SETTINGS.kickSeconds, (e, t) => {
    ball.position = B.Vector3.Lerp(start, end, e);
    ball.position.y += Math.sin(Math.PI * t) * arc * (1 - e * 0.4);
    ball.rotation.x += 0.45; ball.rotation.y += 0.12;
  }, ease.out);

  if (ok) {
    // GOAL: ball hits the back of the net, the net bulges, the crowd goes up
    const inNet = new B.Vector3(spot.x * 0.95, Math.max(0.3, spot.y * 0.85), 1.75);
    const from = ball.position.clone();
    tween(0.22, e => { ball.position = B.Vector3.Lerp(from, inNet, e); netNode.position.z = Math.sin(e * Math.PI) * 0.35; })
      .then(() => tween(0.45, e => { ball.position.y = lerp(inNet.y, 0.12, e * e); }));
    S.goals++;
    if (team() >= 0) S.score[team()]++;
    cheerUntil = clock + 3.2; shake = 0.035;
    sfxCheer();
  } else {
    // SAVED: the ball bounces back out towards the edge of the box
    const from = ball.position.clone();
    const out = new B.Vector3(spot.x * 2.2 + (spot.x === 0 ? 2.5 : 0), 0.12, -5);
    tween(0.8, (e, t) => {
      ball.position.x = lerp(from.x, out.x, e); ball.position.z = lerp(from.z, out.z, e);
      ball.position.y = lerp(from.y, 0.12, e) + Math.abs(Math.sin(t * Math.PI * 2)) * 0.6 * (1 - t);
      ball.rotation.z -= 0.2;
    }, ease.out);
    S.saves++;
    sfxGroan();
  }

  // Show the result on the boards and on screen
  const bn = $("banner");
  bn.textContent = ok ? "GOAL!" : "SAVED!";
  bn.className = "banner on" + (ok ? "" : " save");
  setTimeout(() => bn.classList.remove("on"), 1800);   // get out of the way so you can see the replay
  drawTarget(k, q.a[k], ok ? "right" : "wrong");
  if (!ok) drawTarget(q.c, q.a[q.c], "right");
  hud();
  $("fbText").textContent = (ok ? "Get in! " : "Saved! ") + q.why;
  $("fb").hidden = false;
  countdown(SETTINGS.answerSeconds, next);
}

// The keeper's dive: work out where the hips need to go and which way to tip so the gloves reach the spot.
function keeperDive(target) {
  keeper.mode = "dive";
  const fromHips = keeper.hips.position.clone(), fromRootX = keeper.root.position.x;
  const reach = 1.35;                                     // hips to glove tips with arms up
  const dx = target.x, dy = target.y - 0.92;
  const lean = Math.atan2(dx, Math.max(dy + reach, 0.1)); // 0 = straight up, about ±1.5 = flat out sideways
  const hipsTo = new B.Vector3(target.x - Math.sin(lean) * reach, Math.max(0.35, target.y - Math.cos(lean) * reach), 0);
  const arms0 = [keeper.armL.rotation.z, keeper.armR.rotation.z];
  // short pause so it looks like he reacts to the kick
  setTimeout(() => {
    tween(0.42, e => {
      keeper.root.position.x = lerp(fromRootX, 0, e);
      keeper.hips.position.x = lerp(fromHips.x, hipsTo.x, e);
      keeper.hips.position.y = lerp(fromHips.y, hipsTo.y, e) + Math.sin(e * Math.PI) * 0.25;
      keeper.hips.rotation.z = lerp(0, -lean, e);         // tip the body towards the ball
      keeper.armL.rotation.z = lerp(arms0[0], -2.95, e);  // both arms straight up (above the head)
      keeper.armR.rotation.z = lerp(arms0[1], 2.95, e);
      keeper.legL.rotation.z = lerp(0.12, 0.35, e); keeper.legR.rotation.z = lerp(-0.12, -0.35, e);
    }, ease.out).then(() => {
      if (Math.abs(lean) > 0.6) // land on the grass after a big sideways dive
        tween(0.35, e => { keeper.hips.position.y = lerp(hipsTo.y, 0.3, e * e); keeper.hips.rotation.z = -lean * (1 + 0.15 * e); });
      else if (hipsTo.y > 0.95)  // jumped up: come back down to the line
        tween(0.35, e => { keeper.hips.position.y = lerp(hipsTo.y, 0.86, e * e); });
    });
  }, 140);
}

// The ring that counts down before moving on. Tapping the message skips it.
function countdown(seconds, then, ringId = "ringFg") {
  const f = $(ringId);
  if (f) {
    f.style.transition = "none"; f.style.strokeDashoffset = "0"; void f.getBoundingClientRect();
    f.style.transition = `stroke-dashoffset ${seconds}s linear`; f.style.strokeDashoffset = "113.1";
  }
  clearTimeout(S.timer);
  S.timer = setTimeout(then, seconds * 1000);
}

function next() {
  clearTimeout(S.timer);
  $("fb").hidden = true;
  const done = S.i;
  S.i++;
  const roundOver = S.i >= S.Q.length || S.Q[S.i].r !== S.Q[done].r;
  if (roundOver) jobCard(S.Q[done].r, S.i >= S.Q.length ? finale : showQuestion);
  else showQuestion();
}

function card(html) { const c = $("card"); c.innerHTML = html; c.hidden = false; return c; }

function jobCard(r, then) {
  resetShot();
  targets.forEach(p => p.setEnabled(false));
  $("qBox").hidden = true;
  const x = ROUNDS[r];
  const quote = x.quote ? `<blockquote>“${x.quote}”${x.quoteBy ? `<cite>${x.quoteBy}</cite>` : ""}</blockquote>` : "";
  const c = card(`<div class="k">Job ${r + 1} of ${SETTINGS.roundsToPlay} · meet the team behind the team</div><h2>${x.host}</h2><p>${x.job}</p>${quote}<p><b>${x.route}</b></p>
    <svg class="ring" viewBox="0 0 44 44" style="width:3em;height:3em;margin-top:.4em" aria-hidden="true"><circle cx="22" cy="22" r="18" fill="none" stroke="#eee" stroke-width="6"/><circle id="cardRing" cx="22" cy="22" r="18" fill="none" stroke="#e2231a" stroke-width="6" stroke-linecap="round" stroke-dasharray="113.1" stroke-dashoffset="0" transform="rotate(-90 22 22)"/></svg>`);
  countdown(SETTINGS.jobCardSeconds, () => { c.hidden = true; then(); }, "cardRing");
}

function finale() {
  attract = true;
  const n = S.Q.length, g = S.goals, ratio = g / n, T = SETTINGS.teams;
  let head, msg;
  if (S.mode === "vs") {
    const [a, b] = S.score;
    head = `${T[0].name} ${a} – ${b} ${T[1].name}`;
    msg = a === b ? "It's a draw! Both teams know their stuff." : `${T[a > b ? 0 : 1].name} win the shootout!`;
  } else {
    head = `${g} goal${g === 1 ? "" : "s"} out of ${n}`;
    msg = ratio >= 0.75 ? "Player of the match!" : ratio >= 0.4 ? "Solid performance!" : "Keep training, you'll get there!";
  }
  const jobs = [...new Set(S.Q.map(q => ROUNDS[q.r].host.toLowerCase()))];
  const c = card(`<div class="k">Full time</div><h2>${head}</h2><p>${msg}</p>
    <p>You just met ${jobs.length === 1 ? "a real job" : jobs.length + " real jobs"} at a football club: ${jobs.join(", ")}. Which one could you do? Ask the Foundation team how to find out more.</p>
    <div class="choices"><button class="btn" type="button" id="again">Play again</button></div>`);
  onTap(c.querySelector("#again"), restart);
}

function restart() {
  clearTimeout(S.timer);
  Object.assign(S, { i: 0, goals: 0, saves: 0, busy: true, age: null, mode: null, score: [0, 0], Q: [], fresh: true });
  resetShot();
  attract = true;
  targets.forEach(p => p.setEnabled(false));
  $("qBox").hidden = true;
  hud();
  // The facilitator can pick both from the URL (?age=secondary&mode=vs) and skip this screen.
  const pAge = params.get("age"), pMode = params.get("mode");
  if (QS[pAge] && (pMode === "squad" || pMode === "vs")) return start(pAge, pMode);
  pickAge();
}

// Start screen, step 1: who's playing? Sets how hard the questions are.
function pickAge() {
  const c = card(`<div class="k">Welcome to matchday</div><h2>Meet the team behind the team</h2>
    <p>Every question is about a real job at a football club. Kick the ball at the answer: <b>left</b> or <b>right</b>. Get it wrong and the keeper saves it!</p>
    <p>Who's playing?</p>
    <div class="choices">${AGES.map(a => `<button class="btn" type="button" data-age="${a.id}">${a.label}<small>${a.sub}</small></button>`).join("")}</div>`);
  c.querySelectorAll("[data-age]").forEach(b => onTap(b, () => pickMode(b.dataset.age)));
  if (!KIOSK) c.querySelector("button").focus();
}

// Step 2: play together, or split the room into two teams.
function pickMode(age) {
  const T = SETTINGS.teams;
  const c = card(`<div class="k">How do you want to play?</div><h2>Squad or shootout?</h2>
    <div class="choices"><button class="btn" type="button" data-mode="squad">Squad<small>Everyone together, take turns</small></button>
    <button class="btn" type="button" data-mode="vs">${T[0].name} v ${T[1].name}<small>Two teams, a penalty each</small></button></div>`);
  c.querySelectorAll("[data-mode]").forEach(b => onTap(b, () => start(age, b.dataset.mode)));
  if (!KIOSK) c.querySelector("button").focus();
}

function start(age, mode = "squad") {
  S.age = age;
  S.mode = mode;
  // a[0] is always the right answer in questions.js. Swap sides at random so it isn't always on the left.
  S.Q = QS[age].filter(q => q.r < SETTINGS.roundsToPlay).map(q => {
    const swap = Math.random() < 0.5;
    return { ...q, a: swap ? [q.a[1], q.a[0]] : [q.a[0], q.a[1]], c: swap ? 1 : 0 };
  });
  S.fresh = false;
  $("card").hidden = true;
  showQuestion();
}

// ------------------------------------------------------------ sound (generated, no files)
let actx = null;
function audio() {
  if (!SETTINGS.sound) return null;
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) { return null; }
  return actx;
}
function noise(seconds, freq, peak, attack) {
  const a = audio(); if (!a) return;
  const len = a.sampleRate * seconds, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.7;
  const g = a.createGain(); const t = a.currentTime;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  src.connect(f).connect(g).connect(a.destination); src.start();
}
function sfxKick() { noise(0.12, 180, 0.6, 0.005); }
function sfxCheer() { noise(2.8, 900, 0.35, 0.25); }
function sfxGroan() { noise(1.2, 300, 0.2, 0.15); }

// ============================================================ 7. INPUT + WALL MODE
// Touch walls send a touch or a mouse click. In wall mode buttons fire on pointerdown (the moment the wall
// feels contact), which suits a slap or a ball hit better than a full click.
function onTap(el, fn) {
  if (KIOSK) el.addEventListener("pointerdown", e => { e.preventDefault(); fn(); });
  else el.addEventListener("click", fn);
}

// Tapping the 3D scene: find which answer board (if any) is under the finger.
scene.onPointerObservable.add(info => {
  if (info.type !== B.PointerEventTypes.POINTERDOWN || S.busy) return;
  const pick = scene.pick(scene.pointerX, scene.pointerY, m => m.isEnabled() && m.metadata && m.metadata.answer !== undefined, false, frontCam);
  if (pick && pick.hit) return shoot(pick.pickedMesh.metadata.answer);
  if (!SETTINGS.halfWallAnswers || !S.Q[S.i]) return;
  // Missed the boards: use which half of the front wall was hit. In ?wall=room the front wall is the middle third.
  const w = canvas.clientWidth, x = scene.pointerX;   // both in CSS pixels
  const [lo, hi] = WALL === "room" ? [w / 3, (2 * w) / 3] : [0, w];
  if (x >= lo && x <= hi) shoot(x < (lo + hi) / 2 ? 0 : 1);
});
// Keyboard: 1 or left arrow = left answer, 2 or right arrow = right answer (handy for testing).
addEventListener("keydown", e => {
  if (!S.Q[S.i]) return;
  if (e.key === "1" || e.key === "ArrowLeft") shoot(0);
  else if (e.key === "2" || e.key === "ArrowRight") shoot(1);
});
onTap($("fb"), next);
$("restart").addEventListener("click", restart);

if (KIOSK) {
  document.body.classList.add("kiosk", "wall-" + WALL);
  addEventListener("contextmenu", e => e.preventDefault());
}
// Idle reset: on the walls, go back to the start screen after a minute with nobody playing.
let lastInput = Date.now();
["pointerdown", "keydown"].forEach(t => addEventListener(t, () => (lastInput = Date.now()), { capture: true, passive: true }));
if (KIOSK) setInterval(() => { if (!S.fresh && Date.now() - lastInput > SETTINGS.idleResetMs) restart(); }, 5000);

const fpsEl = params.get("debug") === "1" ? $("fps") : null;
if (fpsEl) fpsEl.hidden = false;

// ------------------------------------------------------------ go
async function main() {
  // wait for the Fredoka font so the canvas textures (boards, scoreboard, answers) use it
  try { await Promise.race([document.fonts.load("700 60px Fredoka"), wait(2500)]); } catch (e) { /* use fallback font */ }
  buildPitch(); buildGoal(); buildStands(); buildFloodlights(); buildBoards(); buildScoreboard();
  buildKeeper(); buildBall(); buildTargets();
  scene.getMeshByName("pitch").receiveShadows = true;
  restart();
  engine.runRenderLoop(() => scene.render());
  addEventListener("resize", () => { engine.resize(); fitNarrow(); });
  $("loading").hidden = true;
  window.KIH = { scene, engine, S, shoot, restart, start, SETTINGS }; // for poking at in the browser console
}
main();
})();
