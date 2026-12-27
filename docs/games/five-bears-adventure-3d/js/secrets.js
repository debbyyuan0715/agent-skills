/* Five Bears Adventure 3D - secrets.js
 * Second layer of easter eggs. One hidden shrine per place, each with its own surprise:
 *   courtyard  wind bell      -> confetti fireworks (bear, heart and star bursts)
 *   canyon     stone cub      -> a parade of five mini bears around the summit table
 *   foundry    brass pot      -> golden acorn fountain
 *   sky        lantern altar  -> singing sky-lantern chorus
 * Touching a shrine or using any skill beside it sets it off. Also draws the emote bubbles shown when bears swap and the
 * bubble that announces an encore rule. FB.Secrets.place(slot, B, W, G) runs after a world is built, before it is baked.
 */
(function () {
'use strict';
const FB = window.FB, M = FB.M, E = FB.Ent, set = E.set, SPR = FB.SPR, TAU = Math.PI * 2, R = Math.random, IDS = FB.BEAR_IDS;
SPR.emote = 22; SPR.rule = 27; SPR.note = 32;
const KIND = ['fireworks', 'parade', 'fountain', null, 'chorus'], SPOT = [[-14, 4], [-26.1, -58.25, 11.1], [-9.2, -67.6, 0], null, [-4.5, -.3]], ALL = 0b10111, SONG = [0, 4, 7, 12, 9, 7, 4, 7, 12, 16, 14, 12, 9, 12, 7, 12];
const rainbow = (h, l) => FB.Encore.hue(((h % 1) + 1) % 1, l || 1, .8), fine = G => (G.lowFx ? 1 : .6);

/* ------------------------------------------------------------ sprite bubbles */
function bubble(x, c) { x.fillStyle = '#5a3a22'; x.beginPath(); x.arc(0, -8, 55, 0, 7); x.fill(); x.beginPath(); x.moveTo(-17, 38); x.lineTo(0, 63); x.lineTo(17, 38); x.fill(); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(0, -8, 51, 0, 7); x.fill(); x.beginPath(); x.moveTo(-12, 38); x.lineTo(0, 56); x.lineTo(12, 38); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(0, -8, 45, 0, 7); x.fill(); }
const FACE = { pop: ['#ffe2a0', '#e9ae4e', '#fbe3b4'], dot: ['#ffc9c9', '#f3b850', '#fff0cf'], mochi: ['#a9dcf5', '#ffffff', '#ffffff'], ink: ['#d6c3f2', '#443b52', '#e9c58c'], bao: ['#c4e6a4', '#ffffff', '#ffffff'] };
function bearFace(x, id) {
  const [bg, fur, muz] = FACE[id], ear = id === 'bao' || id === 'ink' ? '#2f2938' : fur, dot = (px, py, a, b, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(px, py, a, b || a, 0, 0, 7); x.fill(); }, arc = (px, py, r, a, b, w) => { x.lineWidth = w || 4; x.beginPath(); x.arc(px, py, r, a, b); x.stroke(); };
  bubble(x, bg); x.lineCap = 'round'; x.strokeStyle = 'rgba(90,58,34,.55)'; x.lineWidth = 3; for (const s of [-1, 1]) { dot(s * 24, -31, 12, 12, ear); x.stroke(); dot(s * 24, -30, 6, 6, id === 'ink' || id === 'bao' ? '#6c5b74' : '#ffb3a8'); } dot(0, -4, 36, 31, fur); x.stroke(); dot(0, 8, 15, 11, muz); for (const s of [-1, 1]) dot(s * 25, 7, 7, 5, id === 'ink' ? '#d9708a' : '#ff9c98');
  x.strokeStyle = '#3a2418'; dot(0, 3, 5, 3.500, '#3a2418');
  const eye = px => { dot(px, -7, 6.500, 8, '#3a2418'); dot(px + 2, -10, 2.600, 3, '#fff'); dot(px - 2, -4, 1.400, 1.500, '#fff'); }, joy = px => arc(px, -4, 7, Math.PI * 1.1, Math.PI * 1.9), open = (w, h) => { x.fillStyle = '#b8383c'; x.beginPath(); x.moveTo(-w, 9); x.quadraticCurveTo(0, 9 + h * 2.200, w, 9); x.closePath(); x.fill(); dot(0, 9 + h * .75, w * .45, h * .3, '#ff9aa0'); };
  const star = (px, py, r, c, n, k) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, d = i & 1 ? r * k : r; x.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d); } x.closePath(); x.fill(); };
  if (id === 'pop') { joy(-14); joy(14); open(11, 9); star(34, -36, 13, '#ff8a2c', 8, .6); star(34, -36, 7, '#ffe27a', 8, .75); }
  else if (id === 'dot') { eye(-14); joy(14); open(8, 7); x.fillStyle = '#ef3f56'; x.save(); x.translate(36, -34); x.scale(.32, .32); x.beginPath(); x.moveTo(0, 46); x.bezierCurveTo(-70, -4, -40, -56, 0, -22); x.bezierCurveTo(40, -56, 70, -4, 0, 46); x.fill(); x.restore(); }
  else if (id === 'mochi') { for (const s of [-1, 1]) { dot(s * 14, -7, 9, 10, '#3a2418'); star(s * 14, -7, 9, '#ffd84a', 5, .5); } open(7, 6); star(36, -36, 12, '#ffffff', 4, .3); star(-37, 24, 9, '#ffffff', 4, .3); }
  else if (id === 'ink') { x.fillStyle = '#16121e'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 14, -7, 13, 9.500, 0, 0, 7); x.fill(); } x.fillRect(-6, -11, 12, 4); x.strokeStyle = '#fff'; for (const s of [-1, 1]) { x.lineWidth = 3; x.beginPath(); x.moveTo(s * 14 - 6, -6); x.lineTo(s * 14 - 1, -12); x.stroke(); } x.strokeStyle = '#3a2418'; arc(3, 7, 8, .1, Math.PI * .75); x.fillStyle = '#ffd23e'; x.beginPath(); [[38, -50], [24, -31], [33, -31], [29, -16], [46, -37], [36, -37]].forEach(q => x.lineTo(q[0], q[1])); x.fill(); }
  else { for (const s of [-1, 1]) dot(s * 14, -7, 9.500, 11, '#2f2938'); x.strokeStyle = '#fff'; joy(-14); joy(14); x.strokeStyle = '#3a2418'; for (const s of [-1, 1]) dot(s * 20, 9, 9, 8, '#ffd9d4'); open(6, 4); x.save(); x.translate(25, 26); x.rotate(-.9); x.fillStyle = '#58b347'; for (const a of [-.5, 0, .5]) { x.save(); x.rotate(a); x.beginPath(); x.ellipse(0, -21, 4, 9, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#ff8a2c'; x.beginPath(); x.moveTo(-9, -13); x.quadraticCurveTo(0, -18, 9, -13); x.lineTo(0, 21); x.fill(); x.restore(); }
}
const RULE = ['#5a62c8', '#ef7f5a', '#d99a1c', '#b8413a', '#ffffff'];
function ruleCell(x, i, path) { bubble(x, RULE[i]); x.save(); x.translate(-34, -42); x.scale(2.830, 2.830); if (i === 4) { x.lineWidth = 2; ['#ff6b6b', '#ffab4a', '#ffd93d', '#5fd078', '#5fb4f5', '#a981f0'].forEach((c, k) => { x.strokeStyle = c; x.beginPath(); x.arc(12, 17, 10.500 - k * 1.750, Math.PI, 0); x.stroke(); }); } else { x.fillStyle = i === 3 ? '#ffd45a' : '#fff'; x.fill(new Path2D(path), 'evenodd'); } x.restore(); }

/* ---------------------------------------------------------------- bear-shaped fireworks */
const SHAPES = {
  bear() { const p = []; for (let i = 0; i < 20; i++) p.push([Math.sin(i / 20 * TAU), Math.cos(i / 20 * TAU) * .88]); for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) { const a = -1.200 + i * .52; p.push([s * (.78 + Math.sin(a) * .36), .86 + Math.cos(a) * .36]); } p.push([s * .36, .16], [s * .36, .02]); } p.push([0, -.2], [-.16, -.42], [0, -.48], [.16, -.42]); return p; },
  heart() { const p = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; p.push([Math.pow(Math.sin(a), 3) * 1.050, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15]); } return p; },
  star() { const p = []; for (let i = 0; i < 10; i++) { const at = k => { const a = k * TAU / 10, r = k & 1 ? .45 : 1.100; return [Math.sin(a) * r, Math.cos(a) * r]; }, a = at(i), b = at(i + 1); for (let k = 0; k < 3; k++) p.push([M.lerp(a[0], b[0], k / 3), M.lerp(a[1], b[1], k / 3)]); } return p; },
  ring() { const p = []; for (let i = 0; i < 26; i++) p.push([Math.sin(i / 26 * TAU), Math.cos(i / 26 * TAU)]); for (let i = 0; i < 12; i++) p.push([Math.sin(i / 12 * TAU) * .5, Math.cos(i / 12 * TAU) * .5]); return p; }
};
function burst(G, x, y, z, yaw, shape, c, k) {
  const s = (k || 1) * 7, cx = Math.cos(yaw), sx = -Math.sin(yaw); G.eng.spawn({ x, y, z, life: .35, s0: 1, s1: 4.500 * (k || 1), c, a: .55, add: 1, spr: SPR.glow });
  /* against a bright daytime scene pure light washes out, so the sparks carry solid colour there */
  const day = G.world < 2 && !G.staged; if (day) c = c.map(v => .12 + v * v * .85);
  for (const q of SHAPES[shape]()) G.eng.spawn({ x, y, z, vx: q[0] * s * cx, vy: q[1] * s + .5, vz: q[0] * s * sx, g: .9, drag: 2.600, life: 1.500 + R() * .4, s0: .3 * (k || 1), s1: .1, c: R() < .15 ? [1, 1, .9] : c, a: 1, add: day ? 0 : 1, spr: day || R() < .5 ? SPR.star : SPR.spark, vr: 2, rot: R() * 6 });
}
/* in front of the camera, so a surprise is always seen */
const ahead = (G, d, side, up) => { const y = G.cam.yaw, f = G.player; return [f.x - Math.sin(y) * d + Math.cos(y) * side, f.y + up, f.z - Math.cos(y) * d - Math.sin(y) * side]; };
/* a point d metres from the lens at screen height v (-1 bottom .. 1 top) and sideways share u */
const inView = (G, d, u, v) => { const C = G.cam, x = C.lx - C.px, y = C.ly - C.py, z = C.lz - C.pz, l = Math.hypot(x, y, z) || 1, h = Math.hypot(x, z) || 1, t = Math.tan((C.fov || .92) / 2) * d, a = u * t * Math.min(1.6, G.eng.aspect || 1.6), p = [C.px + x / l * d - z / h * a - x * y / (l * h) * v * t, C.py + y / l * d + h / l * v * t, C.pz + z / l * d + x / h * a - z * y / (l * h) * v * t]; p[1] = Math.max(p[1], G.player.y + 1.300); return p; };
const confetti = (G, x, y, z, w) => G.eng.spawn({ x: x + (R() - .5) * w, y, z: z + (R() - .5) * w, vy: -1.300, sway: 1, life: 4, s0: .11, s1: .11, asp: .6, flip: 5, vr: 3, rot: R() * 6, c: rainbow(R()), spr: SPR.confetti });
const note = (G, x, y, z, c) => G.eng.spawn({ x, y, z, vx: (R() - .5) * .5, vy: .8, sway: .7, life: 1.700, s0: .2, s1: .28, rot: (R() - .5) * .5, c, a: 1, spr: SPR.note });

/* small copy of a bear that shares its meshes, so a parade costs no extra geometry */
function mini(G, id, s) {
  const o = G.bears[id], b = Object.create(FB.Bear.prototype); Object.assign(b, o); b.p = Object.assign({}, o.p); b.tgt = Object.assign({}, o.tgt); b.scale = s; b.sq = .5; b.sqv = 0; b.joy = 0; b.mini = true;
  b.skin = Object.assign({}, o.skin, { mesh: o.mesh, furMesh: o.fur, m: new Float32Array(16), bones: new Float32Array(o.skin.bones), tint: [1, 1, 1, 0], sway: [0, 0, 0], vis: false }); return b;
}

/* ------------------------------------------------------------------ surprises: start(e, G) once, step(e, G, dt) while running, LEN seconds */
const SHOW = {
  fireworks: { len: 9, start(e) { e.next = 0; e.n = 0; }, step(e, G, dt) {
    if (R() < dt * 34 * fine(G)) { const q = ahead(G, 4, 0, 5.500); confetti(G, q[0], q[1], q[2], 12); }
    if (e.st > e.next && e.st < 8) { const S = ['bear', 'ring', 'heart', 'star', 'bear', 'ring'], k = e.n++, side = k ? [0, -4.200, 4, -2, 2.400][k % 5] : 0, q = inView(G, 6.200 + (k % 3) * .8, side * .13, .2 + (k % 2) * .16), c = rainbow(k * .29 + .05, 1.150); e.next += k % 3 === 2 ? .8 : .5; burst(G, q[0], q[1], q[2], G.cam.yaw, S[k % 6], c, .46); if (S[k % 6] === 'ring') G.shake(.05); G.sfx('firework', .85 + R() * .4); }
  } },
  parade: { len: 12, center: [-24.500, -57], start(e, G) { e.minis = e.minis || IDS.map(id => { const b = mini(G, id, .44); G.W.scene.skins.push(b.skin); return b; }); e.beat = 0; e.minis.forEach(b => { b.in = false; }); }, step(e, G, dt) {
    const c = SHOW.parade.center, end = e.st > 8.800, out = e.st > 11.500; if (e.st > e.beat * .36) { if (e.beat < 28) G.sfx('march', [1, 1.260, 1.500, 1.260, 1, 1.500, 2, 1.500][e.beat % 8] * (e.beat & 8 ? 1.125 : 1)); e.beat++; const m = e.minis[e.beat % 5]; if (m.in && !out) note(G, m.px, m.py + .75, m.pz, rainbow(e.beat * .17)); }
    e.minis.forEach((b, i) => { const dl = i * .22, a = .4 + Math.min(e.st, 8.800) * 1.050 - i * .62, r = 1.650, x = c[0] + Math.sin(a) * r, z = c[1] + Math.cos(a) * r, y = e.gy, vis = e.st > dl && !out; if (vis !== b.in) { b.in = vis; G.puff(x, y + .25, z, 5, FB.FX.TONE[b.id]); if (vis) { b.px = x; b.py = y; b.pz = z; b.sq = .5; G.sfx('pip', 1 + i * .12); } } b.skin.vis = vis; if (!vis) return; const hop = end ? 0 : Math.abs(Math.sin((e.st - dl) * TAU / .72)) * .09; b.scale = .44 * M.smooth(0, .25, e.st - dl); b.update(dt, { x, y: y + hop, z, heading: end ? Math.atan2(G.cam.px - x, G.cam.pz - z) : a + Math.PI / 2, state: end ? 'dance' : 'walk', speed: end ? 0 : 2.200, clock: G.time }); });
    if (R() < dt * 9 * fine(G)) confetti(G, c[0], e.gy + 3.200, c[1], 5);
  }, render(e, X, G) { for (const b of e.minis || []) if (b.skin.vis) G.shadowAt(X, b.px, b.py, b.pz, .2); }, stop(e) { for (const b of e.minis || []) b.skin.vis = false; } },
  fountain: { len: 11, prep(W, e) { const mesh = acornMesh(W); e.nuts = Array.from({ length: 22 }, () => { const o = W.obj(mesh, { shadow: false }); o.vis = false; return { o, on: 0 }; }); }, start(e) { e.next = 0; e.n = 0; e.nuts.forEach(q => { q.on = 0; q.o.vis = false; }); }, step(e, G, dt) {
    const p = G.player; if (e.st > e.next && e.st < 6 && e.n < e.nuts.length) { const q = e.nuts[e.n++], a = e.n * 2.400, s = 1.100 + (e.n % 4) * .45; e.next += .2; q.on = 1; q.t = 0; q.x = e.x; q.y = e.gy + 1.250; q.z = e.z; q.vx = Math.sin(a) * s + .5; q.vy = 7 + R() * 2; q.vz = Math.cos(a) * s; q.o.vis = true; G.sfx('pip', .9 + (e.n % 8) * .09); G.sparks(e.x, e.gy + 1.300, e.z, 3, [[1, .85, .3], [1, 1, .8]], 2.500); }
    if (e.st < 6 && R() < dt * 40 * fine(G)) G.eng.spawn({ x: e.x, y: e.gy + 1.200, z: e.z, vx: (R() - .5) * 2.400, vy: 5 + R() * 3, vz: (R() - .5) * 2.400, g: 9, life: 1.200, s0: .16, s1: .03, c: [1, .82, .3], add: 1, spr: SPR.spark, vr: 5 });
    for (const q of e.nuts) { if (!q.on) continue; q.t += dt; q.vy -= 13 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const g = G.groundAt(q.x, q.y + .5, q.z) + .2; if (g > -50 && q.y < g) { q.y = g; if (q.vy < -1.500) { q.vy *= -.52; q.vx *= .75; q.vz *= .75; } else { q.vy = 0; q.vx *= .9; q.vz *= .9; } }
      if (q.t > .7 && G.mode === 'playing' && Math.hypot(p.x - q.x, p.z - q.z) < p.r + .35 && Math.abs(p.y + .3 - q.y) < 1) { q.on = 0; q.o.vis = false; G.sfx('pip', 1.700); G.sparks(q.x, q.y + .2, q.z, 7, [[1, .85, .3], [1, 1, .8]], 3); G.bears[p.id].smile(.7); continue; }
      const k = M.smooth(0, .2, q.t) * (1 - M.smooth(10.200, 10.900, e.st)); set(q.o, q.x, q.y, q.z, q.vy * .06, q.t * 3, q.vx * .15, Math.max(.001, .62 * k)); }
  }, render(e, X) { for (const q of e.nuts) if (q.on) X.sprite(q.x, q.y, q.z, 1, 1, 0, 1, .75, .25, .35, 1, SPR.glow); }, stop(e) { e.nuts.forEach(q => { q.on = 0; q.o.vis = false; }); } },
  chorus: { len: 13, prep(W, e) { const mesh = singerMesh(W); e.sing = Array.from({ length: 8 }, (_, i) => { const c = rainbow(i / 8, 1.050), o = W.obj(mesh, { shadow: false, tint: [c[0], c[1], c[2], .1] }); o.vis = false; return { o, c, hit: 0 }; }); }, start(e, G) { e.beat = 0; e.sing.forEach(q => { q.o.vis = false; q.hit = 0; }); e.cx = G.player.x; e.cz = G.player.z; e.y0 = G.player.y; }, step(e, G, dt) {
    const p = G.player, n = e.sing.length; e.cx = M.damp(e.cx, p.x, 2, dt); e.cz = M.damp(e.cz, p.z, 2, dt); e.y0 = M.damp(e.y0, p.y, 2, dt); if (e.st > .5 + e.beat * .58 && e.beat < SONG.length + 1) { if (e.beat < SONG.length) { G.sfx('sing', Math.pow(2, SONG[e.beat] / 12)); const q = e.sing[e.beat % n]; q.hit = 1; if (q.o.vis) note(G, q.X, q.Y + .7, q.Z, q.c); } else G.sfx('chord'); e.beat++; }
    e.sing.forEach((q, i) => { const t = e.st - i * .25; q.o.vis = t > 0; if (t <= 0) return; q.hit = Math.max(0, q.hit - dt * 2.200); const a = G.cam.yaw + Math.PI + (i - (n - 1) / 2) * .3 + Math.sin(e.st * .5) * .12, r = 6.500, up = M.smooth(0, 1.800, t), fly = Math.pow(Math.max(0, e.st - 10.200), 2) * 1.600; q.X = e.cx + Math.sin(a) * r; q.Z = e.cz + Math.cos(a) * r; q.Y = e.y0 + M.lerp(-1.500, 2.700 + Math.sin(i / (n - 1) * Math.PI) * 1.100, up) + Math.sin(e.st * 2 + i) * .13 + q.hit * .4 + fly; const s = 1.150 * M.smooth(0, .8, t) * (1 - M.smooth(12, 12.900, e.st)); set(q.o, q.X, q.Y, q.Z, 0, Math.atan2(G.cam.px - q.X, G.cam.pz - q.Z), Math.sin(e.st * 3 + i) * .1, Math.max(.001, s * (1 - q.hit * .08)), Math.max(.001, s * (1 + q.hit * .16)), Math.max(.001, s)); });
    if (R() < dt * 14 * fine(G)) { const q = e.sing[(R() * n) | 0]; if (q.o.vis) G.eng.spawn({ x: q.X, y: q.Y - .4, z: q.Z, vy: -.5, sway: .4, life: 1.600, s0: .1, s1: .02, c: q.c, add: 1, spr: SPR.spark, vr: 3 }); }
  }, render(e, X) { for (const q of e.sing) if (q.o.vis) X.sprite(q.X, q.Y, q.Z, 2.600 + q.hit * 1.600, 2.600 + q.hit * 1.600, 0, q.c[0], q.c[1], q.c[2], .28 + q.hit * .3, 1, SPR.glow); }, stop(e) { e.sing.forEach(q => { q.o.vis = false; }); } }
};
const acornMesh = W => W.mesh('secAcorn', g => { g.mat('flat', '#ffc93a', { gloss: .9, emis: .22 }); g.lathe([[0, -.34], [.08, -.27], [.22, -.1], [.26, .06], [.24, .12], [0, .12]], 18, 1, 2); g.mat('flat', '#c9791c', { gloss: .6, emis: .08 }); g.lathe([[.3, .06], [.31, .14], [.2, .27], [0, .32]], 18, 1, 2); g.at(0, .36, 0, 0, 0, .15, () => g.cyl(.03, .04, .12, 8)); });
/* paper lantern with bear ears and a singing face */
const singerMesh = W => W.mesh('secSinger', g => {
  g.mat('cloth', '#ffffff', { emis: .42, uvs: .8 }); g.lathe([[.2, -.42], [.38, -.3], [.47, 0], [.4, .32], [.22, .46], [0, .47]], 18, 1, 2); for (const s of [-1, 1]) g.at(s * .3, .42, 0, 0, 0, 0, () => g.ell(.15, .15, .09, 14, 9)); g.mat('flat', '#8a4a30'); g.at(0, -.42, 0, Math.PI / 2, 0, 0, () => g.torus(.2, .03, 14, 5));
  g.mat('flat', '#3a2030'); for (const s of [-1, 1]) g.at(s * .17, .07, .435, 0, s * .3, 0, () => g.ell(.05, .065, .025, 12, 9)); g.mat('flat', '#c23a4a'); g.at(0, -.1, .455, 0, 0, 0, () => g.ell(.065, .075, .025, 12, 9)); g.mat('flat', '#ffffff', { emis: .9 }); for (const s of [-1, 1]) g.at(s * .17 + .018, .095, .458, 0, 0, 0, () => g.ell(.018, .022, .01, 8, 6)); g.mat('flat', '#ff8a9a', { emis: .3 }); for (const s of [-1, 1]) g.at(s * .28, -.03, .375, 0, s * .7, 0, () => g.ell(.055, .035, .02, 10, 6)); });

/* ---------------------------------------------------------------- the four shrines: fixed base + one lively part */
const LOOK = {
  fireworks(W) { return [W.mesh('secTorii', g => { g.mat('stone', '#8f8a96', { uvs: .8 }); g.at(0, .07, 0, 0, 0, 0, () => g.box(1.150, .14, .7, .04)); g.mat('wood', '#c8442f', { gloss: .3 }); for (const s of [-1, 1]) g.at(s * .42, .72, 0, 0, 0, s * .05, () => g.cyl(.055, .065, 1.200, 12)); g.at(0, 1.050, 0, 0, 0, 0, () => g.box(1, .07, .08, .02)); g.at(0, 1.330, 0, 0, 0, 0, () => g.box(1.300, .1, .16, .03)); g.mat('wood', '#4a3038'); g.at(0, 1.410, 0, 0, 0, 0, () => g.box(1.420, .07, .24, .03)); }),
    W.mesh('secBell', g => { g.mat('flat', '#f0b23a', { gloss: .95, emis: .1 }); g.lathe([[0, 0], [.1, -.02], [.16, -.1], [.18, -.26], [.25, -.36], [.23, -.38], [0, -.36]], 20, 1, 2); g.mat('flat', '#8a4a1c', { gloss: .6 }); g.at(0, -.4, 0, 0, 0, 0, () => g.ell(.05, .05, .05, 10, 8)); g.mat('cloth', '#ff7f8f'); g.at(0, -.52, 0, 0, 0, 0, () => g.box(.1, .17, .012, .005)); }), 1.030]; },
  parade(W) { return [W.mesh('secPlinth', g => { g.mat('stone', '#8d8894', { uvs: .9 }); g.lathe([[.42, 0], [.42, .1], [.34, .15], [.34, .24], [0, .24]], 20, 1, 1); g.mat('flat', '#ffb7c8'); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.at(.25 + Math.sin(a) * .05, .27, .22 + Math.cos(a) * .05, 0, 0, 0, () => g.ell(.03, .015, .03, 8, 5)); } }),
    W.mesh('secCub', g => { g.mat('stone', '#c3bdc6', { uvs: 1.100 }); g.at(0, .24, 0, 0, 0, 0, () => g.ell(.23, .25, .2, 18, 12)); g.at(0, .63, 0, 0, 0, 0, () => g.ell(.3, .26, .25, 20, 14)); for (const s of [-1, 1]) { g.at(s * .21, .85, 0, 0, 0, 0, () => g.ell(.1, .1, .06, 12, 8)); g.at(s * .13, .06, .14, 0, 0, 0, () => g.ell(.09, .07, .11, 10, 7)); g.at(s * .15, .34, .15, 0, 0, s * .6, () => g.ell(.05, .12, .05, 10, 7)); } g.mat('cloth', '#d8362e'); g.at(0, .41, .02, 0, 0, 0, () => g.torus(.2, .06, 22, 8)); g.at(0, .3, .19, .2, 0, 0, () => g.ell(.13, .12, .03, 14, 8)); g.mat('stone', '#dcd6da'); g.at(0, .56, .21, 0, 0, 0, () => g.ell(.12, .085, .07, 14, 9)); g.mat('flat', '#46343c'); g.at(0, .59, .277, 0, 0, 0, () => g.ell(.035, .025, .018, 10, 6)); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2; g.at(s * .13 + a * .05, .665 + (1 - a * a) * .035, .222, 0, 0, 0, () => g.ell(.013, .013, .013, 6, 5)); } g.mat('flat', '#ff9aa6', { emis: .15 }); for (const s of [-1, 1]) g.at(s * .21, .57, .165, 0, s * .7, 0, () => g.ell(.045, .028, .018, 10, 6)); }), .24]; },
  fountain(W) { return [W.mesh('secPot', g => { g.mat('flat', '#b8742c', { gloss: .9 }); g.lathe([[.2, 0], [.36, .06], [.46, .3], [.44, .56], [.34, .7], [.37, .77], [.31, .78], [.28, .66], [0, .6]], 24, 1, 2); g.mat('flat', '#f2c24c', { gloss: .9, emis: .06 }); for (const h of [.16, .62]) g.at(0, h, 0, Math.PI / 2, 0, 0, () => g.torus(h < .3 ? .42 : .415, .028, 28, 6)); for (const s of [-1, 1]) g.at(s * .5, .44, 0, 0, Math.PI / 2, 0, () => g.torus(.1, .025, 14, 6)); g.at(0, .38, .44, 0, 0, 0, () => g.ell(.11, .1, .04, 14, 9)); for (let i = -1; i < 2; i++) g.at(i * .1, .52 - Math.abs(i) * .03, .43, 0, 0, 0, () => g.ell(.042, .05, .03, 10, 7)); }), acornMesh(W), .98]; },
  chorus(W) { return [W.mesh('secAltar', g => { g.mat('stone', '#8a86a4', { uvs: .8 }); g.lathe([[.46, 0], [.45, .1], [.24, .17], [.2, .4], [.36, .5], [.38, .58], [0, .58]], 22, 1, 1); g.mat('flat', '#ffb3cf', { emis: .22 }); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.at(Math.sin(a) * .28, .64, Math.cos(a) * .28, .55 * Math.cos(a), 0, -.55 * Math.sin(a), () => g.ell(.09, .15, .06, 10, 8)); } }), singerMesh(W), 1.080]; }
};
function shrine(W, B, i, G) {
  const s = SPOT[i], kind = KIND[i], x = s[0], z = s[1], y = s[2] === undefined ? B.ground(x, z) : s[2], L = LOOK[kind](W), base = W.obj(L[0]), part = W.obj(L[1], kind === 'chorus' ? { tint: [1, .42, .5, .12] } : undefined), ph = L[2], show = SHOW[kind], yaw = [.9, .75, .7, 0, .6][i], c = E.col.cyl(W, x, y, z, .38, i === 0 ? 1.300 : .9); c.nocam = true; set(base, x, y, z, 0, yaw);
  const e = { type: 'secret', kind, x, y: y + .8, z, gy: y, r: .4, done: false, t: R() * 5, st: 0, on: false, near: false, wob: 0, chime: 1,
    fire(G) { if (this.on || G.mode !== 'playing') return false; const p = G.player, first = !this.done; this.done = true; this.on = true; this.st = 0; this.wob = 1; show.start(this, G); G.sfx('secret'); G.ring(x, y + .1, z, 3.200, [1, .85, .45]); G.ring(x, y + .14, z, 1.900, [1, 1, .9]); G.sparks(x, y + 1, z, 22, [[1, .85, .4], [1, .7, .85], [.7, .95, 1]], 5); G.bears[p.id].smile(2.800); G.bears[p.id].squash(6); if (first) { G.hitstop(.07); if (G.hearts < G.maxHearts) G.heal(this); FB.Secrets.found(G, i); } return true; },
    onHit(k, G) { return this.fire(G); },
    update(dt, G) {
      this.t += dt; const p = G.player, d = Math.hypot(p.x - x, p.z - z), touch = d < p.r + .75 && Math.abs(p.y - y) < 1.700; if (G.mode === 'playing') { if (touch && !this.near && p.dead <= 0) this.fire(G); this.near = touch || (this.near && d < 2.200);
        /* a faint chime and a few motes are the only clue */
        if (!this.done && d < 9 && Math.abs(p.y - y) < 4) { this.chime -= dt; if (this.chime < 0) { this.chime = 2.600; G.sfx('chime', 1 - d * .05); G.sparks(x, y + 1.100, z, 3, [[1, .9, .55], [1, 1, .9]], 1.400); } } }
      this.wob = Math.max(0, this.wob - dt * .45); const w = this.wob, t = this.t;
      if (kind === 'fireworks') set(part, x, y + ph + .02, z, Math.sin(t * (w ? 13 : 1.700)) * (.06 + w * .85), yaw, 0); else if (kind === 'parade') { const h = Math.abs(Math.sin(t * 9)) * w; set(part, x, y + ph + h * .3, z, 0, yaw + Math.sin(t * 5) * w * .5, 0, 1 - h * .06, 1 + h * .14, 1 - h * .06); } else if (kind === 'fountain') set(part, x, y + ph + .07 * Math.sin(t * 2) + w * .5, z, 0, t * (1 + w * 9), 0, .8); else set(part, x, y + ph + .05 * Math.sin(t * 2) + w * .25, z, 0, yaw + Math.sin(t * .8) * .3, Math.sin(t * 1.700) * .08, .62);
      if (this.on) { this.st += dt; show.step(this, G, dt); if (this.st > show.len) { this.on = false; if (show.stop) show.stop(this); } }
    },
    render(X, G) { const old = G.save.sec >> i & 1, k = (kind === 'chorus' ? .5 : 1) * (this.done ? .16 : .24 + .08 * Math.sin(this.t * 2.500)); X.sprite(x, y + .9, z, 2.300, 2.300, 0, 1, .8, old ? .75 : .4, k, 1, SPR.glow); if (!this.done) for (let n = 0; n < 2; n++) { const a = this.t * 1.100 + n * Math.PI, q = .13 + .05 * Math.sin(this.t * 4 + n); X.sprite(x + Math.sin(a) * .62, y + .9 + Math.sin(a * 1.600) * .4, z + Math.cos(a) * .62, q, q, a, 1, .93, .65, .95, 1, SPR.spark); } if (this.on && show.render) show.render(this, X, G); } };
  if (show.prep) show.prep(W, e); W.lights.push({ x, y: y + 1.100, z: z + .3, r: 3.500, c: [.5, .34, .16] }); W.ents.push(e);
}

/* ---------------------------------------------------------------- bubbles over the active bear */
let emo = null, announced = false;
function bubbles(W) { W.ents.push({ type: 'decor', x: 0, y: 0, z: 0, update(dt, G) { if (G.mode !== 'playing') return; if (W.ng && !announced && G.runT > .45) { announced = true; emo = { s: SPR.rule + G.world, t: 0, l: 2.200, k: .62 }; } if (emo && (emo.t += dt) > emo.l) emo = null; }, render(X, G) { if (!emo || G.mode !== 'playing') return; const p = G.player, t = emo.t, i = t < .28 ? M.smooth(0, .18, t) * (1 + Math.sin(Math.min(1, t / .28) * Math.PI) * .22) : 1, k = Math.max(.01, i * (1 - M.smooth(emo.l - .18, emo.l, t))) * emo.k; X.sprite(p.x, p.y + p.h * (1 + (G.bears[p.id].headK - 1) * .5) + emo.k + (W.ng && G.world === 3 ? .42 : .1) + Math.sin(t * 5) * .03, p.z, k, k, Math.sin(t * 9) * .1 * Math.exp(-t * 2), 1, 1, 1, 1, 0, emo.s, 0, .4); } }); }

FB.Secrets = {
  KIND, SPOT, ALL, burst, note, confetti, rainbow, mini,
  place(i, B, W, G) { if (SPOT[i]) shrine(W, B, i, G); bubbles(W); },
  reset() { emo = null; announced = false; },
  emote(id) { emo = { s: SPR.emote + IDS.indexOf(id), t: 0, l: 1.350, k: .52 }; }, get showing() { return emo ? emo.s : -1; },
  entity: G => G.W.ents.find(e => e.type === 'secret') || null,
  found(G, i) { G.save.sec |= 1 << i; G.persist(); FB.Meta.unlock(8); if ((G.save.sec & ALL) === ALL) FB.Meta.unlock(9); },
  /* extra atlas cells; called once while the portraits are drawn */
  cells(atlas, paths) { IDS.forEach((id, i) => atlas.cell(SPR.emote + i, x => bearFace(x, id))); for (let i = 0; i < 5; i++) atlas.cell(SPR.rule + i, x => ruleCell(x, i, paths['ng' + i])); atlas.cell(SPR.note, x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-22, 34, 17, 13, -.35, 0, 7); x.ellipse(28, 24, 17, 13, -.35, 0, 7); x.fill(); x.fillRect(-12, -40, 8, 74); x.fillRect(38, -50, 8, 74); x.beginPath(); x.moveTo(-12, -42); x.lineTo(46, -54); x.lineTo(46, -34); x.lineTo(-12, -22); x.fill(); }); }
};
})();
