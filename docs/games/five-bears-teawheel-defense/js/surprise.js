/* surprise.js - everything secret and festive: the Golden Teapot, the wave visitors, NG+ scenery and the Five-Bear Tea Party finale.
   Rules live in combat.js; this file only draws. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, I = FB.Icon, TAU = FB.TAU, { lerp, clamp } = FB, INK = '#4a2412';

  /** Round teapot, centred, r = half width. tilt pours to the left. */
  FB.drawTeapot = (c, x, y, r, tilt, gold) => {
    const A = gold ? ['#fff6b8', '#ffc92e', '#c97a08', '#7a4208'] : ['#f2fff8', '#8fd0bc', '#4c9384', '#24564c'];
    c.save(); c.translate(x, y); c.rotate(-(tilt || 0)); c.lineJoin = c.lineCap = 'round';
    c.beginPath(); c.arc(r * 0.78, -r * 0.02, r * 0.4, -1.5, 1.5); D.fs(c, null, A[3], r * 0.24); D.fs(c, null, A[1], r * 0.13);
    c.beginPath(); c.moveTo(-r * 0.5, r * 0.22); c.quadraticCurveTo(-r * 0.98, r * 0.12, -r * 1.12, -r * 0.42); c.lineTo(-r * 0.92, -r * 0.5); c.quadraticCurveTo(-r * 0.78, -r * 0.16, -r * 0.42, -r * 0.18); c.closePath(); D.fs(c, A[1], A[3], r * 0.09);
    const g = c.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.05, 0, 0, r * 0.95); g.addColorStop(0, A[0]); g.addColorStop(0.5, A[1]); g.addColorStop(1, A[2]);
    D.ell(c, 0, r * 0.08, r * 0.76, r * 0.62); D.fs(c, g, A[3], r * 0.1); D.ell(c, 0, -r * 0.46, r * 0.42, r * 0.13); D.fs(c, A[1], A[3], r * 0.08); D.ell(c, 0, -r * 0.64, r * 0.12, r * 0.12); D.fs(c, A[0], A[3], r * 0.07);
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.22, r * 0.1, r * 0.09, Math.PI * 1.1, Math.PI * 1.9); D.fs(c, null, A[3], r * 0.07); D.ell(c, s * r * 0.38, r * 0.24, r * 0.1, r * 0.06); D.fs(c, 'rgba(255,120,120,.55)'); }
    c.beginPath(); c.arc(0, r * 0.16, r * 0.1, 0.2, Math.PI - 0.2); D.fs(c, null, A[3], r * 0.06); D.ell(c, -r * 0.34, -r * 0.14, r * 0.17, r * 0.09, -0.6); D.fs(c, 'rgba(255,255,255,.85)');
    c.restore();
  };

  /** The wandering tea spirit: a glowing drop of tea with a sprout on its head, hugging a coin. */
  function spirit(c, x, y, r, t) {
    const g = c.createRadialGradient(x, y, 0, x, y, r * 2.5); g.addColorStop(0, 'rgba(255,240,150,.75)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.fillRect(x - r * 2.5, y - r * 2.5, r * 5, r * 5);
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3) * 0.12); const w = 1 + Math.sin(t * 6) * 0.05; c.scale(w, 2 - w); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, -r * 1.05); c.bezierCurveTo(r * 0.5, -r * 0.75, r, -r * 0.2, r * 0.92, r * 0.32); c.bezierCurveTo(r * 0.8, r, r * 0.3, r * 0.85, 0, r * 0.95); c.bezierCurveTo(-r * 0.3, r * 0.85, -r * 0.8, r, -r * 0.92, r * 0.32); c.bezierCurveTo(-r, -r * 0.2, -r * 0.5, -r * 0.75, 0, -r * 1.05);
    D.fs(c, '#eaffb8', '#5f8f2c', r * 0.12); D.ell(c, -r * 0.36, -r * 0.3, r * 0.2, r * 0.12, -0.7); D.fs(c, '#fff');
    I.leaf(c, r * 0.24, -r * 1.12, r * 0.36, '#8fd650', '#3f7a24'); I.leaf(c, -r * 0.16, -r * 1.16, r * 0.26, '#b4e874', '#3f7a24');
    const wink = Math.sin(t * 1.7) > 0.86; for (const s of [-1, 1]) { if (wink && s > 0) { c.beginPath(); c.arc(s * r * 0.34, 0, r * 0.13, Math.PI, TAU); D.fs(c, null, '#3a2a14', r * 0.09); } else { D.ell(c, s * r * 0.34, -r * 0.02, r * 0.14, r * 0.18); D.fs(c, '#3a2a14'); D.ell(c, s * r * 0.34 - r * 0.04, -r * 0.09, r * 0.055, r * 0.06); D.fs(c, '#fff'); } D.ell(c, s * r * 0.56, r * 0.2, r * 0.14, r * 0.08); D.fs(c, 'rgba(255,130,140,.65)'); }
    c.beginPath(); c.arc(0, r * 0.1, r * 0.13, 0.15, Math.PI - 0.15); D.fs(c, null, '#3a2a14', r * 0.08); c.restore(); I.coin(c, x, y + r * 0.66, r * 0.36);
  }
  /** Old tea pedlar tortoise, facing right. */
  function tortoise(c, x, y, r, t) {
    const st = Math.sin(t * 5); D.softShadow(c, x, y, r * 1.2, r * 0.22, 0.4); c.save(); c.translate(x, y - Math.abs(st) * r * 0.05); c.lineJoin = c.lineCap = 'round';
    for (const [q, k] of [[-0.55, st], [0.5, -st]]) { D.ell(c, q * r + k * r * 0.12, -r * 0.12, r * 0.22, r * 0.15); D.fs(c, '#a9c46a', '#4f6a24', r * 0.07); }
    c.beginPath(); c.moveTo(r * 0.62, -r * 0.4); c.quadraticCurveTo(r * 0.95, -r * 0.42, r * 1.0, -r * 0.72); D.fs(c, null, '#4f6a24', r * 0.4); D.fs(c, null, '#b8d27a', r * 0.28);
    D.ell(c, r * 1.12, -r * 0.86, r * 0.32, r * 0.28); D.fs(c, '#b8d27a', '#4f6a24', r * 0.08); c.beginPath(); c.arc(r * 1.2, -r * 0.88, r * 0.08, Math.PI, TAU); D.fs(c, null, '#3a2a14', r * 0.06); D.ell(c, r * 1.1, -r * 0.72, r * 0.08, r * 0.05); D.fs(c, 'rgba(255,120,120,.6)'); c.beginPath(); c.arc(r * 1.27, -r * 0.76, r * 0.09, 0.2, 2); D.fs(c, null, '#3a2a14', r * 0.05);
    c.beginPath(); c.moveTo(-r * 0.9, -r * 0.26); c.bezierCurveTo(-r * 0.86, -r * 1.25, r * 0.68, -r * 1.25, r * 0.76, -r * 0.26); c.closePath(); D.fs(c, '#8a5a34', '#4a2c14', r * 0.09); for (const q of [-0.48, -0.04, 0.4]) { D.ell(c, q * r, -r * 0.6, r * 0.17, r * 0.19); D.fs(c, '#c08a50', '#5d3a1a', r * 0.05); } c.beginPath(); c.moveTo(-r * 0.92, -r * 0.26); c.lineTo(r * 0.78, -r * 0.26); D.fs(c, null, '#e8c88a', r * 0.13);
    c.restore(); FB.drawTeapot(c, x - r * 0.08, y - r * 1.34 - Math.abs(st) * r * 0.08, r * 0.42, Math.sin(t * 2.5) * 0.08, false);
  }
  function koi(c, x, y, r, a) {
    c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-r * 0.8, 0); c.quadraticCurveTo(-r * 1.3, -r * 0.7, -r * 1.7, -r * 0.55); c.quadraticCurveTo(-r * 1.35, 0, -r * 1.7, r * 0.55); c.quadraticCurveTo(-r * 1.3, r * 0.7, -r * 0.8, 0); D.fs(c, '#ffdf7a', '#b86a08', r * 0.08);
    c.beginPath(); c.moveTo(-r * 0.2, -r * 0.4); c.quadraticCurveTo(0, -r * 0.95, r * 0.4, -r * 0.34); D.fs(c, '#ffdf7a', '#b86a08', r * 0.08); D.ell(c, 0, 0, r, r * 0.46); D.fs(c, '#ffc52e', '#b86a08', r * 0.09); D.ell(c, 0, r * 0.16, r * 0.8, r * 0.24); D.fs(c, '#fff3c4'); for (const q of [-0.45, -0.1, 0.22]) { c.beginPath(); c.arc(q * r, -r * 0.06, r * 0.16, -1.2, 1.2); D.fs(c, null, '#e8901a', r * 0.06); }
    D.ell(c, r * 0.64, -r * 0.08, r * 0.1, r * 0.12); D.fs(c, '#2a1a10'); D.ell(c, r * 0.66, -r * 0.12, r * 0.04, r * 0.04); D.fs(c, '#fff'); D.ell(c, r * 0.5, r * 0.12, r * 0.1, r * 0.06); D.fs(c, 'rgba(255,110,110,.7)'); c.restore();
  }

  /** Where the spirit is on screen (portrait keeps it clear of the Family Bond strip). */
  FB.spiritAt = (sim, L) => { const p = sim.spiritPos(), q = L.project(p.x, p.y + (L.portrait ? 0.42 : 0)); return { x: q.x, y: q.y - L.u * 0.12 }; };

  /** World-layer drawing of the running surprise. */
  FB.drawSurprise = (view, c) => {
    const sim = view.g.sim, e = sim.event, L = view.L, u = L.u, t = view.t; if (!e) return;
    const k = e.t / e.T, fade = Math.min(1, e.t * 3, (e.T - e.t) * 3); c.globalAlpha = clamp(fade, 0, 1);
    if (e.kind === 'spirit') {
      const p = FB.spiritAt(sim, L), q = (t * 1.1) % 1; D.ell(c, p.x, p.y, u * (0.3 + q * 0.36), u * (0.3 + q * 0.36)); c.globalAlpha *= 1 - q; D.fs(c, null, '#fff', 3); c.globalAlpha = clamp(fade, 0, 1);
      spirit(c, p.x, p.y, u * 0.27, t); I.hand(c, p.x + u * 0.16, p.y + u * (0.3 + 0.09 * Math.abs(Math.sin(t * 4))), u * 0.16);
      if (Math.random() < 0.35) view.fx.add({ kind: 'spark', x: p.x + FB.rand(-0.3, 0.3) * u, y: p.y + FB.rand(-0.2, 0.3) * u, vy: 18, size: 6 * L.s, life: 0.6, col: '#fff3a0' });
    } else if (e.kind === 'tortoise') { const p = L.project(1.6 + k * 8, L.portrait ? 7.2 : 7.45); tortoise(c, p.x, p.y + u * 0.12, u * (L.portrait ? 0.36 : 0.42), t); }
    else if (e.kind === 'koi' && L.pond) {
      const P = L.pond, q = clamp(e.t / 1.5, 0, 1), h = Math.sin(q * Math.PI) * u * 2.3, dir = Math.PI * (0.38 - q * 0.76); c.globalAlpha = q < 1 ? 1 : 0;
      if (q < 1) { koi(c, P.x - P.rx * 0.55 + q * P.rx * 1.1, P.y - h, u * 0.52, -dir); if (Math.random() < 0.6) view.fx.add({ kind: 'bubble', x: P.x + FB.rand(-0.5, 0.5) * P.rx, y: P.y - h * 0.8, vy: 90, g: 200, size: 4 * L.s, life: 0.5 }); }
    } else if (e.kind === 'petals') { c.globalAlpha = 0.13 * clamp(fade, 0, 1); c.fillStyle = '#ff9fc4'; c.fillRect(L.board.x, L.board.y, L.board.w, L.board.h); }
    c.globalAlpha = 1;
  };
  FB.petalGust = (view, n) => { const L = view.L; for (let i = 0; i < n; i++) view.fx.add({ kind: 'petal', x: FB.rand(-60, L.board.w * 0.7), y: FB.rand(-60, L.board.h * 0.6), vx: FB.rand(120, 260) * L.s, vy: FB.rand(40, 110) * L.s, size: FB.rand(6, 11) * L.s, life: FB.rand(2, 3.6), vr: FB.rand(-3, 3), col: FB.pick(['#ffb0cc', '#ffd0e0', '#ff8fb8', '#fff0f5']) }); };

  /** Golden Teapot: hops out of the wheel, floats over the pond and pours golden tea for everyone. */
  FB.drawGoldenTeapot = (view, c) => {
    const o = view.pot; if (!o) return; const L = view.L, s = L.s, t = o.t, w = L.wheel, P = L.pond || { x: L.board.w * 0.8, y: L.board.h * 0.5 }, k = FB.ease.inOut(clamp(t / 0.55, 0, 1)), out = clamp((view.POT_T - t) / 0.35, 0, 1);
    const to = { x: P.x, y: P.y - (L.portrait ? 24 : 70) * s }, x = lerp(w.x, to.x, k), y = lerp(w.y, to.y, k) - Math.sin(k * Math.PI) * 90 * s + Math.sin(t * 5) * 4 * s, r = (L.portrait ? 38 : 62) * s * (0.4 + 0.6 * k) * (0.5 + 0.5 * out), tilt = clamp((t - 0.7) / 0.3, 0, 1) * clamp((view.POT_T - 0.5 - t) / 0.3, 0, 1) * 0.62;
    c.save(); c.globalAlpha = out; c.save(); c.translate(x, y); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.24, -r * (2 + 0.2 * Math.sin(t * 8 + i))); c.lineTo(r * 0.24, -r * 2); c.fillStyle = 'rgba(255,226,90,.3)'; c.fill(); } c.restore();
    if (tilt > 0.3) { const a = -tilt, sx = x + Math.cos(a) * -r * 1.02 - Math.sin(a) * -r * 0.46, sy = y + Math.sin(a) * -r * 1.02 + Math.cos(a) * -r * 0.46; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx - r * 0.4, sy, sx - r * 0.48, sy + r * 1.7); D.fs(c, null, '#c97a08', r * 0.24); D.fs(c, null, '#ffd84a', r * 0.15); if (Math.random() < 0.7) view.fx.add({ kind: 'star', x: sx - r * 0.48, y: sy + r * 1.7, vx: FB.rand(-120, 120), vy: FB.rand(-120, -20), g: 320, size: 6 * s, life: 0.6, ui: true }); }
    FB.drawTeapot(c, x, y, r, tilt, true); if (t > 0.5) { const z = FB.ease.outBack(clamp((t - 0.5) / 0.3, 0, 1)); D.text(c, 'GOLDEN TEAPOT!', L.portrait ? L.board.w / 2 : clamp(x, 150 * s, L.board.w - 140 * s), y - r * 1.35, (L.portrait ? 22 : 27) * s * z, '#ffe45a', '#7a2f08'); } c.restore();
  };

  /** NG+ scenery: a light touch of each mutator's own flavour behind the actors. */
  FB.mutatorBack = (view, c, id) => {
    const L = view.L, B = L.board, t = view.t; if (view.g.lowFx) return;
    if (id === 'rainbow') { c.save(); c.globalAlpha = 0.2 + 0.05 * Math.sin(t * 2); c.lineCap = 'butt'; const R = Math.max(B.w, B.h) * 0.52, w = 11 * L.s; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(B.w / 2, B.h * 0.96, R - i * w, Math.PI, TAU); c.strokeStyle = `hsl(${i * 45},95%,66%)`; c.lineWidth = w + 0.6; c.stroke(); } c.restore(); }
    else if (id === 'crown') { c.save(); for (let i = 0; i < 4; i++) { const a = Math.sin(t * 0.5 + i * 1.7) * 0.2, x = B.w * (0.16 + i * 0.23); c.save(); c.translate(x, 0); c.rotate(a); c.beginPath(); c.moveTo(-12 * L.s, 0); c.lineTo(-64 * L.s, B.h); c.lineTo(64 * L.s, B.h); c.lineTo(12 * L.s, 0); c.closePath(); c.fillStyle = 'rgba(255,226,110,.1)'; c.fill(); c.restore(); } c.restore(); }
  };
  FB.mutatorAmbient = (view, id, dt) => {
    if (view.g.lowFx) return; const L = view.L, B = L.board, s = L.s, hit = (n) => Math.random() < dt * n;
    if (id === 'teacup') { if (hit(1.3)) view.fx.add({ kind: 'cup', x: FB.rand(0.1, 0.9) * B.w, y: B.h + 12, vx: FB.rand(-8, 8), vy: -FB.rand(34, 60) * s, size: FB.rand(9, 14) * s, life: 5, vr: 0 }); }
    else if (id === 'bighead') { if (hit(1.6)) { const l = [...view.g.sim.grid.values()], b = l.length && FB.pick(l); if (b) { const h = view.head(b); view.fx.add({ kind: 'heart', x: h.x + FB.rand(-14, 14) * s, y: h.y - 24 * s, vy: -34, size: 5.5 * s, life: 0.9 }); } } }
    else if (id === 'turbo') { if (hit(9)) view.fx.add({ kind: 'line', x: FB.rand(-20, B.w * 0.7), y: FB.rand(B.h * 0.12, B.h), vx: 720 * s, vy: FB.rand(-20, 20), size: 26 * s, life: 0.7, col: 'rgba(214,248,255,.6)' }); if (hit(2.5)) view.fx.add({ kind: 'leaf', x: -10, y: FB.rand(0.1, 0.9) * B.h, vx: FB.rand(380, 560) * s, vy: FB.rand(-40, 40), size: 7 * s, life: 2.2, vr: 7 }); }
    else if (id === 'rainbow') { if (hit(3)) view.fx.add({ kind: 'petal', x: FB.rand(0, B.w), y: -8, vx: 20, vy: FB.rand(40, 70) * s, size: FB.rand(5, 8) * s, life: 6, vr: 1.5, col: `hsl(${(Math.random() * 360) | 0},90%,76%)` }); }
    else if (id === 'crown') { if (hit(5)) view.fx.add({ kind: 'spark', x: FB.rand(0, B.w), y: FB.rand(0, B.h * 0.8), vy: 26, size: FB.rand(5, 9) * s, life: 1.2, vr: 2, col: '#ffe89a' }); }
  };

  /* ---------- finale: the Five-Bear Tea Party curtain call ---------- */
  const ORDER = ['ink', 'dot', 'mochi', 'bao', 'pop']; // bow order; Pop walks on last
  function curtain(c, L, k) { // k: 0 closed .. 1 open
    const { W, H } = L, s = L.s, keep = (L.portrait ? 0.07 : 0.085) * W, w = lerp(W / 2 + 4, keep, k);
    for (const d of [-1, 1]) {
      c.save(); if (d > 0) { c.translate(W, 0); c.scale(-1, 1); } const n = 7, f = w / n;
      for (let i = 0; i < n; i++) { const g = c.createLinearGradient(i * f, 0, (i + 1) * f, 0); g.addColorStop(0, '#8a1626'); g.addColorStop(0.45, '#e2414e'); g.addColorStop(1, '#8a1626'); c.fillStyle = g; c.fillRect(i * f, 0, f + 0.6, H); }
      c.fillStyle = '#ffd25a'; c.fillRect(w - 4 * s, 0, 5 * s, H); if (k > 0.6) { c.globalAlpha = (k - 0.6) / 0.4; D.rr(c, -4, H * 0.5, w + 9 * s, 13 * s, 6 * s); D.fs(c, '#ffd25a', '#a8690e', 2); c.globalAlpha = 1; } c.restore();
    }
    const n = L.portrait ? 6 : 12, q = W / n, h = 24 * s; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(i * q, 0); c.lineTo(i * q, h * 0.5); c.quadraticCurveTo((i + 0.5) * q, h * 1.6, (i + 1) * q, h * 0.5); c.lineTo((i + 1) * q, 0); c.closePath(); D.fs(c, i % 2 ? '#d23a48' : '#b92a3a', '#ffd25a', 3 * s); }
  }
  /** Seconds since the last "cheers!"; negative while nobody has toasted yet. */
  const toast = (q) => (q < 3.6 ? -1 : (q - 3.6) % 4.6);
  FB.drawTeaParty = (ui, c) => {
    const g = ui.g, L = g.layout, s = L.s, { W, H } = L, p = L.portrait, t = ui.t, q = g.overlayT, cx = W / 2, sim = g.sim, view = g.view, ch = toast(q), cheers = ch >= 0 && ch < 1.5;
    const bg = c.createRadialGradient(cx, H * 0.5, 10, cx, H * 0.5, Math.max(W, H) * 0.75); bg.addColorStop(0, '#ffc46a'); bg.addColorStop(0.4, '#b8486a'); bg.addColorStop(1, '#2a1450'); c.globalAlpha = 1; c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.save(); c.translate(cx, H * 0.56); for (let i = 0; i < 20; i++) { c.save(); c.rotate((i * TAU) / 20 + t * 0.12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-60 * s, -900 * s); c.lineTo(60 * s, -900 * s); c.fillStyle = 'rgba(255,220,150,.13)'; c.fill(); c.restore(); } c.restore();
    for (let i = 0; i < (p ? 5 : 9); i++) { // paper lanterns
      const n = p ? 5 : 9, x = W * (0.12 + (0.76 * i) / (n - 1)), y = (p ? 0.055 * H : 34 * s) + Math.sin((i / (n - 1)) * Math.PI) * 16 * s, a = Math.sin(t * 1.4 + i) * 0.1; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -30 * s); c.lineTo(0, 0); D.fs(c, null, '#7a3a14', 2); D.ell(c, 0, 11 * s, 12 * s, 14 * s); D.fs(c, ['#ff8a5a', '#ffd25a', '#ff7fb0'][i % 3], '#7a2c14', 2); D.ell(c, -3 * s, 8 * s, 4 * s, 7 * s); D.fs(c, 'rgba(255,255,220,.6)'); c.restore();
    }
    const ts = (p ? 38 : 68) * s, ty = p ? H * 0.155 : 112 * s, word = 'TEA MASTERS!'; [...word].forEach((h, i) => { const x = cx + (i - (word.length - 1) / 2) * ts * 0.73, y = ty + Math.sin(t * 4 + i * 0.55) * 5 * s, k = FB.ease.outBack(clamp((q - 1.1 - i * 0.05) / 0.35, 0, 1)); D.text(c, h, x, y, ts * k, ['#fff', '#ffe45a'][i % 2], '#7a2418', ts * 0.24); });
    const floor = p ? H * 0.655 : H * 0.735; D.wood(c, -10, floor - 20 * s, W + 20, H - floor + 40 * s, 0, { base: '#7a3d38', shadow: false });
    // bears: Pop and Bao behind on phones, one row on wide screens
    const cub = (p ? 102 : 166) * s, fy = floor - (p ? 4 : 2) * s, pos = p ? { pop: [0.31, -104, 1], bao: [0.7, -100, 0.98], ink: [0.225, 0, 0.94], mochi: [0.5, 4, 0.94], dot: [0.765, 0, 0.94] } : { ink: [-0.29, 0, 1], mochi: [-0.155, 6, 1], pop: [0, -4, 1.02], dot: [0.155, 6, 1], bao: [0.29, 0, 1] };
    ui.spots = [];
    for (const id of p ? ['pop', 'bao', 'ink', 'mochi', 'dot'] : ['pop', 'ink', 'bao', 'mochi', 'dot']) {
      const [px, py, k] = pos[id], A = ui.titleAnims[id], i = ORDER.indexOf(id), at = 1.2 + i * 0.32, e = clamp((q - at) / 0.42, 0, 1), x = p ? W * px : cx + W * px, y = fy + py * s; if (e <= 0) continue;
      if (e < 1) { const l = c.createLinearGradient(0, 0, 0, y); l.addColorStop(0, 'rgba(255,250,200,.65)'); l.addColorStop(1, 'rgba(255,250,200,.1)'); c.beginPath(); c.moveTo(x - 12 * s, 0); c.lineTo(x - cub * 0.7, y); c.lineTo(x + cub * 0.7, y); c.lineTo(x + 12 * s, 0); c.closePath(); c.fillStyle = l; c.fill(); }
      if (e >= 1 && !A.bowed) { A.bowed = true; FB.Anim.squash(A, -7); g.audio.play('summon'); view.fx.burst('star', x, y - cub * 0.5, 8, 200 * s, { ui: true, size: 8 * s, life: 0.7, drag: 2 }); }
      if (cheers) { A.expr = 'cheer'; A.exprT = 0.15; } else if (A.party <= 0 && (!A.expr || A.expr === 'sad')) { A.expr = Math.sin(t * 0.9 + i * 1.3) > -0.2 ? 'happy' : null; A.exprT = 0.15; }
      if (e >= 1 && A.hop === 0 && Math.sin(t * 3.2 + i * 1.26) > (cheers ? 0.6 : 0.95)) FB.Anim.hop(A, cheers ? 190 : 130);
      if (py < -50) FB.drawCushion(c, x, y - 2 * s, cub * (id === 'pop' ? 0.6 : 0.44) * k, 3, t, 0.28); const up = (1 - FB.ease.outBack(e)) * 70 * s; FB.drawBear(c, id, x, y - 4 * s - up, cub * k, A, { shadow: false, crown: true, alpha: clamp(e * 3, 0, 1) }); c.globalAlpha = 1;
      ui.spots.push({ id, a: A, x, y: y - cub * FB.BEAR_LOOK[id].S * 0.5, r: cub * FB.BEAR_LOOK[id].S * 0.46 });
    }
    // low tea table with the family's light-blue cloth
    const tk = FB.ease.outCubic(clamp((q - 0.8) / 0.5, 0, 1)), ty0 = floor - (p ? 8 : 14) * s + (1 - tk) * 60 * s, tw = p ? W * 0.84 : W * 0.72, th = (p ? 22 : 30) * s, tx = cx - tw / 2; c.globalAlpha = tk;
    D.rr(c, tx, ty0, tw, th, 9 * s); D.fs(c, '#8a4e24', '#4d2610', 3); D.rr(c, tx + 6 * s, ty0 - 5 * s, tw - 12 * s, 14 * s, 6 * s); D.fs(c, '#c98a4b', '#4d2610', 2.4);
    c.beginPath(); const cw = tw * 0.36; c.moveTo(cx - cw, ty0 - 4 * s); c.lineTo(cx + cw, ty0 - 4 * s); c.lineTo(cx + cw * 0.94, ty0 + th * 0.62); for (let i = 0; i < 8; i++) { const a = cx + cw * 0.94 - ((i + 1) * cw * 1.88) / 8; c.quadraticCurveTo(a + cw * 0.12, ty0 + th * 0.98, a, ty0 + th * 0.62); } c.closePath(); D.fs(c, '#9fdcf8', '#3f86ad', 2.2);
    const lift = cheers ? Math.sin(clamp(ch / 1.5, 0, 1) * Math.PI) : 0, my = ty0 - 5 * s; FB.drawTeapot(c, cx + (p ? 0 : tw * 0.075), my - (p ? 13 : 20) * s, (p ? 19 : 29) * s, Math.sin(t * 1.6) * 0.06, true);
    const cups = p ? [-0.38, -0.24, 0.16, 0.27, 0.39] : [-0.41, -0.22, -0.05, 0.22, 0.41]; cups.forEach((k) => { const z = (p ? 12 : 17) * s; I.cup(c, cx + k * tw, my - z * 0.75 - lift * (p ? 34 : 56) * s, z); if (!cheers && Math.random() < 0.012) view.fx.add({ kind: 'steam', x: cx + k * tw, y: my - z * 1.6, vy: -24, size: 5 * s, life: 1.5, rot: k * 9, ui: true }); });
    FB.drawCarrot(c, cx - tw * (p ? 0.1 : 0.125), my - (p ? 7 : 9) * s, 1.4, (p ? 26 : 40) * s); c.globalAlpha = 1;
    if (cheers) { const z = FB.ease.outBack(clamp(ch / 0.25, 0, 1)) * clamp((1.5 - ch) / 0.25, 0, 1); D.text(c, 'CHEERS!', cx, p ? H * 0.235 : 176 * s, (p ? 30 : 42) * s * z, '#fff', '#a8394b'); if (ui.toastN !== Math.floor((q - 3.6) / 4.6)) { ui.toastN = Math.floor((q - 3.6) / 4.6); g.audio.play('cheers'); for (const k of cups) view.fx.burst('spark', cx + k * tw, my - 70 * s, 5, 150 * s, { ui: true, size: 9 * s, life: 0.6 }); view.confetti(26, cx, H * 0.3); } }
    const y = p ? H * 0.735 : H * 0.803; const sw = p ? 306 * s : 380 * s, cell = p ? 74 * s : 92 * s; D.rr(c, cx - sw / 2, y - 20 * s, sw, 40 * s, 20 * s); D.fs(c, 'rgba(255,250,228,.95)', '#a8690e', 2.6); [['heart', sim.houseHp], ['kill', sim.stats.kills], ['star', sim.stats.merges], ['leaf', '+' + g.earned]].forEach(([ic, v], i) => { const x = cx + (i - 1.5) * cell; if (ic === 'kill') ui.img(c, FB.enemySprite('dust', 60), x - 20 * s, y, 26 * s); else I[ic](c, x - 20 * s, y, 11 * s); D.text(c, String(v), x + 12 * s, y + 1, 19 * s, INK); });
    curtain(c, L, FB.ease.inOut(clamp((q - 0.25) / 1.1, 0, 1))); ui.overlayButtons(c); view.fx.draw(c, true);
    if (q > 1.4 && (ui.fwT = (ui.fwT || 0) - 1 / 60) <= 0) { ui.fwT = 0.5; const col = FB.pick(['#ff7fb0', '#ffe45a', '#6cd0f8', '#9fe07a', '#ffffff']), x = FB.rand(W * 0.12, W * 0.88), yy = FB.rand(H * 0.08, H * 0.36); view.fx.burst('star', x, yy, 14, 210 * s, { ui: true, size: 7 * s, life: 0.9, drag: 1.6, col }); if (Math.random() < 0.5) view.fx.add({ kind: 'petal', x: FB.rand(0, W), y: -8, vx: 14, vy: 60 * s, size: 9 * s, life: 7, vr: 1.2, col: '#ffc3d6', ui: true }); }
  };
})();
