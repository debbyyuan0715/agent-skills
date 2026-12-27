/* world.js - the run simulation: leader, stats, damage, pickups, levelling, harmony, spawning. Pure logic (no DOM, no Math.random). */
(function (G) {
  'use strict';
  const FB = G.FB, { clamp, TAU } = FB;
  const STEP = 1 / 60;
  FB.xpNeed = (l) => Math.round(5 + 3.4 * l + Math.max(0, l - 14) * 3.6);
  FB.wlvOfSib = (sl) => [0, 1, 3, 5, 6, 8][sl];
  /** Effective weapon numbers at a level (before run stats). */
  const wcache = {};
  FB.weaponAt = (id, lv) => {
    const k = id + lv; if (wcache[k]) return wcache[k];
    const b = FB.WEAPONS[id], o = { cd: b.cd, dmg: b.dmg, amt: b.amt, area: b.area, spd: b.spd, dur: b.dur, pierce: b.pierce || 0 }, m = { cd: 1, dmg: 1, area: 1, dur: 1 };
    for (let i = 0; i < lv - 1; i++) for (const q in b.up[i]) { const v = b.up[i][q]; if (q === 'amt' || q === 'pierce') o[q] += v; else if (q === 'cd') m.cd -= v; else m[q] += v; }
    for (const q in m) o[q] *= m[q];
    return (wcache[k] = o);
  };

  FB.World = class World {
    /** opts: {stage, lead, encore, meta, seed, emit, bossT} */
    constructor(opts) {
      const S = (this.stage = FB.STAGES[opts.stage]), B = (this.bear = FB.BEARS[opts.lead]);
      this.opts = opts; this.lead = opts.lead; this.encore = !!opts.encore; this.meta = Object.assign({}, opts.meta); this.emitFn = opts.emit || (() => {});
      this.rng = FB.makeRng(opts.seed == null ? (Math.random() * 1e9) | 0 : opts.seed);
      this.t = 0; this.acc = 0; this.phase = 'play'; this.uid = 1; this.viewW = 1280; this.viewH = 720; this.god = false; this.slow = 0;
      this.w = S.w; this.h = S.h; this.bossT = opts.bossT || S.bossT;
      const E = FB.ENCORE; this.hpMul = S.hpMul * (this.encore ? E.hp : 1); this.dmgMul = S.dmgMul * (this.encore ? E.dmg : 1); this.spdMul = this.encore ? E.spd : 1;
      this.p = { x: S.w / 2, y: S.h / 2 + 60, vx: 0, vy: 0, face: 1, ax: 1, ay: 0, r: B.r * 0.72, hp: 1, iframes: 0, dash: 0, dashCd: 0, dx: 1, dy: 0, z: 0, vz: 0, air: 0, moving: false, hurtT: 0, down: 0 };
      this.squad = []; this.trail = []; this.weapons = [{ id: B.weapon, lv: 1, evo: false, t: 0.5 }]; this.charms = {}; this.syn = [];
      this.enemies = new FB.Pool(() => ({ hits: 0 }), 420); this.proj = new FB.Pool(() => ({ hits: [] }), 520); this.shots = new FB.Pool(() => ({}), 260); this.items = new FB.Pool(() => ({}), 420);
      this.tele = []; this.rings = []; this.timers = []; this.echoes = []; this.lanterns = [];
      this.hash = new FB.Hash(S.w, S.h, 64, 260);
      this.obs = FB.makeObstacles ? FB.makeObstacles(S.id, S.w, S.h) : [];
      this.level = 1; this.xp = 0; this.need = FB.xpNeed(1); this.pending = 0; this.cards = null; this.chest = null;
      this.harmony = 0; this.burst = null; this.combo = 0; this.comboT = 0; this.coins = 0; this.coinFrac = 0; this.boss = null; this.bossDone = false;
      this.stats = { kills: 0, bursts: 0, evos: 0, recruits: 0, squad: 1, hits: 0, bestCombo: 0, dmg: 0, won: false, dashes: 0, shrine: 0 };
      this.spawnAcc = S.spawn.map(() => 0); this.evi = 0; this.gourdT = 6; this.rerolls = this.meta.reroll || 0; this.revives = this.meta.revive || 0; this.endT = 0; FB.initShrine(this);
      this.weaponFires = 0; this.mut = null; this.mutState = null;
      this.calc(true); this.p.hp = this.st.maxHp;
      for (let i = 0; i < (this.meta.charm || 0); i++) { const pool = FB.CHARM_IDS.filter((c) => !this.charms[c]); this.addCharm(i === 0 ? FB.EVOS[B.weapon].charm : this.pick(pool)); }
      this.p.hp = this.st.maxHp;
      if (this.meta.buddy) { const l = this.missing(); this.recruit(this.pick(l), true); }
      if (this.encore) FB.initMutator(this);
      this.hash.build(this.enemies);
    }
    emit(n, d) { this.emitFn(n, d || {}); }
    pick(a) { return a[(this.rng() * a.length) | 0]; }
    r2(a, b) { return a + this.rng() * (b - a); }
    after(t, fn) { this.timers.push({ t, fn }); }

    /* ---------- stats ---------- */
    calc(silent) {
      const B = this.bear, s = { might: B.might, speed: 1, area: 1, haste: 0, pickup: 1, harmony: 1, maxHp: 1, crit: 0.05, armor: B.armor, amount: 0, regen: 0.12, coin: this.encore ? FB.ENCORE.coin : 1 };
      for (const id in this.charms) { const c = FB.CHARMS[id]; s[c.stat] += c.per * this.charms[id]; }
      for (const id in this.meta) { const m = FB.META[id]; if (m && s[m.stat] != null) s[m.stat] += m.per * this.meta[id]; }
      const ids = [this.lead, ...this.squad.map((m) => m.id)], was = this.syn;
      this.syn = FB.SYNERGIES.filter((y) => y.bears.every((b) => ids.includes(b)));
      for (const y of this.syn) { s[y.stat] += y.val; if (!silent && !was.includes(y)) this.emit('synergy', { syn: y }); }
      const old = this.st ? this.st.maxHp : 0; s.maxHp = Math.round(B.hp * s.maxHp); if (old && s.maxHp > old) this.p.hp += s.maxHp - old;
      s.cdr = Math.max(0.5, 1 - s.haste); this.st = s;
    }
    missing() { const have = [this.lead, ...this.squad.map((m) => m.id), ...this.lanterns.map((l) => l.id)]; return FB.IDS.filter((b) => !have.includes(b)); }

    /* ---------- main step ---------- */
    /** Advance by real dt (s); input = {mx,my,dash,burst}. Internally runs fixed 60 Hz steps. */
    update(dt, input) {
      if (this.phase !== 'play') return;
      this.acc += Math.min(dt, 0.25);
      while (this.acc >= STEP && this.phase === 'play') { this.acc -= STEP; this.step(STEP, input); input.dash = input.burst = false; }
    }
    step(dt, inp) {
      const p = this.p; let edt = dt; // enemy time runs slower during a combo burst
      if (this.party) edt *= 0.1; else if (this.burst) edt *= 0.25; else if (this.slow > 0) { this.slow -= dt; edt *= 0.45; }
      this.t += this.boss || this.bossDone ? 0 : dt; this.clock = (this.clock || 0) + dt;
      for (let i = this.timers.length - 1; i >= 0; i--) { const q = this.timers[i]; if ((q.t -= edt) <= 0) { this.timers.splice(i, 1); q.fn(); } }
      if (p.down) { this.stepDown(dt); return; }
      if (this.endT > 0 && (this.endT -= dt) <= 0) { this.stats.won = true; this.phase = 'won'; this.emit('won'); return; }
      if (inp.burst) this.tryBurst(inp);
      if (inp.dash) this.tryDash(inp);
      this.stepPlayer(dt, inp); FB.stepSquad(this, dt); FB.stepShrine(this, dt);
      if (!this.bossDone) this.stepSpawns(edt);
      this.hash.build(this.enemies);
      FB.stepEnemies(this, edt);
      this.hash.build(this.enemies);
      if (!this.bossDone) this.stepWeapons(dt);
      FB.stepProjectiles(this, dt);
      if (this.burst) FB.stepBurst(this, dt);
      if (this.mut) this.mut.step(this, dt);
      this.stepHazards(edt); this.stepItems(dt); this.stepLanterns(dt);
      if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0;
      this.p.hp = Math.min(this.st.maxHp, p.hp + this.st.regen * dt);
      this.enemies.sweep(); this.proj.sweep(); this.shots.sweep(); this.items.sweep();
      if (this.pending > 0 && this.phase === 'play' && !this.burst && !this.party && p.air <= 0 && !this.bossDone) { this.pending--; this.openCards(); }
    }

    /* ---------- leader ---------- */
    stepPlayer(dt, inp) {
      const p = this.p; let mx = inp.mx || 0, my = inp.my || 0; const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
      p.moving = m > 0.12; if (p.moving) { p.ax = mx / (m || 1); p.ay = my / (m || 1); if (Math.abs(mx) > 0.15) p.face = mx > 0 ? 1 : -1; }
      p.iframes = Math.max(0, p.iframes - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.hurtT = Math.max(0, p.hurtT - dt);
      const spd = this.bear.spd * this.st.speed;
      if (p.dash > 0) { p.dash -= dt; const D = this.bear.dash; p.vx = p.dx * D.spd; p.vy = p.dy * D.spd; if (D.id !== 'shadow' && p.moving) { const st = 3.4 * dt; p.dx += (mx - p.dx) * st; p.dy += (my - p.dy) * st; const q = Math.hypot(p.dx, p.dy) || 1; p.dx /= q; p.dy /= q; } FB.dashTick(this, dt); if (p.dash <= 0) FB.dashEnd(this); }
      else if (p.air > 0) { p.air -= dt; p.vx = FB.damp(p.vx, mx * spd * 1.7, 6, dt); p.vy = FB.damp(p.vy, my * spd * 1.7, 6, dt); p.z = Math.sin(clamp(1 - p.air / p.airDur, 0, 1) * Math.PI) * 150; if (p.air <= 0) { p.z = 0; if (p.onLand) p.onLand(); } }
      else { const k = this.party ? 0.2 : this.burst ? 0.35 : 1; p.vx = FB.damp(p.vx, mx * spd * k, 14, dt); p.vy = FB.damp(p.vy, my * spd * k, 14, dt); }
      p.x += p.vx * dt; p.y += p.vy * dt; this.collide(p, p.r); p.x = clamp(p.x, 40, this.w - 40); p.y = clamp(p.y, 60, this.h - 30);
      const T = this.trail, l = T[T.length - 1]; if (!l || Math.hypot(l.x - p.x, l.y - p.y) > 5) { T.push({ x: p.x, y: p.y }); if (T.length > 90) T.shift(); }
    }
    collide(o, r) { if (o.z > 20) return; for (const b of this.obs) { const dx = o.x - b.x, dy = (o.y - b.y) * 1.35, R = r + b.r, d2 = dx * dx + dy * dy; if (d2 < R * R) { const d = Math.sqrt(d2) || 1; o.x = b.x + (dx / d) * R; o.y = b.y + ((dy / d) * R) / 1.35; } } }
    tryDash(inp) {
      const p = this.p; if (p.dash > 0 || p.air > 0 || this.burst || this.party || this.bossDone) return false; if (p.dashCd > 0) { this.emit('deny'); return false; }
      const D = this.bear.dash, m = Math.hypot(inp.mx || 0, inp.my || 0); p.dx = m > 0.1 ? inp.mx / m : p.ax; p.dy = m > 0.1 ? inp.my / m : p.ay; const q = Math.hypot(p.dx, p.dy) || 1; p.dx /= q; p.dy /= q;
      p.dash = D.dur; p.dashCd = D.cd * (0.4 + 0.6 * this.st.cdr); p.iframes = Math.max(p.iframes, D.dur + 0.18); p.dashTick = 0; this.stats.dashes++; this.emit('dash', { id: D.id }); return true;
    }
    hurt(dmg, x, y) {
      const p = this.p; if (this.god || p.iframes > 0 || this.burst || this.party || p.air > 0 || p.down || this.bossDone || this.endT > 0) return false;
      dmg = Math.max(1, Math.round(dmg * this.dmgMul - this.st.armor)); p.hp -= dmg; p.iframes = 0.75; p.hurtT = 0.45; this.stats.hits++; this.emit('hurt', { x: p.x, y: p.y, dmg });
      if (p.hp <= 0) { p.hp = 0; p.down = 2.4; this.emit('down', { revive: this.revives > 0 }); }
      return true;
    }
    stepDown(dt) {
      const p = this.p; p.vx = p.vy = 0; if ((p.down -= dt) > 0) return; p.down = 0;
      if (this.revives > 0) { this.revives--; p.hp = this.st.maxHp * 0.6; p.iframes = 2.5; this.blast(p.x, p.y, 330, 90, 420); this.shots.clear(); this.emit('revive', { x: p.x, y: p.y }); } else { this.phase = 'lost'; this.emit('lost'); }
    }
    heal(v) { const p = this.p, a = Math.min(v, this.st.maxHp - p.hp); p.hp += a; this.emit('heal', { x: p.x, y: p.y, v: Math.round(v) }); }
    /** Launch the squad into the air (Encore pads); fn runs on landing. */
    launch(dur, fn) { const p = this.p; if (p.air > 0) return; p.dash = 0; p.air = p.airDur = dur; p.iframes = dur + 0.5; p.onLand = fn; this.emit('launch', { x: p.x, y: p.y }); }

    /* ---------- damage ---------- */
    nearest(x, y, range, skip) {
      let b = null, bd = range * range; const it = this.enemies.items;
      for (let i = 0; i < this.enemies.n; i++) { const e = it[i]; if (e.dead || e.ghost || e.def.prop || (skip && skip.includes(e.uid))) continue; const dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy - (e.boss ? 6000 : 0); if (d < bd) { bd = d; b = e; } }
      return b;
    }
    randomNear(x, y, range) { const l = [], it = this.enemies.items; for (let i = 0; i < this.enemies.n && l.length < 24; i++) { const e = it[i]; if (!e.dead && !e.ghost && !e.def.prop && Math.abs(e.x - x) < range && Math.abs(e.y - y) < range * 0.75) l.push(e); } return l.length ? this.pick(l) : null; }
    damage(e, dmg, kx, ky, o) {
      if (e.dead || e.ghost) return; if (e.host) { if (!e.host.dead) { this.damage(e.host, dmg * 0.35, 0, 0, o); e.flash = 0.1; } return; }
      const crit = this.rng() < this.st.crit; dmg = dmg * (0.9 + this.rng() * 0.2) * (crit ? 2 : 1); if (e.guard) dmg *= 0.35;
      e.hp -= dmg; e.flash = 0.11; this.stats.dmg += dmg; const hv = e.def.heavy == null ? 1 : e.def.heavy; if (kx || ky) { e.kx += kx * hv; e.ky += ky * hv; }
      this.emit('dmg', { x: e.x, y: e.y - e.def.h * 0.6 - (e.z || 0), v: dmg, crit, e });
      if (e.hp <= 0) this.kill(e);
    }
    /** Circular area damage with outward knockback. Returns number hit. */
    blast(x, y, r, dmg, kb, o) { const l = this.hash.query(x, y, r).slice(); for (const e of l) { const a = Math.atan2(e.y - y, e.x - x); this.damage(e, dmg, Math.cos(a) * kb, Math.sin(a) * kb, o); if (o && o.slow) { e.slowT = o.slow; } } return l.length; }
    kill(e) {
      e.dead = true; const D = e.def;
      if (D.prop) { this.emit('break', { x: e.x, y: e.y }); const q = this.rng(); if (q < 0.42) this.item('heal', e.x, e.y); else if (q < 0.54) this.item('magnet', e.x, e.y); else for (let i = 0; i < 4; i++) this.item('coin', e.x + this.r2(-24, 24), e.y + this.r2(-16, 16), 2); return; }
      this.stats.kills++; this.combo++; this.comboT = 2.4; if (this.combo > this.stats.bestCombo) this.stats.bestCombo = this.combo; if (this.combo % 50 === 0) { this.addHarmony(6); this.emit('combo', { n: this.combo }); }
      if (!this.burst) this.addHarmony(0.42);
      this.emit('kill', { x: e.x, y: e.y, type: e.type, e });
      if (e.boss) { this.bossDown(e); return; }
      if (D.mini) { this.item('chest', e.x, e.y); for (let i = 0; i < 8; i++) this.item('coin', e.x + this.r2(-50, 50), e.y + this.r2(-40, 40), 3); this.addHarmony(15); this.emit('miniDown', { x: e.x, y: e.y }); return; }
      if (e.elite) { for (let i = 0; i < 3; i++) this.item('coin', e.x + this.r2(-24, 24), e.y + this.r2(-20, 20), 3); }
      if (D.split) for (let i = 0; i < 2; i++) { const b = this.spawn(D.split, e.x + (i ? 16 : -16), e.y); if (b) { b.kx = i ? 180 : -180; b.hp = b.maxHp *= 0.9; } }
      if (D.xp) this.item('gem', e.x, e.y, D.xp * this.stage.xpMul * (e.elite ? 6 : 1));
      if (this.rng() < 0.035) this.item('coin', e.x + 10, e.y, 2);
    }
    bossDown(e) {
      this.bossDone = true; this.boss = null; this.endT = 3.4; this.tele.length = this.rings.length = this.timers.length = 0; this.shots.clear(); this.p.iframes = 99;
      const it = this.enemies.items; for (let i = 0; i < this.enemies.n; i++) if (!it[i].dead) { it[i].dead = true; this.emit('kill', { x: it[i].x, y: it[i].y, type: it[i].type, e: it[i], quiet: 1 }); }
      this.addCoins(60 + this.stage.id * 25); for (let i = 0; i < this.items.n; i++) if (this.items.items[i].kind !== 'chest') this.items.items[i].mag = 1;
      this.emit('bossDown', { x: e.x, y: e.y, type: e.type });
    }

    /* ---------- harmony / burst ---------- */
    addHarmony(v) { if (this.burst) return; const was = this.harmony; this.harmony = Math.min(100, was + v * this.st.harmony); if (was < 100 && this.harmony >= 100) this.emit('harmonyFull'); }
    tryBurst(inp) { if (this.burst || this.party || this.p.down || this.p.air > 0 || this.bossDone) return false; if (this.harmony < 100) { return this.tryDash(inp || {}); } FB.startBurst(this); return true; }

    /* ---------- weapons ---------- */
    /** Final numbers for a weapon fired by a bear. */
    wstat(id, lv, evo, mult) { const b = FB.weaponAt(id, lv), s = this.st, k = s.might * mult * (1 + (this.level - 1) * 0.012); return { id, evo, dmg: b.dmg * k * (evo ? 1.25 : 1), amt: b.amt + Math.floor(s.amount), area: b.area * s.area, spd: b.spd, dur: b.dur, pierce: b.pierce, cd: b.cd * s.cdr }; }
    fire(id, lv, evo, src, mult, isEcho) { const s = this.wstat(id, lv, evo, mult); FB.FIRE[id](this, s, src); this.weaponFires++; if (!isEcho && this.mut && this.mut.id === 'echo') this.echoes.push({ t: 0.85, id, lv, evo, mult: mult * 0.5, src: { x: src.x, y: src.y, ax: src.ax, ay: src.ay, face: src.face, id: src.id, echo: true } }); return s; }
    stepWeapons(dt) {
      const p = this.p; if (this.burst || this.party) return; p.id = this.lead;
      for (const w of this.weapons) if ((w.t -= dt) <= 0) { const s = this.fire(w.id, w.lv, w.evo, p, 1); w.t = s.cd; if (w.id === this.bear.weapon) this.emit('attack', { id: this.lead, who: p }); }
      for (const m of this.squad) if (m.arrive <= 0 && (m.t -= dt) <= 0) { const w = FB.BEARS[m.id].weapon, s = this.fire(w, FB.wlvOfSib(m.lv), false, m, 0.72); m.t = s.cd * 1.15; this.emit('attack', { id: m.id, who: m }); }
      for (let i = this.echoes.length - 1; i >= 0; i--) { const e = this.echoes[i]; if ((e.t -= dt) <= 0) { this.echoes.splice(i, 1); this.fire(e.id, e.lv, e.evo, e.src, e.mult, true); this.emit('echo', { src: e.src }); } }
    }

    /* ---------- hazards ---------- */
    /** shape circle {x,y,r} | line {x,y,ang,len,wid}. fn runs when it fires. */
    telegraph(o) { o.t = 0; if (this.tele.length < 90) this.tele.push(o); return o; }
    shot(x, y, a, spd, kind, dmg, r) { const s = this.shots.add(); if (!s) return null; s.x = x; s.y = y; s.vx = Math.cos(a) * spd; s.vy = Math.sin(a) * spd; s.kind = kind; s.dmg = dmg; s.r = r || 9; s.t = 0; s.life = 6; s.turn = 0; return s; }
    ring(x, y, max, spd, dmg, col) { this.rings.push({ x, y, r: 30, max, spd, dmg, w: 15, col, hit: false }); this.emit('shock', { x, y }); }
    stepHazards(dt) {
      const p = this.p, T = this.tele;
      for (let i = T.length - 1; i >= 0; i--) {
        const q = T[i]; q.t += dt; if (q.follow && q.t < q.dur * 0.65) { q.x = q.follow.x; q.y = q.follow.y; }
        if (q.t < q.dur) continue; T.splice(i, 1); let hit = false;
        if (q.dmg) { if (q.shape === 'circle') hit = Math.hypot(p.x - q.x, (p.y - q.y) * 1.25) < q.r + p.r * 0.5; else { const c = Math.cos(q.ang), s = Math.sin(q.ang), dx = p.x - q.x, dy = p.y - q.y, u = dx * c + dy * s, v = -dx * s + dy * c; hit = u > -10 && u < q.len && Math.abs(v) < q.wid / 2 + p.r * 0.4; } }
        if (hit) this.hurt(q.dmg); this.emit('teleFire', { q }); if (q.fn) q.fn(q);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) { const q = this.rings[i]; q.r += q.spd * dt; const d = Math.hypot(p.x - q.x, p.y - q.y); if (!q.hit && Math.abs(d - q.r) < q.w && this.hurt(q.dmg)) q.hit = true; if (q.r > q.max) this.rings.splice(i, 1); }
      const it = this.shots.items;
      for (let i = 0; i < this.shots.n; i++) { const s = it[i]; s.t += dt; if (s.turn) { const c = Math.cos(s.turn * dt), n = Math.sin(s.turn * dt), vx = s.vx; s.vx = vx * c - s.vy * n; s.vy = vx * n + s.vy * c; } s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > s.life || s.x < -300 || s.y < -300 || s.x > this.w + 300 || s.y > this.h + 300) { s.dead = true; continue; } const dx = s.x - p.x, dy = s.y - (p.y - 14), R = s.r * 0.8 + p.r * 0.7; if (dx * dx + dy * dy < R * R && this.hurt(s.dmg)) s.dead = true; }
    }

    /* ---------- pickups ---------- */
    item(kind, x, y, v) {
      x = clamp(x, 50, this.w - 50); y = clamp(y, 70, this.h - 40); let o = this.items.add();
      if (!o) { if (kind === 'gem') { const it = this.items.items; for (let i = 0; i < this.items.n; i++) if (it[i].kind === 'gem') { it[i].v += v; return it[i]; } } return null; }
      o.kind = kind; o.x = x; o.y = y; o.v = v || 1; o.t = this.rng() * 3; o.mag = 0; o.spd = 0; o.z = 0; o.vz = 170; o.age = 0; return o;
    }
    stepItems(dt) {
      const p = this.p, R = 92 * this.st.pickup, it = this.items.items;
      for (let i = 0; i < this.items.n; i++) {
        const o = it[i]; o.t += dt; o.age += dt; if (o.z > 0 || o.vz > 0) { o.z += o.vz * dt; o.vz -= 620 * dt; if (o.z < 0) { o.z = 0; o.vz = 0; } }
        const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy); if (!o.mag && o.age > 0.25 && d < (o.kind === 'chest' ? 46 : R)) o.mag = 1;
        if (o.mag && !p.down) { o.spd = Math.min(1100, o.spd + 1700 * dt); const s = Math.min(d, o.spd * dt); if (d > 1) { o.x += (dx / d) * s; o.y += (dy / d) * s; } if (d < 24 || (o.kind === 'chest' && d < 60)) { o.dead = true; this.collect(o); if (this.phase !== 'play') return; } }
      }
    }
    collect(o) {
      this.emit('pickup', { kind: o.kind, x: o.x, y: o.y, v: o.v });
      if (o.kind === 'gem') { this.addXp(o.v); this.addHarmony(0.1); } else if (o.kind === 'coin') this.addCoins(o.v); else if (o.kind === 'gacorn') { this.addXp(5 * this.stage.xpMul); this.addCoins(1.4); this.addHarmony(3); } else if (o.kind === 'heal') this.heal(this.st.maxHp * 0.22);
      else if (o.kind === 'magnet') { for (let i = 0; i < this.items.n; i++) { const q = this.items.items[i]; if (q.kind !== 'chest') q.mag = 1; } } else if (o.kind === 'chest') this.openChest();
    }
    addCoins(v) { this.coinFrac += v * this.st.coin; const n = Math.floor(this.coinFrac); this.coinFrac -= n; this.coins += n; }
    addXp(v) { if (this.bossDone) return; this.xp += v; while (this.xp >= this.need) { this.xp -= this.need; this.level++; this.need = FB.xpNeed(this.level); this.pending++; this.emit('levelUp', { level: this.level, x: this.p.x, y: this.p.y }); } }

    /* ---------- level-up cards ---------- */
    evoReady() { return this.weapons.filter((w) => !w.evo && w.lv >= FB.MAX_WLV && this.charms[FB.EVOS[w.id].charm]); }
    pool() {
      const l = [], add = (c, w) => l.push(Object.assign(c, { w }));
      for (const w of this.evoReady()) add({ type: 'evo', id: w.id }, 60);
      for (const w of this.weapons) if (w.lv < FB.MAX_WLV) add({ type: 'weapon', id: w.id, lv: w.lv + 1 }, w.id === this.bear.weapon ? 13 : 11);
      if (this.weapons.length < FB.WEAPON_SLOTS) for (const id of FB.WEAPON_IDS) if (!this.weapons.some((w) => w.id === id)) add({ type: 'weapon', id, lv: 1 }, this.charms[FB.EVOS[id].charm] ? 6 : 4);
      const nc = Object.keys(this.charms).length;
      for (const id of FB.CHARM_IDS) { const lv = this.charms[id] || 0; if (lv >= FB.charmMax(id) || (!lv && nc >= FB.CHARM_SLOTS)) continue; const fits = this.weapons.some((w) => FB.EVOS[w.id].charm === id); add({ type: 'charm', id, lv: lv + 1 }, fits && !lv ? 9 : 4.5); }
      const miss = this.missing(); if (miss.length && this.level >= 5) add({ type: 'recruit', id: this.pick(miss), lv: 1 }, 7);
      for (const m of this.squad) if (m.lv < FB.MAX_SLV) add({ type: 'sib', id: m.id, lv: m.lv + 1 }, 5.5);
      return l;
    }
    openCards() {
      const pool = this.pool(), out = [];
      while (out.length < 3 && pool.length) { let s = 0; for (const c of pool) s += c.w; let q = this.rng() * s, i = 0; while (i < pool.length - 1 && (q -= pool[i].w) > 0) i++; out.push(pool.splice(i, 1)[0]); }
      while (out.length < 3) out.push(out.some((c) => c.type === 'heal') ? { type: 'coins', v: 25 } : { type: 'heal' });
      this.cards = out; this.phase = 'choice'; this.emit('choice');
    }
    reroll() { if (this.phase !== 'choice' || this.rerolls <= 0) return false; this.rerolls--; this.openCards(); return true; }
    choose(i) { const c = this.cards && this.cards[i]; if (!c || this.phase !== 'choice') return false; this.cards = null; this.phase = 'play'; this.p.iframes = Math.max(this.p.iframes, 0.6); this.apply(c); this.emit('chosen', { card: c }); return true; }
    apply(c) {
      if (c.type === 'weapon') this.addWeapon(c.id); else if (c.type === 'charm') this.addCharm(c.id); else if (c.type === 'evo') this.evolve(c.id); else if (c.type === 'recruit') this.recruit(c.id);
      else if (c.type === 'sib') { const m = this.squad.find((q) => q.id === c.id); if (m && m.lv < FB.MAX_SLV) { m.lv++; this.emit('sibUp', { m }); } } else if (c.type === 'heal') this.heal(this.st.maxHp * 0.35); else if (c.type === 'coins') this.addCoins(c.v);
    }
    addWeapon(id) { const w = this.weapons.find((q) => q.id === id); if (w) w.lv = Math.min(FB.MAX_WLV, w.lv + 1); else if (this.weapons.length < FB.WEAPON_SLOTS) this.weapons.push({ id, lv: 1, evo: false, t: 0.2 }); }
    addCharm(id) { if ((this.charms[id] || 0) < FB.charmMax(id)) this.charms[id] = (this.charms[id] || 0) + 1; this.calc(); }
    evolve(id) { const w = this.weapons.find((q) => q.id === id); if (!w || w.evo) return false; w.evo = true; w.lv = FB.MAX_WLV; w.t = 0.3; const it = this.proj.items; for (let i = 0; i < this.proj.n; i++) if (it[i].kind === 'lantern' && id === 'lantern') it[i].dead = true; this.stats.evos++; this.emit('evolve', { id }); return true; }
    recruit(id, silent) { if (this.squad.length >= 4 || this.squad.some((m) => m.id === id) || id === this.lead) return false; FB.addSibling(this, id); this.stats.recruits++; this.stats.squad = this.squad.length + 1; this.calc(silent); if (!silent) { this.addHarmony(18); this.emit('recruit', { id }); } return true; }
    openChest() {
      const got = [], ev = this.evoReady(); let n = this.rng() < 0.25 ? 3 : 2;
      if (ev.length) { got.push({ type: 'evo', id: ev[0].id }); n = 1; }
      const tmp = got.map((g) => g.type + g.id); // each reward is drawn against the state left by the previous one
      for (const g of got) this.apply(g);
      for (let i = 0; i < n; i++) { const l = this.pool().filter((c) => (c.type === 'weapon' && this.weapons.some((w) => w.id === c.id)) || (c.type === 'charm' && this.charms[c.id]) || c.type === 'sib'); if (!l.length) { got.push({ type: 'coins', v: 30 }); this.addCoins(30); continue; } const c = this.pick(l); got.push(c); this.apply(c); }
      this.addCoins(15); this.chest = { got, evo: tmp.length > 0 }; this.phase = 'chest'; this.emit('chest', this.chest);
    }
    closeChest() { if (this.phase === 'chest') { this.phase = 'play'; this.chest = null; this.p.iframes = Math.max(this.p.iframes, 0.8); } }

    /* ---------- sibling lanterns ---------- */
    addLantern() {
      const l = this.missing(); if (!l.length || this.squad.length + this.lanterns.length >= 4) { this.item('chest', clamp(this.p.x + 300, 100, this.w - 100), this.p.y); return null; }
      const a = this.rng() * TAU, d = 430; let x = clamp(this.p.x + Math.cos(a) * d, 200, this.w - 200), y = clamp(this.p.y + Math.sin(a) * d * 0.8, 220, this.h - 160); const o = { x, y, z: 0, r: 34, id: this.pick(l), k: 0, t: 0 }; this.collide(o, 40); this.lanterns.push(o); this.emit('lantern', { l: o }); return o;
    }
    stepLanterns(dt) { const p = this.p; for (let i = this.lanterns.length - 1; i >= 0; i--) { const l = this.lanterns[i]; l.t += dt; const near = Math.hypot(p.x - l.x, p.y - l.y) < 105; l.k = clamp(l.k + (near ? dt / 1.3 : -dt * 0.5), 0, 1); if (l.k >= 1) { this.lanterns.splice(i, 1); this.sibPos = l; this.recruit(l.id); this.sibPos = null; this.blast(l.x, l.y, 190, 22, 380); this.emit('lanternOpen', { x: l.x, y: l.y, id: l.id }); } } }

    /* ---------- spawning ---------- */
    spawnPoint() { const p = this.p, hw = this.viewW / 2 + 60, hh = this.viewH / 2 + 70; let x, y; for (let i = 0; i < 6; i++) { if (this.rng() < hh / (hw + hh)) { x = p.x + (this.rng() < 0.5 ? -hw : hw); y = p.y + this.r2(-hh, hh); } else { x = p.x + this.r2(-hw, hw); y = p.y + (this.rng() < 0.5 ? -hh : hh); } if (x > -90 && x < this.w + 90 && y > -90 && y < this.h + 90) break; } return [clamp(x, -90, this.w + 90), clamp(y, -90, this.h + 90)]; }
    spawn(type, x, y, elite) {
      const e = this.enemies.add(); if (!e) return null; const D = FB.ENEMIES[type]; if (x == null) [x, y] = this.spawnPoint();
      const m = this.t / 60, grow = D.boss ? 1 : 1 + m * 0.75 + m * m * 0.5;
      e.uid = this.uid++; e.type = type; e.def = D; e.x = x; e.y = y; e.vx = e.vy = e.kx = e.ky = 0; e.r = D.r * (elite ? 1.45 : 1); e.scale = elite ? 1.45 : 1; e.elite = !!elite; e.boss = !!D.boss; e.mini = !!D.mini;
      e.maxHp = e.hp = D.prop ? 1 : D.hp * this.hpMul * (D.mini ? 1 + m * 0.25 : grow) * (elite ? 7 : 1); e.dmg = D.dmg; e.spd = D.spd * this.spdMul * (0.92 + this.rng() * 0.16) * (elite ? 0.85 : 1); e.flash = 0; e.slowT = 0; e.t = this.rng() * 3; e.st = 0; e.stT = this.r2(1, 2.5); e.face = 1; e.z = 0; e.ph = this.rng() * TAU; e.ghost = false; e.guard = false; e.host = null; e.squash = 0; e.ctl = null; e.born = 0; return e;
    }
    /** Closing ring of enemies around the leader. */
    ringOf(type, n) { const R = Math.min(560, Math.max(this.viewW, this.viewH) * 0.46); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; this.spawn(type, clamp(this.p.x + Math.cos(a) * R, -40, this.w + 40), clamp(this.p.y + Math.sin(a) * R * 0.85, -40, this.h + 40)); } this.emit('swarm'); }
    stepSpawns(dt) {
      const S = this.stage, t = Math.min(this.t, this.bossT); // spawn windows end exactly at boss time; keep a light trickle during the duel
      if (this.enemies.n < 330 && (!this.boss || FB.countAdds(this) < FB.BOSS_ADDS)) S.spawn.forEach((w, i) => { if (t < w[1] || t > w[2]) return; let r = FB.lerp(w[3], w[4], (t - w[1]) / (w[2] - w[1])) * (this.encore ? 1.15 : 1); if (this.boss) r *= 0.38; this.spawnAcc[i] += r * dt; while (this.spawnAcc[i] >= 1) { this.spawnAcc[i]--; this.spawn(w[0], null, null, t > 50 && w[0] !== 'gourd' && this.rng() < 0.012); } });
      while (this.evi < S.ev.length && t >= S.ev[this.evi][0]) { const e = S.ev[this.evi++]; if (e[1] === 'ring') this.ringOf(e[2], e[3]); else if (e[1] === 'lantern') this.addLantern(); else if (e[1] === 'mini') { const m = this.spawn(e[2]); if (m) this.emit('mini', { e: m }); } }
      if ((this.gourdT -= dt) <= 0) { this.gourdT = this.r2(9, 14); let c = 0; for (let i = 0; i < this.enemies.n; i++) if (this.enemies.items[i].type === 'gourd') c++; if (c < 7) { const [x, y] = this.spawnPoint(); const g = this.spawn('gourd', clamp(x, 80, this.w - 80), clamp(y, 100, this.h - 80)); if (g) this.collide(g, 24); } }
      if (!this.boss && this.t >= this.bossT) this.spawnBoss();
    }
    spawnBoss() {
      if (this.boss || this.bossDone) return this.boss; this.evi = this.stage.ev.length; // the arena clears for the duel: a dozen stragglers stay, scripted waves are over
      const it = this.enemies.items; let keep = 12; for (let i = 0; i < this.enemies.n; i++) if (!it[i].def.prop && !it[i].def.mini && keep-- <= 0) { it[i].dead = true; this.emit('kill', { x: it[i].x, y: it[i].y, type: it[i].type, e: it[i], quiet: 1 }); } this.enemies.sweep();
      const p = this.p, y = p.y > 420 ? p.y - 330 : p.y + 330, b = this.spawn(this.stage.boss, clamp(p.x, 200, this.w - 200), y); this.boss = b; b.hp = b.maxHp = b.maxHp * (1 + 0.035 * Math.max(0, this.level - 20)); FB.initBoss(this, b); this.emit('boss', { e: b }); return b;
    }
    /** Compact state for tests / QA. */
    snapshot() {
      const p = this.p; return { stage: this.stage.id, encore: this.encore, phase: this.phase, time: +this.t.toFixed(2), clock: +(this.clock || 0).toFixed(2), lead: this.lead, hp: Math.round(p.hp), maxHp: this.st.maxHp, level: this.level, xp: +this.xp.toFixed(1), xpNeed: this.need, x: Math.round(p.x), y: Math.round(p.y), airborne: p.air > 0, dashing: p.dash > 0, dashCd: +p.dashCd.toFixed(2),
        squad: this.squad.map((m) => ({ id: m.id, lv: m.lv, x: Math.round(m.x), y: Math.round(m.y) })), synergies: this.syn.map((s) => s.id), weapons: this.weapons.map((w) => ({ id: w.id, lv: w.lv, evo: w.evo })), charms: Object.assign({}, this.charms), harmony: +this.harmony.toFixed(1), burst: !!this.burst,
        enemies: this.enemies.n, projectiles: this.proj.n, enemyShots: this.shots.n, items: this.items.n, telegraphs: this.tele.length, coins: this.coins, mutator: this.mut ? this.mut.id : null, mutatorState: this.mut ? this.mut.info(this) : null,
        boss: this.boss ? { type: this.boss.type, hp: Math.round(this.boss.hp), maxHp: Math.round(this.boss.maxHp), phase: this.boss.ctl ? this.boss.ctl.phase : 1, attack: this.boss.ctl ? this.boss.ctl.name : null } : null, lanterns: this.lanterns.length, shrine: { x: Math.round(this.shrine.x), y: Math.round(this.shrine.y), found: this.shrine.found, progress: +this.shrine.k.toFixed(2), peeks: this.shrine.peeks, spirit: !!this.shrine.spirit }, party: !!this.party, adds: FB.countAdds(this), cards: this.cards ? this.cards.map((c) => ({ type: c.type, id: c.id, lv: c.lv })) : null, stats: Object.assign({}, this.stats) };
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
