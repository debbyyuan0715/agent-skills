/* kitchen.js - the whole shift simulation: guests, stations, relay rail, combos, fever, critic boss. No drawing, no DOM.
   The view reads state and drains k.ev (events) each frame. Positions x are normalised 0..1 across the counter. */
(function (g) {
  'use strict';
  const BB = g.BB, { clamp } = BB, IT = BB.ITEMS;
  const HOP = 0.2, DROP = 0.16;
  class Kitchen {
    /** o: {n: shift number | 'endless', encore, upg:{id:level}, seed} */
    constructor(o) {
      const u = (id) => (o.upg && o.upg[id]) || 0;
      this.n = o.n; this.encore = !!o.encore; this.endless = o.n === 'endless';
      this.def = this.endless ? endlessDef() : BB.SHIFTS[o.n];
      this.world = this.def.w; this.r = BB.rng(o.seed == null ? 1000 + (this.endless ? 99 : o.n) * 77 + (o.encore ? 5 : 0) : o.seed);
      this.items = this.def.items.slice(); this.active = BB.BEARS.filter((b) => this.items.some((i) => IT[i].st === b));
      this.mut = this.encore ? BB.WORLDS[this.world].mut : null;
      this.speed = 1 + 0.08 * u('steam'); this.tipMul = 1 + 0.12 * u('tray'); this.drain = (1 - 0.06 * u('kettle')) * (this.encore ? 1.12 : 1);
      this.fevDur = 7 + u('fever'); this.fevMul = 2 + 0.25 * u('fever'); this.comboWin = 13 + 2 * u('combo'); this.burnMul = 1 + 0.25 * u('cool');
      this.maxHearts = this.hearts = 3 + u('heart');
      this.st = {}; for (const b of BB.BEARS) this.st[b] = { id: b, slots: Array.from({ length: BB.BEAR[b].slots + (u('slot') > 1 || (u('slot') && (b === 'pop' || b === 'mochi')) ? 1 : 0) }, empty) };
      this.stX = {}; BB.BEARS.forEach((b, i) => (this.stX[b] = (i + 0.5) / 5));
      this.seats = Array.from({ length: this.def.seats }, (_, i) => ({ i, g: null })); this.seatX = this.seats.map((_, i) => (i + 0.5) / this.seats.length);
      this.t = 0; this.dur = this.def.dur; this.spawnT = 1.2; this.script = this.def.script.map((s) => s.slice()); this.spawned = 0; this.train = { s: 'away', t: 0.4, left: 0 };
      this.parcels = []; this.drops = []; this.dropT = 6; this.score = 0; this.coins = 0; this.combo = 0; this.comboT = 0; this.bestCombo = 0;
      this.chain = []; this.chainT = 0; this.fever = 0; this.fev = 0; this.fevFull = this.fevDur; this.baton = { i: 0, t: 0, n: 0 }; this.cascade = 0; this.fevAge = 0;
      this.bells = 1; this.tickle = { n: 0, t: 0 }; this.goldLeft = 1; this.goldOrder = !this.endless && o.n >= 4 && this.r() < 0.4 ? 3 + Math.floor(this.r() * 5) : -1; this.steamT = 9; this.steamed = 0;
      this.rushWarn = 0; this.rushing = 0; this.boss = null; this.paused = false; this.over = null; this.god = false; this.gid = 0;
      this.stats = { served: 0, perfect: 0, lost: 0, burnt: 0, fevers: 0, relays: 0, mut: 0, boxes: 0, decoys: 0, golden: 0, bell: 0, arrivals: 0, neko: 0, wave: 0, moon: 0, vips: 0 }; this.ev = [];
      // kitchen secrets. The moon dumpling has its own dice so it never changes the guest order
      this.neko = 3; this.wave = { i: 0, t: 0, done: false }; const mr = BB.rng((o.seed == null ? 7 : o.seed) ^ 0x5bd1); this.moon = { s: 'hide', t: 9 + mr() * 9, seat: 0, r: mr };
    }
    emit(e, d) { this.ev.push(Object.assign({ e }, d)); if (this.ev.length > 300) this.ev.shift(); }
    get timeLeft() { return this.endless ? Infinity : Math.max(0, this.dur - this.t); }
    guests() { return this.seats.filter((s) => s.g).map((s) => s.g); }

    /* ---------- main step ---------- */
    step(dt) {
      if (this.over || this.paused) return;
      this.t += dt;
      if (this.comboT > 0 && this.fev <= 0 && (this.comboT -= dt) <= 0) { this.combo = 0; this.emit('comboEnd'); }
      if (this.chainT > 0 && (this.chainT -= dt) <= 0) this.chain = [];
      if (this.tickle.t > 0 && (this.tickle.t -= dt) <= 0) this.tickle.n = 0;
      if (this.wave.t > 0 && (this.wave.t -= dt) <= 0) this.wave.i = 0;
      this.rushWarn = Math.max(0, this.rushWarn - dt);
      this.stepStations(dt); this.stepParcels(dt); this.stepSpawns(dt); this.stepGuests(dt); this.stepFever(dt); this.stepMut(dt); this.stepMoon(dt);
      if (this.def.steam) this.stepSteam(dt);
      if (this.def.boss) this.stepBoss(dt);
      if (this.hearts <= 0) return this.end(false);
      if (!this.endless && !this.def.boss && this.t >= this.dur && !this.guests().length) this.end(true);
    }
    end(win) {
      if (this.over) return;
      if (win) this.score += this.hearts * 60;
      const go = this.goals(); let stars = 0;
      if (win) stars = this.score >= go[2] && this.hearts >= Math.min(3, this.maxHearts) - 1 ? 3 : this.score >= go[1] ? 2 : 1;
      const bonus = [0, 20, 45, 80][stars]; this.coins += bonus;
      this.over = { win, stars, score: Math.round(this.score), coins: Math.round(this.coins), bonus, stats: this.stats, hearts: this.hearts }; this.emit('over', this.over);
    }
    goals() { return (this.encore ? this.def.enc : this.def.goals).slice(); }

    /* ---------- stations ---------- */
    stepStations(dt) {
      const sp = this.speed * (this.fev > 0 ? 3 : 1);
      for (const b of BB.BEARS) for (const s of this.st[b].slots) {
        if (s.s === 'wait') { if (!s.par) this.feed(b, s); }
        else if (s.s === 'cook') { s.p += (dt * sp) / s.t; if (s.p >= 1) this.done(b, s); }
        else if (s.s === 'ready') { s.tr += dt; if (s.gold && s.tr > IT[s.item].gold) { s.gold = false; } const bt = IT[s.item].burn * this.burnMul; if (bt && this.fev <= 0 && s.tr > bt) { s.s = 'burnt'; s.tr = 0; this.stats.burnt++; this.emit('burnt', { b, i: this.st[b].slots.indexOf(s) }); } }
        else if (s.s === 'burnt') s.tr += dt;
      }
    }
    done(b, s) { s.s = 'ready'; s.p = 1; s.tr = 0; s.gold = true; this.emit('ready', { b, i: this.st[b].slots.indexOf(s), item: s.item }); }
    /** Look for the hand-over ingredient a waiting slot needs. */
    feed(b, s) {
      const from = IT[s.item].from, src = IT[from].st, o = this.st[src].slots.find((q) => q.s === 'ready' && q.item === from);
      if (o) { const i = this.st[src].slots.indexOf(o); this.take(o); s.par = true; this.parcels.push(this.parcel(from, true, src, i, { b, slot: s })); this.link(src); this.emit('relay', { from: src, to: b, item: from, i }); }
      else if (!this.st[src].slots.some((q) => q.item === from && q.s === 'cook')) { const f = this.st[src].slots.find((q) => q.s === 'empty'); if (f) this.begin(src, f, from); }
    }
    begin(b, s, item) {
      const turbo = this.mut === 'slice' && b === 'ink'; Object.assign(s, empty(), { s: 'cook', item, t: turbo ? 0.35 : IT[item].t, n: turbo ? 2 : 1 });
      if (turbo) { this.stats.mut++; this.emit('turbo', { b }); }
      this.emit('cook', { b, i: this.st[b].slots.indexOf(s), item });
    }
    /** Start cooking a dish. Returns true when a bear got to work. */
    cook(b, item) {
      const gold = item === 'golden'; if (!IT[item] || IT[item].st !== b || !(this.items.includes(item) || (gold && this.goldWanted()))) return false;
      const s = this.st[b].slots.find((q) => q.s === 'empty'); if (!s) { this.emit('full', { b }); return false; }
      if (IT[item].from && this.fev <= 0) { Object.assign(s, empty(), { s: 'wait', item, t: IT[item].t }); this.emit('wait', { b, i: this.st[b].slots.indexOf(s), item }); this.feed(b, s); } else this.begin(b, s, item);
      return true;
    }
    goldWanted() { return this.seats.some((s) => s.g && s.g.order && s.g.s !== 'leave' && s.g.order.some((o) => o.item === 'golden' && o.st === 'need')); }
    take(s) { if (--s.n <= 0) Object.assign(s, empty()); else s.tr = 0; }
    /** Tap on a pan / board / cup. */
    tapSlot(b, i) {
      const s = this.st[b].slots[i]; if (!s) return false;
      if (s.s === 'burnt') { Object.assign(s, empty()); this.emit('toss', { b, i }); return true; }
      if (s.s === 'wait' && !s.par) { Object.assign(s, empty()); this.emit('cancel', { b, i }); return true; }
      if (s.s === 'cook') { if (b === 'ink' && s.t > 1) { s.p = Math.min(1, s.p + 0.2); this.emit('chop', { b, i }); if (s.p >= 1) this.done(b, s); return true; } return false; }
      if (s.s === 'ready') {
        const seat = this.who(s.item); if (seat) return this.send(b, i, seat.i);
        if (s.ask > this.t) { const item = s.item; Object.assign(s, empty()); this.emit('snack', { b, i, item }); return true; } // second tap: Bao eats the leftover
        s.ask = this.t + 1.6; this.emit('noNeed', { b, i, item: s.item });
      }
      return false;
    }
    /** Give a finished leftover to Bao. */
    discard(b, i) { const s = this.st[b].slots[i]; if (!s || (s.s !== 'ready' && s.s !== 'burnt')) return false; const e = s.s === 'burnt' ? 'toss' : 'snack', item = s.item; Object.assign(s, empty()); this.emit(e, { b, i, item }); return true; }
    /** Most urgent guest who still needs a dish. */
    who(item) { let best = null, bp = 9; for (const s of this.seats) { const q = s.g; if (!q || q.s !== 'wait' || !q.order.some((o) => o.item === item && o.st === 'need')) continue; const p = q.kind === 'critic' ? 0.1 : q.p / q.max - q.order.filter((o) => o.st !== 'need').length * 0.05; if (p < bp) { bp = p; best = s; } } return best; }
    parcel(item, gold, b, slot, to) { return { item, gold, b, slot, to, x: this.stX[b], x0: this.stX[b], ph: 0, t: 0, v: 1, id: ++this.gid, boing: 0, hits: 0, seen: null }; }
    /** Put a finished dish on the rail towards a seat. */
    send(b, i, j) {
      const s = this.st[b].slots[i], q = this.seats[j] && this.seats[j].g; if (!s || s.s !== 'ready') return false;
      const o = q && q.s === 'wait' && q.order.find((x) => x.item === s.item && x.st === 'need'); if (!o) { this.emit('reject', { b, i, j }); return false; }
      o.st = 'coming'; const p = this.parcel(s.item, s.gold, b, i, { j, o, g: q }); this.parcels.push(p); this.emit('send', { b, i, item: s.item, gold: s.gold, j }); this.take(s); this.link(b); return true;
    }
    /** Relay chain: consecutive dishes from different bears. All working bears in a row = family relay. */
    link(b) {
      if (this.chain.includes(b)) this.chain = this.chain[this.chain.length - 1] === b ? this.chain : [b]; else this.chain.push(b);
      this.chainT = 6; const n = this.chain.length;
      if (n >= 2 && this.chain[n - 1] === b) { this.score += n * 4; this.addFever(n * 0.8); this.emit('link', { n, b }); }
      if (n >= this.active.length) { this.chain = []; this.chainT = 0; this.score += 60; this.addFever(14); this.stats.relays++; this.emit('family', { b }); }
    }
    stepParcels(dt) {
      for (let k = this.parcels.length - 1; k >= 0; k--) {
        const p = this.parcels[k], tx = p.to.b ? this.stX[p.to.b] : this.seatX[p.to.j]; p.t += dt; p.boing = Math.max(0, p.boing - dt * 1.6);
        if (p.ph === 0) { if (p.t >= HOP) { p.ph = 1; p.t = 0; } }
        else if (p.ph === 1) {
          const base = (this.world === 1 ? 0.62 : 0.95) * (this.fev > 0 ? 2 : 1), v = base * p.v, d = tx - p.x, m = Math.min(Math.abs(d), v * dt), nx = p.x + Math.sign(d) * m;
          if (this.mut === 'bouncy') for (const px of this.pads()) if ((p.x - px) * (nx - px) <= 0 && p.last !== px) { p.last = px; p.v = 2.8; p.boing = 1; p.hits++; this.score += 12; this.addFever(1.2); this.stats.mut++; this.emit('boing', { x: px, id: p.id }); }
          p.x = nx; if (Math.abs(tx - p.x) < 0.002) { p.ph = 2; p.t = 0; }
        } else if (p.t >= DROP) { this.parcels.splice(k, 1); this.arrive(p); }
      }
    }
    pads() { return this.pads_ || (this.pads_ = [0.2, 0.4, 0.6, 0.8]); }
    arrive(p) {
      if (p.to.b) { const s = p.to.slot; if (s.s === 'wait') { this.begin(p.to.b, s, s.item); } return; }
      const q = p.to.g; if (q.s !== 'wait') { this.emit('snack', { b: p.b, item: p.item }); return; }
      p.to.o.st = 'got'; p.to.o.gold = p.gold; const full = q.order.every((o) => o.st === 'got'); this.emit('place', { j: p.to.j, item: p.item, gold: p.gold, full }); if (full) q.readyT = 0;
    }

    /* ---------- guests ---------- */
    stepSpawns(dt) {
      if (this.boss && this.boss.ph !== 'pre') { if ((this.spawnT -= dt) <= 0) { this.spawnT = 13; const s = [this.seats[0], this.seats[3]].find((x) => !x.g); if (s && this.boss.ph !== 'end') this.spawn(s, { kind: 'normal', size: 2 }); } return; }
      if (this.endless) { const t = this.t, L = BB.WORLDS.length; this.level = 1 + Math.floor(t / 30); const w = Math.floor(t / 60) % L; if (w !== this.world) { this.world = w; this.emit('world', { w }); } this.items = endlessItems(t); this.active = BB.BEARS.filter((b) => this.items.some((i) => IT[i].st === b)); }
      if (!this.endless && this.t >= this.dur) return;
      if (this.def.train) return this.stepTrain(dt);
      let gap = 9, rush = false, vip = false; const W = this.def.waves;
      if (this.endless) { const c = this.t % 60; rush = c > 42 && c < 56; gap = Math.max(2.1, 8 - this.t * 0.02) * (rush ? 0.6 : 1); if (c > 39 && c < 39.1) this.warn(); }
      else for (let i = 0; i < W.length; i++) { if (this.t >= W[i][0]) { gap = W[i][1]; rush = !!W[i][2]; vip = W[i][2] === 'vip'; } else if (W[i][2] && W[i][0] - this.t < 3 && !this['w' + i]) { this['w' + i] = 1; this.warn(W[i][2] === 'vip'); } }
      if (rush && !this.rushing) this.emit('rush'); this.rushing = rush ? 1 : 0; this.vipRush = vip;
      gap *= this.encore ? 0.86 : 1;
      const none = !this.guests().length; if ((this.spawnT -= dt * (none ? 3 : 1)) <= 0) { const free = this.seats.filter((s) => !s.g && !s.block); if (free.length) { this.spawn(BB.pick(free, this.r), vip ? { kind: 'vip', size: 1 } : null); this.spawnT = gap * (0.85 + this.r() * 0.3); } else this.spawnT = 0.5; }
    }
    warn(vip) { this.rushWarn = 3; this.emit('rushWarn', { vip: !!vip }); }
    /** World 2: guests come and go as whole train loads. */
    stepTrain(dt) {
      const T = this.train; T.t -= dt;
      if (T.s === 'away' && T.t <= 0) { T.s = 'in'; T.t = 1.3; T.n = (T.n || 0) + 1; this.emit('train', { dir: 'in' }); const n = Math.min(this.seats.length, 2 + (T.n > 1 ? 1 : 0) + (T.n > 2 ? 1 : 0)); const order = this.seats.map((s) => s.i).sort(() => this.r() - 0.5).slice(0, n); order.forEach((j) => { this.spawn(this.seats[j], { delay: 1.2 }); }); }
      else if (T.s === 'in' && T.t <= 0 && this.guests().length === 1 && (T.fill !== T.n || (T.more !== T.n && this.guests()[0].order.filter((o) => o.st !== 'got').length > 1))) { if (T.fill !== T.n) T.fill = T.n; else T.more = T.n; this.seats.filter((s) => !s.g).slice(0, 2).forEach((s) => this.spawn(s, { delay: 0.2 })); } // passengers boarding late keep the car busy
      else if (T.s === 'in' && T.t <= 0 && !this.guests().length) { T.s = 'out'; T.t = 1.1; this.emit('train', { dir: 'out' }); }
      else if (T.s === 'out' && T.t <= 0) { T.s = 'away'; T.t = this.encore ? 0.2 : 0.5; }
    }
    spawn(seat, o) {
      o = o || {}; const r = this.r, script = !o.kind && !o.order ? this.script.shift() : null; let kinds = this.def.kinds; if (this.endless) kinds = this.t < 40 ? ['normal'] : this.t < 100 ? ['normal', 'normal', 'kid', 'big'] : ['normal', 'big', 'kid', 'sleepy', 'vip'];
      const kind = o.kind || (script ? 'normal' : BB.pick(kinds, r)), K = BB.KINDS[kind];
      const here = this.seats.map((z) => z.g && z.g.sp), fresh = (l) => { const f = l.filter((z) => !here.includes(z)); return f.length ? f : l; }; // no look-alikes side by side
      let sp = o.species || BB.pick(fresh(BB.WORLDS[this.world].guests), r); if (kind === 'big') sp = fresh(['tanuki', 'deer', 'monkey'])[0]; else if (kind === 'sleepy') sp = 'cat'; else if (kind === 'critic') sp = 'panda'; else if (kind === 'kid') sp = BB.pick(fresh(['rabbit', 'hedgehog', 'sparrow']), r);
      const q = { id: ++this.gid, seat: seat.i, kind, sp, s: 'enter', t: -(o.delay || 0), courses: K.courses, course: 0, seed: r(), fog: 0, mood: 0, giant: this.mut === 'giant', react: 0 };
      q.size = o.size; q.fixed = o.order || script; this.newOrder(q); seat.g = q; this.spawned++; this.stats.arrivals++; if (kind === 'vip') this.stats.vips++; this.emit('arrive', { j: seat.i, kind }); return q;
    }
    newOrder(q) {
      const K = BB.KINDS[q.kind]; let list = q.fixed; q.fixed = null;
      if (!list) { let n = q.size || BB.pick(this.endless ? (this.t < 45 ? [1, 2, 2] : this.t < 120 ? [2, 2, 3] : [2, 3, 3, 4]) : this.def.size, this.r) + K.bump + (this.mut === 'giant' && this.r() < 0.6 ? 1 : 0); n = clamp(n, 1, q.kind === 'critic' ? 6 : 4); list = BB.Orders.make(this.items, n, this.r, this.lastOrder); }
      if (q.kind !== 'critic' && this.goldOrder >= 0 && this.goldLeft && this.goldOrder-- === 0) list = list.slice(0, 2).concat('golden');
      this.lastOrder = list; q.order = BB.Orders.slots(list); q.p = q.max = (this.def.pat + (list.length - 1) * 6) * K.pat * (q.course && q.kind !== 'critic' ? 0.85 : 1); q.readyT = null;
    }
    stepGuests(dt) {
      for (const s of this.seats) {
        const q = s.g; if (!q) continue; q.t += dt; q.react = Math.max(0, q.react - dt); if (q.fog > 0) { q.fog = q.wipe ? Math.max(0, q.fog - dt * 5) : Math.max(0, q.fog - dt * 0.09); }
        if (q.s === 'enter') { if (q.t > 0.55) { q.s = q.kind === 'sleepy' ? 'sleep' : 'wait'; q.t = 0; this.emit(q.s === 'sleep' ? 'asleep' : 'order', { j: s.i }); } }
        else if (q.s === 'sleep') { if (q.t > 7) this.wake(s.i, true); }
        else if (q.s === 'wait') {
          if (q.readyT != null) q.readyT += dt;
          if (!this.god && q.kind !== 'critic') { q.p -= dt * this.drain * (this.endless ? 1 + this.t / 260 : 1) * (this.fev > 0 ? 0.35 : 1) * (q.readyT != null ? 0.5 : 1); const f = q.p / q.max, m = f < 0.22 ? 2 : f < 0.5 ? 1 : 0; if (m > q.mood) { this.emit('mood', { j: s.i, m }); } q.mood = m; if (q.p <= 0) this.angry(s); }
        } else if (q.s === 'eat') { if (q.t > (q.kind === 'critic' ? 0.6 : 1)) { q.course++; if (q.kind !== 'critic' && q.course < q.courses) { this.newOrder(q); q.s = 'wait'; q.t = 0; q.mood = 0; this.emit('order', { j: s.i, again: 1 }); } else if (q.kind === 'critic') { q.s = 'judge'; q.t = 0; } else { q.s = 'leave'; q.t = 0; } } }
        else if (q.s === 'leave') { if (q.t > 0.55 || this.def.train && q.t > 0.3) s.g = null; }
      }
    }
    angry(s) { const q = s.g; q.s = 'leave'; q.mad = true; q.t = 0; this.stats.lost++; this.hearts--; this.combo = 0; this.comboT = 0; this.emit('angry', { j: s.i }); }
    wake(j, self) { const q = this.seats[j].g; if (!q || q.s !== 'sleep') return false; q.s = 'wait'; q.t = 0; if (self) { /* woke naturally: rested and patient */ } else q.p *= 0.92; this.emit('order', { j, woke: 1 }); return true; }
    canServe(j) { const q = this.seats[j] && this.seats[j].g; return !!q && q.s === 'wait' && q.order.every((o) => o.st === 'got'); }
    /** Tap on a guest or tray. */
    tapGuest(j) {
      const q = this.seats[j] && this.seats[j].g; if (!q) return false;
      if (q.s === 'sleep') return this.wake(j);
      if (q.fog > 0.25 && !q.wipe) { q.wipe = true; this.score += 5; this.emit('wipe', { j }); return true; }
      if (this.canServe(j)) return this.serve(j);
      if (q.s === 'wait') this.emit('notYet', { j }); return false;
    }
    serve(j) {
      if (!this.canServe(j)) return false; const q = this.seats[j].g, K = BB.KINDS[q.kind], n = q.order.length, f = q.kind === 'critic' ? 1 : clamp(q.p / q.max, 0, 1), gold = q.order.every((o) => o.gold), deluxe = q.order.some((o) => o.item === 'golden'), perfect = gold && f > 0.4;
      this.combo++; this.comboT = this.comboWin; this.bestCombo = Math.max(this.bestCombo, this.combo);
      const fm = this.fev > 0 ? this.fevMul : 1, base = q.order.reduce((a, o) => a + IT[o.item].val, 0), pts = Math.round(base * (0.6 + 0.6 * f) * (1 + 0.1 * Math.min(10, this.combo - 1)) * (perfect ? 1.5 : 1) * fm * (q.kind === 'vip' ? 1.4 : 1));
      const tip = Math.round((4 + 3 * n) * (0.5 + 0.7 * f) * K.tip * this.tipMul * (perfect ? 1.3 : 1) * (fm > 1 ? 1.5 : 1) * (q.giant ? 1.4 : 1) + (deluxe ? 60 : 0));
      this.score += pts; this.coins += tip; this.stats.served++; if (perfect) this.stats.perfect++; this.addFever(7 + (perfect ? 6 : 0) + Math.min(8, this.combo));
      q.s = 'eat'; q.t = 0; q.mood = 0; q.perfect = perfect; q.ratio = q.order.filter((o) => o.gold).length / n; q.react = 1.4;
      this.emit('serve', { j, pts, tip, perfect, combo: this.combo, kind: q.kind, deluxe });
      if (q.giant) { this.stats.mut++; for (const s of this.seats) if (s.g && s.g !== q && s.g.s === 'wait') { s.g.p = Math.min(s.g.max, s.g.p + s.g.max * 0.12); s.g.react = 1; } this.emit('laugh', { j }); }
      if (deluxe && this.goldLeft) { this.goldLeft = 0; this.stats.golden++; for (const s of this.seats) if (s.g && s.g.s === 'wait') s.g.p = s.g.max; this.addFever(40); this.emit('parade', { j }); }
      if (q.kind === 'critic') this.bossServed(q);
      return true;
    }

    /* ---------- fever relay ---------- */
    addFever(v) { if (this.fev > 0) return; const b = this.fever; this.fever = Math.min(100, this.fever + v); if (b < 100 && this.fever >= 100) this.emit('feverReady'); }
    fireFever(mini) {
      if (!mini && (this.fever < 100 || this.fev > 0)) return false;
      this.fever = 0; this.fev = this.fevFull = mini || this.fevDur; this.fevAge = 0; this.baton = { i: 0, t: 0.25, n: 0 }; if (!mini) { this.stats.fevers++; this.cascade = this.mut === 'cascade' ? 2 : 0; } this.emit('fever', { mini: !!mini }); return true;
    }
    stepFever(dt) {
      if (this.fev <= 0) return; this.fev -= dt; this.fevAge += dt;
      if ((this.baton.t -= dt) <= 0) { const b = BB.BEARS[this.baton.i]; this.batonAt(b); this.baton.i = (this.baton.i + 1) % 5; this.baton.n++; this.baton.t = 0.36; this.emit('baton', { b, to: BB.BEARS[this.baton.i] }); }
      if (this.fev <= 0) { this.fev = 0; if (this.cascade > 0) { this.cascade--; this.stats.mut++; this.emit('cascade', { left: this.cascade }); this.fireFever(this.cascade ? 3.6 : 2.4); } else this.emit('feverEnd'); }
    }
    batonAt(b) {
      const S = this.st[b];
      for (const s of S.slots) { if (s.s === 'wait' && !s.par) this.begin(b, s, s.item); if (s.s === 'cook') this.done(b, s); if (s.s === 'burnt') Object.assign(s, empty()); }
      S.slots.forEach((s, i) => { let guard = 0; while (s.s === 'ready' && guard++ < 3) { const w = this.who(s.item); if (!w) break; this.send(b, i, w.i); } });
      for (const it of this.demand(b)) { const s = S.slots.find((q) => q.s === 'empty'); if (s) this.begin(b, s, it); }
    }
    /** Dishes of one bear that guests want and nobody is making yet, most urgent first. */
    demand(b) {
      const need = []; for (const s of this.seats) { const q = s.g; if (q && q.s === 'wait') for (const o of q.order) if (o.st === 'need' && IT[o.item].st === b) need.push({ it: o.item, p: q.kind === 'critic' ? 0.3 : q.p / q.max }); }
      const have = {}; for (const s of this.st[b].slots) if (s.item && s.s !== 'burnt') have[s.item] = (have[s.item] || 0) + s.n;
      return need.sort((a, c) => a.p - c.p).filter((n) => (have[n.it] > 0 ? (have[n.it]--, false) : true)).map((n) => n.it);
    }
    /** Keys 1-5: do the most sensible thing for one bear. */
    smart(b) {
      const S = this.st[b].slots; let i = S.findIndex((s) => s.s === 'burnt'); if (i >= 0) return this.tapSlot(b, i);
      i = S.findIndex((s) => s.s === 'ready' && this.who(s.item)); if (i >= 0) return this.tapSlot(b, i);
      const d = this.demand(b)[0]; if (d && S.some((s) => s.s === 'empty')) return this.cook(b, d);
      if (b === 'ink') { i = S.findIndex((s) => s.s === 'cook'); if (i >= 0) return this.tapSlot(b, i); }
      this.emit('full', { b }); return false;
    }

    /* ---------- toys, secrets, mutators ---------- */
    ringBell() { if (this.bells <= 0) return false; this.bells--; this.stats.bell++; for (const s of this.seats) if (s.g && s.g.p) s.g.p = Math.min(s.g.max, s.g.p + s.g.max * 0.4); this.addFever(20); this.emit('bell'); return true; }
    /** Tapping a bear is just friendly - but five quick tickles make Bao's carrot glow gold. */
    tapBear(b) {
      this.emit('poke', { b }); const V = this.wave; V.i = b === BB.BEARS[V.i] ? V.i + 1 : b === BB.BEARS[0] ? 1 : 0; V.t = 3.5;
      if (V.i >= 5) { V.i = 0; if (!V.done) { V.done = true; this.stats.wave++; this.score += 100; this.addFever(30); if (this.combo) this.comboT = this.comboWin; this.emit('bearWave'); } } else if (V.i > 1 && !V.done) this.emit('waveStep', { b, n: V.i });
      if (b !== 'bao') return true; this.tickle.n++; this.tickle.t = 1.6;
      if (this.tickle.n >= 5 && this.goldLeft && !this.goldWanted()) { this.tickle.n = 0; const s = this.seats.map((x) => x.g).find((q) => q && q.s === 'wait' && q.kind !== 'critic' && q.order.length < 6); if (s) { s.order.push({ item: 'golden', st: 'need', gold: false }); s.readyT = null; s.p = s.max; this.emit('goldOrder', { j: s.seat }); } } return true;
    }
    /** Lucky cat on a shelf: two taps wake it, the third makes it wave in some luck. Once per shift. */
    tapNeko() { if (this.neko <= 0) return false; if (--this.neko) { this.emit('neko', { n: 3 - this.neko }); return true; } this.stats.neko++; this.coins += 20; this.addFever(12); this.emit('lucky', { coins: 20 }); return true; }
    /** Night kitchens (Maple, Moonlit): a shy moon dumpling peeks over the counter for a few seconds. */
    stepMoon(dt) {
      const M = this.moon; if (M.s === 'gone' || (this.world !== 2 && this.world !== 4) || (this.boss && this.boss.ph !== 'pre')) { if (M.s === 'peek') { M.s = 'hide'; M.t = 5; } return; } if ((M.t -= dt) > 0) return;
      if (M.s === 'hide') { M.s = 'peek'; M.t = 6; M.seat = M.r() < 0.5 ? 0 : this.seats.length - 1; this.emit('moonPeek'); } else { M.s = 'hide'; M.t = 10; }
    }
    tapMoon() { const M = this.moon; if (M.s !== 'peek') return false; M.s = 'gone'; this.stats.moon++; for (const s of this.seats) if (s.g && s.g.p) s.g.p = Math.min(s.g.max, s.g.p + s.g.max * 0.25); const heart = this.hearts < this.maxHearts; if (heart) this.hearts++; else this.coins += 20; this.emit('moonCatch', { heart, seat: M.seat }); return true; }
    stepMut(dt) {
      if (this.mut === 'rain') { if ((this.dropT -= dt) <= 0) { this.dropT = 7 + this.r() * 3; const n = 4 + Math.floor(this.r() * 2), bad = Math.floor(this.r() * n); for (let i = 0; i < n; i++) this.drops.push({ id: ++this.gid, x: 0.1 + ((i + 0.2 + this.r() * 0.6) / n) * 0.8, y: -0.1 - this.r() * 0.35, v: 0.17 + this.r() * 0.07, bad: i === bad, r: this.r() }); this.emit('rain'); } }
      for (let i = this.drops.length - 1; i >= 0; i--) { const d = this.drops[i]; d.y += d.v * dt; if (d.y > 1.05) this.drops.splice(i, 1); }
    }
    tapDrop(id) {
      const i = this.drops.findIndex((d) => d.id === id); if (i < 0) return false; const d = this.drops.splice(i, 1)[0]; this.stats.mut++;
      if (d.bad) { this.stats.decoys++; const l = Math.min(this.coins, 6); this.coins -= l; this.combo = 0; this.emit('decoy', { x: d.x, y: d.y, l }); } else { this.stats.boxes++; this.coins += 7; this.score += 25; this.addFever(2); this.emit('box', { x: d.x, y: d.y }); } return true;
    }
    stepSteam(dt) { if ((this.steamT -= dt) > 0) return; this.steamT = 10 + this.r() * 5; const l = this.seats.filter((s) => s.g && s.g.s === 'wait' && !s.g.fog && s.g.readyT == null); if (l.length) { const s = BB.pick(l, this.r); s.g.fog = 1; s.g.wipe = false; this.steamed++; this.emit('steam', { j: s.i }); } }

    /* ---------- Master Critic boss (Bonus 13) ---------- */
    stepBoss(dt) {
      if (!this.boss) { if (this.t >= this.dur) { this.boss = { ph: 'pre', t: 0, m: 60, course: 0, paddle: 0, crave: false }; this.seats[1].block = this.seats[2].block = true; this.emit('bossWarn'); } return; }
      const B = this.boss, s = this.seats[1]; B.t += dt; const go = (ph) => { B.ph = ph; B.t = 0; this.emit('boss', { ph }); };
      if (B.ph === 'pre') { if (B.t > 2.6 && !this.seats[1].g && !this.seats[2].g) { this.seatX[1] = this.critX != null ? this.critX : 0.5; const q = this.spawn(s, { kind: 'critic', order: BB.Orders.make(this.items, this.encore ? 5 : 4, this.r) }); q.wide = true; go('order'); } return; }
      const q = s.g; if (!q) return;
      if (B.ph === 'order' && q.s === 'wait') { if (!this.god) B.m -= dt * (this.fev > 0 ? 0.3 : 1) * (this.encore ? 1.45 : 1.5); if (B.m <= 0) { B.m = 0; go('end'); this.hearts = 0; } }
      if (B.ph === 'crave' && q.s === 'wait') { if (!this.god) B.cr -= dt; if (B.cr <= 0) { B.m = Math.max(0, B.m - 14); B.paddle = 5; this.emit('craveMiss'); this.next(q, go); } }
      if (B.ph === 'taste' && B.t > 3.2) { const d = Math.round(12 + 16 * B.q); B.m = Math.min(100, B.m + d); B.paddle = B.q > 0.8 ? 10 : B.q > 0.5 ? 9 : B.q > 0.2 ? 8 : 7; this.emit('verdict', { score: B.paddle, d }); B.ph = 'show'; B.t = 0; }
      if (B.ph === 'show' && B.t > 1.5) { if (B.course >= 3) { B.ph = 'end'; B.t = 0; q.s = 'judge'; this.emit('bossWin'); } else { const it = BB.pick(this.items.filter((i) => !IT[i].from && IT[i].t < 4.3), this.r); q.order = BB.Orders.slots([it]); q.s = 'wait'; q.readyT = null; q.t = 0; B.cr = B.crMax = this.encore ? 12 : 14; go('crave'); } }
      if (B.ph === 'end' && B.t > 2.4) this.end(B.m > 0);
    }
    next(q, go) { const B = this.boss, n = Math.min(6, (this.encore ? 5 : 4) + B.course); q.order = BB.Orders.slots(BB.Orders.make(this.items, n, this.r, this.lastOrder)); q.s = 'wait'; q.t = 0; q.readyT = null; go('order'); this.emit('order', { j: 1 }); }
    bossServed(q) { const B = this.boss; if (B.ph === 'crave') { B.m = Math.min(100, B.m + 10); this.score += 80; this.emit('craveHit'); this.next(q, (ph) => { B.ph = ph; B.t = 0; this.emit('boss', { ph }); }); return; } B.course++; B.q = q.ratio; B.ph = 'taste'; B.t = 0; this.score += 150; this.emit('boss', { ph: 'taste' }); }
  }
  const empty = () => ({ s: 'empty', item: null, p: 0, t: 1, tr: 0, n: 1, gold: false, par: false, ask: 0 });
  const endlessItems = (t) => { const L = ['rice', 'tea', 'fish', 'cuke', 'carrot', 'sakura', 'boba', 'tamago', 'wrap', 'corn', 'juice', 'dango', 'sashimi', 'bun']; return L.slice(0, Math.min(L.length, 5 + Math.floor(t / 25))); };
  const endlessDef = () => ({ w: 0, dur: 1e9, seats: 4, items: endlessItems(0), size: [1, 2], kinds: ['normal'], pat: 44, waves: [], script: [['tea'], ['rice', 'cuke'], ['fish', 'carrot']], intro: [], goals: [1000, 3000, 6000] });
  BB.Kitchen = Kitchen;
})(typeof window !== 'undefined' ? window : globalThis);
