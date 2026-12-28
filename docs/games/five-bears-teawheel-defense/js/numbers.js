/* numbers.js - floating damage numbers. Rapid hits are added up per enemy into one rolling number; crits pop separately.
   Every number looks for a free spot in an upward fan and never covers the HUD, the boss bar or another number. */
(function () {
  'use strict';
  const FB = window.FB, { clamp, lerp } = FB;
  // fan of candidate offsets, best first: [angle from straight up in radians, distance in font sizes]
  const FAN = []; for (const d of [0.4, 1.7, 3, 4.3]) for (const a of [0, 0.62, -0.62, 1.2, -1.2, 1.75, -1.75]) if (d > 0.5 || !a) FAN.push([a, d]);
  const fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'k' : String(Math.round(n)));
  const COL = { hit: ['#ffffff', '#3a1a0c'], snow: ['#c4f0ff', '#1f5a80'], shield: ['#ffe98a', '#6a4408'], steam: ['#ffd0a8', '#6a2c10'], crit: ['#ffcf24', '#7a1f08'], boss: ['#fff3d6', '#4a1010'] };

  FB.DamageNumbers = class {
    constructor(view) { this.v = view; this.list = []; }
    clear() { this.list.length = 0; }
    get cap() { const g = this.v.g; return g.lowFx ? 6 : g.layout.portrait ? 8 : 12; }
    /** Called on every hit: only adds up, flush() decides when something is worth showing. */
    add(e, dmg, crit, kind) { if (crit) e.dc = (e.dc || 0) + dmg; else e.dn = (e.dn || 0) + dmg; e.dk = kind; }

    /** Screen areas numbers must stay out of. */
    keepOut() {
      const L = this.v.L, g = this.v.g, l = [L.hpChip, L.coinChip, L.waveChip]; if (g.sim.relics.length || g.sim.mutator) l.push(L.charmStrip);
      if (g.sim.boss) { const b = this.v.bossBox(); if (b) l.push(b); const r = L.bossBar, q = r.h * 0.7; l.push({ x: r.x - q, y: r.y - q, w: r.w + q, h: r.h + q * 1.5 }); }
      if (L.bondRow) l.push(L.bond); l.push(L.synStrip); return l;
    }
    /** Bear faces: avoided whenever there is any other room. */
    faces() { const v = this.v, l = []; for (const b of v.g.sim.grid.values()) { const h = v.head(b), r = v.cub(b) * 0.4; l.push({ x: h.x - r, y: h.y - r * 1.5, w: r * 2, h: r * 2.3 }); } return l; }
    /** Box swept by a number from now until it fades: x..x+w, top..bottom. */
    box(q) { const y = q.y0 - q.rise * FB.ease.outCubic(clamp(q.t / q.life, 0, 1)), h = q.size * 0.62; return { x: q.x - q.hw, w: q.hw * 2, top: q.y0 - q.rise - h, bottom: y + h }; }
    free(x, y, hw, size, rise, taken, out) {
      const B = this.v.L.board, x0 = x - hw, x1 = x + hw, y0 = y - rise - size * 0.62, y1 = y + size * 0.62;
      if (x0 < B.x + 4 || x1 > B.x + B.w - 4 || y0 < B.y + 4 || y1 > B.y + B.h - 4) return false;
      for (const r of out) if (x0 < r.x + r.w && x1 > r.x && y0 < r.y + r.h && y1 > r.y) return false;
      for (const b of taken) if (x0 < b.x + b.w && x1 > b.x && y0 < b.bottom && y1 > b.top) return false;
      return true;
    }
    /** Returns false when there is no room; the caller keeps adding up and shows one bigger number a moment later. */
    show(e, n, crit, kind) {
      const L = this.v.L, s = L.s * (L.portrait ? 0.92 : 1), boss = e.boss;
      if (!crit) { // roll the running number of this enemy up instead of printing another one next to it
        const cur = this.list.find((q) => q.id === e.id && !q.crit && q.age < (boss ? 1.5 : 0.9) && q.t < q.life * 0.7);
        if (cur) { cur.to += n; cur.t = Math.min(cur.t, 0.2); cur.life = 0.8; cur.pop = 1; cur.hw = Math.max(cur.hw, fmt(cur.to).length * cur.size * 0.33); return true; }
      }
      const mine = this.list.filter((q) => q.id === e.id && q.crit).length; if (crit && mine >= (boss ? 3 : 1)) return false;
      if (!boss && this.v.g.sim.boss && this.list.filter((q) => !q.boss).length >= (L.portrait ? 2 : 4)) return false; // the boss fight is what matters
      if (this.list.length >= this.cap) { // crits and boss numbers may take the place of the oldest plain one
        const i = crit || boss ? this.list.findIndex((q) => !q.crit && !q.boss) : -1; if (i < 0) return false; this.list.splice(i, 1);
      }
      const size = (boss ? (crit ? 27 : 21) : crit ? 22 : 15) * s, str = fmt(n) + (crit ? '!' : ''), hw = str.length * size * 0.33 + size * 0.12, rise = (crit ? 20 : 15) * s;
      const p = this.v.enemyPos(e), top = p.y - L.u * ((boss && L.portrait ? 0.78 : 1) * e.size * 0.92 + (e.fly || 0) * 0.55), taken = this.list.map((q) => this.box(q)), out = this.keepOut(), soft = out.concat(this.faces());
      const inward = p.x < L.board.x + L.board.w / 2 ? 1 : -1, wide = boss ? L.u * e.size * 0.42 : 0; // lean away from the nearest screen edge
      for (const rects of boss || crit ? [soft, out] : [soft]) for (const [a, d] of FAN) {
        const an = a * inward, x = p.x + Math.sin(an) * (d * size * 1.25 + wide + (a ? hw * 0.55 : 0)), y = top + size * 0.35 - (Math.cos(an) - 1) * L.u * e.size * 0.35 - Math.max(-0.2, Math.cos(an)) * d * size * 0.8;
        if (!this.free(x, y, hw, size, rise, taken, rects)) continue;
        const c = COL[crit ? 'crit' : kind === 'shield' ? 'shield' : boss ? 'boss' : kind] || COL.hit;
        this.list.push({ id: e.id, boss, crit, x, y0: y, to: n, val: n * (crit ? 1 : 0.6), col: c[0], edge: c[1], size, hw, rise, t: 0, age: 0, life: crit ? 0.85 : 0.75, pop: 0, rot: crit ? FB.rand(-0.1, 0.1) : 0 }); return true;
      }
      return false;
    }
    flush(sim, now) {
      const small = sim.boss ? 0.09 : 0.05; // chip damage is saved up until it means something
      for (const e of sim.enemies) if (!e.dead) this.flushOne(e, now, small);
    }
    flushOne(e, now, small) {
      if (e.dc > 0 && now - (e.dcT || -9) > (e.boss ? 0.3 : 0.5) && this.show(e, e.dc, true, e.dk)) { e.dc = 0; e.dcT = now; }
      if (e.dn > 0 && now - (e.dnT || -9) > (e.boss ? 0.22 : 0.4) && (e.boss || e.dn >= e.maxHp * small) && this.show(e, e.dn, false, e.dk)) { e.dn = 0; e.dnT = now; }
    }
    /** Last blow: one number with everything that was still saved up. */
    last(e) { const n = (e.dn || 0) + (e.dc || 0); if (n >= 1) this.show(e, n, (e.dc || 0) > (e.dn || 0), e.dk); e.dn = e.dc = 0; }
    update(dt) {
      let j = 0; for (const q of this.list) { q.t += dt; q.age += dt; q.pop = Math.max(0, q.pop - dt * 6); q.val = FB.damp(q.val, q.to, 16, dt); if (q.t < q.life) this.list[j++] = q; }
      this.list.length = j;
    }
    draw(c) {
      if (!this.list.length) return; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      for (const crits of [false, true]) for (const q of this.list) {
        if (q.crit !== crits) continue; const k = q.t / q.life, y = q.y0 - q.rise * FB.ease.outCubic(k), a = k > 0.72 ? (1 - k) / 0.28 : 1, str = fmt(q.val) + (q.crit ? '!' : '');
        const z = q.crit ? (q.age < 0.07 ? lerp(0.5, 1.5, q.age / 0.07) : 1 + 0.5 * Math.exp(-(q.age - 0.07) * 13)) : (q.age < 0.1 ? lerp(0.6, 1.1, q.age / 0.1) : 1) + q.pop * 0.16;
        c.save(); c.globalAlpha = a; c.translate(q.x, y); c.rotate(q.rot); c.scale(z, z);
        if (q.crit && q.age < 0.24) { c.globalAlpha = a * (1 - q.age / 0.24) * 0.9; FB.D.star(c, 0, 0, q.boss ? q.hw * 1.05 : q.hw * 1.15 + q.size * 0.5, 0.62, 10, q.rot * 6); FB.D.fs(c, '#fff3a0'); c.globalAlpha = a; }
        c.font = `900 ${q.size}px ${FB.FONT}`; if (q.crit) { c.strokeStyle = '#fff6d0'; c.lineWidth = q.size * 0.42; c.strokeText(str, 0, 0); }
        c.strokeStyle = q.edge; c.lineWidth = q.size * 0.27; c.strokeText(str, 0, 0); c.fillStyle = q.col; c.fillText(str, 0, 0); c.restore();
      }
      c.globalAlpha = 1;
    }
  };
})();
