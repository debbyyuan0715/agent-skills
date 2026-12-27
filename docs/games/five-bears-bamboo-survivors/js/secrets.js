/* secrets.js - the hidden Bamboo Shrine: one per stage, tucked into a far corner. A golden acorn spirit peeks out now and
   then and scampers towards it. Standing by the shrine for a moment wakes it: a Bear-Family celebration plus gifts. No DOM. */
(function (G) {
  'use strict';
  const FB = G.FB, { TAU, clamp } = FB;
  FB.SHRINE_POS = { 1: [0.93, 0.87], 2: [0.07, 0.92], 3: [0.94, 0.1], 4: [0.06, 0.1] };
  FB.SHRINE_R = 118; FB.PARTY_DUR = 3.2; FB.BOSS_ADDS = 16;
  const WAKE = 1.1, FIRST_PEEK = 16, PEEK_GAP = 24;
  FB.initShrine = (W) => { const [x, y] = FB.SHRINE_POS[W.stage.id]; W.shrine = { x: x * W.w, y: y * W.h, k: 0, t: 0, found: false, next: FIRST_PEEK, spirit: null, peeks: 0 }; W.party = null; W.obs.push({ kind: 'shrine', x: W.shrine.x, y: W.shrine.y, r: 24 }); };
  FB.findShrine = (W) => {
    const s = W.shrine, p = W.p; if (s.found || W.bossDone || p.down) return false;
    s.found = true; s.k = 1; s.spirit = null; W.stats.shrine = 1; W.party = { t: 0, dur: FB.PARTY_DUR, wave: 0 }; p.dash = 0; p.iframes = Math.max(p.iframes, FB.PARTY_DUR + 1); W.shots.clear();
    const it = W.enemies.items; for (let i = 0; i < W.enemies.n; i++) { const e = it[i], dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1; if (!e.boss && !e.host && !e.def.prop && d < 300) { e.kx += (dx / d) * 2600; e.ky += (dy / d) * 2600; } }
    W.heal(W.st.maxHp * 0.4); W.addHarmony(25); W.addCoins(40); W.emit('shrine', { x: s.x, y: s.y, stage: W.stage.id }); return true;
  };
  FB.stepShrine = (W, dt) => {
    const s = W.shrine, p = W.p, q = W.party; s.t += dt;
    if (q) { // three waves of golden acorns while everybody dances
      q.t += dt; if (q.wave < 3 && q.t > 0.45 + q.wave * 0.65) { for (let i = 0; i < 4; i++) { const a = ((i + q.wave * 0.33) / 4) * TAU, o = W.item('gacorn', p.x + Math.cos(a) * 125, p.y + Math.sin(a) * 95, 1); if (o) o.vz = 330; } W.emit('partyPop', { x: p.x, y: p.y, i: q.wave }); q.wave++; }
      const it = W.items.items; for (let i = 0; i < W.items.n; i++) if (it[i].kind === 'gacorn' && it[i].age > 0.65) it[i].mag = 1; // gifts come to you
      if (q.t >= q.dur) { W.party = null; p.iframes = Math.max(p.iframes, 1); W.emit('partyEnd'); } return;
    }
    if (s.found || p.down || W.bossDone) return; const dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy);
    s.k = clamp(s.k + (d < FB.SHRINE_R && !W.burst ? dt / WAKE : -dt * 0.6), 0, 1); if (s.k >= 1) { FB.findShrine(W); return; }
    const g = s.spirit; if (g) { g.t += dt; const gx = s.x - g.x, gy = s.y - g.y, m = Math.hypot(gx, gy) || 1, v = g.t < 0.9 ? 0 : 165; g.x += (gx / m) * v * dt; g.y += (gy / m) * v * dt; g.face = gx > 0 ? 1 : -1; if (g.t > g.dur || m < 40) s.spirit = null; }
    else if (!W.boss && d > 430 && (s.next -= dt) <= 0) { s.next = PEEK_GAP; s.peeks++; s.spirit = { x: p.x + (dx / d) * 170, y: p.y + (dy / d) * 130, t: 0, dur: 4.2, face: 1 }; W.emit('peek', { x: s.spirit.x, y: s.spirit.y }); }
  };
  /** Ordinary enemies on the field (no boss parts, mini-bosses or gourds). */
  FB.countAdds = (W) => { let c = 0; const it = W.enemies.items; for (let i = 0; i < W.enemies.n; i++) { const e = it[i]; if (!e.dead && !e.boss && !e.host && !e.def.prop && !e.mini) c++; } return c; };
})(typeof window !== 'undefined' ? window : globalThis);
