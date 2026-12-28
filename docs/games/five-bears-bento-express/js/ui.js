/* ui.js - immediate-mode UI. Every frame the scene registers "regions"; mouse, touch, keyboard and gamepad all act on them. */
(function (g) {
  'use strict';
  const BB = g.BB, D = BB.D, { mix } = BB;
  const U = (BB.UI = { regs: [], prev: [], cur: null, showCur: false, down: null, drag: null, hover: null, mx: 0, my: 0, press: {} });
  U.begin = () => { U.prev = U.regs; U.regs = []; };
  /** o: {id, x, y, w, h (centre based when c:true), act, drag:payload, drop:fn(payload)->bool, z, nav:false} */
  U.reg = (o) => { if (o.c) { o.x -= o.w / 2; o.y -= o.h / 2; } U.regs.push(o); return o; };
  /** Modal: forget everything registered underneath. */
  U.block = () => { U.regs = []; };
  U.list = () => (U.regs.length ? U.regs : U.prev);
  U.get = (id) => U.list().find((r) => r.id === id) || null;
  U.at = (x, y, pad, f) => { const l = U.list(); let best = null, bd = 1e9; for (let i = l.length - 1; i >= 0; i--) { const r = l[i]; if (f && !f(r)) continue; const dx = Math.max(r.x - x, 0, x - r.x - r.w), dy = Math.max(r.y - y, 0, y - r.y - r.h), d = Math.hypot(dx, dy); if (d === 0) return r; if (d <= (pad || 0) && d < bd) { bd = d; best = r; } } return best; };
  U.fire = (r, how) => { if (!r || !r.act) return false; U.press[r.id] = 1; r.act(how); return true; };
  /** Spatial cursor movement for keys / d-pad. */
  U.nav = (dx, dy) => {
    U.showCur = true; const l = U.list().filter((r) => r.nav !== false && r.act); if (!l.length) return; const c = l.find((r) => r.id === U.cur); if (!c) { U.cur = (l.find((r) => r.first) || l[0]).id; BB.Audio.play('move'); return; }
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2; let best = null, bs = 1e9;
    for (const r of l) { if (r === c) continue; const ex = r.x + r.w / 2 - cx, ey = r.y + r.h / 2 - cy, al = ex * dx + ey * dy, ac = Math.abs(ex * dy) + Math.abs(ey * dx); if (al < 6) continue; const s = al + ac * 2.4; if (s < bs) { bs = s; best = r; } }
    if (best) { U.cur = best.id; BB.Audio.play('move'); }
  };
  U.act = () => { const c = U.get(U.cur); if (!c) { U.nav(0, 0); return false; } return U.fire(c, 'key'); };
  U.focus = (id) => { U.cur = id; };
  U.update = (dt) => { for (const k in U.press) if ((U.press[k] -= dt * 6) <= 0) delete U.press[k]; };
  U.drawCursor = (c, t) => { if (!U.showCur) return; const r = U.get(U.cur); if (!r) return; const p = 4 + Math.sin(t * 6) * 2; c.save(); D.rr(c, r.x - p, r.y - p, r.w + p * 2, r.h + p * 2, Math.min(18, r.h / 2)); D.fs(c, null, '#5a2a10', 7); D.fs(c, null, '#fff27a', 3.6); c.restore(); };
  /* ---------- widgets ---------- */
  U.panel = (c, x, y, w, h, o) => { o = o || {}; const r = o.r || 24; D.rr(c, x, y + 6, w, h, r); D.fs(c, 'rgba(60,25,10,.35)'); D.rr(c, x, y, w, h, r); D.fs(c, o.wood || D.lg(c, 0, y, 0, y + h, '#d99a5c', '#a8673a'), '#5e3216', 4); D.rr(c, x + 9, y + 9, w - 18, h - 18, r - 7); D.fs(c, o.fill || D.lg(c, 0, y, 0, y + h, '#fffaf0', '#ffeccb'), '#c98f56', 2); };
  U.pill = (c, x, y, w, h, f, s) => { D.rr(c, x, y + 2.5, w, h, h / 2); D.fs(c, 'rgba(50,20,10,.4)'); D.rr(c, x, y, w, h, h / 2); D.fs(c, f || 'rgba(255,250,238,.96)', s || '#7a4422', 2.6); };
  /** Chunky button. o:{id, icon, label, col, act, first, size, dis, badge} (x, y) = centre */
  U.button = (c, x, y, w, h, o) => {
    const p = U.press[o.id] || 0, hov = U.hover === o.id && !o.dis, col = o.dis ? '#b5a596' : o.col || '#ff8a4d', dk = mix(col, '#4a1408', 0.5), k = 1 - p * 0.07 + (hov ? 0.03 : 0), r = o.r || Math.min(20, h * 0.36), dp = Math.max(3, h * 0.09) * (1 - p * 0.8);
    c.save(); c.translate(x, y); c.scale(k, k); D.rr(c, -w / 2, -h / 2 + dp, w, h, r); D.fs(c, dk, mix(dk, '#200804', 0.3), 3); D.rr(c, -w / 2, -h / 2, w, h, r); D.fs(c, D.lg(c, 0, -h / 2, 0, h / 2, mix(col, '#ffffff', 0.34), col, mix(col, '#7a1a0a', 0.16)), mix(dk, '#200804', 0.3), 3); D.rr(c, -w / 2 + 5, -h / 2 + 4, w - 10, h * 0.32, r * 0.7); D.fs(c, 'rgba(255,255,255,.28)');
    const is = o.size || h * (o.label ? 0.56 : 0.62); if (o.icon && o.label) { const fs = o.fs || h * 0.4, tw = Math.min(w - is - 24, D.width(c, o.label, fs)), tot = is + 8 + tw; BB.icon(c, o.icon, -tot / 2 + is / 2, 0, is); D.text(c, o.label, -tot / 2 + is + 8, 0, fs, '#fff', { a: 'left', o: dk, w: fs * 0.2, max: w - is - 24 }); } else if (o.icon) BB.icon(c, o.icon, 0, 0, is); else if (o.label) D.text(c, o.label, 0, 0, o.fs || h * 0.42, '#fff', { o: dk, max: w - 16 });
    c.restore(); if (!o.dis) U.reg({ id: o.id, x, y, w, h: h + 4, c: true, act: (m) => { BB.Audio.play('tap'); o.act(m); }, first: o.first }); else if (o.no) U.reg({ id: o.id, x, y, w, h, c: true, act: () => { BB.Audio.play('no'); o.no(); } });
  };
  U.keycap = (c, x, y, s, w, h, col) => { h = h || 24; w = w || h; const r = h * 0.28; D.rr(c, x - w / 2, y - h / 2 + 3, w, h, r); D.fs(c, col ? mix(col, '#2a0a10', 0.5) : '#6b4a34'); D.rr(c, x - w / 2, y - h / 2, w, h, r); D.fs(c, '#fffaf0', col ? mix(col, '#2a0a10', 0.5) : '#6b4a34', 2.6); D.text(c, s, x, y, h * 0.68, '#4a2412', { max: w - 8 }); };
  U.stars = (c, x, y, n, s, gap) => { for (let i = 0; i < 3; i++) BB.icon(c, i < n ? 'star' : 'staroff', x + (i - 1) * (gap || s * 0.95), y, s); };
  U.bar = (c, x, y, w, h, f, col, bg) => { D.rr(c, x, y, w, h, h / 2); D.fs(c, bg || 'rgba(90,50,30,.35)', '#5e3216', 2.2); if (f > 0.01) { c.save(); D.rr(c, x + 1.5, y + 1.5, w - 3, h - 3, h / 2); c.clip(); c.fillStyle = col; c.fillRect(x, y, w * Math.min(1, f), h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, w * Math.min(1, f), h * 0.4); c.restore(); } };
})(typeof window !== 'undefined' ? window : globalThis);
