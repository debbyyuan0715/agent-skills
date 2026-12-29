/* postfx.js - selective bloom. Emitters call FB.glow.light()/ellipse() while the frame is drawn; flush() blurs the small buffer and adds it on top.
   Quarter resolution, two smooth up-scales instead of a filter, and only the touched rectangle is composited, so it stays cheap on a CPU canvas. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, Q = 0.25;

  /**
   * Everything a graphics tier decides. sky: ms between backdrop repaints (0 = baked once into the background), par: parallax strength,
   * trail: projectile history length, wheel: motion-blur copies, ghosts: afterimages, spill: lantern light on characters, foeSpill: the same as a rim on enemies,
   * pools: share of the flickering floor lights, bloom: strength of the bloom buffer (0 = never used), edge: screen-edge pulses,
   * motes: lantern bokeh drifting round the edge of the courtyard,
   * skip / idle: in economy mode a character in action is repainted every skip-th frame, one that is only breathing every idle-th (both still move every frame).
   */
  FB.QUALITY = {
    low: { id: 'low', name: 'Low', dpr: 1, softDpr: 1, maxP: 110, sky: 0, stars: 0, clouds: 0, par: 0, trail: 0, wheel: 0, ghosts: 0, spill: 0, foeSpill: 0, pools: 0, bloom: 0, edge: 0, motes: 0, skip: 3, idle: 3 },
    med: { id: 'med', name: 'Med', dpr: 1.5, softDpr: 1.25, maxP: 220, sky: 60, stars: 26, clouds: 1, par: 0.5, trail: 7, wheel: 1, ghosts: 1, spill: 0.6, foeSpill: 0, pools: 0.5, bloom: 0.5, edge: 0.6, motes: 9, skip: 2, idle: 4 },
    high: { id: 'high', name: 'High', dpr: 2, softDpr: 1.5, maxP: 340, sky: 30, stars: 56, clouds: 2, par: 1, trail: 13, wheel: 3, ghosts: 3, spill: 1, foeSpill: 1, pools: 1, bloom: 0.62, edge: 1, motes: 20, skip: 2, idle: 4 },
  };
  FB.GFX_IDS = ['low', 'med', 'high']; FB.fx = FB.QUALITY.high;
  /** Lantern flame, 0.72..1: slow breathing plus two quicker harmonics. Everything lit by the same lantern asks with the same seed, so it flickers together. */
  FB.flicker = (t, seed) => 0.88 + 0.07 * Math.sin(t * 1.9 + seed * 2.3) + 0.035 * Math.sin(t * 4.7 + seed * 5.1) + 0.015 * Math.sin(t * 9.1 + seed * 8.7);

  /** Cached soft light sprite. */
  const sprites = {};
  FB.lightSprite = (col) => {
    if (sprites[col]) return sprites[col]; const k = D.canvas(64, 64), c = k.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, FB.rgba(FB.mix(col, '#ffffff', 0.45), 0.95)); g.addColorStop(0.18, FB.rgba(col, 0.62)); g.addColorStop(0.5, FB.rgba(col, 0.2)); g.addColorStop(1, FB.rgba(col, 0));
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (sprites[col] = k);
  };
  /**
   * The same light already scaled to w x h device pixels, or null the first time a size is asked for (one-off sizes are not worth keeping).
   * On a CPU canvas a 1:1 copy at whole pixels costs a third of a smoothed scale, and a busy frame draws about fifty lights.
   */
  let sized = new Map(), sizedPx = 0; const seen = new Set();
  const stamp = (col, w, h) => {
    const key = col + w + 'x' + h, k = sized.get(key); if (k) return k; if (!seen.has(key)) { if (seen.size > 900) seen.clear(); seen.add(key); return null; }
    if ((sizedPx += w * h) > 7e6) { sized = new Map(); sizedPx = w * h; } const n = D.canvas(w, h); n.getContext('2d').drawImage(FB.lightSprite(col), 0, 0, w, h); sized.set(key, n); return n;
  };
  const step = (v) => { const q = v < 48 ? 2 : v < 128 ? 4 : v < 320 ? 8 : 16; return Math.max(2, Math.round(v / q) * q); };
  /** Draws a soft additive light straight onto a canvas (works with bloom off, too). */
  FB.softLight = (c, x, y, rx, ry, col, a) => {
    if (FB.softwareGL) { const m = c.getTransform(); if (!m.b && !m.c && m.a > 0 && m.d > 0) { const w = step(rx * 2 * m.a), h = step(ry * 2 * m.d), k = stamp(col, w, h); if (k) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.drawImage(k, Math.round(x * m.a + m.e - w / 2), Math.round(y * m.d + m.f - h / 2)); c.restore(); return; } } }
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.drawImage(FB.lightSprite(col), x - rx, y - ry, rx * 2, ry * 2); c.restore(); };

  FB.Glow = class {
    constructor() { this.on = true; this.buf = true; this.k = 0.6; this.low = false; this.a = null; this.n = 0; this.flushed = 0; this.box = [1e9, 1e9, -1e9, -1e9]; }
    resize(W, H) { const w = Math.ceil(W * Q) + 2, h = Math.ceil(H * Q) + 2; if (this.a && this.a.width === w && this.a.height === h) return; this.a = D.canvas(w, h); this.b = D.canvas(w / 2, h / 2); this.c = this.a.getContext('2d'); this.d = this.b.getContext('2d'); this.W = W; this.H = H; }
    grow(x, y, rx, ry) { const b = this.box; b[0] = Math.min(b[0], x - rx); b[1] = Math.min(b[1], y - ry); b[2] = Math.max(b[2], x + rx); b[3] = Math.max(b[3], y + ry); this.n++; }
    light(x, y, r, col, a, sq) { if (!this.on || !this.buf || !this.c || a <= 0.01) return; const c = this.c, ry = r * (sq || 1); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(FB.lightSprite(col), (x - r) * Q, (y - ry) * Q, r * 2 * Q, ry * 2 * Q); this.grow(x, y, r, ry); }
    /** Glowing outline: wheel rims, telegraphs, shock rings. */
    ring(x, y, rx, ry, lw, col, a) { if (!this.on || !this.buf || !this.c || a <= 0.01) return; const c = this.c; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.beginPath(); c.ellipse(x * Q, y * Q, Math.max(0.1, rx * Q), Math.max(0.1, ry * Q), 0, 0, TAU); c.strokeStyle = col; c.lineWidth = Math.max(1, lw * Q); c.stroke(); this.grow(x, y, rx + lw + 8, ry + lw + 8); }
    /** Vertical beam. */
    beam(x, y0, y1, w, col, a) { if (!this.on || !this.buf || !this.c || a <= 0.01) return; const c = this.c; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(FB.lightSprite(col), 0, 30, 64, 4, (x - w) * Q, y0 * Q, w * 2 * Q, (y1 - y0) * Q); this.grow(x, (y0 + y1) / 2, w, (y1 - y0) / 2); }
    flush(c, k) {
      if (!this.n) return; const b = this.box, pad = 10, x0 = Math.max(0, Math.floor((b[0] - pad) / 8) * 8), y0 = Math.max(0, Math.floor((b[1] - pad) / 8) * 8), x1 = Math.min(this.W, b[2] + pad), y1 = Math.min(this.H, b[3] + pad); this.n = 0; this.box = [1e9, 1e9, -1e9, -1e9];
      if (x1 > x0 && y1 > y0) {
        const sx = x0 * Q, sy = y0 * Q, sw = Math.ceil((x1 - x0) * Q), sh = Math.ceil((y1 - y0) * Q), w = sw / Q, h = sh / Q; 
        if (!this.low) { const d = this.d, a = this.c; d.globalCompositeOperation = 'copy'; d.drawImage(this.a, sx, sy, sw, sh, 0, 0, sw / 2, sh / 2); a.globalCompositeOperation = 'lighter'; a.globalAlpha = 0.85; a.drawImage(this.b, 0, 0, sw / 2, sh / 2, sx, sy, sw, sh); } // the wide blur is added while still small
        c.save(); c.globalCompositeOperation = 'screen'; c.imageSmoothingEnabled = true; c.globalAlpha = this.k * (k || 1); /* screen keeps bright sprites from clipping to white, however many lights overlap */ c.drawImage(this.a, sx, sy, sw, sh, x0, y0, w, h);
        c.restore(); this.flushed++;
      }
      this.c.globalCompositeOperation = 'source-over'; this.c.globalAlpha = 1; this.c.clearRect(0, 0, this.a.width, this.a.height);
    }
  };
  FB.glow = new FB.Glow();

  /** Soft coloured frame, clear in the middle. Drawn once at a tiny size and stretched. */
  const edges = {};
  FB.edgeGlow = (c, x, y, w, h, col, a) => {
    if (a < 0.01) return; let k = edges[col];
    if (!k) { k = edges[col] = D.canvas(64, 64); const q = k.getContext('2d'); for (const [x0, y0, x1, y1] of [[0, 0, 15, 0], [64, 0, 49, 0], [0, 0, 0, 13], [0, 64, 0, 51]]) { const g = q.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, FB.rgba(col, 0.75)); g.addColorStop(0.4, FB.rgba(col, 0.26)); g.addColorStop(1, FB.rgba(col, 0)); q.fillStyle = g; q.fillRect(0, 0, 64, 64); } }
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(k, x, y, w, h); c.restore();
  };

  /** Tapered, glowing ribbon through screen points (oldest first). w = half width at the head. Nested solid slices, each shorter, slimmer and brighter: crisp edges and no gradient to build. core = white-hot centre. */
  FB.ribbon = (c, pts, w, tail, head, a, core) => {
    const n = pts.length; if (n < 2) return; const N = [];
    for (let i = 0; i < n; i++) { const u = pts[Math.max(0, i - 1)], v = pts[Math.min(n - 1, i + 1)], dx = v.x - u.x, dy = v.y - u.y, m = Math.hypot(dx, dy) || 1; N.push(-dy / m, dx / m); }
    const slice = (from, k, col, al) => { // from: 0..1 along the ribbon where this slice comes to its point
      const s = from * (n - 1), i0 = Math.floor(s), f = s - i0, p = pts[i0], q = pts[Math.min(n - 1, i0 + 1)], span = n - 1 - s; if (span <= 0) return; c.globalAlpha = Math.min(1, a * al); c.fillStyle = col; c.beginPath(); c.moveTo(p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f);
      for (let i = i0 + 1; i < n; i++) { const z = (w * k * (i - s)) / span; c.lineTo(pts[i].x + N[i * 2] * z, pts[i].y + N[i * 2 + 1] * z); } for (let i = n - 1; i > i0; i--) { const z = (w * k * (i - s)) / span; c.lineTo(pts[i].x - N[i * 2] * z, pts[i].y - N[i * 2 + 1] * z); } c.closePath(); c.fill();
    };
    c.save(); c.globalCompositeOperation = 'lighter'; slice(0, 1, tail, 0.34); slice(0.25, 0.8, tail, 0.36); slice(0.48, 0.6, head, 0.55); if (core) slice(0.62, 0.32, core, 0.95); c.restore();
  };
})();
