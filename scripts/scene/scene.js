/* The home page scene: one table, six things we make, joined by one red ribbon.
   Scrolling moves the camera along the ribbon. Bundled into public/assets/scene.js (see scripts/scene/README.md). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Vector3, CatmullRomCurve3, BufferGeometry, Float32BufferAttribute, Mesh, Group,
  MeshStandardMaterial, ShadowMaterial, PlaneGeometry, DirectionalLight, HemisphereLight, CanvasTexture,
  SRGBColorSpace, PCFSoftShadowMap, DoubleSide, BoxGeometry, PMREMGenerator,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const INK = "#191918", RED = "#e0231b", GREY = "#8b8a86", SOFT = "#ececea", FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a, b, t) => a + (b - a) * t;

// ---------- small building blocks ----------
const clay = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.62, metalness: 0 });
const dark = new MeshStandardMaterial({ color: "#1b1b1a", roughness: 0.38, metalness: 0.1 });
const paint = (c, r = 0.55) => new MeshStandardMaterial({ color: c, roughness: r });
function block(w, h, d, mat = clay, r = 0.08) {
  const m = new Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
/** A flat printed face. draw(ctx, W, H) works in units of 100 px per world unit. */
function print(w, h, r, draw, maxAniso = 8) {
  const k = 2.2, c = document.createElement("canvas"), W = w * 100, H = h * 100;
  c.width = W * k; c.height = H * k;
  const x = c.getContext("2d"); x.scale(k, k);
  x.beginPath(); x.roundRect(0, 0, W, H, r * 100); x.clip();
  draw(x, W, H);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = maxAniso;
  const m = new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7 }));
  m.receiveShadow = true;
  return m;
}
const box = (x, c, a, b, w, h, r = 6) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const text = (x, s, a, b, size, c = INK, weight = 500, align = "left") => { x.fillStyle = c; x.font = `${weight} ${size}px ${FONT}`; x.textAlign = align; x.textBaseline = "alphabetic"; x.fillText(s, a, b); };
/** Slab with a printed front. */
function card(w, h, d, r, draw, mat = clay) {
  const g = new Group(), b = block(w, h, d, mat, Math.min(r, d / 2.02)), p = print(w - 0.02, h - 0.02, r * 0.8, draw);
  p.position.z = d / 2 + 0.004; g.add(b, p);
  return g;
}

// ---------- the six things ----------
function website() {
  const g = new Group(), W = 4.3, H = 2.8;
  const page = card(W, H, 0.16, 0.12, (x, w, h) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#f3f3f1"; x.fillRect(0, 0, w, 30);
    [16, 30, 44].forEach((a) => { x.fillStyle = "#d3d3cf"; x.beginPath(); x.arc(a, 15, 4, 0, 7); x.fill(); });
    box(x, "#fff", 120, 7, 190, 16, 8); text(x, "yourbusiness.com", 215, 19, 10, GREY, 500, "center");
    text(x, "Home", 262, 56, 10, GREY); text(x, "Shop", 304, 56, 10, GREY); text(x, "Contact", 344, 56, 10, GREY);
  });
  page.position.y = H / 2; g.add(page);
  const head = print(2.15, 0.95, 0.02, (x) => { text(x, "Hello,", 0, 40, 42, INK, 650); text(x, "we’re open.", 0, 84, 36, INK, 650); });
  const pic = card(1.65, 1.6, 0.1, 0.1, (x, w, h) => {
    x.fillStyle = "#f6c945"; x.fillRect(0, 0, w, h); x.fillStyle = "#2f62d9"; x.beginPath(); x.arc(w * 0.62, h * 0.78, 74, 0, 7); x.fill();
    x.fillStyle = "#fff"; x.beginPath(); x.arc(w * 0.3, h * 0.32, 22, 0, 7); x.fill();
  });
  const btn = card(1.15, 0.36, 0.1, 0.09, (x, w, h) => { x.fillStyle = RED; x.fillRect(0, 0, w, h); text(x, "Get in touch", w / 2, 23, 14, "#fff", 600, "center"); }, paint(RED));
  const row = card(1.7, 0.42, 0.07, 0.06, (x, w, h) => { x.fillStyle = "#f3f3f1"; x.fillRect(0, 0, w, h); box(x, "#d9d9d5", 12, 12, 90, 7, 3); box(x, "#e4e4e0", 12, 25, 130, 6, 3); });
  const parts = [[head, -0.88, 1.72, 0.1, 0.9], [pic, 1.1, 1.28, 0.14, 1.5], [btn, -1.37, 1.02, 0.14, 2.1], [row, -1.1, 0.48, 0.12, 1.2]];
  parts.forEach(([m]) => g.add(m));
  return { g, update: (t) => parts.forEach(([m, x, y, z, far]) => m.position.set(x, y + (1 - t) * 0.12, z + (1 - t) * far)) };
}
function phone() {
  const g = new Group(), body = block(1.62, 3.3, 0.2, dark, 0.099);
  const scr = print(1.48, 3.14, 0.17, (x, w, h) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
    box(x, "#1b1b1a", w / 2 - 22, 8, 44, 11, 6);
    text(x, "9:41", 14, 19, 9, INK, 650);
    text(x, "Today", 14, 58, 22, INK, 650);
    [["#2f62d9", "New order"], ["#f6c945", "Meeting, 2:00"], ["#2f9e6e", "Payment in"]].forEach(([c, s], i) => { const y = 74 + i * 48; box(x, "#f5f5f3", 12, y, w - 24, 40, 9); box(x, c, 20, y + 9, 22, 22, 6); text(x, s, 50, y + 20, 10.5, INK, 600); box(x, "#deded9", 50, y + 26, 50, 4, 2); });
    box(x, INK, 12, h - 58, w - 24, 34, 9); text(x, "Add new", w / 2, h - 37, 12, "#fff", 600, "center");
  });
  const p = new Group(); scr.position.z = 0.104; p.add(body, scr); p.position.y = 1.64; p.rotation.x = -0.06;
  const note = card(1.75, 0.5, 0.09, 0.12, (x, w, h) => { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); box(x, RED, 10, 10, 30, 30, 8); text(x, "It’s ready", 50, 23, 12.5, INK, 650); text(x, "Tap to see it", 50, 38, 10, GREY); });
  g.add(p, note);
  return { g, update: (t) => { note.position.set(0.62, 1.12 + (1 - t) * 0.5, 0.2 + t * 0.42); note.scale.setScalar(0.6 + 0.4 * t); p.rotation.y = (1 - t) * -0.5; } };
}
function software() {
  const g = new Group(), W = 4.5, D = 3.1, board = new Group();
  const base = block(W, 0.16, D, clay, 0.07), top = print(W - 0.04, D - 0.04, 0.08, (x, w, h) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.fillStyle = "#f5f5f3"; x.fillRect(0, 0, 96, h);
    ["Home", "Orders", "Clients", "Stock", "Reports"].forEach((s, i) => { if (i === 4) box(x, "#e6e6e2", 8, 28 + i * 27, 80, 22, 6); text(x, s, 18, 43 + i * 27, 11.5, i === 4 ? INK : GREY, 550); });
    text(x, "Sales this year", 116, 40, 17, INK, 650);
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"].forEach((s, i) => text(x, s, 140 + i * 44, h - 92, 10, GREY, 500, "center"));
    x.fillStyle = "#e6e6e2"; [0, 1, 2].forEach((i) => x.fillRect(116, h - 72 + i * 24, w - 136, 1));
    [["Order 1042", "Paid"], ["Order 1041", "Sent"]].forEach(([a, b], i) => { text(x, a, 118, h - 55 + i * 24, 11, INK, 550); text(x, b, w - 24, h - 55 + i * 24, 11, GREY, 500, "right"); });
  });
  top.rotation.x = -Math.PI / 2; top.position.y = 0.084; board.add(base, top);
  const hs = [0.45, 0.62, 0.55, 0.9, 0.82, 1.2, 1.65], bars = hs.map((h, i) => { const b = new Mesh(new BoxGeometry(0.27, 1, 0.27), i === 6 ? paint(RED) : paint("#dcdcd8")); b.castShadow = b.receiveShadow = true; b.position.set(-W / 2 + 1.42 + i * 0.44, 0, 0.3); board.add(b); return b; });
  board.position.y = 0.42; board.rotation.x = 0.2; g.add(board);
  return { g, update: (t) => bars.forEach((b, i) => { const h = Math.max(0.02, hs[i] * ease(clamp(t * 1.7 - i * 0.1))); b.scale.y = h; b.position.y = 0.085 + h / 2; }) };
}
function agent() {
  const g = new Group(), say = (w, h, lines, mine) => card(w, h, 0.2, 0.2, (x, W, H) => { x.fillStyle = mine ? INK : "#fff"; x.fillRect(0, 0, W, H); lines.forEach((s, i) => text(x, s, 20, 34 + i * 24, 18, mine ? "#fff" : INK, 550)); }, mine ? dark : clay);
  const a = say(2.9, 0.56, ["Are you open on Saturday?"]), b = say(2.95, 0.8, ["Yes, from 9 to 4.", "Shall I book you in?"], true), c = say(1.75, 0.56, ["10:00 please"]);
  const d = card(1.5, 1.5, 0.2, 0.14, (x, w, h) => { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.fillStyle = RED; x.fillRect(0, 0, w, 36); text(x, "Saturday", w / 2, 24, 15, "#fff", 600, "center"); text(x, "10:00", w / 2, 88, 36, INK, 650, "center"); text(x, "Booked", w / 2, 122, 14, GREY, 550, "center"); });
  const list = [[a, -0.7, 3.05, -0.2], [b, 0.55, 2.2, 0.1], [c, -1.25, 1.36, 0.25], [d, 1.05, 0.76, 0.5]];
  // thin stands so nothing floats
  const rod = (x, h, z) => { const r = block(0.05, h, 0.05, dark, 0.02); r.position.set(x, h / 2, z); g.add(r); };
  rod(-1.55, 3, -0.2); rod(1.7, 2.1, 0.08); rod(-1.55, 1.3, 0.22);
  list.forEach(([m]) => g.add(m));
  return { g, update: (t) => list.forEach(([m, x, y, z], i) => { const k = ease(clamp(t * 2.3 - i * 0.38)); m.position.set(x, y, z); m.scale.setScalar(0.001 + 0.999 * k); }) };
}
function machine() {
  const g = new Group(), face = (label, draw) => card(1.12, 1.35, 0.85, 0.14, (x, w, h) => { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.lineWidth = 5; x.lineJoin = x.lineCap = "round"; x.strokeStyle = INK; x.fillStyle = INK; draw(x, w / 2, 54); text(x, label, w / 2, h - 18, 14, INK, 600, "center"); });
  const all = [
    face("Email in", (x, a, b) => { x.strokeRect(a - 28, b - 20, 56, 40); x.beginPath(); x.moveTo(a - 28, b - 18); x.lineTo(a, b + 5); x.lineTo(a + 28, b - 18); x.stroke(); }),
    face("Sorted", (x, a, b) => { x.strokeRect(a - 28, b - 22, 56, 44); x.beginPath(); x.moveTo(a - 28, b - 6); x.lineTo(a + 28, b - 6); x.moveTo(a - 8, b - 22); x.lineTo(a - 8, b + 22); x.stroke(); }),
    face("Done", (x, a, b) => { x.strokeStyle = RED; x.lineWidth = 9; x.beginPath(); x.moveTo(a - 24, b); x.lineTo(a - 6, b + 18); x.lineTo(a + 26, b - 20); x.stroke(); }),
  ];
  all.forEach((m, i) => { m.position.set((i - 1) * 1.85, 0.98, 0); g.add(m); const l = block(0.9, 0.3, 0.7, dark, 0.05); l.position.set((i - 1) * 1.85, 0.15, 0); g.add(l); });
  const belt = block(6.4, 0.1, 0.42, paint("#dcdcd8"), 0.04); belt.position.y = 0.62; g.add(belt);
  const cards = [0, 1, 2, 3].map(() => { const m = block(0.42, 0.3, 0.3, paint(RED), 0.04); g.add(m); return m; });
  return { g, moving: true, update: (t, time) => cards.forEach((m, i) => { const u = (time * 0.09 + i / 4) % 1; m.position.set(-3 + u * 6, 0.83, 0); m.scale.setScalar(Math.max(0.001, clamp(Math.min(u, 1 - u) * 14))); }) };
}
function design() {
  const g = new Group(), poster = card(2.15, 2.95, 0.12, 0.05, (x, w, h) => {
    x.fillStyle = "#f3efe6"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#2f62d9"; x.beginPath(); x.arc(70, 92, 62, 0, 7); x.fill();
    x.fillStyle = RED; x.fillRect(112, 60, 88, 88); x.fillStyle = "#f6c945"; x.beginPath(); x.moveTo(20, 206); x.lineTo(104, 206); x.lineTo(62, 130); x.fill();
    x.fillStyle = "#1c7a56"; x.beginPath(); x.arc(156, 206, 44, Math.PI, 0); x.fill();
    text(x, "Look", 16, 250, 38, INK, 750); text(x, "twice", 16, 281, 34, INK, 750);
  });
  poster.position.set(-0.75, 1.5, -0.2); poster.rotation.set(-0.08, 0.12, 0); g.add(poster);
  const cols = ["#2f62d9", "#1c7a56", "#f6c945", "#ef8fb0", RED], fan = cols.map((c, i) => { const p = new Group(), s = block(0.62, 0.05, 2, clay, 0.02), f = block(0.6, 0.02, 1.45, paint(c), 0.009); s.position.z = f.position.z = -0.85; f.position.set(0, 0.03, -1.1); p.add(s, f); p.position.set(1.35, 0.06 + i * 0.055, 1.35); g.add(p); return p; });
  const cardA = card(1.15, 0.7, 0.04, 0.04, (x, w, h) => { x.fillStyle = INK; x.fillRect(0, 0, w, h); text(x, "Your logo", 14, 40, 18, "#fff", 650); });
  cardA.rotation.set(-Math.PI / 2, 0, 0.3); cardA.position.set(-0.35, 0.05, 1.35); g.add(cardA);
  return { g, update: (t) => fan.forEach((p, i) => { p.rotation.y = mix(0, 0.62 - i * 0.31, t); }) };
}

// ---------- layout: where each thing stands and how the camera looks at it ----------
const STOPS = [
  { make: website, at: [-6.6, -4.6], turn: 0.16, cam: [1.5, 2.6, 8], look: 1.4, w: 4.7 },
  { make: phone, at: [-0.6, -5.4], turn: -0.2, cam: [-1.7, 2.3, 7.4], look: 1.7, w: 3.7 },
  { make: software, at: [6.2, -4.4], turn: -0.22, cam: [-1.4, 4.4, 7.6], look: 0.85, w: 4.9 },
  { make: agent, at: [6.4, 4.2], turn: -0.12, cam: [1.4, 2.5, 8.2], look: 1.7, w: 4.3 },
  { make: machine, at: [-0.2, 4.6], turn: 0.1, cam: [-2.2, 3, 8.6], look: 0.9, w: 5.9 },
  { make: design, at: [-6.6, 4.4], turn: 0.14, cam: [1.8, 3.3, 7.6], look: 1.3, w: 5 },
];

function ribbon() {
  const P = [[-34, 0.03, 9], [-16, 0.03, -1], [-6.6, 0.03, -4.6], [-3.6, 1.3, -6.4], [-0.6, 0.03, -5.4], [2.6, 1.5, -3.4], [6.2, 0.03, -4.4], [10.4, 0.9, -3], [10.6, 1.2, 1.6], [6.4, 0.03, 4.2], [4.2, 1.1, 6.3], [2.2, 0.03, 6.2], [-0.4, 0.03, 6.3], [-2.9, 0.03, 6.3], [-4.8, 0.75, 5.1], [-6.6, 0.03, 4.4], [-11, 0.03, 6.4], [-18, 0.03, 7.4]].map((p) => new Vector3(...p));
  const curve = new CatmullRomCurve3(P, false, "centripetal"), N = 520, w = 0.27, th = 0.05, pos = [], idx = [];
  const up = new Vector3(0, 1, 0), side = new Vector3(), n = new Vector3(), tan = new Vector3(), c = new Vector3();
  for (let i = 0; i <= N; i++) {
    const u = i / N; curve.getPointAt(u, c); curve.getTangentAt(u, tan);
    side.crossVectors(tan, up).normalize(); side.applyAxisAngle(tan, clamp(c.y / 1.4) * 0.7 * Math.sin(u * 23)); n.crossVectors(side, tan).normalize();
    const v = (a, b) => [c.x + side.x * a + n.x * b, c.y + side.y * a + n.y * b, c.z + side.z * a + n.z * b];
    pos.push(...v(-w, th), ...v(w, th), ...v(w, th), ...v(w, 0), ...v(w, 0), ...v(-w, 0), ...v(-w, 0), ...v(-w, th));
  }
  for (let i = 0; i < N; i++) for (let f = 0; f < 4; f++) { const a = i * 8 + f * 2, b = a + 1, d = a + 8, e = b + 8; idx.push(a, d, b, b, d, e); }
  const geo = new BufferGeometry(); geo.setAttribute("position", new Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new Mesh(geo, new MeshStandardMaterial({ color: RED, roughness: 0.42, side: DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  return { m, grow: (k) => geo.setDrawRange(0, Math.floor(N * k) * 24) };
}

// ---------- start ----------
export function start(stage, steps, { calm = false } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
  const canvas = renderer.domElement; canvas.setAttribute("aria-hidden", "true"); stage.appendChild(canvas);
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 0.5, 120);
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.05).texture; scene.environmentIntensity = 0.3;
  scene.add(new HemisphereLight("#ffffff", "#d9d9d6", 1.25));
  const sun = new DirectionalLight("#fff4e6", 1.75); sun.position.set(-9, 15, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 45 }); scene.add(sun);
  const floor = new Mesh(new PlaneGeometry(120, 120), new ShadowMaterial({ opacity: 0.15 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const rib = ribbon(); scene.add(rib.m);
  const things = STOPS.map((s) => { const o = s.make(); o.g.position.set(s.at[0], 0.05, s.at[1]); o.g.rotation.y = s.turn; scene.add(o.g); return o; });

  let W = 1, H = 1, tall = false, frames = [];
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight; tall = W / H < 0.95;
    ratio = Math.min(window.devicePixelRatio || 1, tall ? 1.6 : 1.75); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = tall ? 34 : 30;
    const half = Math.tan((cam.fov * Math.PI) / 360);
    // how much of the picture each thing may use: right 56% on wide screens, full width and the upper half on phones
    const wide = clamp((W / H - 0.95) / 0.8), share = tall ? 0.9 : 0.5;
    const need = (w, dir) => Math.max(dir, w / (2 * half * cam.aspect * share));
    frames = [{ pos: tall ? new Vector3(2, 25, 33).multiplyScalar(clamp(0.78 / cam.aspect, 1, 1.8)) : new Vector3(-11, 18, 28).multiplyScalar(mix(1.3, 1.1, wide)), look: new Vector3(0, 0, 0), ox: tall ? 0 : -0.19, oy: tall ? -0.22 : -0.19 }]
      .concat(STOPS.map((s) => {
        const look = new Vector3(s.at[0], s.look, s.at[1]), d = new Vector3(...s.cam).sub(new Vector3(0, s.look, 0)), len = need(s.w, d.length());
        return { pos: look.clone().add(d.setLength(len)), look, ox: tall ? 0 : -0.21, oy: tall ? 0.2 : 0.01 };
      }));
   
  }
  let slow = 0.016, late = 0, ratio = 1, on = true, target = 0, p = 0, intro = calm ? 1 : 0, mx = 0, my = 0, px = 0, py = 0, last = 0, raf = 0;
  const at = new Vector3(), look = new Vector3();
  const readScroll = () => {
    // progress = which text block is in the middle of the screen
    const mid = window.innerHeight / 2; let v = 0;
    for (let i = 0; i < steps.length - 1; i++) { const a = steps[i].getBoundingClientRect(), b = steps[i + 1].getBoundingClientRect(), ca = a.top + a.height / 2, cb = b.top + b.height / 2; if (mid >= ca) v = i + clamp((mid - ca) / (cb - ca)); }
    target = calm ? Math.round(v) : v; wake();
  };
  function draw(now) {
    raf = 0; const gap = (now - last) / 1000 || 0.016, dt = Math.min(0.12, gap); last = now;
    // slow device: draw fewer pixels so scrolling stays smooth
    if (gap < 0.5) { slow = slow * 0.9 + gap * 0.1; if (slow > 0.034 && ratio > 0.8 && ++late > 12) { late = 0; ratio *= 0.8; renderer.setPixelRatio(ratio); } }
    const k = 1 - Math.exp(-dt * 5.5);
    p = calm ? target : Math.abs(target - p) < 0.0005 ? target : p + (target - p) * k;
    px += (mx - px) * k; py += (my - py) * k; intro = Math.min(1, intro + dt / 2.6);
    const i = Math.min(frames.length - 2, Math.floor(p)), f = ease(clamp((p - i - 0.12) / 0.76)), a = frames[i], b = frames[i + 1], lift = Math.sin(Math.PI * f) * (i === 0 ? 0 : 1.5);
    at.lerpVectors(a.pos, b.pos, f); at.y += lift; look.lerpVectors(a.look, b.look, f);
    const open = 1 - ease(intro); at.y += open * 7; at.x -= open * 7;
    at.x += px * 0.35; at.y -= py * 0.2;
    cam.position.copy(at); cam.setViewOffset(W, H, mix(a.ox, b.ox, f) * W, mix(a.oy, b.oy, f) * H, W, H); cam.lookAt(look);
    rib.grow(ease(clamp(intro * 1.15)));
    const s = p < 0.5 ? null : p - 1; let busy = false;
    things.forEach((o, n) => {
      const near = s === null ? 0 : clamp(1.25 - Math.abs(s - n) * 1.25), wideShot = clamp(1 - p * 2);
      o.update(Math.max(ease(near), wideShot * 0.96), now / 1000);
      const pop = ease(clamp(intro * 2.2 - 0.5 - n * 0.12)), room = Math.max(clamp(1.5 - p * 1.5), n === 0 ? clamp(p * 2 - 0.4) * near : near);
      o.g.scale.setScalar(Math.max(0.001, pop * room)); o.g.visible = pop * room > 0.002;
      if (o.moving && !calm && (near > 0.05 || wideShot > 0.2)) busy = true;
    });
    stage.style.setProperty("--veil", clamp(p * 1.6).toFixed(3));
    renderer.render(scene, cam);
    if (on && (busy || p !== target || intro < 1 || Math.abs(mx - px) + Math.abs(my - py) > 0.002)) wake();
  }
  const wake = () => { if (!raf && on) raf = requestAnimationFrame(draw); };
  new ResizeObserver(() => { resize(); readScroll(); }).observe(stage);
  new IntersectionObserver((e) => { on = e[0].isIntersecting; if (on) { last = performance.now(); wake(); } }).observe(stage);
  document.addEventListener("visibilitychange", () => { last = performance.now(); if (!document.hidden) wake(); });
  addEventListener("scroll", readScroll, { passive: true });
  if (!calm && matchMedia("(pointer:fine)").matches) addEventListener("pointermove", (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; wake(); }, { passive: true });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stage.classList.remove("live"); });
  canvas.addEventListener("webglcontextrestored", () => { stage.classList.add("live"); wake(); });
  resize(); readScroll(); p = target; if (p > 0.3) intro = 1; wake();
}
