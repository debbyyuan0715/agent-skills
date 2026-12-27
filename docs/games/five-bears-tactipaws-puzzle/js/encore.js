/* Five Bears Tacti-Paws - NG+ ("Encore"): one playful Easter egg per chapter.
 * Only the maple pond changes the board: it is mirrored left-right, and the pure functions
 * here are what tools/verify-ngplus.cjs proves solvable. Everything else is dressing. */
(function (root) {
  'use strict';
  var FLIP = { L: 'R', R: 'L', U: 'U', D: 'D' };
  function mirrorMove(m) { return { bear: m.bear, dir: FLIP[m.dir], type: m.type }; }
  function mirrorLevel(L) {
    var w = 0; L.rows.forEach(function (r) { w = Math.max(w, r.length); });
    function cell(c) { return [w - 1 - c[0], c[1]]; }
    return Object.assign({}, L, {
      mirrored: true,
      rows: L.rows.map(function (r) { while (r.length < w) r += ' '; return r.split('').reverse().join(''); }),
      crates: L.crates.map(cell),
      bears: L.bears.map(function (b) { return { id: b.id, start: cell(b.start), goal: cell(b.goal) }; }),
      solution: L.solution.map(mirrorMove)
    });
  }

  /* id, HUD icon, bear accessory, head size, theme changes on top of the chapter's own look */
  var EGGS = [null,
    { id: 'sakura', acc: 'flowers', theme: { air: 'sakura', bg: ['#fff3f4', '#fbc7d2', '#cf8290'], bokeh: ['#ffffff', '#ffc2d4', '#ff9fbe'], key: [1.52, 1.32, 1.20], rim: [0.70, 0.42, 0.46] } },
    { id: 'giant', acc: null, head: 1.30, theme: { air: 'firefly', bg: ['#5f9c86', '#2f6b5c', '#12362f'], bokeh: ['#d9ff9a', '#fff6a0', '#9fe8b0'], key: [1.22, 1.32, 1.12], sky: [0.46, 0.62, 0.66], rim: [0.50, 0.70, 0.36], lamp: [1.7, 1.05, 0.40], stars: 0.5 } },
    { id: 'mirror', acc: 'leaf', mirror: true, theme: { air: 'mirror', bg: ['#ffe3cf', '#f2a3a0', '#8a5a94'], key: [1.56, 1.28, 1.14], rim: [0.80, 0.46, 0.44], water: ['#4fa9d6', '#3a4f9c'], reflect: true } },
    { id: 'snownight', acc: 'scarf', theme: { air: 'blizzard', bg: ['#0f1d4d', '#294a94', '#5f86cc'], bokeh: ['#cfe2ff', '#9fc0ff', '#ffffff'], key: [0.78, 0.90, 1.28], sky: [0.46, 0.56, 0.92], ground: [0.26, 0.32, 0.52], rim: [0.55, 0.72, 1.15], lamp: [2.5, 1.35, 0.52], water: ['#2462ae', '#0a2a6a'], shadow: '#0c1a44', stars: 1 } },
    { id: 'festival', acc: 'crown', theme: { air: 'festival', bg: ['#e39a2c', '#b8621c', '#4a1c10'], bokeh: ['#fff0a0', '#ffd35a', '#ffb53c'], key: [1.48, 1.20, 0.78], sky: [0.60, 0.48, 0.40], rim: [1.20, 0.80, 0.26], lamp: [3.0, 1.75, 0.60] } },
    { id: 'rainbow', acc: 'party', theme: { air: 'rainbow', bg: ['#cfe6ff', '#f3c4ec', '#8f7ad8'], bokeh: ['#ffffff', '#ffe29a', '#a8f0e0'], key: [1.46, 1.36, 1.34], rim: [0.7, 0.5, 0.7], rainbow: true, spin: true } }
  ];
  var themes = {}, boards = {};
  function egg(ch) { return EGGS[ch] || null; }
  function theme(ch) { return themes[ch] || (themes[ch] = Object.assign({}, root.TactiEngine.THEMES[ch], EGGS[ch].theme)); }
  // The board as it is played in NG+. Cached, so a retry keeps its identity.
  function level(L) { var e = egg(L.chapter); return e && e.mirror ? boards[L.id] || (boards[L.id] = mirrorLevel(L)) : L; }

  /* ---------------- little costumes, rigged on the bears' own bones ---------------- */
  var RAIN = ['#ff5f6d', '#ff9f43', '#ffd93d', '#4fd08a', '#4aa8ff', '#a77bff'];
  function build(E, id, kind) {
    var T = root.TactiEngine, s = root.TactiBears.SPEC[id], b = new T.Builder(), hd = s.head, hr = s.hr, i, k, a;
    function skin(c, g, e) { b.mat(c, 0, g === undefined ? 0.3 : g, e || 0); b.F = 0; }
    b.B = 1;
    if (kind === 'flowers') {
      // A wreath sitting behind the brow line, between the ears.
      var y = hr[1] * 0.80, rx = hr[0] * 0.66, rz = hr[2] * 0.66, pts = [], N = 11;
      b.push().at(hd[0], hd[1], hd[2]).rx(-0.16);
      for (i = 0; i <= 20; i++) { a = i / 20 * 6.2832; pts.push([Math.sin(a) * rx, y, Math.cos(a) * rz]); }
      skin('#6fae4a', 0.1); b.tube(pts, 0.017, 6);
      for (i = 0; i < N; i++) {
        a = i / N * 6.2832; var big = i % 2 ? 0.80 : 1, col = ['#ff9fc0', '#fff4f6', '#ffc2d6'][i % 3];
        b.push().at(Math.sin(a) * (rx + 0.012), y + 0.014, Math.cos(a) * (rz + 0.012)).ry(a).rx(-0.62).sc(big, big, big);
        skin(col, 0.12, 0.06); for (k = 0; k < 5; k++) b.push().rz(k * 1.2566).at(0, 0.034, 0).ball(0.026, 0.031, 0.011, 9, 6).pop();
        skin('#ffd23f', 0.2, 0.12); b.push().at(0, 0, 0.010).ball(0.017, 0.017, 0.012, 9, 6).pop();
        skin('#7fc255', 0.1); b.push().rz(2.1).at(0, 0.058, -0.008).ball(0.014, 0.030, 0.008, 7, 5).pop(); b.pop();
      }
      b.pop();
    } else if (kind === 'crown' || kind === 'party') {
      var rainbow = kind === 'party', R = 0.112, top = hr[1] * 0.955;
      b.push().at(hd[0], hd[1], hd[2] - 0.01).rz(-0.13).rx(-0.10).at(0, top, 0);
      skin('#ffc531', 0.95, 0.10); b.lathe([[R * 0.86, 0.004], [R, 0], [R * 1.10, 0.062], [R * 0.98, 0.062], [R * 0.86, 0.004]], 26);
      for (i = 0; i < 6; i++) {
        a = i / 6 * 6.2832; b.push().ry(a).at(0, 0.052, R * 1.03);
        skin(rainbow ? RAIN[i] : '#ffc531', 0.9, 0.12); b.cone(0.044, 0.088, 10);
        skin(rainbow ? '#ffffff' : '#fff0a8', 0.8, 0.25); b.push().at(0, 0.092, 0).ball(0.017, 0.017, 0.017, 9, 6).pop();
        skin(rainbow ? RAIN[(i + 3) % 6] : i % 2 ? '#ff5468' : '#43c3ff', 0.95, 0.15); b.push().at(0, -0.022, 0.006).ball(0.016, 0.016, 0.010, 9, 6).pop(); b.pop();
      }
      b.pop();
    } else if (kind === 'leaf') {
      // A maple-leaf hair clip beside one ear.
      b.push().at(hd[0], hd[1], hd[2]).ry(0.52).rx(-0.80).at(0, 0, hr[2] * 1.12).rz(0.35);
      for (k = 0; k < 5; k++) { skin(k % 2 ? '#ff8a34' : '#ee4b2b', 0.25, 0.08); b.push().rz((k - 2) * 0.72).at(0, 0.052 - Math.abs(k - 2) * 0.006, 0).ball(0.022, 0.054 - Math.abs(k - 2) * 0.007, 0.012, 9, 7).pop(); }
      skin('#8a3a1c', 0.2); b.limb([0, 0, 0], [0, -0.055, 0.004], 0.008, 0.006, 6); skin('#ffd23f', 0.7, 0.1); b.push().at(0, 0.004, 0.010).ball(0.015, 0.015, 0.012, 9, 6).pop(); b.pop();
    } else if (kind === 'scarf') {
      b.B = 0;
      var c = { pop: '#e8483f', dot: '#3f8fe0', mochi: '#ff7fae', ink: '#ffb52e', bao: '#35b58a' }[id], pop = id === 'pop';
      var yy = s.neck - (pop ? 0.045 : 0.035), u = Math.min(1, (hd[1] - yy) / hr[1]), hw = Math.sqrt(1 - u * u), t = pop ? 0.056 : 0.042;
      var sx = Math.max(hr[0] * hw, pop ? 0.262 : 0) + 0.024, sz = Math.max(hr[2] * hw, pop ? 0.212 : 0) + 0.034, M = 28, col2 = T.mix3(T.hex(c), [1, 1, 1], 0.80), p0, p1;
      for (i = 0; i < M; i++) { p0 = i / M * 6.2832; p1 = (i + 1) / M * 6.2832; skin(i % 4 === 3 ? col2 : c, 0.06); b.limb([Math.sin(p0) * sx, yy - 0.012 * Math.cos(p0), Math.cos(p0) * sz], [Math.sin(p1) * sx, yy - 0.012 * Math.cos(p1), Math.cos(p1) * sz], t, t, 9); }
      // Short tails: at the side, clear of Dot's bow tie and Bao's carrot.
      var ta = id === 'dot' ? 2.5 : 0.62, L = pop ? 0.21 : 0.125;
      b.push().at(Math.sin(ta) * sx, yy - 0.01, Math.cos(ta) * sz).ry(ta); skin(c, 0.06); b.push().at(0, 0, t * 0.7).ball(t * 1.15, t * 1.05, t * 0.8, 12, 8).pop();
      [-1, 1].forEach(function (q) { b.push().at(0, 0, t * 1.05).rz(q * 0.24).rx(-0.20); skin(c, 0.06); b.push().at(0, -L * 0.55, 0).box(t * 1.35, L, t * 0.55, t * 0.2, { seg: 2, keepBottom: true }).pop(); skin(col2, 0.06); b.push().at(0, -L * 0.90, 0).box(t * 1.42, L * 0.20, t * 0.62, t * 0.14, { seg: 2, keepBottom: true }).pop(); b.pop(); });
      b.pop();
    }
    return E.mesh(b);
  }
  var meshes = {};
  function accessory(E, id, kind) { var k = kind + id; return meshes[k] || (meshes[k] = build(E, id, kind)); }

  var API = { EGGS: EGGS, egg: egg, theme: theme, level: level, mirrorLevel: mirrorLevel, mirrorMove: mirrorMove, accessory: accessory };
  root.TactiEncore = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
