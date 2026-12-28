/* core.js - namespace, maths, seeded random, colour + canvas helpers. Loads in Node too (no DOM at load time). */
(function (g) {
  'use strict';
  const BB = (g.BB = { VERSION: '1.0.0-stage2' });
  const TAU = (BB.TAU = Math.PI * 2);
  BB.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  BB.lerp = (a, b, t) => a + (b - a) * t;
  BB.damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
  BB.rand = (a, b) => a + Math.random() * (b - a);
  BB.pick = (l, r) => l[Math.floor((r ? r() : Math.random()) * l.length)];
  BB.rng = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const E = (BB.ease = {
    out: (t) => 1 - Math.pow(1 - t, 3), in: (t) => t * t * t, io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    elastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 8 - 0.75) * (TAU / 3)) + 1),
    bounce: (t) => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + 0.75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + 0.9375 : n * (t -= 2.625 / d) * t + 0.984375; },
  });
  BB.pulse = (t) => Math.sin(BB.clamp(t, 0, 1) * Math.PI);

  const hexc = new Map();
  const hex = (h) => { let v = hexc.get(h); if (!v) { const n = parseInt(h.slice(1), 16); v = h.length === 4 ? [((n >> 8) & 15) * 17, ((n >> 4) & 15) * 17, (n & 15) * 17] : [(n >> 16) & 255, (n >> 8) & 255, n & 255]; hexc.set(h, v); } return v; };
  BB.mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + [0, 1, 2].map((i) => Math.round(p[i] + (q[i] - p[i]) * t).toString(16).padStart(2, '0')).join(''); };
  BB.rgba = (h, a) => { const p = hex(h); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };

  /* ---- canvas helpers ---- */
  const D = (BB.D = {});
  D.fs = (c, f, s, w) => { if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w || 2; c.stroke(); } };
  D.ell = (c, x, y, rx, ry, r) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), r || 0, 0, TAU); };
  D.rr = (c, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, r)); };
  D.rr4 = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  D.poly = (c, p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
  D.line = (c, p, s, w) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
  D.q = (c, x0, y0, cx, cy, x1, y1, s, w) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.lineCap = 'round'; c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
  D.star = (c, x, y, r, k, rot, n) => { n = n || 5; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n - Math.PI / 2 + (rot || 0), q = i % 2 ? r * (k || 0.5) : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  D.heart = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.9, y - s * 1.1, x, y - s * 0.38); c.bezierCurveTo(x + s * 0.9, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); c.closePath(); };
  D.lg = (c, x0, y0, x1, y1, ...st) => { const gr = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => (Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(st.length > 1 ? i / (st.length - 1) : 0, s))); return gr; };
  D.rg = (c, x, y, r0, r1, ...st) => { const gr = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((s, i) => (Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(i / (st.length - 1), s))); return gr; };
  D.shadow = (c, x, y, rx, ry, a) => { D.ell(c, x, y, rx, ry); c.fillStyle = `rgba(60,30,15,${a})`; c.fill(); D.ell(c, x, y, rx * 0.72, ry * 0.7); c.fill(); };
  D.sparkle = (c, x, y, r, col, rot) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + (rot || 0), q = i % 2 ? r * 0.26 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col || '#fff'; c.fill(); };
  BB.FONT = 'Fredoka, "Baloo 2", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
  /** Text with optional outline. o: {a:align, o:outlineColor, w:outlineWidth, sh:dropShadowColor} */
  D.text = (c, s, x, y, size, col, o) => {
    o = o || {}; c.font = `650 ${size}px ${BB.FONT}`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; s = String(s); y += size * 0.04;
    if (o.max) { const w = c.measureText(s).width; if (w > o.max) { size *= o.max / w; c.font = `650 ${size}px ${BB.FONT}`; } }
    if (o.sh) { c.fillStyle = o.sh; if (o.o) { c.strokeStyle = o.sh; c.lineWidth = o.w || size * 0.22; c.strokeText(s, x, y + size * 0.09); } c.fillText(s, x, y + size * 0.09); }
    if (o.o) { c.strokeStyle = o.o; c.lineWidth = o.w || size * 0.22; c.strokeText(s, x, y); }
    c.fillStyle = col; c.fillText(s, x, y);
  };
  D.width = (c, s, size) => { c.font = `650 ${size}px ${BB.FONT}`; return c.measureText(String(s)).width; };
})(typeof window !== 'undefined' ? window : globalThis);
