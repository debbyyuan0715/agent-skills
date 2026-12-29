/* festival-fx.js - the Night-Festival look: paper lanterns, lantern strings, eaves, light pillars, the Golden-Jade summoning circle and hit-stop. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, { clamp } = FB;
  FB.NIGHT = { amber: '#ffb347', gold: '#ffd76a', crimson: '#ff5a4a', rose: '#ff7aa8', jade: '#4fe0b0', plum: '#7a3f86' };
  const N = FB.NIGHT, KINDS = [['#ffc45a', '#ff8a2a', '#b8440f', N.amber], ['#ff8a6a', '#e8392f', '#86131a', N.crimson], ['#fff0b0', '#ffc93c', '#c2780e', N.gold]];

  /** Paper lantern sprite, hanging from (0,0): kind 0 amber, 1 crimson, 2 gold. */
  const cache = {};
  FB.lanternSprite = (kind, r, d) => {
    const key = kind + '|' + Math.round(r * d); if (cache[key]) return cache[key]; const w = r * 3, h = r * 4.4, k = D.canvas(w * d, h * d), c = k.getContext('2d'), [hi, mid, lo] = KINDS[kind], y = r * 1.75; c.scale(d, d); c.translate(w / 2, 0); c.lineJoin = c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, r * 0.7); D.fs(c, null, '#2a1420', r * 0.1);
    const g = c.createRadialGradient(0, y + r * 0.1, r * 0.1, 0, y, r * 1.25); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, hi); g.addColorStop(0.75, mid); g.addColorStop(1, lo);
    D.ell(c, 0, y, r, r * 0.92); D.fs(c, g, FB.mix(lo, '#200a14', 0.45), r * 0.1);
    c.save(); D.ell(c, 0, y, r, r * 0.92); c.clip(); c.strokeStyle = FB.rgba(lo, 0.5); c.lineWidth = r * 0.055; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(0, y + i * r * 0.26, r * 1.05, r * 0.14, 0, 0, Math.PI); c.stroke(); } c.restore();
    for (const [yy, z] of [[y - r * 0.92, 0.52], [y + r * 0.8, 0.44]]) { D.rr(c, -r * z, yy, r * z * 2, r * 0.2, r * 0.08); D.fs(c, '#3b1a24', '#1c0a14', r * 0.06); D.rr(c, -r * z, yy + r * 0.03, r * z * 2, r * 0.05, 1); D.fs(c, '#ffcf6a'); }
    c.beginPath(); c.moveTo(0, y + r); c.lineTo(0, y + r * 1.35); D.fs(c, null, '#ffcf6a', r * 0.09); for (const q of [-1, 0, 1]) { c.beginPath(); c.moveTo(0, y + r * 1.32); c.lineTo(q * r * 0.12, y + r * 1.8); D.fs(c, null, kind === 1 ? '#ffb347' : '#e8392f', r * 0.09); }
    return (cache[key] = k);
  };
  /** A lantern swinging from (x,y). Emits bloom. */
  FB.drawLantern = (c, x, y, r, kind, t, seed, o) => {
    const d = (o && o.d) || 1, k = FB.lanternSprite(kind, r, d), a = Math.sin(t * 0.9 + seed * 1.7) * 0.07 + Math.sin(t * 2.1 + seed) * 0.02, f = FB.flicker(t, seed); c.save(); c.translate(x, y); c.rotate(a); c.drawImage(k, -r * 1.5, 0, r * 3, r * 4.4); c.restore();
    if (FB.glow.on) FB.softLight(c, x - Math.sin(a) * r * 1.8, y + r * 1.8, r * 3.1, r * 3.1, KINDS[kind][3], 0.5 * f * f); // straight onto the canvas: a string across the whole screen would stretch the bloom box
  };
  /** Warm pools the lanterns throw on the floor. The steady part is baked into the backdrop; this is the part that breathes. */
  FB.drawPools = (c, lights, t) => {
    const n = Math.ceil(lights.length * FB.fx.pools); if (!n || !FB.glow.on) return; const st = lights.length / n;
    for (let i = 0; i < n; i++) { const q = lights[Math.floor(i * st)], f = (FB.flicker(t, q.seed) - 0.72) / 0.28; FB.softLight(c, q.x + Math.sin(t * 0.9 + q.seed * 1.7) * q.r * 0.03, q.y, q.r, q.r * (q.sq || 0.66), q.col, q.a * (0.1 + 0.75 * f)); }
  };
  /** Strongest lantern at a point: {k 0..1, col, side}. side says where the light comes from (-1 left, 1 right). */
  FB.lightAt = (lights, x, y, t) => {
    let b = null, top = 0.04; for (const q of lights) { const R = q.r * 1.25, d = Math.hypot(x - q.x, (y - q.y) * 1.25); if (d >= R) continue; const k = 1 - d / R; if (k > top) { top = k; b = q; } }
    return b ? { k: Math.min(1, 0.35 + top * 0.9) * (0.35 + 0.65 * (FB.flicker(t, b.seed) - 0.72) / 0.28 + 0.25), col: b.col, rim: b.rim || (b.rim = FB.mix(b.col, '#ffc861', 0.5)), side: x < b.x ? 1 : -1 } : null;
  };
  /**
   * Warm arc along the lantern side of whatever is already painted on layer c: the silhouette minus itself pushed away from the light, so it follows ears,
   * paws and cheeks and never reaches a face. (x, y) = feet, w x h = box it may touch. Four small copies, no gradient.
   */
  let pad = null;
  FB.rimLight = (c, x, y, w, h, l, k) => {
    const K = c.canvas, m = c.getTransform(), d = m.a, X = Math.max(0, Math.round((x - w / 2) * d + m.e)), Y = Math.max(0, Math.round((y - h) * d + m.f)), W = Math.min(K.width, Math.round((x + w / 2) * d + m.e)) - X, H = Math.min(K.height, Math.round((y - h * 0.045) * d + m.f)) - Y; if (H < 4 || W < 4) return; // the shadow at the feet stays dark
    if (!pad || pad.canvas.width < W || pad.canvas.height < H) pad = D.canvas(Math.max(W, pad ? pad.canvas.width : 0), Math.max(H, pad ? pad.canvas.height : 0)).getContext('2d'); const s = pad, off = Math.max(2, Math.round(h * d * 0.05));
    s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, W, H); s.drawImage(K, X, Y, W, H, 0, 0, W, H); s.globalCompositeOperation = 'destination-out'; s.drawImage(K, X, Y, W, H, -l.side * off, Math.round(off * 0.6), W, H);
    s.globalCompositeOperation = 'source-in'; s.fillStyle = l.rim; s.fillRect(0, 0, W, H);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(0.95, (0.35 + 0.65 * l.k) * k); c.drawImage(pad.canvas, 0, 0, W, H, X, Y, W, H); c.restore();
  };
  /** Out-of-focus lantern motes that wander round the plum-indigo edge of the courtyard, never over its middle. Drawn under every actor and very faint. */
  const bokeh = {};
  const bokehSprite = (col, r) => { const key = col + r; if (bokeh[key]) return bokeh[key]; const S = r * 2 + 4, k = D.canvas(S, S), c = k.getContext('2d'), g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, r + 1); g.addColorStop(0, FB.rgba(col, 0.55)); g.addColorStop(0.72, FB.rgba(col, 0.7)); g.addColorStop(0.86, FB.rgba(FB.mix(col, '#ffffff', 0.4), 0.95)); g.addColorStop(1, FB.rgba(col, 0)); c.fillStyle = g; c.fillRect(0, 0, S, S); return (bokeh[key] = k); };
  FB.drawMotes = (c, L, t, n) => {
    if (!n) return; const B = L.board, d = D.dpr, top = L.fence || 0;
    if (!L.motes) { const r = FB.makeRng(41), h = B.h - top; L.motes = Array.from({ length: 24 }, (_, i) => { const e = i % 4, q = r(), near = 0.015 + r() * 0.07; // two of four ride the horizon and eaves, the rest the sides and the bottom edge
      return { x: B.x + B.w * (e < 2 ? 0.02 + q * 0.96 : e === 2 ? (i % 8 < 4 ? near : 1 - near) : 0.05 + q * 0.9), y: e < 2 ? top * (0.62 + r() * 0.9) : e === 2 ? top + h * q : B.h - h * near, r: Math.round((3 + r() * r() * 11) * L.s * d), col: ['#ffb347', '#ff8a5a', '#ffd76a', '#ff9ac0'][i % 4], v: 0.05 + r() * 0.05, p: r(), a: 0.15 + r() * 0.12, rise: (16 + r() * 22) * L.s, sway: (8 + r() * 14) * L.s }; }); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; const m = Math.min(n, L.motes.length);
    for (let i = 0; i < m; i++) { const q = L.motes[i], k = (t * q.v + q.p) % 1, S = q.r * 2 + 4; c.globalAlpha = q.a * Math.sin(k * Math.PI) * (0.85 + 0.15 * Math.sin(t * 2.3 + i)); c.drawImage(bokehSprite(q.col, q.r), Math.round((q.x + Math.sin(t * 0.35 + q.p * 9) * q.sway) * d - S / 2), Math.round((q.y - (k - 0.5) * q.rise) * d - S / 2)); } c.restore();
  };
  /** Rope that sags between two points; returns the hanging points. */
  FB.garland = (x0, y0, x1, y1, sag, n) => { const l = []; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; l.push({ x: FB.lerp(x0, x1, k), y: FB.lerp(y0, y1, k) + Math.sin(k * Math.PI) * sag }); } return l; };
  FB.drawRope = (c, x0, y0, x1, y1, sag, lw) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.lineCap = 'round'; D.fs(c, null, '#1e0d1a', lw * 1.6); D.fs(c, null, '#8a5a3a', lw * 0.7); };

  /** Deep pavilion eaves along the top edge: ridge beam, rafters, gold caps. h = total height. */
  FB.paintEaves = (c, x, w, h, s) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b1220'); g.addColorStop(0.55, '#5e2c2c'); g.addColorStop(1, '#8a4a30'); c.fillStyle = g; c.fillRect(x, 0, w, h * 0.62);
    c.fillStyle = 'rgba(12,4,18,.5)'; c.fillRect(x, h * 0.62, w, h * 0.16); const st = 38 * s; for (let q = x + 8 * s; q < x + w; q += st) { D.rr(c, q, h * 0.36, 15 * s, h * 0.6, 3 * s); D.fs(c, '#7a3d2c', '#2b101a', 1.6 * s); D.rr(c, q + 2 * s, h * 0.8, 11 * s, h * 0.13, 2 * s); D.fs(c, '#ffc85a', '#7a4208', s); }
    c.fillStyle = 'rgba(255,196,110,.55)'; c.fillRect(x, h * 0.6, w, 1.8 * s); c.fillStyle = 'rgba(255,170,90,.2)'; c.fillRect(x, 0, w, 3 * s);
  };

  /* ---------- extra particle kinds (engine.js asks FB.PFX for anything it does not know) ---------- */
  const lite = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
  const i2 = (k) => (k < 0.5 ? N.gold : N.jade);
  FB.PFX = {
    /** Column of light from (x,y) upwards: size = half width, h = height. */
    pillar(c, p, k) {
      const grow = FB.ease.outCubic(Math.min(1, p.t / 0.16)), a = (k < 0.35 ? 1 : 1 - (k - 0.35) / 0.65) * (p.a || 1), w = p.size * (0.5 + 0.5 * grow) * (1 - k * 0.45), y0 = p.y - p.h * grow;
      lite(c, () => { const sp = FB.lightSprite(p.col || N.gold); for (const [m, q] of [[1.5, 0.4], [0.9, 0.5], [0.4, 0.26]]) { c.globalAlpha = a * q; c.drawImage(sp, 0, 30, 64, 4, p.x - w * m, y0 + p.h * 0.12 * grow, w * m * 2, p.h * 0.88 * grow); c.globalAlpha = a * q * 0.45; c.drawImage(sp, 0, 30, 64, 4, p.x - w * m, y0, w * m * 2, p.h * 0.12 * grow); } c.globalAlpha = a * 0.9; c.drawImage(sp, p.x - w * 2.4, p.y - w * 0.95, w * 4.8, w * 1.9); });
      FB.glow.beam(p.x, y0, p.y, w * 1.5, p.col || N.gold, a * 0.5);
    },
    /** Expanding shock ring that also blooms. */
    shock(c, p, k, a) { const r = FB.lerp(p.r0 || 6, p.size, FB.ease.outCubic(k)), sq = p.sq || 1; c.globalAlpha = a; D.ell(c, p.x, p.y, r, r * sq); D.fs(c, null, p.col || N.gold, (p.lw || 7) * a + 1); D.ell(c, p.x, p.y, r * 0.86, r * 0.86 * sq); D.fs(c, null, '#fff', 2 * a + 0.5); FB.glow.ring(p.x, p.y, r, r * sq, (p.lw || 7) * 2, p.col || N.gold, a * 0.8); },
    /** Golden-jade ring turning round a bear, with sparkles on it. It starts outside the body (size = radius) and only grows, so the face stays clear. */
    shimmer(c, p, k, a) {
      const R = p.size * (0.94 + 0.3 * FB.ease.outCubic(k)), q = Math.min(1, a * 1.5), z = p.lw || 3; c.save(); c.translate(p.x, p.y); c.lineCap = 'round';
      for (const [r, sp, col, w] of [[1, 3.2, N.gold, 1], [1.13, -2.3, '#7dffd0', 0.62]]) { c.strokeStyle = col; for (let i = 0; i < 3; i++) { const s = p.t * sp + (i * TAU) / 3, d = sp > 0 ? 1 : -1; for (const [len, m, al] of [[1.55, 0.45, 0.5], [0.95, 0.8, 0.75], [0.4, 1.15, 1]]) { c.globalAlpha = q * al; c.lineWidth = z * w * m + 0.4; c.beginPath(); c.arc(0, 0, R * r, s - d * len, s, d < 0); c.stroke(); } } }
      for (let i = 0; i < 8; i++) { const s = (i / 8) * TAU - p.t * 1.1, r = R * (1.06 + 0.09 * Math.sin(p.t * 7 + i * 2.4)), tw = 0.55 + 0.45 * Math.sin(p.t * 16 + i * 1.9); c.globalAlpha = q * (0.45 + 0.55 * tw); D.star(c, Math.cos(s) * r, Math.sin(s) * r, z * (1.3 + tw * 1.5), 0.24, 4, s); D.fs(c, i % 2 ? '#d8fff0' : '#fff3c0'); }
      c.restore(); FB.glow.ring(p.x, p.y, R * 1.08, R * 1.08, z * 1.6, i2(k), q * 0.5);
    },
    /** Rising gold mote. */
    ember(c, p, k, a) { c.globalAlpha = Math.min(1, a * 1.6); D.ell(c, p.x + Math.sin(p.t * 3 + p.rot) * 6, p.y, p.size * (1 - k * 0.5), p.size * (1 - k * 0.5)); D.fs(c, p.col || '#ffd98a'); if (FB.glow.on) FB.softLight(c, p.x + Math.sin(p.t * 3 + p.rot) * 6, p.y, p.size * 4, p.size * 4, p.col || N.amber, 0.5); /* drawn directly: motes all over the screen would stretch the bloom box */ },
  };
  /**
   * The big one: pillar, rings, embers. power 1 summon, 2 merge, 3 evolution or jackpot.
   * o.body = {y, r}: a bear stands here (middle and half height). Column, halo and floor rings then go behind it and only a shimmering ring and sparkles stay in front, outside the body.
   */
  FB.burstOfLight = (view, x, y, power, o) => {
    o = o || {}; const fx = view.fx, s = view.L.s, col = o.col || N.gold, ui = o.ui !== false, low = view.g.lowFx, B = o.body, back = !!B;
    fx.add({ kind: 'pillar', x, y, h: (90 + power * 85) * s * (o.k || 1), size: (17 + power * 10) * s, col, life: 0.45 + power * 0.2, ui, back, a: back ? 0.62 : 1 });
    for (let i = 0; i < power; i++) fx.add({ kind: 'shock', x, y, size: (38 + i * 34 + power * 12) * s, sq: 0.5, col: i % 2 ? '#ffffff' : col, life: 0.4 + i * 0.14, lw: 7 * s, ui, back });
    if (B) { fx.add({ kind: 'glow', x, y: B.y, size: B.r * (1.5 + power * 0.25), col: '#ffd98a', life: 0.4 + power * 0.12, a: 0.55, ui, back }); fx.add({ kind: 'shimmer', x, y: B.y, size: B.r * 1.22, life: 0.5 + power * 0.16, lw: (2 + power * 0.5) * s, ui }); }
    const n = low ? power * 2 : power * 5; for (let i = 0; i < n; i++) { const e = i % 2 ? 1 : -1, w = B ? B.r * FB.rand(0.85, 1.5) * e : FB.rand(-20, 20) * power * s; fx.add({ kind: 'ember', x: x + w, y: y - FB.rand(0, 30) * s, vx: FB.rand(-18, 18) * s + (B ? e * 10 * s : 0), vy: -FB.rand(60, 190) * s, size: FB.rand(1.6, 3.4) * s, life: FB.rand(0.6, 1.3), rot: i, col: i % 3 ? '#ffd98a' : col, ui }); }
  };

  /* ---------- Golden-Jade summoning circle ---------- */
  const runes = {};
  const runeRing = (R, d, inner) => { // one ring of glowing glyphs; drawn once, then only rotated
    if (R * d > 180) d *= 0.7; const key = Math.round(R * d) + (inner ? 'i' : 'o'); if (runes[key]) return runes[key]; const S = R * (inner ? 2.42 : 2.62), k = D.canvas(S * d, S * d), c = k.getContext('2d'), col = inner ? '#7dffd0' : '#ffd76a', r = R * (inner ? 1.145 : 1.225), n = inner ? 24 : 16, u = R / 165; c.scale(d, d); c.translate(S / 2, S / 2); c.lineCap = c.lineJoin = 'round';
    if (!inner) { const g = c.createRadialGradient(0, 0, R * 0.98, 0, 0, S / 2); g.addColorStop(0, 'rgba(79,224,176,.62)'); g.addColorStop(0.45, 'rgba(79,224,176,.24)'); g.addColorStop(1, 'rgba(79,224,176,0)'); c.fillStyle = g; D.ell(c, 0, 0, S / 2, S / 2); c.fill(); } // aura baked in, so it costs nothing extra
    c.shadowColor = col; c.shadowBlur = 7 * u * d;
    for (const q of inner ? [-7] : [-9, 9]) { c.beginPath(); c.arc(0, 0, r + q * u, 0, TAU); D.fs(c, null, FB.rgba(col, 0.75), 1.6 * u); }
    for (let i = 0; i < n; i++) {
      c.save(); c.rotate((i / n) * TAU); c.translate(0, -r); c.strokeStyle = c.fillStyle = col; c.lineWidth = 2 * u; const z = 5.4 * u; c.beginPath();
      if (inner) { if (i % 3) { c.moveTo(0, -z * 0.7); c.lineTo(0, z * 0.7); } else { c.arc(0, 0, z * 0.55, 0, TAU); } } else if (i % 4 === 0) { c.moveTo(-z, 0); c.quadraticCurveTo(0, -z * 1.4, z, 0); c.quadraticCurveTo(0, z * 1.4, -z, 0); c.moveTo(-z, 0); c.lineTo(z, 0); }
      else if (i % 4 === 1) { c.moveTo(-z, -z * 0.6); c.lineTo(z, -z * 0.6); c.moveTo(0, -z); c.lineTo(0, z); c.moveTo(-z * 0.7, z * 0.5); c.lineTo(z * 0.7, z * 0.5); } else if (i % 4 === 2) { c.moveTo(-z * 0.9, -z * 0.5); c.lineTo(-z * 0.6, z * 0.8); c.lineTo(z * 0.6, z * 0.8); c.lineTo(z * 0.9, -z * 0.5); c.closePath(); } else { c.moveTo(-z, z * 0.7); c.lineTo(0, -z); c.lineTo(z, z * 0.7); c.moveTo(-z * 0.5, 0); c.lineTo(z * 0.5, 0); }
      c.stroke(); c.restore();
    }
    return (runes[key] = k);
  };
  /** Glowing petals circling the rim; drawn over the wheel. */
  FB.drawOrbit = (c, R, t, power, x, y) => {
    for (let i = 0; i < 9; i++) { const a = t * (0.42 + power * 1.6) + (i / 9) * TAU, r = R * (1.12 + 0.06 * Math.sin(t * 1.7 + i * 2.1)), px = Math.cos(a) * r, py = Math.sin(a) * r, z = R * (0.045 + 0.012 * (i % 3)), jade = i % 3 === 0; c.save(); c.translate(px, py); c.rotate(a + Math.sin(t * 2 + i)); D.ell(c, 0, 0, z, z * 0.52); D.fs(c, jade ? '#c8ffe8' : '#ffd9e6', jade ? '#3fc89a' : '#ff8ab4', z * 0.16); c.restore(); FB.glow.light(x + px, y + py, z * 3.2, jade ? N.jade : N.rose, 0.34); }
  };
  /** Behind and around the wheel. power 0..1 brightens while spinning or on a match. */
  FB.drawCircle = (c, x, y, R, t, power, d) => {
    c.save(); c.translate(x, y);
    for (const [inner, sp] of [[false, 0.16], [true, -0.24]]) { const k = runeRing(R, d, inner), S = R * (inner ? 2.42 : 2.62); c.save(); c.rotate(t * sp * (1 + power * 2)); c.globalAlpha = (inner ? 0.75 : 0.85) * (0.75 + 0.25 * Math.sin(t * 2.2 + (inner ? 1 : 0))) + power * 0.2; c.globalAlpha = Math.min(1, c.globalAlpha + 0.2); c.drawImage(k, -S / 2, -S / 2, S, S); c.restore(); }
    c.restore(); const b = 0.85 + 0.15 * Math.sin(t * 2.2); FB.glow.ring(x, y, R * 1.06, R * 1.06, R * 0.075, N.gold, (0.7 + power * 0.3) * b); FB.glow.ring(x, y, R * 1.19, R * 1.19, R * 0.06, N.jade, (0.6 + power * 0.4) * b); FB.glow.light(x, y, R * 0.62, N.jade, 0.7 + power * 0.3);
  };
})();
