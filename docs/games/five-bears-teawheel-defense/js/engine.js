/* engine.js - namespace, math, RNG, event bus, tweens, particles, procedural drawing helpers */
(function () {
  'use strict';
  const FB = (window.FB = window.FB || {});
  FB.VERSION = '3.1.0';

  /* ---------- math ---------- */
  const TAU = Math.PI * 2;
  FB.TAU = TAU;
  FB.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  FB.lerp = (a, b, t) => a + (b - a) * t;
  FB.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  FB.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  FB.rand = (a, b) => a + Math.random() * (b - a);
  FB.pick = (arr) => arr[(Math.random() * arr.length) | 0];
  FB.inRect = (r, x, y, pad) => {
    pad = pad || 0;
    return !!r && x >= r.x - pad && y >= r.y - pad && x <= r.x + r.w + pad && y <= r.y + r.h + pad;
  };
  /** Seedable RNG (mulberry32) so simulation runs are reproducible. */
  FB.makeRng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  FB.ease = {
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    outQuint: (t) => 1 - Math.pow(1 - t, 5),
    inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    outBack: (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
    outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1),
  };

  /* ---------- event bus ---------- */
  FB.Bus = class Bus {
    constructor() { this.map = {}; this.any = []; }
    on(name, fn) { (this.map[name] = this.map[name] || []).push(fn); return this; }
    onAny(fn) { this.any.push(fn); return this; }
    emit(name, data) {
      const l = this.map[name];
      if (l) for (let i = 0; i < l.length; i++) l[i](data || {});
      for (let i = 0; i < this.any.length; i++) this.any[i](name, data || {});
    }
  };

  /* ---------- tweens (UI/presentation only) ---------- */
  FB.Tweens = class Tweens {
    constructor() { this.list = []; }
    add(dur, onUpdate, onDone, delay, ease) {
      this.list.push({ t: -(delay || 0), dur, onUpdate, onDone, ease: ease || FB.ease.outCubic });
    }
    update(dt) {
      const l = this.list;
      for (let i = l.length - 1; i >= 0; i--) {
        const w = l[i];
        w.t += dt;
        if (w.t < 0) continue;
        const k = Math.min(1, w.t / w.dur);
        if (w.onUpdate) w.onUpdate(w.ease(k), k);
        if (k >= 1) { l.splice(i, 1); if (w.onDone) w.onDone(); }
      }
    }
    clear() { this.list.length = 0; }
  };

  /* ---------- colour ---------- */
  const hex = (c) => {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  FB.rgba = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
  FB.mix = (c1, c2, t) => {
    const a = hex(c1), b = hex(c2);
    const v = a.map((x, i) => Math.round(x + (b[i] - x) * t));
    return '#' + ((1 << 24) | (v[0] << 16) | (v[1] << 8) | v[2]).toString(16).slice(1);
  };

  /* ---------- environment ---------- */
  function softwareGL() {
    try {
      const gl = document.createElement('canvas').getContext('webgl'); if (!gl) return true;
      const x = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
      return /swiftshader|llvmpipe|software|basic render/i.test(n);
    } catch (e) { return false; }
  }

  FB.softwareGL = typeof document !== 'undefined' && softwareGL();

  /* ---------- drawing helpers ---------- */
  const D = (FB.D = {});
  FB.FONT = '"Baloo 2","Fredoka","Arial Rounded MT Bold","Nunito","Quicksand","Trebuchet MS","Verdana",sans-serif';
  D.ell = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); };
  D.fs = (c, fill, stroke, lw) => {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
  };
  D.rr = (c, x, y, w, h, r) => {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };
  D.star = (c, x, y, r, inner, n, rot) => {
    n = n || 5; inner = inner || 0.48; rot = rot == null ? -Math.PI / 2 : rot;
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot + (i * Math.PI) / n, q = i % 2 ? r * inner : r;
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath();
  };
  D.poly = (c, pts) => {
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
  };
  D.text = (c, s, x, y, size, fill, stroke, lw, align) => {
    c.font = `800 ${size}px ${FB.FONT}`;
    c.textAlign = align || 'center';
    c.textBaseline = 'middle';
    if (stroke) { c.lineJoin = 'round'; c.strokeStyle = stroke; c.lineWidth = lw || size * 0.22; c.strokeText(s, x, y); }
    c.fillStyle = fill;
    c.fillText(s, x, y);
  };
  D.canvas = (w, h) => {
    const k = document.createElement('canvas');
    k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h));
    k.getContext('2d', { willReadFrequently: FB.softwareGL }); // first call fixes the backing store type
    return k;
  };
  D.softShadow = (c, x, y, rx, ry, a) => {
    c.fillStyle = `rgba(46,28,20,${a * 0.45})`;
    D.ell(c, x, y, rx, ry); c.fill();
    c.fillStyle = `rgba(46,28,20,${a * 0.55})`;
    D.ell(c, x, y, rx * 0.76, ry * 0.76); c.fill();
  };

  /** Procedural wood panel with grain, bevel and soft drop shadow. */
  D.wood = (c, x, y, w, h, r, o) => {
    o = o || {};
    const base = o.base || '#b9793f', rng = FB.makeRng((x * 7 + y * 13 + w * 3) | 0);
    if (o.shadow !== false) { c.fillStyle = 'rgba(40,20,10,.28)'; D.rr(c, x + 1, y + 5, w - 2, h, r); c.fill(); }
    c.save();
    D.rr(c, x, y, w, h, r);
    const vert = o.vertical;
    const g = vert ? c.createLinearGradient(x, y, x + w, y) : c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, FB.mix(base, '#ffe2ae', 0.3));
    g.addColorStop(0.5, base);
    g.addColorStop(1, FB.mix(base, '#4a2412', 0.3));
    c.fillStyle = g; c.fill(); c.clip();
    const n = Math.max(3, ((vert ? w : h) / 7) | 0);
    for (let i = 0; i < n; i++) {
      const p = ((i + rng()) / n) * (vert ? w : h), amp = 2 + rng() * 4, ph = rng() * 6;
      c.strokeStyle = rng() > 0.4 ? 'rgba(80,38,14,.15)' : 'rgba(255,226,170,.15)';
      c.lineWidth = 0.7 + rng() * 1.5;
      c.beginPath();
      const len = vert ? h : w;
      for (let k = 0; k <= 10; k++) {
        const q = (k / 10) * len, off = p + Math.sin(ph + k * 0.6) * amp;
        if (vert) c.lineTo(x + off, y + q); else c.lineTo(x + q, y + off);
      }
      c.stroke();
    }
    if (o.knot !== false && w > 90 && h > 40) {
      const kx = x + w * (0.2 + rng() * 0.6), ky = y + h * (0.3 + rng() * 0.4);
      for (let i = 3; i > 0; i--) { c.strokeStyle = 'rgba(80,38,14,.18)'; c.lineWidth = 1.2; D.ell(c, kx, ky, i * 5, i * 2.6); c.stroke(); }
    }
    c.restore();
    D.rr(c, x + 1.5, y + 1.5, w - 3, h - 3, r - 1.5);
    D.fs(c, null, 'rgba(255,232,186,.5)', 1.6);
    D.rr(c, x, y, w, h, r);
    D.fs(c, null, o.edge || '#5d3216', o.lw || 2.4);
  };

  /** Washi paper card. */
  D.paper = (c, x, y, w, h, r, o) => {
    o = o || {};
    if (o.shadow !== false) { c.fillStyle = 'rgba(40,20,10,.25)'; D.rr(c, x, y + 3, w, h, r); c.fill(); }
    c.save();
    D.rr(c, x, y, w, h, r);
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, o.top || '#fff6dc'); g.addColorStop(1, o.bottom || '#f7d9a0'); // lantern-lit washi
    c.fillStyle = g; c.fill(); c.clip();
    const rng = FB.makeRng((x + y * 3 + w * 11) | 0);
    const n = Math.min(60, (w * h) / 500);
    for (let i = 0; i < n; i++) {
      c.strokeStyle = rng() > 0.5 ? 'rgba(170,125,70,.14)' : 'rgba(255,255,255,.55)';
      c.lineWidth = 0.8;
      const px = x + rng() * w, py = y + rng() * h, a = rng() * 6;
      c.beginPath(); c.moveTo(px, py);
      c.quadraticCurveTo(px + Math.cos(a) * 6, py + Math.sin(a) * 6, px + Math.cos(a + 0.8) * 12, py + Math.sin(a + 0.8) * 12);
      c.stroke();
    }
    c.restore();
    D.rr(c, x, y, w, h, r);
    D.fs(c, null, o.edge || '#a87842', o.lw || 2);
  };

  /** Chunky glossy button. state: {press, hover, off} */
  D.button = (c, r, col, st) => {
    st = st || {};
    const p = st.press ? 3 : 0, x = r.x, y = r.y + p, w = r.w, h = r.h - 4, rad = st.r || Math.min(16, h * 0.34);
    const base = st.off ? '#a89c8c' : col, dark = FB.mix(base, '#2a1208', 0.48);
    c.fillStyle = 'rgba(40,18,8,.28)'; D.rr(c, x, r.y + 6, w, h, rad); c.fill();
    D.rr(c, x, r.y + 4, w, h, rad); D.fs(c, dark, dark, 2);
    D.rr(c, x, y, w, h, rad);
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, FB.mix(base, '#ffffff', st.hover ? 0.5 : 0.36));
    g.addColorStop(0.5, base); g.addColorStop(1, FB.mix(base, '#3a1808', 0.16));
    D.fs(c, g, dark, 2.2);
    c.fillStyle = 'rgba(255,255,255,.3)';
    D.rr(c, x + 5, y + 3.5, w - 10, h * 0.32, rad * 0.7); c.fill();
    return p;
  };

  /* ---------- panel cache ----------
     Paper, wood, lacquer and buttons are gradients plus dozens of strokes, yet look the same every frame. On the live canvas (D.live) each
     look is painted once into a sprite at the exact sub-pixel offset and then only copied. Backdrops are painted once anyway and skip this. */
  D.live = new WeakSet(); D.dpr = 1; let panels = new Map();
  D.dropPanels = () => { panels = new Map(); };
  const cached = (m, key, paint) => (c, x, y, w, h, a, b) => {
    if (!D.live.has(c)) return paint(c, x, y, w, h, a, b);
    const d = D.dpr, X = (x - m) * d, Y = (y - m) * d, X0 = Math.floor(X + 0.01), Y0 = Math.floor(Y + 0.01), k = `${key(a, b)}|${w.toFixed(1)}|${h.toFixed(1)}|${Math.round((X - X0) * 4)}|${Math.round((Y - Y0) * 4)}`;
    let q = panels.get(k); if (!q) { if (panels.size > 220) panels = new Map(); q = D.canvas((w + m * 2) * d + 2, (h + m * 2) * d + 2); const n = q.getContext('2d'); n.setTransform(d, 0, 0, d, -X0, -Y0); paint(n, x, y, w, h, a, b); panels.set(k, q); }
    c.drawImage(q, X0 / d, Y0 / d, q.width / d, q.height / d);
  };
  const js = (o) => (o ? JSON.stringify(o) : '');
  D.paper = cached(6, (r, o) => 'p' + r.toFixed(1) + js(o), D.paper);
  D.wood = cached(8, (r, o) => 'w' + r.toFixed(1) + js(o), D.wood);
  { const raw = D.button, box = cached(8, (col, st) => `b${col}${+!!st.press}${+!!st.hover}${+!!st.off}${st.r ? st.r.toFixed(1) : ''}`, (c, x, y, w, h, col, st) => raw(c, { x, y, w, h }, col, st)); D.button = (c, r, col, st) => { box(c, r.x, r.y, r.w, r.h, col, st || {}); return st && st.press ? 3 : 0; }; }
  D.cached = cached;

  /* ---------- icons (centred, r = half size) ---------- */
  const I = (FB.Icon = {});
  I.coin = (c, x, y, r) => {
    D.ell(c, x, y + r * 0.12, r, r); D.fs(c, '#9a5a10');
    D.ell(c, x, y, r, r);
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, '#fff0a0'); g.addColorStop(0.5, '#ffc93c'); g.addColorStop(1, '#e8951a');
    D.fs(c, g, '#9a5a10', Math.max(1, r * 0.12));
    D.ell(c, x, y, r * 0.72, r * 0.72); D.fs(c, null, 'rgba(160,90,16,.55)', Math.max(0.8, r * 0.09));
    I.leaf(c, x, y, r * 0.52, '#5a9a3c', '#2f6420');
    D.ell(c, x - r * 0.4, y - r * 0.48, r * 0.2, r * 0.11, -0.7); D.fs(c, 'rgba(255,255,255,.85)');
  };
  I.leaf = (c, x, y, r, f, s) => {
    c.save(); c.translate(x, y); c.rotate(-0.6);
    c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 1.05, r, 0); c.quadraticCurveTo(0, r * 1.05, -r, 0);
    D.fs(c, f || '#6cb04a', s || '#33691e', Math.max(0.8, r * 0.16));
    c.beginPath(); c.moveTo(-r * 1.25, 0); c.lineTo(r * 0.6, 0); D.fs(c, null, s || '#33691e', Math.max(0.7, r * 0.12));
    c.restore();
  };
  I.heart = (c, x, y, r, col) => {
    c.beginPath();
    c.moveTo(x, y + r * 0.85);
    c.bezierCurveTo(x - r * 1.5, y - r * 0.15, x - r * 0.75, y - r * 1.15, x, y - r * 0.35);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.15, x + r * 1.5, y - r * 0.15, x, y + r * 0.85);
    c.closePath();
    D.fs(c, col || '#ef4b5f', '#7e1828', Math.max(1, r * 0.16));
    D.ell(c, x - r * 0.45, y - r * 0.35, r * 0.2, r * 0.13, -0.7); D.fs(c, 'rgba(255,255,255,.85)');
  };
  I.play = (c, x, y, r, col) => {
    c.beginPath(); c.moveTo(x - r * 0.62, y - r * 0.85); c.lineTo(x + r * 0.92, y); c.lineTo(x - r * 0.62, y + r * 0.85); c.closePath();
    c.lineJoin = 'round'; D.fs(c, col || '#fff', col || '#fff', r * 0.28);
  };
  I.pause = (c, x, y, r, col) => {
    c.fillStyle = col || '#fff';
    D.rr(c, x - r * 0.72, y - r * 0.8, r * 0.52, r * 1.6, r * 0.16); c.fill();
    D.rr(c, x + r * 0.2, y - r * 0.8, r * 0.52, r * 1.6, r * 0.16); c.fill();
  };
  I.sound = (c, x, y, r, on) => {
    c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = r * 0.2;
    D.poly(c, [x - r * 0.9, y - r * 0.3, x - r * 0.5, y - r * 0.3, x - r * 0.02, y - r * 0.75, x - r * 0.02, y + r * 0.75, x - r * 0.5, y + r * 0.3, x - r * 0.9, y + r * 0.3]); c.fill();
    if (on) {
      c.beginPath(); c.arc(x + r * 0.08, y, r * 0.42, -0.9, 0.9); c.stroke();
      c.beginPath(); c.arc(x + r * 0.08, y, r * 0.82, -0.9, 0.9); c.stroke();
    } else {
      c.beginPath(); c.moveTo(x + r * 0.3, y - r * 0.35); c.lineTo(x + r * 0.95, y + r * 0.35); c.moveTo(x + r * 0.95, y - r * 0.35); c.lineTo(x + r * 0.3, y + r * 0.35); c.stroke();
    }
  };
  I.restart = (c, x, y, r) => {
    const e = 5.35, q = r * 0.68, px = x + Math.cos(e) * q, py = y + Math.sin(e) * q, tx = -Math.sin(e), ty = Math.cos(e);
    c.strokeStyle = '#fff'; c.lineWidth = r * 0.28; c.lineCap = 'round';
    c.beginPath(); c.arc(x, y, q, 0.35, e); c.stroke();
    D.poly(c, [px + tx * r * 0.62, py + ty * r * 0.62, px + ty * r * 0.5, py - tx * r * 0.5, px - ty * r * 0.5, py + tx * r * 0.5]); c.lineJoin = 'round'; D.fs(c, '#fff', '#fff', r * 0.1);
  };
  I.home = (c, x, y, r) => {
    c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.lineWidth = r * 0.16;
    D.poly(c, [x - r, y - r * 0.02, x, y - r * 0.9, x + r, y - r * 0.02]); c.fill(); c.stroke();
    c.beginPath(); c.rect(x - r * 0.66, y, r * 0.44, r * 0.8); c.rect(x + r * 0.22, y, r * 0.44, r * 0.8); c.rect(x - r * 0.66, y, r * 1.32, r * 0.24); c.fill();
  };
  I.power = (c, x, y, r) => { // paw = damage
    c.fillStyle = '#e4572e';
    D.ell(c, x, y + r * 0.32, r * 0.56, r * 0.46); c.fill();
    for (let i = 0; i < 4; i++) { D.ell(c, x + (i - 1.5) * r * 0.44, y - r * (i === 0 || i === 3 ? 0.18 : 0.5), r * 0.2, r * 0.27); c.fill(); }
  };
  I.bolt = (c, x, y, r, col) => {
    D.poly(c, [x + r * 0.2, y - r, x - r * 0.62, y + r * 0.16, x - r * 0.04, y + r * 0.16, x - r * 0.24, y + r, x + r * 0.62, y - r * 0.2, x + r * 0.06, y - r * 0.2]);
    c.lineJoin = 'round'; D.fs(c, col || '#ffc02e', '#8a5200', Math.max(0.8, r * 0.13));
  };
  I.range = (c, x, y, r) => {
    D.ell(c, x, y, r * 0.86, r * 0.86); D.fs(c, 'rgba(60,150,200,.2)', '#2f88b8', r * 0.17);
    D.ell(c, x, y, r * 0.3, r * 0.3); D.fs(c, '#2f88b8');
  };
  I.star = (c, x, y, r) => { D.star(c, x, y, r, 0.52); c.lineJoin = 'round'; D.fs(c, '#ffd23e', '#8a4e06', Math.max(1.2, r * 0.26)); D.star(c, x, y, r * 0.86, 0.5); D.fs(c, '#ffd23e'); D.ell(c, x - r * 0.16, y - r * 0.24, r * 0.18, r * 0.1, -0.6); D.fs(c, 'rgba(255,255,255,.9)'); };
  I.lotus = (c, x, y, r) => {
    c.save(); c.translate(x, y + r * 0.35);
    for (const [a, l, col] of [[-1.15, 0.98, '#f08ab4'], [1.15, 0.98, '#f08ab4'], [-0.62, 1.1, '#f7a6c8'], [0.62, 1.1, '#f7a6c8'], [0, 1.22, '#ffd0e2']]) {
      c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, r * 0.2);
      c.bezierCurveTo(-r * 0.5, -r * 0.3 * l, -r * 0.26, -r * 0.85 * l, 0, -r * l);
      c.bezierCurveTo(r * 0.26, -r * 0.85 * l, r * 0.5, -r * 0.3 * l, 0, r * 0.2);
      D.fs(c, col, '#a83a68', Math.max(0.8, r * 0.08)); c.restore();
    }
    D.ell(c, 0, r * 0.05, r * 0.2, r * 0.13); D.fs(c, '#ffd94d');
    c.restore();
  };
  I.hand = (c, x, y, r) => { // tutorial pointer; fingertip at (x,y)
    c.save(); c.translate(x, y); c.rotate(-0.35); c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-r * 0.2, r * 0.1); c.quadraticCurveTo(0, -r * 0.18, r * 0.2, r * 0.1); c.lineTo(r * 0.22, r * 0.8);
    c.quadraticCurveTo(r * 0.95, r * 0.75, r * 0.95, r * 1.15); c.quadraticCurveTo(r * 0.95, r * 1.95, r * 0.3, r * 2);
    c.quadraticCurveTo(-r * 0.4, r * 2, -r * 0.82, r * 1.2); c.quadraticCurveTo(-r * 0.75, r * 0.9, -r * 0.2, r * 1.2); c.closePath();
    D.fs(c, '#fff', '#4a2412', r * 0.15); c.restore();
  };

  /* ---------- particles (screen space) ---------- */
  FB.MAX_P = 340; // the graphics quality tier lowers this
  const SMALL = { text: 1, star: 1, spark: 1, line: 1, slash: 1, chunk: 1, coin: 1, zap: 1, heart: 1 };
  FB.Particles = class Particles {
    constructor() { this.list = []; }
    add(p) {
      if (this.list.length >= FB.MAX_P) this.list.shift();
      p.t = 0; p.life = p.life || 0.8; p.vx = p.vx || 0; p.vy = p.vy || 0; p.g = p.g || 0; p.rot = p.rot || 0; p.vr = p.vr || 0;
      this.list.push(p); return p;
    }
    burst(kind, x, y, n, spd, o) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU, s = spd * (0.35 + Math.random() * 0.75);
        this.add(Object.assign({ kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: FB.rand(3, 7), life: FB.rand(0.4, 0.9), rot: a, vr: FB.rand(-5, 5) }, typeof o === 'function' ? o(i) : o));
      }
    }
    /** Like burst(), but it starts on a circle of radius r and flies outwards, so whoever stands inside stays visible. */
    ringBurst(kind, x, y, r, n, spd, o) { for (let i = 0; i < n; i++) { const a = ((i + Math.random() * 0.8) / n) * TAU, s = spd * (0.35 + Math.random() * 0.75); this.add(Object.assign({ kind, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: 5, life: FB.rand(0.4, 0.9), rot: a, vr: FB.rand(-5, 5) }, o)); } }
    text(x, y, s, col, size, o) { this.add(Object.assign({ kind: 'text', x, y, s, col, size, vy: -46, g: 60, life: 0.75 }, o)); }
    update(dt) {
      const l = this.list;
      let j = 0;
      for (let i = 0; i < l.length; i++) {
        const p = l[i];
        p.t += dt;
        if (p.t >= p.life) continue;
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; }
        l[j++] = p;
      }
      l.length = j;
    }
    /** Light that belongs behind the bears (p.back). Blooms at once, so nothing of it ends up on a face. */
    drawBack(c, ui) { const l = this.list; let n = 0; for (let i = 0; i < l.length; i++) if (l[i].back && !!l[i].ui === !!ui) { drawP(c, l[i]); n++; } c.globalAlpha = 1; if (n) FB.glow.flush(c); }
    /** pass 0: everything, 1: only big soft shapes, 2: only small crisp ones. */
    draw(c, ui, top, pass) {
      const l = this.list;
      for (let i = 0; i < l.length; i++) { const p = l[i]; if (!p.back && !!p.ui === !!ui && !!p.top === !!top && (!pass || (pass === 2) === !!SMALL[p.kind])) drawP(c, p); }
      c.globalAlpha = 1;
    }
  };
  const coins = {}; // flying coins are one little picture, squeezed as they flip
  function drawP(c, p) {
    const k = p.t / p.life, a = 1 - k, s = p.size;
    switch (p.kind) {
      case 'text': {
        c.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
        const pop = p.t < 0.12 ? 0.6 + (p.t / 0.12) * 0.65 : Math.max(1, 1.25 - (p.t - 0.12) * 2.5);
        D.text(c, p.s, p.x, p.y, s * pop, p.col, p.edge || '#3a1a0c', s * 0.24); break;
      }
      case 'puff':
        c.globalAlpha = a * 0.75; c.fillStyle = p.col || '#fff7e2'; D.ell(c, p.x, p.y, s * (0.6 + k * 1.3), s * (0.6 + k * 1.3)); c.fill(); break;
      case 'steam':
        c.globalAlpha = Math.sin(k * Math.PI) * 0.3; c.fillStyle = '#fff'; D.ell(c, p.x + Math.sin(p.t * 3 + p.rot) * 4, p.y, s * (0.6 + k * 1.2), s * (0.7 + k * 1.4)); c.fill(); break;
      case 'star':
        c.globalAlpha = Math.min(1, a * 2); D.star(c, p.x, p.y, s * (1 - k * 0.5), 0.45, 5, p.rot); D.fs(c, p.col || '#ffd84a'); break;
      case 'spark':
        c.globalAlpha = a; D.star(c, p.x, p.y, s * (1 - k * 0.4), 0.2, 4, p.rot); D.fs(c, p.col || '#fff6c8'); break;
      case 'line': {
        c.globalAlpha = a; c.strokeStyle = p.col || '#fff'; c.lineWidth = s * 0.45 * a + 0.5; c.lineCap = 'round';
        const m = Math.hypot(p.vx, p.vy) || 1, q = s * 2.2;
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - (p.vx / m) * q, p.y - (p.vy / m) * q); c.stroke(); break;
      }
      case 'ring':
        c.globalAlpha = a; c.strokeStyle = p.col || '#fff'; c.lineWidth = (p.lw || 5) * a + 0.5;
        D.ell(c, p.x, p.y, FB.lerp(p.r0 || 4, s, FB.ease.outCubic(k)), FB.lerp(p.r0 || 4, s, FB.ease.outCubic(k)) * (p.sq || 1)); c.stroke(); break;
      case 'glow': {
        c.globalAlpha = a * (p.a || 0.6);
        c.drawImage(FB.lightSprite(p.col || '#ffe79a'), p.x - s, p.y - s, s * 2, s * 2); break;
      }
      case 'bubble':
        c.globalAlpha = a; D.ell(c, p.x, p.y, s, s); D.fs(c, 'rgba(255,190,225,.25)', 'rgba(255,150,205,.9)', 1.2);
        D.ell(c, p.x - s * 0.35, p.y - s * 0.4, s * 0.2, s * 0.2); D.fs(c, '#fff'); break;
      case 'petal':
        c.globalAlpha = Math.min(1, Math.min(p.t * 2, (p.life - p.t) * 1.5)) * 0.9;
        c.save(); c.translate(p.x + Math.sin(p.t * 1.6 + p.rot) * 10, p.y); c.rotate(p.rot); c.scale(1, 0.45 + 0.5 * Math.abs(Math.sin(p.t * 2.2)));
        c.beginPath(); c.moveTo(0, s * 0.7); c.quadraticCurveTo(-s, -s * 0.2, -s * 0.25, -s * 0.8); c.lineTo(0, -s * 0.5); c.lineTo(s * 0.25, -s * 0.8); c.quadraticCurveTo(s, -s * 0.2, 0, s * 0.7);
        D.fs(c, p.col || '#ffc3d6'); c.restore(); break;
      case 'confetti':
        c.globalAlpha = Math.min(1, a * 2); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.sin(p.t * 9 + p.rot)); c.fillStyle = p.col; c.fillRect(-s / 2, -s / 3, s, s * 0.66); c.restore(); break;
      case 'coin':
        c.globalAlpha = 1; c.save(); c.translate(p.x, p.y); c.scale(0.35 + 0.65 * Math.abs(Math.cos(p.t * 9 + p.rot)), 1); { const d = D.dpr, r = Math.round(s * d), z = coins[r] || (coins[r] = D.canvas(r * 2.6, r * 2.6)); if (!z.ok) { z.ok = true; I.coin(z.getContext('2d'), z.width / 2, z.height / 2, r); } c.drawImage(z, -z.width / d / 2, -z.height / d / 2, z.width / d, z.height / d); } c.restore(); break;
      case 'flake':
        c.globalAlpha = a; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.strokeStyle = p.col || '#d8f4ff'; c.lineWidth = Math.max(1, s * 0.22); c.lineCap = 'round';
        c.beginPath(); for (let i = 0; i < 3; i++) { const q = (i * Math.PI) / 3; c.moveTo(-Math.cos(q) * s, -Math.sin(q) * s); c.lineTo(Math.cos(q) * s, Math.sin(q) * s); } c.stroke(); c.restore(); break;
      case 'chunk':
        c.globalAlpha = Math.min(1, a * 2.5); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); D.rr(c, -s / 2, -s / 2, s, s * 0.8, s * 0.3); D.fs(c, p.col || '#ff8a2a'); c.restore(); break;
      case 'slash':
        c.globalAlpha = a; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.55, s, 0); c.quadraticCurveTo(0, -s * 0.22, -s, 0); D.fs(c, p.col || '#fff'); c.restore(); break;
      case 'zap': { // jagged lightning from (x,y) to (x2,y2)
        c.globalAlpha = a; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p.x, p.y); for (let i = 1; i < 6; i++) { const q = i / 6, j = Math.sin(i * 7.3 + p.rot * 9 + p.t * 60) * s; c.lineTo(p.x + (p.x2 - p.x) * q + j, p.y + (p.y2 - p.y) * q - j * 0.7); } c.lineTo(p.x2, p.y2); D.fs(c, null, '#e8951a', 7); D.fs(c, null, '#fffbd0', 3); break;
      }
      case 'leaf': c.globalAlpha = Math.min(1, a * 2); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); I.leaf(c, 0, 0, s, '#a9e27a', '#3f8a30'); c.restore(); break;
      case 'cup': c.globalAlpha = Math.min(1, p.t * 2, (p.life - p.t)) * 0.75; c.save(); c.translate(p.x + Math.sin(p.t * 1.7) * 8, p.y); c.rotate(Math.sin(p.t * 2 + p.size) * 0.18); I.cup(c, 0, 0, s); c.restore(); break;
      case 'heart': c.globalAlpha = Math.min(1, a * 2); I.heart(c, p.x, p.y, s, '#ff7d95'); break;
      default: if (FB.PFX && FB.PFX[p.kind]) FB.PFX[p.kind](c, p, k, a); // festival-fx.js
    }
  }
})();
