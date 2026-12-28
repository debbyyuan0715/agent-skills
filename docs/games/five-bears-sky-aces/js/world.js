/* world.js - the deterministic flight simulation (no DOM). Everything visual is reported through w.events. */
(function (G) {
  'use strict';
  const FB = G.FB, TAU = FB.TAU, FW = FB.FW, FH = FB.FH, { clamp, angDiff } = FB;
  const RAD = Math.PI / 180;

  /** State carried from stage to stage within one run. */
  FB.newRun = (plane, o) => {
    o = o || {}; const up = o.up || {}, P = FB.PLANES[plane];
    const lv = [1, 0, 0, 0, 0]; if (up.arsenal >= 1) lv[1] = 1; if (up.arsenal >= 2) lv[0] = 2; if (up.arsenal >= 3) lv[2] = 1;
    return { plane, lv, cur: 0, perks: {}, up, maxHearts: P.hearts + (up.armor || 0), hearts: P.hearts + (up.armor || 0), gauge: 100, score: 0, coins: 0, rescue: o.rescue || 'pop', rotate: !!o.rotate, rot: 0, second: up.wings || 0, encore: !!o.encore, stages: 0 };
  };
  /** Starting a run deep in the campaign grants a fair catch-up arsenal. */
  FB.catchUp = (run, stage) => {
    let pts = Math.round((stage - 1) * 0.62); const order = [0, 1, 0, 2, 1, 0, 3, 2, 0, 1, 4, 3, 2, 1, 0]; let i = 0;
    while (pts > 0 && i < 60) { const s = order[i++ % order.length]; if (run.lv[s] < FB.MAXLV) { run.lv[s]++; pts--; } }
    const pk = ['rapid', 'power', 'crit', 'charge', 'power', 'rapid', 'shield', 'graze', 'power', 'rapid']; const n = Math.min(10, Math.floor((stage - 1) * 0.42)); for (let k = 0; k < n; k++) run.perks[pk[k]] = (run.perks[pk[k]] || 0) + 1;
    return run;
  };

  FB.World = class World {
    constructor(o) {
      this.o = o; this.stage = o.stage; this.world = FB.worldOf(o.stage); this.encore = !!o.encore; this.run = o.run; this.plane = o.run.plane; this.rng = FB.makeRng(o.seed == null ? (Math.random() * 1e9) | 0 : o.seed);
      this.t = 0; this.tick = 0; this.volley = 0; this.clock = 0; this.state = 'play'; this.events = []; this.god = !!o.god;
      const P = FB.PLANES[this.plane], run = this.run, pk = run.perks, up = run.up;
      this.E = new FB.Pool(() => ({}), 90); this.S = new FB.Pool(() => ({ hits: new Map() }), 520); this.B = new FB.Pool(() => ({}), 900); this.K = new FB.Pool(() => ({}), 160);
      this.zones = []; this.lasers = []; this.beams = []; this.arcs = []; this.novas = []; this.queue = []; this.marks = [];
      this.hash = new FB.Hash(FW, FH, 60, 100); this.boss = null; this.rescue = null; this.slowT = 0; this.hs = 0; this.wind = 0;
      this.p = { x: FW / 2, y: FH + 60, vx: 0, vy: 0, bank: 0, hit: P.hit, graze: P.graze, inv: 2.2, shield: pk.shield || 0, shieldT: 0, fireT: 0, firing: false, intro: 1.1, expr: null, trail: [] };
      this.bigHead = 1; this.gaugeMul = 1; this.over = 0; this.overdriveOn = false; this.walls = false; this.rescueDuo = false;
      this.combo = 0; this.comboT = 0; this.bestCombo = 0; this.stats = { kills: 0, grazes: 0, hits: 0, stars: 0, coins: 0, rescues: 0, bells: 0, dmg: 0, shots: 0, seen: 0, rescueKinds: {}, cannons: {} };
      this.score = 0; this.rank = Math.min(1, (this.stage - 1) / 25); this.hpS = FB.hpScale(this.stage) * (this.encore ? 1.75 : 1); this.bs = 0.8 + 0.42 * this.rank + (this.encore ? 0.12 : 0); this.fi = (1.32 - 0.5 * this.rank) * (this.encore ? 0.86 : 1);
      this.rescuePow = 0.85 + this.stage * 0.13; this.trailT = 0; this.rainbowT = 0; this.tripT = [];
      this.applyPerks(); this.mut = null;
      if (this.encore) { this.mutKey = FB.WORLDS[this.world - 1].mutator; this.mut = FB.MUTATORS[this.mutKey]; if (this.mut.init) this.mut.init(this); }
      this.script = FB.stageScript(this.stage, this.encore); this.si = 0; this.hold = null; this.picks = 0;
      FB.Secrets.initStage(this);
    }
    applyPerks() {
      const r = this.run, k = r.perks, u = r.up, P = FB.PLANES[this.plane];
      this.rate = 1 + 0.09 * (k.rapid || 0) + 0.035 * (u.rapid || 0); this.pow = P.dmg * (1 + 0.11 * (k.power || 0) + 0.045 * (u.power || 0)); this.crit = P.crit + 0.06 * (k.crit || 0) + 0.03 * (u.crit || 0);
      this.magR = 62 + 55 * (k.magnet || 0) + 28 * (u.magnet || 0); this.gm = 1 + 0.2 * (k.charge || 0) + 0.1 * (u.charge || 0) + 0.12 * (k.graze || 0); this.speed = P.speed * (1 + 0.1 * (k.swift || 0));
      const g = P.graze + 7 * (k.graze || 0); this.p.graze = this.overdriveOn ? g * 1.7 : g;
    }
    rr(a, b) { return a + this.rng() * (b - a); }
    ev(k, x, y, a, b) { if (this.events.length < 400) this.events.push({ k, x, y, a, b }); }
    shake(v) { this.ev('shake', v); }
    hitstop(t) { this.hs = Math.max(this.hs, t); }

    /* ---------- spawning ---------- */
    shot(kind, x, y, ang, spd, dmg, o) {
      const s = this.S.add(); if (!s) return null; const a = ang * RAD; o = o || {}; this.stats.shots++;
      s.kind = kind; s.x = s.x0 = x; s.y = s.y0 = y; s.vx = Math.sin(a) * spd; s.vy = -Math.cos(a) * spd; s.spd = spd; s.dmg = dmg; s.r = o.r || 6; s.beh = o.beh || ''; s.pierce = o.pierce || 0; s.life = o.life || 2.6; s.t = 0; s.rot = 0;
      s.turn = o.turn || 0; s.acc = o.acc || 0; s.amp = o.amp || 0; s.w = o.w || 0; s.ph = o.ph || 0; s.splash = o.splash || 0; s.splashK = o.splashK == null ? 1 : o.splashK; s.frag = o.frag || 0; s.fragD = o.fragD || 0; s.fragK = o.fragK; s.hops = o.hops || 0; s.wall = o.wall || 0; s.rehit = o.rehit || 0; s.slow = o.slow || 0; s.knock = o.knock || 0; s.cancel = o.cancel || 0; s.drag = o.drag || 0; s.zone = o.zone || 0; s.zoneD = o.zoneD || 0; s.cancelR = o.cancelR || 0; s.soft = o.soft || 0; s.flip = o.flip || 0; s.drill = o.drill || 0; s.confetti = o.confetti || 0; s.tgt = null; s.bounced = 0; s.back = 0; s.hits.clear(); return s;
    }
    /** Enemy bullet: ang in radians (PI/2 = down). */
    bul(kind, x, y, ang, spd, o) {
      const b = this.B.add(); if (!b) return null; o = o || {}; spd *= o.raw ? 1 : this.bs;
      b.kind = kind; b.x = x; b.y = y; b.vx = Math.cos(ang) * spd; b.vy = Math.sin(ang) * spd; b.r = o.r || 6; b.t = 0; b.ax = o.ax || 0; b.ay = o.ay || 0; b.curve = o.curve || 0; b.maxV = o.maxV || 0; b.split = o.split || 0; b.splitT = o.splitT || 0; b.home = o.home || 0; b.bounce = o.bounce || 0; b.life = o.life || 14; b.delay = o.delay || 0; b.dspd = o.dspd || 0; b.aim = o.aim || 0; b.wob = o.wob || 0; b.grazed = false; b.hue = o.hue || 0; b.rot = ang; this.bulN = (this.bulN || 0) + 1; b.walled = this.bulN % 2 === 0; /* cloud-walls return every second bullet */ return b;
    }
    ring(kind, x, y, n, spd, off, o) { for (let i = 0; i < n; i++) this.bul(kind, x, y, (i / n) * TAU + (off || 0), spd, o); }
    fanAt(kind, x, y, n, spread, spd, o, ang) { const a = ang == null ? this.aim(x, y) : ang; for (let i = 0; i < n; i++) this.bul(kind, x, y, a + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), spd, o); }
    aim(x, y) { return Math.atan2(this.p.y - y, this.p.x - x); }
    laser(x, y, ang, o) { const l = Object.assign({ x, y, ang, len: 1100, w: 16, warn: 0.9, dur: 0.6, t: 0, turn: 0, own: null }, o); this.lasers.push(l); this.ev('warn', x, y); return l; }
    mark(x, y, r, t, fn) { this.marks.push({ x, y, r, t, t0: t, fn }); }
    foe(type, x, y, path, ps, o) {
      const d = FB.FOES[type], e = this.E.add(); if (!e || !d) return null; o = o || {}; const el = o.elite ? 1 : 0; this.stats.seen++;
      e.type = type; e.d = d; e.x = e.x0 = x; e.y = e.y0 = y; e.path = path || 'down'; e.ps = ps || {}; e.t = 0; e.elite = el; e.scale = el ? 1.75 : 1; e.r = d.r * e.scale * (el || d.head ? (this.bigHead > 1 ? 1.12 : 1) : 1);
      if (el) this.eliteN = (this.eliteN || 0) + 1; e.late = el && this.eliteN > 1 ? 1 : 0; /* the second-act elite meets a tired pilot: softer, and Encore elites never drag on */ e.hp = e.max = d.hp * this.hpS * (el ? 11 : 1) * (el ? (this.encore ? (e.late ? 0.55 : 0.68) : (e.late ? 0.8 : 1) * (this.stage > 20 ? 0.85 : 1)) : 1) * (el && this.encore && d.armor ? 0.8 : 1) * (o.hp || 1); e.calm = el ? (this.encore ? (e.late ? 1.45 : 1.3) : (e.late ? 1.2 : 1) * (this.stage > 20 ? 1.2 : 1)) : 1; e.fireT = (d.fire ? d.fire.first : 9) * this.rr(0.8, 1.25); e.warn = 0; e.flash = 0; e.slow = 0; e.slowK = 1; e.kx = e.ky = 0; e.score = d.score * (el ? 12 : 1); e.seed = this.rng(); e.st = {}; e.netId = 0; e.gone = 0; e.fx = 0; e.elT = 2.4; e.vx = 0; e.vy = 0; e.px = x; e.lead = o.lead || null; if (el) this.elite = e; return e;
    }
    pick(kind, x, y, o) { const k = this.K.add(); if (!k) return null; o = o || {}; k.kind = kind; k.x = x; k.y = y; k.vx = o.vx || 0; k.vy = o.vy == null ? 90 : o.vy; k.t = 0; k.slot = o.slot || 0; k.mag = !!o.mag; k.r = kind === 'crate' ? 24 : kind === 'heart' ? 17 : 12; k.x0 = x; return k; }
    crate(x, slot) { return this.pick('crate', x == null ? FW / 2 : x, -30, { slot: slot || this.nextSlot(), vy: 78 }); }
    nextSlot() { const lv = this.run.lv, locked = lv.findIndex((v) => !v), low = lv.reduce((b, v, i) => (v && v < FB.MAXLV && (b < 0 || v < lv[b]) ? i : b), -1), cur = this.run.cur; if (locked >= 0 && this.rng() < 0.62) return locked + 1; if (lv[cur] < FB.MAXLV && this.rng() < 0.6) return cur + 1; return (low >= 0 ? low : locked >= 0 ? locked : cur) + 1; }
    /** Unlock (first time) or level up a cannon. */
    grant(slot, silent) { const r = this.run, i = slot - 1, was = r.lv[i]; if (was >= FB.MAXLV) { this.score += 500; this.addCoins(15); this.ev('crate', this.p.x, this.p.y, slot, 0); return; } r.lv[i]++; if (!was) { r.cur = i; this.p.fireT = 0; } if (!silent) this.ev('crate', this.p.x, this.p.y, slot, was ? 2 : 1); if (r.lv.every((v) => v > 0)) this.ev('arsenal'); }
    select(i) { const r = this.run; if (i < 0 || i > 4 || !r.lv[i]) { this.ev('deny'); return false; } if (r.cur !== i) { r.cur = i; this.p.fireT = 0.05; this.ev('switch', this.p.x, this.p.y, i); } return true; }
    cycle(d) { let i = this.run.cur; for (let k = 0; k < 5; k++) { i = (i + d + 5) % 5; if (this.run.lv[i]) break; } this.select(i); }

    /* ---------- player weapons helpers ---------- */
    get cannon() { return FB.CANNONS[this.plane][this.run.cur]; }
    orbitPos(i, n) { const a = this.t * 2.6 + (i / n) * TAU; return { x: this.p.x + Math.cos(a) * 64, y: this.p.y - 4 + Math.sin(a) * 46 }; }
    clonePos(i, n) { const s = i % 2 ? 1 : -1, k = 1 + (i >> 1), T = this.p.trail, h = T[Math.min(T.length - 1, 4 + k * 3)] || this.p; return { x: h.x + (n === 3 && i === 2 ? 0 : s * (48 * k)), y: h.y + (n === 3 && i === 2 ? 62 : 8 + k * 10) }; }
    eachFoe(fn) { const E = this.E; for (let i = 0; i < E.n; i++) { const e = E.items[i]; if (!e.dead && e.y > -30 && e.t > 0.05) fn(e); } if (this.boss && !this.boss.dead && !this.boss.inv) fn(this.boss); }
    nearest(x, y, max, skip) { let b = null, bd = (max || 900) ** 2; this.eachFoe((e) => { if (e.y < -8 || e.y > FH || (skip && skip.has(e))) return; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < bd) { bd = d; b = e; } }); return b; }
    touches(e, x, y, r) { const dx = e.x - x, dy = e.y - y; if (e.boss) { const a = e.rx + r, b = e.ry + r; return (dx * dx) / (a * a) + (dy * dy) / (b * b) < 1; } const q = e.r + r; return dx * dx + dy * dy < q * q; }
    area(x, y, r, dmg, slow) { this.eachFoe((e) => { if (this.touches(e, x, y, r)) { this.hurt(e, dmg, 0, 1); if (slow) { e.slow = 0.4; e.slowK = slow; } } }); }
    splash(x, y, r, dmg, skip) { this.ev('boom', x, y, r); this.eachFoe((e) => { if (e !== skip && this.touches(e, x, y, r)) this.hurt(e, dmg, 0, 1); }); }
    beam(kind, x, y, w, dmg, slow) { let top = -20; this.beams.push({ kind, x, y, w, top, t: this.tick }); this.eachFoe((e) => { if (e.y < y && Math.abs(e.x - x) < w + (e.boss ? e.rx : e.r)) { this.hurt(e, dmg, 0, 1); if (slow) { e.slow = 0.25; e.slowK = slow; } if (this.tick % 9 === 0) this.ev('spark', x, e.y + (e.boss ? e.ry : e.r) * 0.7, 'syrup'); } }); }
    chain(x, y, dmg, hops, range, jump, k) { const pts = [[x, y]], seen = new Set(); let cx = x, cy = y; for (let i = 0; i <= hops; i++) { const e = this.nearest(cx, cy, i ? jump : range, seen); if (!e) break; seen.add(e); const jx = e.x, jy = e.boss ? e.y + e.ry * 0.3 : e.y; pts.push([jx, jy]); this.hurt(e, dmg * Math.pow(0.86, i) * (i === 0 ? 1.35 : 0.75), 0); cx = jx; cy = jy; } if (pts.length < 2) { const a = this.rr(-0.5, 0.5); pts.push([x + Math.sin(a) * 120, y - 120]); } this.arcs.push({ pts, t: 0, k: k || 0 }); this.ev('zap', cx, cy, pts.length); }
    nova(x, y, R, dmg, slow, knock) { this.novas.push({ x, y, R, r: 10, dmg, slow, knock: knock || 0, hit: new Set(), t: 0 }); this.ev('nova', x, y, R, slow); }
    knock(e, x, y) { if (e.boss) return; const k = e.elite ? 0.25 : 1; e.kx += x * k; e.ky += y * k; }

    /* ---------- damage ---------- */
    hurt(e, dmg, canCrit, quiet) {
      if (e.dead || e.inv) return; let d = dmg * this.pow; const c = canCrit !== 0 && this.rng() < this.crit; if (c) d *= 2.2; if (this.over > 0) d *= 1 + this.over * 0.35; if (e.guard) d *= e.guard; if (e.boss && this.bigHead > 1) d *= 1.2;
      e.hp -= d; e.flash = 0.09; this.stats.dmg += d; if (!quiet || c) this.ev('hit', e.x + this.rr(-e.r, e.r) * 0.5, e.y + this.rr(-e.r, e.r) * 0.4, d, c);
      if (e.hp <= 0) this.kill(e);
    }
    kill(e) {
      if (e.dead) return; if (e.boss) { FB.Boss.down(this, e); return; } e.dead = true; this.stats.kills++; this.addCombo(e.elite ? 10 : 1); const v = Math.round(e.score * this.mult()); this.score += v; this.ev(e.elite ? 'bigkill' : 'kill', e.x, e.y, e, v); if (e.elite) { this.elite = null; this.hitstop(0.08); this.shake(8); this.cancelAll(1); for (let i = 0; i < 8; i++) this.pick('star', e.x + this.rr(-40, 40), e.y + this.rr(-30, 30), { vy: this.rr(-60, 90) }); for (let i = 0; i < 8; i++) this.pick('coin', e.x + this.rr(-50, 50), e.y + this.rr(-30, 30), { vy: this.rr(-60, 90) }); }
      if (e.d.die) e.d.die(this, e); const k = this.run.perks, L = 1 + 0.25 * (k.lucky || 0); if (this.rng() < 0.2 * L) this.pick('star', e.x, e.y, { vy: -40 }); if (this.rng() < 0.3 * L) this.pick('coin', e.x, e.y, { vy: -30 }); if (this.rng() < 0.0045 * L && this.run.hearts < this.run.maxHearts) this.pick('heart', e.x, e.y); if (k.burst && this.rng() < 0.16 * k.burst) this.splash(e.x, e.y, 74, 34 * this.hpS, e);
      this.gain(0.5);
    }
    mult() { return Math.min(5, 1 + Math.floor(this.combo / 10) * 0.2); }
    addCombo(n) { const a = Math.floor(this.combo / 25); this.combo += n; this.comboT = 3.2; if (this.combo > this.bestCombo) this.bestCombo = this.combo; if (Math.floor(this.combo / 25) > a) { this.ev('combo', this.p.x, this.p.y, this.combo); this.gain(4); } }
    gain(v) { const r = this.run, was = r.gauge; r.gauge = clamp(r.gauge + v * this.gm * this.gaugeMul * (this.lullT > 0 ? 0.12 : 1), 0, 100); if (was < 100 && r.gauge >= 100) this.ev('full', this.p.x, this.p.y); }
    addCoins(n) { n = n * (1 + 0.2 * (this.run.up.fortune || 0)); this.stats.coins += n; this.run.coins += n; }
    heal(n) { const r = this.run; if (r.hearts < r.maxHearts) r.hearts = Math.min(r.maxHearts, r.hearts + n); else this.score += 1000; this.ev('heal', this.p.x, this.p.y); }
    damage() {
      const p = this.p, r = this.run; if (p.inv > 0 || this.god || this.state !== 'play') return; if (p.shield > 0) { p.shield--; p.inv = 1.1; this.cancelIn(p.x, p.y, 120, 0); this.ev('shield', p.x, p.y); return; }
      r.hearts--; this.stats.hits++; p.inv = 2.4; this.combo = Math.floor(this.combo / 2); this.cancelIn(p.x, p.y, 170, 0); this.ev('hurt', p.x, p.y); this.shake(12); this.hitstop(0.11); this.gain(14);
      if (r.hearts <= 0) { if (r.second > 0) { r.second--; r.hearts = 2; p.inv = 4; this.cancelAll(1); this.ev('revive', p.x, p.y); return; } this.state = 'dead'; /* a brave flight still pays: distance bonus */ this.addCoins(Math.round(this.progress * (18 + this.stage * 4))); this.ev('down', p.x, p.y); }
    }
    cancel(b, star) { if (b.dead) return; b.dead = true; this.ev('cancel', b.x, b.y); if (star) this.pick(this.rng() < 0.45 ? 'coin' : 'star', b.x, b.y, { vy: -20, mag: true }); }
    cancelIn(x, y, r, star) { const B = this.B; for (let i = 0; i < B.n; i++) { const b = B.items[i]; if (!b.dead && (b.x - x) ** 2 + (b.y - y) ** 2 < r * r) this.cancel(b, star); } }
    cancelAll(star) { const B = this.B; for (let i = 0; i < B.n; i++) if (!B.items[i].dead) this.cancel(B.items[i], star && i % 3 === 0); this.lasers.length = 0; this.marks.length = 0; }
    callRescue(force, id) {
      const r = this.run; if (!force && (r.gauge < 100 || this.rescue || this.state !== 'play' || this.p.intro > 0)) { if (!this.rescue) this.ev('deny'); return false; }
      const who = id || (r.rotate ? FB.ORDER[r.rot++ % 5] : r.rescue); if (!force) r.gauge = 0; this.startRescue(who); if (this.rescueDuo) { const n = FB.ORDER[(FB.ORDER.indexOf(who) + 1 + ((this.rng() * 4) | 0)) % 5]; this.duo = { id: n === who ? 'pop' : n, t: 0.9 }; } return true;
    }
    startRescue(id) { const d = FB.RESCUES[id]; this.rescue = { id, d, t: 0, dur: d.dur, uid: (this.rescueN = (this.rescueN || 0) + 1) }; d.start(this, this.rescue); this.p.inv = Math.max(this.p.inv, 1.1); this.stats.rescues++; this.stats.rescueKinds[id] = 1; this.lastRescue = id; this.ev('rescue', this.p.x, this.p.y, id); }

    /* ---------- pick cards ---------- */
    offer() {
      const r = this.run, out = [], used = new Set(), add = (c) => { const k = c.t + c.id; if (!used.has(k)) { used.add(k); out.push(c); } };
      const locked = r.lv.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0), upg = r.lv.map((v, i) => (v && v < FB.MAXLV ? i : -1)).filter((i) => i >= 0), any = (a) => a[(this.rng() * a.length) | 0];
      if (upg.includes(r.cur)) add({ t: 'cannon', id: r.cur + 1, lv: r.lv[r.cur] + 1 }); else if (upg.length) { const i = any(upg); add({ t: 'cannon', id: i + 1, lv: r.lv[i] + 1 }); }
      if (locked.length) { const i = locked[0]; add({ t: 'cannon', id: i + 1, lv: 1, isNew: true }); }
      const keys = Object.keys(FB.PERKS).filter((k) => (r.perks[k] || 0) < FB.PERKS[k].max && !(k === 'heart' && r.hearts === r.maxHearts && this.rng() < 0.4)); if (r.hearts <= 2 && keys.includes('heart')) add({ t: 'perk', id: 'heart', lv: (r.perks.heart || 0) + 1 });
      let g = 0; while (out.length < 3 && keys.length && g++ < 60) { const k = any(keys); add({ t: 'perk', id: k, lv: (r.perks[k] || 0) + 1 }); } while (out.length < 3) add({ t: 'coin', id: 'c' + out.length, lv: 0 }); return out.slice(0, 3);
    }
    choose(i) {
      const c = this.cards && this.cards[i]; if (!c || this.state !== 'pick') return false; const r = this.run; if (c.t === 'cannon') this.grant(c.id); else if (c.t === 'perk') { r.perks[c.id] = (r.perks[c.id] || 0) + 1; if (c.id === 'heart') { r.maxHearts++; r.hearts = Math.min(r.maxHearts, r.hearts + 2); this.ev('heal', this.p.x, this.p.y); } if (c.id === 'shield') this.p.shield++; this.applyPerks(); } else this.addCoins(60);
      this.ev('card', this.p.x, this.p.y); this.cards = null; this.state = 'play'; this.p.inv = Math.max(this.p.inv, 1.2); this.picks++; return true;
    }

    /* ---------- main step ---------- */
    step(dt, inp) {
      if (this.state === 'pick' || this.state === 'done') return; this.t += dt; this.tick++; this.beams.length = 0;
      const sl = this.slowT > 0 ? (this.slowT < 0.6 ? 0.65 : 0.32) : 1; this.slowT = Math.max(0, this.slowT - dt); this.sl = sl; const edt = dt * sl;
      if (this.state === 'play') { this.movePlayer(dt, inp); this.fire(dt, inp); if (inp.rescue) this.callRescue(false); }
      if (this.duo && (this.duo.t -= dt) <= 0) { const id = this.duo.id; this.duo = null; if (!this.rescue || this.rescue.t > 0.8) this.startRescue(id); }
      if (this.rescue) { const r = this.rescue; r.t += dt; r.d.step(this, r, dt); if (this.rescue === r && r.t >= r.dur) this.rescue = null; }
      if (this.state === 'play') this.runScript(edt); this.hash.build(this.E);
      this.stepShots(dt); this.stepFoes(edt); if (this.boss) FB.Boss.step(this, this.boss, edt); this.stepBullets(edt); this.stepMisc(dt, edt); this.stepPicks(dt); if (this.mut && this.mut.step && this.state === 'play') this.mut.step(this, dt); FB.Secrets.step(this, dt);
      if ((this.comboT -= dt) <= 0 && this.combo > 0) { this.combo = 0; } this.S.sweep(); this.E.sweep(); this.B.sweep(); this.K.sweep();
    }
    movePlayer(dt, i) {
      const p = this.p; p.inv = Math.max(0, p.inv - dt); const ox = p.x, oy = p.y;
      if (p.intro > 0) { p.intro -= dt; const k = 1 - Math.max(0, p.intro) / 1.1; p.y = FH + 70 - (FH + 70 - 640) * FB.ease.outCubic(k); }
      else {
        const m = Math.hypot(i.mx || 0, i.my || 0), sp = this.speed * (i.focus ? 0.48 : 1); if (m > 0.05) { const k = Math.min(1, m) / m; p.x += i.mx * k * sp * dt; p.y += i.my * k * sp * dt; }
        if (i.dx || i.dy) { const d = Math.hypot(i.dx, i.dy), cap = this.speed * 2.6 * dt, k = d > cap ? cap / d : 1; p.x += i.dx * k; p.y += i.dy * k; i.usedX = i.dx * k; i.usedY = i.dy * k; } else i.usedX = i.usedY = 0;
        if (this.wind) p.x += this.wind * dt;
      }
      const wx = this.walls ? 40 : 24; if (p.x < wx || p.x > FW - wx) { if (this.walls && Math.abs(p.vx) > 60) this.ev('wall', p.x < wx ? 8 : FW - 8, p.y); p.x = clamp(p.x, wx, FW - wx); } if (p.intro <= 0) p.y = clamp(p.y, 60, FH - 52);
      p.vx = FB.lerp(p.vx, (p.x - ox) / dt, 0.3); p.vy = FB.lerp(p.vy, (p.y - oy) / dt, 0.3); p.bank = FB.damp(p.bank, clamp(p.vx / 420, -1, 1), 10, dt); p.trail.unshift({ x: p.x, y: p.y }); if (p.trail.length > 26) p.trail.pop();
      const sh = this.run.perks.shield; if (sh && p.shield < sh && (p.shieldT += dt) > 24) { p.shieldT = 0; p.shield++; this.ev('shieldUp', p.x, p.y); }
    }
    fire(dt, i) {
      const p = this.p, c = this.cannon, lv = this.run.lv[this.run.cur]; p.firing = !!i.fire && p.intro <= 0.2; p.fireT -= dt; if (!p.firing) { p.fireT = Math.max(p.fireT, 0); return; }
      if (c.hold) c.hold(this, p, lv, dt); if (c.id === 'syrup' && p.fireT > 0) this.beamGhost(p, lv); let g = 0; while (p.fireT <= 0 && g++ < 4) { const iv = c.iv(lv); this.volley++; c.shoot(this, p, lv, iv); p.fireT += iv / (this.rate * (1 + this.over * 0.6)); this.ev('shot', p.x, p.y, c.id); } this.stats.cannons[c.id] = 1;
      const n = this.run.perks.drone || 0; if (n && this.tick % 22 === 0) for (let k = 0; k < n; k++) { const q = k === 0 ? -1 : k === 1 ? 1 : 0; this.shot('bee', p.x + q * 50, p.y + 26, q * 14, 420, 9 * (1 + this.stage * 0.07), { r: 7, beh: 'homing', turn: 5, acc: 200 }); }
    }
    beamGhost(p, lv) { const wd = 9 + lv * 3; this.beams.push({ kind: 'syrup', x: p.x, y: p.y - 34, w: wd, top: -20 }); if (lv >= 3) for (const s of [-1, 1]) this.beams.push({ kind: 'syrup', x: p.x + s * (30 + lv * 2), y: p.y - 12, w: wd * 0.45, top: -20 }); }
    stepShots(dt) {
      const S = this.S, boss = this.boss;
      for (let i = 0; i < S.n; i++) {
        const s = S.items[i]; if (s.dead) continue; s.t += dt;
        if (s.t > s.life) { if (s.beh === 'mortar') this.burst(s, null); s.dead = true; continue; }
        if (s.acc) { const v = Math.hypot(s.vx, s.vy) || 1, n = Math.min(980, v + s.acc * dt); s.vx *= n / v; s.vy *= n / v; } if (s.drag) { const k = Math.exp(-s.drag * dt * 1.6); s.vx *= k; s.vy *= k; }
        if (s.beh === 'homing') { if (!s.tgt || s.tgt.dead || s.tgt.inv || this.tick % 12 === 0) s.tgt = this.nearest(s.x, s.y, 620); if (s.tgt) { const a = Math.atan2(s.vy, s.vx), b = Math.atan2(s.tgt.y - s.y, s.tgt.x - s.x), d = clamp(angDiff(a, b), -s.turn * dt, s.turn * dt), v = Math.hypot(s.vx, s.vy); s.vx = Math.cos(a + d) * v; s.vy = Math.sin(a + d) * v; } }
        if (s.beh === 'boomerang') { if (s.t > 0.55) { s.back = 1; const dx = this.p.x - s.x, dy = this.p.y - s.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * 5); s.vx += ((dx / d) * 700 - s.vx) * k; s.vy += ((dy / d) * 700 - s.vy) * k; if (d < 30) { s.dead = true; continue; } } s.rot += dt * 16; }
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.beh === 'wave') { const v = Math.sin(s.t * s.w + s.ph) * s.amp, u = Math.sin((s.t - dt) * s.w + s.ph) * s.amp; s.x += v - (s.t > dt * 1.5 ? u : 0); }
        if (s.beh === 'spiral') { const a = s.t * s.w + s.ph, R = Math.min(1, s.t * 2.5) * s.amp; s.x = s.x0 + Math.cos(a) * R; s.y = s.y0 - s.spd * s.t + Math.sin(a) * R; }
        const wall = s.wall || (this.walls && !s.bounced && s.beh !== 'homing'); if (wall && ((s.x < s.r && s.vx < 0) || (s.x > FW - s.r && s.vx > 0))) { s.vx = -s.vx; if (s.wall) s.wall--; else s.bounced = 1; this.ev('wallhit', s.x, s.y); } if (s.wall && s.y < 12 && s.vy < 0) { s.vy = -s.vy; s.wall--; }
        if (s.y < -60 || s.y > FH + 70 || s.x < -50 || s.x > FW + 50) { s.dead = true; continue; } if (s.cancel) { const B = this.B; for (let k = 0; k < B.n; k++) { const b = B.items[k]; if (!b.dead && b.r < 12 && (b.x - s.x) ** 2 + (b.y - s.y) ** 2 < (s.r + 8) ** 2) { this.cancel(b, 0); if (--s.cancel <= 0) break; } } }
        const q = this.hash.query(s.x, s.y, s.r), n = q.length; for (let k = 0; k < n && !s.dead; k++) if (q[k].y > -14) this.strike(s, q[k]); if (!s.dead && boss && !boss.dead && !boss.inv && this.touches(boss, s.x, s.y, s.r * 0.6)) this.strike(s, boss);
      }
    }
    strike(s, e) {
      if (s.pierce || s.rehit) { const l = s.hits.get(e); if (l != null && (!s.rehit || this.t - l < s.rehit)) return; s.hits.set(e, this.t); }
      if (s.beh === 'ricochet') { const l = s.hits.get(e); if (l != null && this.t - l < 0.25) return; s.hits.set(e, this.t); }
      let d = s.dmg; if (e.d && e.d.armor && !s.pierce && s.vy < 0) d *= e.d.armor;
      this.hurt(e, d); if (s.slow) { e.slow = 0.8; e.slowK = s.slow; } if (s.knock) this.knock(e, 0, -s.knock); this.ev('spark', s.x, s.y, s.kind);
      if (s.beh === 'mortar' && !s.soft) { this.burst(s, e); s.dead = true; return; } if (s.splash && s.beh !== 'mortar') { this.splash(s.x, s.y, s.splash, s.dmg * s.splashK, e); if (s.cancelR) this.cancelIn(s.x, s.y, s.cancelR, 0); if (s.confetti) this.ev('confetti', s.x, s.y); }
      if (s.beh === 'ricochet' && s.hops > 0) { s.hops--; const t = this.nearest(s.x, s.y, 300, s.hits), v = Math.hypot(s.vx, s.vy); if (t) { const a = Math.atan2(t.y - s.y, t.x - s.x); s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; } else { const a = this.rr(0, TAU); s.vx = Math.cos(a) * v; s.vy = -Math.abs(Math.sin(a) * v); if (e.boss) { s.vy = Math.abs(s.vy) + 120; } } return; }
      if (s.pierce > 0) { if (s.pierce < 90 && --s.pierce <= 0) s.dead = true; return; } s.dead = true;
    }
    burst(s, e) { if (s.splash) this.splash(s.x, s.y, s.splash, s.dmg * 0.7, e); if (s.frag) for (let i = 0; i < s.frag; i++) this.shot(s.fragK, s.x, s.y, (i / s.frag) * 360 + 12, 420, s.fragD, { r: 6, life: 0.42 }); if (s.zone) this.zones.push({ x: s.x, y: s.y, r: s.splash, t: 0, life: s.zone, dmg: s.zoneD, next: 0, seed: this.rng() }); }

    stepFoes(dt) {
      const E = this.E, p = this.p;
      for (let i = 0; i < E.n; i++) {
        const e = E.items[i]; if (e.dead) continue; const k = e.slow > 0 ? e.slowK : 1; e.slow -= dt; const d = dt * k; e.t += d; e.flash -= dt; const px = e.x, py = e.y;
        e.kx *= Math.exp(-3 * dt); e.ky *= Math.exp(-3 * dt); e.fx += e.kx * dt * 3; if (FB.Paths[e.path](this, e, d) === false) { e.dead = true; continue; } e.y += e.ky * 0.4; e.x += e.kx * 0.4; if (this.walls && e.path !== 'arc' && e.path !== 'cross') e.x = clamp(e.x, 30, FW - 30); if (d > 0) { e.vx = (e.x - px) / dt; e.vy = (e.y - py) / dt; }
        if (e.y > FH + 60 || (e.t > 1.5 && (e.x < -90 || e.x > FW + 90 || e.y < -110))) { if (e.elite) { e.t = 0; e.y = -60; } else { e.dead = true; continue; } }
        const f = e.d.fire; if (f && e.y > 10 && e.y < FH * 0.66 && e.x > 8 && e.x < FW - 8 && this.state === 'play') { e.fireT -= d; const w = f.warn || 0.35; e.warn = clamp(1 - e.fireT / w, 0, 1); if (e.fireT <= 0) { e.fireT = f.iv * this.fi * this.rr(0.85, 1.15) * (e.elite ? 0.72 * e.calm : 1); e.warn = 0; if (Math.hypot(p.x - e.x, p.y - e.y) > 95) { this.volley++; e.d.shoot(this, e); this.ev('eshot', e.x, e.y); } } }
        if (e.d.upd) e.d.upd(this, e, d); if (e.elite && e.y > 20) { e.elT -= d; if (e.elT <= 0) { e.elT = 3.4 * this.fi * e.calm; FB.eliteShot(this, e); this.ev('eshot', e.x, e.y); } }
        if (p.inv <= 0 && this.state === 'play' && Math.hypot(p.x - e.x, p.y - e.y) < p.hit + e.r * 0.62) { this.damage(); if (!e.elite) this.hurt(e, 40 * this.hpS, 0); }
      }
    }
    stepBullets(dt) {
      const B = this.B, p = this.p, play = this.state === 'play';
      for (let i = 0; i < B.n; i++) {
        const b = B.items[i]; if (b.dead) continue; b.t += dt; if (b.t > b.life) { b.dead = true; continue; }
        if (b.delay > 0) { b.delay -= dt; if (b.delay <= 0) { const a = b.aim ? this.aim(b.x, b.y) : b.rot, v = b.dspd * this.bs; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.rot = a; } else { b.vx *= Math.exp(-3 * dt); b.vy *= Math.exp(-3 * dt); } }
        b.vx += b.ax * dt; b.vy += b.ay * dt; if (b.curve) { const a = b.curve * dt, c = Math.cos(a), s = Math.sin(a), x = b.vx * c - b.vy * s; b.vy = b.vx * s + b.vy * c; b.vx = x; } if (b.home && b.t < 2.6) { const a = Math.atan2(b.vy, b.vx), q = clamp(angDiff(a, this.aim(b.x, b.y)), -b.home * dt, b.home * dt), v = Math.hypot(b.vx, b.vy); b.vx = Math.cos(a + q) * v; b.vy = Math.sin(a + q) * v; }
        if (b.maxV) { const v = Math.hypot(b.vx, b.vy), m = b.maxV * this.bs; if (v > m) { b.vx *= m / v; b.vy *= m / v; } } b.x += b.vx * dt + (b.wob ? Math.sin(b.t * 5 + b.hue) * b.wob * dt : 0); b.y += b.vy * dt; if (b.vx || b.vy) b.rot = Math.atan2(b.vy, b.vx);
        if (b.split && b.t > b.splitT) { this.ring('drop', b.x, b.y, b.split, 105, b.hue, { r: 6 }); b.dead = true; this.ev('cancel', b.x, b.y); continue; }
        if ((b.bounce || (this.walls && !b.walled)) && ((b.x < b.r && b.vx < 0) || (b.x > FW - b.r && b.vx > 0))) { b.vx = -b.vx; if (b.bounce) b.bounce--; else { b.walled = true; b.vx *= 0.6; b.vy *= 0.72; } } else if (b.x < -30 || b.x > FW + 30 || b.y > FH + 30 || b.y < -60) { b.dead = true; b.walled = false; continue; }
        if (!play) continue; const dx = b.x - p.x, dy = b.y - p.y, d2 = dx * dx + dy * dy, h = p.hit + b.r * 0.72; if (d2 < h * h) { if (p.inv <= 0) { b.dead = true; this.damage(); } continue; }
        const g = p.graze + b.r; if (!b.grazed && p.inv <= 0 && d2 < g * g) { b.grazed = true; this.grazeHit(b.x, b.y); }
      }
    }
    grazeHit(x, y) { this.stats.grazes++; this.score += Math.round(25 * this.mult()); this.comboT = Math.max(this.comboT, 2.2); this.gain(2.1); if (this.stats.grazes % 4 === 0) this.addCombo(1); if (this.overdriveOn) this.over = Math.min(1, this.over + 0.12); this.ev('graze', (x + this.p.x) / 2, (y + this.p.y) / 2); FB.Secrets.graze(this); }
    stepMisc(dt, edt) {
      const p = this.p; for (const n of this.novas) { n.t += dt; n.r = n.R * FB.ease.outCubic(Math.min(1, n.t / 0.45)); this.eachFoe((e) => { if (!n.hit.has(e) && this.touches(e, n.x, n.y, n.r)) { n.hit.add(e); this.hurt(e, n.dmg, 0); if (n.slow) { e.slow = 1.2; e.slowK = 0.5; } if (n.knock) this.knock(e, 0, -n.knock); } }); } this.novas = this.novas.filter((n) => n.t < 0.5);
      for (const z of this.zones) { z.t += dt; if (z.t >= z.next) { z.next += 0.2; this.area(z.x, z.y, z.r, z.dmg, 0.7); } } this.zones = this.zones.filter((z) => z.t < z.life); for (const a of this.arcs) a.t += dt; this.arcs = this.arcs.filter((a) => a.t < 0.22);
      for (const m of this.marks) { m.t -= edt; if (m.t <= 0) m.fn(this, m); } this.marks = this.marks.filter((m) => m.t > 0);
      for (const l of this.lasers) { if (l.own) { if (l.own.dead) { l.t = 99; continue; } l.x = l.own.x + (l.ox || 0); l.y = l.own.y + (l.oy || 0); } const was = l.t; l.t += edt; if (was < l.warn && l.t >= l.warn) this.ev('laser', l.x, l.y); if (l.t > l.warn) { l.ang += l.turn * edt; if (l.t < l.warn + l.dur && this.state === 'play') { const c = Math.cos(l.ang), s = Math.sin(l.ang), dx = p.x - l.x, dy = p.y - l.y, al = dx * c + dy * s, ac = Math.abs(dx * s - dy * c); if (al > 0 && al < l.len) { if (ac < l.w * 0.5 + p.hit * 0.6) this.damage(); else if (ac < l.w * 0.5 + p.graze && this.tick % 14 === 0 && p.inv <= 0) this.grazeHit(p.x + (dx * s - dy * c > 0 ? -1 : 1) * 14, p.y); } } } } this.lasers = this.lasers.filter((l) => l.t < l.warn + l.dur + 0.15);
    }
    stepPicks(dt) {
      const K = this.K, p = this.p; for (let i = 0; i < K.n; i++) {
        const k = K.items[i]; if (k.dead) continue; k.t += dt; const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy) || 1; const all = this.state === 'clear' || p.y < 170; if (k.kind !== 'crate' && k.t > 0.25 && (k.mag || all || d < this.magR + k.r)) { k.mag = true; const v = 380 + k.t * 160; k.x += (dx / d) * v * dt; k.y += (dy / d) * v * dt; } else { k.vy += (78 - k.vy) * dt * 1.6; k.y += k.vy * dt; k.x += k.vx * dt; if (k.kind === 'crate') { k.x = clamp(k.x0 + Math.sin(k.t * 1.3) * 34, 34, FW - 34); if (k.y > 380 && k.t < 11) k.y = Math.min(k.y, 380 + (k.t - 5) * 24); } }
        if (d < k.r + 24 && this.state !== 'dead') { k.dead = true; if (k.kind === 'star') { this.stats.stars++; this.score += Math.round(60 * this.mult()); this.gain(2.4); this.ev('star', k.x, k.y); } else if (k.kind === 'coin') { this.addCoins(1); this.score += 20; this.ev('coin', k.x, k.y); } else if (k.kind === 'heart') this.heal(1); else if (k.kind === 'crate') { this.grant(k.slot); this.stats.crates = (this.stats.crates || 0) + 1; } } else if (k.y > FH + 30) k.dead = true;
      }
    }

    /* ---------- stage script ---------- */
    runScript(dt) {
      if (this.p.intro > 0) return; const Q = this.script, live = this.E.n + this.queue.length; if (this.hold) { this.holdT += dt; if (!this.hold()) { this.stepQueue(dt); return; } this.hold = null; }
      const next = Q[this.si]; this.clock += dt * (live === 0 && next && next.t - this.clock > 0.7 ? 2.6 : 1); this.stepQueue(dt);
      while (this.si < Q.length && Q[this.si].t <= this.clock && !this.hold) FB.runCue(this, Q[this.si++]);
      if (this.si >= Q.length && !this.hold && !this.queue.length && this.E.n === 0 && !this.boss && this.state === 'play') { this.endT = (this.endT || 0) + dt; if (this.endT > 0.9) this.clear(); } else this.endT = 0;
    }
    stepQueue(dt) { const q = this.queue; for (let i = q.length - 1; i >= 0; i--) if ((q[i].at -= dt) <= 0) { const s = q[i]; q.splice(i, 1); if (s.fn) s.fn(this); else this.foe(s.type, s.x, s.y, s.path, s.ps, s.o); } }
    get progress() { const Q = this.script, end = Q.length ? Q[Q.length - 1].t + 4 : 1; return clamp(this.clock / end, 0, 1); }
    clear() { if (this.state === 'clear' || this.state === 'done') return; this.state = 'clear'; this.cancelAll(1); this.p.inv = 99; const r = this.run; this.score += 2000 + r.hearts * 500; const nh = this.stats.hits === 0; this.stars = 1 + (this.stats.hits <= 2 ? 1 : 0) + (nh ? 1 : 0); this.addCoins(30 + this.stage * 6 + (nh ? 20 : 0)); r.stages++; this.ev('clear', this.p.x, this.p.y); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
