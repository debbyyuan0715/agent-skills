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
    const d = (o && o.d) || 1, k = FB.lanternSprite(kind, r, d), a = Math.sin(t * 0.9 + seed * 1.7) * 0.07 + Math.sin(t * 2.1 + seed) * 0.02, f = 0.86 + 0.09 * Math.sin(t * 5.3 + seed * 3) + 0.05 * Math.sin(t * 11 + seed * 7); c.save(); c.translate(x, y); c.rotate(a); c.drawImage(k, -r * 1.5, 0, r * 3, r * 4.4); c.restore();
    if (FB.glow.on) FB.softLight(c, x - Math.sin(a) * r * 1.8, y + r * 1.8, r * 3.1, r * 3.1, KINDS[kind][3], 0.42 * f); // straight onto the canvas: a string across the whole screen would stretch the bloom box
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
  FB.PFX = {
    /** Column of light from (x,y) upwards: size = half width, h = height. */
    pillar(c, p, k) {
      const grow = FB.ease.outCubic(Math.min(1, p.t / 0.16)), a = k < 0.35 ? 1 : 1 - (k - 0.35) / 0.65, w = p.size * (0.5 + 0.5 * grow) * (1 - k * 0.45), y0 = p.y - p.h * grow;
      lite(c, () => { const sp = FB.lightSprite(p.col || N.gold); for (const [m, q] of [[1.5, 0.4], [0.9, 0.5], [0.4, 0.26]]) { c.globalAlpha = a * q; c.drawImage(sp, 0, 30, 64, 4, p.x - w * m, y0 + p.h * 0.12 * grow, w * m * 2, p.h * 0.88 * grow); c.globalAlpha = a * q * 0.45; c.drawImage(sp, 0, 30, 64, 4, p.x - w * m, y0, w * m * 2, p.h * 0.12 * grow); } c.globalAlpha = a * 0.9; c.drawImage(sp, p.x - w * 2.4, p.y - w * 0.95, w * 4.8, w * 1.9); });
      FB.glow.beam(p.x, y0, p.y, w * 1.5, p.col || N.gold, a * 0.5);
    },
    /** Expanding shock ring that also blooms. */
    shock(c, p, k, a) { const r = FB.lerp(p.r0 || 6, p.size, FB.ease.outCubic(k)), sq = p.sq || 1; c.globalAlpha = a; D.ell(c, p.x, p.y, r, r * sq); D.fs(c, null, p.col || N.gold, (p.lw || 7) * a + 1); D.ell(c, p.x, p.y, r * 0.86, r * 0.86 * sq); D.fs(c, null, '#fff', 2 * a + 0.5); FB.glow.ring(p.x, p.y, r, r * sq, (p.lw || 7) * 2, p.col || N.gold, a * 0.8); },
    /** Rising gold mote. */
    ember(c, p, k, a) { c.globalAlpha = Math.min(1, a * 1.6); D.ell(c, p.x + Math.sin(p.t * 3 + p.rot) * 6, p.y, p.size * (1 - k * 0.5), p.size * (1 - k * 0.5)); D.fs(c, p.col || '#ffd98a'); if (FB.glow.on) FB.softLight(c, p.x + Math.sin(p.t * 3 + p.rot) * 6, p.y, p.size * 4, p.size * 4, p.col || N.amber, 0.5); /* drawn directly: motes all over the screen would stretch the bloom box */ },
  };
  /** The big one: pillar, rings, embers. power 1 summon, 2 merge, 3 evolution or jackpot. */
  FB.burstOfLight = (view, x, y, power, o) => {
    o = o || {}; const fx = view.fx, s = view.L.s, col = o.col || N.gold, ui = o.ui !== false, low = view.g.lowFx;
    fx.add({ kind: 'pillar', x, y, h: (90 + power * 85) * s * (o.k || 1), size: (17 + power * 10) * s, col, life: 0.45 + power * 0.2, ui });
    for (let i = 0; i < power; i++) fx.add({ kind: 'shock', x, y, size: (38 + i * 34 + power * 12) * s, sq: o.flat ? 0.5 : 0.5, col: i % 2 ? '#ffffff' : col, life: 0.4 + i * 0.14, lw: 7 * s, ui });
    const n = low ? power * 2 : power * 5; for (let i = 0; i < n; i++) fx.add({ kind: 'ember', x: x + FB.rand(-20, 20) * power * s, y: y - FB.rand(0, 30) * s, vx: FB.rand(-18, 18) * s, vy: -FB.rand(60, 190) * s, size: FB.rand(1.6, 3.4) * s, life: FB.rand(0.6, 1.3), rot: i, col: i % 3 ? '#ffd98a' : col, ui });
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
