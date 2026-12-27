/* ============================================================================
 * Five Bears Sky Quest 3D — js/bears.js
 * All 5 canon bears (Pop, Dot, Mochi, Ink, Bao), faithful to canon-bible.md and
 * canon-reference.jpg. One data-driven rig builder; every face is painted by the
 * same expression painter that also draws the HUD portraits, so 3D and UI match.
 *   Expressions: open, lookL, lookR, half, closed, happy, wide, focus
 *   Mouths:      smile, open, oh, firm
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;
  var Mesh = SQ.Mesh;

  var BEAR_ORDER = (SQ.BEAR_ORDER = ['pop', 'dot', 'mochi', 'ink', 'bao']);

  // Distinct stats & gameplay dimensions per bear
  var BEAR_SPECS = (SQ.BEAR_SPECS = {
    pop: {
      id: 'pop',
      height: 2.08,
      radius: 0.62,
      speed: 8.6,
      jumpVel: 11.8,
      accent: '#e09a35',
      abilityCooldown: 0.55
    },
    dot: {
      id: 'dot',
      height: 1.46,
      radius: 0.48,
      speed: 9.2,
      jumpVel: 12.6,
      accent: '#ef6fa4',
      abilityCooldown: 0.60
    },
    mochi: {
      id: 'mochi',
      height: 1.28,
      radius: 0.44,
      speed: 9.4,
      jumpVel: 12.2,
      accent: '#78bce8',
      abilityCooldown: 0.48
    },
    ink: {
      id: 'ink',
      height: 1.28,
      radius: 0.44,
      speed: 9.8,
      jumpVel: 12.9,
      accent: '#ff6438',
      abilityCooldown: 0.42
    },
    bao: {
      id: 'bao',
      height: 1.72,
      radius: 0.56,
      speed: 9.0,
      jumpVel: 12.0,
      accent: '#f07420',
      abilityCooldown: 0.82
    }
  });

  /* ----------------------------- Face Painter ----------------------------- */
  // Per-bear eye styling. `arc` = colour of closed / happy eye strokes.
  var INK = '#2b1a12';
  var FACE = {
    pop:   { iris: '#8a4f22', arc: '#4a2c16', lid: 0.09, droop: 1, size: 1.0 },
    dot:   { iris: '#93501f', arc: '#4a2c16', lid: 0, size: 1.0 },
    mochi: { iris: '#7d4824', arc: '#4a3026', lid: 0, size: 1.0 },
    ink:   { iris: '#9a5a22', arc: '#ffeccb', lid: 0, size: 1.0, rim: '#f3e2c4' },
    bao:   { iris: '#8a5226', arc: '#ffffff', lid: 0, size: 1.0, rim: '#ffffff' }
  };

  // Draws one eye inside a 100x100 box. side: -1 = picture-left eye, +1 = right eye
  function paintEye(x, st, expr, side) {
    x.save();
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (expr === 'happy' || expr === 'closed') {
      x.strokeStyle = st.arc; x.lineWidth = 11;
      x.beginPath();
      if (expr === 'happy') { x.moveTo(20, 63); x.quadraticCurveTo(50, 12, 80, 63); }
      else { x.moveTo(20, 48); x.quadraticCurveTo(50, 74, 80, 48); }
      x.stroke();
      x.restore();
      return;
    }
    var wide = expr === 'wide';
    var rx = wide ? 34 : 31, ry = wide ? 41 : 37;
    var lx = expr === 'lookL' ? -6 : expr === 'lookR' ? 6 : -side * 1.5;
    var ly = expr === 'focus' ? 2 : 0;

    // Lids are cut out of the eye, so the bear's own fur shows through
    var lidT = expr === 'half' ? 0.50 : expr === 'focus' ? 0.27 : wide ? 0 : st.lid;
    // lid tilt: focus slopes down toward the nose (determined), Pop droops outward (sleepy-kind)
    var tilt = expr === 'focus' ? -side * 13 : (st.droop || expr === 'half') ? side * 8 : 0;
    var lidY = 50 - ry + ry * 2 * lidT;
    x.save();
    if (lidT > 0) {
      x.beginPath();
      x.moveTo(0, lidY - tilt); x.quadraticCurveTo(50, lidY - 9, 100, lidY + tilt);
      x.lineTo(100, 100); x.lineTo(0, 100); x.closePath(); x.clip();
    }
    if (st.rim) {                        // bright rim so dark-furred bears' eyes pop
      x.fillStyle = st.rim; x.beginPath(); x.ellipse(50, 50, rx + 5, ry + 5, 0, 0, 7); x.fill();
    }
    x.fillStyle = INK; x.beginPath(); x.ellipse(50, 50, rx + 1.5, ry + 1.5, 0, 0, 7); x.fill();
    x.fillStyle = '#fffdf8'; x.beginPath(); x.ellipse(50, 51, rx - 2.5, ry - 3, 0, 0, 7); x.fill();
    x.save();
    x.beginPath(); x.ellipse(50, 51, rx - 2.5, ry - 3, 0, 0, 7); x.clip();
    var ix = 50 + lx, iy = 50 + ly, ir = wide ? 23 : 25.5, iry = wide ? 28 : 31;
    var g = x.createLinearGradient(0, iy - iry, 0, iy + iry);
    g.addColorStop(0, '#1c0f0a'); g.addColorStop(0.45, INK); g.addColorStop(0.78, st.iris); g.addColorStop(1, '#d08a48');
    x.fillStyle = g; x.beginPath(); x.ellipse(ix, iy, ir, iry, 0, 0, 7); x.fill();
    x.fillStyle = '#120a07'; x.beginPath(); x.ellipse(ix, iy - 1, ir * 0.60, iry * 0.60, 0, 0, 7); x.fill();
    // soft lid shadow on the eyeball
    var sh = x.createLinearGradient(0, lidT > 0 ? lidY - 6 : 14, 0, (lidT > 0 ? lidY : 14) + 18);
    sh.addColorStop(0, 'rgba(30,14,8,0.55)'); sh.addColorStop(1, 'rgba(30,14,8,0)');
    x.fillStyle = sh; x.fillRect(0, 0, 100, 100);
    x.restore();
    // catchlights: one big, one small, plus a low glow — always lit from upper left
    var hy = Math.max(iy - 13, lidT > 0 ? lidY + 11 : 0);
    x.fillStyle = '#fff';
    x.beginPath(); x.ellipse(ix - 8, hy, wide ? 10 : 9, wide ? 11.5 : 10, -0.4, 0, 7); x.fill();
    x.beginPath(); x.arc(ix + 10, Math.min(iy + 13, hy + 25), 4.4, 0, 7); x.fill();
    x.restore();
    if (lidT > 0) {                      // crisp lash line on the lid edge
      x.strokeStyle = st.rim || INK; x.lineWidth = st.rim ? 5 : 6;
      x.beginPath(); x.moveTo(50 - rx - 2, lidY - tilt * 0.6 + 1);
      x.quadraticCurveTo(50, lidY - 9, 50 + rx + 2, lidY + tilt * 0.6 + 1); x.stroke();
    }
    x.restore();
  }

  // Draws a mouth in a 100x100 box (philtrum starts at the top centre, just under the nose)
  function paintMouth(x, kind) {
    x.save();
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.strokeStyle = '#4a261a'; x.lineWidth = 6.5;
    if (kind === 'open') {
      x.beginPath(); x.moveTo(50, 8); x.lineTo(50, 30); x.stroke();
      var p = new Path2D('M22 28 Q36 40 50 31 Q64 40 78 28 Q76 84 50 86 Q24 84 22 28 Z');
      x.fillStyle = '#7a2620'; x.fill(p);
      x.save(); x.clip(p); x.fillStyle = '#ff8f93'; x.beginPath(); x.ellipse(50, 80, 23, 20, 0, 0, 7); x.fill(); x.restore();
      x.stroke(p);
    } else if (kind === 'oh') {
      x.beginPath(); x.moveTo(50, 8); x.lineTo(50, 24); x.stroke();
      x.fillStyle = '#7a2620'; x.beginPath(); x.ellipse(50, 54, 17, 22, 0, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#ff8f93'; x.beginPath(); x.ellipse(50, 66, 10, 7, 0, 0, 7); x.fill();
    } else if (kind === 'firm') {
      x.beginPath(); x.moveTo(50, 8); x.lineTo(50, 32); x.moveTo(26, 40); x.quadraticCurveTo(56, 56, 78, 26); x.stroke();
    } else {
      x.beginPath(); x.moveTo(50, 8); x.lineTo(50, 32);
      x.moveTo(18, 30); x.quadraticCurveTo(28, 58, 50, 34); x.quadraticCurveTo(72, 58, 82, 30); x.stroke();
    }
    x.restore();
  }

  var EXPRS = ['open', 'lookL', 'lookR', 'half', 'closed', 'happy', 'wide', 'focus'];
  var MOUTHS = ['smile', 'open', 'oh', 'firm'];

  function makeCanvas(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }

  function uploadFaceTextures(engine) {
    BEAR_ORDER.forEach(function (id) {
      EXPRS.forEach(function (ex) {
        var c = makeCanvas(256, 128), x = c.getContext('2d');
        for (var i = 0; i < 2; i++) {
          x.save(); x.translate(i * 128 + 4, 4); x.scale(1.2, 1.2);
          paintEye(x, FACE[id], ex, i ? 1 : -1);
          x.restore();
        }
        engine.addTexture('eye_' + id + '_' + ex, c);
      });
    });
    MOUTHS.forEach(function (m) {
      var c = makeCanvas(128, 128), x = c.getContext('2d');
      x.scale(1.28, 1.28); paintMouth(x, m);
      engine.addTexture('mouth_' + m, c);
    });
  }

  /* --------------------------- Geometry Helpers --------------------------- */
  function smooth(a, b, v) { return M.smoothstep(a, b, v); }
  function mix3(a, b, t) { return [M.lerp(a[0], b[0], t), M.lerp(a[1], b[1], t), M.lerp(a[2], b[2], t)]; }

  function paintGeo(geo, fn) {
    for (var i = 0; i < geo.pos.length; i += 3) {
      var c = fn(geo.pos[i], geo.pos[i + 1], geo.pos[i + 2]);
      geo.col[i] = c[0]; geo.col[i + 1] = c[1]; geo.col[i + 2] = c[2];
    }
    return geo;
  }

  function sph(r, x, y, z, sx, sy, sz, col, rx, ry, rz, seg) {
    return Mesh.transform(Mesh.sphere(r, seg || 16, seg ? Math.round(seg * 0.7) : 12, sx, sy, sz), x, y, z, rx || 0, ry || 0, rz || 0, 1, 1, 1, col);
  }

  // Curved decal hugging an ellipsoid: centre (cx,cy,cz), radii rad, direction yaw/pitch
  function decalPatch(c, rad, off, yaw, pitch, halfYaw, halfPitch, u0, u1) {
    var n = 8, g = { pos: [], norm: [], uv: [], col: [], idx: [] };
    for (var j = 0; j <= n; j++) {
      for (var i = 0; i <= n; i++) {
        var u = i / n, v = j / n;
        var ph = pitch + (0.5 - v) * 2 * halfPitch;
        var ya = yaw + (u - 0.5) * 2 * halfYaw / Math.max(0.5, Math.cos(pitch));
        var d = [Math.sin(ya) * Math.cos(ph), Math.sin(ph), Math.cos(ya) * Math.cos(ph)];
        g.pos.push(c[0] + d[0] * (rad[0] + off), c[1] + d[1] * (rad[1] + off), c[2] + d[2] * (rad[2] + off));
        g.norm.push(d[0], d[1], d[2]);
        g.uv.push(M.lerp(u0, u1, u), v);
        g.col.push(1, 1, 1);
      }
    }
    for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) {
      var p = a * (n + 1) + b, q = p + n + 1;
      g.idx.push(p, q, p + 1, p + 1, q, q + 1);
    }
    return g;
  }

  /* -------------------------- Data-Driven Rigs ---------------------------- */
  var GOLD = [0.98, 0.70, 0.29], CREAM = [1.0, 0.89, 0.68], CLAW = [0.30, 0.18, 0.12];
  var WHITE = [1.0, 0.975, 0.945], BLACK = [0.185, 0.17, 0.185], TAN = [0.95, 0.79, 0.57];

  var RIGS = {
    pop: {
      fur: GOLD, bodyY: 0.98, torso: [0.60, 0.80, 1.44], torsoZ: 0.94, furLen: 0.060,
      belly: { col: CREAM, y: -0.14, rx: 0.50, ry: 0.56 },
      headY: 0.80, headZ: 0.05, head: 0.575, headS: [1.04, 0.96, 0.96], cheek: 0.10,
      muzzle: { col: CREAM, r: [0.46, 0.35, 0.40], y: -0.20, z: 0.78 }, nose: 0.104, noseCol: [0.24, 0.14, 0.10],
      ear: { r: 0.29, x: 0.66, y: 0.74, inner: [0.72, 0.42, 0.24] },
      eye: { yaw: 0.41, pitch: 0.17, size: 0.345 }, brow: { col: [0.66, 0.40, 0.14], y: 0.58, len: 0.15, th: 0.034, rest: -0.36 },
      blush: [1.0, 0.50, 0.36, 0.55],
      arm: { r: 0.185, len: 0.52, x: 0.60, y: 0.24, z: 0.04, paw: 0.205 }, leg: { r: 0.235, len: 0.22, x: 0.32, y: -0.52, foot: 0.255 },
      claws: true, tail: 0.17
    },
    dot: {
      fur: GOLD, bodyY: 0.56, torso: [0.33, 0.44, 0.84], torsoZ: 0.94, furLen: 0.042,
      belly: { col: CREAM, y: -0.10, rx: 0.27, ry: 0.30 },
      headY: 0.63, headZ: 0.02, head: 0.475, headS: [1.08, 1.0, 0.97], cheek: 0.14,
      muzzle: { col: CREAM, r: [0.38, 0.29, 0.34], y: -0.24, z: 0.80 }, nose: 0.082, noseCol: [0.26, 0.15, 0.11],
      ear: { r: 0.31, x: 0.72, y: 0.72, inner: [0.86, 0.50, 0.34] },
      eye: { yaw: 0.44, pitch: 0.06, size: 0.375 }, brow: { col: [0.44, 0.25, 0.12], y: 0.52, len: 0.10, th: 0.030, rest: -0.18 },
      blush: [1.0, 0.45, 0.40, 0.80],
      arm: { r: 0.115, len: 0.24, x: 0.34, y: 0.17, z: 0.05, paw: 0.130 }, leg: { r: 0.150, len: 0.12, x: 0.185, y: -0.30, foot: 0.165 },
      claws: true, tail: 0.11
    },
    mochi: {
      fur: WHITE, bodyY: 0.50, torso: [0.32, 0.42, 0.76], torsoZ: 0.96, furLen: 0.044,
      headY: 0.575, headZ: 0.02, head: 0.455, headS: [1.12, 0.99, 0.98], cheek: 0.18,
      muzzle: { col: [1, 0.985, 0.96], r: [0.32, 0.23, 0.27], y: -0.24, z: 0.82 }, nose: 0.070, noseCol: [0.26, 0.17, 0.15],
      ear: { r: 0.28, x: 0.74, y: 0.70, inner: [1.0, 0.70, 0.74] },
      eye: { yaw: 0.44, pitch: 0.04, size: 0.370 }, brow: { col: [0.62, 0.50, 0.44], y: 0.51, len: 0.085, th: 0.024, rest: -0.30 },
      blush: [1.0, 0.55, 0.62, 0.85],
      arm: { r: 0.115, len: 0.20, x: 0.32, y: 0.15, z: 0.04, paw: 0.125 }, leg: { r: 0.145, len: 0.10, x: 0.175, y: -0.26, foot: 0.160 },
      tail: 0.12
    },
    ink: {
      fur: BLACK, bodyY: 0.50, torso: [0.30, 0.39, 0.74], torsoZ: 0.95, furLen: 0.040,
      headY: 0.565, headZ: 0.02, head: 0.455, headS: [1.08, 1.0, 0.97], cheek: 0.13,
      muzzle: { col: TAN, r: [0.40, 0.30, 0.33], y: -0.23, z: 0.80 }, nose: 0.076, noseCol: [0.10, 0.07, 0.07],
      ear: { r: 0.29, x: 0.72, y: 0.72, inner: [0.42, 0.33, 0.32] },
      eye: { yaw: 0.44, pitch: 0.07, size: 0.355 }, brow: { col: [0.50, 0.43, 0.41], y: 0.54, len: 0.13, th: 0.030, rest: 0.12 },
      blush: [1.0, 0.42, 0.38, 0.42],
      arm: { r: 0.115, len: 0.23, x: 0.31, y: 0.17, z: 0.04, paw: 0.130 }, leg: { r: 0.150, len: 0.11, x: 0.20, y: -0.26, foot: 0.165 },
      stance: 'martial', pads: [0.62, 0.42, 0.36], tail: 0.11
    },
    bao: {
      fur: WHITE, limb: BLACK, bodyY: 0.76, torso: [0.47, 0.60, 1.10], torsoZ: 0.96, furLen: 0.050,
      headY: 0.735, headZ: 0.03, head: 0.530, headS: [1.12, 0.99, 0.97], cheek: 0.16,
      muzzle: { col: [1, 0.985, 0.96], r: [0.33, 0.24, 0.28], y: -0.24, z: 0.82 }, nose: 0.076, noseCol: [0.14, 0.10, 0.10],
      ear: { r: 0.29, x: 0.76, y: 0.72, inner: [0.34, 0.27, 0.29], col: BLACK },
      patch: true,
      eye: { yaw: 0.45, pitch: 0.07, size: 0.315 }, brow: { col: [0.72, 0.68, 0.66], y: 0.60, len: 0.09, th: 0.026, rest: -0.22 },
      blush: [1.0, 0.42, 0.46, 0.55],
      arm: { r: 0.155, len: 0.34, x: 0.47, y: 0.24, z: 0.10, paw: 0.170 }, leg: { r: 0.195, len: 0.16, x: 0.25, y: -0.40, foot: 0.215 },
      stance: 'carrot', tail: 0.13
    }
  };

  function furMat(len) { return { tex: 'fur', plush: 0.85, spec: 0.03, shininess: 12, fur: len }; }
  var HARD = { tex: 'white', plush: 0.15, spec: 0.55, shininess: 46 };

  function clawGeo(r, y, z, scale) {
    var list = [];
    for (var i = -1; i <= 1; i++) list.push(sph(0.05 * scale, i * r * 0.52, y, z, 0.8, 0.75, 1.3, CLAW, 0.3, 0, 0, 8));
    return Mesh.merge(list);
  }

  var HEAD_FUR = 0.55;  // face pile is shorter so eyes, mouth and blush stay crisp

  function buildHead(d) {
    var r = d.head, S = d.headS;
    var rad = [r * S[0], r * S[1], r * S[2]];
    var skull = Mesh.sphere(r, 34, 26, S[0], S[1], S[2]);
    // Chubby lower cheeks: widen the lower half a little (chibi silhouette)
    function chubby(g) {
      for (var i = 0; i < g.pos.length; i += 3) {
        var ny = g.pos[i + 1] / rad[1];
        var k = 1 + d.cheek * (1 - smooth(-0.35, 0.45, ny)) * smooth(-1.0, -0.45, ny);
        g.pos[i] *= k; g.pos[i + 2] *= 1 + (k - 1) * 0.35;
      }
      return g;
    }
    chubby(skull);
    var pc = [];
    [-1, 1].forEach(function (s) {
      pc.push([Math.sin(d.eye.yaw) * s, Math.sin(d.eye.pitch - 0.03)]);
    });
    paintGeo(skull, function (x, y, z) {
      if (!d.patch || z < 0) return d.fur;
      // Panda eye patches: tilted soft ellipses painted straight into the fur
      var a = 1;
      for (var s = 0; s < 2; s++) {
        var sd = s ? 1 : -1;
        var dx = x / rad[0] - pc[s][0] * 1.03, dy = y / rad[1] - pc[s][1] + 0.03;
        var ca = Math.cos(0.55 * sd), sa = Math.sin(0.55 * sd);
        var ex = (dx * ca - dy * sa) / 0.290, ey = (dx * sa + dy * ca) / 0.365;
        a = Math.min(a, smooth(0.80, 1.06, Math.hypot(ex, ey)));
      }
      return mix3(BLACK, d.fur, a);
    });
    var mz = d.muzzle, mc = [0, mz.y * r, mz.z * r];
    var muzzle = sph(1, mc[0], mc[1], mc[2], mz.r[0] * r, mz.r[1] * r, mz.r[2] * r, mz.col, 0, 0, 0, 22);
    var mrad = [mz.r[0] * r, mz.r[1] * r, mz.r[2] * r];
    var furOff = d.furLen * HEAD_FUR + 0.002;
    var e = d.eye, half = e.size;
    var nr = d.nose * r / 0.5;
    return {
      fur: Mesh.merge([skull, muzzle]),
      nose: sph(nr, 0, mc[1] + mrad[1] * 0.66, mc[2] + mrad[2] * 0.80, 1.28, 0.86, 0.80, d.noseCol, 0, 0, 0, 14),
      eyes: chubby(Mesh.merge([
        decalPatch([0, 0, 0], rad, furOff + 0.012, -e.yaw, e.pitch, half, half * rad[0] / rad[1], 0, 0.5),
        decalPatch([0, 0, 0], rad, furOff + 0.012, e.yaw, e.pitch, half, half * rad[0] / rad[1], 0.5, 1)
      ])),
      mouth: decalPatch(mc, mrad, furOff + 0.004, 0, -0.34, 0.66, 0.60, 0, 1),
      blush: chubby(Mesh.merge([
        decalPatch([0, 0, 0], rad, furOff + 0.006, -0.86, -0.27, 0.27, 0.20, 0, 1),
        decalPatch([0, 0, 0], rad, furOff + 0.006, 0.86, -0.27, 0.27, 0.20, 0, 1)
      ])),
      brow: Mesh.transform(Mesh.capsule(d.brow.th * r / 0.5, d.brow.len * r / 0.5, 8, 4), 0, 0, 0, 0, 0, Math.PI * 0.5, 1, 1, 0.55, d.brow.col),
      browPos: [
        Math.sin(e.yaw) * Math.cos(d.brow.y) * (rad[0] + furOff + 0.012),
        Math.sin(d.brow.y) * (rad[1] + furOff + 0.012),
        Math.cos(e.yaw) * Math.cos(d.brow.y) * (rad[2] + furOff + 0.012)
      ]
    };
  }

  function buildLimb(rad, len, paw, col, isLeg, d) {
    var y = -len - rad * 0.4;
    var list = [
      Mesh.transform(Mesh.capsule(rad, len, 16, 7), 0, -len * 0.5, 0, 0, 0, 0, 1, 1, 1, col),
      isLeg ? sph(paw, 0, y - paw * 0.10, paw * 0.34, 1.04, 0.72, 1.34, col, 0, 0, 0, 16)
            : sph(paw, 0, y, 0.01, 1.0, 1.04, 1.0, col, 0, 0, 0, 14)
    ];
    var hard = null;
    if (d.claws) hard = isLeg ? clawGeo(paw, y - paw * 0.36, paw * 1.52, paw / 0.17) : clawGeo(paw, y - paw * 0.86, paw * 0.50, paw / 0.17);
    if (d.pads && !isLeg) hard = sph(paw * 0.52, 0, y - paw * 0.34, paw * 0.98, 1.1, 0.9, 0.5, d.pads, 0.4, 0, 0, 10);
    return { fur: Mesh.merge(list), hard: hard };
  }

  function createBearModels(engine) {
    uploadFaceTextures(engine);
    var models = {};
    function up(g) { return g ? engine.uploadMesh(g) : null; }

    BEAR_ORDER.forEach(function (id) {
      var d = RIGS[id], limb = d.limb || d.fur;
      var T = d.torso;
      var torso = Mesh.plushBody(T[0], T[1], T[2], 32, 26);
      for (var i = 2; i < torso.pos.length; i += 3) torso.pos[i] *= d.torsoZ;
      paintGeo(torso, function (x, y, z) {
        if (id === 'bao') {                // panda shoulder band & hips
          var up1 = smooth(0.10, 0.17, y + z * 0.10), lo = smooth(-0.30, -0.37, y);
          return mix3(d.fur, BLACK, Math.max(up1, lo));
        }
        if (d.belly && z > 0) {
          var b = d.belly, e = Math.hypot(x / b.rx, (y - b.y) / b.ry);
          return mix3(b.col, d.fur, smooth(0.86, 1.06, e));
        }
        return d.fur;
      });
      var h = buildHead(d), r = d.head;
      var er = d.ear.r * r / 0.5 * 0.74;
      var ear = Mesh.merge([
        sph(er, 0, er * 0.45, 0, 1.0, 1.0, 0.56, d.ear.col || d.fur, 0, 0, 0, 16),
        sph(er * 0.64, 0, er * 0.44, er * 0.42, 1.0, 0.98, 0.42, d.ear.inner, 0, 0, 0, 12)
      ]);
      var arm = buildLimb(d.arm.r, d.arm.len, d.arm.paw, limb, false, d);
      var leg = buildLimb(d.leg.r, d.leg.len, d.leg.foot, limb, true, d);
      var m = models[id] = {
        id: id, cfg: d,
        torso: up(torso), headFur: up(h.fur), nose: up(h.nose), eyes: up(h.eyes), mouth: up(h.mouth),
        blush: up(h.blush), brow: up(h.brow), browPos: h.browPos, ear: up(ear),
        arm: up(arm.fur), armHard: up(arm.hard), leg: up(leg.fur), legHard: up(leg.hard),
        tail: up(sph(d.tail, 0, 0, -d.tail * 0.35, 1, 1, 1, id === 'bao' ? WHITE : d.fur, 0, 0, 0, 12)),
        extras: []
      };

      if (id === 'dot') {
        // Red polka-dot bow tie: two puffed wings, knot, and a ribbon collar visible from behind
        var W1 = [1, 1, 1];
        var bow = Mesh.merge([
          Mesh.transform(Mesh.torus(0.285, 0.042, 22, 8), 0, 0.265, 0.02, 0.10, 0, 0, 1, 1, 1, W1),
          sph(0.165, -0.165, 0.22, 0.375, 1.15, 0.86, 0.42, W1, 0, -0.32, 0.22, 14),
          sph(0.165, 0.165, 0.22, 0.375, 1.15, 0.86, 0.42, W1, 0, 0.32, -0.22, 14),
          sph(0.070, 0, 0.22, 0.425, 1, 1.05, 0.9, W1, 0, 0, 0, 10)
        ]);
        m.extras.push({ gpu: up(bow), at: 'body', mat: { tex: 'polkaRed', plush: 0.3, spec: 0.12, shininess: 20 } });
        var pink = [1.0, 0.46, 0.72];
        // Built in arm space: the arm points forward, so "up" for the wand is arm +z
        var wand = Mesh.merge([
          Mesh.transform(Mesh.cylinder(0.022, 0.026, 0.40, 8), 0, -0.36, 0.20, Math.PI * 0.5, 0, 0, 1, 1, 1, pink),
          Mesh.transform(Mesh.torus(0.115, 0.028, 22, 8), 0, -0.36, 0.52, 0, 0, 0, 1, 1, 1, pink)
        ]);
        m.extras.push({ gpu: up(wand), at: 'armR', mat: { tex: 'white', plush: 0.1, spec: 0.7, shininess: 50 } });
        m.extras.push({ gpu: up(sph(0.10, 0, -0.36, 0.52, 1, 0.35, 1, W1, 0, 0, 0, 14)), at: 'armR', mat: { tex: 'white', bubble: true, transparent: true, castShadow: false } });
      }
      if (id === 'bao') {
        var O = [1, 1, 1];
        var carrot = Mesh.merge([
          Mesh.transform(Mesh.cylinder(0.150, 0.030, 0.70, 16), 0, -0.06, 0, 0, 0, 0, 1, 1, 1, O),
          sph(0.150, 0, 0.285, 0, 1, 0.55, 1, O, 0, 0, 0, 14)
        ]);
        var leaves = Mesh.merge([
          sph(0.10, 0, 0.47, 0, 0.62, 1.7, 0.5, [0.36, 0.78, 0.28], 0, 0, 0, 10),
          sph(0.09, -0.09, 0.42, 0, 0.58, 1.6, 0.5, [0.27, 0.66, 0.22], 0, 0, 0.55, 10),
          sph(0.09, 0.09, 0.42, 0, 0.58, 1.6, 0.5, [0.27, 0.66, 0.22], 0, 0, -0.55, 10)
        ]);
        m.extras.push({ gpu: up(carrot), at: 'carrot', mat: { tex: 'carrot', plush: 0.2, spec: 0.25, shininess: 24 } });
        m.extras.push({ gpu: up(leaves), at: 'carrot', mat: { tex: 'white', plush: 0.35, spec: 0.08 } });
      }
    });
    return models;
  }

  /* --------------------- Life: Blinks, Glances, Twitches ------------------ */
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  // Returns 0 open, 1 half, 2 closed. Irregular rhythm with an occasional double blink.
  function blinkState(t, seed) {
    var per = 3.1, n = Math.floor(t / per), f = t - n * per;
    var at = 0.3 + hash(n + seed) * 1.9;
    function one(s) { var d = f - s; return d < 0 || d > 0.19 ? 0 : (d < 0.045 || d > 0.145) ? 1 : 2; }
    return one(at) || (hash(n * 3 + seed) > 0.66 ? one(at + 0.30) : 0);
  }

  function glance(t, seed) {
    var n = Math.floor(t / 1.7), h = hash(n * 7 + seed);
    return h < 0.20 ? -1 : h < 0.40 ? 1 : 0;
  }

  function twitch(t, seed) {
    var per = 2.7, n = Math.floor(t / per), d = t - n * per - hash(n + seed * 5) * 1.5;
    return d > 0 && d < 0.55 ? Math.sin(d * 34) * Math.exp(-d * 6) : 0;
  }

  /* ----------------------------- Victory Dance ---------------------------- */
  // All five share one clock. Four sections of four beats: own signature move, sway together,
  // signature again, then a jump wave rolling down the line. Sections cross-fade, so no pose ever snaps.
  var TAU = Math.PI * 2, BEAT = 2.15;
  var DKEYS = ['x', 'y', 'sq', 'tX', 'tZ', 'spin', 'aLX', 'aLZ', 'aRX', 'aRZ', 'lLX', 'lRX', 'lLZ', 'lRZ', 'hX', 'hZ'];
  function danceSection(id, slot, sec, f) {
    var hop = Math.abs(Math.sin(f * Math.PI)), sw = Math.sin(f * Math.PI + Math.PI / 2), D = { x: 0, y: hop * 0.14, sq: 1 + 0.05 * Math.cos(f * TAU + Math.PI), tX: 0, tZ: 0, spin: 0,
      aLX: -0.25, aLZ: -2.35, aRX: -0.25, aRZ: 2.35, lLX: 0, lRX: 0, lLZ: 0, lRZ: 0, hX: -0.05, hZ: 0 };
    if (sec === 1) {                              // everyone sways with both paws up
      D.x = sw * 0.10; D.tZ = -sw * 0.15; D.hZ = -sw * 0.16; D.aLZ = -2.35 - sw * 0.35; D.aRZ = 2.35 - sw * 0.35;
      D.lLX = Math.max(0, sw) * -0.35; D.lRX = Math.max(0, -sw) * -0.35;
    } else if (sec === 3) {                       // jump wave, left to right, then a big ta-da
      var u = f - 0.25 - slot * 0.42;
      if (u > -0.3 && u < 0) { D.y = 0; D.sq = 1 - 0.16 * Math.sin((u + 0.3) / 0.3 * Math.PI); D.aLZ = -0.9; D.aRZ = 0.9; }
      else if (u >= 0 && u < 1.15) { var j = Math.sin(u / 1.15 * Math.PI); D.y = j * 0.85; D.sq = 1 + 0.09 * j; D.aLZ = -1.2 - j * 1.35; D.aRZ = 1.2 + j * 1.35; D.lLZ = -0.5 * j; D.lRZ = 0.5 * j; D.hX = -0.22 * j; }
      else { D.y = hop * 0.05; D.aLZ = u < 0 ? -0.8 - hop * 0.3 : -2.5; D.aRZ = u < 0 ? 0.8 + hop * 0.3 : 2.5; }
    } else if (id === 'pop') {                    // strongman pumps with a belly bounce
      var pm = Math.sin(f * TAU);
      D.y = hop * 0.20; D.sq = 1 + 0.08 * pm; D.tZ = sw * 0.10; D.aLX = D.aRX = -0.5; D.aLZ = -1.75 - pm * 0.45; D.aRZ = 1.75 + pm * 0.45; D.hZ = sw * 0.08;
    } else if (id === 'dot') {                    // ballerina twirl, wand high
      D.spin = TAU * M.smoothstep(0.7, 2.3, f); D.aLX = -0.2; D.aLZ = -1.55; D.aRX = -0.3; D.aRZ = 2.75; D.lRX = -0.5 * Math.sin(M.clamp((f - 0.6) / 1.8, 0, 1) * Math.PI); D.y = 0.05 + hop * 0.12; D.hZ = 0.12;
    } else if (id === 'mochi') {                  // star jumps
      D.y = hop * 0.46; D.aLZ = -0.7 - hop * 1.7; D.aRZ = 0.7 + hop * 1.7; D.lLZ = -0.55 * hop; D.lRZ = 0.55 * hop; D.sq = 0.92 + 0.15 * hop;
    } else if (id === 'ink') {                    // flying spin kick, then a proud pose
      var kk = Math.sin(M.clamp((f - 0.8) / 1.2, 0, 1) * Math.PI);
      D.y = kk * 0.60; D.spin = TAU * M.smoothstep(0.8, 2.0, f); D.tZ = kk * 0.28; D.lRX = -1.45 * kk; D.lRZ = 0.24 + 0.2 * kk; D.lLZ = -0.24;
      D.aLX = -0.55; D.aLZ = -0.95 - kk * 0.6; D.aRX = -0.6; D.aRZ = kk > 0.02 ? 1.4 : 2.45; D.hZ = kk > 0.02 ? 0 : -0.12;
    } else if (id === 'bao') {                    // carrot hip-wiggle, free paw waving
      var hw = Math.sin(f * TAU);
      D.x = hw * 0.09; D.tZ = hw * 0.17; D.y = hop * 0.08; D.aLZ = -2.35 + Math.sin(f * TAU * 1.5) * 0.35; D.hZ = -hw * 0.14; D.lLX = Math.max(0, hw) * -0.4; D.lRX = Math.max(0, -hw) * -0.4;
    }
    return D;
  }
  function dance(id, slot, t) {
    var b = t * BEAT, sec = Math.floor(b / 4), f = b - sec * 4, D = danceSection(id, slot, sec % 4, f);
    if (f < 0.4) {
      var P = danceSection(id, slot, (sec + 3) % 4, f + 4), k = M.smoothstep(0, 0.4, f);
      P.spin = 0;                                 // every twirl has already come full circle
      DKEYS.forEach(function (n) { D[n] = M.lerp(P[n], D[n], k); });
    }
    D.wave = sec % 4 === 3;
    return D;
  }

  /* ----------------------- Hierarchical Bear Renderer --------------------- */
  // state: x,y,z,yaw,time,anim,speed,abilityTime,squash,hurtTimer,vy,joy(seconds of ^^),face(override),head(size)
  //        land(0..1 landing impact), slot(place in the victory line), costume(Encore rule id), float(parasol 0..1)
  function renderBear(engine, rig, state) {
    var cfg = rig.cfg, id = rig.id;
    var t = state.time || 0, spd = state.speed || 0;
    var anim = state.anim || 'idle';
    var abT = state.abilityTime || 0;
    var seed = id.charCodeAt(0) + id.charCodeAt(1) * 0.37;
    var joy = state.joy > 0, hs = state.head || 1, land = state.land || 0;
    var D = anim === 'victory' ? dance(id, state.slot || 0, t) : null;

    // Volume-preserving squash & stretch, plus velocity stretch in the air and idle breathing
    var squash = state.squash || 1;
    if (anim === 'jump' || anim === 'fall') squash *= 1 + M.clamp((state.vy || 0) * 0.010, -0.07, 0.13);
    if (anim === 'idle') squash *= 1 + Math.sin(t * 2.6) * 0.014;
    if (D) squash *= D.sq;
    var invSq = 1 / Math.sqrt(Math.max(0.45, squash));
    var rootM = M.m4TRS(M.mat4(), state.x + (D ? D.x : 0), state.y, state.z, 0, state.yaw || 0, 0, invSq, squash, invSq);

    var flash = state.hurtTimer > 0 && Math.floor(t * 14) % 2 === 0;
    var em = flash ? [0.42, 0.10, 0.10] : null;
    function draw(gpu, mat, opts) {
      if (!gpu) return;
      if (em && opts.tex === 'fur') {
        opts = { tex: opts.tex, plush: opts.plush, spec: opts.spec, shininess: opts.shininess, fur: opts.fur, emissive: em };
      }
      engine.draw(gpu, mat, opts);
    }
    function child(parent, x, y, z, rx, ry, rz) {
      var m = M.m4Copy(M.mat4(), parent);
      M.m4Translate(m, m, x, y, z);
      if (ry) M.m4RotY(m, m, ry);
      if (rx) M.m4RotX(m, m, rx);
      if (rz) M.m4RotZ(m, m, rz);
      return m;
    }
    var fur = furMat(cfg.furLen), faceFur = furMat(cfg.furLen * HEAD_FUR);

    /* --- pick the expression --- */
    var blink = blinkState(t, seed);
    var eyes = 'open', mouth = 'smile', browLift = 0, browTilt = cfg.brow.rest;
    if (anim === 'hurt') { eyes = 'wide'; mouth = 'oh'; browLift = 0.07; browTilt = -0.45; }
    else if (joy || anim === 'victory') {
      var beam = anim !== 'victory' || Math.sin(t * 1.9 + seed) > -0.9;
      if (D && D.wave) beam = false;                      // big bright eyes for the jump wave
      eyes = beam ? 'happy' : (blink === 2 ? 'closed' : 'open'); mouth = 'open'; browLift = 0.045; browTilt = -0.25;
    } else if (anim === 'ability') { eyes = 'focus'; mouth = 'firm'; browLift = -0.035; browTilt = 0.46;
      if (id === 'dot') { eyes = 'open'; mouth = 'oh'; browLift = 0.02; browTilt = 0.1; } }
    else if (anim === 'fall' && (state.vy || 0) < -13) { eyes = 'wide'; mouth = 'oh'; browLift = 0.05; browTilt = -0.4; }
    else {
      if (anim === 'jump') { mouth = 'open'; browLift = 0.035; }
      else if (anim === 'run') { mouth = spd > 7 ? 'open' : 'smile'; }
      else {
        // Idle vignette: every few seconds the bear beams at the player
        var cyc = (t + seed * 1.3) % 7.5;
        if (cyc > 6.1) { eyes = 'happy'; mouth = 'open'; browLift = 0.03; }
        else { var g = glance(t, seed); if (g) eyes = g < 0 ? 'lookL' : 'lookR'; if (cyc > 3 && cyc < 3.6) browLift = 0.03; }
      }
      if (eyes !== 'happy' && (blink || land > 0.62)) eyes = 'closed';   // a half-lidded frame reads as grumpy, so snap shut
    }
    if (state.face) { eyes = state.face.eyes || eyes; mouth = state.face.mouth || mouth; }

    /* --- head (shared by the standing rig and Mochi's cloud roll) --- */
    function drawHead(hm, k) {
      if (k > 1.2) {                                     // Big Heads wobble like jelly
        var jy = M.clamp(1 + (squash - 1) * 0.9 + (anim === 'run' ? Math.sin(t * 25) * 0.035 : 0), 0.72, 1.3), jx = 1 / Math.sqrt(jy);
        M.m4Scale(hm, hm, k * jx, k * jy, k * jx);
      } else if (k !== 1) M.m4Scale(hm, hm, k, k, k);
      draw(rig.headFur, hm, faceFur);
      draw(rig.nose, hm, { tex: 'white', plush: 0.1, spec: 1.1, shininess: 60 });
      var decal = { unlit: true, transparent: true, noDepthWrite: true, castShadow: false };
      engine.draw(rig.blush, hm, { tex: 'blushSoft', tint: cfg.blush, unlit: true, transparent: true, noDepthWrite: true, castShadow: false, bias: 0.01 });
      decal.tex = 'eye_' + id + '_' + eyes; decal.bias = 0.02;
      engine.draw(rig.eyes, hm, decal);
      engine.draw(rig.mouth, hm, { tex: 'mouth_' + mouth, unlit: true, transparent: true, noDepthWrite: true, castShadow: false, bias: 0.03 });
      var r = cfg.head, ex = cfg.ear.x * r * cfg.headS[0], ey = cfg.ear.y * r * cfg.headS[1];
      var flop = M.clamp((state.vy || 0) * -0.018, -0.25, 0.3) + land * 0.30;
      for (var s = -1; s <= 1; s += 2) {
        var tw = twitch(t, seed + s) * 0.30 + (anim === 'run' ? Math.sin(t * 12.5 + s) * 0.10 : 0);
        draw(rig.ear, child(hm, s * ex, ey, -r * 0.04, tw * 0.6 - 0.05, s * 0.20, -s * (0.52 + flop) + tw), faceFur);
        var bp = rig.browPos;
        draw(rig.brow, child(hm, s * bp[0], bp[1] + browLift, bp[2], -cfg.brow.y * 0.8, s * cfg.eye.yaw, s * browTilt),
          { tex: 'white', plush: 0.3, spec: 0.02, castShadow: false });
      }
      if (state.costume) SQ.Flair.costume(engine, state.costume, cfg, hm, bodyM, child, state);
    }

    var bodyM = null;
    if (id === 'mochi' && anim === 'ability') {
      // Cloud-Roll: Mochi tucks into a fluffy ball, happy face tumbling round and round
      eyes = 'happy'; mouth = 'open';
      var rk = 1 + (hs - 1) * 0.4;
      drawHead(child(rootM, 0, 0.47 * rk, 0, t * 15, 0, 0), rk);
      return;
    }

    /* --- pose --- */
    var bobY = Math.sin(t * 2.6) * 0.018, tiltX = 0, tiltZ = 0, spinY = 0;
    var sway = Math.sin(t * 1.7 + seed);
    var armLX = -0.06 + sway * 0.06, armLZ = -0.34, armRX = -0.06 - sway * 0.06, armRZ = 0.34;
    var legLX = 0, legRX = 0, legLZ = 0, legRZ = 0;
    var headX = Math.sin(t * 1.9) * 0.035, headY = Math.sin(t * 0.9 + seed) * 0.09, headZ = Math.sin(t * 1.3 + seed) * 0.05;

    if (cfg.stance === 'martial') {
      legLZ = -0.24; legRZ = 0.24;
      armLX = -0.55 + sway * 0.08; armLZ = -0.95; armRX = -0.85 - sway * 0.08; armRZ = 0.70;
    } else if (cfg.stance === 'carrot') {
      armLX = -1.02 + sway * 0.03; armLZ = 0.42; armRX = -0.92 - sway * 0.03; armRZ = -0.46;
    } else if (id === 'dot') { armRX = -1.05 + sway * 0.05; armRZ = 0.10; headZ += 0.07; }
    else if (id === 'mochi') { armLZ = -0.42; armRZ = 0.42; tiltZ = sway * 0.03; }

    if (anim === 'run') {
      var stride = t * 12.5, amp = Math.min(1, spd / 6.5), sn = Math.sin(stride);
      bobY = Math.abs(sn) * 0.12 * amp; tiltX = 0.15 * amp; tiltZ = sn * 0.08 * amp;
      headX = -0.10 * amp; headZ = -sn * 0.06 * amp;
      legLX = sn * 0.95 * amp; legRX = -sn * 0.95 * amp;
      if (cfg.stance !== 'carrot') {
        armLX = -sn * 0.85 * amp; armLZ = -0.42;
        if (id !== 'dot') { armRX = sn * 0.85 * amp; armRZ = 0.42; }
      }
    } else if (anim === 'jump') {
      tiltX = -0.08; armLX = -0.5; armLZ = -2.1; armRX = -0.5; armRZ = 2.1; legLX = 0.55; legRX = -0.35; headX = -0.14;
    } else if (anim === 'fall') {
      var fl = Math.sin(t * 18) * 0.30;
      tiltX = 0.08; armLZ = -1.9 + fl; armRZ = 1.9 - fl; armLX = armRX = -0.3; legLX = -0.3; legRX = 0.4; headX = 0.12;
    } else if (anim === 'ability') {
      if (id === 'pop') { tiltX = 0.34; bobY = -0.10; armLX = armRX = -1.55; armLZ = 0.10; armRZ = -0.10; headX = -0.22; }
      else if (id === 'ink') { spinY = abT * 24; tiltZ = 0.34; legRX = -1.45; legRZ = 0.4; armLZ = -1.5; armRZ = 1.5; }
      else if (id === 'dot') { tiltX = -0.10; headX = -0.06; armRX = -1.38; armRZ = 0.10; armLZ = -0.8; }
      else if (id === 'bao') { tiltX = 0.40; bobY = Math.abs(Math.sin(t * 24)) * 0.09; legLX = Math.sin(t * 24) * 1.2; legRX = -legLX; headX = -0.30; }
    } else if (anim === 'hurt') {
      tiltX = -0.30; tiltZ = Math.sin(t * 26) * 0.16; armLX = armRX = -0.6; armLZ = -1.7; armRZ = 1.7; headX = -0.10;
    } else if (anim === 'victory') {
      bobY = D.y; tiltX = D.tX; tiltZ = D.tZ; spinY = D.spin;
      armLX = D.aLX; armLZ = D.aLZ; armRX = D.aRX; armRZ = D.aRZ;
      legLX = D.lLX; legRX = D.lRX; legLZ = D.lLZ; legRZ = D.lRZ; headX = D.hX; headZ = D.hZ; headY *= 0.5;
    }
    if (land > 0 && (anim === 'idle' || anim === 'run')) {   // soft "oof": knees bend, paws fly out, head nods
      bobY -= 0.06 * land; headX += 0.20 * land; armLZ -= 0.85 * land; armRZ += 0.85 * land; legLZ -= 0.22 * land; legRZ += 0.22 * land;
    }
    if (joy && anim === 'idle') { bobY += Math.abs(Math.sin(t * 9)) * 0.09; armLZ = -2.2; armRZ = 2.2; armLX = armRX = -0.2; }
    // Bao never lets go of the carrot, whatever happens
    if (id === 'bao' && (joy || anim === 'victory' || anim === 'hurt' || anim === 'jump' || anim === 'fall')) { armRX = -0.92; armRZ = -0.46; }

    bodyM = child(rootM, 0, cfg.bodyY + bobY, 0, tiltX, spinY, tiltZ);
    draw(rig.torso, bodyM, fur);
    var T = cfg.torso;
    var wag = Math.sin(t * (anim === 'victory' || joy ? 16 : 4.2)) * (anim === 'victory' || joy ? 0.5 : 0.22);
    draw(rig.tail, child(bodyM, Math.sin(wag) * 0.05, -T[2] * 0.27, -T[1] * cfg.torsoZ * 0.86, 0, wag, 0), fur);

    drawHead(child(bodyM, 0, cfg.headY + cfg.head * (hs - 1) * 0.72 + Math.sin(t * 2.6 + 0.5) * 0.010, cfg.headZ, headX, headY, headZ), hs);

    var armLM = child(bodyM, -cfg.arm.x, cfg.arm.y, cfg.arm.z, armLX, 0, armLZ);
    var armRM = child(bodyM, cfg.arm.x, cfg.arm.y, cfg.arm.z, armRX, 0, armRZ);
    var legLM = child(bodyM, -cfg.leg.x, cfg.leg.y, 0, legLX - tiltX * 0.6, 0, legLZ);
    var legRM = child(bodyM, cfg.leg.x, cfg.leg.y, 0, legRX - tiltX * 0.6, 0, legRZ);
    draw(rig.arm, armLM, fur); draw(rig.arm, armRM, fur);
    draw(rig.leg, legLM, fur); draw(rig.leg, legRM, fur);
    draw(rig.armHard, armLM, HARD); draw(rig.armHard, armRM, HARD);
    draw(rig.legHard, legLM, HARD); draw(rig.legHard, legRM, HARD);

    for (var i = 0; i < rig.extras.length; i++) {
      var ex = rig.extras[i];
      var pm = ex.at === 'body' ? bodyM : ex.at === 'armR' ? armRM
        : child(bodyM, 0.02, -0.02 + sway * 0.006, 0.70, 0.10, 0, 0.62);
      draw(ex.gpu, pm, ex.mat);
    }
  }

  /* ------------------- Crisp 2D Canvas Bear Portraits --------------------- */
  var PORTRAIT = {
    pop:   { fur: ['#ffcf74', '#eda63c'], line: '#a86a1e', ear: '#c8813c', muz: '#ffeac2', muzS: 1.12, blush: 'rgba(255,110,90,0.42)', brow: '#a8691f', browRot: 0.26, eye: 0.34 },
    dot:   { fur: ['#ffd27c', '#f0ab45'], line: '#a86a1e', ear: '#e58f62', muz: '#ffeec9', muzS: 0.95, blush: 'rgba(255,92,92,0.72)', brow: '#7a4a1f', browRot: 0.14, eye: 0.35 },
    mochi: { fur: ['#ffffff', '#f1e8e0'], line: '#cbbbb0', ear: '#ffb7c1', muz: '#ffffff', muzS: 0.8, blush: 'rgba(255,110,135,0.62)', brow: '#b49d92', browRot: 0.24, eye: 0.35 },
    ink:   { fur: ['#4a4349', '#2a2529'], line: '#151214', ear: '#7a6260', muz: '#f0cd98', muzS: 1.0, blush: 'rgba(255,105,95,0.45)', brow: '#8d7a76', browRot: 0.10, eye: 0.34 },
    bao:   { fur: ['#ffffff', '#efe9e4'], line: '#bdb3ad', ear: '#5c4c50', earFur: '#2c272b', muz: '#ffffff', muzS: 0.8, blush: 'rgba(255,110,125,0.50)', brow: '#b9aca6', browRot: 0.20, eye: 0.31, patch: true }
  };

  function drawBearPortrait(canvas, bearId, expr, mouth) {
    var P = PORTRAIT[bearId], x = canvas.getContext('2d');
    if (!P) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.save();
    x.scale(canvas.width / 100, canvas.height / 100);
    x.lineJoin = x.lineCap = 'round';
    var dy = bearId === 'dot' ? -5 : 0;
    x.translate(0, dy);
    function ell(cx, cy, rx, ry, rot, fill, stroke, lw) {
      x.beginPath(); x.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2);
      if (fill) { x.fillStyle = fill; x.fill(); }
      if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 2; x.stroke(); }
    }
    var g = x.createRadialGradient(42, 36, 6, 50, 54, 46);
    g.addColorStop(0, P.fur[0]); g.addColorStop(1, P.fur[1]);
    [-1, 1].forEach(function (s) {
      ell(50 + s * 29, 23, 13.5, 13.5, 0, P.earFur || g, P.line, 2.2);
      ell(50 + s * 28.4, 24.5, 7.4, 7.4, 0, P.ear);
    });
    // Head: chubby cheeks, wider at the bottom
    x.beginPath();
    x.moveTo(50, 17); x.bezierCurveTo(76, 17, 86, 35, 88, 55); x.bezierCurveTo(90, 79, 71, 90, 50, 90);
    x.bezierCurveTo(29, 90, 10, 79, 12, 55); x.bezierCurveTo(14, 35, 24, 17, 50, 17); x.closePath();
    x.fillStyle = g; x.fill(); x.strokeStyle = P.line; x.lineWidth = 2.2; x.stroke();
    if (P.patch) { ell(32, 53, 12.5, 16, 0.5, '#2c272b'); ell(68, 53, 12.5, 16, -0.5, '#2c272b'); }
    ell(19, 68, 9, 6.5, 0, P.blush); ell(81, 68, 9, 6.5, 0, P.blush);
    ell(50, 71, 16.5 * P.muzS, 13 * P.muzS, 0, P.muz);
    [-1, 1].forEach(function (s) {
      var es = P.eye;
      x.save(); x.translate(50 + s * 17.5 - 50 * es, 52 - 50 * es); x.scale(es, es);
      paintEye(x, FACE[bearId], expr || 'open', s);
      x.restore();
      x.save(); x.translate(50 + s * 18.5, bearId === 'pop' ? 35 : 34); x.rotate(s * P.browRot);
      x.strokeStyle = P.brow; x.lineWidth = bearId === 'pop' ? 3.6 : 2.8;
      x.beginPath(); x.moveTo(-5.5, 1); x.quadraticCurveTo(0, -2.5, 5.5, 1); x.stroke();
      x.restore();
    });
    x.save(); x.translate(50 - 13, 65); x.scale(0.26, 0.26); paintMouth(x, mouth || 'smile'); x.restore();
    ell(50, 64, 5.6, 4.0, 0, '#3a2018');
    ell(48.2, 62.6, 1.7, 1.0, -0.3, 'rgba(255,255,255,0.85)');

    if (bearId === 'dot') {
      x.fillStyle = '#d8262e'; x.strokeStyle = '#9c1820'; x.lineWidth = 1.5;
      [-1, 1].forEach(function (s) {
        x.beginPath(); x.moveTo(50, 93); x.quadraticCurveTo(50 + s * 12, 80, 50 + s * 25, 84);
        x.quadraticCurveTo(50 + s * 29, 94, 50 + s * 25, 103); x.quadraticCurveTo(50 + s * 12, 105, 50, 93); x.fill(); x.stroke();
      });
      ell(50, 93.5, 5, 5, 0, '#d8262e', '#9c1820', 1.5);
      [[34, 90], [30, 97], [39, 97], [66, 90], [70, 97], [61, 97]].forEach(function (p) { ell(p[0], p[1], 1.9, 1.9, 0, '#fff'); });
    } else if (bearId === 'bao') {
      x.save(); x.translate(78, 86); x.rotate(0.9);
      x.fillStyle = '#ff8a2b'; x.strokeStyle = '#c4570f'; x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(-6, -8); x.quadraticCurveTo(0, -13, 6, -8); x.quadraticCurveTo(5, 6, 0, 17); x.quadraticCurveTo(-5, 6, -6, -8); x.fill(); x.stroke();
      ell(-3, -15, 2.4, 5.4, -0.4, '#4fae3c'); ell(3, -15, 2.4, 5.4, 0.4, '#4fae3c'); ell(0, -16.5, 2.4, 6, 0, '#63c44d');
      x.restore();
    }
    x.restore();
  }

  SQ.Bears = {
    ORDER: BEAR_ORDER,
    SPECS: BEAR_SPECS,
    createModels: createBearModels,
    renderBear: renderBear,
    dance: dance,
    drawPortrait: drawBearPortrait,
    paintEye: paintEye,
    paintMouth: paintMouth
  };
})();
