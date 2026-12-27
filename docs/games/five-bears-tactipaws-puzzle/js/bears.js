/* Five Bears Tacti-Paws - the canon cast: Pop, Dot, Mochi, Ink and Bao.
 * Procedural plush meshes on a small bone rig, animation poses and 2D face icons. */
(function (root) {
  'use strict';
  var IDS = ['pop', 'dot', 'mochi', 'ink', 'bao'];
  var GOLD = [0.88, 0.60, 0.255], CREAM = [0.955, 0.830, 0.610], WHITE = [0.975, 0.96, 0.935], BLACK = [0.165, 0.150, 0.165], TAN = [0.90, 0.735, 0.51], PINK = [0.99, 0.58, 0.56];
  // ring: selection and goal colour, chosen to stay distinct from each other.
  var INFO = {
    pop: { ring: '#ff8a14', h: 1.30 }, dot: { ring: '#ff4f5e', h: 0.88 }, mochi: { ring: '#ff9fc4', h: 0.82 },
    ink: { ring: '#8f6bff', h: 0.84 }, bao: { ring: '#43c768', h: 1.02 }
  };
  // Bones: 0 body, 1 head, 2 left arm (+X), 3 right arm, 4 left leg, 5 right leg, 6 eyes, 7 prop.
  var SPEC = {
    pop: {
      fur: GOLD, belly: CREAM, muzzle: CREAM, nose: '#4a2c20', earIn: [0.80, 0.50, 0.20],
      body: [[0, 0.17], [0.20, 0.18], [0.325, 0.28], [0.375, 0.45], [0.36, 0.62], [0.305, 0.79], [0.245, 0.93], [0.15, 1.02], [0, 1.05]], sz: 0.86, bellyY: 0.50, bellyR: [0.255, 0.27],
      head: [0, 1.035, 0.035], hr: [0.262, 0.235, 0.235], neck: 0.90, ear: [0.205, 1.215, 0, 0.078],
      muz: [0, -0.055, 0.115, 0.088, 0.085], noseAt: [0.052, 0.035], eye: [0.098, 0.045, 0.034], brow: [0.1, 0.108, 0.34, 0.055],
      sh: [0.275, 0.80], hand: [0.405, 0.40, 0.09], ar: [0.095, 0.092], leg: [0.175, 0.30, 0.145], foot: [0.128, 0.075, 0.175], claws: '#5a3a28', lids: 1
    },
    dot: {
      fur: GOLD, belly: CREAM, muzzle: CREAM, nose: '#4a2c20', earIn: [0.83, 0.50, 0.24], blush: 1,
      body: [[0, 0.10], [0.13, 0.11], [0.195, 0.17], [0.215, 0.27], [0.19, 0.38], [0.14, 0.47], [0, 0.51]], sz: 0.88, bellyY: 0.27, bellyR: [0.14, 0.135],
      head: [0, 0.635, 0.015], hr: [0.262, 0.222, 0.222], neck: 0.48, ear: [0.195, 0.795, -0.01, 0.082],
      muz: [0, -0.052, 0.098, 0.074, 0.075], noseAt: [0.036, 0.03], eye: [0.108, 0.022, 0.044], brow: [0.105, 0.108, 0.24, 0.03], mouth: 'o',
      sh: [0.165, 0.41], hand: [0.245, 0.23, 0.04], ar: [0.062, 0.062], handR: [-0.115, 0.415, 0.245], leg: [0.105, 0.16, 0.088], foot: [0.082, 0.052, 0.115], claws: '#5a3a28'
    },
    mochi: {
      fur: WHITE, belly: [1, 0.985, 0.96], muzzle: [1, 0.985, 0.96], nose: '#3a2a28', earIn: [1, 0.80, 0.78], blush: 1.35,
      body: [[0, 0.08], [0.15, 0.09], [0.23, 0.15], [0.252, 0.24], [0.222, 0.35], [0.155, 0.44], [0, 0.475]], sz: 0.92, bellyY: 0.25, bellyR: [0.15, 0.13],
      head: [0, 0.59, 0.015], hr: [0.258, 0.21, 0.218], neck: 0.44, ear: [0.185, 0.745, -0.01, 0.064],
      muz: [0, -0.055, 0.078, 0.055, 0.055], noseAt: [0.028, 0.022], eye: [0.108, 0.008, 0.037], brow: [0.1, 0.088, 0.28, 0.022],
      sh: [0.175, 0.37], hand: [0.265, 0.20, 0.05], ar: [0.064, 0.066], leg: [0.112, 0.14, 0.092], foot: [0.09, 0.052, 0.112], claws: '#8d8078'
    },
    ink: {
      fur: BLACK, belly: [0.195, 0.18, 0.195], muzzle: TAN, nose: '#1d1717', earIn: [0.30, 0.255, 0.26],
      body: [[0, 0.11], [0.12, 0.12], [0.18, 0.18], [0.195, 0.27], [0.18, 0.37], [0.135, 0.455], [0, 0.49]], sz: 0.88, bellyY: 0.27, bellyR: [0.12, 0.12],
      head: [0, 0.605, 0.015], hr: [0.25, 0.212, 0.215], neck: 0.46, ear: [0.19, 0.76, -0.01, 0.072],
      muz: [0, -0.06, 0.105, 0.078, 0.078], noseAt: [0.036, 0.028], eye: [0.10, 0.026, 0.042], brow: [0.098, 0.090, -0.36, 0.036],
      sh: [0.155, 0.40], hand: [0.335, 0.355, 0.11], ar: [0.064, 0.064], leg: [0.145, 0.19, 0.086], foot: [0.082, 0.052, 0.115], claws: '#7a6a64', stance: 0.05
    },
    bao: {
      fur: WHITE, belly: WHITE, muzzle: [1, 0.985, 0.96], nose: '#2a2022', earIn: BLACK, dark: BLACK, patch: 1,
      body: [[0, 0.12], [0.17, 0.13], [0.265, 0.21], [0.295, 0.34], [0.275, 0.47], [0.205, 0.59], [0.12, 0.65], [0, 0.67]], sz: 0.88, bellyY: 0.3, bellyR: [0.1, 0.1],
      head: [0, 0.775, 0.02], hr: [0.292, 0.242, 0.242], neck: 0.61, ear: [0.222, 0.955, -0.01, 0.088],
      muz: [0, -0.07, 0.095, 0.066, 0.065], noseAt: [0.034, 0.026], eye: [0.115, 0.012, 0.038],
      sh: [0.225, 0.525], hand: [0.115, 0.415, 0.285], handR: [-0.115, 0.36, 0.285], ar: [0.088, 0.08], leg: [0.145, 0.20, 0.115], foot: [0.108, 0.062, 0.14], claws: '#7a6a64'
    }
  };

  // lo: coarse, faceless twin that only casts shadows.
  function build(E, id, lo) {
    var T = root.TactiEngine, s = SPEC[id], b = new T.Builder(), mix = T.mix3, sm = T.smooth, dark = s.dark || s.fur;
    var hd = s.head, hr = s.hr, i; if (lo) b.lod = 0.45;
    function fur(c, f) { b.mat(c, 0, 0.04); b.F = f === undefined ? 1 : f; }
    function skin(c, g, e) { b.mat(c, 0, g === undefined ? 0.4 : g, e); b.F = 0; }

    /* body: belly patch (or Bao's black shoulder yoke) is painted in the vertices */
    b.B = 0; fur(s.fur);
    b.lathe(s.body, 30, {
      sz: s.sz, paint: function (p) {
        if (s.dark) return { c: mix(s.fur, dark, sm(0.445, 0.49, p[1])) };
        if (p[2] < 0) return null;
        var d = Math.hypot(p[0] / s.bellyR[0], (p[1] - s.bellyY) / s.bellyR[1]);
        return { c: mix(s.belly, s.fur, sm(0.82, 1.08, d)), f: 0.9 };
      }
    });
    fur(s.fur); b.push().at(0, s.body[2][1] + 0.05, -s.body[3][0] * s.sz).ball(0.05 + s.ar[0] * 0.2, undefined, undefined, 12, 8).pop();

    /* legs */
    [1, -1].forEach(function (q, k) {
      b.B = 4 + k; fur(dark); var L = s.leg, x = q * L[0], st = q * (s.stance || 0);
      b.limb([x, L[1], 0], [x + st, L[2] * 0.62, 0.01], L[2], L[2] * 0.92, 16);
      b.push().at(x + st, s.foot[1] * 0.92, 0.055).ry(q * 0.18).ball(s.foot[0], s.foot[1], s.foot[2], 16, 10).pop();
      if (lo) return; skin(s.claws, 0.6); for (i = -1; i <= 1; i++) b.push().at(x + st + q * 0.02 + i * s.foot[0] * 0.5, s.foot[1] * 0.6, 0.055 + s.foot[2] * (1.02 - Math.abs(i) * 0.12)).ball(s.foot[0] * 0.13, s.foot[0] * 0.13, s.foot[0] * 0.2, 7, 5).pop();
    });
    /* arms */
    [1, -1].forEach(function (q, k) {
      b.B = 2 + k; fur(dark); var sh = [q * s.sh[0], s.sh[1], 0], hn = q < 0 && s.handR ? s.handR : [q * Math.abs(s.hand[0]), s.hand[1], s.hand[2]];
      var bent = Math.abs(hn[0]) < Math.abs(sh[0]);
      if (bent) { var el = [sh[0] * 1.32, (sh[1] + hn[1]) / 2 - 0.07, 0.10]; b.limb(sh, el, s.ar[0], s.ar[0], 14); b.limb(el, hn, s.ar[0], s.ar[1], 14); }
      else b.limb(sh, hn, s.ar[0], s.ar[1], 14);
      b.push().at(hn[0], hn[1], hn[2]).ball(s.ar[1] * 1.12, undefined, undefined, 14, 9).pop();
      if (lo) return; skin(s.claws, 0.6);
      for (i = -1; i <= 1; i++) {
        if (bent) b.push().at(hn[0] - q * s.ar[1] * 0.95, hn[1] + i * s.ar[1] * 0.42, hn[2] + s.ar[1] * 0.72).ball(s.ar[1] * 0.16, s.ar[1] * 0.14, s.ar[1] * 0.16, 7, 5).pop();
        else b.push().at(hn[0] + i * s.ar[1] * 0.42, hn[1] - s.ar[1] * 0.95, hn[2] + s.ar[1] * 0.62).ball(s.ar[1] * 0.14, s.ar[1] * 0.2, s.ar[1] * 0.14, 7, 5).pop();
      }
    });

    /* head */
    b.B = 1; fur(s.fur); var ex = s.eye[0], ey = s.eye[1], er = s.eye[2] * 1.16;
    b.push().at(hd[0], hd[1], hd[2]).ball(hr[0], hr[1], hr[2], 40, 26, function (p) {
      var c = s.fur, f = 1, x = Math.abs(p[0]) * hr[0], y = p[1] * hr[1];
      if (p[2] > 0) {
        if (s.patch) { var u = x - ex - 0.006, v = y - ey + 0.012, a = u * 0.86 + v * 0.5, o = -u * 0.5 + v * 0.86; c = mix(BLACK, c, sm(0.8, 1.12, Math.hypot(a / 0.066, o / 0.088))); }
        if (s.blush) c = mix(PINK, c, sm(0.1, 1.0, Math.hypot((x - 0.168) / 0.062, (y + 0.058) / 0.046)) * 0.72 + 0.28);
        f = 0.25 + 0.75 * sm(0.6, 1.25, Math.hypot(x / 0.18, (y - 0.0) / 0.13));
      }
      return { c: c, f: f };
    }).pop();
    if (id === 'pop') { fur(s.fur); b.push().at(0, 0.93, 0).ball(0.262, 0.16, 0.215, 24, 14, function (p) { return { f: 1 - 0.6 * sm(0.4, 0.8, p[2]) }; }).pop(); }
    [1, -1].forEach(function (q) {
      var e = s.ear; fur(dark); b.push().at(q * e[0], e[1], e[2]).rz(-q * 0.5).ball(e[3], e[3] * 1.02, e[3] * 0.62, 18, 12).pop();
      fur(s.earIn, 0.3); b.push().at(q * e[0], e[1] - 0.004, e[2] + e[3] * 0.40).rz(-q * 0.5).ball(e[3] * 0.62, e[3] * 0.64, e[3] * 0.34, 14, 9).pop();
    });
    if (lo) return E.mesh(b);
    function face(x, y) { var u = x / hr[0], v = y / hr[1]; return hr[2] * Math.sqrt(Math.max(0, 1 - u * u - v * v)); }
    var mz = hd[2] + face(0, s.muz[1]) - 0.012;
    fur(s.muzzle, 0.45); b.push().at(0, hd[1] + s.muz[1], mz).ball(s.muz[2], s.muz[3], s.muz[4], 24, 16).pop();
    var tip = mz + s.muz[4], ny = hd[1] + s.muz[1] + s.muz[3] * 0.52;
    skin(s.nose, 0.75); b.push().at(0, ny, tip - 0.006).rx(-0.35).ball(s.noseAt[0], s.noseAt[1], s.noseAt[1] * 0.8, 16, 10).pop();
    // Mouth
    skin([0.24, 0.13, 0.10], 0.2); var my = hd[1] + s.muz[1] - s.muz[3] * 0.22, mw = s.muz[2] * 0.42, pts = [];
    function onMuz(x, y) { var u = x / s.muz[2], v = (y - hd[1] - s.muz[1]) / s.muz[3]; return mz + s.muz[4] * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.009; }
    if (s.mouth === 'o') b.push().at(0, my - 0.012, onMuz(0, my - 0.012) - 0.004).ball(0.016, 0.02, 0.008, 12, 8).pop();
    else { for (i = 0; i <= 8; i++) { var tx = (i / 4 - 1), yy = my - Math.cos(tx * 1.5) * mw * 0.24 + Math.abs(tx) * (id === 'pop' ? 0.004 : 0.012); if (id === 'ink') yy += tx * 0.007; pts.push([tx * mw, yy, onMuz(tx * mw, yy)]); } b.tube(pts, id === 'pop' ? 0.0062 : 0.0052, 5); }
    // Brows
    if (s.brow) {
      if (id === 'ink') skin([0.52, 0.45, 0.44], 0.1); else skin(id === 'mochi' ? [0.62, 0.55, 0.52] : id === 'pop' ? [0.72, 0.44, 0.12] : [0.36, 0.21, 0.11], 0.1);
      [1, -1].forEach(function (q) { var B = s.brow, z = hd[2] + face(B[0], B[1]) + 0.013; b.push().at(q * B[0], hd[1] + B[1], z).ry(q * 0.42).rz(-q * B[2]).ball(id === 'pop' ? 0.052 : 0.034, 0.0105, 0.010, 12, 7).pop(); });
    }
    /* eyes live on their own bone so that a blink is a vertical squash */
    [1, -1].forEach(function (q) {
      var z = hd[2] + face(ex, ey);
      b.B = 6; b.push().at(q * ex, hd[1] + ey, z + 0.009).ry(q * 0.36).rx(-0.05);
      skin('#fffdf8', 0.7); b.ball(er, er * 1.06, er * 0.52, 18, 12);
      skin([0.36, 0.19, 0.09], 0.8); b.push().at(-q * er * 0.10, 0, er * 0.16).ball(er * 0.80, er * 0.86, er * 0.44, 16, 10).pop();
      skin([0.06, 0.035, 0.03], 0.95); b.push().at(-q * er * 0.10, 0, er * 0.23).ball(er * 0.60, er * 0.66, er * 0.42, 14, 9).pop();
      skin('#ffffff', 0.9, 1); b.push().at(er * 0.16, er * 0.32, er * 0.60).ball(er * 0.20, er * 0.20, er * 0.10, 8, 6).pop().push().at(-er * 0.24, -er * 0.24, er * 0.62).ball(er * 0.09, er * 0.09, er * 0.05, 6, 5).pop();
      b.pop();
      if (s.lids) {
        b.B = 1; skin([0.85, 0.565, 0.165], 0.08); b.push().at(q * ex, hd[1] + ey + er * 0.62, z + 0.010).ry(q * 0.36).rz(q * 0.10).ball(er * 1.28, er * 0.80, er * 0.72, 16, 10).pop();
        skin([0.55, 0.33, 0.09], 0.1); b.push().at(q * ex, hd[1] + ey - er * 0.05, z + 0.022).ry(q * 0.36).rz(q * 0.10).ball(er * 1.08, 0.0055, er * 0.38, 12, 6).pop();
      }
    });

    /* props */
    if (id === 'dot') {
      b.B = 0; var by = 0.462, bz = 0.205;
      var dots = function (sx) { skin('#ffffff', 0.3); [[0.05, 0.022], [0.095, -0.026], [0.10, 0.034], [0.058, -0.022], [0.13, 0.004]].forEach(function (d) { b.push().at(sx * d[0], by + d[1], bz + 0.028 + d[0] * 0.05).ry(sx * 0.1).ball(0.0105, 0.0105, 0.008, 8, 6).pop(); }); };
      [1, -1].forEach(function (q) { skin('#d8242c', 0.35); b.push().at(q * 0.082, by, bz).rz(q * 0.10).ry(-q * 0.12).box(0.135, 0.125, 0.052, 0.025, { seg: 2, keepBottom: true }).pop(); dots(q); });
      skin('#b81820', 0.35); b.push().at(0, by, bz + 0.012).box(0.052, 0.066, 0.06, 0.02, { seg: 2, keepBottom: true }).pop();
      b.B = 3; var h = s.handR, ring = []; skin('#ff74b6', 0.7); b.limb([h[0] + 0.01, h[1] - 0.07, h[2] + 0.06], [h[0] + 0.045, h[1] + 0.10, h[2] + 0.085], 0.0115, 0.0115, 8);
      for (i = 0; i <= 14; i++) ring.push([h[0] + 0.058 + Math.sin(i / 14 * 6.2832) * 0.054, h[1] + 0.158 - Math.cos(i / 14 * 6.2832) * 0.054, h[2] + 0.09]); b.tube(ring, 0.0125, 7);
    }
    if (id === 'bao') {
      b.B = 7; skin('#f5791f', 0.35); b.push().at(-0.085, 0.545, 0.335).rz(-2.30).rx(0.10);
      b.push().at(0, -0.03, 0); b.lathe([[0, 0], [0.062, 0.006], [0.086, 0.04], [0.082, 0.12], [0.060, 0.24], [0.034, 0.35], [0.012, 0.42], [0, 0.43]], 18).pop(); b.pop();
      skin([0.80, 0.33, 0.05], 0.3); b.push().at(-0.085, 0.545, 0.335).rz(-2.30).rx(0.10); [0.06, 0.13, 0.2, 0.27].forEach(function (y, k) { b.push().at(0, y, 0).lathe([[0.0855 - k * 0.0155, -0.004], [0.0885 - k * 0.0155, 0], [0.0845 - k * 0.0155, 0.004]], 14).pop(); }); b.pop();
      [[-0.16, 0.64, 0.33, 0.35], [-0.12, 0.67, 0.34, -0.05], [-0.18, 0.595, 0.34, 0.95]].forEach(function (l, k) { skin(k ? '#4fae3f' : '#69c04d', 0.25); b.push().at(l[0], l[1], l[2]).rz(l[3]).ball(0.034, 0.072, 0.024, 10, 8).pop(); });
    }
    return E.mesh(b);
  }

  /* ---------------- poses ---------------- */
  // v: {id, x, y, z, yaw, act, at, sit, seed, happy}. at runs 0..1 over the current action.
  function pose(v, t, out) {
    var M = root.TactiEngine.M, s = SPEC[v.id], P = Math.PI, sd = v.seed || 0, tt = t + sd * 3.7;
    var a = v.act, k = v.at || 0, arc = Math.sin(Math.min(1, k) * P), bre = Math.sin(tt * 2.1);
    var y = v.y, sx = 1 - bre * 0.006, sy = 1 + bre * 0.012, pitch = 0, roll = 0, spin = 0, flip = 0, hy = 0, hp = 0, hr = 0;
    var al = [0, 0], ar = [0, 0], ll = 0, lr = 0, blink = 1, prop = 0, sit = v.sit || 0, dx = 0;
    var bc = (tt * 0.31 + sd * 0.17) % 1; if (bc < 0.035) blink = Math.max(0.1, Math.abs(bc / 0.035 * 2 - 1));
    // idle personality
    var id = v.id, w = Math.sin(tt * 0.8);
    if (id === 'pop') { hp = 0.05 + 0.04 * Math.sin(tt * 0.7); al[1] = 0.03 * bre; ar[1] = -0.03 * bre; }
    else if (id === 'dot') { hr = 0.10 * w; hy = 0.10 * Math.sin(tt * 0.53); }
    else if (id === 'mochi') { roll = 0.03 * w; hr = -0.06 * w; al[1] = 0.10 + 0.05 * bre; ar[1] = -al[1]; }
    else if (id === 'ink') { al = [0.18 * w, 0.22 * Math.sin(tt * 0.9)]; ar = [-0.18 * w, 0.22 * Math.sin(tt * 0.9 + 1)]; hy = 0.10 * w; }
    else { var mn = Math.max(0, Math.sin(tt * 0.6)); hp = 0.05 + 0.07 * mn * Math.sin(tt * 9); prop = 0.035 * mn; }

    if (a === 'hop') {
      y += arc * 0.24; var land = k > 0.82 ? Math.sin((k - 0.82) / 0.18 * P) : k < 0.15 ? Math.sin(k / 0.15 * P) * 0.6 : 0;
      sy *= 1 + arc * 0.07 - land * 0.13; sx *= 1 - arc * 0.03 + land * 0.08; pitch = 0.13 * Math.sin(k * P * 2);
      ll = -0.55 * arc; lr = 0.45 * arc; if (!s.dark) { al[1] += 0.7 * arc; if (id !== 'dot') ar[1] -= 0.7 * arc; }
    } else if (a === 'slide') {
      var e = Math.min(1, k * 5) * Math.min(1, (1 - k) * 4); pitch = -0.20 * e; roll += 0.10 * Math.sin(t * 13) * e; al = [-0.3 * e, 1.35 * e]; ar = [-0.3 * e, -1.35 * e]; ll = -0.35 * e; lr = -0.15 * e; sy *= 1 - 0.05 * e; blink = 1;
    } else if (a === 'push') {
      e = Math.min(1, k * 5) * Math.min(1, (1 - k) * 4); pitch = 0.24 * e; al = [-1.35 * e, -0.1 * e]; ar = [-1.35 * e, 0.1 * e]; ll = 0.55 * Math.sin(k * P * 4) * e; lr = -ll; roll += 0.045 * Math.sin(k * P * 4); hp = -0.14 * e; sy *= 1 - 0.04 * e; blink = 1 - 0.55 * e;
    } else if (a === 'leap') {
      y += arc * 0.98; flip = P * 2 * (k * k * (3 - 2 * k)); ll = lr = -1.0 * arc; al = [-0.9 * arc, 0.5 * arc]; ar = [-0.9 * arc, -0.5 * arc];
      land = k > 0.88 ? Math.sin((k - 0.88) / 0.12 * P) : k < 0.1 ? Math.sin(k / 0.1 * P) : 0; sy *= 1 - land * 0.2; sx *= 1 + land * 0.12; blink = 1;
    } else if (a === 'blow') {
      e = Math.sin(Math.min(1, k * 1.05) * P); hr = 0; hy = 0; hp = 0.10 * e; pitch = 0.10 * e; ar = [0.02, 0]; sx *= 1 + 0.05 * Math.sin(k * P * 2); sy *= 1 + 0.05 * Math.sin(k * P * 3); al[1] = 0.45 * e;
    } else if (a === 'nope') {
      e = 1 - k; hy = Math.sin(k * P * 5) * 0.42 * e; dx = Math.sin(k * P * 6) * 0.045 * e; sy *= 1 - 0.13 * arc; sx *= 1 + 0.08 * arc; if (!s.dark) { al[1] += 0.55 * arc; if (id !== 'dot') ar[1] -= 0.55 * arc; }
    } else if (a === 'poke') {
      sy *= 1 + 0.10 * Math.sin(k * P * 3) * (1 - k); sx *= 1 - 0.06 * Math.sin(k * P * 3) * (1 - k); y += 0.10 * Math.abs(Math.sin(k * P)) * (1 - k); if (!s.dark) al[1] += 0.8 * arc;
    } else if (a === 'drop') {
      y += (1 - k) * (1 - k) * 1.5 * (k < 0.7 ? 1 : (1 - k) / 0.3); land = k > 0.7 ? Math.sin((k - 0.7) / 0.3 * P) : 0; sy *= 1 - land * 0.16; sx *= 1 + land * 0.1; al[1] += (1 - k) * 0.9; if (id !== 'dot' && !s.dark) ar[1] -= (1 - k) * 0.9;
    }
    if (v.happy) {
      var q = v.happy, b0 = Math.abs(Math.sin(tt * 5.2)); y += b0 * 0.15 * q; sy *= 1 + (b0 - 0.5) * 0.10 * q; sx *= 1 - (b0 - 0.5) * 0.05 * q;
      roll += Math.sin(tt * 5.2) * 0.11 * q; hr += Math.sin(tt * 5.2 + 0.6) * 0.14 * q; hp -= 0.10 * q;
      if (!s.dark) { al = [-0.4 * q, (2.1 + 0.4 * Math.sin(tt * 10.4)) * q]; if (id !== 'dot') ar = [-0.4 * q, -(2.1 + 0.4 * Math.sin(tt * 10.4 + 1)) * q]; }
      if (id === 'ink') { var sp = (tt * 0.42) % 1; if (sp > 0.68) spin = (sp - 0.68) / 0.32 * P * 2 * q; }
      ll = Math.sin(tt * 5.2) * 0.3 * q; lr = -ll; sit *= 1 - q;
    }
    if (sit > 0) { ll = ll * (1 - sit) - 1.35 * sit; lr = lr * (1 - sit) - 1.35 * sit; y -= (s.leg[1] - s.leg[2] * 0.55) * sit; }

    var c = Math.cos(v.yaw), n = Math.sin(v.yaw), mid = s.head[1] * 0.55;
    var R = M.chain(M.T(v.x + dx * c, y, v.z - dx * n), M.RY(v.yaw + spin), M.RX(pitch), M.RZ(roll), M.S(sx * (v.scale || 1), sy * (v.scale || 1), sx * (v.scale || 1)));
    if (flip) R = M.chain(R, M.T(0, mid, 0), M.RX(flip), M.T(0, -mid, 0));
    out.set(R, 0);
    var H = M.chain(R, M.T(0, s.neck, 0), M.RY(hy), M.RX(hp), M.RZ(hr), M.T(0, -s.neck, 0)); out.set(H, 16);
    function limb(slot, px, py, rx, rz) { out.set(M.chain(R, M.T(px, py, 0), M.RZ(rz), M.RX(rx), M.T(-px, -py, 0)), slot * 16); }
    limb(2, s.sh[0], s.sh[1], al[0], al[1]); limb(3, -s.sh[0], s.sh[1], ar[0], ar[1]);
    limb(4, s.leg[0], s.leg[1], ll, sit * 0.22); limb(5, -s.leg[0], s.leg[1], lr, -sit * 0.22);
    var ey = s.head[1] + s.eye[1]; out.set(M.chain(H, M.T(0, ey, 0), M.S(1, blink, 1), M.T(0, -ey, 0)), 96);
    out.set(M.chain(R, M.T(0, prop, prop * 0.3)), 112);
    out.set(R, 128); out.set(R, 144);
    return y;
  }

  /* ---------------- 2D icon, shared by goals and the HUD ---------------- */
  function drawFace(g, id, cx, cy, r) {
    var line = '#5a3a26', col = { pop: '#f2ac35', dot: '#f2ac35', mochi: '#fffdf8', ink: '#37323a', bao: '#fffdf8' }[id], ear = id === 'bao' ? '#322d33' : col;
    function el(x, y, a, b, f, rot) { g.beginPath(); g.ellipse(cx + x * r, cy + y * r, a * r, b * r, rot || 0, 0, 7); g.fillStyle = f; g.fill(); }
    g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = line;
    g.lineWidth = r * 0.14;
    [-1, 1].forEach(function (q) { g.beginPath(); g.arc(cx + q * r * 0.68, cy - r * 0.64, r * 0.31, 0, 7); g.stroke(); });
    g.beginPath(); g.ellipse(cx, cy, r * 0.96, r * 0.86, 0, 0, 7); g.stroke();
    [-1, 1].forEach(function (q) { el(q * 0.68, -0.64, 0.31, 0.31, ear); el(q * 0.68, -0.62, 0.17, 0.17, { pop: '#c97f22', dot: '#cf7f36', mochi: '#ffc3c6', ink: '#5b5059', bao: '#4b444c' }[id]); });
    el(0, 0, 0.96, 0.86, col);
    if (id === 'bao') [-1, 1].forEach(function (q) { el(q * 0.42, -0.04, 0.25, 0.32, '#322d33', q * 0.5); });
    if (id === 'dot' || id === 'mochi') [-1, 1].forEach(function (q) { el(q * 0.64, 0.24, 0.20, 0.14, 'rgba(255,110,120,.62)'); });
    var mc = { pop: '#fdeac0', dot: '#fdeac0', mochi: '#ffffff', ink: '#e6bd85', bao: '#ffffff' }[id];
    el(0, 0.32, id === 'mochi' || id === 'bao' ? 0.3 : 0.42, id === 'mochi' || id === 'bao' ? 0.22 : 0.32, mc);
    [-1, 1].forEach(function (q) {
      var x = q * 0.40, y = -0.06; el(x, y, 0.155, 0.17, '#ffffff'); el(x - q * 0.02, y + 0.01, 0.125, 0.14, '#2b1912'); el(x + 0.035, y - 0.045, 0.045, 0.045, '#fff');
      if (id === 'pop') { g.beginPath(); g.ellipse(cx + x * r, cy + (y - 0.02) * r, r * 0.19, r * 0.19, 0, Math.PI, 0); g.fillStyle = '#d98f22'; g.fill(); g.lineWidth = r * 0.05; g.beginPath(); g.moveTo(cx + (x - 0.19) * r, cy + (y - 0.02) * r); g.lineTo(cx + (x + 0.19) * r, cy + (y - 0.02) * r); g.stroke(); }
      if (id !== 'bao') {
        g.strokeStyle = { pop: '#a86512', dot: '#7a4a1c', mochi: '#a89a92', ink: '#a2959c' }[id]; g.lineWidth = r * (id === 'ink' || id === 'pop' ? 0.10 : 0.07);
        var sl = { pop: 0.07, dot: -0.03, mochi: -0.05, ink: 0.10 }[id] * (id === 'pop' ? -1 : 1), by = id === 'ink' ? -0.33 : -0.36; if (id === 'pop') { sl = -0.07; by = -0.38; }
        g.beginPath(); g.moveTo(cx + q * 0.25 * r, cy + (by + (id === 'pop' ? sl : sl)) * r); g.lineTo(cx + q * 0.55 * r, cy + (by - sl) * r); g.stroke(); g.strokeStyle = line;
      }
    });
    el(0, 0.19, id === 'mochi' ? 0.10 : 0.14, id === 'mochi' ? 0.075 : 0.10, id === 'pop' || id === 'dot' ? '#5a3420' : '#221a1c');
    g.strokeStyle = '#4a2a1c'; g.lineWidth = r * 0.055;
    if (id === 'dot') el(0, 0.43, 0.06, 0.075, '#5a2a20'); else { g.beginPath(); g.arc(cx, cy + r * 0.28, r * 0.17, 0.5, Math.PI - 0.5); g.stroke(); }
    if (id === 'dot') {
      [-1, 1].forEach(function (q) { g.beginPath(); g.moveTo(cx, cy + r * 0.84); g.lineTo(cx + q * r * 0.42, cy + r * 0.66); g.lineTo(cx + q * r * 0.42, cy + r * 1.04); g.closePath(); g.lineWidth = r * 0.10; g.strokeStyle = '#8e1218'; g.stroke(); g.fillStyle = '#e22f38'; g.fill(); el(q * 0.27, 0.84, 0.045, 0.045, '#fff'); });
      el(0, 0.84, 0.10, 0.11, '#b81820');
    }
    g.restore();
  }

  root.TactiBears = {
    IDS: IDS, INFO: INFO, SPEC: SPEC, pose: pose, drawFace: drawFace,
    buildAll: function (E) { var o = {}; IDS.forEach(function (id) { o[id] = build(E, id); o[id].caster = build(E, id, true); }); return o; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
