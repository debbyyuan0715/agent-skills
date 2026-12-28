/* planes.js - the five aircraft, drawn as storybook toys seen from above, with the pilot sitting in an open cockpit.
   Local space: nose up (-y), about 140 x 150 units. The glowing hit core sits at (0, 16). */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, P = (FB.PLANEART = {}), { clamp } = FB;
  const F = (c, f, s, w) => { c.lineJoin = c.lineCap = 'round'; D.fs(c, f, s, w); };
  const curve = (c, m, ...q) => { c.beginPath(); c.moveTo(m[0], m[1]); for (const p of q) p.length === 4 ? c.quadraticCurveTo(...p) : p.length === 6 ? c.bezierCurveTo(...p) : c.lineTo(...p); c.closePath(); };
  /** Mirror a wing painter; banking foreshortens the dipping side. */
  const both = (c, bank, fn) => { for (const s of [-1, 1]) { c.save(); c.scale(s * (1 - s * bank * 0.16), 1); c.translate(0, s * bank * 4); fn(s); c.restore(); } };
  const prop = (c, x, y, r, t, col) => { c.save(); c.translate(x, y); D.ell(c, 0, 0, r, r * 0.22); D.fs(c, 'rgba(255,255,255,.35)', 'rgba(120,90,60,.25)', 1); const k = Math.cos(t * 47); for (const q of [1, -0.6]) { D.ell(c, 0, 0, Math.abs(r * k * q) + 2, r * 0.13); D.fs(c, FB.rgba(col, 0.55)); } D.ell(c, 0, 0, 5, 5); F(c, '#ffd84a', '#7a4a10', 2); D.ell(c, -1.4, -1.6, 1.4, 1); D.fs(c, '#fff'); c.restore(); };
  const flame = (c, x, y, w, h, t, a, b) => { const k = h * (0.82 + 0.18 * Math.sin(t * 38 + x)); curve(c, [x - w, y], [x - w * 1.1, y + k * 0.5, x, y + k], [x + w * 1.1, y + k * 0.5, x + w, y]); D.fs(c, a); curve(c, [x - w * 0.55, y], [x - w * 0.6, y + k * 0.35, x, y + k * 0.62], [x + w * 0.6, y + k * 0.35, x + w * 0.55, y]); D.fs(c, b); };
  const hole = (c, y, rx, ry, dark, rim) => { D.ell(c, 0, y, rx + 3.5, ry + 3.5); F(c, rim, dark, 2.4); D.ell(c, 0, y, rx, ry); D.fs(c, D.lin(c, 0, y - ry, 0, y + ry, '#2e1c18', '#5a3a2a')); };
  /** Front half of the cockpit rim, covers the pilot's lap. */
  const lip = (c, y, rx, ry, col, dark, h) => { c.beginPath(); c.moveTo(-rx - 3.5, y + 2); c.bezierCurveTo(-rx, y + ry * 0.9, rx, y + ry * 0.9, rx + 3.5, y + 2); c.bezierCurveTo(rx + 5, y + ry + h, -rx - 5, y + ry + h, -rx - 3.5, y + 2); c.closePath(); F(c, col, dark, 2.4); c.beginPath(); c.moveTo(-rx + 1, y + 5); c.bezierCurveTo(-rx * 0.7, y + ry + 1.5, rx * 0.7, y + ry + 1.5, rx - 1, y + 5); D.fs(c, null, 'rgba(255,255,255,.55)', 2); };

  /* ---------- Pop: honey-wood biplane ---------- */
  P.pop = {
    back(c, t, b) {
      const W = '#e9a94c', DK = '#7a4312';
      // tail
      both(c, b, () => { curve(c, [2, 46], [30, 42, 34, 54], [34, 66, 4, 64]); F(c, '#ffd36a', DK, 2.4); D.line(c, [12, 49, 26, 52], 'rgba(255,255,255,.7)', 2.4); });
      // lower wing
      both(c, b, () => { curve(c, [10, 8], [60, 2, 70, 12], [74, 28, 58, 31], [30, 33, 10, 28]); F(c, D.lin(c, 0, 4, 0, 32, '#f8cf7e', '#d9913a'), DK, 2.6); for (const x of [26, 40, 54]) D.line(c, [x, 6, x + 1, 30], 'rgba(122,67,18,.28)', 1.8); });
      // fuselage
      curve(c, [-17, -52], [-27, -20, -24, 16], [-20, 46, -7, 64], [0, 70, 7, 64], [20, 46, 24, 16], [27, -20, 17, -52]); F(c, D.lin(c, -25, 0, 25, 0, '#ffd98c', W, '#c37a2a'), DK, 2.6);
      for (const y of [42, 52]) D.line(c, [-13, y, 13, y], 'rgba(122,67,18,.35)', 1.8); D.ell(c, 0, 58, 4, 6); F(c, '#ee5a4a', DK, 1.8);
      // struts then top wing
      both(c, b, () => { for (const x of [33, 52]) D.line(c, [x, -26, x + 1, 12], '#8a5a30', 3.4); });
      both(c, b, () => { curve(c, [0, -49], [54, -56, 70, -45], [80, -34, 68, -23], [50, -16, 0, -19]); F(c, D.lin(c, 0, -52, 0, -18, '#fff0b8', '#ffc93c', '#f0a024'), DK, 2.8); });
      both(c, b, () => { curve(c, [57, -51], [72, -48, 76, -35], [70, -22, 57, -21]); F(c, '#fff6dc', DK, 2.2); for (const x of [20, 34]) D.line(c, [x, -48, x, -22], 'rgba(150,86,20,.25)', 1.8); c.save(); c.translate(43, -35); for (const [x, y] of [[0, -4], [-5, 4], [5, 4]]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos((i / 6) * TAU + 0.52) * 4.6, y + Math.sin((i / 6) * TAU + 0.52) * 4.6); c.closePath(); F(c, '#fff3c0', '#c87a10', 1.5); } c.restore(); D.line(c, [6, -46, 52, -50], 'rgba(255,255,255,.8)', 2.6); });
      // cowling
      D.rr(c, -18, -69, 36, 21, 9); F(c, D.lin(c, -18, 0, 18, 0, '#fff', '#ffe9b8', '#e0a850'), DK, 2.6); for (const x of [-9, 0, 9]) { D.ell(c, x, -60, 2.6, 4.4); D.fs(c, '#8a5a30'); } prop(c, 0, -72, 31, t, '#8a5a30');
      hole(c, 12, 27, 19, DK, '#c37a2a');
    },
    front(c) { lip(c, 12, 27, 19, D.lin(c, 0, 14, 0, 40, '#ffdf96', '#e39d40'), '#7a4312', 12); for (const x of [-16, 16]) { D.ell(c, x, 34, 1.8, 1.8); D.fs(c, '#8a5a30'); } },
    trail(c, t) { for (const x of [-13, 13]) for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i / 3) % 1; D.ell(c, x + Math.sin(k * 7 + x) * 2, 60 + k * 44, 4 + k * 6, 4 + k * 6); D.fs(c, `rgba(255,240,205,${0.6 * (1 - k)})`); } },
  };
  /* ---------- Dot: bubble scout glider ---------- */
  P.dot = {
    back(c, t, b) {
      const DK = '#8a1230', R = '#f2404f', spots = [[24, -14], [38, -8], [52, 2], [33, 3], [46, 13], [62, 10], [20, 8]];
      // bow-tie tail
      both(c, b, () => { curve(c, [2, 52], [14, 38, 32, 40], [38, 54, 32, 68], [14, 70, 2, 60]); F(c, D.lin(c, 0, 40, 0, 68, '#ff7f88', R), DK, 2.4); c.fillStyle = '#fff'; for (const [x, y] of [[14, 49], [24, 47], [24, 60], [14, 60]]) { D.ell(c, x, y, 2.4, 2.4); c.fill(); } });
      // gull wings with polka dots
      both(c, b, (s) => { curve(c, [8, -30], [34, -38, 60, -16], [76, 0, 74, 18], [66, 28, 52, 21], [30, 12, 8, 22]); F(c, D.lin(c, 0, -34, 0, 24, '#ff8f96', R, '#d62a3c'), DK, 2.6); c.fillStyle = '#fff'; for (const [x, y] of spots) { D.ell(c, x, y, 3.5, 3.5); c.fill(); } D.line(c, [14, -28, 38, -26, 56, -12], 'rgba(255,255,255,.75)', 2.8);
        const q = 7 + Math.sin(t * 5 + s) * 0.8; D.ell(c, 74, 12, q + 1, q + 1); F(c, 'rgba(190,240,255,.75)', '#4aa8d8', 2); D.ell(c, 71.4, 9, 2.3, 1.5, -0.6); D.fs(c, '#fff'); });
      curve(c, [-14, -48], [-25, -16, -22, 18], [-16, 44, -4, 58], [0, 62, 4, 58], [16, 44, 22, 18], [25, -16, 14, -48]); F(c, D.lin(c, -22, 0, 22, 0, '#fff8ee', '#ffe3d0', '#f0b8a8'), DK, 2.6); D.rr(c, -4, 47, 8, 12, 3); F(c, '#ff8a92', DK, 1.8);
      // bubble-wand propeller ring
      c.save(); c.translate(0, -60); D.ell(c, 0, 0, 20, 13); D.fs(c, 'rgba(200,240,255,.45)', '#a83572', 8); D.ell(c, 0, 0, 20, 13); D.fs(c, null, '#ff9ccb', 4.6); for (let i = 0; i < 3; i++) { const a = t * 9 + (i * TAU) / 3; D.ell(c, Math.cos(a) * 9, Math.sin(a) * 5, 5, 2.4, a); D.fs(c, 'rgba(255,255,255,.75)'); } D.ell(c, -9, -5, 4, 2, -0.6); D.fs(c, '#fff'); c.restore();
      hole(c, 12, 25, 18, DK, '#ff8a92');
    },
    front(c) { lip(c, 12, 25, 18, D.lin(c, 0, 14, 0, 38, '#fff8ee', '#ffd0c4'), '#8a1230', 11); c.fillStyle = '#ff7f8c'; for (const [x, y] of [[-13, 30], [0, 34], [13, 30]]) { D.ell(c, x, y, 2.6, 2.6); c.fill(); } },
    trail(c, t) { for (let i = 0; i < 7; i++) { const k = (t * 0.9 + i / 7) % 1, x = Math.sin(i * 2.4 + t * 2) * (8 + k * 14), r = 3 + ((i * 5) % 4) + k * 2; c.globalAlpha = 1 - k; D.ell(c, x, 64 + k * 62, r, r); D.fs(c, 'rgba(180,240,255,.55)', 'rgba(255,255,255,.95)', 1.3); D.ell(c, x - r * 0.3, 64 + k * 62 - r * 0.35, r * 0.26, r * 0.18); D.fs(c, '#fff'); } c.globalAlpha = 1; },
  };
  /* ---------- Mochi: marshmallow dirigible ---------- */
  P.mochi = {
    back(c, t, b) {
      const DK = '#7a86b8', puffs = [[0, -48, 24], [-26, -36, 22], [26, -36, 22], [-41, -12, 21], [41, -12, 21], [-38, 15, 20], [38, 15, 20], [-22, 36, 20], [22, 36, 20], [0, 42, 20]], br = Math.sin(t * 2.4) * 0.8;
      both(c, b, () => { curve(c, [14, 46], [32, 44, 38, 58], [36, 70, 24, 68], [12, 64, 8, 58]); F(c, D.lin(c, 0, 44, 0, 68, '#ffd3e0', '#ff9fb8'), '#a04a68', 2.4); });
      both(c, b, (s) => { D.line(c, [50, 2, 66, 0], '#a87a9a', 5); D.ell(c, 68, 0, 8, 12); F(c, '#ffe9a0', '#a87a2a', 2.2); D.ell(c, 68, 0, 2.4, 11 * Math.abs(Math.cos(t * 30 + s)) + 1); D.fs(c, '#fff'); });
      c.save(); c.scale(1 - b * b * 0.05, 1); c.translate(b * -2, 0); for (const [x, y, r] of puffs) { D.ell(c, x, y, r + 2.4 + br, r + 2.4 + br); D.fs(c, DK); } for (const [x, y, r] of puffs) { D.ell(c, x, y, r + br, r + br); D.fs(c, D.lin(c, 0, -74, 0, 62, '#ffffff', '#f4f7ff', '#c4d4f6')); } D.ell(c, 0, -4, 46, 46); D.fs(c, D.lin(c, 0, -50, 0, 42, '#ffffff', '#e8effd'));
      for (const [x, y, r] of [[-31, -41, 8], [-46, -18, 6], [4, -58, 9]]) { D.ell(c, x, y, r, r * 0.55, -0.5); D.fs(c, 'rgba(255,255,255,.95)'); } for (const s of [-1, 1]) { D.ell(c, s * 40, 6, 7, 4.4); D.fs(c, 'rgba(255,170,190,.6)'); } c.restore();
      // stitched ribbon + star on the nose
      c.beginPath(); c.arc(0, -4, 47, Math.PI * 1.18, Math.PI * 1.82); D.fs(c, null, '#ff9fb8', 5.4); c.setLineDash([4, 5]); D.fs(c, null, '#fff', 1.8); c.setLineDash([]); D.star(c, 0, -64, 10, 0.52); F(c, '#ffe27a', '#b87a10', 2);
      hole(c, 12, 27, 19, '#8a5a7a', '#ffc4d4');
    },
    front(c) { lip(c, 12, 27, 19, D.lin(c, 0, 14, 0, 40, '#f8d9a8', '#d8a468'), '#8a5a30', 12); for (let i = -4; i <= 4; i++) D.line(c, [i * 5.4, 30 - Math.abs(i) * 1.4, i * 5.1, 38 - Math.abs(i) * 1.7], 'rgba(138,90,48,.4)', 1.8); },
    trail(c, t) { for (let i = 0; i < 5; i++) { const k = (t * 0.8 + i / 5) % 1, x = ((i * 37) % 40) - 20; D.ell(c, x, 58 + k * 50, 5 + k * 6, 4 + k * 5); D.fs(c, `rgba(255,255,255,${0.75 * (1 - k)})`); } },
  };
  /* ---------- Ink: bamboo ninja jet ---------- */
  P.ink = {
    back(c, t, b) {
      const DK = '#14121c', BK = '#3a3750';
      for (const s of [-1, 1]) { const w = Math.sin(t * 11 + s) * 5; c.beginPath(); c.moveTo(s * 5, 58); c.bezierCurveTo(s * 10 + w, 74, s * 6 - w, 84, s * 13 + w, 102); D.fs(c, null, '#8a1420', 8); D.fs(c, null, '#f0404a', 5); } // headband streamers
      both(c, b, () => { curve(c, [8, 34], [22, 44, 30, 62], [16, 62, 4, 56]); F(c, BK, DK, 2.4); D.line(c, [14, 44, 24, 58], '#8fd35c', 2.4); });
      both(c, b, () => { curve(c, [10, -34], [32, -14, 72, 24], [73, 32, 62, 33], [40, 26, 10, 36]); F(c, D.lin(c, 0, -30, 60, 30, '#57526e', BK, '#26233a'), DK, 2.6); D.line(c, [15, -25, 68, 25], '#a99fe0', 2.6); curve(c, [22, 12], [40, 14, 56, 26], [38, 21, 22, 23]); D.fs(c, '#f0404a'); });
      // bamboo booms
      both(c, b, () => { c.save(); c.translate(31, -4); c.rotate(0.07); D.rr(c, -5.5, -34, 11, 62, 5); F(c, D.lin(c, -5, 0, 5, 0, '#dcf7a0', '#8fd35c', '#549a34'), '#25521a', 2.2); for (const y of [-17, 0, 16]) { D.line(c, [-5, y, 5, y], '#25521a', 2); D.line(c, [-4, y - 2.4, 4, y - 2.4], 'rgba(255,255,255,.6)', 1.3); } D.poly(c, [-5, -34, 5, -34, 2, -44]); F(c, '#f6ffe0', '#25521a', 1.8); D.leaf(c, 8, 22, 9, 0.9, '#b8ea7a', '#25521a', 1.4); c.restore(); });
      curve(c, [0, -80], [11, -58, 20, -22], [25, 14, 13, 48], [6, 62, 0, 62], [-6, 62, -13, 48], [-25, 14, -20, -22], [-11, -58, 0, -80]); F(c, D.lin(c, -20, 0, 20, 0, '#6a6588', '#413e58', '#25233a'), DK, 2.6); curve(c, [0, -76], [6, -62, 8, -50], [0, -46, -8, -50], [-6, -62, 0, -76]); F(c, '#8fd35c', '#25521a', 1.6); D.line(c, [-9, -44, -14, -20], 'rgba(200,190,255,.7)', 2.4);
      hole(c, 12, 25, 18, DK, '#8fd35c');
    },
    front(c) { lip(c, 12, 25, 18, D.lin(c, 0, 14, 0, 38, '#5a5674', '#322f48'), '#14121c', 11); D.star(c, 0, 34, 6, 0.36, 4, 0.4); F(c, '#dcf7a0', '#25521a', 1.4); },
    trail(c, t, f) { for (const x of [-9, 9]) flame(c, x, 56, 5, 26 + f * 10, t, 'rgba(143,211,92,.85)', '#f8ffe0'); for (let i = 0; i < 4; i++) { const k = (t * 2 + i / 4) % 1; D.ell(c, Math.sin(i * 3) * 9, 78 + k * 36, 3.5 * (1 - k) + 1, 6 * (1 - k) + 1); D.fs(c, `rgba(58,54,88,${0.6 * (1 - k)})`); } },
  };
  /* ---------- Bao: carrot rocket-fighter ---------- */
  P.bao = {
    back(c, t, b) {
      const DK = '#8a3a06';
      for (const [a, l] of [[-0.6, 30], [0.6, 30], [-0.22, 36], [0.22, 36]]) { c.save(); c.translate(0, 50); c.rotate(Math.PI + a + Math.sin(t * 7 + a * 9) * 0.05); c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-10, -l * 0.6, 0, -l); c.quadraticCurveTo(10, -l * 0.6, 3, 0); c.closePath(); F(c, D.lin(c, 0, 0, 0, -l, '#4f9a36', '#9be06a'), '#25561a', 2.2); c.restore(); }
      // panda wings
      both(c, b, () => { curve(c, [12, -20], [44, -20, 70, 6], [76, 20, 62, 27], [34, 28, 12, 34]); F(c, D.lin(c, 0, -20, 0, 32, '#ffffff', '#f4eef2', '#cfc6d2'), '#35323f', 2.6); curve(c, [52, -10], [68, 2, 73, 14], [73, 24, 62, 27], [54, 27, 48, 27], [54, 8, 52, -10]); F(c, '#35323f', '#17151d', 1.6); FB.pawMark(c, 34, 6, 9, '#35323f'); D.line(c, [18, -15, 42, -11], '#fff', 2.8); });
      // carrot thrusters
      both(c, b, () => { c.save(); c.translate(58, 10); curve(c, [0, -38], [9, -16, 9, 8], [7, 22, 0, 22], [-7, 22, -9, 8], [-9, -16, 0, -38]); F(c, D.lin(c, -9, 0, 9, 0, '#ffc98a', '#ff8b2c', '#dc6410'), DK, 2.4); for (const [x, y, w] of [[-7, -8, 6], [2, 0, 5], [-7, 9, 5]]) D.line(c, [x, y, x + w, y + 0.6], '#d05c10', 1.8); D.rr(c, -7, 19, 14, 7, 3); F(c, '#6a6474', '#2a2632', 2); c.restore(); });
      curve(c, [0, -84], [13, -68, 21, -30], [30, 10, 22, 42], [14, 58, 0, 58], [-14, 58, -22, 42], [-30, 10, -21, -30], [-13, -68, 0, -84]); F(c, D.lin(c, -24, 0, 24, 0, '#ffce92', '#ff942e', '#e06a10'), DK, 2.8); for (const [x, y, w] of [[-10, -58, 9], [3, -50, 8], [-15, -42, 7]]) D.line(c, [x, y, x + w, y + 1], '#d05c10', 2.4); D.line(c, [-6, -68, -14, -38], 'rgba(255,240,215,.85)', 3.4);
      hole(c, 12, 28, 19, DK, '#fff4e4');
    },
    front(c) { lip(c, 12, 28, 19, D.lin(c, 0, 14, 0, 40, '#ffb866', '#f07c1c'), '#8a3a06', 12); D.line(c, [-11, 32, -3, 33], '#c8560c', 2); D.line(c, [6, 36, 13, 35], '#c8560c', 2); },
    trail(c, t, f, b) { both(c, b || 0, () => flame(c, 58, 37, 6.5, 30 + f * 12, t, '#ff8b2c', '#fff2a0')); flame(c, 0, 62, 5, 16, t, 'rgba(255,170,70,.8)', '#fff6c0'); },
  };

  const sil = new Map();
  /** Draw plane + pilot. (x,y) is the hit core. s = scale. o: {t, bank, anim, expr, cheer, fire, alpha, tilt, noTrail, flash} */
  FB.drawPlane = (c, id, x, y, s, o) => {
    o = o || {}; const A = P[id], t = o.t || 0, b = clamp(o.bank || 0, -1, 1); c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha; c.translate(x, y); c.scale(s, s); c.rotate(b * 0.14 + (o.tilt || 0)); c.translate(0, -16);
    if (!o.noTrail) { c.save(); A.trail(c, t, o.fire ? 1 : 0, b); c.restore(); }
    A.back(c, t, b);
    if (o.anim) { const k = id === 'pop' ? 0.86 : id === 'bao' ? 0.84 : 0.85; c.save(); c.translate(b * 2, 8); c.scale(k * (o.head || 1), k * (o.head || 1)); FB.drawPilot(c, id, o.anim, { expr: o.expr, bank: b, cheer: o.cheer }); c.restore(); }
    if (o.charm) { const q = Math.sin(t * 3.1) * 0.3 - b * 0.5; c.save(); c.translate(0, 41); c.rotate(q); D.line(c, [0, 0, 0, 9], '#e8443f', 2.6); FB.icon(c, 'bell', 0, 18, 11); c.restore(); }
    A.front(c, t, b); if (o.anim && !o.cheer && id !== 'bao') FB.drawPaws(c, id, o.anim, 25, id === 'pop' ? 21 : 19); if (o.anim && id === 'bao' && !o.cheer) FB.drawPaws(c, id, o.anim, 26, 20); c.restore();
  };
  /** White hit-flash / dark shadow silhouette of a plane. */
  FB.planeSil = (c, id, col) => { const k = id + col + D.scaleOf(c); let q = sil.get(k); if (!q) { q = D.sprite('sil:' + id + col, 170, 190, D.scaleOf(c), (g) => { FB.drawPlane(g, id, 0, 16, 1, { t: 0, noTrail: true }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 4000, 4000); g.restore(); }); sil.set(k, q); } return q; };
})();
