/* bosses.js - four stage bosses. Every damaging move is announced by a telegraph (circle, lane, or body flash). */
(function (G) {
  'use strict';
  const FB = G.FB, { TAU, clamp } = FB;
  const RED = '#ff5a4d';
  /** ctl: {phase, name, busy, idle, last, wind}. busy = seconds until the current attack ends; wind drives the glow. */
  FB.initBoss = (W, e) => {
    e.ctl = { phase: 1, name: 'enter', busy: 1.6, idle: 0, last: -1, wind: 0, mx: 0, my: 0, move: null, n: 0, spinA: 0 }; e.ghost = true; W.after(1.2, () => { e.ghost = false; });
    if (e.type === 'b_dragon') { e.path = []; e.segs = []; for (let i = 0; i < 9; i++) { const s = W.spawn('dragonseg', e.x, e.y + 20 + i * 10); if (s) { s.host = e; s.r = 34 - i * 2.2; s.segI = i; s.maxHp = s.hp = 1e9; e.segs.push(s); } } }
    if (e.type === 'b_fox') e.tails = 5;
  };
  FB.ENEMIES.dragonseg = { ai: 'seg', hp: 1, spd: 0, r: 30, dmg: 10, xp: 0, h: 60, heavy: 0 };
  const at = (W, t, fn) => W.after(t, fn);
  const warn = (e, name, busy, wind) => { const c = e.ctl; c.name = name; c.busy = busy; c.wind = c.wind0 = wind == null ? 0.8 : wind; };
  const fanShots = (W, e, a, n, spread, spd, kind, dmg) => { for (let i = 0; i < n; i++) W.shot(e.x, e.y - 40, a + (i - (n - 1) / 2) * spread, spd, kind, dmg); W.emit('eshot', { x: e.x, y: e.y }); };
  const radial = (W, x, y, n, off, spd, kind, dmg, turn) => { for (let i = 0; i < n; i++) { const s = W.shot(x, y, off + (i / n) * TAU, spd, kind, dmg); if (s && turn) s.turn = turn; } W.emit('eshot', { x, y }); };
  const toP = (W, e) => Math.atan2(W.p.y - e.y, W.p.x - e.x);
  /** Dash along a telegraphed lane. */
  const lane = (W, e, delay, wind, len, wid, spd, dmg, done) => at(W, delay, () => { if (e.dead) return; const a = toP(W, e); W.telegraph({ shape: 'line', x: e.x, y: e.y, ang: a, len, wid, dur: wind, dmg: 0, look: 'dash' }); e.ctl.wind = e.ctl.wind0 = wind; at(W, wind, () => { e.ctl.move = { vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, t: len / spd }; e.dmgWas = dmg; W.emit('edash', { x: e.x, y: e.y, big: 1 }); if (done) at(W, len / spd, done); }); });

  const ATK = {
    b_tanuki: [
      function drum(W, e, h) { warn(e, 'drum', 2.6 - h * 0.3, 1.1); W.telegraph({ shape: 'circle', x: e.x, y: e.y, r: 210, dur: 1.1, dmg: 17, look: 'drum', fn: () => { W.ring(e.x, e.y, 620, 270, 14, '#ffb03a'); radial(W, e.x, e.y - 20, h ? 18 : 12, 0, 165, 'leaf', 11); } }); if (h) at(W, 1.7, () => !e.dead && W.ring(e.x, e.y, 620, 270, 14, '#ffb03a')); },
      function fan(W, e, h) { warn(e, 'leaf-fan', 2.4, 0.7); for (let k = 0; k < (h ? 4 : 3); k++) at(W, 0.7 + k * 0.42, () => !e.dead && fanShots(W, e, toP(W, e), h ? 7 : 5, 0.2, 235, 'leaf', 11)); },
      function tumble(W, e, h) { const n = h ? 3 : 2; warn(e, 'tumble', n * 1.35, 0); for (let i = 0; i < n; i++) lane(W, e, i * 1.3, h ? 0.62 : 0.8, 560, 128, 880, 18); },
      function gang(W, e, h) { warn(e, 'gang', 1.8, 0.8); at(W, 0.8, () => { if (e.dead) return; for (let i = 0; i < (h ? 9 : 6); i++) { const a = (i / 9) * TAU; W.spawn('leaf', e.x + Math.cos(a) * 90, e.y + Math.sin(a) * 70); } W.emit('swarm'); }); for (let i = 0; i < (h ? 7 : 4); i++) at(W, 0.3 + i * 0.2, () => W.telegraph({ shape: 'circle', x: W.p.x + W.r2(-120, 120), y: W.p.y + W.r2(-100, 100), r: 66, dur: 0.95, dmg: 14, look: 'gourd' })); },
    ],
    b_fox: [
      function beams(W, e, h) { warn(e, 'crossbeams', 3, 1); const a0 = toP(W, e), n = h ? 6 : 4; for (let w = 0; w < 2; w++) for (let i = 0; i < n; i++) at(W, w * 1.15, () => !e.dead && W.telegraph({ shape: 'line', x: e.x, y: e.y, ang: a0 + (i / n) * TAU + (w * Math.PI) / n, len: 760, wid: 62, dur: 1, dmg: 17, look: 'beam' })); },
      function foxfire(W, e, h) { warn(e, 'foxfire', 3, 0.5); for (let i = 0; i < (h ? 11 : 8); i++) at(W, i * 0.24, () => W.telegraph({ shape: 'circle', x: W.p.x + W.p.vx * 0.35, y: W.p.y + W.p.vy * 0.35, r: 64, dur: 0.85, dmg: 15, look: 'fire' })); },
      function spiral(W, e, h) { warn(e, 'leaf-spiral', 3.2, 0.7); for (let i = 0; i < (h ? 26 : 18); i++) at(W, 0.7 + i * 0.09, () => { if (e.dead) return; const a = i * 0.42; for (let k = 0; k < (h ? 3 : 2); k++) W.shot(e.x, e.y - 30, a + (k / (h ? 3 : 2)) * TAU, 175, 'maple', 11); }); },
      function vanish(W, e, h) { warn(e, 'vanish', 2.5, 0); W.emit('poof', { x: e.x, y: e.y }); e.ghost = true; const a = W.rng() * TAU, x = clamp(W.p.x + Math.cos(a) * 200, 120, W.w - 120), y = clamp(W.p.y + Math.sin(a) * 170, 140, W.h - 120); W.telegraph({ shape: 'circle', x, y, r: 128, dur: 1.15, dmg: 18, look: 'fire', fn: () => { e.x = x; e.y = y; e.ghost = false; W.emit('poof', { x, y }); radial(W, x, y - 20, h ? 20 : 14, W.rng(), 190, 'maple', 11, h ? 0.4 : 0); } }); },
      function dashes(W, e, h) { warn(e, 'dance', h ? 3.1 : 2.2, 0); for (let i = 0; i < (h ? 3 : 2); i++) lane(W, e, i, 0.62, 520, 96, 1000, 17, () => !e.dead && radial(W, e.x, e.y - 20, 8, i, 160, 'maple', 10)); },
    ],
    b_dragon: [
      function sweep(W, e, h) { const n = h ? 4 : 3; warn(e, 'sweep', n * 1.3, 0); for (let i = 0; i < n; i++) lane(W, e, i * 1.25, h ? 0.68 : 0.85, 900, 118, 1050, 19); },
      function storm(W, e, h) { warn(e, 'thunder', 3.3, 0.8); for (let k = 0; k < (h ? 4 : 3); k++) at(W, k * 0.72, () => { for (let i = 0; i < (h ? 6 : 5); i++) W.telegraph({ shape: 'circle', x: i ? W.p.x + W.r2(-290, 290) : W.p.x, y: i ? W.p.y + W.r2(-220, 220) : W.p.y, r: 70, dur: 1, dmg: 17, look: 'bolt' }); }); },
      function breath(W, e, h) { warn(e, 'breath', 3.1, 0.9); const n = h ? 30 : 22; for (let i = 0; i < n; i++) at(W, 0.9 + i * 0.07, () => { if (e.dead) return; const a = toP(W, e) + Math.sin(i * 0.33) * 0.65; W.shot(e.x + Math.cos(a) * 40, e.y - 34, a, 260, 'mist', 11, 12); if (i % 4 === 0) W.emit('eshot', { x: e.x, y: e.y }); }); },
      function coil(W, e, h) { warn(e, 'coil', 3, 1.2); W.telegraph({ shape: 'circle', x: e.x, y: e.y, r: 230, dur: 1.2, dmg: 18, look: 'drum', fn: () => { W.ring(e.x, e.y, 700, 300, 15, '#7fd3ef'); radial(W, e.x, e.y - 20, 16, 0, 170, 'mist', 11, 0.3); } }); at(W, 1.9, () => { if (!e.dead) { W.ring(e.x, e.y, 700, 300, 15, '#7fd3ef'); if (h) radial(W, e.x, e.y - 20, 16, 0.2, 170, 'mist', 11, -0.3); } }); },
    ],
    b_whale: [
      function bombs(W, e, h) { warn(e, 'lantern-bombs', 3.4, 0.6); const v = W.rng() < 0.5; for (let r = 0; r < (h ? 5 : 4); r++) at(W, r * 0.5, () => { for (let i = -2; i <= 2; i++) if (i !== (r % 3) - 1) W.telegraph({ shape: 'circle', x: W.p.x + (v ? i * 135 : (r - 2) * 130), y: W.p.y + (v ? (r - 2) * 115 : i * 120), r: 62, dur: 1.15, dmg: 17, look: 'lantern' }); }); },
      function dive(W, e, h) { const n = h ? 2 : 1; warn(e, 'dive', 0.4 + n * 2.1, 0); for (let i = 0; i < n; i++) at(W, 0.2 + i * 2.1, () => { if (e.dead) return; e.ghost = true; e.ctl.fly = 1; W.emit('launch', { x: e.x, y: e.y }); W.telegraph({ shape: 'circle', x: W.p.x, y: W.p.y, r: 190, dur: 1.55, dmg: 22, follow: W.p, look: 'drum', fn: (q) => { e.x = clamp(q.x, 150, W.w - 150); e.y = clamp(q.y, 170, W.h - 130); e.ghost = false; e.ctl.fly = 0; W.emit('stomp', { x: e.x, y: e.y, big: 1 }); W.ring(e.x, e.y, 640, 290, 15, '#a99bff'); if (h) radial(W, e.x, e.y - 20, 18, 0, 180, 'star', 12); } }); }); },
      function song(W, e, h) { warn(e, 'star-song', 4, 0.8); for (let i = 0; i < (h ? 34 : 26); i++) at(W, 0.8 + i * 0.09, () => { if (e.dead) return; const k = h ? 3 : 2; for (let q = 0; q < k; q++) W.shot(e.x, e.y - 40, i * 0.3 * (i % 2 ? 1 : -1) + (q / k) * TAU, 165, 'star', 12); if (i % 5 === 0) W.emit('eshot', { x: e.x, y: e.y }); }); },
      function tail(W, e, h) { warn(e, 'tail-waves', 3.1, 1); for (let k = 0; k < 2; k++) at(W, k * 1.1, () => { if (e.dead) return; const a = toP(W, e); for (let i = -1; i <= 1; i++) W.telegraph({ shape: 'line', x: e.x, y: e.y, ang: a + i * (h ? 0.42 : 0.5), len: 820, wid: 76, dur: 1, dmg: 18, look: 'beam' }); }); at(W, 1.4, () => !e.dead && radial(W, e.x, e.y - 30, 14, 0, 150, 'star', 11)); },
    ],
  };
  FB.BOSS_ATTACKS = Object.fromEntries(Object.entries(ATK).map(([k, v]) => [k, v.map((f) => f.name)]));

  FB.stepBoss = (W, e, dt, ux, uy, d) => {
    const c = e.ctl, p = W.p; c.wind = Math.max(0, c.wind - dt); c.busy -= dt; e.z = FB.damp(e.z, c.fly ? 520 : 0, c.fly ? 5 : 14, dt);
    if (c.phase === 1 && e.hp < e.maxHp * 0.5) { c.phase = 2; c.name = 'enrage'; c.busy = 1.6; c.wind = c.wind0 = 1.2; W.emit('enrage', { x: e.x, y: e.y }); W.shots.clear(); W.item('heal', p.x + 120 * (p.x > W.w / 2 ? -1 : 1), p.y); }
    if (c.move) { e.vx = c.move.vx; e.vy = c.move.vy; e.dmg = e.dmgWas || e.def.dmg; if ((c.move.t -= dt) <= 0) { c.move = null; e.vx = e.vy = 0; } }
    else { const roam = c.busy > 0 ? 0.12 : 1, flying = e.type === 'b_dragon', o = flying ? Math.sin(e.t * 1.3) * 1.1 : Math.sin(e.t * 0.7) * 0.5, k = d > 150 ? 1 : d < 90 ? -0.3 : 0; e.vx = FB.damp(e.vx, (ux * k - uy * o) * e.spd * roam * (c.phase > 1 ? 1.25 : 1), 3, dt); e.vy = FB.damp(e.vy, (uy * k + ux * o) * e.spd * roam * (c.phase > 1 ? 1.25 : 1), 3, dt); }
    e.x = clamp(e.x, 80, W.w - 80); e.y = clamp(e.y, 120, W.h - 60);
    if (c.busy <= 0 && !p.down) { c.idle -= dt; if (c.idle <= 0) { const L = ATK[e.type]; let i; do i = (W.rng() * L.length) | 0; while (i === c.last); if (c.n === 0) i = 0; c.last = i; c.n++; L[i](W, e, c.phase > 1 ? 1 : 0); c.idle = c.phase > 1 ? 0.7 : 1.25; } }
    if (e.segs) { const P = e.path, l = P[P.length - 1]; if (!l || Math.hypot(l[0] - e.x, l[1] - e.y) > 6) { P.push([e.x, e.y]); if (P.length > 90) P.shift(); } let x = e.x, y = e.y, acc = 0, want = 42, j = 0; for (let i = P.length - 1; i >= 0 && j < e.segs.length; i--) { const q = Math.hypot(P[i][0] - x, P[i][1] - y); acc += q; x = P[i][0]; y = P[i][1]; if (acc >= want) { const s = e.segs[j++]; s.x = FB.damp(s.x, x, 20, dt); s.y = FB.damp(s.y, y + Math.sin(e.t * 4 - j * 0.7) * 6, 20, dt); want += 34 - j * 1.6; } } for (; j < e.segs.length; j++) { const s = e.segs[j], h = j ? e.segs[j - 1] : e; s.x = FB.damp(s.x, h.x - ux * 26, 6, dt); s.y = FB.damp(s.y, h.y - uy * 26, 6, dt); } for (const s of e.segs) { s.flash = Math.max(0, s.flash - dt); s.face = e.face; s.ghost = e.ghost; if (!e.ghost && Math.hypot(s.x - p.x, s.y - p.y) < s.r * 0.7 + p.r * 0.7) W.hurt(10); } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
