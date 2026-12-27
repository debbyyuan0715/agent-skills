/* weapons.js - how each weapon fires and how its projectiles move and hit. */
(function (G) {
  'use strict';
  const FB = G.FB, { TAU, clamp } = FB;
  /** Take a projectile from the pool with every field reset. */
  function mk(W, s, src, kind, x, y, a, spd, r, o) {
    const p = W.proj.add(); if (!p) return null;
    p.kind = kind; p.x = x; p.y = y; p.a = a; p.vx = Math.cos(a) * spd; p.vy = Math.sin(a) * spd; p.r = r; p.dmg = s.dmg; p.area = s.area; p.evo = s.evo; p.t = 0; p.life = s.dur; p.pierce = 999; p.rehit = 0; p.rt = 0; p.kb = 90; p.z = 0; p.n = 0; p.o = src; p.echo = !!src.echo; p.hits.length = 0; p.rot = a; p.slow = 0; p.k = 0; p.ph = 0; p.delay = 0;
    if (o) Object.assign(p, o); return p;
  }
  FB.mkProj = mk;
  const aim = (W, src, range) => { const e = W.nearest(src.x, src.y, range); return e ? Math.atan2(e.y - src.y, e.x - src.x) : Math.atan2(src.ay || 0, src.ax || src.face || 1); };

  /* ---------- firing ---------- */
  const F = (FB.FIRE = {});
  F.honey = (W, s, src) => { const n = s.amt + (s.evo ? 1 : 0); for (let i = 0; i < n; i++) mk(W, s, src, 'honey', src.x, src.y, 0, 0, 10, { delay: i * 0.24, life: s.dur, area: s.area * (s.evo ? 1.3 : 1) * (1 + i * 0.12), kb: 300, follow: 1 }); if (s.evo) mk(W, s, src, 'puddle', src.x, src.y, 0, 0, s.area * 0.8, { dmg: s.dmg * 0.22, life: 2.6, rehit: 0.45, kb: 0, slow: 0.6, look: 'honey' }); };
  F.bubble = (W, s, src) => { const a0 = aim(W, src, 560), n = s.amt; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.34 + W.r2(-0.1, 0.1); mk(W, s, src, 'bubble', src.x + Math.cos(a) * 22, src.y - 12, a, s.spd * W.r2(0.85, 1.15), s.evo ? 23 : 14, { pierce: 1, delay: i * 0.05, ph: W.rng() * TAU }); } };
  F.mochi = (W, s, src) => { const n = s.amt; for (let i = 0; i < n; i++) { const e = W.randomNear(src.x, src.y, 380), a = e ? Math.atan2(e.y - src.y, e.x - src.x) : aim(W, src, 500) + i; mk(W, s, src, 'mochi', src.x, src.y, a, s.spd, s.evo ? 25 : 15, { n: s.pierce + (s.evo ? 3 : 0), life: 9, delay: i * 0.1, hopT: 0, hopD: 0.44 }); } };
  F.staff = (W, s, src) => {
    const a0 = aim(W, src, 420);
    for (let i = 0; i < s.amt; i++) { const a = a0 + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.5 : 0); mk(W, s, src, 'slash', src.x, src.y - 8, a, 0, s.area, { delay: i * 0.12, life: s.dur, follow: 1, kb: 190, ph: i % 2 ? -1 : 1 }); }
    if (s.evo) mk(W, s, src, 'dragon', src.x, src.y, a0, 460, 34, { life: 1.5, rehit: 0.3, kb: 120, ph: W.rng() * TAU, bx: src.x, by: src.y });
  };
  F.carrot = (W, s, src) => { const a0 = aim(W, src, 520), n = s.amt + (s.evo ? 1 : 0); for (let i = 0; i < n; i++) { const a = s.evo ? a0 + (i / n) * TAU : a0 + (i - (n - 1) / 2) * 0.42; mk(W, s, src, 'carrot', src.x, src.y - 10, a, s.spd, s.area * (s.evo ? 1.35 : 1), { life: s.dur * (s.evo ? 1.5 : 1), rehit: 0.5, kb: 110, ph: a }); } };
  F.lantern = (W, s, src) => { const n = s.amt + (s.evo ? 1 : 0), rings = s.evo ? 2 : 1; if (s.evo) { const it = W.proj.items; for (let i = 0; i < W.proj.n; i++) if (it[i].kind === 'lantern' && it[i].o === src && !it[i].dead) return; } for (let q = 0; q < rings; q++) for (let i = 0; i < n; i++) mk(W, s, src, 'lantern', src.x, src.y, 0, 0, 19, { life: s.evo ? 1e9 : s.dur, rehit: 0.42, ph: (i / n) * TAU + q * 0.4, k: q, kb: 130, spin: s.spd * (q ? -0.8 : 1) }); };
  F.shoots = (W, s, src) => {
    const a0 = aim(W, src, 600), n = s.amt;
    if (s.evo) { for (let i = 0; i < n + 2; i++) { const e = W.randomNear(src.x, src.y, 430); const x = e ? e.x : src.x + W.r2(-260, 260), y = e ? e.y : src.y + W.r2(-200, 200); mk(W, s, src, 'spike', x, y, 0, 0, 44 * W.st.area, { delay: i * 0.055, life: 0.55, kb: 60, dmg: s.dmg * 1.1 }); } }
    for (let i = 0; i < n; i++) mk(W, s, src, 'shoot', src.x, src.y - 12, a0 + (i - (n - 1) / 2) * 0.13, s.spd * W.r2(0.92, 1.08), s.area, { pierce: 1 + s.pierce, delay: (i % 3) * 0.04, kb: 70 });
  };
  F.maple = (W, s, src) => { const n = s.evo ? Math.max(2, s.amt - 1) : s.amt, a0 = W.rng() * TAU; for (let i = 0; i < n; i++) mk(W, s, src, 'maple', src.x, src.y, a0 + (i / n) * TAU, 0, s.area * (s.evo ? 2.1 : 1), { life: s.dur * (s.evo ? 1.4 : 1), rehit: s.evo ? 0.3 : 0.38, kb: s.evo ? -70 : 40, bx: src.x, by: src.y, spin: 2.6 }); };
  F.acorn = (W, s, src) => { for (let i = 0; i < s.amt; i++) { const a = W.rng() * TAU, d = W.r2(40, 130); mk(W, s, src, 'acorn', src.x, src.y, 0, 0, 17, { tx: src.x + Math.cos(a) * d, ty: src.y + Math.sin(a) * d, sx: src.x, sy: src.y, life: s.dur, pierce: 1 }); } };
  F.tea = (W, s, src) => { for (let i = 0; i < s.amt; i++) { const e = W.randomNear(src.x, src.y, 360); mk(W, s, src, 'teacup', src.x, src.y - 20, 0, 0, 10, { sx: src.x, sy: src.y, tx: e ? e.x : src.x + W.r2(-160, 160), ty: e ? e.y : src.y + W.r2(-130, 130), life: 0.5, delay: i * 0.08 }); } };

  /* ---------- hits ---------- */
  function touch(W, p, r, fn) {
    const l = W.hash.query(p.x, p.y, r); let c = 0;
    for (let i = 0; i < l.length; i++) { const e = l[i]; if (e.dead || p.hits.includes(e.uid)) continue; p.hits.push(e.uid); const a = Math.atan2(e.y - p.y, e.x - p.x); fn ? fn(e, a) : W.damage(e, p.dmg, Math.cos(a) * p.kb, Math.sin(a) * p.kb); if (p.slow) e.slowT = p.slow; c++; if (!e.def.prop && --p.pierce <= 0) { p.dead = true; break; } }
    return c;
  }
  const popBubble = (W, p) => { p.dead = true; W.blast(p.x, p.y, p.area * (p.evo ? 1.35 : 1), p.dmg, 130, W.syn.some((y) => y.id === 'sweet') ? { slow: 0.8 } : null); W.emit('pop', { x: p.x, y: p.y, r: p.area * (p.evo ? 1.35 : 1), evo: p.evo, echo: p.echo }); if (p.evo && !p.k) for (let i = 0; i < 3; i++) mk(W, { dmg: p.dmg * 0.5, area: p.area * 0.75, evo: true, dur: 1 }, p.o, 'bubble', p.x, p.y, W.rng() * TAU, 200, 11, { k: 1, pierce: 1, ph: W.rng() * 6, life: 0.7 + W.rng() * 0.3, echo: p.echo }); };
  const K = {
    honey(W, p) { p.x = p.o.x; p.y = p.o.y; const k = Math.min(1, p.t / p.life); p.r = p.area * FB.ease.outCubic(k); if (!p.k) { p.k = 1; W.emit('slam', { x: p.x, y: p.y, r: p.area, evo: p.evo, echo: p.echo }); } touch(W, p, p.r); },
    puddle(W, p) { touch(W, p, p.r); },
    bubble(W, p, dt) { p.vx *= 1 - 0.35 * dt; p.vy *= 1 - 0.35 * dt; const e = p.t > 0.25 && !p.k ? W.nearest(p.x, p.y, 230) : null; if (e) { const a = Math.atan2(e.y - p.y, e.x - p.x); p.vx = FB.damp(p.vx, Math.cos(a) * 230, 2.4, dt); p.vy = FB.damp(p.vy, Math.sin(a) * 230, 2.4, dt); } p.x += p.vx * dt; p.y += p.vy * dt + Math.sin(p.t * 7 + p.ph) * 24 * dt; if (W.hash.query(p.x, p.y, p.r).length || p.t > p.life - 0.02) popBubble(W, p); },
    mochi(W, p, dt) {
      p.hopT += dt; const k = p.hopT / p.hopD; p.z = Math.sin(Math.min(1, k) * Math.PI) * (p.evo ? 90 : 58); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 6 * (p.vx > 0 ? 1 : -1);
      if (k >= 1) { p.hopT = 0; p.sq = 1; const R = p.area * (p.evo ? 1.7 : 1); W.blast(p.x, p.y, R, p.dmg, 200); W.emit('boing', { x: p.x, y: p.y, r: R, evo: p.evo, echo: p.echo }); if (--p.n <= 0) { p.dead = true; return; } const e = W.randomNear(p.x, p.y, 230) || W.nearest(p.x, p.y, 500); if (e) { const d = Math.hypot(e.x - p.x, e.y - p.y), a = Math.atan2(e.y - p.y, e.x - p.x), v = Math.min(420, d / p.hopD); p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; } }
    },
    slash(W, p) { p.x = p.o.x; p.y = p.o.y - 8; if (!p.k) { p.k = 1; W.emit('slash', { evo: p.evo, x: p.x, y: p.y, a: p.a, r: p.r }); } touch(W, p, p.r, (e, a) => { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d > 34 && Math.abs(FB.angDiff(p.a, a)) > 1.15) { p.hits.pop(); return; } W.damage(e, p.dmg, Math.cos(a) * p.kb, Math.sin(a) * p.kb); }); },
    dragon(W, p, dt) { p.bx += p.vx * dt; p.by += p.vy * dt; const o = Math.sin(p.t * 9 + p.ph) * 46; p.x = p.bx - Math.sin(p.a) * o; p.y = p.by + Math.cos(p.a) * o; touch(W, p, p.r); },
    carrot(W, p, dt) {
      p.rot += dt * 15; const h = p.life * 0.45;
      if (p.evo) { const q = p.t / p.life, R = Math.sin(q * Math.PI) * 235 * (W.st.area * 0.5 + 0.5); p.x = p.o.x + Math.cos(p.ph + p.t * 3.4) * R; p.y = p.o.y - 8 + Math.sin(p.ph + p.t * 3.4) * R; }
      else if (p.t < h) { const v = 1 - p.t / h; p.x += p.vx * dt * (0.15 + v * 1.2); p.y += p.vy * dt * (0.15 + v * 1.2); }
      else { if (!p.k) { p.k = 1; p.hits.length = 0; } const dx = p.o.x - p.x, dy = p.o.y - 10 - p.y, d = Math.hypot(dx, dy) || 1, v = Math.min(780, (p.t - h) * 1500); p.x += (dx / d) * v * dt; p.y += (dy / d) * v * dt; if (d < 26) p.dead = true; else if (p.t > p.life - 0.05) p.life += 0.05; if (p.t > 6) p.dead = true; }
      touch(W, p, p.r);
    },
    lantern(W, p, dt) { p.ph += p.spin * dt; const g = Math.min(1, p.t * 3, (p.life - p.t) * 4), R = p.area * (1 + p.k * 0.62) * g; p.x = p.o.x + Math.cos(p.ph) * R; p.y = p.o.y - 10 + Math.sin(p.ph) * R * 0.86; p.g = g; touch(W, p, p.r); if (p.evo && (p.fw = (p.fw || W.rng() * 2) + dt) > 2.4) { p.fw = 0; const e = W.nearest(p.x, p.y, 320); if (e) { const x = e.x, y = e.y; W.blast(x, y, 62, p.dmg * 1.1, 120); W.emit('firework', { x, y, r: 62, sx: p.x, sy: p.y }); } } },
    shoot(W, p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; touch(W, p, p.r); },
    spike(W, p) { if (!p.k) { p.k = 1; W.emit('spike', { x: p.x, y: p.y }); } if (p.t < 0.2) touch(W, p, p.r); },
    maple(W, p, dt) { p.rot += dt * 13; p.a += p.spin * dt; const R = 26 + p.t * 118 * (p.evo ? 0.62 : 0.78); if (p.o && !p.echo) { p.bx = FB.damp(p.bx, p.o.x, 2, dt); p.by = FB.damp(p.by, p.o.y, 2, dt); } p.x = p.bx + Math.cos(p.a) * R; p.y = p.by + Math.sin(p.a) * R * 0.9; touch(W, p, p.r); },
    acorn(W, p) { const k = Math.min(1, p.t / 0.35); p.x = FB.lerp(p.sx, p.tx, k); p.y = FB.lerp(p.sy, p.ty, k); p.z = Math.sin(k * Math.PI) * 46; if (k < 1) return; if (p.t > p.life - 0.03 || W.hash.query(p.x, p.y, p.r + 6).some((e) => !e.def.prop)) { p.dead = true; const R = p.area * (p.evo ? 1.35 : 1); W.blast(p.x, p.y, R, p.dmg, 260); W.emit('boom', { x: p.x, y: p.y, r: R, evo: p.evo, echo: p.echo }); if (p.evo) mk(W, { dmg: p.dmg * 0.3, area: p.area, evo: true, dur: 2.8 }, p.o, 'oak', p.x, p.y, 0, 0, p.area * 1.05, { rehit: 0.55, kb: 60, echo: p.echo }); } },
    oak(W, p) { touch(W, p, p.r); },
    teacup(W, p) { const k = Math.min(1, p.t / p.life); p.x = FB.lerp(p.sx, p.tx, k); p.y = FB.lerp(p.sy, p.ty, k); p.z = Math.sin(k * Math.PI) * 70 + 14 * (1 - k); p.rot = k * 9; if (k >= 1 && !p.dead) { p.dead = true; const s = FB.WEAPONS.tea, W2 = { dmg: p.dmg, area: p.area, evo: p.evo, dur: (p.o.teaDur || s.dur) }; W.emit('splash', { x: p.x, y: p.y, r: p.area, evo: p.evo, echo: p.echo }); W.blast(p.x, p.y, p.area, p.dmg * 1.4, 60); mk(W, W2, p.o, 'puddle', p.x, p.y, 0, 0, p.area, { rehit: 0.4, kb: 0, slow: 0.5, look: 'tea', echo: p.echo, gy: 0 }); } },
    /* dash leftovers */
    dbub(W, p, dt) { p.y += Math.sin(p.t * 5 + p.ph) * 10 * dt; if (p.t > 0.2 && (W.hash.query(p.x, p.y, p.r).length || p.t > p.life - 0.03)) popBubble(W, p); },
    /* combo-burst fireworks */
    rocket(W, p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.life - 0.02) { p.dead = true; W.blast(p.x, p.y, 105, p.dmg, 260); W.emit('firework', { x: p.x, y: p.y, r: 105, big: 1, col: p.col }); } },
  };
  FB.stepProjectiles = (W, dt) => {
    const it = W.proj.items; let geyser = false;
    for (let i = 0; i < W.proj.n; i++) {
      const p = it[i]; if (p.dead) continue; if (p.delay > 0) { p.delay -= dt; if (p.kind !== 'spike' && p.kind !== 'slash') { p.x = p.kind === 'honey' ? p.o.x : p.x; } continue; }
      p.t += dt; if (p.rehit && (p.rt += dt) >= p.rehit) { p.rt = 0; p.hits.length = 0; }
      K[p.kind](W, p, dt); if (p.look === 'tea' && p.evo && !p.dead && (p.gy += dt) > 0.95) { p.gy = 0; W.blast(p.x, p.y, p.r * 1.15, p.dmg * 3.2, 170); geyser = true; W.emit('geyser', { x: p.x, y: p.y, r: p.r }); }
      if (p.t >= p.life) p.dead = true;
    }
    if (geyser && W.p.hp < W.st.maxHp) W.p.hp += 1.2;
  };

  /* ---------- signature dashes ---------- */
  FB.dashTick = (W, dt) => {
    const p = W.p, id = W.bear.dash.id, pow = 14 * W.st.might * (1 + W.level * 0.06); p.dashTick -= dt;
    if (id === 'bounce') p.z = Math.sin(clamp(1 - p.dash / W.bear.dash.dur, 0, 1) * Math.PI) * 78;
    if (id === 'bubble' && p.dashTick <= 0) { p.dashTick = 0.08; mk(W, { dmg: pow * 1.5, area: 58 * W.st.area, evo: false, dur: 3.2 }, p, 'dbub', p.x, p.y - 8, 0, 0, 17, { ph: W.rng() * 6, pierce: 1 }); }
    if (id === 'squish' && p.dashTick <= 0) { p.dashTick = 0.12; W.blast(p.x, p.y, 62, pow * 0.95, 460); }
    if (id === 'shadow' && p.dashTick <= 0) { p.dashTick = 0.04; const l = W.hash.query(p.x, p.y, 54).slice(); for (const e of l) if (!(e.shT > W.clock)) { e.shT = W.clock + 0.3; W.damage(e, pow * 2.6, p.dy * 120, -p.dx * 120); } }
    if (id === 'spin' && p.dashTick <= 0) { p.dashTick = 0.13; W.blast(p.x, p.y, 108 * W.st.area, pow * 1.05, 230); const it = W.shots.items; for (let i = 0; i < W.shots.n; i++) if (Math.hypot(it[i].x - p.x, it[i].y - p.y) < 120) { it[i].dead = true; W.emit('spark', { x: it[i].x, y: it[i].y }); } }
  };
  FB.dashEnd = (W) => { const p = W.p; p.dash = 0; if (W.bear.dash.id === 'bounce') { p.z = 0; const R = 165 * W.st.area; W.blast(p.x, p.y, R, 34 * W.st.might * (1 + W.level * 0.06), 480); W.emit('land', { x: p.x, y: p.y, r: R }); } W.emit('dashEnd'); };
})(typeof window !== 'undefined' ? window : globalThis);
