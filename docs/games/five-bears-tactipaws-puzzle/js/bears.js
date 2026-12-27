/* Five Bears Tacti-Paws - the canon cast: Pop, Dot, Mochi, Ink and Bao.
 * Procedural plush meshes on a small bone rig with a real face: painted eyes,
 * brows, ears and three mouths each have their own bone, so moods are poses. */
(function (root) {
  'use strict';
  var IDS = ['pop', 'dot', 'mochi', 'ink', 'bao'], NB = 18;
  var GOLD = [0.925, 0.625, 0.265], CREAM = [0.985, 0.875, 0.665], WHITE = [0.985, 0.972, 0.95], BLACK = [0.185, 0.165, 0.185], TAN = [0.935, 0.775, 0.55], PINK = [1.0, 0.50, 0.50];
  // ring: selection and goal colour, chosen to stay distinct from each other.
  var INFO = {
    pop: { ring: '#ff8a14', h: 1.32 }, dot: { ring: '#ff4f5e', h: 0.92 }, mochi: { ring: '#ff9fc4', h: 0.88 },
    ink: { ring: '#8f6bff', h: 0.90 }, bao: { ring: '#43c768', h: 1.06 }
  };
  // Iris colours: rim, middle, lower glow.
  var IRIS = {
    pop: ['#35180a', '#6b3614', '#bd7430'], dot: ['#33160c', '#653015', '#b96a35'], mochi: ['#2e1713', '#583022', '#a86a50'],
    ink: ['#3a1c08', '#7a4312', '#d6943c'], bao: ['#2e190e', '#5e3519', '#ac7240']
  };
  // Bones: 0 body, 1 head, 2 left arm (+X), 3 right arm, 4 left leg, 5 right leg, 6/8 eyes, 7 prop,
  // 9 laughing eyes, 10/11 brows, 12/13 ears, 14 smile, 15 open mouth, 16 small round mouth, 17 Dot's bow.
  // Big round heads on small pear bodies; eyes sit low and wide.
  var SPEC = {
    pop: {
      fur: GOLD, belly: CREAM, muzzle: CREAM, nose: '#4e2c1e', earIn: [0.90, 0.60, 0.36], blush: 0.62,
      body: [[0, 0.10], [0.20, 0.11], [0.325, 0.19], [0.375, 0.33], [0.36, 0.48], [0.30, 0.62], [0.20, 0.73], [0, 0.78]], sz: 0.90, bellyY: 0.36, bellyR: [0.265, 0.235],
      head: [0, 0.955, 0.03], hr: [0.355, 0.300, 0.300], neck: 0.74, ear: [0.262, 1.185, -0.01, 0.108],
      muz: [0, -0.088, 0.148, 0.104, 0.092], noseAt: [0.056, 0.038], eye: [0.140, 0.026, 0.066], brow: [0.145, 0.142, -0.10, 0.052, 0.0135],
      sh: [0.285, 0.61], hand: [0.42, 0.31, 0.11], ar: [0.094, 0.094], leg: [0.17, 0.20, 0.135], foot: [0.13, 0.074, 0.17], claws: '#6b4632', blushAt: [0.232, -0.072]
    },
    dot: {
      fur: GOLD, belly: CREAM, muzzle: CREAM, nose: '#4e2c1e', earIn: [0.92, 0.58, 0.40], blush: 1,
      body: [[0, 0.06], [0.13, 0.07], [0.195, 0.12], [0.212, 0.20], [0.188, 0.29], [0.13, 0.36], [0, 0.39]], sz: 0.92, bellyY: 0.20, bellyR: [0.142, 0.115],
      head: [0, 0.570, 0.015], hr: [0.318, 0.264, 0.262], neck: 0.38, ear: [0.232, 0.765, -0.01, 0.094],
      muz: [0, -0.082, 0.102, 0.074, 0.066], noseAt: [0.040, 0.029], eye: [0.128, 0.004, 0.069], brow: [0.130, 0.112, -0.16, 0.034, 0.0095],
      sh: [0.155, 0.31], hand: [0.255, 0.17, 0.09], ar: [0.060, 0.062], handR: [-0.262, 0.262, 0.205], leg: [0.105, 0.12, 0.085], foot: [0.084, 0.050, 0.112], claws: '#6b4632', blushAt: [0.215, -0.070]
    },
    mochi: {
      fur: WHITE, belly: [1, 0.99, 0.97], muzzle: [1, 0.99, 0.97], nose: '#4a3230', earIn: [1, 0.76, 0.76], blush: 1.15,
      body: [[0, 0.05], [0.15, 0.06], [0.228, 0.11], [0.246, 0.19], [0.215, 0.28], [0.145, 0.345], [0, 0.375]], sz: 0.94, bellyY: 0.20, bellyR: [0.15, 0.12],
      head: [0, 0.545, 0.015], hr: [0.322, 0.258, 0.262], neck: 0.36, ear: [0.226, 0.742, -0.01, 0.078],
      muz: [0, -0.082, 0.082, 0.058, 0.052], noseAt: [0.030, 0.022], eye: [0.130, 0.000, 0.067], brow: [0.130, 0.104, -0.22, 0.026, 0.0080],
      sh: [0.17, 0.295], hand: [0.272, 0.165, 0.09], ar: [0.062, 0.066], leg: [0.112, 0.11, 0.088], foot: [0.09, 0.050, 0.108], claws: '#b9a59c', blushAt: [0.218, -0.072]
    },
    ink: {
      fur: BLACK, belly: [0.225, 0.20, 0.225], muzzle: TAN, nose: '#2a1d1c', earIn: [0.46, 0.33, 0.35], blush: 0.75, blushC: [0.74, 0.33, 0.35],
      body: [[0, 0.07], [0.12, 0.08], [0.182, 0.13], [0.196, 0.21], [0.178, 0.295], [0.125, 0.36], [0, 0.385]], sz: 0.92, bellyY: 0.21, bellyR: [0.12, 0.11],
      head: [0, 0.560, 0.015], hr: [0.312, 0.258, 0.260], neck: 0.375, ear: [0.226, 0.752, -0.01, 0.086],
      muz: [0, -0.082, 0.112, 0.080, 0.068], noseAt: [0.040, 0.028], eye: [0.128, 0.008, 0.068], brow: [0.130, 0.112, 0.24, 0.036, 0.0110],
      sh: [0.15, 0.31], hand: [0.335, 0.275, 0.13], ar: [0.060, 0.064], leg: [0.135, 0.145, 0.082], foot: [0.084, 0.050, 0.112], claws: '#8d7a72', stance: 0.045, blushAt: [0.216, -0.068]
    },
    bao: {
      fur: WHITE, belly: WHITE, muzzle: [1, 0.99, 0.97], nose: '#2f2426', earIn: [0.33, 0.28, 0.32], dark: BLACK, patch: 1, blush: 0.9,
      body: [[0, 0.07], [0.17, 0.08], [0.265, 0.15], [0.292, 0.26], [0.268, 0.37], [0.195, 0.465], [0, 0.515]], sz: 0.90, bellyY: 0.24, bellyR: [0.1, 0.1],
      head: [0, 0.690, 0.02], hr: [0.352, 0.282, 0.282], neck: 0.49, ear: [0.262, 0.898, -0.01, 0.100],
      muz: [0, -0.088, 0.100, 0.070, 0.058], noseAt: [0.038, 0.027], eye: [0.142, -0.002, 0.066],
      sh: [0.215, 0.41], hand: [0.115, 0.285, 0.300], handR: [-0.125, 0.245, 0.300], ar: [0.084, 0.078], leg: [0.145, 0.15, 0.112], foot: [0.11, 0.062, 0.135], claws: '#8d7a72', blushAt: [0.246, -0.098]
    }
  };

  /* Shared by the 3D eye texture and the 2D icons: a glossy storybook eye. */
  function paintEye(g, id, cx, cy, rx, ry, q) {
    var c = IRIS[id], s = rx / 100, gr;
    function el(x, y, a, b, f) { g.beginPath(); g.ellipse(cx + x * s, cy + y * s * ry / rx, a * s, b * s * ry / rx, 0, 0, 7); g.fillStyle = f; g.fill(); }
    el(0, 0, 100, 100, '#2a1510');
    el(0, 4, 91, 91, '#ffffff');
    var ix = -(q || 0) * 7; // both eyes converge a little, which reads as attention
    el(ix, 4, 80, 84, c[0]);
    gr = g.createLinearGradient(0, cy - ry * 0.55, 0, cy + ry * 0.86); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(1, c[2]); el(ix, 5, 72, 76, gr);
    el(ix, -2, 52, 56, '#160906');
    gr = g.createRadialGradient(cx + ix * s, cy + ry * 0.60, 0, cx + ix * s, cy + ry * 0.60, rx * 0.42); gr.addColorStop(0, 'rgba(255,226,160,.62)'); gr.addColorStop(1, 'rgba(255,226,160,0)'); el(ix, 5, 72, 76, gr);
    g.save(); g.beginPath(); g.ellipse(cx, cy + 4 * s, rx * 0.91, ry * 0.91, 0, 0, 7); g.clip(); gr = g.createLinearGradient(0, cy - ry, 0, cy - ry * 0.35); gr.addColorStop(0, 'rgba(40,18,10,.55)'); gr.addColorStop(1, 'rgba(40,18,10,0)'); g.fillStyle = gr; g.fillRect(cx - rx, cy - ry, rx * 2, ry); g.restore();
    el(-30, -33, 31, 33, '#ffffff'); el(31, 34, 15, 16, 'rgba(255,255,255,.96)'); el(-40, 20, 6.5, 6.5, 'rgba(255,255,255,.75)');
  }

  // lo: coarse, faceless twin that only casts shadows.
  function build(E, id, lo) {
    var T = root.TactiEngine, s = SPEC[id], b = new T.Builder(), mix = T.mix3, sm = T.smooth, dark = s.dark || s.fur;
    var hd = s.head, hr = s.hr, i; if (lo) b.lod = 0.45;
    function fur(c, f) { b.mat(c, 0, 0.04); b.F = f === undefined ? 1 : f; }
    function skin(c, g, e) { b.mat(c, 0, g === undefined ? 0.4 : g, e); b.F = 0; }

    /* body: belly patch (or Bao's black shoulder yoke) is painted in the vertices */
    b.B = 0; fur(s.fur);
    b.lathe(s.body, 34, {
      sz: s.sz, paint: function (p) {
        if (s.dark) return { c: mix(s.fur, dark, sm(0.325, 0.37, p[1])) };
        if (p[2] < 0) return null;
        var d = Math.hypot(p[0] / s.bellyR[0], (p[1] - s.bellyY) / s.bellyR[1]);
        return { c: mix(s.belly, s.fur, sm(0.82, 1.08, d)), f: 0.9 };
      }
    });
    fur(s.fur); b.push().at(0, s.body[2][1] + 0.05, -s.body[3][0] * s.sz).ball(0.055 + s.ar[0] * 0.25, undefined, undefined, 12, 8).pop();

    /* legs */
    [1, -1].forEach(function (q, k) {
      b.B = 4 + k; fur(dark); var L = s.leg, x = q * L[0], st = q * (s.stance || 0);
      b.limb([x, L[1], 0], [x + st, L[2] * 0.62, 0.01], L[2], L[2] * 0.92, 16);
      b.push().at(x + st, s.foot[1] * 0.92, 0.055).ry(q * 0.18).ball(s.foot[0], s.foot[1], s.foot[2], 16, 10).pop();
      if (lo) return; skin(s.claws, 0.5); for (i = -1; i <= 1; i++) b.push().at(x + st + q * 0.02 + i * s.foot[0] * 0.5, s.foot[1] * 0.6, 0.055 + s.foot[2] * (1.02 - Math.abs(i) * 0.12)).ball(s.foot[0] * 0.12, s.foot[0] * 0.12, s.foot[0] * 0.16, 7, 5).pop();
    });
    /* arms */
    [1, -1].forEach(function (q, k) {
      b.B = 2 + k; fur(dark); var sh = [q * s.sh[0], s.sh[1], 0], hn = q < 0 && s.handR ? s.handR : [q * Math.abs(s.hand[0]), s.hand[1], s.hand[2]];
      var bent = Math.abs(hn[0]) < Math.abs(sh[0]);
      if (bent) { var el = [sh[0] * 1.32, (sh[1] + hn[1]) / 2 - 0.05, 0.12]; b.limb(sh, el, s.ar[0], s.ar[0], 14); b.limb(el, hn, s.ar[0], s.ar[1], 14); }
      else b.limb(sh, hn, s.ar[0], s.ar[1], 14);
      b.push().at(hn[0], hn[1], hn[2]).ball(s.ar[1] * 1.14, undefined, undefined, 14, 9).pop();
      if (lo) return; skin(s.claws, 0.5);
      for (i = -1; i <= 1; i++) {
        if (bent) b.push().at(hn[0] - q * s.ar[1] * 0.95, hn[1] + i * s.ar[1] * 0.42, hn[2] + s.ar[1] * 0.72).ball(s.ar[1] * 0.14, s.ar[1] * 0.13, s.ar[1] * 0.14, 7, 5).pop();
        else b.push().at(hn[0] + i * s.ar[1] * 0.42, hn[1] - s.ar[1] * 0.95, hn[2] + s.ar[1] * 0.62).ball(s.ar[1] * 0.13, s.ar[1] * 0.17, s.ar[1] * 0.13, 7, 5).pop();
      }
    });

    /* head */
    b.B = 1; fur(s.fur); var ex = s.eye[0], ey = s.eye[1], er = s.eye[2], bc = s.blushC || PINK, ba = s.blushAt;
    b.push().at(hd[0], hd[1], hd[2]).ball(hr[0], hr[1], hr[2], 56, 36, function (p) {
      var c = s.fur, f = 1, x = Math.abs(p[0]) * hr[0], y = p[1] * hr[1];
      if (p[2] > 0) {
        if (s.patch) { var u = x - ex - 0.010, v = y - ey + 0.012, a = u * 0.84 + v * 0.54, o = -u * 0.54 + v * 0.84; c = mix(BLACK, c, sm(0.86, 1.08, Math.hypot(a / 0.086, o / 0.112))); }
        // Soft pink cheeks for everybody.
        c = mix(c, bc, (1 - sm(0.15, 1.0, Math.hypot((x - ba[0]) / 0.078, (y - ba[1]) / 0.056))) * 0.74 * s.blush);
        f = 0.10 + 0.90 * sm(0.75, 1.45, Math.hypot(x / 0.215, (y + 0.02) / 0.150));
      }
      return { c: c, f: f };
    }).pop();
    if (id === 'pop') { fur(s.fur); b.push().at(0, 0.745, 0).ball(0.265, 0.13, 0.215, 24, 14, function (p) { return { f: 1 - 0.6 * sm(0.4, 0.8, p[2]) }; }).pop(); }
    [1, -1].forEach(function (q, k) {
      var e = s.ear; b.B = 12 + k; fur(dark, 0.55); b.push().at(q * e[0], e[1], e[2]).rz(-q * 0.55).ball(e[3], e[3] * 1.0, e[3] * 0.62, 20, 13).pop();
      fur(s.earIn, 0.05); b.push().at(q * e[0], e[1] - 0.004, e[2] + e[3] * 0.47).rz(-q * 0.55).ball(e[3] * 0.64, e[3] * 0.64, e[3] * 0.34, 16, 10).pop();
    });
    if (lo) return E.mesh(b);
    b.B = 1;
    function face(x, y) { var u = x / hr[0], v = y / hr[1]; return hr[2] * Math.sqrt(Math.max(0, 1 - u * u - v * v)); }
    var mz = hd[2] + face(0, s.muz[1]) - 0.020;
    fur(s.muzzle, 0.22); b.push().at(0, hd[1] + s.muz[1], mz).ball(s.muz[2], s.muz[3], s.muz[4], 28, 18).pop();
    function onMuz(x, y) { var u = x / s.muz[2], v = (y - hd[1] - s.muz[1]) / s.muz[3]; return mz + s.muz[4] * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.006; }
    var ny = hd[1] + s.muz[1] + s.muz[3] * 0.50, nz = onMuz(0, ny);
    skin(s.nose, 0.8); b.push().at(0, ny, nz + 0.004).rx(-0.35).ball(s.noseAt[0], s.noseAt[1], s.noseAt[1] * 0.85, 18, 12).pop();
    skin('#ffffff', 0.2, 0.9); b.push().at(-s.noseAt[0] * 0.30, ny + s.noseAt[1] * 0.50, nz + 0.004 + s.noseAt[1] * 0.66).rx(-0.6).ball(s.noseAt[0] * 0.24, s.noseAt[1] * 0.17, 0.004, 8, 6).pop();

    /* three mouths, one shown at a time */
    var R = s.rig = {}, lip = [0.36, 0.19, 0.14], my = hd[1] + s.muz[1] - s.muz[3] * 0.16, mw = s.muz[2] * 0.52, lt = id === 'pop' ? 0.0072 : 0.0060, pts, tx, yy;
    R.mouth = [0, my, onMuz(0, my) - 0.01];
    b.B = 14; skin(lip, 0.2); // Mochi has a little w, the others a wide warm smile
    if (id !== 'mochi') { pts = []; for (i = 0; i <= 12; i++) { tx = i / 6 - 1; yy = my + 0.004 - (1 - tx * tx) * mw * 0.40; pts.push([tx * mw, yy, onMuz(tx * mw, yy)]); } b.tube(pts, lt, 6); }
    else [1, -1].forEach(function (q) { pts = []; for (i = 0; i <= 7; i++) { tx = i / 7; yy = my + 0.012 - Math.sin(tx * 2.55) * mw * 0.36 + (tx > 0.8 ? 0.004 : 0); pts.push([q * tx * mw, yy, onMuz(q * tx * mw, yy)]); } b.tube(pts, lt, 6); });
    var ph = id === 'mochi' ? my + 0.012 : my + 0.004 - mw * 0.40; b.tube([[0, ny - s.noseAt[1] * 0.7, onMuz(0, ny - s.noseAt[1] * 0.7)], [0, ph, onMuz(0, ph)]], lt * 0.8, 6);
    b.B = 15; // laughing mouth with a tongue
    var ow = mw * 0.80, oh = s.muz[3] * 0.72, top = my + 0.010, rows = 8, cols = 14, j, base;
    function mouthY(u, v) { return top - Math.sin(Math.abs(u) * 1.5) * -0.004 - v * oh * Math.sqrt(Math.max(0, 1 - u * u)); }
    [[lip, 1.16, 0.0015], [[0.52, 0.12, 0.13], 1, 0.004]].forEach(function (L) {
      skin(L[0], 0.25); base = b.n;
      for (j = 0; j <= rows; j++) for (i = 0; i <= cols; i++) { var u = i / cols * 2 - 1, X = u * ow * L[1], Y = mouthY(u, j / rows * L[1]) + (L[1] - 1) * 0.03; b.vert(X, Y, onMuz(X, Y) + L[2], X * 4, -0.2, 1, 0, 0); }
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) { var k = base + j * (cols + 1) + i; b.tri(k, k + 1, k + cols + 2); b.tri(k, k + cols + 2, k + cols + 1); }
    });
    skin([0.98, 0.50, 0.52], 0.4); var ty = top - oh * 0.70; b.push().at(0, ty, onMuz(0, ty) + 0.002).rx(0.5).ball(ow * 0.52, oh * 0.24, 0.008, 14, 8).pop();
    b.B = 16; var oy = my - 0.012; skin(lip, 0.25); b.push().at(0, oy, onMuz(0, oy) - 0.003).ball(0.021, 0.024, 0.010, 14, 9).pop(); skin([0.52, 0.12, 0.13], 0.3); b.push().at(0, oy, onMuz(0, oy) + 0.001).ball(0.014, 0.017, 0.010, 12, 8).pop();

    /* brows: short soft arcs */
    if (s.brow) [1, -1].forEach(function (q, k) {
      var B = s.brow; b.B = 10 + k; skin({ pop: [0.66, 0.38, 0.13], dot: [0.50, 0.28, 0.12], mochi: [0.70, 0.58, 0.54], ink: [0.60, 0.50, 0.50] }[id], 0.05); pts = [];
      for (i = 0; i <= 6; i++) { var t = i / 3 - 1, x = q * (B[0] + t * B[3]), y = B[1] - t * t * B[3] * 0.26; pts.push([x, hd[1] + y, hd[2] + face(x, y) + 0.013]); }
      b.tube(pts, B[4], 6);
    });
    R.brow = s.brow && [s.brow[0], hd[1] + s.brow[1], hd[2] + face(s.brow[0], s.brow[1])];

    /* eyes: domes carrying the painted iris; a blink squashes the bone */
    var ez = hd[2] + face(ex, ey); R.eye = [ex, hd[1] + ey, ez];
    [1, -1].forEach(function (q) {
      b.B = q > 0 ? 6 : 8; b.push().at(q * ex, hd[1] + ey, ez - 0.004).ry(q * 0.40).rx(-0.02); b.mat('#2a1510', 0, 0.35, 0.16); b.F = 0;
      var n0 = b.n, N = 26, M = 7, lay = T.LAYER.EYE + IDS.indexOf(id) * 2 + (q > 0 ? 0 : 1), a, w;
      for (j = 0; j <= M; j++) for (i = 0; i <= N; i++) { a = i / N * 6.28319; w = j / M; var sx = Math.sin(a) * w, sy = Math.cos(a) * w, dz = Math.sqrt(1 - w * w * 0.92); b.vert(sx * er, sy * er * 1.08, dz * er * 0.42, sx * 0.8, sy * 0.8, 0.6 + dz, 0.5 + sx * 0.5, 0.5 - sy * 0.5, null, 0, lay); }
      for (j = 0; j < M; j++) for (i = 0; i < N; i++) { var k = n0 + j * (N + 1) + i; if (j) b.tri(k, k + 1, k + N + 2); b.tri(k, k + N + 2, k + N + 1); }
      b.pop();
      b.B = 9; skin(id === 'ink' || id === 'bao' ? [1, 0.90, 0.74] : [0.30, 0.16, 0.10], 0.2, id === 'ink' || id === 'bao' ? 0.15 : 0); pts = [];
      for (i = 0; i <= 8; i++) { var t = i / 4 - 1, x = q * ex + t * er * 0.98, y = ey - er * 0.34 + (1 - t * t) * er * 0.92; pts.push([x, hd[1] + y, hd[2] + face(x, y) + 0.008]); }
      b.tube(pts, er * 0.17, 8);
    });

    /* props */
    if (id === 'dot') {
      b.B = 17; var by = 0.338, bz = 0.232;
      var dots = function (sx) { skin('#ffffff', 0.3); [[0.055, 0.026], [0.105, -0.030], [0.11, 0.040], [0.062, -0.026], [0.145, 0.004]].forEach(function (d) { b.push().at(sx * d[0], by + d[1], bz + 0.029 + d[0] * 0.05).ry(sx * 0.1).ball(0.0125, 0.0125, 0.008, 9, 6).pop(); }); };
      [1, -1].forEach(function (q) { skin('#e0262f', 0.35); b.push().at(q * 0.092, by, bz).rz(q * 0.12).ry(-q * 0.12).box(0.150, 0.138, 0.052, 0.028, { seg: 2, keepBottom: true }).pop(); dots(q); });
      skin('#b81820', 0.35); b.push().at(0, by, bz + 0.012).box(0.056, 0.072, 0.064, 0.022, { seg: 2, keepBottom: true }).pop();
      b.B = 3; var h = s.handR, ring = [], rc = [h[0] - 0.110, h[1] + 0.235, h[2] + 0.080]; skin('#ff74b6', 0.7); b.limb([h[0] + 0.020, h[1] - 0.055, h[2] + 0.055], [rc[0] + 0.024, rc[1] - 0.052, rc[2]], 0.0125, 0.0125, 8);
      for (i = 0; i <= 16; i++) ring.push([rc[0] + Math.sin(i / 16 * 6.2832) * 0.060, rc[1] - Math.cos(i / 16 * 6.2832) * 0.060, rc[2]]); b.tube(ring, 0.0135, 7);
    }
    if (id === 'bao') {
      b.B = 7; var cr = function () { b.push().at(-0.125, 0.365, 0.360).rz(-2.12).rx(0.10); };
      skin('#ff8424', 0.35); cr(); b.push().at(0, -0.03, 0); b.lathe([[0, 0], [0.060, 0.006], [0.084, 0.04], [0.080, 0.12], [0.058, 0.23], [0.032, 0.33], [0.012, 0.39], [0, 0.40]], 20).pop(); b.pop();
      skin([0.86, 0.38, 0.07], 0.3); cr(); [0.06, 0.13, 0.2, 0.27].forEach(function (y, k) { b.push().at(0, y, 0).lathe([[0.0820 - k * 0.0155, -0.004], [0.0850 - k * 0.0155, 0], [0.0810 - k * 0.0155, 0.004]], 14).pop(); }); b.pop();
      [[-0.215, 0.425, 0.352, 0.62], [-0.180, 0.455, 0.358, 0.22], [-0.232, 0.380, 0.360, 1.15]].forEach(function (l, k) { skin(k ? '#57b845' : '#74cc56', 0.25); b.push().at(l[0], l[1], l[2]).rz(l[3]).ball(0.034, 0.068, 0.024, 10, 8).pop(); });
    }
    return E.mesh(b);
  }

  function M_ease(x) { return x * x * (3 - 2 * x); }
  /* ---------------- poses ---------------- */
  // v: {id, x, y, z, yaw, act, at, sit, seed, happy, look, mood, emo, emoT, bump}. at runs 0..1 over the current action.
  // emo is a secret emote (0..1 in emoT), bump the seconds since the last landing.
  // look tilts the face up to a high camera; mood ('happy'|'determined'|'puzzled'|'oh') pins an expression.
  function pose(v, t, out) {
    var M = root.TactiEngine.M, s = SPEC[v.id], R0 = s.rig, P = Math.PI, sd = v.seed || 0, tt = t + sd * 3.7;
    var a = v.act, k = v.at || 0, arc = Math.sin(Math.min(1, k) * P), bre = Math.sin(tt * 2.1);
    var y = v.y, sx = 1 - bre * 0.008, sy = 1 + bre * 0.016, pitch = 0, roll = 0, spin = 0, flip = 0, hy = 0, hp = 0, hr = 0;
    var al = [0, 0], ar = [0, 0], ll = 0, lr = 0, blink = 1, prop = 0, bow = 0, eat = 0, wind = 0, sit = v.sit || 0, dx = 0, e, land;
    // face: laugh 0/1, brow angle (+ determined, - worried), brow lift per side, mouth 0 smile 1 open 2 o
    var laugh = 0, ba = 0, bl = 0, br = 0, mouth = 0, mo = 1, wide = 1, earL = 0, earR = 0;
    // Blink roughly every four seconds; every third one is a double blink.
    var bp = 4.1 + sd * 0.37, bn = Math.floor(tt / bp), bt = tt - bn * bp;
    function shut(x) { return x > 0 && x < 0.16 ? 1 - Math.sin(x / 0.16 * P) : 1; }
    blink = shut(bt); if (((bn % 3) + 3) % 3 === 1) blink = Math.min(blink, shut(bt - 0.26));
    // Ears twitch on their own clock.
    var et = (tt * 0.9 + sd) % 3.3; if (et < 0.42) earL = Math.sin(et / 0.42 * P * 3) * 0.20 * (1 - et / 0.42); et = (tt * 0.9 + sd + 1.45) % 4.1; if (et < 0.42) earR = Math.sin(et / 0.42 * P * 3) * 0.20 * (1 - et / 0.42);
    // idle personality
    var id = v.id, w = Math.sin(tt * 0.8);
    if (id === 'pop') { hr = 0.045 * w; al[1] = 0.04 * bre; ar[1] = -0.04 * bre; bl = br = 0.004 + 0.005 * Math.sin(tt * 0.6); }
    else if (id === 'dot') { hr = 0.11 * w; hy = 0.10 * Math.sin(tt * 0.53); al[1] = 0.10 + 0.10 * w; }
    else if (id === 'mochi') { roll = 0.03 * w; hr = -0.09 * w; al[1] = 0.12 + 0.06 * bre; ar[1] = -al[1]; }
    else if (id === 'ink') { al = [0.18 * w, 0.22 * Math.sin(tt * 0.9)]; ar = [-0.18 * w, 0.22 * Math.sin(tt * 0.9 + 1)]; hy = 0.10 * w; }
    else { var mn = Math.max(0, Math.sin(tt * 0.6)); hp = 0.05 * mn * Math.sin(tt * 9); hr = 0.05 * w; prop = 0.030 * mn; }
    // Now and then somebody is simply delighted.
    if (!a && !v.happy && !v.mood && !v.emo) {
      var joy = (tt * 0.115 + sd * 0.23) % 1; if (joy < 0.11) { e = Math.sin(joy / 0.11 * P); var hop = Math.abs(Math.sin(joy / 0.11 * P * 2)); y += hop * 0.055; sy *= 1 + (hop - 0.45) * 0.09 * e; sx *= 1 - (hop - 0.45) * 0.06 * e; hr += 0.10 * Math.sin(joy / 0.11 * P * 2) * e; if (joy > 0.015 && joy < 0.095) { laugh = 1; mouth = 1; mo = 0.8; } bl = br = 0.012 * e; earL += 0.12 * e; earR += 0.12 * e; }
    }

    if (a === 'hop') {
      // Crouch and lean back first, then spring.
      wind = k < 0.24 ? Math.sin(k / 0.24 * P) : 0; e = Math.max(0, (k - 0.14) / 0.86); arc = Math.sin(e * P); y += arc * 0.27; land = k > 0.82 ? Math.sin((k - 0.82) / 0.18 * P) : 0;
      sy *= 1 + arc * 0.11 - land * 0.19 - wind * 0.17; sx *= 1 - arc * 0.05 + land * 0.12 + wind * 0.10; pitch = 0.13 * Math.sin(e * P * 2) - 0.15 * wind;
      ll = -0.55 * arc; lr = 0.45 * arc; if (!s.dark) { al[1] += 0.7 * arc; if (id !== 'dot') ar[1] -= 0.7 * arc; } blink = 1; wide = 1 + 0.06 * arc; mouth = k > 0.12 ? 1 : 0; mo = 0.7; bl = br = 0.012 * arc; earL = earR = -0.35 * arc + 0.25 * land;
    } else if (a === 'slide') {
      e = Math.min(1, k * 5) * Math.min(1, (1 - k) * 4); pitch = -0.20 * e; roll += 0.10 * Math.sin(t * 13) * e; al = [-0.3 * e, 1.35 * e]; ar = [-0.3 * e, -1.35 * e]; ll = -0.35 * e; lr = -0.15 * e; sy *= 1 - 0.07 * e; sx *= 1 + 0.05 * e; blink = 1; mouth = 1; wide = 1.08; ba = 0.18 * e; bl = br = 0.014 * e; earL = earR = -0.45 * e;
    } else if (a === 'push') {
      wind = k < 0.20 ? Math.sin(k / 0.20 * P) : 0; e = Math.min(1, Math.max(0, k - 0.08) * 6) * Math.min(1, (1 - k) * 4); pitch = 0.24 * e - 0.20 * wind; al = [-1.35 * e, -0.1 * e]; ar = [-1.35 * e, 0.1 * e]; ll = 0.55 * Math.sin(k * P * 4) * e; lr = -ll; roll += 0.045 * Math.sin(k * P * 4); hp = -0.20 * e; sy *= 1 - 0.07 * e; sx *= 1 + 0.05 * e; blink = 1; wide = 0.95; ba = 0.42 * e; bl = br = -0.018 * e; earL = earR = -0.25 * e;
    } else if (a === 'leap') {
      y += arc * 0.98; flip = P * 2 * (k * k * (3 - 2 * k)); ll = lr = -1.0 * arc; al = [-0.9 * arc, 0.5 * arc]; ar = [-0.9 * arc, -0.5 * arc];
      land = k > 0.86 ? Math.sin((k - 0.86) / 0.14 * P) : k < 0.1 ? Math.sin(k / 0.1 * P) : 0; sy *= 1 - land * 0.26; sx *= 1 + land * 0.16; blink = 1; ba = 0.22; mouth = 1; wide = 1.04; earL = earR = -0.4 * arc;
    } else if (a === 'blow') {
      e = Math.sin(Math.min(1, k * 1.05) * P); hr = 0; hy = 0; hp = 0.08 * e; pitch = 0.08 * e; ar = [-0.10 * e, 0.42 * e]; sx *= 1 + 0.07 * Math.sin(k * P * 2); sy *= 1 + 0.06 * Math.sin(k * P * 3); al[1] = 0.45 * e; ba = 0.20 * e; mouth = 2; mo = 1 + 0.35 * e; blink = 1; bl = br = 0.008;
    } else if (a === 'nope') {
      // Puzzled, not scolded: a head tilt with one brow up.
      e = Math.min(1, k * 6) * Math.min(1, (1 - k) * 3.5); hr = 0.34 * e; hy = Math.sin(k * P * 4) * 0.16 * (1 - k); dx = Math.sin(k * P * 5) * 0.030 * (1 - k); sy *= 1 - 0.06 * arc; sx *= 1 + 0.04 * arc; if (!s.dark) al[1] += 0.75 * e; mouth = 2; blink = 1; wide = 1.05; ba = -0.14 * e; bl = 0.034 * e; br = -0.006 * e; earL = 0.32 * e; earR = -0.14 * e;
    } else if (a === 'poke') {
      sy *= 1 + 0.15 * Math.sin(k * P * 3) * (1 - k); sx *= 1 - 0.10 * Math.sin(k * P * 3) * (1 - k); y += 0.14 * Math.abs(Math.sin(k * P)) * (1 - k); if (!s.dark) al[1] += 1.3 * arc; mouth = 1; blink = 1; wide = 1.10; bl = br = 0.020 * arc; earL = earR = 0.25 * Math.sin(k * P * 4) * (1 - k); hr += 0.12 * arc;
    } else if (a === 'drop') {
      y += (1 - k) * (1 - k) * 1.5 * (k < 0.7 ? 1 : (1 - k) / 0.3); land = k > 0.7 ? Math.sin((k - 0.7) / 0.3 * P) : 0; sy *= 1 - land * 0.22; sx *= 1 + land * 0.14; al[1] += (1 - k) * 0.9; if (id !== 'dot' && !s.dark) ar[1] -= (1 - k) * 0.9; mouth = 1; wide = 1.06; earL = earR = (1 - k) * 0.4;
    } else if (a === 'march') { // k is the step phase in radians
      e = Math.sin(k); ll = 0.75 * e; lr = -ll; y += Math.abs(Math.cos(k)) * 0.075; roll = 0.075 * e; sy *= 1 + 0.05 * Math.abs(Math.cos(k)) - 0.03; hr = -0.08 * e; hp = -0.05;
      if (!s.dark) { al = [0.75 * e, 0.35]; ar = [-0.75 * e, id === 'dot' ? 0 : -0.35]; } else prop = 0.025 * Math.abs(e);
      mouth = 1; mo = 0.9 + 0.1 * e; laugh = Math.sin(k * 0.25 + sd * 1.3) > 0.35 ? 1 : 0; blink = 1; bl = br = 0.014; earL = 0.18 * e; earR = -0.18 * e;
    }
    // Secret emotes: only ever a pose, the game state never hears about them.
    if (v.emo && !a && !(v.happy > 0.3)) {
      k = v.emoT; e = Math.min(1, k * 7) * Math.min(1, (1 - k) * 6); var b1e = Math.abs(Math.sin(k * P * 3)); blink = 1; hy *= 1 - e; sit *= 1 - e;
      if (v.emo === 'wave') { al = [-0.25 * e, (2.25 + 0.42 * Math.sin(k * P * 10)) * e]; ar[1] = -0.30 * e; hr = 0.15 * e * Math.sin(k * P * 5); roll = 0.07 * Math.sin(k * P * 5) * e; y += b1e * 0.06 * e; laugh = k > 0.18 && k < 0.80 ? 1 : 0; mouth = 1; mo = 1 + 0.1 * b1e; bl = br = 0.018 * e; earL = earR = 0.16 * Math.sin(k * P * 10) * e; }
      else if (v.emo === 'bow') { bow = Math.abs(Math.sin(k * P * 4)) * e; y += b1e * 0.17 * e; sy *= 1 + (b1e - 0.4) * 0.15 * e; sx *= 1 - (b1e - 0.4) * 0.08 * e; al = [-0.3 * e, (1.5 + 0.5 * Math.sin(k * P * 8)) * e]; hp = -0.10 * e; hr = 0.14 * Math.sin(k * P * 4) * e; laugh = k > 0.35 && k < 0.75 ? 1 : 0; mouth = 1; wide = 1.08; bl = br = 0.018 * e; earL = earR = -0.25 * b1e * e; }
      else if (v.emo === 'blush') { al = [-0.50 * e, 2.12 * e]; ar = [-0.50 * e, -2.12 * e]; roll = 0.10 * Math.sin(k * P * 5) * e; hr = 0.13 * Math.sin(k * P * 5 + 0.5) * e; hp = 0.08 * e; sy *= 1 - 0.05 * e; laugh = k > 0.12 && k < 0.88 ? 1 : 0; mouth = 0; earL = earR = 0.30 * e; bl = br = 0.012 * e; }
      else if (v.emo === 'dance') { spin = k > 0.42 && k < 0.80 ? P * 2 * M_ease((k - 0.42) / 0.38) : 0; y += Math.abs(Math.sin(k * P * 6)) * 0.12 * e; al = [-0.2 * e, (1.7 + 0.6 * Math.sin(k * P * 6)) * e]; ar = [-0.2 * e, -(1.7 - 0.6 * Math.sin(k * P * 6)) * e]; ll = 0.45 * Math.sin(k * P * 6) * e; lr = -ll; roll = 0.12 * Math.sin(k * P * 6) * e; mouth = 1; laugh = k > 0.25 ? 1 : 0; bl = br = 0.02 * e; }
      else if (v.emo === 'munch') { eat = Math.min(1, k * 5) * Math.min(1, (1 - k) * 5); var ch = Math.sin(k * P * 15); al[0] = ar[0] = -0.42 * eat; hp = 0.06 * eat + 0.035 * ch * eat; sx *= 1 + 0.012 * ch * eat; mouth = k > 0.10 && k < 0.80 ? (ch > 0 ? 1 : 2) : 1; mo = 0.9; laugh = k > 0.44 ? 1 : 0; wide = 1.07; earL = earR = 0.14 * ch * eat; ll = -0.25 * eat; lr = -0.25 * eat; prop = 0; }
      else { y += b1e * 0.20 * e; sy *= 1 + (b1e - 0.45) * 0.16 * e; sx *= 1 - (b1e - 0.45) * 0.09 * e; if (!s.dark) { al[1] = 1.9 * e; if (id !== 'dot') ar[1] = -1.9 * e; } hr = 0.12 * Math.sin(k * P * 3) * e; laugh = k > 0.10 && k < 0.90 ? 1 : 0; mouth = 1; bow = b1e * 0.5 * e; earL = earR = -0.22 * b1e * e; }
    }
    if (v.bump < 1) { e = Math.exp(-v.bump * 9) * Math.sin(v.bump * 24) * 0.15; sy *= 1 - e; sx *= 1 + e * 0.6; }
    if (v.happy) {
      var q = v.happy, b0 = Math.abs(Math.sin(tt * 5.2)); y += b0 * 0.19 * q; sy *= 1 + (b0 - 0.5) * 0.17 * q; sx *= 1 - (b0 - 0.5) * 0.10 * q;
      roll += Math.sin(tt * 5.2) * 0.13 * q; hr += Math.sin(tt * 5.2 + 0.6) * 0.16 * q; hp -= 0.05 * q; dx += Math.sin(tt * 2.6) * 0.05 * q;
      if (!s.dark) { al = [-0.4 * q, (2.0 + 0.4 * Math.sin(tt * 10.4)) * q]; if (id !== 'dot') ar = [-0.4 * q, -(2.0 + 0.4 * Math.sin(tt * 10.4 + 1)) * q]; }
      if (id === 'ink') { var sp = (tt * 0.42) % 1; if (sp > 0.68) spin = (sp - 0.68) / 0.32 * P * 2 * q; }
      ll = Math.sin(tt * 5.2) * 0.3 * q; lr = -ll; sit *= 1 - q;
      if (q > 0.4) { laugh = ((tt * 0.7) % 1) < 0.62 ? 1 : 0; mouth = 1; mo = 1 + 0.12 * b0; ba = 0; bl = br = 0.016; blink = 1; wide = 1.05; } earL = 0.22 * Math.sin(tt * 10.4); earR = -earL;
    }
    if (v.mood) {
      blink = 1; laugh = 0; mouth = 0; mo = 1; ba = 0; bl = br = 0; wide = 1;
      if (v.mood === 'happy') { laugh = 1; mouth = 1; bl = br = 0.014; } else if (v.mood === 'determined') { ba = 0.42; bl = br = -0.014; } else if (v.mood === 'puzzled') { hr += 0.26; mouth = 2; bl = 0.034; ba = -0.12; } else if (v.mood === 'oh') { mouth = 1; wide = 1.08; bl = br = 0.02; }
    }
    if (sit > 0) { ll = ll * (1 - sit) - 1.35 * sit; lr = lr * (1 - sit) - 1.35 * sit; y -= (s.leg[1] - s.leg[2] * 0.55) * sit; }
    // No half-closed eyes, ever: a blink goes straight to two soft closed curves.
    if (blink < 0.62) { laugh = 1; blink = 1; } else blink = 0.90 + 0.10 * blink;
    hp -= (v.look || 0) * (a === 'leap' ? 0.4 : 1);

    var c = Math.cos(v.yaw), n = Math.sin(v.yaw), mid = s.head[1] * 0.62;
    var R = M.chain(M.T(v.x + dx * c, y, v.z - dx * n), M.RY(v.yaw + spin), M.RX(pitch), M.RZ(roll), M.S(sx * (v.scale || 1), sy * (v.scale || 1), sx * (v.scale || 1)));
    if (flip) R = M.chain(R, M.T(0, mid, 0), M.RX(flip), M.T(0, -mid, 0));
    out.set(R, 0);
    // The head also follows the body a beat late, so it squashes softly.
    var hs = v.big || 1; if (hs > 1 && id === 'dot') ar[1] += 0.42; // keeps her bubble wand clear of the giant head
    var H = M.chain(R, M.T(0, s.neck, 0), M.RY(hy), M.RX(hp), M.RZ(hr), M.S(hs), M.T(0, -s.neck, 0)); out.set(H, 16);
    function limb(slot, px, py, rx, rz) { out.set(M.chain(R, M.T(px, py, 0), M.RZ(rz), M.RX(rx), M.T(-px, -py, 0)), slot * 16); }
    limb(2, s.sh[0], s.sh[1], al[0], al[1]); limb(3, -s.sh[0], s.sh[1], ar[0], ar[1]);
    limb(4, s.leg[0], s.leg[1], ll, sit * 0.22); limb(5, -s.leg[0], s.leg[1], lr, -sit * 0.22);
    function part(slot, p, m) { out.set(M.chain(H, M.T(p[0], p[1], p[2]), m, M.T(-p[0], -p[1], -p[2])), slot * 16); }
    var E0 = R0.eye, none = M.S(0.0001), ew = laugh ? 0.0001 : wide * (1 + (1 - blink) * 0.08), eh = laugh ? 0.0001 : wide * blink, zd = laugh ? 0.0001 : 1;
    part(6, E0, M.S(ew, eh, zd)); part(8, [-E0[0], E0[1], E0[2]], M.S(ew, eh, zd)); part(9, [0, E0[1], E0[2] - 0.06], laugh ? M.S(1) : none);
    if (R0.brow) { var B0 = R0.brow, b1 = s.brow[2]; part(10, B0, M.chain(M.T(0, bl, 0), M.RZ(b1 + ba))); part(11, [-B0[0], B0[1], B0[2]], M.chain(M.T(0, br, 0), M.RZ(-b1 - ba))); }
    [1, -1].forEach(function (g, i) { var p = [g * s.ear[0] * 0.86, s.ear[1] - s.ear[3] * 0.8, 0], x = i ? earR : earL; part(12 + i, p, M.chain(M.RZ(-g * x), M.RX(x * 0.35))); });
    part(14, R0.mouth, mouth === 0 ? M.S(1) : none); part(15, R0.mouth, mouth === 1 ? M.S(0.94 + 0.06 * mo, mo, 1) : none); part(16, R0.mouth, mouth === 2 ? M.S(mo, mo, 1) : none);
    // Bao's carrot turns its tip up to his mouth for a bite.
    if (eat) out.set(M.chain(R, M.T(0.045 - 0.025 * eat, 0.27 + 0.135 * eat, 0.37 + 0.075 * eat), M.RZ(1.72 * eat), M.RX(0.12 * eat), M.T(-0.045, -0.27, -0.37)), 112); else out.set(M.chain(R, M.T(0, prop, prop * 0.3)), 112);
    out.set(bow > 0.01 ? M.chain(R, M.T(0, 0.338 + 0.03 * bow, 0.232), M.RZ(0.22 * Math.sin((v.emoT || 0) * P * 8) * bow), M.S(1 + 0.50 * bow, 1 + 0.34 * bow, 1 + 0.2 * bow), M.T(0, -0.338, -0.232)) : R, 272);
    return y;
  }

  /* ---------------- 2D icon, shared by goals, chips, logo and cards ---------------- */
  function drawFace(g, id, cx, cy, r, mood) {
    var line = '#5a3a26', col = { pop: '#f8b53e', dot: '#f8b53e', mochi: '#fffdf8', ink: '#3d3740', bao: '#fffdf8' }[id], ear = id === 'bao' ? '#38323a' : col;
    function el(x, y, a, b, f, rot) { g.beginPath(); g.ellipse(cx + x * r, cy + y * r, a * r, b * r, rot || 0, 0, 7); g.fillStyle = f; g.fill(); }
    g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = line; g.lineWidth = r * 0.13;
    var er = id === 'pop' ? 0.33 : id === 'mochi' ? 0.29 : 0.32;
    [-1, 1].forEach(function (q) { g.beginPath(); g.arc(cx + q * r * 0.70, cy - r * 0.60, r * er, 0, 7); g.stroke(); });
    g.beginPath(); g.ellipse(cx, cy, r * 1.0, r * 0.86, 0, 0, 7); g.stroke();
    [-1, 1].forEach(function (q) { el(q * 0.70, -0.60, er, er, ear); el(q * 0.69, -0.57, er * 0.58, er * 0.58, { pop: '#e58f4e', dot: '#ee8f62', mochi: '#ffb9bf', ink: '#80606a', bao: '#5a4d58' }[id]); });
    var hg = g.createRadialGradient(cx - r * 0.25, cy - r * 0.45, r * 0.1, cx, cy, r * 1.15); hg.addColorStop(0, { pop: '#ffd06a', dot: '#ffd06a', mochi: '#ffffff', ink: '#544c58', bao: '#ffffff' }[id]); hg.addColorStop(0.6, col); hg.addColorStop(1, { pop: '#e89a28', dot: '#e89a28', mochi: '#f3e6dc', ink: '#2d282f', bao: '#efe6de' }[id]);
    el(0, 0, 1.0, 0.86, hg);
    if (id === 'bao') [-1, 1].forEach(function (q) { el(q * 0.43, 0.02, 0.30, 0.36, '#38323a', q * 0.5); });
    // Cheeks
    [-1, 1].forEach(function (q) { var x = cx + q * r * 0.71, y = cy + r * 0.34, bg = g.createRadialGradient(x, y, 0, x, y, r * 0.25), a = { pop: 0.62, dot: 0.9, mochi: 0.85, ink: 0.72, bao: 0.75 }[id]; bg.addColorStop(0, 'rgba(255,104,118,' + a + ')'); bg.addColorStop(0.55, 'rgba(255,104,118,' + a * 0.7 + ')'); bg.addColorStop(1, 'rgba(255,104,118,0)'); g.fillStyle = bg; g.beginPath(); g.arc(x, y, r * 0.25, 0, 7); g.fill(); });
    var small = id === 'mochi' || id === 'bao';
    el(0, 0.38, small ? 0.31 : id === 'pop' ? 0.44 : 0.38, small ? 0.23 : id === 'pop' ? 0.33 : 0.29, { pop: '#fff0c9', dot: '#fff0c9', mochi: '#ffffff', ink: '#f0c893', bao: '#ffffff' }[id]);
    [-1, 1].forEach(function (q) {
      var x = q * 0.42, y = 0.0;
      if (mood === 'happy') { g.strokeStyle = id === 'ink' || id === 'bao' ? '#ffeccb' : '#4a2618'; g.lineWidth = r * 0.10; g.beginPath(); g.arc(cx + x * r, cy + (y + 0.09) * r, r * 0.19, Math.PI * 1.10, Math.PI * 1.90); g.stroke(); }
      else paintEye(g, id, cx + x * r, cy + y * r, r * 0.215, r * 0.245, q);
      if (id !== 'bao') {
        g.strokeStyle = { pop: '#a5601a', dot: '#8a5220', mochi: '#b8a097', ink: '#b8a5a8' }[id]; g.lineWidth = r * { pop: 0.105, dot: 0.070, mochi: 0.060, ink: 0.085 }[id];
        var tilt = { pop: -0.02, dot: -0.045, mochi: -0.045, ink: 0.065 }[id], by = -0.40; g.beginPath(); g.moveTo(cx + q * 0.27 * r, cy + (by + tilt) * r); g.quadraticCurveTo(cx + q * 0.42 * r, cy + (by - 0.075) * r, cx + q * 0.57 * r, cy + (by - tilt) * r); g.stroke();
      }
    });
    var nw = small ? 0.105 : id === 'pop' ? 0.155 : 0.125; el(0, 0.255, nw, nw * 0.72, id === 'pop' || id === 'dot' ? '#5a3020' : '#2a1d1e'); el(-nw * 0.30, 0.255 - nw * 0.30, nw * 0.30, nw * 0.17, 'rgba(255,255,255,.85)');
    g.strokeStyle = '#5a2c1c'; g.lineWidth = r * 0.052;
    if (mood === 'happy' || id === 'dot') { g.beginPath(); g.moveTo(cx - r * 0.15, cy + r * 0.40); g.quadraticCurveTo(cx, cy + r * 0.44, cx + r * 0.15, cy + r * 0.40); g.quadraticCurveTo(cx + r * 0.12, cy + r * 0.61, cx, cy + r * 0.61); g.quadraticCurveTo(cx - r * 0.12, cy + r * 0.61, cx - r * 0.15, cy + r * 0.40); g.closePath(); g.fillStyle = '#8c2a2c'; g.fill(); g.save(); g.clip(); el(0, 0.60, 0.10, 0.08, '#ff8c8f'); g.restore(); g.stroke(); }
    else if (id !== 'mochi') { g.beginPath(); g.moveTo(cx - r * 0.20, cy + r * 0.40); g.quadraticCurveTo(cx, cy + r * 0.60, cx + r * 0.20, cy + r * 0.40); g.stroke(); g.beginPath(); g.moveTo(cx, cy + r * 0.32); g.lineTo(cx, cy + r * 0.48); g.stroke(); }
    else { g.beginPath(); [-1, 1].forEach(function (q) { g.moveTo(cx, cy + r * 0.40); g.quadraticCurveTo(cx + q * r * 0.09, cy + r * 0.53, cx + q * r * 0.19, cy + r * 0.41); }); g.stroke(); }
    if (id === 'dot') {
      [-1, 1].forEach(function (q) { g.beginPath(); g.moveTo(cx, cy + r * 0.88); g.lineTo(cx + q * r * 0.44, cy + r * 0.70); g.lineTo(cx + q * r * 0.44, cy + r * 1.08); g.closePath(); g.lineWidth = r * 0.10; g.strokeStyle = '#8e1218'; g.stroke(); g.fillStyle = '#ee3540'; g.fill(); el(q * 0.33, 0.80, 0.042, 0.042, '#fff'); el(q * 0.33, 0.97, 0.042, 0.042, '#fff'); el(q * 0.20, 0.885, 0.042, 0.042, '#fff'); });
      el(0, 0.88, 0.10, 0.115, '#c01a24');
    }
    g.restore();
  }

  root.TactiBears = {
    IDS: IDS, INFO: INFO, SPEC: SPEC, NB: NB, pose: pose, drawFace: drawFace, paintEye: paintEye,
    buildAll: function (E) { var o = {}; IDS.forEach(function (id) { o[id] = build(E, id); o[id].caster = build(E, id, true); }); return o; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
