/* bot.js - autopilot used by QA and balance runs. Looks a short way ahead, dodges, collects, lines up shots. */
(function (G) {
  'use strict';
  const FB = G.FB, FW = FB.FW, FH = FB.FH, { clamp } = FB;
  FB.Bot = class {
    /** skill 0..1: reaction delay, look-ahead and rescue timing. */
    constructor(skill) { this.skill = skill == null ? 0.7 : skill; this.n = 0; this.mx = this.my = 0; this.inp = { mx: 0, my: 0, fire: true, rescue: false }; this.cardN = 0; }
    danger(w, x, y, T) {
      const p = w.p, B = w.B; let d = 0; /* a human misjudges fast or crowded bullets */ x += this.err[0] * T; y += this.err[1] * T; const sight = 90 + this.skill * 260; let seen = 0; const pad = p.hit + 9 + this.skill * 5; for (let i = 0; i < B.n; i++) { const b = B.items[i]; if (b.dead || Math.abs(b.y - p.y) > sight || (this.skill < 0.8 && ++seen > 8 + this.skill * 40)) continue; const bx = b.x + b.vx * T * w.sl, by = b.y + b.vy * T * w.sl; const dx = bx - x, dy = by - y, r = b.r + pad, q = dx * dx + dy * dy; if (q < r * r) d += 12; else if (q < (r + 24) ** 2) d += 1.4; }
      for (let i = 0; i < w.E.n; i++) { const e = w.E.items[i]; const dx = e.x + e.vx * T - x, dy = e.y + e.vy * T - y, r = e.r + 26; if (dx * dx + dy * dy < r * r) d += 14; }
      for (const l of w.lasers) { if (l.t > l.warn + l.dur) continue; const c = Math.cos(l.ang), s = Math.sin(l.ang), dx = x - l.x, dy = y - l.y, al = dx * c + dy * s, ac = Math.abs(dx * s - dy * c); if (al > -20 && ac < l.w * 0.5 + 18) d += l.warn - l.t < 0.7 ? 14 : 4; } for (const m of w.marks) if ((m.x - x) ** 2 + (m.y - y) ** 2 < (m.r + 30) ** 2) d += 6;
      if (w.boss && !w.boss.dead && w.touches(w.boss, x, y, 26)) d += 16; if (w.boss && w.boss.lane != null && Math.abs(x - w.boss.lane) < 120) d += 7; return d;
    }
    act(w) {
      const p = w.p, I = this.inp; I.rescue = false; if (w.state === 'pick') { this.cardN++; if (this.cardN > 8) { this.cardN = 0; w.choose(this.best(w)); } I.mx = I.my = 0; return I; }
      this.n++; const every = this.skill > 0.85 ? 3 : Math.round(20 - this.skill * 16); this.err = this.err || [0, 0]; if (this.n % 40 === 0) { const q = (1 - this.skill) * 62; this.err = [w.rr(-q, q), w.rr(-q, q)]; } if (this.n % every) { return I; }
      let gx = FW / 2, gy = 640, w1 = 0.5; const t = w.boss && !w.boss.inv ? w.boss : w.nearest(p.x, p.y - 200, 900); if (t) { gx = clamp(t.x + (t.vx || 0) * 0.3, 40, FW - 40); w1 = 1; } let bd = 1e9; for (let i = 0; i < w.K.n; i++) { const k = w.K.items[i]; if (k.y < 260 || k.mag) continue; const d = Math.hypot(k.x - p.x, k.y - p.y) * (k.kind === 'crate' || k.kind === 'heart' ? 0.35 : 1); if (d < bd && d < 260) { bd = d; gx = k.x; gy = clamp(k.y, 380, 740); w1 = 1.4; } }
      let b = null, bs = 1e9; const sp = w.speed; for (let a = -1; a < 16; a++) { const th = (a % 8) * (Math.PI / 4), m = a < 0 ? 0 : a < 8 ? 1 : 0.45, mx = Math.cos(th) * m, my = Math.sin(th) * m; let s = 0; for (const T of this.skill > 0.5 ? [0.1, 0.22, 0.36, 0.55] : [0.12, 0.3]) { const x = clamp(p.x + mx * sp * T, 24, FW - 24), y = clamp(p.y + my * sp * T, 60, FH - 34); s += this.danger(w, x, y, T) * (1.25 - T); if (T > 0.15 && T < 0.25) s += (Math.abs(x - gx) / 260) * w1 + (Math.abs(y - gy) / 420) * w1 + (y < 420 ? 0.8 : 0) + (x < 50 || x > FW - 50 ? 0.25 : 0); } if (s < bs) { bs = s; b = [mx, my]; } }
      I.mx = b[0]; I.my = b[1]; if (w.run.gauge >= 100 && !w.rescue && (bs > 9 || (w.boss && !w.boss.inv && this.n % 60 < 6) || w.B.n > 90 || w.elite)) I.rescue = this.skill > 0.3 || bs > 9;
      if (this.n % 120 < every) { let q = w.run.cur; w.run.lv.forEach((v, i) => { if (v > w.run.lv[q]) q = i; }); if (q !== w.run.cur && !this.keep) w.select(q); } return I;
    }
    best(w) { const v = (c) => (c.t === 'cannon' ? (c.id - 1 === w.run.cur ? 9 : c.isNew ? 5 : 4) : { heart: w.run.hearts <= 2 ? 10 : 5, power: 7, rapid: 7, shield: 6, crit: 5, charge: 5 }[c.id] || 3); let b = 0; w.cards.forEach((c, i) => { if (v(c) > v(w.cards[b])) b = i; }); return b; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
