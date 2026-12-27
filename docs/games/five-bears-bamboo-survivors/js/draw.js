/* draw.js - Canvas 2D helpers: shapes, vector text, wood/paper/button materials, sprite cache. */
(function () {
  'use strict';
  const FB = window.FB, TAU = FB.TAU, D = (FB.D = {});
  D.ell = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); };
  D.fs = (c, fill, stroke, lw) => { if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } };
  D.rr = (c, x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  D.star = (c, x, y, r, inner, n, rot) => { n = n || 5; inner = inner || 0.48; rot = rot == null ? -Math.PI / 2 : rot; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, q = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  D.poly = (c, p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
  D.line = (c, p, col, lw) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
  D.lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((q, i) => g.addColorStop(s.length > 1 ? i / (s.length - 1) : 0, q)); return g; };
  D.rad = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach((q, i) => g.addColorStop(i / (s.length - 1), q)); return g; };
  D.canvas = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; };
  D.shadow = (c, x, y, rx, ry, a) => { c.fillStyle = `rgba(30,24,40,${a == null ? 0.2 : a})`; D.ell(c, x, y, rx, ry); c.fill(); };

  /* ---------- vector text: outlines from glyphs.js, identical on every machine ---------- */
  const G = window.FB_GLYPHS, paths = {}, gp = (ch) => paths[ch] || (paths[ch] = new Path2D((G[ch] || G['?'])[1]));
  D.textW = (s, size, tr) => { let w = 0; s = String(s); for (let i = 0; i < s.length; i++) w += (G[s[i]] || G['?'])[0] + (tr || 0); return ((w - (tr || 0)) * size) / 100; };
  /** Text centred vertically on y (cap height). align: center|left|right */
  D.text = (c, s, x, y, size, fill, stroke, lw, align, tr) => {
    s = String(s); tr = tr || 0; const k = size / 100, w = D.textW(s, size, tr), x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2; c.save(); c.translate(x0, y + size * 0.3); c.scale(k, k);
    if (stroke) { c.save(); c.lineJoin = 'round'; c.strokeStyle = stroke; c.lineWidth = (lw || size * 0.2) / k; for (let i = 0; i < s.length; i++) { c.stroke(gp(s[i])); c.translate((G[s[i]] || G['?'])[0] + tr, 0); } c.restore(); }
    c.fillStyle = fill; for (let i = 0; i < s.length; i++) { c.fill(gp(s[i])); c.translate((G[s[i]] || G['?'])[0] + tr, 0); } c.restore(); return w;
  };
  /** Shrinks to fit maxW. */
  D.fit = (c, s, x, y, size, maxW, fill, stroke, lw, align) => { const w = D.textW(s, size); return D.text(c, s, x, y, w > maxW ? (size * maxW) / w : size, fill, stroke, lw, align); };

  /* ---------- sprite cache ---------- */
  const cache = new Map();
  /** Canvas of w x h logical px at `scale`, origin centred, drawn once by fn(c). */
  D.sprite = (key, w, h, scale, fn) => { const k = key + '@' + scale.toFixed(2); let s = cache.get(k); if (!s) { s = D.canvas(w * scale, h * scale); s.lw = w; s.lh = h; const c = s.getContext('2d'); c.scale(scale, scale); c.translate(w / 2, h / 2); fn(c); cache.set(k, s); if (cache.size > 1400) { const it = cache.keys(); for (let i = 0; i < 300; i++) cache.delete(it.next().value); } } return s; };
  D.cacheSize = () => cache.size;
  D.put = (c, s, x, y, k) => { k = k || 1; c.drawImage(s, x - (s.lw * k) / 2, y - (s.lh * k) / 2, s.lw * k, s.lh * k); };
  D.scaleOf = (c) => { const m = c.getTransform(); return Math.min(3, Math.max(0.5, Math.ceil(Math.hypot(m.a, m.b) * 4) / 4)); };

  /* ---------- materials ---------- */
  D.wood = (c, x, y, w, h, r, o) => {
    o = o || {}; const base = o.base || '#c98a4b', rng = FB.makeRng((x * 7 + y * 13 + w * 3) | 0), v = o.vertical;
    if (o.shadow !== false) { c.fillStyle = 'rgba(40,24,16,.25)'; D.rr(c, x + 1, y + 6, w - 2, h, r); c.fill(); }
    c.save(); D.rr(c, x, y, w, h, r); c.fillStyle = v ? D.lin(c, x, y, x + w, y, FB.mix(base, '#ffe8c0', 0.35), base, FB.mix(base, '#4a2412', 0.28)) : D.lin(c, x, y, x, y + h, FB.mix(base, '#ffe8c0', 0.35), base, FB.mix(base, '#4a2412', 0.28)); c.fill(); c.clip();
    const n = Math.max(3, ((v ? w : h) / 8) | 0); for (let i = 0; i < n; i++) { const p = ((i + rng()) / n) * (v ? w : h), am = 1.5 + rng() * 3, ph = rng() * 6, len = v ? h : w; c.strokeStyle = rng() > 0.4 ? 'rgba(80,38,14,.13)' : 'rgba(255,236,190,.18)'; c.lineWidth = 0.7 + rng() * 1.4; c.beginPath(); for (let k = 0; k <= 10; k++) { const q = (k / 10) * len, f = p + Math.sin(ph + k * 0.6) * am; v ? c.lineTo(x + f, y + q) : c.lineTo(x + q, y + f); } c.stroke(); }
    c.restore(); D.rr(c, x + 2, y + 2, w - 4, h - 4, r - 2); D.fs(c, null, 'rgba(255,240,205,.55)', 1.6); D.rr(c, x, y, w, h, r); D.fs(c, null, o.edge || '#6b3d1d', o.lw || 2.6);
  };
  D.paper = (c, x, y, w, h, r, o) => {
    o = o || {}; if (o.shadow !== false) { c.fillStyle = 'rgba(40,24,16,.22)'; D.rr(c, x, y + 5, w, h, r); c.fill(); }
    D.rr(c, x, y, w, h, r); D.fs(c, D.lin(c, x, y, x, y + h, o.top || '#fffdf3', o.bottom || '#fbeccb'), o.edge || '#a8763f', o.lw || 2.6); D.rr(c, x + 4, y + 4, w - 8, h - 8, Math.max(2, r - 4)); D.fs(c, null, o.inner || 'rgba(214,168,104,.4)', 1.4);
  };
  /** Chunky glossy button; returns the press offset. st: {press, hover, off, r} */
  D.button = (c, r, col, st) => {
    st = st || {}; const p = st.press ? 4 : 0, x = r.x, y = r.y + p, w = r.w, h = r.h - 5, q = st.r || Math.min(20, h * 0.42), b = st.off ? '#b9b0a2' : col, dk = FB.mix(b, '#3a1a10', 0.5);
    c.fillStyle = 'rgba(40,18,8,.22)'; D.rr(c, x, r.y + 8, w, h, q); c.fill(); D.rr(c, x, r.y + 5, w, h, q); D.fs(c, dk, dk, 2.4); D.rr(c, x, y, w, h, q); D.fs(c, D.lin(c, 0, y, 0, y + h, FB.mix(b, '#ffffff', st.hover ? 0.5 : 0.34), b, FB.mix(b, '#3a1808', 0.1)), dk, 2.4);
    c.fillStyle = 'rgba(255,255,255,.32)'; D.rr(c, x + 6, y + 4, w - 12, h * 0.3, q * 0.7); c.fill(); return p;
  };
  D.leaf = (c, x, y, r, a, f, s, lw) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 0.95, r, 0); c.quadraticCurveTo(0, r * 0.95, -r, 0); D.fs(c, f, s, lw || r * 0.14); if (s) { c.beginPath(); c.moveTo(-r * 0.8, 0); c.lineTo(r * 0.6, 0); D.fs(c, null, s, (lw || r * 0.14) * 0.7); } c.restore(); };
  D.maple = (c, x, y, r, a, f, s) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); const P = [0, -1, 0.2, -0.55, 0.62, -0.72, 0.5, -0.28, 1, -0.12, 0.62, 0.16, 0.7, 0.55, 0.26, 0.42, 0.06, 0.66, 0.06, 1, -0.06, 1, -0.06, 0.66, -0.26, 0.42, -0.7, 0.55, -0.62, 0.16, -1, -0.12, -0.5, -0.28, -0.62, -0.72, -0.2, -0.55]; for (let i = 0; i < P.length; i += 2) c.lineTo(P[i] * r, P[i + 1] * r); c.closePath(); c.lineJoin = 'round'; D.fs(c, f, s, r * 0.13); if (s) D.line(c, [0, r * 0.6, 0, -r * 0.6], s, r * 0.07); c.restore(); };
  /** Glossy paper lantern, r = half width. */
  D.lantern = (c, x, y, r, col, o) => {
    o = o || {}; c.save(); c.translate(x, y); const dk = FB.mix(col, '#4a1010', 0.5); if (o.string) D.line(c, [0, -r * 1.05, 0, -r * 1.05 - o.string], '#5b3a22', r * 0.1);
    D.rr(c, -r * 0.45, -r * 1.12, r * 0.9, r * 0.26, r * 0.08); D.fs(c, '#6b4226', '#3b2212', r * 0.07); D.rr(c, -r * 0.45, r * 0.86, r * 0.9, r * 0.26, r * 0.08); D.fs(c, '#6b4226', '#3b2212', r * 0.07);
    D.rr(c, -r, -r * 0.92, r * 2, r * 1.84, r * 0.72); D.fs(c, D.rad(c, -r * 0.1, 0, r * 1.25, '#fff7c9', FB.mix(col, '#ffe27a', 0.55), col), dk, r * 0.11); c.strokeStyle = FB.rgba(dk, 0.35); c.lineWidth = r * 0.06; for (const q of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(-r * (0.97 - Math.abs(q) * 0.16), q * r); c.quadraticCurveTo(0, q * r + r * 0.16, r * (0.97 - Math.abs(q) * 0.16), q * r); c.stroke(); }
    D.ell(c, -r * 0.5, -r * 0.45, r * 0.16, r * 0.3, 0.5); D.fs(c, 'rgba(255,255,255,.7)'); if (o.tassel !== false) { D.line(c, [0, r * 1.12, 0, r * 1.55], '#e8443f', r * 0.12); D.ell(c, 0, r * 1.2, r * 0.12, r * 0.12); D.fs(c, '#ffd23e'); } c.restore();
  };
})();
