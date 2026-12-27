/* ui.js - tiny immediate-mode UI: buttons, spatial focus navigation (keyboard/gamepad), scrolling, and shared widgets. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, { clamp } = FB, INK = '#4a2a17';
  FB.INK = INK;
  FB.UI = class UI {
    constructor(game) { this.g = game; this.list = []; this.hit = []; this.focus = null; this.t = 0; this.kick = {}; this.s = 1; this.w = 1280; this.h = 720; this.port = false; this.scroll = 0; this.scrollMax = 0; }
    resize(w, h) { this.port = h > w * 1.05; if (this.port) this.s = Math.min(w / 450, h / 800); else this.s = Math.min(w / 1180, h / 680); this.w = w / this.s; this.h = h / this.s; }
    begin(c, dt) { this.c = c; this.t += dt; this.hit = this.list; this.list = []; const p = this.g.input.ptr; this.px = p.x / this.s; this.py = p.y / this.s; this.down = p.down; for (const k in this.kick) if ((this.kick[k] -= dt * 4) <= 0) delete this.kick[k]; }
    /** Ignore everything registered before this call (modal on top). */
    modal() { this.list.length = 0; }
    over(b) { return this.px >= b.x && this.px <= b.x + b.w && this.py >= b.y && this.py <= b.y + b.h; }
    /** Registers a button; returns its state. */
    reg(id, x, y, w, h, fn, o) { o = o || {}; const b = { id, x, y, w, h, fn, off: !!o.off, def: !!o.def }; this.list.push(b); const hov = !b.off && this.over(b), foc = this.focus === id && this.g.input.mode !== 'touch'; return { hover: hov || foc, focus: foc, press: hov && this.down, kick: this.kick[id] || 0, off: b.off }; }
    ring(x, y, w, h, r) { const c = this.c, p = 3 + Math.sin(this.t * 7) * 1.5; D.rr(c, x - p, y - p, w + p * 2, h + p * 2, r + p); D.fs(c, null, '#fff', 7); D.fs(c, null, '#ff9a2e', 4); }
    /** Standard glossy button with an icon and optional short label. */
    button(id, x, y, w, h, col, icon, label, fn, o) {
      o = o || {}; const st = this.reg(id, x, y, w, h, fn, o), c = this.c; c.save(); const k = 1 + (st.hover && !st.press ? 0.03 : 0) + st.kick * 0.05; c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.translate(-w / 2, -h / 2); const r = { x: 0, y: 0, w, h }, p = D.button(c, r, col, { press: st.press, hover: st.hover, off: o.off, r: o.r }); const cy = (h - 5) / 2 + p, is = o.is || h * 0.26;
      if (icon && label) { const tw = Math.min(w - is * 2 - 34, D.textW(label, h * 0.42)), tot = is * 2 + 10 + tw; FB.icon(c, icon, (w - tot) / 2 + is, cy, is); D.fit(c, label, (w - tot) / 2 + is * 2 + 10, cy, h * 0.42, w - is * 2 - 34, '#fff', FB.mix(col, '#3a1a10', 0.55), h * 0.09, 'left'); } else if (icon) FB.icon(c, icon, w / 2, cy, is * (o.is ? 1 : 1.1)); else if (label) D.fit(c, label, w / 2, cy, h * 0.42, w - 20, '#fff', FB.mix(col, '#3a1a10', 0.55), h * 0.09);
      if (st.focus) this.ring(0, p, w, h - 5, Math.min(20, h * 0.42)); c.restore(); return st;
    }
    tap(x, y) { x /= this.s; y /= this.s; for (let i = this.list.length - 1; i >= 0; i--) { const b = this.list[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { this.press(b); return true; } } return false; }
    press(b) { if (b.off) { this.g.audio.play('deny'); return; } this.focus = b.id; this.kick[b.id] = 1; if (b.fn) b.fn(); }
    ok() { const b = this.list.find((q) => q.id === this.focus) || this.list.find((q) => q.def) || this.list[0]; if (b) this.press(b); }
    ensure() { if (!this.list.some((q) => q.id === this.focus)) { const d = this.list.find((q) => q.def && !q.off) || this.list.find((q) => !q.off); this.focus = d ? d.id : null; } }
    nav(dx, dy, tab) {
      const L = this.list.filter((q) => !q.off || true); if (!L.length) return; const cur = L.find((q) => q.id === this.focus); this.g.audio.play('move'); if (!cur) { this.ensure(); return; } if (tab) { this.focus = L[(L.indexOf(cur) + dx + L.length) % L.length].id; return; }
      const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2; let b = null, bs = 1e9; for (const q of L) { if (q === cur) continue; const x = q.x + q.w / 2 - cx, y = q.y + q.h / 2 - cy, al = x * dx + y * dy, ac = Math.abs(x * dy) + Math.abs(y * dx); if (al < 4) continue; const s = al + ac * 2.2; if (s < bs) { bs = s; b = q; } } if (b) this.focus = b.id;
    }
    /** Level pips. */
    pips(x, y, n, max, r, col) { const c = this.c, g = r * 2.5; for (let i = 0; i < max; i++) { D.ell(c, x + (i - (max - 1) / 2) * g, y, r, r); D.fs(c, i < n ? col || '#ffb52e' : 'rgba(90,50,20,.18)', i < n ? '#8a4e06' : 'rgba(90,50,20,.35)', r * 0.35); } }
    bar(x, y, w, h, k, a, b, bg) { const c = this.c; D.rr(c, x, y, w, h, h / 2); D.fs(c, bg || 'rgba(60,34,20,.72)', INK, 2.6); k = clamp(k, 0, 1); if (k > 0.005) { c.save(); D.rr(c, x + 2.5, y + 2.5, w - 5, h - 5, h / 2 - 2.5); c.clip(); c.fillStyle = D.lin(c, 0, y, 0, y + h, a, b); c.fillRect(x + 2.5, y + 2.5, (w - 5) * k, h - 5); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 2.5, y + 3.5, (w - 5) * k, h * 0.24); c.restore(); } }
    chip(x, y, icon, txt, o) { o = o || {}; const c = this.c, h = o.h || 34, s = h * 0.56, w = o.w || D.textW(txt, s) + h * 1.45; const x0 = o.right ? x - w : x; D.rr(c, x0, y, w, h, h / 2); D.fs(c, 'rgba(255,250,236,.94)', INK, 2.6); FB.icon(c, icon, x0 + h * 0.52, y + h / 2, h * 0.36); D.text(c, txt, x0 + h, y + h / 2 + 0.5, s, INK, null, 0, 'left'); return w; }
    /** Which-button hint: keycap or gamepad face button. */
    key(x, y, act, h) { const c = this.c, m = this.g.input.mode; h = h || 20; if (m === 'touch') return; if (m === 'pad') { D.ell(c, x, y, h * 0.62, h * 0.62); D.fs(c, act === 'burst' ? '#4fae4a' : '#e0483e', '#fff', 2.6); D.text(c, act === 'burst' ? 'A' : 'B', x, y, h * 0.76, '#fff'); return; } const s = act === 'burst' ? 'SPACE' : 'SHIFT', w = D.textW(s, h * 0.6) + 14; D.rr(c, x - w / 2, y - h / 2 + 2.5, w, h, 5); D.fs(c, '#a8987e'); D.rr(c, x - w / 2, y - h / 2, w, h, 5); D.fs(c, '#fffdf4', INK, 2); D.text(c, s, x, y, h * 0.6, INK); }
  };
})();
