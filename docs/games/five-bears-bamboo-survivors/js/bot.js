/* bot.js - a simple autopilot used by the simulation tests, balance runs and attract mode. */
(function (G) {
  'use strict';
  const FB = G.FB, { TAU } = FB;
  FB.Bot = class Bot {
    constructor(skill) { this.skill = skill == null ? 1 : skill; this.a = 0; this.think = 0; this.out = { mx: 0, my: 0, dash: false, burst: false }; }
    /** Sample 16 headings, score danger vs reward, take the best. */
    input(W, dt) {
      const o = this.out; o.dash = o.burst = false; if (W.phase !== 'play') return o; if ((this.think -= dt) > 0) return o; this.think = this.skill < 1 ? 0.22 : 0.08; const noise = this.skill < 1 ? 7 * (1 - this.skill) : 0;
      const p = W.p, E = W.enemies.items, n = W.enemies.n, near = []; let close = 0;
      for (let i = 0; i < n; i++) { const e = E[i]; if (e.dead || e.def.prop || e.ghost) continue; const d = Math.hypot(e.x - p.x, e.y - p.y) - e.r; if (d < 230) near.push(e); if (d < 34) close++; }
      let goal = null, gw = 0; for (const l of W.lanterns) { goal = l; gw = 3.2; }
      if (!goal) { let bd = 1e9; for (let i = 0; i < W.items.n; i++) { const q = W.items.items[i], d = Math.hypot(q.x - p.x, q.y - p.y) * (q.kind === 'chest' ? 0.25 : q.kind === 'heal' && p.hp < W.st.maxHp * 0.6 ? 0.2 : 1); if (d < bd) { bd = d; goal = q; gw = q.kind === 'chest' ? 2.6 : 1.3; } } }
      if (W.boss && (!goal || gw < 2)) { const d = Math.hypot(W.boss.x - p.x, W.boss.y - p.y); if (d > 250) { goal = W.boss; gw = 1.5; } }
      let best = -1e9, bx = 0, by = 0;
      for (let k = 0; k < 17; k++) {
        const a = (k / 16) * TAU, mv = k < 16 ? 1 : 0, vx = Math.cos(a) * mv, vy = Math.sin(a) * mv, sp = W.bear.spd * W.st.speed; let s = 0;
        for (const T of [0.18, 0.42]) {
          const x = p.x + vx * sp * T, y = p.y + vy * sp * T; for (const e of near) { const d = Math.hypot(e.x + e.vx * T - x, e.y + e.vy * T - y) - e.r - p.r; s -= d < 4 ? 9 : d < 80 ? (80 - d) * 0.045 : 0; }
          for (let i = 0; i < W.shots.n; i++) { const q = W.shots.items[i], d = Math.hypot(q.x + q.vx * T - x, q.y + q.vy * T - y); if (d < 46) s -= (46 - d) * 0.3; }
          for (const q of W.tele) { if (!q.dmg && q.look !== 'dash') continue; let inn; if (q.shape === 'circle') inn = Math.hypot(x - q.x, (y - q.y) * 1.25) < q.r + p.r + 12; else { const c = Math.cos(q.ang), z = Math.sin(q.ang), u = (x - q.x) * c + (y - q.y) * z, v = Math.abs((y - q.y) * c - (x - q.x) * z); inn = u > -40 && u < q.len && v < q.wid / 2 + p.r + 10; } if (inn) s -= 11 * (0.4 + q.t / q.dur); }
          for (const q of W.rings) { const d = Math.abs(Math.hypot(x - q.x, y - q.y) - (q.r + q.spd * T)); if (d < 34) s -= 5; }
          if (x < 110 || x > W.w - 110) s -= 5; if (y < 130 || y > W.h - 110) s -= 5; for (const b of W.obs) if (Math.hypot(b.x - x, b.y - y) < b.r + p.r + 8) s -= 6;
        }
        if (goal && mv) { const d = Math.hypot(goal.x - p.x, goal.y - p.y) || 1; s += ((goal.x - p.x) * vx + (goal.y - p.y) * vy) / d * gw; } if (mv) s += (vx * o.mx + vy * o.my) * 0.5; else if (goal && W.lanterns.includes(goal) && Math.hypot(goal.x - p.x, goal.y - p.y) < 80) s += 4;
        if (noise) s += W.rng() * noise; if (s > best) { best = s; bx = vx; by = vy; }
      }
      o.mx = bx; o.my = by;
      if (W.harmony >= 100 && (near.length > 9 || W.boss || p.hp < W.st.maxHp * 0.5)) o.burst = true; else if (p.dashCd <= 0 && (close >= 2 || best < -14) && (this.skill >= 1 || W.rng() < 0.5)) o.dash = true;
      return o;
    }
    /** Card preference: evolutions, own weapon, matching charms, friends. */
    choose(W) { const v = (c) => (c.type === 'evo' ? 100 : c.type === 'recruit' ? 60 : c.type === 'weapon' ? (c.id === W.bear.weapon ? 50 : c.lv > 1 ? 42 + c.lv : W.weapons.length < 3 ? 38 : 20) : c.type === 'charm' ? (W.weapons.some((w) => FB.EVOS[w.id].charm === c.id) && c.lv === 1 ? 48 : 26) : c.type === 'sib' ? 34 : W.p.hp < W.st.maxHp * 0.5 ? 70 : 5); let b = 0; W.cards.forEach((c, i) => { if (v(c) > v(W.cards[b])) b = i; }); return b; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
