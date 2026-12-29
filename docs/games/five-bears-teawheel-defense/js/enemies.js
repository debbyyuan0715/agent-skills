/* enemies.js - procedural enemy and boss art. Local space: feet at (0,0), about 100 units wide. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU;
  const eyes = (c, x, y, r, gap, o) => { // cheeky eyes with catchlights
    o = o || {};
    for (const s of [-1, 1]) {
      D.ell(c, x + s * gap, y, r, r * 1.12); D.fs(c, o.white || '#fff', o.line || '#2a1a24', r * 0.2);
      D.ell(c, x + s * gap + r * 0.2, y + r * 0.12, r * 0.58, r * 0.68); D.fs(c, o.iris || '#2a1a24');
      D.ell(c, x + s * gap - r * 0.02, y - r * 0.26, r * 0.24, r * 0.26); D.fs(c, '#fff');
      if (o.angry !== false) { c.beginPath(); c.moveTo(x + s * (gap - r * 1.05), y - r * 0.62); c.lineTo(x + s * (gap + r * 1.05), y - r * 1.4); c.strokeStyle = o.line || '#2a1a24'; c.lineWidth = r * 0.42; c.lineCap = 'round'; c.stroke(); }
    }
  };
  const grin = (c, x, y, w, col) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w * 1.1, x + w, y); c.quadraticCurveTo(x, y + w * 0.35, x - w, y); c.closePath(); c.lineJoin = 'round'; D.fs(c, col || '#7a2430', '#2a1a24', w * 0.16); };
  const feet = (c, t, gap, col, line, sp) => { for (const s of [-1, 1]) { const k = Math.sin(t * (sp || 11) + (s > 0 ? Math.PI : 0)); D.ell(c, s * gap + k * 5, -5 - Math.max(0, k) * 6, 11, 7); D.fs(c, col, line, 3); } };
  /** Gradients are kept per canvas: they live in local space, so the same one fits every frame. */
  const kept = new WeakMap(), keep = (c, a, make) => { let m = kept.get(c); if (!m) kept.set(c, (m = new Map())); const k = a.join(); let g = m.get(k); if (!g) { if (m.size > 80) m.clear(); m.set(k, (g = make())); } return g; };
  const lg = (c, ...a) => keep(c, a, () => lg0(c, ...a)), rg = (c, ...a) => keep(c, ['r', ...a], () => rg0(c, ...a));
  const lg0 = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const rg0 = (c, x, y, r, ...st) => { const g = c.createRadialGradient(x, y, 1, x, y, r); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };

  const ART = {
    /* dust sprite: violet fluff wearing a maple leaf */
    dust(c, e, t) {
      const b = Math.abs(Math.sin(t * 7)) * 7;
      feet(c, t, 17, '#5b4775', '#2e2240', 14); c.translate(0, -b);
      c.beginPath(); for (let i = 0; i <= 22; i++) { const a = (i / 22) * TAU, r = i % 2 ? 46 : 36; c.lineTo(Math.cos(a + Math.sin(t * 5) * 0.06) * r, -40 + Math.sin(a) * r * 0.92); } c.closePath(); c.lineJoin = 'round';
      D.fs(c, rg(c, -12, -56, 58, '#b79ad8', '#8467ab', '#5a4180'), '#2e2240', 4);
      eyes(c, 3, -42, 11, 15, { line: '#2e2240' }); grin(c, 3, -25, 10);
      c.save(); c.translate(-4, -78); c.rotate(-0.3 + Math.sin(t * 5) * 0.12); FB.Icon.leaf(c, 0, 0, 23, '#e8693a', '#8f2f14'); c.restore();
    },
    /* rolling rice ball */
    rice(c, e, t) {
      const r = t * 3.6; c.translate(0, -42 - Math.abs(Math.sin(r * 1.5)) * 5); c.rotate(Math.sin(r) * 0.42);
      c.beginPath(); c.moveTo(0, -47); c.bezierCurveTo(20, -47, 52, 16, 45, 32); c.bezierCurveTo(38, 46, -38, 46, -45, 32); c.bezierCurveTo(-52, 16, -20, -47, 0, -47); c.closePath();
      D.fs(c, rg(c, -14, -16, 76, '#ffffff', '#fff8ea', '#d9ccb8'), '#6e5a48', 4);
      c.fillStyle = 'rgba(180,165,140,.5)'; for (const [x, y] of [[-24, 4], [-8, -34], [22, -8], [30, 12], [-34, 22], [10, -26]]) { D.ell(c, x, y, 3.4, 2, x); c.fill(); }
      D.rr(c, -21, 13, 42, 29, 4); D.fs(c, '#2d4636', '#152418', 3); c.strokeStyle = 'rgba(160,200,160,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 20); c.lineTo(12, 20); c.moveTo(-10, 30); c.lineTo(16, 30); c.stroke();
      eyes(c, 2, -8, 9, 15, { line: '#3b2a20' }); D.ell(c, 2, 6, 5, 4); D.fs(c, '#7a2430', '#3b2a20', 2);
      for (const s of [-1, 1]) { D.ell(c, s * 30, 4, 7, 4.4); D.fs(c, 'rgba(255,120,120,.5)'); }
    },
    /* paper kite */
    kite(c, e, t) {
      c.translate(0, -40 + Math.sin(t * 4) * 6); c.rotate(Math.sin(t * 3) * 0.16);
      c.lineCap = 'round'; for (const [s, col] of [[-1, '#f2605a'], [1, '#ffc23a']]) { c.beginPath(); c.moveTo(s * 5, 40); for (let i = 1; i <= 5; i++) c.lineTo(s * 7 + Math.sin(t * 9 + i * 1.2 + s) * 7, 40 + i * 7); c.strokeStyle = col; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke(); }
      D.poly(c, [0, -54, 48, -8, 0, 46, -48, -8]); c.lineJoin = 'round'; D.fs(c, '#fff3d8', '#5a2320', 4.4);
      D.poly(c, [0, -54, 48, -8, 0, -8]); D.fs(c, '#f2605a'); D.poly(c, [0, -8, 0, 46, -48, -8]); D.fs(c, '#4fb3c4'); D.poly(c, [0, -8, 48, -8, 0, 46]); D.fs(c, '#ffd45e');
      D.poly(c, [0, -54, 48, -8, 0, 46, -48, -8]); D.fs(c, null, '#5a2320', 4.4);
      c.beginPath(); c.moveTo(0, -54); c.lineTo(0, 46); c.moveTo(-48, -8); c.lineTo(48, -8); D.fs(c, null, 'rgba(90,35,32,.7)', 2.4);
      eyes(c, 2, -14, 11, 16, { line: '#5a2320' }); grin(c, 2, 4, 9);
    },
    /* armoured beetle in a lacquered kabuto */
    beetle(c, e, t) {
      for (const s of [-1, 0, 1]) { const k = Math.sin(t * 9 + s * 2) * 4; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(s * 20, -16); c.lineTo(s * 24 + q * 5 + k * q, -1); c.strokeStyle = '#1b2433'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); } }
      c.translate(0, Math.sin(t * 9) * 1.5);
      c.beginPath(); c.moveTo(-48, -12); c.bezierCurveTo(-50, -74, 34, -82, 40, -12); c.closePath(); c.lineJoin = 'round'; D.fs(c, lg(c, 0, -72, 0, -8, '#7fc0d8', '#2f7596', '#174258'), '#10202e', 4.4);
      c.beginPath(); c.moveTo(-6, -66); c.quadraticCurveTo(-14, -40, -8, -12); D.fs(c, null, '#10202e', 3.4);
      c.beginPath(); c.moveTo(-38, -34); c.quadraticCurveTo(-30, -58, -14, -62); D.fs(c, null, 'rgba(255,255,255,.65)', 5);
      for (const [x, y] of [[-28, -26], [16, -30], [4, -48]]) { D.ell(c, x, y, 5, 5); D.fs(c, '#ffd25a', '#7a4a08', 2); }
      D.ell(c, 34, -26, 21, 20); D.fs(c, '#34485c', '#10202e', 4);
      c.beginPath(); c.moveTo(24, -44); c.quadraticCurveTo(28, -76, 48, -84); c.quadraticCurveTo(40, -66, 46, -60); c.quadraticCurveTo(38, -56, 38, -43); c.closePath(); D.fs(c, '#ffd25a', '#7a4a08', 3);
      eyes(c, 37, -26, 7.4, 8.6, { line: '#10202e' });
    },
    /* mouse ninja */
    mouse(c, e, t) {
      const k = Math.sin(t * 16); c.translate(0, -Math.abs(k) * 7); c.rotate(0.12);
      c.beginPath(); c.moveTo(-24, -18); c.bezierCurveTo(-52, -10, -54, -40, -70, -34 + k * 6); D.fs(c, null, '#3b2638', 7); D.fs(c, null, '#e8a0ac', 3.6);
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, -12); c.lineTo(s * 12 + k * s * 13, 0); D.fs(c, null, '#231b38', 9); }
      D.ell(c, -3, -24, 25, 18, -0.12); D.fs(c, '#46407a', '#1d1836', 4);
      c.beginPath(); c.moveTo(-6, -58); c.quadraticCurveTo(-34, -54 + k * 4, -52, -70 + k * 7); c.lineTo(-46, -54 + k * 7); c.quadraticCurveTo(-28, -44, -8, -48); c.closePath(); c.lineJoin = 'round'; D.fs(c, '#ef4a4a', '#6e1420', 3);
      for (const s of [-1, 1]) { D.ell(c, 10 + s * 21, -73, 14, 14); D.fs(c, '#8f86a8', '#1d1836', 3.6); D.ell(c, 10 + s * 21, -72, 7.6, 7.6); D.fs(c, '#f4b3bd'); }
      D.ell(c, 10, -50, 30, 24); D.fs(c, rg(c, 0, -60, 38, '#6d64ad', '#46407a', '#332d5e'), '#1d1836', 4);
      D.rr(c, -12, -60, 47, 18, 9); D.fs(c, '#d8cfe6'); eyes(c, 13, -51, 7.6, 11.5, { line: '#1d1836' });
      D.rr(c, -19, -70, 58, 8, 4); D.fs(c, '#ef4a4a', '#6e1420', 2.4); D.ell(c, 10, -66, 5, 3.8); D.fs(c, '#ffe07a');
    },
    /* splitting dumpling */
    dumpling(c, e, t) {
      const q = Math.sin(t * 8) * 0.06; feet(c, t, 16, '#c98f56', '#6e4322'); c.scale(1 + q, 1 - q);
      c.beginPath(); c.moveTo(-46, -20); c.bezierCurveTo(-46, 4, 46, 4, 46, -20); c.bezierCurveTo(46, -50, 22, -62, 0, -64); c.bezierCurveTo(-22, -62, -46, -50, -46, -20); c.closePath(); D.fs(c, rg(c, -12, -42, 66, '#fffdf4', '#ffeccb', '#dfb582'), '#7a4a26', 4);
      c.beginPath(); c.moveTo(-34, -47); for (let i = 0; i < 5; i++) { const x = -34 + i * 13.6, h = [58, 69, 73, 69, 58][i]; c.quadraticCurveTo(x + 6.8, -h - 9, x + 13.6, [-59, -65, -65, -59, -47][i]); } c.quadraticCurveTo(0, -38, -34, -47); c.closePath(); c.lineJoin = 'round'; D.fs(c, '#fff8e6', '#7a4a26', 3.6);
      c.lineCap = 'round'; for (const [x, y, q2] of [[-20, -56, -26], [-7, -62, -9], [7, -62, 9], [20, -56, 26]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(q2, y + 8, q2, y + 13); D.fs(c, null, 'rgba(122,74,38,.6)', 2.6); }
      eyes(c, 2, -29, 9, 14, { line: '#5a3218' }); grin(c, 2, -14, 9); for (const s of [-1, 1]) { D.ell(c, s * 31, -19, 7, 4.6); D.fs(c, 'rgba(255,125,110,.55)'); }
    },
    mini(c, e, t) { ART.dumpling(c, e, t + 1); },
    /* healing wind chime */
    chime(c, e, t) {
      c.translate(0, -48 + Math.sin(t * 3) * 6); const w = Math.sin(t * 4) * 0.2;
      c.beginPath(); c.moveTo(0, 6); c.lineTo(Math.sin(w) * 34, 33); D.fs(c, null, '#3f6d74', 3);
      c.save(); c.translate(0, 8); c.rotate(-w); D.rr(c, -9, 20, 18, 32, 3); D.fs(c, '#ffd3e0', '#a34668', 3); FB.Icon.leaf(c, 0, 36, 7, '#ff8fb4', '#a34668'); c.restore();
      c.rotate(w * 0.4); D.ell(c, 0, -22, 38, 34); D.fs(c, rg(c, -12, -36, 50, 'rgba(255,255,255,.95)', 'rgba(170,240,226,.92)', 'rgba(84,186,180,.95)'), '#26646a', 4);
      c.beginPath(); c.moveTo(-31, -2); c.quadraticCurveTo(0, 11, 31, -2); D.fs(c, null, '#ff7f9d', 5.6);
      D.ell(c, -17, -38, 8, 4.4, -0.6); D.fs(c, '#fff'); D.rr(c, -6, -64, 12, 11, 4); D.fs(c, '#ffd25a', '#7a4a08', 2.6);
      eyes(c, 2, -24, 8, 13, { line: '#1e4f55', angry: false }); c.beginPath(); c.arc(2, -13, 5, 0.2, Math.PI - 0.2); D.fs(c, null, '#1e4f55', 2.6);
    },
    /* tea wisp: a curl of living steam in a cup */
    wisp(c, e, t) {
      const b = Math.sin(t * 4) * 4; c.translate(0, -10 + b); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-26, -26); c.bezierCurveTo(-44, -50, -30, -84, -4, -82); c.bezierCurveTo(4, -96 + b, 20, -92, 16, -80); c.bezierCurveTo(42, -76, 42, -46, 26, -26); c.closePath(); D.fs(c, rg(c, -8, -62, 50, '#ffffff', '#dff6e4', '#9fd8b4'), '#3f7a5a', 4);
      eyes(c, 3, -54, 9.4, 13, { line: '#2c5a44' }); grin(c, 3, -38, 8); for (const s of [-1, 1]) { D.ell(c, 3 + s * 25, -44, 5.4, 3.6); D.fs(c, 'rgba(255,140,140,.55)'); }
      c.beginPath(); c.moveTo(-34, -30); c.quadraticCurveTo(-30, 4, -12, 6); c.lineTo(12, 6); c.quadraticCurveTo(30, 4, 34, -30); c.quadraticCurveTo(0, -20, -34, -30); c.closePath(); D.fs(c, lg(c, -30, 0, 30, 0, '#fffaf0', '#dcd0bc'), '#5a4636', 4); c.beginPath(); c.moveTo(-29, -14); c.quadraticCurveTo(0, -5, 29, -14); D.fs(c, null, '#4a86c8', 4.4);
    },

    /* BOSS 1: clockwork tanuki */
    tanuki(c, e, t) {
      const wind = e.cast > 0, k = Math.sin(t * (e.haste > 0 ? 18 : 6));
      c.translate(wind ? Math.sin(t * 60) * 1.2 : 0, -Math.abs(k) * 3); feet(c, t, 19, '#6e4326', '#2f1a10', e.haste > 0 ? 18 : 6);
      c.save(); c.translate(-32, -44); c.rotate(-0.25); // key in the back
      const kr = t * (wind ? 14 : 2.2), ks = Math.cos(kr); D.rr(c, -16, -3, 18, 7, 2); D.fs(c, '#d8a028', '#6a4208', 2.6);
      for (const s of [-1, 1]) { D.ell(c, -19, s * 11 * ks, 6, 9 * Math.abs(ks) + 2); D.fs(c, '#ffd25a', '#6a4208', 3); } c.restore();
      c.beginPath(); c.moveTo(-26, -20); c.bezierCurveTo(-58, -14, -56, -46, -40, -44); c.bezierCurveTo(-34, -42, -30, -30, -24, -30); c.closePath(); D.fs(c, '#9a6236', '#2f1a10', 3); 
      D.ell(c, 0, -34, 36, 32); D.fs(c, rg(c, -10, -46, 52, '#d99a5c', '#b0713c', '#7a4722'), '#2f1a10', 3.4);
      D.ell(c, 3, -29, 25, 23); D.fs(c, '#ffeccb', '#a8794a', 2); // drum belly with rivets
      c.beginPath(); c.arc(3, -29, 13, t, t + 4.6); D.fs(c, null, '#d8893c', 4); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; D.ell(c, 3 + Math.cos(a) * 21, -29 + Math.sin(a) * 19, 1.9, 1.9); D.fs(c, '#d8a028'); }
      for (const s of [-1, 1]) { const a = Math.sin(t * 12 + s) * (e.phase === 2 ? 8 : 3); c.beginPath(); c.moveTo(s * 30, -46); c.quadraticCurveTo(s * 47, -40, s * 34 + 3, -26 + a); D.fs(c, null, '#2f1a10', 14); D.fs(c, null, '#8a5530', 9.5); }
      for (const s of [-1, 1]) { D.ell(c, 2 + s * 23, -92, 9.5, 10); D.fs(c, '#8a5530', '#2f1a10', 3); D.ell(c, 2 + s * 23, -91, 4.6, 5); D.fs(c, '#3a2214'); }
      D.ell(c, 2, -75, 34, 24); D.fs(c, rg(c, -8, -86, 48, '#e6ad6e', '#bb7c44', '#8a5530'), '#2f1a10', 3.4);
      for (const s of [-1, 1]) { D.ell(c, 4 + s * 16, -72, 12.5, 9.5, s * 0.5); D.fs(c, '#4a2c1c'); }
      eyes(c, 5, -74, 7, 14, { line: '#1e100a', iris: e.phase === 2 ? '#d8301c' : '#2a1a14' }); D.ell(c, 5, -63, 10, 7.4); D.fs(c, '#ffeccb', '#8a5530', 1.6); D.ell(c, 6, -66, 4.4, 3.2); D.fs(c, '#2a1410');
      c.save(); c.translate(2, -96); c.rotate(0.12); c.beginPath(); c.ellipse(0, 0, 27, 7, 0, Math.PI, TAU); c.quadraticCurveTo(12, -20, 0, -21); c.quadraticCurveTo(-12, -20, -27, 0); c.closePath(); D.fs(c, '#e8c474', '#6a4208', 3); c.restore();
    },
    /* BOSS 2: paper-lantern dragon; body segments trail behind along the path */
    dragon(c, e, t, o) {
      const lit = e.shield > 0, seg = o && o.trail;
      if (seg) return;
      c.translate(0, -30 + Math.sin(t * 3) * 4);
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 13, -34); c.quadraticCurveTo(s * 20, -62, s * 38, -66); c.moveTo(s * 21, -53); c.lineTo(s * 21 + 2, -68); D.fs(c, null, '#7a4208', 9); D.fs(c, null, '#ffd25a', 5); }
      c.beginPath(); for (let i = 0; i <= 14; i++) { const a = Math.PI * 0.86 + (i / 14) * Math.PI * 1.28, r = i % 2 ? 49 : 36; c.lineTo(Math.cos(a) * r, -8 + Math.sin(a) * r * 0.9); } c.closePath(); c.lineJoin = 'round'; D.fs(c, '#ff9a34', '#7a2c0c', 3.4);
      D.ell(c, 0, -8, 36, 32); D.fs(c, rg(c, 0, 0, 44, lit ? '#fff7b8' : '#ffd98a', '#f4553c', '#b8242c'), '#5e1016', 3.6);
      c.strokeStyle = 'rgba(94,16,22,.45)'; c.lineWidth = 2; for (const x of [-20, -7, 7, 20]) { c.beginPath(); c.ellipse(0, -8, Math.abs(x) + 2, 31, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2, x < 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); }
      eyes(c, 3, -15, 9.4, 15, { line: '#4a0c12', white: '#fffbe0', iris: '#5e1016' });
      D.ell(c, 5, 9, 25, 15); D.fs(c, '#ffb648', '#7a2c0c', 3.2); for (const s of [-1, 1]) { D.ell(c, 5 + s * 9, 2.4, 3, 2.2); D.fs(c, '#7a2c0c'); }
      c.beginPath(); c.moveTo(-13, 11); c.quadraticCurveTo(5, 22, 23, 11); D.fs(c, null, '#7a2c0c', 3); for (const x of [-6, 14]) { D.poly(c, [x, 13, x + 6, 15, x + 3, 21]); D.fs(c, '#fff', '#7a2c0c', 1.2); }
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(5 + s * 20, 8); c.bezierCurveTo(5 + s * 40, 2, s * 42, 22 + Math.sin(t * 5 + s) * 7, s * 60, 12 + Math.sin(t * 5 + s) * 9); D.fs(c, null, '#ffd25a', 3.6); }
    },
    /* BOSS 3: giant celadon teapot golem */
    golem(c, e, t) {
      const st = Math.sin(t * 4), hot = e.cast > 0, p2 = e.phase === 2;
      for (const s of [-1, 1]) { const k = Math.max(0, Math.sin(t * 4 + (s > 0 ? Math.PI : 0))); D.rr(c, s * 20 - 13, -16 - k * 7, 26, 18, 7); D.fs(c, '#6d7780', '#252c33', 3.4); D.rr(c, s * 20 - 9, -14 - k * 7, 12, 4, 2); D.fs(c, 'rgba(255,255,255,.35)'); }
      c.rotate(st * 0.035); if (hot) c.translate(Math.sin(t * 70) * 1.5, 0);
      c.beginPath(); c.arc(-39, -46, 17, 1.0, 5.3); D.fs(c, null, '#17403c', 13); D.fs(c, null, '#5cb8a8', 8);
      c.beginPath(); c.moveTo(32, -32); c.quadraticCurveTo(52, -34, 54, -64); c.lineTo(67, -66); c.quadraticCurveTo(66, -22, 34, -14); c.closePath(); c.lineJoin = 'round'; D.fs(c, '#4aa596', '#17403c', 3.6); D.ell(c, 60.5, -65, 7.6, 3.6); D.fs(c, '#17403c');
      D.ell(c, 0, -44, 43, 36); D.fs(c, rg(c, -14, -60, 66, '#c4f5e2', hot ? '#e58a6a' : '#58b7a6', '#256f68'), '#17403c', 3.8);
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.4; for (const x of [-24, 0, 24]) { c.beginPath(); c.arc(x, -21, 9, Math.PI, TAU); c.stroke(); c.beginPath(); c.arc(x, -21, 4.6, Math.PI, TAU); c.stroke(); }
      c.beginPath(); c.ellipse(-4, -46, 34, 28, 0, Math.PI * 1.08, Math.PI * 1.45); D.fs(c, null, 'rgba(255,255,255,.75)', 4.4);
      if (p2) { c.beginPath(); c.moveTo(-31, -56); c.lineTo(-20, -48); c.lineTo(-25, -39); c.lineTo(-13, -33); c.moveTo(29, -60); c.lineTo(21, -52); c.lineTo(28, -44); D.fs(c, null, '#17403c', 2.8); }
      c.save(); if (p2) { c.translate(-10, -13 - Math.abs(Math.sin(t * 9)) * 9); c.rotate(-0.4 + Math.sin(t * 9) * 0.14); } else c.translate(0, hot ? -3 - Math.abs(Math.sin(t * 40)) * 3 : 0);
      c.beginPath(); c.moveTo(-26, -74); c.quadraticCurveTo(0, -98, 26, -74); c.quadraticCurveTo(0, -66, -26, -74); c.closePath(); D.fs(c, '#7fd0bd', '#17403c', 3.4); D.ell(c, 0, -91, 7, 6.4); D.fs(c, '#ffd25a', '#7a4a08', 2.8); c.restore();
      D.ell(c, 4, -45, 29, 15); D.fs(c, '#173b3a'); for (const s of [-1, 1]) { D.ell(c, 4 + s * 13, -46, 7.4, 6.6); D.fs(c, p2 || hot ? '#ff8a3c' : '#ffe27a'); D.ell(c, 4 + s * 13 + 1, -46, 3, 3.8); D.fs(c, '#5e2408'); D.ell(c, 4 + s * 13 - 2, -48.6, 1.9, 1.9); D.fs(c, '#fff'); c.beginPath(); c.moveTo(4 + s * 4, -51); c.lineTo(4 + s * 22, -58); D.fs(c, null, '#173b3a', 5.4); }
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 37, -32); c.quadraticCurveTo(s * 53, -20, s * 43, -8 + st * 5 * s); D.fs(c, null, '#252c33', 13); D.fs(c, null, '#8b959e', 8.4); }
    },
    /* BOSS 4: shadow shogun */
    shogun(c, e, t) {
      const cast = e.cast > 0, bob = Math.sin(t * 2.6) * 3; c.translate(0, bob - 5);
      c.beginPath(); c.moveTo(-32, -58); for (let i = 0; i <= 8; i++) c.lineTo(-46 + i * 11.5, (i % 2 ? 5 : -7) + Math.sin(t * 6 + i) * 4); c.lineTo(32, -58); c.closePath(); c.lineJoin = 'round'; D.fs(c, lg(c, 0, -60, 0, 6, '#4b3589', '#2b1d57', 'rgba(60,30,120,.25)'), '#160d2e', 3.2);
      for (let i = 0; i < 3; i++) { D.rr(c, -25 + i * 2, -47 + i * 12, 50 - i * 4, 10.5, 3); D.fs(c, i % 2 ? '#c93044' : '#e24a55', '#3c0c1c', 2.6); c.fillStyle = '#ffd25a'; for (let q = 0; q < 4; q++) { D.ell(c, -16 + q * 11, -41.6 + i * 12, 1.8, 1.8); c.fill(); } }
      for (const s of [-1, 1]) { c.save(); c.translate(s * 33, -55); c.rotate(s * 0.32); for (let i = 2; i >= 0; i--) { D.rr(c, -13, -7 + i * 7.4, 26, 9.6, 3); D.fs(c, i % 2 ? '#c93044' : '#e24a55', '#3c0c1c', 2.4); } c.restore(); }
      c.save(); c.translate(39, -33); c.rotate(cast ? -1.9 + (0.8 - e.cast) * 0.6 : 0.42 + Math.sin(t * 2.6) * 0.08); D.poly(c, [-2.6, 2, 2.6, 2, 3.6, -52, 0, -62, -2.8, -52]); D.fs(c, lg(c, -3, 0, 3, 0, '#f4faff', '#a4b8e8'), '#2a2450', 2.2); D.rr(c, -8, 1, 16, 5, 2); D.fs(c, '#ffd25a', '#7a4a08', 2); D.rr(c, -3, 5, 6, 14, 2); D.fs(c, '#3b2a63', '#160d2e', 2); c.restore();
      D.ell(c, 38, -31, 7, 7); D.fs(c, '#4b3589', '#160d2e', 2.6); D.ell(c, -39, -34, 7, 7); D.fs(c, '#4b3589', '#160d2e', 2.6);
      c.beginPath(); c.moveTo(-34, -66); c.quadraticCurveTo(-40, -92, 0, -96); c.quadraticCurveTo(40, -92, 34, -66); c.lineTo(42, -58); c.quadraticCurveTo(0, -72, -42, -58); c.closePath(); 
      D.ell(c, 0, -69, 27, 21); D.fs(c, rg(c, 0, -66, 32, '#3b2a63', '#1c1236'), '#160d2e', 3);
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, -65); c.quadraticCurveTo(s * 13, -76, s * 21, -72); c.quadraticCurveTo(s * 15, -61, s * 4, -65); c.closePath(); D.fs(c, e.phase >= 4 ? '#ff5a4a' : '#ffe56a'); D.ell(c, s * 12, -68, 2.4, 3.2); D.fs(c, '#2a1236'); D.ell(c, s * 10.6, -70, 1.4, 1.4); D.fs(c, '#fff'); }
      c.beginPath(); c.moveTo(-14, -56); c.quadraticCurveTo(0, -49, 14, -56); c.quadraticCurveTo(0, -40, -14, -56); c.closePath(); D.fs(c, '#d8cfe6', '#160d2e', 2);
      c.beginPath(); c.moveTo(-37, -72); c.quadraticCurveTo(-36, -101, 0, -103); c.quadraticCurveTo(36, -101, 37, -72); c.quadraticCurveTo(0, -88, -37, -72); c.closePath(); D.fs(c, lg(c, 0, -103, 0, -74, '#6a50b4', '#33225f'), '#160d2e', 3.2);
      c.beginPath(); c.moveTo(-6, -92); c.bezierCurveTo(-38, -100, -40, -122, -32, -130); c.bezierCurveTo(-30, -112, -16, -106, 0, -101); c.bezierCurveTo(16, -106, 30, -112, 32, -130); c.bezierCurveTo(40, -122, 38, -100, 6, -92); c.closePath(); D.fs(c, '#ffd25a', '#7a4a08', 3); D.ell(c, 0, -94, 7, 7); D.fs(c, '#ff5a4a', '#5e1016', 2.6);
    },
    /* SECRET BOSS: the Tea-Master, an ancient spirit who lives in the steam of the first kettle */
    teamaster(c, e, t) {
      const sit = e.sit > 0, dizzy = e.dizzy > 0, pour = e.cast > 0, bob = Math.sin(t * 2) * 3, late = e.phase >= 4; c.lineJoin = 'round';
      for (let i = 0; i < 8; i++) { const a = t * (sit ? 1.6 : 0.6) + (i * TAU) / 8, q = Math.sin(a); if (q < 0) { FB.Icon.leaf(c, Math.cos(a) * 56, -58 + q * 16, 7, '#8fd05a', '#2f6420'); } }
      // steam body instead of legs
      for (const [x, y, r, k] of [[-22, -6, 15, 0], [20, -6, 16, 1.4], [0, -4, 19, 2.6], [-34, -13, 9, 3.4], [34, -12, 10, 4.6]]) { D.ell(c, x + Math.sin(t * 2 + k) * 4, y, r, r * 0.72); D.fs(c, '#f4fff4', '#7fb894', 2); }
      c.translate(0, bob - 6 + (sit ? 7 : 0)); if (dizzy) c.rotate(Math.sin(t * 5) * 0.09);
      // robe
      c.beginPath(); c.moveTo(-20, -62); c.bezierCurveTo(-46, -48, -48, -22, -42, -4); c.quadraticCurveTo(-21, 5, 0, -1); c.quadraticCurveTo(21, 5, 42, -4); c.bezierCurveTo(48, -22, 46, -48, 20, -62); c.closePath(); D.fs(c, lg(c, 0, -62, 0, 0, '#4f9a5e', '#2f7048', '#1d4a34'), '#10301f', 3.4);
      c.beginPath(); c.moveTo(-41, -10); c.quadraticCurveTo(-21, -1, 0, -7); c.quadraticCurveTo(21, -1, 41, -10); D.fs(c, null, '#ffd25a', 3.6); c.beginPath(); c.moveTo(-15, -60); c.lineTo(2, -34); c.lineTo(17, -60); D.fs(c, '#fff6de', '#ffd25a', 3); D.rr(c, -26, -34, 52, 9, 4); D.fs(c, '#c23a34', '#5e1410', 2.4); D.ell(c, 0, -29.5, 6.4, 6.4); D.fs(c, '#ffd25a', '#7a4a08', 2); FB.Icon.leaf(c, 0, -29.5, 4, '#5a9a3c', '#2f6420');
      // left hand: bamboo whisk, right hand: bowl of tea (or a pouring kettle)
      const wa = sit ? Math.sin(t * 16) * 0.3 : Math.sin(t * 2) * 0.12; c.save(); c.translate(-43, -38); c.rotate(-0.4 + wa); D.rr(c, -3.6, -4, 7.2, 14, 2.4); D.fs(c, '#d8b060', '#6a4a14', 2); c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(0, -4); c.quadraticCurveTo(i * 3.4, -14, i * 2.3, -23); } D.fs(c, null, '#6a4a14', 3.4); D.fs(c, null, '#f4dc9a', 1.8); c.restore();
      c.save(); c.translate(43, -40); if (pour) { c.rotate(0.5 + Math.sin(t * 20) * 0.05); D.ell(c, 0, -10, 17, 14); D.fs(c, '#4a4e5a', '#1d2028', 3); c.beginPath(); c.moveTo(14, -12); c.lineTo(28, -20); c.lineTo(30, -15); c.lineTo(15, -4); c.closePath(); D.fs(c, '#4a4e5a', '#1d2028', 2.4); c.beginPath(); c.arc(0, -22, 12, Math.PI, TAU); D.fs(c, null, '#8a5a2a', 3.6); D.ell(c, 0, -24, 7, 3); D.fs(c, '#6a6e7c', '#1d2028', 2); D.ell(c, 33, -14, 6 + Math.sin(t * 20) * 2, 5); D.fs(c, 'rgba(255,255,255,.8)'); }
      else { c.beginPath(); c.moveTo(-14, -14); c.quadraticCurveTo(-12, 3, 0, 3); c.quadraticCurveTo(12, 3, 14, -14); c.closePath(); D.fs(c, '#2c3444', '#12161f', 2.8); D.ell(c, 0, -14, 14, 4.4); D.fs(c, '#a4d04e', '#12161f', 2.2); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, -20); c.quadraticCurveTo(s * 9, -27 - bob, s * 3, -34); D.fs(c, null, 'rgba(255,255,255,.9)', 3); } } c.restore();
      for (const s of [-1, 1]) { D.ell(c, s * 40, -36, 9, 8); D.fs(c, '#e2f6dc', '#3f7a5a', 2.6); c.beginPath(); c.moveTo(s * 22, -56); c.quadraticCurveTo(s * 46, -54, s * 47, -38); c.quadraticCurveTo(s * 38, -26, s * 27, -32); c.closePath(); D.fs(c, '#3f8a55', '#10301f', 2.8); c.beginPath(); c.moveTo(s * 46, -40); c.quadraticCurveTo(s * 38, -28, s * 28, -33); D.fs(c, null, '#ffd25a', 2.6); }
      // face, brows, beard
      D.ell(c, 0, -76, 27, 23); D.fs(c, rg(c, -8, -86, 36, '#ffffff', '#e2f6dc', '#aedcb4'), '#3f7a5a', 3);
      for (const s of [-1, 1]) { D.ell(c, s * 17, -69, 5.4, 3.6); D.fs(c, 'rgba(255,140,140,.5)'); if (dizzy) { c.beginPath(); for (let i = 0; i < 14; i++) c.lineTo(s * 10 + Math.cos(i * 0.9 + t * 8) * i * 0.42, -77 + Math.sin(i * 0.9 + t * 8) * i * 0.42); D.fs(c, null, '#24483a', 2); } else if (sit) { c.beginPath(); c.arc(s * 10.5, -79, 5.6, 0.25, Math.PI - 0.25); D.fs(c, null, '#24483a', 3); } else { D.ell(c, s * 10.5, -77, 5.8, 6.6); D.fs(c, late ? '#ffe45a' : '#fff', '#24483a', 1.8); D.ell(c, s * 10.5 + 1, -76.4, 3.4, 4.2); D.fs(c, late ? '#c2300c' : '#2c5a2e'); D.ell(c, s * 10.5 - 0.6, -78.6, 1.6, 1.8); D.fs(c, '#fff'); } }
      c.beginPath(); c.moveTo(-15, -66); c.bezierCurveTo(-22, -46, -10, -30 + bob, 2, -22 + Math.sin(t * 2.4) * 3); c.bezierCurveTo(12, -32, 22, -46, 15, -66); c.quadraticCurveTo(7, -61, 0, -66); c.quadraticCurveTo(-7, -61, -15, -66); c.closePath(); D.fs(c, '#ffffff', '#8fb8a4', 2.6); for (const x of [-7, 0, 7]) { c.beginPath(); c.moveTo(x, -58); c.quadraticCurveTo(x * 0.9 + 2, -44, x * 0.4 + 1, -33); D.fs(c, null, 'rgba(143,184,164,.6)', 1.8); }
      D.ell(c, 0, -67.6, 4.4, 3); D.fs(c, '#9fd0a8', '#3f7a5a', 1.4); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 3, -84); c.quadraticCurveTo(s * 16, -92, s * 25, -82); c.quadraticCurveTo(s * 34, -72 + bob * 0.5, s * 31, -60); D.fs(c, null, '#8fb8a4', 7); D.fs(c, null, '#ffffff', 4.4); }
      // kettle-lid hat with a golden finial
      c.beginPath(); c.moveTo(-41, -87); c.quadraticCurveTo(-24, -115, 0, -117); c.quadraticCurveTo(24, -115, 41, -87); c.quadraticCurveTo(0, -101, -41, -87); c.closePath(); D.fs(c, lg(c, -40, -110, 40, -88, '#8a92a4', '#4a5062', '#2c3040'), '#161a24', 3.2); for (let i = -2; i <= 2; i++) { D.ell(c, i * 11, -101 - (4 - i * i) * 1.7, 2.4, 2.4); D.fs(c, '#aab2c4'); } c.beginPath(); c.moveTo(-41, -87); c.quadraticCurveTo(0, -101, 41, -87); D.fs(c, null, '#ffd25a', 3.6); D.ell(c, 0, -121, 7.4, 6.6); D.fs(c, '#ffd25a', '#7a4a08', 2.6);
      for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; c.globalAlpha = 0.75 * Math.sin(k * Math.PI); D.ell(c, Math.sin(k * 6 + i) * 8, -128 - k * 22, 6 + k * 6, 5 + k * 5); D.fs(c, '#fff'); } c.globalAlpha = 1;
      for (let i = 0; i < 8; i++) { const a = t * (sit ? 1.6 : 0.6) + (i * TAU) / 8, q = Math.sin(a); if (q >= 0) FB.Icon.leaf(c, Math.cos(a) * 56, -52 + q * 16, 8.4, '#a9e27a', '#2f6420'); }
    },
  };
  FB.ENEMY_ART = ART;

  /** px = pixels per world tile */
  FB.drawEnemy = (c, e, x, y, px, dir, o) => {
    o = o || {};
    const k = (px * (e.size || 1)) / 100, t = e.t || 0, fly = (e.fly || 0) * px * 0.55;
    if (o.shadow !== false) D.softShadow(c, x, y, px * (e.size || 1) * 0.36, px * (e.size || 1) * 0.14, e.fly ? 0.26 : 0.4);
    c.save(); c.translate(x, y - fly);
    if (e.hidden > 0) c.globalAlpha = 0.25 + 0.2 * Math.sin(t * 40);
    const hit = e.hitT < 0.13 ? 1 - e.hitT / 0.13 : 0;
    c.scale(k * dir * (1 + hit * 0.12), k * (1 - hit * 0.12));
    c.save(); ART[e.type](c, e, t); c.restore();
    if (hit > 0.25 && !o.icon) { c.globalAlpha = hit * (e.boss ? 0.14 : 0.5); c.fillStyle = '#fff'; D.ell(c, 0, -42, 40, 40); /* a boss is hit all the time; a full flash would wash him out */ c.fill(); c.globalAlpha = 1; }
    if (e.slowT > 0) { // frost wax shell
      c.globalAlpha = e.boss ? 0.13 : 0.34; D.ell(c, 0, -36, 46, 42); D.fs(c, '#a8e4ff'); c.globalAlpha = 0.95; c.strokeStyle = '#eafaff'; c.lineWidth = 4; c.lineCap = 'round';
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 34, -4); c.lineTo(s * 40, -17); c.moveTo(s * 22, -1); c.lineTo(s * 24, -11); c.stroke(); } c.globalAlpha = 1;
    }
    if (e.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + (i * TAU) / 3; D.star(c, Math.cos(a) * 30, -92 + Math.sin(a) * 8, 8, 0.45); D.fs(c, '#ffd84a', '#8a5200', 1.6); }
    if (e.shield > 0) { D.ell(c, 0, -46, 62, 62); D.fs(c, e.sit > 0 ? 'rgba(230,255,235,.42)' : 'rgba(255,226,110,.2)', `rgba(255,240,170,${0.6 + 0.3 * Math.sin(t * 6)})`, 4); for (let i = 0; i < 6; i++) { const a = t * 1.4 + (i * TAU) / 6; D.ell(c, Math.cos(a) * 62, -46 + Math.sin(a) * 62, 6, 7.6); D.fs(c, '#ffb03c', '#a4380c', 2); } }
    c.restore();
  };
  /** Lantern body segment for the dragon. */
  FB.drawDragonSeg = (c, x, y, px, i, t, lit) => {
    const r = px * (0.36 - i * 0.026), yy = y - px * 0.52 + Math.sin(t * 3 - i * 0.8) * px * 0.07;
    D.softShadow(c, x, y, r * 0.9, r * 0.4, 0.3);
    D.ell(c, x, yy, r, r * 0.88); D.fs(c, lit ? '#ffe28a' : i % 2 ? '#ffae48' : '#f2553e', '#5e1016', px * 0.035);
    D.ell(c, x, yy, r * 0.5, r * 0.85); D.fs(c, null, 'rgba(94,16,22,.4)', px * 0.022);
    D.ell(c, x, yy + r * 0.1, r * 0.45, r * 0.36); D.fs(c, 'rgba(255,248,190,.6)');
    D.poly(c, [x - r * 0.2, yy - r * 0.8, x, yy - r * 1.36, x + r * 0.2, yy - r * 0.8]); c.lineJoin = 'round'; D.fs(c, '#ffd25a', '#7a4208', px * 0.022);
  };
  const cache = {};
  FB.enemySprite = (type, px) => {
    const key = type + Math.round(px); if (cache[key]) return cache[key];
    const k = D.canvas(px, px), c = k.getContext('2d'), s = FB.ENEMIES[type], big = s.boss;
    const f = type === 'teamaster' ? 0.64 : big ? 0.72 : type === 'mini' ? 0.62 : type === 'kite' ? 0.84 : 0.92;
    const e = { type, size: 1, t: 0.4, phase: 1, hitT: 9 };
    FB.drawEnemy(c, e, px * (type === 'mouse' ? 0.56 : 0.48), px * (type === 'chime' || type === 'kite' ? 0.94 : big ? 0.93 : 0.92), px * f, 1, { shadow: false, icon: true });
    return (cache[key] = k);
  };
  /** Afterimage of an enemy standing at (x, y): the cached portrait at the size drawEnemy() would use. */
  FB.enemyGhost = (c, e, x, y, px, dir, a) => {
    const T = e.type, big = e.boss, z = px * (e.size || 1), f = T === 'teamaster' ? 0.64 : big ? 0.72 : T === 'mini' ? 0.62 : T === 'kite' ? 0.84 : 0.92, W = z / f, k = FB.enemySprite(T, Math.max(48, Math.round(W / 24) * 24)); // rounded, so a resize never fills the cache with near-duplicates
    c.save(); c.globalAlpha = a; c.translate(x, y - (e.fly || 0) * px * 0.55); c.scale(dir || 1, 1); c.drawImage(k, -W * (T === 'mouse' ? 0.56 : 0.48), -W * (T === 'chime' || T === 'kite' ? 0.94 : big ? 0.93 : 0.92), W, W); c.restore();
  };
})();
