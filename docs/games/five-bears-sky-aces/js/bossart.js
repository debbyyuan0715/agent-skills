/* bossart.js - six large, expressive bosses. Drawn live so faces can look, blink, wince and glow. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, B = (FB.BOSSART = {}), sin = Math.sin, cos = Math.cos, lin = D.lin;
  const F = (c, f, s, w) => { c.lineJoin = c.lineCap = 'round'; D.fs(c, f, s, w == null ? 3 : w); };
  const curve = (c, m, ...q) => { c.beginPath(); c.moveTo(m[0], m[1]); for (const p of q) p.length === 4 ? c.quadraticCurveTo(...p) : p.length === 6 ? c.bezierCurveTo(...p) : c.lineTo(...p); };
  const both = (c, fn) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); fn(s); c.restore(); } };
  const hexp = (c, x, y, r, a) => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + cos((i / 6) * TAU + (a || 0)) * r, y + sin((i / 6) * TAU + (a || 0)) * r); c.closePath(); };
  const poly = (c, p, f, s, w) => { D.poly(c, p); F(c, f, s, w || 2.4); };
  /** Big glossy boss face. b: boss state. */
  const face = (c, b, x, y, e, r, o) => {
    o = o || {}; const ink = o.ink || '#2a1626', lx = (b.look || 0) * r * 0.26, bl = (b.t % 3.7) < 0.13 && !b.charge, hurt = b.hurtT > 0 || b.dying, mad = b.phase > 0 || b.charge > 0; c.save(); c.translate(x, y);
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * e, 0);
      if (hurt) D.line(c, [s * r * 0.7, -r * 0.6, -s * r * 0.5, 0, s * r * 0.7, r * 0.6], ink, r * 0.32); else if (bl) { c.beginPath(); c.arc(0, -r * 0.2, r * 0.85, 0.25, Math.PI - 0.25); D.fs(c, null, ink, r * 0.3); }
      else { D.ell(c, 0, 0, r, r * 1.16); F(c, '#fffdf8', ink, r * 0.2); D.ell(c, lx, r * 0.1, r * 0.72, r * 0.9); D.fs(c, D.lin(c, 0, -r, 0, r, ink, o.iris || '#8a4a2a')); D.ell(c, lx, r * 0.06, r * 0.42, r * 0.54); D.fs(c, '#120810'); D.ell(c, lx - r * 0.3, -r * 0.34, r * 0.32, r * 0.36); D.fs(c, '#fff'); D.ell(c, lx + r * 0.3, r * 0.42, r * 0.15, r * 0.15); D.fs(c, '#fff'); }
      if (mad || o.brow) D.line(c, [s * r * 1.05, -r * (mad ? 1.75 : 1.6), -s * r * 0.75, -r * (mad ? 1.12 : 1.5)], ink, r * 0.38); D.ell(c, s * r * 0.95, r * 1.45, r * 0.72, r * 0.42); D.fs(c, o.blush || 'rgba(255,100,130,.55)'); c.restore();
    }
    const m = o.my == null ? r * 1.55 : o.my; if (o.mouth !== false) { if (b.charge > 0.05 || (b.atk && b.at > 0 && b.at < 0.5)) { D.ell(c, 0, m + r * 0.1, r * 0.52, r * (0.35 + 0.35 * (b.charge || 0.6))); F(c, '#8a2438', ink, r * 0.18); D.ell(c, 0, m + r * 0.32, r * 0.28, r * 0.16); D.fs(c, '#ff8f9a'); } else if (hurt) { curve(c, [-r * 0.5, m + r * 0.2], [-r * 0.2, m - r * 0.2, 0, m + r * 0.1], [r * 0.2, m + r * 0.4, r * 0.5, m]); D.fs(c, null, ink, r * 0.24); } else { c.beginPath(); c.arc(0, m - r * 0.35, r * 0.62, 0.45, Math.PI - 0.45); D.fs(c, null, ink, r * 0.24); } } c.restore();
  };

  /* Queen Honeycomb Zeppelin: a honey airship with a royal bee face */
  B.queen = (c, b) => {
    const t = b.t, DK = '#6a3a08', f = Math.abs(sin(t * 17)); both(c, (s) => { c.save(); c.translate(70, -34); c.rotate(-0.5 + f * 0.25); D.ell(c, 24, 0, 40, 15); F(c, 'rgba(236,250,255,.82)', '#7ab0d0', 2.4); D.line(c, [0, 0, 52, 0], 'rgba(122,176,208,.6)', 2); c.restore(); c.save(); c.translate(76, -8); c.rotate(0.15 - f * 0.2); D.ell(c, 18, 0, 28, 10); F(c, 'rgba(236,250,255,.75)', '#7ab0d0', 2.2); c.restore(); void s; });
    D.ell(c, 0, 0, 98, 54); F(c, lin(c, 0, -54, 0, 54, '#fff0a8', '#ffc93c', '#f0981c', '#c86c0a'), DK, 3.6); c.save(); D.ell(c, 0, 0, 96, 52); c.clip(); for (let r = -3; r <= 3; r++) for (let q = -6; q <= 6; q++) { const x = q * 27 + (r % 2) * 13.5, y = r * 23.4; hexp(c, x, y, 14, 0.52); D.fs(c, (q * 7 + r * 3) % 4 === 0 ? 'rgba(255,248,200,.5)' : 'rgba(255,170,30,.16)', 'rgba(170,92,8,.38)', 2); } for (const x of [-74, 74]) { c.fillStyle = 'rgba(106,58,8,.8)'; D.ell(c, x, 0, 9, 60); c.fill(); } c.restore(); D.ell(c, -34, -36, 34, 7, -0.14); D.fs(c, 'rgba(255,255,255,.6)');
    // gondola hive with ports
    c.save(); c.translate(0, 52); D.rr(c, -34, -6, 68, 27, 12); F(c, lin(c, 0, -6, 0, 20, '#e0a04a', '#a8621c'), DK, 3); for (const x of [-20, 0, 20]) { hexp(c, x, 8, 8, 0.52); F(c, b.charge > 0 ? '#ffe86a' : '#5a2f0c', DK, 2); } D.poly(c, [-8, 21, 8, 21, 0, 21 + 20 + (b.charge || 0) * 8]); F(c, '#eef4ff', '#5a6a8a', 2.4); c.restore();
    // drips
    for (const [x, l] of [[-56, 14], [-44, 8], [52, 12], [62, 7]]) { const q = l + sin(t * 2 + x) * 3; curve(c, [x - 5, 34], [x - 4, 40 + q, x, 42 + q], [x + 4, 40 + q, x + 5, 34]); c.closePath(); D.fs(c, '#ffc93c', DK, 1.6); }
    both(c, () => { curve(c, [18, -50], [26, -76, 42, -78 + sin(t * 3) * 3]); D.fs(c, null, DK, 5); D.ell(c, 42, -78 + sin(t * 3) * 3, 7, 7); F(c, '#ffe27a', DK, 2.4); }); D.ell(c, 0, -4, 46, 38); F(c, lin(c, 0, -42, 0, 34, '#fff6cc', '#ffdc7a'), DK, 3); face(c, b, 0, -8, 18, 11, { iris: '#c86c0a' });
    c.save(); c.translate(0, -48 + sin(t * 2) * 1.5); curve(c, [-20, 6], [-24, -18], [-10, -5], [0, -24], [10, -5], [24, -18], [20, 6]); c.closePath(); F(c, lin(c, 0, -22, 0, 6, '#fffbd0', '#ffd23e'), DK, 2.6); for (const [x, y] of [[-24, -18], [0, -24], [24, -18]]) { D.ell(c, x, y, 4, 4); F(c, '#ff6f9d', DK, 1.8); } c.restore();
  };
  /* Great Origami Condor */
  B.condor = (c, b) => {
    const t = b.t, w = sin(t * 2.4) * 13 + (b.gust ? sin(t * 20) * 9 : 0), DK = '#5a1f1a'; both(c, () => { const cols = ['#ff8a5a', '#ffb06a', '#ffd48a', '#5ac8c0', '#3aa0a8']; for (let i = 4; i >= 0; i--) { const x = 34 + i * 23, y = -26 + w * (i / 4) + i * i * 1.6; poly(c, [20 + i * 8, -20 + i * 2, x + 18, y - 14, x + 22, y + 34 - i * 2, 24 + i * 8, 22], cols[i], DK, 2.4); poly(c, [20 + i * 8, -20 + i * 2, x + 18, y - 14, 30 + i * 10, 6], FB.mix(cols[i], '#ffffff', 0.35), DK, 1.6); } });
    poly(c, [-22, 34, 0, 86, 22, 34], '#5ac8c0', DK); poly(c, [-22, 34, -30, 74, 0, 44], '#ffd48a', DK); poly(c, [22, 34, 30, 74, 0, 44], '#ffb06a', DK); poly(c, [0, -44, 40, -8, 26, 34, 0, 50, -26, 34, -40, -8], '#ff8a5a', DK, 3); poly(c, [0, -44, 40, -8, 0, 14], '#ffb48e', DK, 1.8); poly(c, [0, -44, -40, -8, 0, 14], '#ffa078', DK, 1.8); poly(c, [0, 14, 26, 34, 0, 50, -26, 34], '#e86a42', DK, 1.8);
    c.save(); c.translate(0, -18 + sin(t * 2.4) * 3); poly(c, [-15, -34, -26, -62, -4, -40, 0, -70, 4, -40, 26, -62, 15, -34], '#5ac8c0', DK); poly(c, [0, -42, 36, -14, 26, 18, 0, 30, -26, 18, -36, -14], '#fff4e4', DK, 3); poly(c, [0, -42, 36, -14, 0, -6], '#ffffff', 'rgba(90,31,26,.35)', 1.2); face(c, b, 0, -4, 16, 9.6, { mouth: false, iris: '#1f8a88', brow: true }); poly(c, [-11, 9, 11, 9, 0, 34 + (b.charge || 0) * 6], '#ffc42e', DK, 2.6); poly(c, [-11, 9, 11, 9, 0, 18], '#ffe27a', DK, 1.6); c.restore();
  };
  /* Admiral Teapot Leviathan */
  B.teapot = (c, b) => {
    const t = b.t, DK = '#7a2f52', G = '#ffd23e'; for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; D.ell(c, 104 + sin(k * 5 + i) * 8, -44 - k * 54, 8 + k * 14, 7 + k * 11); D.fs(c, `rgba(255,255,255,${0.75 * (1 - k)})`); }
    both(c, () => { curve(c, [40, 40], [84, 44 + sin(t * 2) * 6, 98, 70 + sin(t * 2) * 8], [70, 74, 44, 60]); c.closePath(); F(c, '#7fd8c8', '#1f5a5a', 3); }); c.beginPath(); c.arc(-92, 2, 26, 1.2, 5.1); D.fs(c, null, DK, 17); D.fs(c, null, '#ffd8e6', 10); curve(c, [68, 22], [104, 14, 92, -28], [84, -38], [118, -44], [114, -32], [128, 30, 72, 52]); c.closePath(); F(c, lin(c, 70, 0, 120, 0, '#ffe8f0', '#ff9fc0'), DK, 3.4);
    D.ell(c, 0, 8, 88, 62); F(c, lin(c, 0, -54, 0, 70, '#ffffff', '#fff0f5', '#ffb8d0', '#f08ab0'), DK, 3.8); c.save(); D.ell(c, 0, 8, 86, 60); c.clip(); c.fillStyle = '#7fd8c8'; c.fillRect(-100, 40, 200, 11); c.fillStyle = G; c.fillRect(-100, 51, 200, 4); for (let i = -4; i <= 4; i++) { D.ell(c, i * 21, 45, 4, 4); D.fs(c, '#fff'); } c.restore(); D.ell(c, -40, -26, 26, 9, -0.45); D.fs(c, 'rgba(255,255,255,.95)');
    curve(c, [-46, -40], [0, -62, 46, -40], [0, -28, -46, -40]); F(c, '#ffb0c8', DK, 3); // admiral hat
    c.save(); c.translate(0, -56 + sin(t * 3) * 1.5 - (b.charge || 0) * 5); curve(c, [-54, 6], [-46, -14, -20, -20], [0, -46, 20, -20], [46, -14, 54, 6], [0, -8, -54, 6]); F(c, lin(c, 0, -40, 0, 6, '#5a78d8', '#2f4a9a'), '#1a2458', 3); curve(c, [-54, 6], [0, -8, 54, 6]); D.fs(c, null, G, 5); D.star(c, 0, -18, 10, 0.5); F(c, G, '#8a5a10', 2); c.restore();
    face(c, b, 0, 2, 27, 13, { iris: '#2f8a80' }); both(c, () => { curve(c, [3, 27], [16, 18, 34, 28 + sin(t * 3) * 2], [20, 36, 3, 31]); F(c, '#fff', DK, 2); });
  };
  /* Tempest Cloud Whale */
  B.whale = (c, b) => {
    const t = b.t, DK = '#2a2c6a', w = sin(t * 1.8) * 8; both(c, () => { curve(c, [70, 16], [118, 22 + w, 122, 52 + w], [88, 54, 58, 38]); c.closePath(); F(c, lin(c, 60, 0, 120, 50, '#7a86e0', '#4a54b0'), DK, 3.2); }); curve(c, [-12, 44], [-48, 62 + w, -52, 88 + w], [-18, 84, 0, 66], [18, 84, 52, 88 + w], [48, 62 + w, 12, 44]); c.closePath(); F(c, '#6a76d4', DK, 3.2);
    const puffs = [[-86, -8, 26], [-64, -34, 30], [-30, -48, 32], [8, -52, 33], [44, -42, 31], [76, -20, 28], [92, 6, 20]]; for (const [x, y, r] of puffs) { D.ell(c, x, y + sin(t * 1.5 + x) * 1.5, r + 3, r + 3); D.fs(c, DK); } D.ell(c, 0, 4, 106, 52); F(c, lin(c, 0, -48, 0, 56, '#a8b4ff', '#7480e4', '#525cc0'), DK, 3.6); for (const [x, y, r] of puffs) { D.ell(c, x, y + sin(t * 1.5 + x) * 1.5, r, r); D.fs(c, lin(c, 0, -84, 0, 14, '#ffffff', '#d8def8', '#a0aae8')); }
    c.save(); D.ell(c, 0, 4, 104, 50); c.clip(); D.ell(c, 0, 52, 92, 36); D.fs(c, '#f6f2ff'); for (let i = -4; i <= 4; i++) D.line(c, [i * 18, 24, i * 20, 60], 'rgba(90,96,190,.35)', 3); c.restore(); const z = (t * 3) % 1 < 0.5 || b.charge > 0; both(c, () => D.poly(c, [74, -4, 60, 12, 70, 12, 62, 30, 86, 8, 75, 8, 84, -4]) || F(c, z ? '#fff27a' : '#ffd23e', DK, 2)); face(c, b, 0, 2, 34, 12.5, { iris: '#4a54c8', my: 19 }); if (b.charge > 0) { c.globalAlpha = b.charge; for (let i = 0; i < 5; i++) { const a = t * 6 + i * 1.3; D.line(c, [cos(a) * 80, -50 + sin(a) * 18, cos(a) * 92 + 6, -60 + sin(a) * 22, cos(a) * 88 - 4, -66 + sin(a) * 20, cos(a) * 104, -76 + sin(a) * 24], '#fff27a', 3); } c.globalAlpha = 1; }
    curve(c, [-7, -82], [-14, -104, -24, -100 + sin(t * 5) * 4]); D.fs(c, null, '#bfeaff', 7); curve(c, [3, -82], [10, -108, 24, -102 + sin(t * 5 + 1) * 4]); D.fs(c, null, '#e8f8ff', 7);
  };
  /* Emperor Starlight Sky-Dragon */
  B.dragon = (c, b) => {
    const t = b.t, DK = '#141a52', N = 26, pos = (i) => { const a = t * 0.55 - i * 0.155 - 0.5; return [sin(a) * 104, -34 + sin(a * 2) * 24 - (i > 16 ? (i - 16) * 1.5 : 0)]; };
    for (let i = N; i >= 0; i--) { const [x, y] = pos(i), r = 27 - i * 0.72; D.ell(c, x, y, r + 2.6, r + 2.6); D.fs(c, DK); } for (let i = N; i >= 0; i--) { const [x, y] = pos(i), r = 27 - i * 0.72, k = i / N; D.poly(c, [x - r * 0.4, y - r * 0.8, x, y - r * 1.5, x + r * 0.4, y - r * 0.8]); F(c, '#ffd86a', DK, 1.8); D.ell(c, x, y, r, r); D.fs(c, D.lin(c, 0, y - r, 0, y + r, FB.mix('#a8fff0', '#e8c8ff', k), FB.mix('#2aa0c0', '#8a4ad0', k))); D.ell(c, x, y + r * 0.42, r * 0.6, r * 0.42); D.fs(c, 'rgba(255,246,210,.7)'); if (i % 4 === 2) { D.star(c, x - r * 0.3, y - r * 0.35, 4, 0.4, 4); D.fs(c, '#fff'); } }
    both(c, () => { curve(c, [44, 4], [92, -26 + sin(t * 3) * 8, 108, 6 + sin(t * 3) * 10], [84, 6, 80, 22], [64, 18, 42, 30]); c.closePath(); F(c, lin(c, 44, 0, 108, 0, '#5ad8e0', '#8a6af0'), DK, 2.8); curve(c, [22, -34], [26, -80, 58, -92], [52, -72, 56, -58], [44, -52, 40, -26]); c.closePath(); F(c, lin(c, 0, -90, 0, -26, '#fff8c8', '#ffcf4a'), DK, 2.8); curve(c, [40, 34], [84, 40, 92, 74 + sin(t * 2.6) * 10]); D.fs(c, null, DK, 7); D.fs(c, null, '#fff2b0', 4); });
    D.ell(c, 0, 4, 60, 50); F(c, D.rad(c, -14, -18, 78, '#d0fff4', '#4ac4d4', '#3a62d0'), DK, 3.6); D.ell(c, 0, 34, 40, 25); F(c, lin(c, 0, 10, 0, 58, '#fffbe4', '#ffe0b0'), DK, 2.8); both(c, () => { D.ell(c, 13, 26, 3.4, 4.6); D.fs(c, DK); curve(c, [52, 6], [70, 14, 60, 30], [54, 26, 50, 24]); c.closePath(); F(c, '#b08aff', DK, 2.2); }); face(c, b, 0, -4, 25, 13, { iris: '#5a3ad0', my: 47, blush: 'rgba(255,130,200,.6)' });
    c.save(); c.translate(0, -44 + sin(t * 2) * 1.5); D.star(c, 0, -4, 19 + (b.charge || 0) * 6, 0.45, 8, t * 0.6); D.fs(c, 'rgba(255,240,150,.6)'); D.star(c, 0, -4, 14, 0.5); F(c, '#fff6b0', '#b8741a', 2.4); c.restore();
  };
  /* The Golden Crown: a cheerful living crown with five world gems and feathered wings */
  B.crown = (c, b) => {
    const t = b.t, DK = '#7a3f08', gem = ['#ffb52e', '#ff7a4a', '#ff8fc0', '#8a7af0', '#4ae0d0'], fl = sin(t * 3) * 9; both(c, () => { for (let i = 3; i >= 0; i--) { curve(c, [58, -4 + i * 9], [108 - i * 8, -58 + fl + i * 24, 128 - i * 13, -26 + fl + i * 25], [100 - i * 9, 6 + i * 13, 58, 16 + i * 8]); c.closePath(); F(c, lin(c, 58, 0, 126, 0, '#ffffff', ['#fff0c0', '#ffd8e8', '#d8f0ff', '#e4dcff'][i]), DK, 2.6); } });
    c.save(); c.rotate(t * 0.25); D.star(c, 0, 0, 112, 0.86, 16); c.globalAlpha = 0.28; D.fs(c, '#fff2a0'); c.globalAlpha = 1; c.restore(); const pts = [[-84, -46], [-44, -74], [0, -92], [44, -74], [84, -46]]; curve(c, [-76, 40], [-84, -46], [-58, -14], [-44, -74], [-22, -26], [0, -92], [22, -26], [44, -74], [58, -14], [84, -46], [76, 40], [0, 62, -76, 40]); c.closePath(); F(c, lin(c, 0, -90, 0, 60, '#fffbd8', '#ffdf6a', '#ffb52e', '#e08a14'), DK, 4); curve(c, [-76, 40], [0, 62, 76, 40], [74, 62], [0, 86, -74, 62]); c.closePath(); F(c, lin(c, 0, 40, 0, 84, '#ff7fae', '#d83a78'), DK, 3.6); for (let i = -3; i <= 3; i++) { D.ell(c, i * 20, 66 - Math.abs(i) * 3.4, 5, 5); F(c, '#fff', DK, 1.8); }
    pts.forEach(([x, y], i) => { const on = b.phase >= i, r = 11 + (b.phase === i ? 2.5 + sin(t * 8) * 1.5 : 0); if (b.phase === i) { D.ell(c, x, y, r * 2.2, r * 2.2); D.fs(c, D.rad(c, x, y, r * 2.2, FB.rgba(gem[i], 0.8), FB.rgba(gem[i], 0))); } D.ell(c, x, y, r, r); F(c, on ? D.rad(c, x - 3, y - 4, r * 1.2, '#ffffff', gem[i], FB.mix(gem[i], '#3a1020', 0.25)) : '#c8b890', DK, 2.8); D.ell(c, x - 3.4, y - 4, 3, 2, -0.6); D.fs(c, '#fff'); }); D.line(c, [-66, 30, -72, -22], 'rgba(255,255,255,.75)', 5); face(c, b, 0, 4, 27, 14, { iris: '#c86a10' });
  };

  /** Full boss draw with telegraph glow, flash and death tremble. */
  FB.drawBoss = (c, b, big) => {
    const k = b.rx / b.d.rx, br = 1 + sin(b.t * 2.2) * 0.012, inn = b.enter > 0; c.save(); c.translate(b.x, b.y); if (b.charge > 0) { const R = b.rx * (1.5 - b.charge * 0.35); D.ell(c, 0, 0, R, R * 0.72); c.strokeStyle = `rgba(255,80,160,${0.35 + b.charge * 0.55})`; c.lineWidth = 3 + b.charge * 5; c.stroke(); D.ell(c, 0, 0, b.rx * 1.12, b.ry * 1.25); c.fillStyle = `rgba(255,170,210,${b.charge * 0.35})`; c.fill(); }
    c.rotate(Math.max(-0.16, Math.min(0.16, (b.vx || 0) * 0.0009))); c.scale(k * br * (big ? 1.12 : 1), k * (2 - br) * (big ? 1.12 : 1)); if (b.dying) c.globalAlpha = 0.6 + 0.4 * Math.abs(sin(b.t * 24)); (B[b.id] || B.queen)(c, b); c.restore(); if (b.flash > 0) { c.save(); c.globalAlpha = 0.2; D.ell(c, b.x, b.y, b.rx * 0.98, b.ry * 0.98); c.fillStyle = '#fff'; c.fill(); c.restore(); } void inn;
  };
})();
