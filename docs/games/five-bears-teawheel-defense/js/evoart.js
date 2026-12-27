/* evoart.js - the ten evolution costumes, mutator crown, charm pouches and small symbols.
   back/body layers use bear space (feet at 0,0); head/top layers use head space (head centre at 0,0, crown of the head near y=-29). */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, I = FB.Icon, TAU = FB.TAU;
  const curve = (c, p, col, lw) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
  const bolt = (c, x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a || 0); I.bolt(c, 0, 0, s, '#ffe45a'); c.restore(); };
  const flake = (c, x, y, r, col, lw, a) => { c.save(); c.translate(x, y); c.rotate(a || 0); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(-r * 0.26, -r * 0.82); c.lineTo(0, -r * 0.55); c.lineTo(r * 0.26, -r * 0.82); c.stroke(); } c.restore(); };
  FB.drawFlake = flake;
  const aura = (c, col, w, t) => { c.save(); c.scale(1, 0.32); for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; c.globalAlpha *= 1; D.ell(c, 0, 0, w * (0.7 + k * 0.6), w * (0.7 + k * 0.6)); c.strokeStyle = FB.rgba(col, 0.55 * (1 - k)); c.lineWidth = 5; c.stroke(); } c.restore(); };

  FB.EVO_ART = {
    pop_sumo: {
      back(c, L, t) { aura(c, '#8fa6c4', 50, t); },
      body(c) { // indigo mawashi with a white rope and paper streamers
        c.lineJoin = 'round'; c.beginPath(); c.moveTo(-32, -29); c.quadraticCurveTo(0, -17, 32, -29); c.lineTo(31, -13); c.quadraticCurveTo(0, -2, -31, -13); c.closePath(); D.fs(c, '#3e5f9e', '#1c2f58', 2.4);
        curve(c, [-31, -27, 0, -15, 31, -27], '#fff6e0', 6); curve(c, [-31, -27, 0, -15, 31, -27], 'rgba(190,150,90,.55)', 1.6);
        D.rr(c, -8, -20, 16, 17, 4); D.fs(c, '#ffd25a', '#8a5a10', 2.2); I.leaf(c, 0, -12, 5.4, '#5a9a3c', '#2f6420');
        for (const x of [-20, 20]) { D.poly(c, [x - 3, -20, x + 3, -20, x, -14, x + 4, -14, x - 1, -5, x - 1, -11, x - 4, -11]); D.fs(c, '#fff', '#8d97ab', 1); }
      },
      head(c) { // top knot
        D.ell(c, 0, -31, 13, 5.4); D.fs(c, '#3a2a30', '#1d1218', 2); D.ell(c, 0, -38, 6.4, 7.4); D.fs(c, '#4a363e', '#1d1218', 2.2); D.rr(c, -6, -35.5, 12, 4, 2); D.fs(c, '#ef4a4a', '#7a1420', 1.2); D.ell(c, -2, -41, 2, 2.6); D.fs(c, 'rgba(255,255,255,.4)');
      },
    },
    pop_bell: {
      back(c, L, t) { // ring of thunder drums
        c.save(); c.translate(0, -62); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.06 + i * 0.147), x = Math.cos(a) * 54, y = Math.sin(a) * 50; if (i) curve(c, [x, y, x, y, Math.cos(a - 0.46) * 54, Math.sin(a - 0.46) * 50], '#8a5a10', 3); } for (let i = 0; i < 7; i++) { const a = Math.PI * (1.06 + i * 0.147), x = Math.cos(a) * 54, y = Math.sin(a) * 50, p = 1 + 0.1 * Math.sin(t * 8 + i); D.ell(c, x, y, 9.5 * p, 9.5 * p); D.fs(c, '#d8402c', '#6a1410', 2); D.ell(c, x, y, 6.4 * p, 6.4 * p); D.fs(c, '#fff0c8', '#ffd25a', 1.6); }
        const f = (t * 2.3) % 1; if (f < 0.45) { bolt(c, -50, -34, 12, 0.4); bolt(c, 50, -28, 11, -0.4); } c.restore(); aura(c, '#ffd23e', 46, t);
      },
      body(c, L, t) { curve(c, [-22, -49, 0, -34, 22, -49], '#c23a34', 6); c.save(); c.translate(0, -39); c.rotate(Math.sin(t * 3) * 0.12); c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(-6, 13, -11, 18); c.lineTo(11, 18); c.quadraticCurveTo(6, 13, 5, 0); c.quadraticCurveTo(0, -4, -5, 0); c.closePath(); c.lineJoin = 'round'; D.fs(c, '#ffd23e', '#8a5a10', 2.2); D.ell(c, 0, 19.6, 3.4, 3.4); D.fs(c, '#e8951a', '#8a5a10', 1.4); curve(c, [-3, 4, -4, 11, -6, 15], '#fff6c0', 2); c.restore(); },
      head(c) { c.beginPath(); c.moveTo(-24, -19); c.quadraticCurveTo(0, -31, 24, -19); D.fs(c, null, '#7a1a18', 8.4); D.fs(c, null, '#e8503c', 5.6); bolt(c, 0, -29, 9.5, 0.1); },
    },
    ink_blade: {
      back(c, L, t) { // sheathed blade on the back, headband tails
        c.save(); c.translate(10, -56); c.rotate(-0.86); D.rr(c, -40, -3.6, 66, 7.2, 3.4); D.fs(c, '#a8242e', '#4a0c14', 2.2); D.rr(c, 26, -6.4, 4, 12.8, 1.6); D.fs(c, '#ffd25a', '#7a4a08', 1.6); D.rr(c, 30, -3.4, 19, 6.8, 3); D.fs(c, '#f4ead4', '#4a3a2c', 2); for (const x of [34, 39, 44]) { D.poly(c, [x - 2, 0, x, -2.6, x + 2, 0, x, 2.6]); D.fs(c, '#4a3a5c'); } c.restore();
        const w = Math.sin(t * 5) * 5; curve(c, [-24, -72, -42, -74 + w, -52, -62 + w], '#7a1420', 8); curve(c, [-24, -72, -42, -74 + w, -52, -62 + w], '#ef4a4a', 5); curve(c, [-24, -70, -38, -62 - w, -47, -50 - w], '#7a1420', 7.4); curve(c, [-24, -70, -38, -62 - w, -47, -50 - w], '#ff6a5e', 4.6);
        aura(c, '#ff7a6a', 34, t);
      },
      head(c) { c.beginPath(); c.moveTo(-31, -9.5); c.quadraticCurveTo(0, -25, 31, -9.5); D.fs(c, null, '#7a1420', 8.6); D.fs(c, null, '#ef4a4a', 6); D.ell(c, 0, -17.4, 5.4, 5); D.fs(c, '#fff3d0', '#c8860a', 1.4); I.leaf(c, 0, -17.4, 3.4, '#5a9a3c', '#2f6420'); },
    },
    ink_shadow: {
      back(c, L, t) { // drifting shadow doubles
        for (const s of [-1, 1]) { const q = Math.sin(t * 2.2 + s) * 4; c.fillStyle = 'rgba(120,70,230,.42)'; D.ell(c, s * (27 + q), -62, 25, 23); c.fill(); D.ell(c, s * (25 + q), -26, 17, 21); c.fill(); D.ell(c, s * (45 + q), -80, 8, 8); c.fill(); D.ell(c, s * (14 + q), -82, 8, 8); c.fill(); c.fillStyle = '#ffe56a'; for (const e of [-8, 7]) { D.ell(c, s * (29 + q) + e, -61, 2.6, 3.4); c.fill(); } }
        const w = Math.sin(t * 4.4) * 6; curve(c, [10, -42, 36, -48 + w, 50, -34 + w], '#3a1f78', 12); curve(c, [10, -42, 36, -48 + w, 50, -34 + w], '#8a5ae0', 8.4); aura(c, '#8a5ae0', 36, t);
      },
      body(c) { curve(c, [-19, -42, 0, -31, 19, -42], '#3a1f78', 13); curve(c, [-19, -42, 0, -31, 19, -42], '#8a5ae0', 9.4); curve(c, [-15, -42, 0, -34, 13, -41], 'rgba(222,204,255,.8)', 2); },
      head(c) { c.beginPath(); c.moveTo(-31, -9); c.quadraticCurveTo(0, -24, 31, -9); D.fs(c, null, '#2a1658', 8.6); D.fs(c, null, '#6a45c0', 6); D.rr(c, -11, -23.4, 22, 10.4, 3.4); D.fs(c, '#dfe5f4', '#4a4a68', 1.6); D.star(c, 0, -18.2, 4.3, 0.4, 4, 0); D.fs(c, '#6a45c0'); },
    },
    mochi_glacier: {
      back(c, L, t) { for (const [x, h, a] of [[-34, 26, -0.35], [-24, 36, -0.16], [24, 36, 0.16], [34, 26, 0.35]]) { c.save(); c.translate(x, 0); c.rotate(a); D.poly(c, [-6.5, 0, -7.5, -h * 0.66, 0, -h, 7.5, -h * 0.66, 6.5, 0]); c.lineJoin = 'round'; D.fs(c, '#a5e4ff', '#3a8cc0', 2); D.poly(c, [-3.6, -4, -4, -h * 0.62, 0, -h * 0.82, 0, -4]); D.fs(c, 'rgba(255,255,255,.75)'); c.restore(); } aura(c, '#7fd4ff', 36, t); },
      body(c) { curve(c, [-19, -42, 0, -31, 19, -42], '#1f6a9c', 12.4); curve(c, [-19, -42, 0, -31, 19, -42], '#4fb7e8', 9); D.rr(c, 7, -40, 10, 21, 4); D.fs(c, '#4fb7e8', '#1f6a9c', 2); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(8.4, -26); c.lineTo(15.6, -26); c.moveTo(8.4, -30); c.lineTo(15.6, -30); c.stroke(); },
      head(c) { c.lineJoin = 'round'; D.poly(c, [-20, -21, -22, -34, -12, -28, -8, -42, 0, -30, 8, -42, 12, -28, 22, -34, 20, -21, 0, -27]); D.fs(c, '#bfeeff', '#3a8cc0', 2.2); D.poly(c, [-8, -38, -3, -30, -9, -28]); D.fs(c, 'rgba(255,255,255,.85)'); for (const [x, y] of [[-15, -26], [0, -29], [15, -26]]) { D.ell(c, x, y, 2.4, 2.4); D.fs(c, '#fff', '#5aa8d8', 1); } },
    },
    mochi_storm: {
      back(c, L, t) { // little cape and a halo of flakes
        c.beginPath(); c.moveTo(-17, -42); c.quadraticCurveTo(-42, -26, -36 + Math.sin(t * 3) * 3, -6); c.quadraticCurveTo(-24, -12, -14, -6); c.lineTo(14, -6); c.quadraticCurveTo(24, -12, 36 + Math.sin(t * 3 + 1) * 3, -6); c.quadraticCurveTo(42, -26, 17, -42); c.closePath(); c.lineJoin = 'round'; D.fs(c, '#a898f0', '#5a4aa8', 2.4);
        for (let i = 0; i < 6; i++) { const a = t * 0.9 + (i * TAU) / 6; flake(c, Math.cos(a) * 53, -50 + Math.sin(a) * 42, 7.4, '#fff', 4.6, a); flake(c, Math.cos(a) * 53, -50 + Math.sin(a) * 42, 7.4, '#8f7ce8', 2.2, a); } aura(c, '#b9a8f0', 38, t);
      },
      top(c, L) { // fluffy earmuffs sit over the ears
        c.beginPath(); c.moveTo(-32, -4); c.bezierCurveTo(-32, -44, 32, -44, 32, -4); D.fs(c, null, '#5a4aa8', 6.6); D.fs(c, null, '#a898f0', 4); for (const s of [-1, 1]) { D.ell(c, s * (L.hx - 0.5), 0, 8.6, 10.6); D.fs(c, '#f4efff', '#7a68c8', 2.2); D.ell(c, s * (L.hx - 1), -3, 4, 3.4); D.fs(c, '#fff'); D.ell(c, s * (L.hx + 1), 3, 4.2, 4.2); D.fs(c, '#d3c7ff'); }
      },
    },
    dot_prism: {
      back(c, L, t) { // rainbow arch
        ['#ff6a7a', '#ffb04a', '#ffe45a', '#7fdc7a', '#6cc0f8', '#b48cff'].forEach((q, i) => { c.beginPath(); c.arc(0, -46, 56 - i * 4.4, Math.PI * 1.02, Math.PI * 1.98); c.strokeStyle = q; c.lineWidth = 4.8; c.stroke(); }); for (const s of [-1, 1]) { for (const [x, y, r] of [[0, 0, 9], [-8, 3, 6.4], [8, 3, 6.4]]) { D.ell(c, s * 46 + x, -43 + y, r, r * 0.86); D.fs(c, '#fff'); } } aura(c, '#ff9ccb', 34, t);
      },
      head(c) { c.save(); c.translate(-13, -24); c.rotate(-0.28); D.star(c, 0, 0, 9.6, 0.52); c.lineJoin = 'round'; D.fs(c, '#ffe45a', '#c8720a', 2.4); D.ell(c, -2, -2.4, 2, 1.4); D.fs(c, '#fff'); c.restore(); D.star(c, -1.5, -28.5, 4.8, 0.52); D.fs(c, '#ff9ccb', '#a83572', 1.6); },
      front(c, L, t) { for (let i = 0; i < 3; i++) { const a = t * 1.7 + (i * TAU) / 3, x = Math.cos(a) * 43, y = -34 + Math.sin(a) * 13; if (Math.sin(a) < -0.2) continue; D.ell(c, x, y, 6.4, 6.4); D.fs(c, `hsla(${(i * 120 + t * 60) % 360},95%,80%,.6)`, `hsl(${(i * 120 + t * 60) % 360},85%,62%)`, 1.7); D.ell(c, x - 2, y - 2.4, 1.7, 1.3); D.fs(c, '#fff'); } },
    },
    dot_breeze: {
      back(c, L, t) { // leaf wings
        for (const s of [-1, 1]) for (const [a, l] of [[-0.5, 31], [0.12, 27]]) { c.save(); c.translate(s * 13, -35); c.scale(s, 1); c.rotate(a + Math.sin(t * 6) * 0.14); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -15, l + 6, -2); c.quadraticCurveTo(l * 0.5, 13, 0, 0); c.closePath(); D.fs(c, '#a9e27a', '#3f8a30', 2.2); curve(c, [3, 0, l * 0.5, -2, l - 2, -1], '#3f8a30', 1.4); c.restore(); } aura(c, '#7fdc7a', 36, t);
      },
      head(c) { // flower crown
        curve(c, [-24, -18, 0, -33, 24, -18], '#3f8a30', 6); curve(c, [-24, -18, 0, -33, 24, -18], '#86cf5a', 3.6); for (const [x, y, q, r] of [[-17, -23, '#ff9fc0', 5.4], [0, -28, '#fff', 6.4], [17, -23, '#ffd75a', 5.4]]) { for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 - 1.57; D.ell(c, x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66, r * 0.52, r * 0.52); D.fs(c, q, 'rgba(120,60,60,.5)', 0.9); } D.ell(c, x, y, r * 0.42, r * 0.42); D.fs(c, '#ffb02e'); }
      },
      front(c, L, t) { for (let i = 0; i < 2; i++) { const a = t * 1.5 + i * Math.PI; if (Math.sin(a) < -0.1) continue; I.leaf(c, Math.cos(a) * 41, -26 + Math.sin(a) * 12, 6.4, '#a9e27a', '#3f8a30'); } },
    },
    bao_cannon: {
      back(c, L, t) { // shoulder cannon loaded with a carrot
        c.save(); c.translate(-20, -58); c.rotate(-0.62); FB.drawCarrot(c, 2, -38, Math.PI, 32); D.rr(c, -13, -31, 27, 44, 7); D.fs(c, '#a8693a', '#46230d', 2.8); c.fillStyle = 'rgba(255,226,170,.35)'; D.rr(c, -9, -28, 5, 38, 2); c.fill(); for (const y of [-31, -11, 7]) { D.rr(c, -15, y, 31, 6.4, 2.6); D.fs(c, '#ffd25a', '#7a4a08', 1.8); } c.restore(); aura(c, '#ff9a4a', 42, t);
      },
      head(c) { // pilot goggles
        curve(c, [-30, -12, 0, -26, 30, -12], '#5a3418', 5.4); for (const s of [-1, 1]) { D.ell(c, s * 9.6, -21, 9, 7.6); D.fs(c, '#ffb648', '#7a4208', 2.4); D.ell(c, s * 9.6, -21, 5.8, 4.8); D.fs(c, '#8fdcf4', '#3a7a98', 1.3); D.ell(c, s * 9.6 - 1.8, -22.6, 2, 1.3); D.fs(c, '#fff'); }
      },
    },
    bao_mortar: {
      back(c, L, t) { for (const [x, h, a] of [[-30, 50, -0.86], [-24, 56, -0.6], [24, 56, 0.6], [30, 50, 0.86]]) { c.save(); c.translate(x * 0.8, -48); c.rotate(a); D.rr(c, -6.6, -h, 13.2, h, 4); D.fs(c, '#86bd55', '#33612a', 2.4); for (const q of [0.32, 0.66]) { c.beginPath(); c.moveTo(-6.6, -h * q); c.lineTo(6.6, -h * q); D.fs(c, null, '#33612a', 2); } D.ell(c, 0, -h, 6.2, 2.8); D.fs(c, '#2c4a22', '#33612a', 1.4); c.restore(); } aura(c, '#8fd06a', 42, t); },
      top(c) { // small woven hat
        c.lineJoin = 'round'; c.beginPath(); c.moveTo(-31, -17); c.quadraticCurveTo(-12, -28, 0, -45); c.quadraticCurveTo(12, -28, 31, -17); c.quadraticCurveTo(0, -25, -31, -17); c.closePath(); D.fs(c, '#efcf86', '#7a5420', 2.4); c.strokeStyle = 'rgba(122,84,32,.5)'; c.lineWidth = 1.3; for (const q of [-0.6, -0.2, 0.2, 0.6]) { c.beginPath(); c.moveTo(0, -43); c.quadraticCurveTo(q * 15, -30, q * 38, -20); c.stroke(); } curve(c, [-15, -26.4, 0, -31, 15, -26.4], '#e8503c', 3);
      },
    },
  };

  FB.drawCrown = (c, x, y, r, t) => {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; D.poly(c, [-r, r * 0.5, -r * 1.12, -r * 0.42, -r * 0.5, 0, 0, -r * 0.82, r * 0.5, 0, r * 1.12, -r * 0.42, r, r * 0.5]); D.fs(c, '#ffd23e', '#8a5a10', Math.max(1.2, r * 0.17));
    D.rr(c, -r, r * 0.32, r * 2, r * 0.36, r * 0.14); D.fs(c, '#ffb52e', '#8a5a10', Math.max(1, r * 0.13)); for (const [px, py, q] of [[-1.12, -0.46, '#ff7fb0'], [0, -0.86, '#7fdc7a'], [1.12, -0.46, '#6cc0f8']]) { D.ell(c, px * r, py * r, r * 0.17, r * 0.17); D.fs(c, q, '#8a5a10', Math.max(0.8, r * 0.08)); }
    if (t != null) { const k = (t * 0.6) % 1; c.globalAlpha *= Math.sin(k * Math.PI); D.star(c, -r * 0.5 + k * r, -r * 0.1, r * 0.3, 0.2, 4, 0); D.fs(c, '#fff'); }
    c.restore();
  };

  /* ---------- symbols used on charms, upgrades, trophies and cards ---------- */
  I.gold = (c, x, y, r) => { I.coin(c, x + r * 0.26, y - r * 0.2, r * 0.68); I.coin(c, x - r * 0.24, y + r * 0.18, r * 0.72); D.text(c, '×2', x + r * 0.4, y + r * 0.56, r * 0.78, '#fff', '#8a3a08', r * 0.26); };
  I.cup = (c, x, y, r) => { // golden teacup
    c.save(); c.translate(x, y + r * 0.12); c.lineJoin = 'round'; D.ell(c, 0, r * 0.66, r * 0.8, r * 0.2); D.fs(c, '#ffb52e', '#8a5a10', r * 0.09); c.beginPath(); c.moveTo(-r * 0.72, -r * 0.42); c.quadraticCurveTo(-r * 0.64, r * 0.6, -r * 0.24, r * 0.62); c.lineTo(r * 0.24, r * 0.62); c.quadraticCurveTo(r * 0.64, r * 0.6, r * 0.72, -r * 0.42); c.closePath(); D.fs(c, '#ffd23e', '#8a5a10', r * 0.13); D.ell(c, 0, -r * 0.42, r * 0.72, r * 0.22); D.fs(c, '#9ccc4e', '#8a5a10', r * 0.11); D.ell(c, -r * 0.38, r * 0.06, r * 0.1, r * 0.26, 0.2); D.fs(c, 'rgba(255,255,255,.85)');
    c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.2, -r * 0.62); c.quadraticCurveTo(s * r * 0.42, -r * 0.8, s * r * 0.18, -r * 1.02); c.strokeStyle = '#fff'; c.lineWidth = r * 0.12; c.stroke(); } c.restore();
  };
  I.lock = (c, x, y, r) => { c.beginPath(); c.arc(x, y - r * 0.2, r * 0.44, Math.PI, TAU); c.lineTo(x + r * 0.44, y + r * 0.1); c.moveTo(x - r * 0.44, y - r * 0.2); c.lineTo(x - r * 0.44, y + r * 0.1); c.strokeStyle = '#7a6a58'; c.lineWidth = r * 0.22; c.stroke(); D.rr(c, x - r * 0.68, y - r * 0.08, r * 1.36, r * 0.98, r * 0.2); D.fs(c, '#a8987e', '#6a5a48', r * 0.1); D.ell(c, x, y + r * 0.32, r * 0.15, r * 0.2); D.fs(c, '#5a4a3a'); };
  I.gear = (c, x, y, r, col) => { c.save(); c.translate(x, y); c.fillStyle = col || '#fff'; for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); D.rr(c, -r * 0.2, -r, r * 0.4, r * 0.6, r * 0.12); c.fill(); } D.ell(c, 0, 0, r * 0.72, r * 0.72); c.fill(); c.globalCompositeOperation = 'source-over'; D.ell(c, 0, 0, r * 0.3, r * 0.3); D.fs(c, '#4a7486'); c.restore(); };
  I.trophy = (c, x, y, r) => { c.save(); c.translate(x, y); c.lineJoin = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.58, -r * 0.34, r * 0.32, 0, TAU); D.fs(c, null, '#8a5a10', r * 0.3); D.fs(c, null, '#ffd23e', r * 0.14); } c.beginPath(); c.moveTo(-r * 0.62, -r * 0.8); c.lineTo(r * 0.62, -r * 0.8); c.quadraticCurveTo(r * 0.6, r * 0.2, 0, r * 0.28); c.quadraticCurveTo(-r * 0.6, r * 0.2, -r * 0.62, -r * 0.8); c.closePath(); D.fs(c, '#ffd23e', '#8a5a10', r * 0.13); D.rr(c, -r * 0.13, r * 0.22, r * 0.26, r * 0.36, 1); D.fs(c, '#ffb52e', '#8a5a10', r * 0.1); D.rr(c, -r * 0.5, r * 0.54, r, r * 0.32, r * 0.1); D.fs(c, '#a8693a', '#46230d', r * 0.1); D.star(c, 0, -r * 0.32, r * 0.28); D.fs(c, '#fff6d0'); c.restore(); };
  I.house = (c, x, y, r) => { c.save(); c.translate(x, y); c.lineJoin = 'round'; D.rr(c, -r * 0.62, -r * 0.12, r * 1.24, r * 0.92, 2); D.fs(c, '#fff3d6', '#5a2f14', r * 0.12); c.beginPath(); c.rect(-r * 0.24, r * 0.14, r * 0.48, r * 0.66); D.fs(c, '#e8913e', '#5a2f14', r * 0.09); c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r * 0.4, -r * 0.3, 0, -r * 0.92); c.quadraticCurveTo(r * 0.4, -r * 0.3, r, 0); c.closePath(); D.fs(c, '#5f7a94', '#26343f', r * 0.12); c.restore(); };
  I.skull = (c, x, y, r, col) => { c.save(); c.translate(x, y); D.ell(c, 0, -r * 0.12, r * 0.8, r * 0.7); D.fs(c, col || '#fff'); D.rr(c, -r * 0.42, r * 0.3, r * 0.84, r * 0.5, r * 0.14); D.fs(c, col || '#fff'); for (const s of [-1, 1]) { D.ell(c, s * r * 0.33, -r * 0.08, r * 0.2, r * 0.24); D.fs(c, '#5a1a1a'); } c.restore(); };
  I.endless = (c, x, y, r, col) => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + r * 0.5, y - r * 0.9, x + r * 1.2, y - r * 0.5, x + r * 1.05, y); c.bezierCurveTo(x + r * 1.2, y + r * 0.5, x + r * 0.5, y + r * 0.9, x, y); c.bezierCurveTo(x - r * 0.5, y - r * 0.9, x - r * 1.2, y - r * 0.5, x - r * 1.05, y); c.bezierCurveTo(x - r * 1.2, y + r * 0.5, x - r * 0.5, y + r * 0.9, x, y); c.strokeStyle = col || '#fff'; c.lineWidth = r * 0.32; c.lineJoin = 'round'; c.stroke(); };
  I.dice = (c, x, y, r, col) => { c.save(); c.translate(x, y); c.rotate(0.18); D.rr(c, -r * 0.75, -r * 0.75, r * 1.5, r * 1.5, r * 0.34); D.fs(c, col || '#fff', '#7a4520', r * 0.13); for (const [a, b] of [[-0.36, -0.36], [0.36, 0.36], [0, 0], [0.36, -0.36], [-0.36, 0.36]]) { D.ell(c, a * r, b * r, r * 0.14, r * 0.14); D.fs(c, '#d8402c'); } c.restore(); };
  const cushion = (c, x, y, r) => { D.rr(c, x - r * 0.95, y - r * 0.3, r * 1.9, r * 0.9, r * 0.36); D.fs(c, '#a8394b', '#661a2a', r * 0.12); D.rr(c, x - r * 0.72, y - r * 0.14, r * 1.44, r * 0.56, r * 0.24); D.fs(c, null, '#ffd75a', r * 0.09); D.text(c, '+1', x, y - r * 0.42, r * 0.84, '#fff', '#661a2a', r * 0.26); };
  const faces = (ids) => (c, x, y, r) => ids.forEach((id, i) => { const n = ids.length, k = n === 2 ? 0.62 : 0.54, a = n === 2 ? [[-0.44, -0.1], [0.44, 0.14]] : n === 3 ? [[-0.5, 0.26], [0.5, 0.26], [0, -0.42]] : [[-0.56, 0.4], [0, 0.44], [0.56, 0.4], [-0.32, -0.36], [0.34, -0.36]]; FB.drawFace(c, id, x + a[i][0] * r, y + a[i][1] * r, r * (n === 5 ? 0.46 : k)); });
  const SYM = {
    swirl: (c, x, y, r) => { c.save(); c.translate(x, y); for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.92, (i * TAU) / 8, ((i + 1) * TAU) / 8); c.closePath(); D.fs(c, i % 2 ? '#e8a85e' : '#fff0c8', '#7a4520', r * 0.07); } D.ell(c, 0, 0, r * 0.92, r * 0.92); D.fs(c, null, '#7a4520', r * 0.17); D.ell(c, 0, 0, r * 0.3, r * 0.3); D.fs(c, '#9ccc4e', '#4d7a20', r * 0.1); c.restore(); },
    petal: (c, x, y, r) => { for (let i = 0; i < 5; i++) { c.save(); c.translate(x, y); c.rotate((i * TAU) / 5); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * 0.6, -r * 0.5, -r * 0.2, -r * 0.95); c.lineTo(0, -r * 0.78); c.lineTo(r * 0.2, -r * 0.95); c.quadraticCurveTo(r * 0.6, -r * 0.5, 0, 0); D.fs(c, '#ffb3cc', '#c2507c', r * 0.08); c.restore(); } D.ell(c, x, y, r * 0.17, r * 0.17); D.fs(c, '#ffd23e'); },
    splash: (c, x, y, r) => { for (const [k, w] of [[0.95, 0.12], [0.62, 0.15]]) { D.ell(c, x, y, r * k, r * k * 0.66); D.fs(c, null, '#e8792a', r * w); } D.ell(c, x, y, r * 0.26, r * 0.18); D.fs(c, '#e8792a'); },
    needle: (c, x, y, r) => { I.star(c, x - r * 0.4, y + r * 0.2, r * 0.5); I.star(c, x + r * 0.42, y + r * 0.2, r * 0.5); I.coin(c, x, y - r * 0.42, r * 0.44); },
    piggy: (c, x, y, r) => { for (const s of [-1, 1]) { D.rr(c, x + s * r * 0.36 - r * 0.13, y + r * 0.4, r * 0.26, r * 0.36, 2); D.fs(c, '#f08aa4', '#8a3450', r * 0.09); } D.ell(c, x, y + r * 0.08, r * 0.84, r * 0.6); D.fs(c, '#ffa8bc', '#8a3450', r * 0.11); D.ell(c, x + r * 0.52, y + r * 0.1, r * 0.22, r * 0.18); D.fs(c, '#ff86a4', '#8a3450', r * 0.08); D.ell(c, x + r * 0.22, y - r * 0.12, r * 0.09, r * 0.11); D.fs(c, '#4a1a28'); D.poly(c, [x - r * 0.02, y - r * 0.44, x + r * 0.18, y - r * 0.76, x + r * 0.36, y - r * 0.36]); D.fs(c, '#ff86a4', '#8a3450', r * 0.08); I.coin(c, x - r * 0.3, y - r * 0.66, r * 0.32); },
    flake: (c, x, y, r) => { flake(c, x, y, r * 0.95, '#2f7eae', r * 0.34, 0); flake(c, x, y, r * 0.95, '#a5e4ff', r * 0.17, 0); },
    cushion, trio: faces(['dot', 'mochi', 'ink']), folks: faces(['pop', 'bao']), feast: faces(['pop', 'dot', 'mochi', 'ink', 'bao']),
    party: (c, x, y, r) => { I.cup(c, x - r * 0.12, y + r * 0.1, r * 0.8); I.bolt(c, x + r * 0.58, y - r * 0.3, r * 0.5); },
    giant: (c, x, y, r) => { c.drawImage(FB.enemySprite('golem', Math.round(r * 4)), x - r, y - r, r * 2, r * 2); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.8, y + r * 0.76); c.lineTo(x + r * 0.8, y - r * 0.76); D.fs(c, null, '#7a1420', r * 0.3); D.fs(c, null, '#ff5a4a', r * 0.17); },
    daruma: (c, x, y, r) => { D.ell(c, x, y, r * 0.86, r * 0.92); D.fs(c, '#e8402f', '#6a1410', r * 0.12); D.ell(c, x, y - r * 0.16, r * 0.56, r * 0.42); D.fs(c, '#fff0d8', '#6a1410', r * 0.07); for (const s of [-1, 1]) { D.ell(c, x + s * r * 0.24, y - r * 0.16, r * 0.15, r * 0.17); D.fs(c, '#fff', '#2a1410', r * 0.06); D.ell(c, x + s * r * 0.24, y - r * 0.15, r * 0.08, r * 0.09); D.fs(c, '#2a1410'); c.beginPath(); c.moveTo(x + s * r * 0.08, y - r * 0.4); c.lineTo(x + s * r * 0.4, y - r * 0.46); D.fs(c, null, '#2a1410', r * 0.12); } c.beginPath(); c.arc(x, y + r * 0.02, r * 0.12, 0.2, 2.9); D.fs(c, null, '#2a1410', r * 0.07); c.beginPath(); c.moveTo(x - r * 0.4, y + r * 0.44); c.quadraticCurveTo(x, y + r * 0.68, x + r * 0.4, y + r * 0.44); D.fs(c, null, '#ffd25a', r * 0.13); },
    steam: (c, x, y, r) => { D.ell(c, x, y + r * 0.4, r * 0.7, r * 0.5); D.fs(c, '#5cb8a8', '#17403c', r * 0.11); D.ell(c, x, y + r * 0.02, r * 0.36, r * 0.12); D.fs(c, '#8fe0d0', '#17403c', r * 0.09); for (const q of [-0.45, 0, 0.45]) { c.beginPath(); c.moveTo(x + q * r, y - r * 0.16); c.quadraticCurveTo(x + q * r + r * 0.24, y - r * 0.46, x + q * r, y - r * 0.66); c.quadraticCurveTo(x + q * r - r * 0.18, y - r * 0.8, x + q * r + r * 0.06, y - r); c.lineCap = 'round'; D.fs(c, null, '#ff9a5a', r * 0.17); } },
    bench: (c, x, y, r) => { for (let i = 0; i < 2; i++) { D.rr(c, x - r * 0.94 + i * r * 0.98, y - r * 0.44, r * 0.88, r * 0.88, r * 0.2); D.fs(c, '#94602f', '#54290f', r * 0.12); } D.text(c, '+', x + r * 0.5, y, r * 0.9, '#ffe9a8'); },
    evolve: (c, x, y, r) => { FB.drawFace(c, 'ink', x, y + r * 0.16, r * 0.72); I.star(c, x - r * 0.6, y - r * 0.56, r * 0.32); I.star(c, x, y - r * 0.78, r * 0.36); I.star(c, x + r * 0.6, y - r * 0.56, r * 0.32); },
    charm: (c, x, y, r) => FB.drawCharm(c, 'daruma', x, y, r), crown: (c, x, y, r) => FB.drawCrown(c, x, y + r * 0.12, r * 0.74),
    teacup: I.cup, bighead: (c, x, y, r) => { FB.drawFace(c, 'dot', x, y + r * 0.08, r * 0.9, 'happy'); },
    turbo: (c, x, y, r) => { c.lineCap = 'round'; for (const [q, l] of [[-0.5, 0.7], [0, 1], [0.5, 0.6]]) { c.beginPath(); c.moveTo(x - r * l, y + q * r); c.lineTo(x + r * l * 0.6, y + q * r); c.quadraticCurveTo(x + r * l * 1.05, y + q * r - r * 0.05, x + r * l * 0.8, y + q * r - r * 0.36); D.fs(c, null, '#2f8ab0', r * 0.27); D.fs(c, null, '#b8f0ff', r * 0.13); } },
    rainbow: (c, x, y, r) => { ['#ff6a7a', '#ffc04a', '#8fe07a', '#6cc0f8', '#b48cff'].forEach((q, i) => { c.beginPath(); c.arc(x, y + r * 0.3, r * (0.96 - i * 0.13), Math.PI, TAU); c.strokeStyle = q; c.lineWidth = r * 0.14; c.stroke(); }); I.lotus(c, x, y + r * 0.22, r * 0.6); },
  };
  FB.drawSym = (c, k, x, y, r) => { if (SYM[k]) return SYM[k](c, x, y, r); if (FB.BEARS[k]) return FB.drawFace(c, k, x, y, r); if (FB.ENEMIES[k]) return c.drawImage(FB.enemySprite(k, Math.round(r * 4)), x - r, y - r, r * 2, r * 2); if (I[k]) I[k](c, x, y, r); };

  /** Omamori pouch (charms) or wheel wedge plaque (tiles). */
  FB.drawCharm = (c, id, x, y, r) => {
    const d = FB.Relics.get(id), u = r / 50; c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = 'round';
    if (d.tile) {
      const a0 = -Math.PI / 2 - 0.46, a1 = -Math.PI / 2 + 0.46; c.save(); c.translate(0, 74); c.beginPath(); c.arc(0, 0, 122, a0, a1); c.arc(0, 0, 42, a1, a0, true); c.closePath(); const g = c.createLinearGradient(0, -122, 0, -40); g.addColorStop(0, '#e8b070'); g.addColorStop(1, '#a8693a'); D.fs(c, g, '#5a2e12', 5); c.beginPath(); c.arc(0, 0, 114, a0 + 0.05, a1 - 0.05); D.fs(c, null, 'rgba(255,240,200,.6)', 2.6); c.restore();
      D.ell(c, 0, -6, 31, 31); D.fs(c, '#fffbe8', '#7a4520', 3); FB.drawSymbol(c, d.tile, 0, -6, 30);
    } else {
      const [a, b, e] = { common: ['#5a86c8', '#3a5f9e', '#22396b'], rare: ['#e0596a', '#b4344c', '#661a2a'], gold: ['#ffc93c', '#e8951a', '#8a4e06'] }[d.rarity];
      c.beginPath(); c.moveTo(-9, -36); c.bezierCurveTo(-22, -58, 22, -58, 9, -36); D.fs(c, null, '#8a2a2a', 6); D.fs(c, null, '#fff3dc', 3.2);
      c.beginPath(); c.moveTo(-24, -38); c.lineTo(24, -38); c.lineTo(36, -24); c.lineTo(36, 40); c.quadraticCurveTo(36, 47, 29, 47); c.lineTo(-29, 47); c.quadraticCurveTo(-36, 47, -36, 40); c.lineTo(-36, -24); c.closePath(); const g = c.createLinearGradient(-30, -38, 30, 47); g.addColorStop(0, a); g.addColorStop(1, b); D.fs(c, g, e, 4);
      c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.17)'; c.lineWidth = 2; for (let i = -3; i < 4; i++) for (let j = -2; j < 4; j++) { c.beginPath(); c.arc(i * 14 + (j % 2 ? 7 : 0), j * 14, 9, Math.PI, TAU); c.stroke(); } c.restore();
      D.ell(c, 0, 7, 27, 27); D.fs(c, '#fffbe8', e, 2.6); FB.drawSym(c, d.icon, 0, 7, 21); for (const s of [-1, 1]) { D.ell(c, s * 8, -34, 8, 5, s * 0.5); D.fs(c, '#fff3dc', '#8a2a2a', 2); } D.ell(c, 0, -34, 4.6, 4.6); D.fs(c, '#ffd25a', '#8a2a2a', 2);
    }
    c.restore();
  };
  const cc = {}; FB.charmSprite = (id, px) => { px = Math.round(px); const k = id + px; if (!cc[k]) { const s = (cc[k] = D.canvas(px, px)); FB.drawCharm(s.getContext('2d'), id, px / 2, px * 0.53, px * 0.46); } return cc[k]; };
})();
