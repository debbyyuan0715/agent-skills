/* bears.js - the Five Bears rig (family art shared across the owner's games, extended here with walk cycle, dash forms,
   victory, dizzy and airborne poses). Local space: origin at the feet, y up is negative, a cub is ~100 units tall. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, { lerp, clamp } = FB;
  FB.IDS = FB.ORDER;

  /* hx/hy head radii, hY head centre, bx/by body radii, bY body centre, S overall scale */
  const LOOK = {
    pop: {
      S: 1.36, hx: 32.5, hy: 28, hY: -74, bx: 31, by: 30, bY: -34, eyeX: 13.8, eyeY: 0.5, eR: 7.1, mz: [15, 11, 11], earX: 23, earY: -20, earR: 9, leg: 13.5, legX: 15, arm: 14, shY: -52, shX: 25,
      fur: '#f0b441', light: '#ffdc84', dark: '#cb8420', line: '#8a4f14', belly: '#fff0c9', muzzle: '#ffeec6', ear: '#c98238', nose: '#5a2f1c', iris: '#8a4a1c', brow: '#a8641c', blush: '#ff9f7a', pad: '#8a5530', lids: 0.06,
    },
    dot: {
      S: 1, hx: 33, hy: 28.5, hY: -65, bx: 20.5, by: 20.5, bY: -24, eyeX: 15.6, eyeY: 2.5, eR: 8.7, mz: [11.5, 8.4, 12], earX: 25, earY: -21, earR: 10.5, leg: 10, legX: 10.5, arm: 10, shY: -36, shX: 16,
      fur: '#f6bb48', light: '#ffe294', dark: '#d48d2a', line: '#8f5417', belly: '#fff3d2', muzzle: '#fff1cf', ear: '#eb9a63', nose: '#5a2f1c', iris: '#8a4517', brow: '#a35f1c', blush: '#ff8a90', pad: '#7a4a2c', lids: 0,
    },
    mochi: {
      S: 1, hx: 34, hy: 28.5, hY: -64, bx: 22.5, by: 21.5, bY: -24, eyeX: 15.4, eyeY: 3, eR: 8.2, mz: [10.5, 7.6, 12], earX: 25, earY: -20.5, earR: 9.5, leg: 10.5, legX: 11, arm: 10.5, shY: -36, shX: 17.5,
      fur: '#fbf7f0', light: '#ffffff', dark: '#d3cbd4', line: '#8d8296', belly: '#fffdf6', muzzle: '#ffffff', ear: '#ffcfd2', nose: '#3a2a2c', iris: '#4a3234', brow: '#a79aa8', blush: '#ff9fb2', pad: '#c9a8ac', lids: 0,
    },
    ink: {
      S: 1, hx: 33, hy: 28.5, hY: -64, bx: 20.5, by: 20.5, bY: -25, eyeX: 15.6, eyeY: 1.5, eR: 8.6, mz: [12.5, 9.2, 11.5], earX: 25, earY: -21, earR: 10, leg: 10.5, legX: 15, arm: 10.5, shY: -36, shX: 16,
      fur: '#3d3a4c', light: '#6f6b88', dark: '#23212e', line: '#15131c', belly: '#4a4659', muzzle: '#f0c890', ear: '#6a5a6a', nose: '#2a1a18', iris: '#a5642a', brow: '#14121a', blush: '#e0788a', pad: '#8c6a5c', lids: 0,
    },
    bao: {
      S: 1.16, hx: 34, hy: 28.5, hY: -67, bx: 26, by: 24, bY: -27, eyeX: 14.8, eyeY: 2.5, eR: 7.9, mz: [11, 7.8, 12], earX: 25.5, earY: -21, earR: 10.5, leg: 12.5, legX: 13, arm: 12.5, shY: -40, shX: 20,
      fur: '#fcf8f1', light: '#ffffff', dark: '#d5cdd2', line: '#57505c', belly: '#ffffff', muzzle: '#ffffff', ear: '#4d4959', nose: '#2c2024', iris: '#7a4826', brow: '#57505c', blush: '#ffabb4', pad: '#77707c', lids: 0,
      limb: '#35323f', limbLight: '#625e72', limbLine: '#17151d',
    },
  };
  FB.BEAR_LOOK = LOOK;

  /* ---------- cached gradients (created in local space, valid under any transform) ---------- */
  const gcache = new WeakMap();
  function grads(c, id) {
    let m = gcache.get(c);
    if (!m) gcache.set(c, (m = {}));
    if (m[id]) return m[id];
    const L = LOOK[id];
    const rad = (x, y, r, a, b, d) => { const g = c.createRadialGradient(x, y, 1, x * 0.4, y * 0.2, r); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, d); return g; };
    const iris = c.createLinearGradient(0, -L.eR, 0, L.eR);
    iris.addColorStop(0, FB.mix(L.iris, '#120608', 0.85)); iris.addColorStop(0.55, FB.mix(L.iris, '#120608', 0.4)); iris.addColorStop(1, FB.mix(L.iris, '#ffcf8a', 0.18));
    const blush = c.createRadialGradient(0, 0, 0, 0, 0, 8.5);
    blush.addColorStop(0, FB.rgba(L.blush, 0.85)); blush.addColorStop(0.5, FB.rgba(L.blush, 0.5)); blush.addColorStop(1, FB.rgba(L.blush, 0));
    return (m[id] = {
      head: rad(-L.hx * 0.35, -L.hy * 0.55, L.hx * 1.25, L.light, L.fur, L.dark),
      body: rad(-L.bx * 0.3, -L.by * 0.5, L.bx * 1.45, L.light, L.fur, L.dark),
      belly: rad(-3, -6, L.bx, '#ffffff', L.belly, FB.mix(L.belly, L.dark, 0.35)), iris, blush,
    });
  }

  /* ---------- animation state ---------- */
  FB.newAnim = () => ({
    t: Math.random() * 20, blink: 0, blinkT: FB.rand(0.6, 3), ear: 0, earT: FB.rand(1, 4), tilt: 0, tiltTo: 0, tiltT: FB.rand(1, 5), sq: 0, sqv: 0, hop: 0, hopv: 0,
    face: 1, faceTo: 1, lx: 0, ly: 0, lxT: 0, lyT: 0, lookT: FB.rand(1, 4), atk: -1, atkDur: 0.5, windK: 0.35, expr: null, exprT: 0, act: 0, actT: FB.rand(1.5, 5), pop: 1, combo: 0, prop: 1, flash: 0, mv: 0, run: 0, dash: 0, win: 0, dizzy: 0, spin: 0, lean: 0,
  });
  const A = (FB.Anim = {});
  A.squash = (a, v) => { a.sqv += v; };
  A.hop = (a, v) => { a.hopv = v; };
  A.express = (a, e, t) => { a.expr = e; a.exprT = t; };
  A.spawn = (a) => { a.pop = 0; A.squash(a, 3); A.express(a, 'happy', 0.9); };
  A.attack = (a, wind, cd) => { a.atk = 0; a.atkDur = clamp(cd * 0.92, 0.3, 0.62 + wind); a.windK = clamp(wind / a.atkDur, 0.15, 0.6); a.combo++; A.express(a, 'attack', a.atkDur + 0.12); };
  A.lookAt = (a, dx, dy) => { const m = Math.hypot(dx, dy) || 1; a.lxT = dx / m; a.lyT = dy / m; a.lookT = 1.2; if (Math.abs(dx) > 0.15 * m) a.faceTo = dx > 0 ? 1 : -1; };
  /** Feed movement each frame: vx,vy px/s, mode flags. */
  A.drive = (a, id, vx, vy, dt, o) => { o = o || {}; const v = Math.hypot(vx, vy), k = Math.min(1, v / 130); a.mv = FB.damp(a.mv, k, 14, dt); a.run += dt * (6 + v * 0.045) * (id === 'pop' ? 0.8 : id === 'ink' ? 1.15 : 1); if (v > 25) { a.lxT = vx / v; a.lyT = (vy / v) * 0.9; a.lookT = 0.6; if (Math.abs(vx) > 18) a.faceTo = vx > 0 ? 1 : -1; } a.lean = FB.damp(a.lean, clamp(Math.abs(vx) / 260, 0, 1) * 0.13, 10, dt); a.dash = FB.damp(a.dash, o.dash ? 1 : 0, o.dash ? 30 : 12, dt); a.win = o.win ? 1 : 0; a.dizzy = o.dizzy ? 1 : 0; };
  A.update = (a, id, dt) => {
    a.t += dt;
    if ((a.blinkT -= dt) <= 0) { a.blink = 1; a.blinkT = Math.random() < 0.2 ? 0.28 : FB.rand(1.8, 4.6); }
    a.blink = Math.max(0, a.blink - dt * 6.5);
    if ((a.earT -= dt) <= 0) { a.ear = 1; a.earT = FB.rand(2, 5.5); }
    a.ear = Math.max(0, a.ear - dt * 2.2);
    if ((a.tiltT -= dt) <= 0) { a.tiltTo = Math.abs(a.tiltTo) > 0.01 ? 0 : FB.pick([-1, 1]) * FB.rand(0.07, 0.15); a.tiltT = FB.rand(1.4, 4); }
    a.tilt = FB.damp(a.tilt, a.tiltTo, 6, dt);
    if ((a.lookT -= dt) <= 0) { a.lxT = FB.pick([0, 0, -0.7, 0.7]); a.lyT = FB.pick([0, 0, -0.4, 0.3]); a.lookT = FB.rand(1.2, 3.2); }
    a.lx = FB.damp(a.lx, a.lxT, 12, dt); a.ly = FB.damp(a.ly, a.lyT, 12, dt);
    a.face = FB.damp(a.face, a.faceTo, 16, dt);
    // squash spring + hop
    const h = Math.min(dt, 0.033);
    a.sqv += (-260 * a.sq - 15 * a.sqv) * h; a.sq = clamp(a.sq + a.sqv * h, -0.42, 0.42);
    if (a.hop > 0 || a.hopv > 0) { a.hop += a.hopv * h; a.hopv -= 620 * h; if (a.hop <= 0) { a.hop = 0; a.hopv = 0; A.squash(a, -4.2); } }
    if (a.pop < 1) a.pop = Math.min(1, a.pop + dt * 2.6);
    if (a.exprT > 0 && (a.exprT -= dt) <= 0) a.expr = null;
    if (a.atk >= 0 && (a.atk += dt / a.atkDur) >= 1) a.atk = -1;
    a.flash = Math.max(0, a.flash - dt * 3);
    a.prop = Math.min(1, a.prop + dt * 2.4);
    if (a.act > 0) a.act = Math.max(0, a.act - dt); else if ((a.actT -= dt) <= 0) { a.act = 1.6; a.actT = FB.rand(3, 7); if (id === 'ink' || id === 'dot') A.hop(a, 0); }
  };

  /* ---------- pose: hand targets [x,y] for left(-x)/right(+x) + body offsets ---------- */
  const P = (lx, ly, rx, ry, o) => Object.assign({ lx, ly, rx, ry, dx: 0, dy: 0, rot: 0, sq: 0 }, o);
  const POSES = {
    pop:   { idle: P(-36, -26, 36, -26), wind: P(-37, -106, 37, -106, { dy: -5, sq: 0.1 }), hit: P(-34, -8, 34, -8, { dy: 7, sq: -0.2 }) },
    dot:   { idle: P(-24, -20, 23, -32), wind: P(-22, -24, 15, -47, { rot: -0.07, sq: 0.06 }), hit: P(-26, -28, 19, -48, { dx: 4, rot: 0.1, sq: -0.05 }) },
    mochi: { idle: P(-25, -17, 25, -17), wind: P(-17, -100, 15, -102, { dx: -3, rot: -0.12, sq: 0.1 }), hit: P(-14, -30, 39, -38, { dx: 6, rot: 0.15, sq: -0.12 }) },
    ink:   { idle: P(-29, -33, 27, -44), wind: P(-26, -42, -6, -30, { dx: -6, rot: -0.12, sq: -0.09 }), hit: P(-24, -24, 45, -42, { dx: 10, rot: 0.12, sq: 0.07 }) },
    ink2:  { idle: P(-29, -33, 27, -44), wind: P(-34, -56, 20, -26, { dx: -5, rot: -0.1, sq: -0.09 }), hit: P(40, -54, 16, -24, { dx: 10, rot: 0.14, sq: 0.07 }) },
    bao:   { idle: P(-12, -23, 15, -25), wind: P(-17, -104, 17, -106, { dx: -3, rot: -0.1, sq: 0.1 }), hit: P(-10, -34, 39, -42, { dx: 6, rot: 0.16, sq: -0.13 }) },
  };
  const mixPose = (a, b, t) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], t); return o; };
  function poseOf(id, a) {
    const set = id === 'ink' && a.combo % 2 ? POSES.ink2 : POSES[id], t = a.t;
    let p = mixPose(set.idle, set.idle, 0);
    p.sq += Math.sin(t * 2.6) * 0.018; // breathing
    // idle personalities
    const act = a.act > 0 ? Math.sin((1 - a.act / 1.6) * Math.PI) : 0;
    if (id === 'ink') { const b = Math.abs(Math.sin(t * 3.6)); p.dy -= b * 3.4; p.sq += (b - 0.5) * 0.05; p.lx += Math.sin(t * 3.6) * 2; p.ry += Math.cos(t * 3.6) * 3; p.rx += act * 12; p.lx += act * 5; }
    if (id === 'dot') { p.dy -= Math.abs(Math.sin(t * 2.3)) * 1.6; p.rx = lerp(p.rx, 15, act); p.ry = lerp(p.ry, -47, act); p.blow = act; }
    if (id === 'mochi') { p.rot += Math.sin(t * 1.35) * 0.055; p.sq -= act * 0.05; p.ly -= act * 5; p.ry -= act * 5; p.doze = act; }
    if (id === 'bao') { p.ly = lerp(p.ly, -38, act); p.ry = lerp(p.ry, -40, act); p.nib = act; p.rot += Math.sin(t * 1.7) * 0.02; }
    if (id === 'pop') { p.rot += Math.sin(t * 1.15) * 0.03; p.lx -= Math.sin(t * 1.15) * 2; p.rx -= Math.sin(t * 1.15) * 2; }
    if (a.mv > 0.02 && !a.win) { // bouncy waddle: arms swing against the feet
      const q = a.run, s = Math.sin(q), m = a.mv; p.dy -= Math.abs(Math.cos(q)) * 5.5 * m; p.sq += (Math.abs(Math.cos(q)) - 0.55) * 0.09 * m; p.rot += s * 0.075 * m + a.lean * m; if (id !== 'bao') { p.lx = lerp(p.lx, p.lx - s * 9 + 3, m); p.ly = lerp(p.ly, p.ly - Math.max(0, s) * 9, m); p.rx = lerp(p.rx, p.rx - s * 9 + 3, m * (id === 'dot' ? 0.4 : 1)); p.ry = lerp(p.ry, p.ry - Math.max(0, -s) * 9, m); } p.blow = 0; p.doze = 0; }
    if (a.dash > 0.05 && a.atk < 0) { const d = a.dash; p.rot += 0.3 * d; p.sq -= 0.16 * d; if (id !== 'bao') { p.lx = lerp(p.lx, -LOOK[id].bx - 20, d); p.ly = lerp(p.ly, -48, d); p.rx = lerp(p.rx, id === 'ink' ? LOOK[id].bx + 22 : LOOK[id].bx - 6, d); p.ry = lerp(p.ry, id === 'ink' ? -44 : -22, d); } }
    if (a.win) { const w = Math.sin(a.t * 9); p.dy -= Math.abs(w) * 13; p.sq += (Math.abs(w) - 0.5) * 0.12; p.rot += Math.sin(a.t * 4.5) * 0.1; const L = LOOK[id]; if (id !== 'bao') { p.lx = -L.hx - 6 - w * 4; p.ly = L.hY - 24 - Math.abs(w) * 6; p.rx = L.hx + 6 - w * 4; p.ry = L.hY - 24 - Math.abs(w) * 6; } else { p.lx = -14; p.rx = 15; p.ly = p.ry = L.hY - 44 - Math.abs(w) * 5; } p.up = 1; }
    if (a.dizzy) { p.sq -= 0.16; p.rot += Math.sin(a.t * 2.4) * 0.09; p.dy += 4; p.ly = p.ry = -8; }
    if (a.expr === 'happy' && !a.win) { const b = Math.sin(t * 13) * 3; p.lx = -LOOK[id].hx - 9; p.ly = -58 - b; p.rx = LOOK[id].hx + 9; p.ry = -58 + b; p.nib = 0; p.blow = 0; if (id === 'bao') { p.lx = -12; p.ly = -25 - b; p.rx = 15; p.ry = -27 - b; } }
    if (a.atk >= 0) {
      const k = a.atk, w = a.windK;
      if (k < w) p = mixPose(p, set.wind, FB.ease.outCubic(k / w));
      else if (k < w + 0.16) p = mixPose(set.wind, set.hit, FB.ease.outCubic((k - w) / 0.16));
      else p = mixPose(set.hit, p, FB.ease.inOut(clamp((k - w - 0.24) / (0.76 - w), 0, 1)));
    }
    return p;
  }

  /* ---------- parts ---------- */
  FB.LOOK = LOOK;
  function headPath(c, rx, ry) { // chubby-cheeked rounded head
    c.beginPath(); c.moveTo(0, -ry);
    c.bezierCurveTo(rx * 0.6, -ry * 1.02, rx * 0.96, -ry * 0.58, rx * 0.99, ry * 0.06);
    c.bezierCurveTo(rx * 1.09, ry * 0.7, rx * 0.56, ry * 1.01, 0, ry);
    c.bezierCurveTo(-rx * 0.56, ry * 1.01, -rx * 1.09, ry * 0.7, -rx * 0.99, ry * 0.06);
    c.bezierCurveTo(-rx * 0.96, -ry * 0.58, -rx * 0.6, -ry * 1.02, 0, -ry); c.closePath();
  }
  function bodyPath(c, rx, ry) { // soft pear
    c.beginPath(); c.moveTo(0, -ry);
    c.bezierCurveTo(rx * 0.75, -ry, rx * 0.98, -ry * 0.2, rx, ry * 0.3);
    c.bezierCurveTo(rx, ry * 0.92, rx * 0.5, ry, 0, ry);
    c.bezierCurveTo(-rx * 0.5, ry, -rx, ry * 0.92, -rx, ry * 0.3);
    c.bezierCurveTo(-rx * 0.98, -ry * 0.2, -rx * 0.75, -ry, 0, -ry); c.closePath();
  }
  function limb(c, x0, y0, x1, y1, w, fill, light, line, bend, pad) {
    const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2 + Math.abs(bend) * 0.4;
    c.lineCap = 'round'; c.lineJoin = 'round';
    D.ell(c, x1, y1, w * 0.62 + 1.6, w * 0.6 + 1.6); D.fs(c, line);
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1);
    c.strokeStyle = line; c.lineWidth = w + 3.4; c.stroke();
    c.strokeStyle = fill; c.lineWidth = w; c.stroke();
    D.ell(c, x1, y1, w * 0.62, w * 0.6); D.fs(c, fill, null);
    c.beginPath(); c.moveTo(x0 - w * 0.18, y0); c.quadraticCurveTo(mx - w * 0.2, my - w * 0.14, x1 - w * 0.2, y1 - w * 0.18);
    c.strokeStyle = light; c.globalAlpha *= 0.6; c.lineWidth = w * 0.3; c.stroke(); c.globalAlpha /= 0.6;
    if (pad) { // tiny claws
      c.fillStyle = pad; for (let i = -1; i <= 1; i++) { D.ell(c, x1 + i * w * 0.27, y1 + w * 0.46, w * 0.09, w * 0.14); c.fill(); }
    }
  }
  function foot(c, x, L, col, light, line, dir, fy) {
    const w = L.leg; c.save(); c.translate(0, fy || 0);
    D.ell(c, x + dir * 1.6, -w * 0.46, w * 0.82, w * 0.56); D.fs(c, col, line, 2.2);
    D.ell(c, x + dir * 1.6 - w * 0.2, -w * 0.66, w * 0.36, w * 0.16); D.fs(c, light);
    c.fillStyle = L.pad; for (let i = -1; i <= 1; i++) { D.ell(c, x + dir * 1.6 + i * w * 0.32, -w * 0.18, w * 0.1, w * 0.13); c.fill(); } c.restore();
  }

  /** One glossy eye. open 0..1, slant>0 = determined, lid = resting heaviness */
  function eye(c, L, G, s, o) {
    const r = L.eR, rx = r * 0.93, ry = r * 1.1;
    if (o.mode === 'happy') {
      c.beginPath(); c.arc(0, r * 0.42, r * 0.92, Math.PI * 1.14, Math.PI * 1.86); c.strokeStyle = o.ink; c.lineWidth = r * 0.42; c.lineCap = 'round'; c.stroke(); return;
    }
    if (o.mode === 'dizzy') { c.beginPath(); for (let i = 0; i < 26; i++) { const q = i * 0.5, z = r * (0.1 + i * 0.034); c.lineTo(Math.cos(q * s) * z, Math.sin(q * s) * z); } c.strokeStyle = o.ink; c.lineWidth = r * 0.22; c.lineCap = 'round'; c.stroke(); return; }
    if (o.open < 0.16) {
      c.beginPath(); c.arc(0, -r * 0.28, r * 0.9, Math.PI * 0.14, Math.PI * 0.86); c.strokeStyle = o.ink; c.lineWidth = r * 0.36; c.lineCap = 'round'; c.stroke(); return;
    }
    const k = o.wide ? 1.08 : 1;
    D.ell(c, 0, 0, rx * k, ry * k); D.fs(c, '#fffdf9', FB.rgba(o.ink, 0.55), r * 0.1);
    const ix = o.lx * r * 0.16 - s * r * 0.04, iy = o.ly * r * 0.13 + r * 0.05, ir = r * (o.wide ? 0.78 : 0.95);
    c.save(); c.translate(ix, iy);
    D.ell(c, 0, 0, ir * 0.86, ir * 1.05); D.fs(c, G.iris);
    D.ell(c, 0, -r * 0.05, ir * 0.6, ir * 0.72); D.fs(c, '#150a0c');
    c.beginPath(); c.arc(0, r * 0.06, ir * 0.7, 0.5, Math.PI - 0.5); D.fs(c, null, 'rgba(255,206,140,.38)', r * 0.12);
    c.restore();
    // upper lid (fur coloured), only while blinking, squinting or scowling
    const f = 1 - o.open, up = Math.max(0, o.slant), dn = Math.max(0, -o.slant);
    const yi = ry * (-0.52 + 1.45 * f + up * 0.62), yo = ry * (-0.52 + 1.45 * f + dn * 0.5 - up * 0.1), ym = ry * (-1.02 + 1.95 * f + up * 0.42 + dn * 0.2), cy = 2 * ym - (yi + yo) / 2;
    const xi = -s * rx * 0.9, xo = s * rx * 0.9;
    if (f > 0.02 || o.slant) {
      c.beginPath(); c.moveTo(xi * 1.3, yi); c.bezierCurveTo(xi * 1.3, -ry * 1.6, xo * 1.3, -ry * 1.6, xo * 1.3, yo); c.lineTo(xo, yo); c.quadraticCurveTo(0, cy, xi, yi); c.closePath(); D.fs(c, o.skin);
    }
    // two crisp catchlights, anchored to the light rather than the gaze, always kept clear of the lid
    const hy = Math.max(iy * 0.6 - r * 0.38, ym + r * 0.42);
    D.ell(c, ix * 0.6 - r * 0.3, hy, r * 0.33, r * 0.36, -0.3); D.fs(c, '#ffffff');
    D.ell(c, ix * 0.6 + r * 0.34, iy * 0.6 + r * 0.42, r * 0.17, r * 0.17); D.fs(c, '#ffffff');
    // lash line with a small outer flick
    c.beginPath(); c.moveTo(xi, yi); c.quadraticCurveTo(0, cy, xo, yo); c.lineTo(xo * 1.24, yo - r * 0.2);
    c.strokeStyle = o.ink; c.lineWidth = r * 0.27; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }

  function mouth(c, kind, y, w, t) {
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#5a2a1c'; c.lineWidth = 1.7;
    const smile = (k) => { c.beginPath(); c.moveTo(-w * 0.62 * k, y - 0.6); c.quadraticCurveTo(-w * 0.34, y + w * 0.44, 0, y); c.quadraticCurveTo(w * 0.34, y + w * 0.44, w * 0.62 * k, y - 0.6); c.stroke(); };
    if (kind === 'open') { // joyful open mouth
      c.beginPath(); c.moveTo(-w * 0.62, y); c.quadraticCurveTo(0, y + w * 0.24, w * 0.62, y); c.quadraticCurveTo(w * 0.5, y + w * 1.02, 0, y + w * 1.04); c.quadraticCurveTo(-w * 0.5, y + w * 1.02, -w * 0.62, y); c.closePath(); D.fs(c, '#9c2f38', '#5a2a1c', 1.6);
      D.ell(c, 0, y + w * 0.76, w * 0.32, w * 0.2); D.fs(c, '#ff8f95');
    } else if (kind === 'fierce') { // little battle cry with one fang
      c.beginPath(); c.moveTo(-w * 0.55, y + w * 0.5); c.quadraticCurveTo(-w * 0.56, y - w * 0.06, 0, y + w * 0.04); c.quadraticCurveTo(w * 0.56, y - w * 0.06, w * 0.55, y + w * 0.5); c.quadraticCurveTo(0, y + w * 0.74, -w * 0.55, y + w * 0.5); c.closePath(); D.fs(c, '#9c2f38', '#5a2a1c', 1.6);
      D.poly(c, [-w * 0.36, y + w * 0.08, -w * 0.1, y + w * 0.1, -w * 0.22, y + w * 0.36]); D.fs(c, '#fff');
      D.ell(c, w * 0.06, y + w * 0.5, w * 0.26, w * 0.1); D.fs(c, '#ff8f95');
    } else if (kind === 'grin') { c.beginPath(); c.moveTo(-w * 0.6, y); c.quadraticCurveTo(0, y + w * 0.3, w * 0.6, y); c.quadraticCurveTo(w * 0.4, y + w * 0.66, 0, y + w * 0.66); c.quadraticCurveTo(-w * 0.4, y + w * 0.66, -w * 0.6, y); c.closePath(); D.fs(c, '#fffaf2', '#5a2a1c', 1.6); }
    else if (kind === 'wavy') { c.beginPath(); c.moveTo(-w * 0.6, y + w * 0.3); c.quadraticCurveTo(-w * 0.3, y, 0, y + w * 0.3); c.quadraticCurveTo(w * 0.3, y + w * 0.6, w * 0.6, y + w * 0.3); c.stroke(); }
    else if (kind === 'o') { D.ell(c, 0, y + w * 0.3, w * 0.24, w * 0.32); D.fs(c, '#9c2f38', '#5a2a1c', 1.6); }
    else if (kind === 'yawn') { D.ell(c, 0, y + w * 0.44, w * 0.36, w * 0.44); D.fs(c, '#9c2f38', '#5a2a1c', 1.6); D.ell(c, 0, y + w * 0.68, w * 0.22, w * 0.14); D.fs(c, '#ff8f95'); }
    else if (kind === 'chew') { D.ell(c, 0, y + w * 0.22, w * (0.34 + 0.08 * Math.sin(t * 22)), w * (0.14 + 0.1 * Math.abs(Math.sin(t * 11)))); D.fs(c, '#9c2f38', '#5a2a1c', 1.5); }
    else if (kind === 'sad') { c.beginPath(); c.moveTo(-w * 0.42, y + w * 0.44); c.quadraticCurveTo(0, y + w * 0.02, w * 0.42, y + w * 0.44); c.stroke(); }
    else smile(1);
  }

  const bowtie = (c, y, t) => {
    c.save(); c.translate(0, y); c.rotate(Math.sin(t * 2.6) * 0.03); c.lineJoin = 'round';
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      c.beginPath(); c.moveTo(1, -2.5); c.bezierCurveTo(7, -9.5, 17, -10.5, 18.5, -6.5); c.quadraticCurveTo(20.5, 1, 18, 7.5); c.bezierCurveTo(15, 10.5, 7, 8, 1, 3); c.closePath(); D.fs(c, '#e8343f', '#85141f', 1.9);
      c.fillStyle = '#fff'; for (const [x, yy, r] of [[7, -2.8, 1.5], [12.6, -5, 1.6], [12.2, 1.2, 1.7], [16.6, -1.6, 1.3], [7.4, 2.9, 1.2], [15.8, 5, 1.4]]) { D.ell(c, x, yy, r, r); c.fill(); }
      c.restore();
    }
    D.rr(c, -4, -4.6, 8, 9.4, 3.2); D.fs(c, '#ff5560', '#85141f', 1.9); D.ell(c, 0, 0, 1.4, 1.4); D.fs(c, '#fff'); c.restore();
  };
  function wand(c, x, y, ang, t, blow) {
    c.save(); c.translate(x, y); c.rotate(ang); c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -13); c.strokeStyle = '#a83572'; c.lineWidth = 4.8; c.stroke(); c.strokeStyle = '#ff86bd'; c.lineWidth = 2.7; c.stroke();
    D.ell(c, 0, -20, 7.4, 7.4); D.fs(c, 'rgba(210,240,255,.45)', '#a83572', 5); D.ell(c, 0, -20, 7.4, 7.4); D.fs(c, null, '#ff9ccb', 2.8);
    D.ell(c, -2.4, -22.6, 1.7, 1.1, -0.6); D.fs(c, '#fff');
    c.restore();
    if (blow > 0.15) { const r = 3 + blow * 7; const a = ang, bx = x + Math.sin(a) * 20 + 9 + r * 0.6, by = y - Math.cos(a) * 20 - 3; D.ell(c, bx, by, r, r); D.fs(c, 'rgba(255,196,226,.4)', 'rgba(255,120,185,.95)', 1.4); D.ell(c, bx - r * 0.35, by - r * 0.4, r * 0.24, r * 0.17, -0.6); D.fs(c, '#fff'); }
  }
  FB.drawCarrot = (c, x, y, ang, L, bite) => { // tip points along +y
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(L / 40, L / 40); c.lineJoin = 'round';
    for (const [a, l] of [[-0.55, 13], [0.55, 13], [0, 17]]) { c.save(); c.translate(0, -17); c.rotate(a); c.beginPath(); c.moveTo(-1.5, 2); c.quadraticCurveTo(-6.5, -l * 0.6, 0, -l); c.quadraticCurveTo(6.5, -l * 0.6, 1.5, 2); c.closePath(); D.fs(c, a ? '#57a63c' : '#79c956', '#2c6420', 1.9); c.restore(); }
    c.beginPath(); c.moveTo(-9.5, -13); c.quadraticCurveTo(0, -21, 9.5, -13); c.quadraticCurveTo(9, 6, 1.6, 21.5); c.quadraticCurveTo(0, 23.5, -1.6, 21.5); c.quadraticCurveTo(-9, 6, -9.5, -13); c.closePath();
    D.fs(c, '#ff8b2c', '#a04608', 2.2);
    c.strokeStyle = 'rgba(180,74,8,.75)'; c.lineWidth = 1.5; c.lineCap = 'round';
    for (const [x1, y1, w] of [[-8, -6, 6], [3, 0, 5], [-5.5, 6, 4.6], [1, 12, 2.8]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 + w, y1 + 0.8); c.stroke(); }
    c.beginPath(); c.moveTo(-5.4, -10); c.quadraticCurveTo(-5.4, 0, -2.4, 9); c.strokeStyle = 'rgba(255,220,160,.8)'; c.lineWidth = 2.1; c.stroke();
    if (bite) { D.ell(c, 9, -10, 4.4, 4.4); D.fs(c, '#ffd09a', '#a04608', 1.4); }
    c.restore();
  };

  /* ---------- head ---------- */
  function drawHead(c, id, a, expr, p) {
    const L = LOOK[id], G = grads(c, id), panda = id === 'bao';
    const wig = (a.ear > 0 ? Math.sin(a.ear * 22) * a.ear * 0.2 : 0) + (a.wind ? Math.sin(a.t * 15) * 0.07 * a.wind : 0);
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * L.earX, L.earY); c.rotate(s * wig + (expr === 'attack' ? s * 0.16 : expr === 'sad' ? s * 0.35 : 0));
      const ec = panda ? L.limb : L.fur, el = panda ? L.limbLine : L.line;
      D.ell(c, s * 2, -3, L.earR, L.earR * 0.98); D.fs(c, ec, el, 2.3);
      D.ell(c, s * 1.6, -1.8, L.earR * 0.58, L.earR * 0.55); D.fs(c, L.ear);
      c.beginPath(); c.arc(s * 2, -3, L.earR * 0.8, -2.5, -1.2); D.fs(c, null, panda || id === 'ink' ? 'rgba(200,195,230,.55)' : 'rgba(255,255,255,.7)', 1.6);
      c.restore();
    }
    headPath(c, L.hx, L.hy); D.fs(c, G.head, L.line, 2.4);
    // fluffy crown tuft and cheek fluff break up the silhouette
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-6, -L.hy + 1); c.quadraticCurveTo(-6.5, -L.hy - 5.5, -1.6, -L.hy - 7); c.quadraticCurveTo(-3, -L.hy - 3.4, 0, -L.hy - 2.6); c.quadraticCurveTo(1, -L.hy - 7.4, 6.6, -L.hy - 6.2); c.quadraticCurveTo(3.4, -L.hy - 3, 6, -L.hy + 1);
    D.fs(c, id === 'ink' ? L.fur : FB.mix(L.fur, L.light, 0.35), L.line, 1.8);
    D.ell(c, 0, -L.hy + 3.6, 8, 3.4); D.fs(c, id === 'ink' ? '#45425a' : FB.mix(L.fur, L.light, 0.45));
    c.strokeStyle = FB.rgba(id === 'ink' ? L.light : L.dark, 0.55); c.lineWidth = 1.3;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = 6 + i * 5; c.beginPath(); c.moveTo(s * (L.hx * 0.93 - i * 2), y); c.quadraticCurveTo(s * (L.hx * 0.84 - i * 2.4), y + 2.4, s * (L.hx * 0.8 - i * 3), y - 0.6); c.stroke(); }
    // rim light on the sunny side
    c.beginPath(); c.ellipse(0, 0, L.hx * 0.88, L.hy * 0.87, 0, Math.PI * 1.08, Math.PI * 1.42); c.strokeStyle = id === 'ink' ? 'rgba(190,184,232,.6)' : 'rgba(255,255,255,.8)'; c.lineWidth = 2.6; c.stroke();

    // everything on the face shifts slightly with gaze for a 3D head-turn feel
    c.save(); c.translate(a.lx * 2 + 1.2, a.ly * 1.3);
    if (panda) for (const s of [-1, 1]) { c.save(); c.translate(s * (L.eyeX + 1), L.eyeY + 1.6); c.rotate(s * 0.55); D.ell(c, 0, 0, 9.8, 12.2); D.fs(c, '#38343f'); c.restore(); }
    for (const s of [-1, 1]) { c.save(); c.translate(s * (L.hx * 0.69), L.eyeY + 11.5); c.scale(1.05, 0.78); c.fillStyle = G.blush; c.fillRect(-9, -9, 18, 18); c.restore(); }
    const [mw, mh, my] = L.mz;
    if (id !== 'mochi' && !panda) { D.ell(c, 0, my + 0.4, mw, mh); D.fs(c, L.muzzle, FB.rgba(L.line, id === 'ink' ? 0.55 : 0.3), 1.2); D.ell(c, -mw * 0.3, my - mh * 0.42, mw * 0.4, mh * 0.26); D.fs(c, 'rgba(255,255,255,.55)'); }
    else { D.ell(c, 0, my + 0.4, mw, mh); D.fs(c, 'rgba(255,255,255,.9)', 'rgba(160,140,160,.28)', 1.1); }

    // eyes
    const ink = panda ? '#0e0c12' : id === 'ink' ? '#0b0a10' : '#3a1d16', skin = panda ? '#38343f' : L.fur;
    let open = 1 - L.lids * 0.55, slant = 0, mode = null, wide = false;
    if (id === 'mochi' && p && p.doze) open -= p.doze * 0.3;
    if (id === 'ink') slant = 0.2;
    if (expr === 'attack') { slant = id === 'ink' ? 0.42 : 0.3; open = 0.98; }
    else if (expr === 'dash') { slant = id === 'ink' ? 0.5 : 0.4; open = 0.95; }
    else if (expr === 'dizzy') mode = 'dizzy';
    else if (expr === 'happy') mode = 'happy';
    else if (expr === 'hit') { wide = true; open = 1; slant = 0; }
    else if (expr === 'sad') { slant = -0.55; open = 0.86; }
    else if (expr === 'worry') { slant = -0.3; open = 0.97; }
    else if (expr === 'sleep') { slant = 0; open = 0.02; }
    if (a.blink > 0 && !mode && !wide && expr !== 'sleep' && expr !== 'dash') open *= 1 - Math.sin(Math.min(1, a.blink) * Math.PI) * 1;
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * L.eyeX, L.eyeY);
      let o = open; if (id === 'dot' && p && p.blow > 0.4 && s > 0 && expr !== 'attack') o *= 0.6; // Dot squints one eye while aiming a bubble
      eye(c, L, G, s, { open: o, slant, mode, wide, ink: mode && (panda) ? '#fff8f0' : mode && id === 'ink' ? '#ffe9cf' : ink, skin, lx: a.lx, ly: a.ly });
      // brows
      const by = -L.eR * (panda ? 1.95 : 1.72) - (wide ? 2.4 : 0) - (mode ? 1.2 : 0);
      const inn = expr === 'attack' || expr === 'dash' ? 2 : expr === 'sad' ? -2.6 : expr === 'worry' ? -2.2 : expr === 'sleep' ? 0 : id === 'ink' ? 2 : id === 'pop' ? -0.9 : -0.3, out = expr === 'attack' || expr === 'dash' ? -1.4 : expr === 'sad' ? 1.6 : expr === 'worry' ? 1.2 : 0.7;
      c.beginPath(); c.moveTo(-s * L.eR * 0.6, by + inn); c.quadraticCurveTo(0, by - 1.7 + (inn + out) * 0.3, s * L.eR * 0.68, by + out);
      c.strokeStyle = L.brow; c.lineWidth = id === 'ink' ? 3 : id === 'pop' ? 3 : 2.1; c.lineCap = 'round'; if (!panda || expr) c.stroke();
      c.restore();
    }
    // nose + mouth
    const ny = my - mh * 0.44, nw = id === 'pop' ? 6 : 4.4;
    c.beginPath(); c.moveTo(-nw, ny - nw * 0.36); c.quadraticCurveTo(0, ny - nw * 0.95, nw, ny - nw * 0.36); c.quadraticCurveTo(nw * 0.85, ny + nw * 0.56, 0, ny + nw * 0.78); c.quadraticCurveTo(-nw * 0.85, ny + nw * 0.56, -nw, ny - nw * 0.36); c.closePath(); D.fs(c, L.nose, '#26120e', 1);
    D.ell(c, -nw * 0.3, ny - nw * 0.26, nw * 0.34, nw * 0.18, -0.2); D.fs(c, 'rgba(255,255,255,.8)');
    const mk = expr === 'attack' ? (id === 'dot' ? 'o' : id === 'ink' ? 'fierce' : 'open') : expr === 'dash' ? 'grin' : expr === 'dizzy' ? 'wavy' : expr === 'happy' ? 'open' : expr === 'hit' ? 'o' : expr === 'sad' ? 'sad' : expr === 'worry' ? 'wavy' : expr === 'sleep' ? (Math.sin(a.t * 0.9) > 0.86 ? 'yawn' : 'smile') : p && p.blow > 0.4 ? 'o' : p && p.nib > 0.4 ? 'chew' : 'smile';
    const m0 = ny + nw * 0.78;
    if (mk === 'smile') { c.beginPath(); c.moveTo(0, m0); c.lineTo(0, m0 + 1.8); c.strokeStyle = '#5a2a1c'; c.lineWidth = 1.5; c.lineCap = 'round'; c.stroke(); }
    mouth(c, mk, m0 + (mk === 'smile' ? 1.7 : 1.2), id === 'pop' ? 9.6 : 7.6, a.t);
    c.restore();
  }

  /* ---------- whole bear ---------- */
  /** Draw at (x, y=feet). size = pixel height of a cub. o: {alpha, shadow, facing, flash} */
  FB.drawBear = (c, id, x, y, size, a, o) => {
    o = o || {};
    const L = LOOK[id], G = grads(c, id), k = (size / 100) * L.S * (o.trueScale || 1), p = poseOf(id, a);
    const sq = clamp(a.sq + p.sq, -0.4, 0.4), pop = a.pop < 1 ? FB.ease.outBack(a.pop) : 1, hop = a.hop;
    if (o.shadow !== false) D.shadow(c, x, y + 1 + (o.z || 0), k * (L.bx * 1.25) * (1 - Math.min(0.5, (hop + (o.z || 0)) / 200)) * pop, k * 9 * pop, 0.22);
    c.save();
    if (o.alpha != null) c.globalAlpha = o.alpha;
    c.translate(x, y - (hop * size) / 100);
    const fx = Math.abs(a.face) < 0.6 ? 0.6 * (a.face < 0 ? -1 : 1) : a.face;
    c.scale(k * fx * (1 - sq * 0.75) * pop, k * (1 + sq) * pop);
    if (a.spin) { c.translate(0, -44); c.rotate(a.spin); c.translate(0, 44); }
    c.translate(p.dx, 0); c.rotate(p.rot * 0.55);
    const panda = id === 'bao', lc = panda ? L.limb : L.fur, ll = panda ? L.limbLight : L.light, lo = panda ? L.limbLine : L.line;
    // legs
    const legX = L.legX;
    for (const s of [-1, 1]) { const st = Math.sin(a.run + (s > 0 ? Math.PI : 0)), m2 = a.dizzy ? 0 : a.mv, fy = -Math.max(0, st) * L.leg * 0.95 * m2, fx2 = s * legX * (a.dizzy ? 1.5 : 1 - m2 * 0.28) + Math.cos(a.run + (s > 0 ? Math.PI : 0)) * L.leg * 0.85 * m2; limb(c, s * L.bx * 0.45, -L.leg * 1.5 + p.dy * 0.7, fx2, fy - L.leg * 0.72, L.leg * 1.25, lc, ll, lo, s * (id === 'ink' ? 3 : 0)); foot(c, fx2, L, lc, ll, lo, s, fy); }
    c.translate(0, p.dy);
    // tail nub is hidden from the front; body
    c.save(); c.translate(0, L.bY); bodyPath(c, L.bx, L.by); D.fs(c, G.body, L.line, 2.4);
    if (id !== 'ink') { D.ell(c, 0, L.by * 0.2, L.bx * 0.66, L.by * 0.68); D.fs(c, G.belly); }
    else { D.ell(c, 0, L.by * 0.2, L.bx * 0.62, L.by * 0.62); D.fs(c, 'rgba(120,114,150,.28)'); }
    if (panda) { // black shoulder band
      c.beginPath(); c.moveTo(-L.bx * 0.86, -L.by * 0.12); c.quadraticCurveTo(0, L.by * 0.16, L.bx * 0.86, -L.by * 0.12); c.quadraticCurveTo(L.bx * 0.74, -L.by * 0.95, 0, -L.by * 0.98); c.quadraticCurveTo(-L.bx * 0.74, -L.by * 0.95, -L.bx * 0.86, -L.by * 0.12); c.closePath(); D.fs(c, L.limb);
    }
    c.restore();
    // chin shadow on chest
    D.ell(c, 0, L.hY + L.hy * 0.98, L.bx * 0.72, 4.6); D.fs(c, id === 'ink' ? 'rgba(10,8,16,.4)' : 'rgba(120,60,20,.2)');
    if (panda) { // light-blue neckerchief (the family's famous cleaning cloth)
      c.lineJoin = 'round'; c.beginPath(); c.moveTo(-21, -46); c.quadraticCurveTo(0, -35, 21, -46); c.lineTo(20, -39); c.quadraticCurveTo(10, -31, 1, -19); c.quadraticCurveTo(-10, -31, -20, -39); c.closePath(); D.fs(c, '#9fdcf8', '#3f86ad', 1.9);
      c.beginPath(); c.moveTo(-17, -39); c.quadraticCurveTo(0, -29, 17, -39); D.fs(c, null, 'rgba(255,255,255,.85)', 1.5);
    }
    const arm = (s) => { const hx = s < 0 ? p.lx : p.rx, hy = s < 0 ? p.ly : p.ry; limb(c, s * L.shX, L.shY, hx, hy, L.arm, lc, ll, lo, s * (hy < L.hY - 20 ? 22 : hy < L.shY - 14 ? 9 : 5), L.pad); };
    const front = (s) => (s < 0 ? p.ly : p.ry) < L.hY + L.hy * 0.66 || id === 'bao' || (id === 'dot' && s > 0) || (s < 0 ? p.lx > 0 : p.rx < 0);
    const over = (s) => (s < 0 ? p.ly : p.ry) < L.hY - L.hy * 0.55;
    for (const s of [-1, 1]) if (over(s) || !front(s)) arm(s);
    if (id === 'dot') bowtie(c, -36, a.t);
    c.save(); c.translate(0, L.hY); c.rotate(a.tilt * (a.atk >= 0 ? 0.2 : 1) + p.rot * 0.7);
    if (o.head && o.head !== 1) { c.translate(0, -L.hy * (o.head - 1) * 0.86); c.scale(o.head, o.head); } // big-head mutator
    drawHead(c, id, a, a.dizzy ? 'dizzy' : a.win ? 'happy' : a.dash > 0.3 ? 'dash' : a.expr || o.expr, p);
    c.restore();
    if (id === 'dot') bowtie(c, -34.5, a.t);
    // held props go between head and front paws
    if (panda && a.prop > 0.05 && !(a.atk >= a.windK + 0.08 && a.atk < 0.8)) {
      const mx = (p.lx + p.rx) / 2, my = (p.ly + p.ry) / 2, up = a.atk >= 0 || p.up ? 1 : 0, g = up ? 1 : a.prop;
      FB.drawCarrot(c, mx + (up ? 0 : 1), my - (up ? 5 : 0), up ? 1.45 : -0.62 + (p.nib || 0) * 0.3 * Math.sin(a.t * 11), 42 * g, a.act > 0.1);
    }
    if (id === 'dot') { const f = clamp((-p.ry - 32) / 15, 0, 1); wand(c, p.rx + 2, p.ry - 2, lerp(0.35, 0.05, f), a.t, a.atk >= 0 ? (a.atk < a.windK ? a.atk / a.windK : 0) : p.blow > 0.5 ? (p.blow - 0.5) * 2 : 0); }
    for (const s of [-1, 1]) if (front(s) && !over(s)) arm(s);
    if (id === 'mochi' && a.atk >= 0 && a.atk < a.windK + 0.05) { const r = 9 * Math.min(1, (a.atk / a.windK) * 1.4); D.ell(c, (p.lx + p.rx) / 2, Math.min(p.ly, p.ry) - 8, r, r); D.fs(c, '#fff4f6', '#c98aa0', 1.8); }
    c.restore();
  };

  /* ---------- pilot: bust sitting in an open cockpit, origin at the collar ---------- */
  /** o: {expr, bank, cheer, s}. Paws rest on the cockpit rim (y = +12) unless cheering. */
  FB.drawPilot = (c, id, a, o) => {
    o = o || {}; const L = LOOK[id], G = grads(c, id), panda = id === 'bao', lc = panda ? L.limb : L.fur, ll = panda ? L.limbLight : L.light, lo = panda ? L.limbLine : L.line, t = a.t, ch = o.cheer || 0, br = Math.sin(t * 2.7) * 0.02, bank = o.bank || 0, bob = Math.sin(t * 9) * 5 * ch;
    const zz = o.expr === 'sleep' ? 1 : 0, hp = Math.min(10, a.hop * 0.42), sq = clamp(a.sq, -0.3, 0.3); c.save(); c.translate(0, 20 - hp); c.scale((1 - br) * (1 - sq * 0.55), (1 + br) * (1 + sq * 0.7)); c.translate(0, -20); const bw = id === 'pop' ? 27 : id === 'bao' ? 25 : 21;
    c.save(); c.translate(0, 14); bodyPath(c, bw, 23); D.fs(c, G.body, L.line, 2.2); if (id !== 'ink') { D.ell(c, 0, 5, bw * 0.64, 16); D.fs(c, G.belly); }
    if (panda) { c.beginPath(); c.moveTo(-bw * 0.92, 0); c.quadraticCurveTo(0, 7, bw * 0.92, 0); c.quadraticCurveTo(bw * 0.72, -21, 0, -22); c.quadraticCurveTo(-bw * 0.72, -21, -bw * 0.92, 0); c.closePath(); D.fs(c, L.limb); } c.restore();
    const arm = (s, hx, hy) => limb(c, s * (bw - 5), 6, hx, hy, id === 'pop' ? 12 : 10, lc, ll, lo, s * (hy < -20 ? 16 : 5), L.pad);
    if (ch > 0.01) for (const s of [-1, 1]) if (!(id === 'dot' && s > 0)) arm(s, lerp(s * bw, s * (L.hx * 0.8 + 13), ch), lerp(14, -52, ch) - bob * s);
    if (panda) { // light-blue scarf, tail fluttering in the wind
      const f = Math.sin(t * 9) * 5, g = Math.sin(t * 9 + 1.2) * 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(14, -3); c.bezierCurveTo(28, -2 + f, 38, 8 + g, 54, 4 + g); c.lineTo(51, 15 + g); c.bezierCurveTo(38, 18 + f, 26, 10, 12, 6); c.closePath(); D.fs(c, '#8fd2f4', '#3f86ad', 1.8);
      c.beginPath(); c.moveTo(-22, -5); c.quadraticCurveTo(0, 6, 22, -5); c.quadraticCurveTo(25, 4, 18, 8); c.quadraticCurveTo(0, 16, -18, 8); c.quadraticCurveTo(-25, 4, -22, -5); c.closePath(); D.fs(c, '#a9e1fa', '#3f86ad', 1.9); c.beginPath(); c.moveTo(-17, 3); c.quadraticCurveTo(0, 11, 17, 3); D.fs(c, null, 'rgba(255,255,255,.8)', 1.5);
    }
    c.save(); c.translate(0, -L.hy * 0.78); c.rotate(a.tilt * 0.8 + bank * 0.16 + Math.sin(t * 1.9) * 0.022 + zz * (0.13 + Math.sin(t * 1.3) * 0.07)); c.translate(bank * 2.5, Math.sin(t * 2.7) * 1.25 - Math.abs(bob) * 0.4 + zz * (2 + Math.sin(t * 1.3) * 1.6)); drawHead(c, id, a, o.expr, { blow: 0, nib: 0, doze: 0 }); if (o.expr === 'worry') { const q = (t * 0.9) % 1, sx = L.hx * 0.86, sy = -L.hy * 0.62 + q * 15; c.globalAlpha *= Math.min(1, (1 - q) * 3); c.beginPath(); c.moveTo(sx, sy - 7); c.quadraticCurveTo(sx + 5.5, sy + 1, sx, sy + 4.5); c.quadraticCurveTo(sx - 5.5, sy + 1, sx, sy - 7); D.fs(c, '#bfeaff', '#3f86ad', 1.6); } c.restore();
    if (id === 'dot') { c.save(); c.scale(1.12, 1.12); bowtie(c, 5, t); c.restore(); const hx = lerp(23, 33, ch), hy = lerp(12, -40, ch) - bob; wand(c, hx + 2, hy - 2, 0.35 + Math.sin(t * 3) * 0.08, t, 0); arm(1, hx, hy); }
    if (panda && !ch) FB.drawCarrot(c, 3, 13, -1.05, 33, true); if (panda && ch) FB.drawCarrot(c, 0, -62 - Math.abs(bob), 1.5, 34);
    c.restore();
    /** forepaws hooked over the rim are painted by the caller after the cockpit edge */
  };
  FB.drawPaws = (c, id, a, y, w) => { const L = LOOK[id], panda = id === 'bao', lc = panda ? L.limb : L.fur, lo = panda ? L.limbLine : L.line, ll = panda ? L.limbLight : L.light, r = id === 'pop' ? 7.4 : 6.2; for (const s of [-1, 1]) { if (id === 'dot' && s > 0) continue; D.ell(c, s * w, y, r, r * 0.86); D.fs(c, lc, lo, 1.9); D.ell(c, s * w - r * 0.25, y - r * 0.3, r * 0.42, r * 0.24); D.fs(c, ll); c.fillStyle = L.pad; for (let i = -1; i <= 1; i++) { D.ell(c, s * w + i * r * 0.45, y + r * 0.5, r * 0.14, r * 0.2); c.fill(); } } };

    /* ---------- icons ---------- */
  const still = Object.assign(FB.newAnim(), { t: 0, blink: 0, tilt: 0, ear: 0, lx: 0.15, ly: 0 });
  /** Face-only icon centred at (x,y) with half-size r. */
  FB.drawFace = (c, id, x, y, r, expr) => {
    const L = LOOK[id], k = (r * 0.93) / 35;
    c.save();
    if (id === 'dot') { // the polka-dot bow tie is what separates Dot from Pop at icon size
      c.translate(x, y - r * 0.02); c.scale(k * 0.9, k * 0.9); drawHead(c, id, still, expr || null, null); c.translate(0, 30); c.scale(1.45, 1.45); bowtie(c, 0, 0);
    } else if (id === 'pop') { c.translate(x, y + r * 0.14); c.scale(k * 1.16, k * 1.16); drawHead(c, id, still, expr || null, null); }
    else { c.translate(x, y + r * 0.17); c.scale(k, k); drawHead(c, id, still, expr || null, null); }
    c.restore();
  };
})();
