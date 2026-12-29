/* combat.js - deterministic run simulation: economy, bench/grid, merging, enemies, projectiles, bosses.
   No DOM and no canvas in here, so it can be run headless for balancing. Presentation listens on sim.bus. */
(function () {
  'use strict';
  const FB = window.FB;
  const { clamp, dist } = FB;
  const HOUSE_D = FB.PATH_LEN, NONE = Object.freeze({}), CUBS = ['dot', 'mochi', 'ink'];

  FB.Sim = class Sim {
    constructor(o) {
      o = o || {};
      this.bus = o.bus || new FB.Bus();
      this.rng = FB.makeRng(o.seed == null ? (Math.random() * 1e9) | 0 : o.seed);
      this.difficulty = FB.DIFFICULTY[o.difficulty] ? o.difficulty : 'normal';
      this.diff = FB.DIFFICULTY[this.difficulty];
      this.meta = o.meta || {};
      this.ng = !!o.ng;                    // NG+ Encore run with per-tier mutators
      this.asc = clamp(o.asc | 0, 0, FB.MAX_ASCENSION); this.ascM = FB.ascensionMods(this.asc); // Ascension level and its summed rules
      this.pity = 0;                       // Lucky Spin gauge, 0..STRATEGY.pityMax
      this.focusBear = null;               // family the wheel leans towards
      this.waveRerolls = 0;                // smart rerolls bought this wave (each costs more)
      this.lastSpin = null;                // what a smart reroll would refresh
      this.synKey = '';
      this.endless = false; this.final = false; this.banked = 0; this.hasteT = 0; this.guard = 0;
      this.relics = [];                    // ids, repeated when stacked
      this.tiles = [];                     // permanent wheel edits [ring, sector, symbol]
      this.draft = null;                   // ids on offer, or null
      this.evoQueue = [];                  // bears waiting for a branch choice
      this.nextId = 1;
      this.time = 0;
      this.wave = clamp(o.wave || 1, 1, 999);
      this.syncTier();
      this.rerolls = this.mods.rerolls;
      this.inBattle = false;
      this.outcome = null;                 // null | 'victory' | 'defeat'
      this.coins = FB.ECON.startCoins + Math.round(this.mods.startCoins);
      this.teaLeaves = 0;
      this.houseMaxHp = this.calcMaxHp();
      this.houseHp = this.houseMaxHp;
      this.benchSize = FB.BENCH_SIZE + this.mods.bench;
      this.bench = new Array(this.benchSize).fill(null);
      this.grid = new Map();               // "col,row" -> bear
      this.enemies = [];
      this.projectiles = [];
      this.queue = [];
      this.waveT = 0;
      this.boss = null;
      this.lastBoss = null;
      this.stats = { spins: 0, merges: 0, summons: 0, kills: 0, damage: 0, jackpots: 0, lost: 0, teapots: 0, spirits: 0 };
      this.wheelResult = null;
      this.jackpot = false;
      this.forced = null;
      this.brew = null;                    // Fresh Brew {bear, t}
      if (this.mods.guest && this.wave === 1) this.toBench(this.makeBear(FB.pickWeighted(this.rng, FB.BEAR_IDS, () => 1), 1), 0);
      this.event = null; this.surprise = null; // secret visitor on stage {kind, t, T, done}, and the one still to come
    }
    get twist() { const m = this.mutator; return (m && m.twist) || NONE; }

    /* ---------- modifiers ---------- */
    recalcMods() {
      const m = (this.mods = FB.emptyMods());
      for (const id of this.relics) { const r = FB.Relics.get(id); if (r) FB.addMods(m, r.mods); }
      for (const id in this.meta) { const u = FB.META_UPGRADES[id]; if (u) FB.addMods(m, u.per, clamp(this.meta[id] | 0, 0, u.max)); }
      const mu = this.mutator; if (mu && mu.mods) FB.addMods(m, mu.mods);
      for (const q of (this.synergies = FB.synergiesOf(this))) if (q.active) FB.addMods(m, q.def.mods);
      m.spinCost += this.ascM.spinCost; m.rerollCost += this.ascM.rerollCost;
    }
    /** Call after anything that can switch a synergy on or off. */
    syncSynergies() {
      this.recalcMods(); const l = this.synergies.filter((q) => q.active), key = l.map((q) => q.def.id).join(), old = this.synKey.split(','); if (key === this.synKey) return;
      this.synKey = key; this.bus.emit('synergy', { active: l.length, fresh: l.filter((q) => !old.includes(q.def.id)).map((q) => q.def) });
    }
    calcMaxHp() { return Math.max(4, FB.ECON.houseHp + this.diff.house + this.ascM.house + Math.round(this.mods.houseHp)); }
    count(id) { let n = 0; for (const r of this.relics) if (r === id) n++; return n; }
    has(id) { return this.relics.includes(id); }
    addRelic(id) {
      const r = FB.Relics.get(id);
      if (!r || this.count(id) >= r.max) return false;
      this.relics.push(id);
      if (r.tile) { for (const e of this.tileEdits(id)) this.tiles.push(e); this.buildRings(); }
      this.syncSynergies();
      const max = this.calcMaxHp(); if (max > this.houseMaxHp) this.houseHp += max - this.houseMaxHp; this.houseMaxHp = max;
      this.bus.emit('relic', { id }); return true;
    }

    /* ---------- NG+ mutators and the wheel table ---------- */
    get mutator() { return this.ng ? FB.MUTATORS[FB.tierOf(this.wave)] : null; }
    /** Call whenever the wave number changes. */
    syncTier() {
      const m = this.mutator, id = m ? m.id : null; this.recalcMods();
      if (id !== this.tierId || !this.rings) { this.tierId = id; this.buildRings(); if (id) this.bus.emit('mutator', { m }); }
    }
    baseRings() { const r = FB.RINGS.map((a) => a.slice()); for (const [i, k, s] of this.tiles) r[i][k] = s; return r; }
    /** Where a wheel tile would land right now; also drives the draft preview. */
    tileEdits(id) {
      const d = FB.Relics.get(id); if (!d || !d.tile) return [];
      const r = this.baseRings(), sym = d.tile; let l = [0, 1, 2];
      if (d.rings === 'one') { const n = r.map((a) => a.filter((s) => s === sym).length); l = [n.indexOf(Math.min(...n))]; }
      return l.map((i) => [i, FB.pickSector(r[i], sym), sym]);
    }
    buildRings() {
      const r = this.baseRings(), m = this.mutator, old = this.rings, changed = [];
      if (m && m.wheel) for (const [i, s] of m.wheel) r[i][FB.pickSector(r[i], s)] = s;
      r.forEach((a, i) => a.forEach((s, k) => { if (old && old[i][k] !== s) changed.push([i, k]); }));
      this.rings = r; this.bus.emit('rings', { rings: r, changed });
    }

    /* ---------- drafting and evolution ---------- */
    chooseDraft(i) {
      const id = this.draft && this.draft[i]; if (!id) return false;
      this.draft = null; this.addRelic(id); this.bus.emit('drafted', { id }); return true;
    }
    skipDraft() { if (!this.draft) return false; this.draft = null; this.earn(FB.ECON.skipCoins, 'skip'); this.bus.emit('drafted', { id: null }); return true; }
    rerollDraft() { if (!this.draft || this.rerolls <= 0) return false; this.rerolls--; this.draft = FB.Relics.roll(this, 3, this.draftLucky); return true; }
    evolve(id, i) {
      const b = this.find(id), e = b && FB.EVOLUTIONS[b.bear][i];
      if (!e || b.star < 3 || b.evo) return false;
      b.evo = e.id; this.evoQueue = this.evoQueue.filter((x) => x !== id); this.bus.emit('evolve', { bear: b, evo: e }); return true;
    }
    /** Leave the wave-20 victory: 'secret' = wave 21, 'endless' = wave 22 and beyond. */
    continueRun(kind) {
      if (this.outcome !== 'victory') return false;
      this.outcome = null; this.final = false; this.endless = kind === 'endless'; this.wave = this.endless ? 22 : FB.SECRET_WAVE;
      this.houseHp = Math.min(this.houseMaxHp, this.houseHp + 5); this.syncTier(); this.draftLucky = true; this.draft = FB.Relics.roll(this, 3, true);
      return true;
    }

    /* ---------- lookup ---------- */
    bears() { return this.bench.filter(Boolean).concat([...this.grid.values()]); }
    find(id) { return this.bears().find((b) => b.id === id) || null; }
    at(col, row) { return this.grid.get(col + ',' + row) || null; }
    validCell(col, row) { return Number.isInteger(col) && Number.isInteger(row) && col >= 0 && row >= 0 && col < FB.COLS && row < FB.ROWS; }
    freeBench() { return this.bench.indexOf(null); }
    /** The bears try harder when the tea house is hurt: +2.5% damage per missing heart, up to +40%. */
    get courage() { return Math.min(0.4, Math.max(0, this.houseMaxHp - this.houseHp) * 0.025); }
    bondCount() { return new Set([...this.grid.values()].map((b) => b.bear)).size; }

    /** How many bears may stand on the courtyard at once; grows as the run goes on. */
    get deployCap() { return FB.deployCap(this.wave) + (this.mods.cap || 0); }

    makeBear(type, star) {
      return { id: this.nextId++, bear: type, star: clamp(star || 1, 1, FB.MAX_STAR), slot: -1, col: -1, row: -1, evo: null, cd: 0.3, wind: 0, stun: 0, buff: 0, target: 0, dealt: 0 };
    }
    detach(b) {
      if (b.slot >= 0) { this.bench[b.slot] = null; b.slot = -1; }
      if (b.col >= 0) { this.grid.delete(b.col + ',' + b.row); b.col = b.row = -1; if (this.relics.length) this.syncSynergies(); }
    }
    toBench(b, slot) {
      this.detach(b); this.bench[slot] = b; b.slot = slot; b.wind = 0; b.buff = 0; b.stun = 0;
    }
    toGrid(b, col, row) {
      this.detach(b); this.grid.set(col + ',' + row, b); b.col = col; b.row = row;
      const p = FB.cellPos(col, row); b.x = p.x; b.y = p.y; b.cd = 0.45; b.wind = 0; if (this.relics.length) this.syncSynergies();
    }

    /** Final combat stats of a bear, including stars, relics, evolution, Dot buff and Family Bond. */
    statsOf(b) {
      const s = FB.BEARS[b.bear], S = FB.STAR, n = b.star;
      let m = this.mods, ev = NONE;
      if (b.evo) { ev = FB.EVOLUTIONS[b.bear].find((x) => x.id === b.evo) || NONE; if (ev.mods) m = FB.addMods(Object.assign({}, m), ev.mods); }
      const mul = ev.mul || NONE, au = b.col >= 0 ? this.aura || this.calcAura() : NONE, team = CUBS.includes(b.bear) ? au.trio : au.folks;
      return {
        ev,
        dmg: s.dmg * S.dmg[n] * (mul.dmg || 1) * (1 + m.dmg + (au.bond || 0) + (team || 0) + this.courage),
        cd: (s.cd * S.cd[n] * (mul.cd || 1)) / (1 + m.atkSpeed + b.buff + (this.hasteT > 0 ? 0.35 : 0) + (this.brew && this.brew.bear === b.bear ? FB.ECON.brewSpeed : 0)),
        range: (s.range + S.range[n]) * (1 + m.range),
        splash: ev.cleave ? ev.cleave * (1 + m.splash) : s.splash ? (s.splash + S.range[n] * 0.8) * (mul.splash || 1) * (1 + m.splash) : 0,
        crit: (s.crit ? s.crit + m.crit + (n - 1) * 0.07 : 0) + m.allCrit,
        critMul: (s.critMul || 2) + m.critMul,
        slow: s.slow ? s.slow + S.slow[n] + m.slow : 0,
        buff: s.buff ? s.buff + S.buff[n] + m.buff : 0,
        buffR: s.buffR ? s.buffR + S.buffR[n] + (ev.buffR || 0) : 0,
      };
    }
    /** Team-wide bonuses that depend on who is standing on the courtyard. */
    calcAura() {
      const on = new Set([...this.grid.values()].map((b) => b.bear));
      return { bond: FB.BOND[on.size] * (this.has('feast') ? 1.6 : 1) * (1 + this.mods.bond), trio: this.has('trio') && CUBS.every((x) => on.has(x)) ? 0.3 : 0, folks: this.has('folks') && on.has('pop') && on.has('bao') ? 0.3 : 0 };
    }

    /* ---------- wheel economy ---------- */
    get spinCost() {
      const e = FB.ECON;
      return Math.max(1, Math.round(Math.min(e.spinMax, e.spinBase + this.stats.spins * e.spinGrow) * (1 + this.mods.spinCost + (this.focusBear ? FB.STRATEGY.focusFee : 0))));
    }
    canSpin() { return !this.outcome && this.coins >= this.spinCost && this.freeBench() >= 0; }
    /** Pays for a spin and rolls the three rings. Rewards are granted by settleSpin once the wheel stops. */
    beginSpin() {
      if (!this.canSpin()) return null;
      const cost = this.spinCost;
      this.coins -= cost; this.stats.spins++;
      const lucky = !this.forced && this.pity >= FB.STRATEGY.pityMax, result = this.forced || (lucky ? this.luckyRings() : this.rollRings());
      this.forced = null; if (lucky) this.pity = 0;
      this.pending = { result, cost, lucky }; this.lastSpin = null;
      this.wheelResult = null; this.jackpot = false;
      this.bus.emit('spin', { cost, result });
      return result;
    }
    /* ---------- wheel control: focus, lucky spins, smart rerolls ---------- */
    get focusWeight() { return FB.STRATEGY.focusWeight * (1 + this.mods.focus); }
    setFocus(id) { if (id != null && !FB.BEARS[id]) return false; this.focusBear = id === this.focusBear ? null : id || null; this.bus.emit('focus', { bear: this.focusBear }); return true; }
    rollRings() { const f = this.focusBear, w = this.focusWeight; return f ? this.rings.map((r) => FB.pickWeighted(this.rng, r, (s) => (s === f ? w : 1))) : FB.rollRings(this.rng, this.rings); }
    /** Copies of a family still waiting for a partner; decides what a lucky or smart spin aims for. */
    wants(id) { let n = 0; for (const b of this.bears()) if (b.bear === id && b.star < 3) n += b.star; return n; }
    /** A guaranteed match for the focused family, or else the one that helps the team most. */
    luckyRings() {
      const out = this.rollRings(), fits = (id) => this.rings.map((r, i) => (r.includes(id) ? i : -1)).filter((i) => i >= 0), l = FB.BEAR_IDS.filter((id) => fits(id).length >= 2); if (!l.length) return out;
      const f = this.focusBear, id = f && l.includes(f) ? f : l.reduce((a, b) => (this.wants(b) > this.wants(a) ? b : a)), at = fits(id), n = this.mods.promise ? 3 : 2;
      const skip = at.length > n ? at[(this.rng() * at.length) | 0] : -1; for (const i of at) if (i !== skip) out[i] = id; return out;
    }
    /** Which bear a smart reroll keeps, and which rings hold it. */
    rerollPlan() {
      const p = this.lastSpin; if (!p) return null; const seen = [...new Set(p.result.filter((s) => FB.BEARS[s]))]; let id = p.bear;
      if (p.matches < 2 && seen.length) id = this.focusBear && seen.includes(this.focusBear) ? this.focusBear : seen.reduce((a, b) => (this.wants(b) > this.wants(a) ? b : a));
      return { bear: id, keep: p.result.map((s) => s === id || s === 'lotus') };
    }
    get rerollCost() { const e = FB.ECON, S = FB.STRATEGY, base = Math.min(e.spinMax, e.spinBase + this.stats.spins * e.spinGrow); return Math.max(1, Math.round(base * (S.rerollBase + S.rerollGrow * this.waveRerolls) * Math.max(0.2, 1 + this.mods.rerollCost))); }
    /** '' when a smart reroll is possible, otherwise why not: 'none' | 'best' | 'used' | 'coins'. */
    get rerollBlock() {
      const p = this.lastSpin; if (!p || this.pending || this.outcome) return 'none'; if (p.matches >= 3) return 'best';
      if (!p.bears.length || !p.bears.every((b) => this.find(b.id) === b && b.star === p.star)) return 'used'; return this.coins < this.rerollCost ? 'coins' : '';
    }
    /** Keeps the useful rings of the last spin and rolls the others again; the cub from that spin goes back on the wheel. */
    beginReroll() {
      if (this.rerollBlock) return null; const p = this.lastSpin, plan = this.rerollPlan(), cost = this.rerollCost, f = this.focusBear, w = this.focusWeight;
      this.coins -= cost; this.waveRerolls++; this.stats.rerolls = (this.stats.rerolls || 0) + 1; const at = p.bears.map((b) => ({ id: b.id, bear: b.bear, slot: b.slot, col: b.col, x: b.x, y: b.y })); for (const b of p.bears) this.detach(b);
      const result = p.result.map((s, i) => (plan.keep[i] ? s : FB.pickWeighted(this.rng, this.rings[i].filter((q) => q !== s), (q) => (q === f ? w : 1)))); // never the same wedge twice
      this.pending = { result, cost, reroll: true, was: p.matches }; this.lastSpin = null; this.wheelResult = null; this.jackpot = false;
      this.bus.emit('reroll', { cost, result, keep: plan.keep, bears: at }); return { result, keep: plan.keep };
    }
    fillPity(n) { const max = FB.STRATEGY.pityMax, was = this.pity; this.pity = Math.min(max, this.pity + n * (1 + this.mods.pity)); if (was < max && this.pity >= max) this.bus.emit('pityFull', {}); }
    /** Chance of a match and of each family, by walking all 512 wheel outcomes. */
    odds() {
      const f = this.focusBear, w = this.focusWeight, W = this.rings.map((r) => { const t = r.reduce((a, s) => a + (s === f ? w : 1), 0), m = {}; for (const s of r) m[s] = (m[s] || 0) + (s === f ? w : 1) / t; return m; }), out = { match: 0, triple: 0, bear: {} };
      for (const a in W[0]) for (const b in W[1]) for (const c in W[2]) { const p = W[0][a] * W[1][b] * W[2][c], j = FB.judgeRings([a, b, c], () => 0); if (j.matches >= 2) out.match += p; if (j.matches >= 3) out.triple += p; out.bear[j.bear] = (out.bear[j.bear] || 0) + p; }
      return out;
    }
    settleSpin() {
      const p = this.pending;
      if (!p) return null;
      this.pending = null;
      const r = FB.judgeRings(p.result, this.rng);
      this.wheelResult = p.result.slice();
      this.jackpot = r.matches >= 2;
      if (this.jackpot) this.stats.jackpots++;
      const mu = this.mutator, pay = Math.round(p.cost * FB.ECON.coinWedge[r.coins]) + (this.jackpot && mu && mu.jackpotPay ? mu.jackpotPay : 0);
      if (this.has('party')) { this.hasteT = Math.max(this.hasteT, 6); this.bus.emit('haste', {}); }
      if (this.jackpot) { this.brew = { bear: r.bear, t: FB.ECON.brewSec }; this.bus.emit('brew', { bear: r.bear }); if (this.twist.petals) { this.hasteT = Math.max(this.hasteT, this.twist.petals); this.bus.emit('haste', { petals: true }); } }
      if (r.cups && this.twist.cupHeal) this.mend(this.twist.cupHeal);
      if (pay) this.earn(pay, 'wheel');
      const made = [];
      for (let i = 0; i < r.copies; i++) { const b = this.summon(r.bear, r.star); if (b) made.push(b); }
      const out = { result: p.result, matches: r.matches, cups: r.cups, bear: r.bear, star: r.star, bears: made, pay, reroll: !!p.reroll, was: p.was || 0, lucky: !!p.lucky };
      this.lastSpin = { result: p.result, bear: r.bear, star: r.star, matches: r.matches, bears: made.length === r.copies ? made : [] };
      if (r.matches < 2) this.fillPity(p.reroll ? FB.STRATEGY.pityReroll : 1);
      if (r.matches >= 3) { this.stats.teapots++; this.hasteT = Math.max(this.hasteT, FB.ECON.teapotHaste); this.earn(FB.ECON.teapotCoins, 'wheel'); this.mend(FB.ECON.teapotHeal); this.bus.emit('goldenTeapot', { bear: r.bear }); }
      this.bus.emit('spinEnd', out);
      return out;
    }
    /** Heal the tea house, never past its maximum. */
    mend(n) { n = Math.min(n, this.houseMaxHp - this.houseHp); if (n > 0 && !this.outcome) { this.houseHp += n; this.bus.emit('houseHeal', { n }); } }

    /* ---------- secret surprises ---------- */
    beginEvent(kind) {
      const d = FB.SURPRISES[kind]; if (!d || !this.inBattle) return false;
      this.endEvent(); this.event = { kind, t: 0, T: d.T, done: false }; this.bus.emit('surprise', { kind });
      if (kind === 'petals') { this.hasteT = Math.max(this.hasteT, d.T); this.event.done = true; }
      return true;
    }
    stepEvent(dt) {
      const e = this.event, d = FB.SURPRISES[e.kind]; e.t += dt;
      if (!e.done && d.hit && e.t >= d.hit) this.eventPay(e, d);
      if (e.t >= e.T) this.endEvent();
    }
    eventPay(e, d) {
      e.done = true;
      if (e.kind === 'koi') { for (const x of this.enemies) if (!x.dead) { x.slow = Math.max(x.slow, d.slow); x.slowT = Math.max(x.slowT, d.slowT); } this.bus.emit('splash', {}); }
      else if (e.kind === 'tortoise') this.mend(d.heal);
      else if (e.kind === 'spirit') { const p = this.spiritPos(); this.earn(d.tip, 'spirit', p.x, p.y); }
    }
    /** Leaves the stage; a visitor who has not paid yet does so on the way out, so a fast win never costs the gift. */
    endEvent() { const e = this.event; if (!e) return; if (!e.done) this.eventPay(e, FB.SURPRISES[e.kind]); this.event = null; }
    /** World position of the wandering spirit: a slow bob along the open strip beside the first row. */
    spiritPos() { const e = this.event, k = e ? e.t / e.T : 0; return { x: 2.4 + k * 6.8, y: 0.62 + Math.sin(k * 15) * 0.16 }; }
    catchSpirit() {
      const e = this.event; if (!e || e.kind !== 'spirit' || e.done) return false;
      const p = this.spiritPos(); e.done = true; this.stats.spirits++; this.bus.emit('spiritCaught', p); this.earn(FB.SURPRISES.spirit.tap, 'spirit', p.x, p.y); this.event = null; return true;
    }
    /** Bench first; overflow lands on a free tile, and if even that is full it becomes coins. */
    summon(type, star) {
      const b = this.makeBear(type, star), slot = this.freeBench();
      this.stats.summons++;
      if (slot >= 0) this.toBench(b, slot);
      else {
        const free = [];
        for (let c = 0; c < FB.COLS; c++) for (let r = 0; r < FB.ROWS; r++) if (!this.at(c, r)) free.push([c, r]);
        if (!free.length || this.grid.size >= this.deployCap) { this.earn(FB.ECON.sell[b.star], 'overflow'); return null; }
        const f = free[(this.rng() * free.length) | 0]; this.toGrid(b, f[0], f[1]);
      }
      this.bus.emit('summon', { bear: b });
      return b;
    }
    earn(n, why, x, y) { n = Math.round(n); if (n) { this.coins += n; this.bus.emit('coin', { n, why, x, y }); } }

    /* ---------- board actions ---------- */
    canMerge(a, b) { return !!a && !!b && a !== b && a.bear === b.bear && a.star === b.star && a.star < FB.MAX_STAR; }
    merge(idA, idB) {
      const a = this.find(idA), b = this.find(idB);
      if (!this.canMerge(a, b)) return false;
      const from = { slot: a.slot, col: a.col, row: a.row };
      this.detach(a);
      b.star++; b.cd = 0.5; b.wind = 0; b.dealt += a.dealt;
      this.stats.merges++;
      this.bus.emit('merge', { bear: b, from, eaten: a, star: b.star });
      if (this.has('needle')) this.earn(6, 'merge', b.x, b.y);
      if (this.mods.mergeLuck > 0 && this.freeBench() >= 0 && this.rng() < this.mods.mergeLuck) { const cub = this.summon(b.bear, 1); if (cub) this.bus.emit('luckyHug', { bear: cub }); }
      if (b.star === 3) { this.evoQueue.push(b.id); this.bus.emit('evolutionReady', { bear: b, options: FB.EVOLUTIONS[b.bear] }); }
      return true;
    }
    /** Move/merge/swap a bear onto a tile. */
    moveToCell(id, col, row) {
      const a = this.find(id);
      if (!a || !this.validCell(col, row)) return false;
      const b = this.at(col, row);
      if (b === a) return false;
      if (b) {
        if (this.canMerge(a, b)) return this.merge(a.id, b.id);
        const s = a.slot, c = a.col, r = a.row;
        this.detach(a); this.detach(b);
        if (s >= 0) this.toBench(b, s); else this.toGrid(b, c, r);
        this.toGrid(a, col, row);
        this.bus.emit('place', { bear: b });
      } else {
        if (a.slot >= 0 && this.grid.size >= this.deployCap) { this.bus.emit('capFull', { bear: a }); return false; }
        this.toGrid(a, col, row);
      }
      this.bus.emit('place', { bear: a });
      return true;
    }
    moveToBench(id, slot) {
      const a = this.find(id);
      if (!a || slot < 0 || slot >= this.benchSize) return false;
      const b = this.bench[slot];
      if (a === b) return false;
      if (b) {
        if (this.canMerge(a, b)) return this.merge(a.id, b.id);
        const s = a.slot, c = a.col, r = a.row;
        this.detach(a); this.detach(b);
        if (s >= 0) this.toBench(b, s); else this.toGrid(b, c, r);
      }
      this.toBench(a, slot);
      this.bus.emit('place', { bear: a, bench: true });
      return true;
    }
    sell(id) {
      const b = this.find(id);
      if (!b) return false;
      const at = { slot: b.slot, col: b.col, row: b.row };
      this.detach(b);
      this.bus.emit('sell', { bear: b, at });
      this.earn(FB.ECON.sell[b.star], 'sell');
      return true;
    }

    /* ---------- waves ---------- */
    startWave() {
      if (this.inBattle || this.outcome) return false;
      this.inBattle = true; this.waveT = 0; this.lastBoss = null; this.draft = null; this.guard = this.has('daruma') ? 1 : 0;
      this.queue = FB.buildSpawns(this.wave); this.event = null; this.surprise = FB.surpriseFor(this.wave);
      this.bus.emit('waveStart', { wave: this.wave, boss: FB.waveDef(this.wave).boss || null });
      return true;
    }
    gotoWave(n) {
      this.wave = clamp(n | 0, 1, 999); this.endless = this.wave > FB.SECRET_WAVE; this.final = false; this.draft = null; this.syncTier();
      this.enemies.length = this.projectiles.length = this.queue.length = 0;
      this.boss = null; this.lastBoss = null; this.inBattle = false; this.outcome = null; this.lastSpin = null; this.waveRerolls = 0; this.event = this.surprise = this.brew = null; this.hasteT = 0;
      if (this.houseHp <= 0) this.houseHp = this.houseMaxHp;
    }
    clearWave() {
      const e = FB.ECON, interest = Math.min(e.interestMax + this.mods.interest, Math.floor(this.coins / e.interestPer));
      const base = Math.round((e.waveBase + this.wave * e.wavePer) * (1 + this.mods.coins) * this.diff.coins * (1 + this.ascM.wave));
      const boss = !!FB.waveDef(this.wave).boss, leaves = Math.round((1 + (boss ? 4 + Math.round(this.mods.bounty * 4) : 0)) * (1 + this.asc * FB.ASC_LEAVES) * this.diff.leaves * (1 + this.mods.leaves) * (this.ng ? FB.NG.leaves : 1));
      this.inBattle = false; this.projectiles.length = 0; this.waveRerolls = 0;
      this.teaLeaves += leaves; this.endEvent(); this.surprise = null; this.hasteT = 0; this.brew = null;
      this.earn(base + interest, 'wave');
      const cleared = this.wave;
      let heal = 0;
      for (const b of this.grid.values()) { b.stun = 0; b.wind = 0; const ev = b.evo && FB.evoById(b.evo); if (ev && ev.heal) heal += ev.heal; }
      heal = Math.min(heal, 2); if (cleared <= 5 && this.difficulty === 'normal') heal += e.earlyMend; // newcomers get their breath back
      heal = Math.min(heal, this.houseMaxHp - this.houseHp); if (heal > 0) { this.houseHp += heal; this.bus.emit('houseHeal', { n: heal }); }
      if (cleared === FB.MAX_WAVE || cleared === FB.SECRET_WAVE) { this.outcome = 'victory'; this.final = cleared === FB.SECRET_WAVE; this.bus.emit('waveClear', { wave: cleared, base, interest }); this.bus.emit('victory', { final: this.final }); return; }
      this.wave++; this.draftLucky = boss; this.draft = FB.Relics.roll(this, 3, boss);
      this.bus.emit('waveClear', { wave: cleared, base, interest });
      this.syncTier();
    }

    spawn(type, d, o) {
      const s = FB.ENEMIES[type], w = FB.waveDef(this.wave);
      const hp = Math.round((s.boss ? w.bossHp || s.hp * 3 : s.hp * w.hp) * this.diff.hp * (this.ng ? FB.NG.hp : 1) * (1 + this.ascM.hp) * (s.boss ? 1 + this.ascM.bossHp : 1)), mu = this.mutator;
      const e = {
        id: this.nextId++, type, hp, maxHp: hp, d: d || 0, speed: s.speed * (w.pace || 1) * this.diff.speed * (1 + this.ascM.speed) * (s.boss ? 1 + this.ascM.bossSpeed : 1) * ((mu && mu.enemySpeed) || 1), lane: s.boss ? 0 : (this.rng() - 0.5) * 0.42,
        x: 0, y: 0, dx: 0, dy: 1, fly: s.fly || 0, armor: (s.armor || 0) * (s.boss ? 1 : Math.sqrt(w.hp)), slow: 0, slowT: 0, stun: 0, hitT: 9, t: this.rng() * 5,
        boss: !!s.boss, size: s.size, shield: 0, shieldMax: 0, phase: 1, haste: 0, hidden: 0, cd: s.healCd || 0, act: 5, cast: 0, sit: 0, dizzy: 0,
      };
      Object.assign(e, o);
      this.place(e);
      this.enemies.push(e);
      if (e.boss) { this.boss = e; this.bus.emit('bossSpawn', { e }); }
      return e;
    }
    place(e) {
      FB.pathAt(e.d, e);
      e.x += -e.dy * e.lane; e.y += e.dx * e.lane;
    }

    /* ---------- damage ---------- */
    hurt(e, dmg, o) {
      if (e.dead) return 0;
      o = o || {};
      const s = FB.ENEMIES[e.type];
      if (e.hidden > 0 && !o.force) { return 0; }
      if (s.dodge && !o.area && !o.force && !o.sure && e.slowT <= 0 && this.rng() < s.dodge) { this.bus.emit('miss', { e }); return 0; }
      if (!o.force) dmg *= (e.boss ? 1 + this.mods.bossDmg : 1) * (e.slowT > 0 ? 1 + this.mods.chilledDmg : 1) * (e.dizzy > 0 ? 1.4 : 1);
      if (e.armor && !o.force && !o.pierce) dmg = Math.max(dmg * 0.25, dmg - e.armor);
      let left = dmg;
      if (e.shield > 0) {
        const q = Math.min(e.shield, left); e.shield -= q; left -= q;
        if (e.shield <= 0) this.bus.emit('shieldBreak', { e });
      }
      const real = Math.min(e.hp, left);
      e.hp -= left; e.hitT = 0;
      this.stats.damage += real + (dmg - left);
      if (o.src) o.src.dealt += real;
      if (o.crit && !e.boss && this.twist.bonk) e.stun = Math.max(e.stun, this.twist.bonk);
      this.bus.emit('hit', { e, dmg, crit: !!o.crit, kind: o.kind, shield: left < dmg });
      if (e.hp <= 0) { this.kill(e); if (o.royal && this.twist.royalCoin) this.earn(this.twist.royalCoin, 'kill', e.x, e.y); }
      return dmg;
    }
    kill(e) {
      if (e.dead) return;
      e.dead = true; e.hp = 0;
      const s = FB.ENEMIES[e.type];
      this.stats.kills++;
      this.bus.emit('kill', { e });
      this.earn(s.coin * (1 + this.mods.coins) * this.diff.coins * (e.boss ? 1 + this.mods.bounty : 1), 'kill', e.x, e.y);
      if (s.split) for (let i = 0; i < s.split[1]; i++) this.spawn(s.split[0], Math.max(0, e.d - 0.12 + i * 0.3), { lane: i % 2 ? 0.2 : -0.2 });
      if (this.has('steam') && !e.boss && !this.bursting) { this.bursting = true; this.bus.emit('boom', { e }); this.area(e.x, e.y, 0.95, (x) => this.hurt(x, e.maxHp * 0.14, { area: true, kind: 'steam' })); this.bursting = false; }
      if (e.boss) { this.bossGone(e, true); }
    }
    bossGone(e, killed) {
      this.lastBoss = { type: e.type, hp: Math.max(0, e.hp), maxHp: e.maxHp, phase: e.phase, defeated: killed };
      this.boss = null;
      if (killed) {
        this.bus.emit('bossDown', { type: e.type, e });
        for (const x of this.enemies) if (!x.dead && x.minion) this.hurt(x, 1e9, { force: true });
      }
    }
    leak(e) {
      const s = FB.ENEMIES[e.type];
      e.dead = true;
      if (this.guard > 0 && !e.boss) { this.guard--; this.bus.emit('guard', { e }); return; }
      this.stats.lost += Math.min(this.houseHp, s.dmg);
      this.houseHp = Math.max(0, this.houseHp - s.dmg);
      this.bus.emit('leak', { e, dmg: s.dmg });
      if (e.boss && this.houseHp > 0) { // a boss is shooed back to the gate for another lap instead of slipping away
        e.dead = false; e.d = 0; e.haste = e.cast = 0; e.onCast = null; e.aim = null; e.act = 4; this.bus.emit('bossBack', { e }); return;
      }
      if (e.boss) this.bossGone(e, false);
      if (this.houseHp <= 0) { this.outcome = 'defeat'; this.inBattle = false; this.queue.length = 0; this.bus.emit('defeat', {}); }
    }
    area(x, y, r, fn) {
      for (const e of this.enemies.slice()) if (!e.dead && e.hidden <= 0 && dist(e.x, e.y, x, y) <= r + (e.boss ? 0.35 : 0.12)) fn(e);
    }

    /* ---------- step ---------- */
    step(dt) {
      this.time += dt;
      if (!this.inBattle) return;
      this.waveT += dt; if (this.hasteT > 0) this.hasteT -= dt; if (this.brew && (this.brew.t -= dt) <= 0) this.brew = null;
      if (this.surprise && this.waveT >= this.surprise.at) { const k = this.surprise.kind; this.surprise = null; this.beginEvent(k); }
      if (this.event) this.stepEvent(dt);
      while (this.queue.length && this.queue[0].t <= this.waveT) this.spawn(this.queue.shift().type, 0);
      this.stepEnemies(dt);
      if (this.outcome) return;
      this.stepBears(dt);
      this.stepProjectiles(dt);
      if (this.enemies.some((e) => e.dead)) this.enemies = this.enemies.filter((e) => !e.dead);
      if (!this.queue.length && !this.enemies.length) this.clearWave();
    }

    stepEnemies(dt) {
      for (const e of this.enemies.slice()) {
        if (e.dead) continue;
        e.t += dt; e.hitT += dt;
        if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slow = 0; }
        if (e.haste > 0) e.haste -= dt;
        if (e.hidden > 0) { e.hidden -= dt; }
        const s = FB.ENEMIES[e.type];
        if (e.boss) this.bossAI(e, dt);
        else if (s.heal) {
          e.cd -= dt;
          if (e.cd <= 0) {
            e.cd = s.healCd; let any = false;
            for (const x of this.enemies) if (!x.dead && x !== e && x.hp < x.maxHp && dist(x.x, x.y, e.x, e.y) < s.healR) { x.hp = Math.min(x.maxHp, x.hp + Math.max(6, x.maxHp * s.heal * (x.boss ? 0.15 : 1))); any = true; this.bus.emit('heal', { e: x }); }
            if (any) this.bus.emit('chime', { e });
          }
        }
        if (e.stun > 0 && (e.held = (e.held || 0) + dt) < 8) { e.stun -= dt; this.place(e); continue; } // after 8 s in total a foe shrugs stuns off, so nobody can be held for ever
        if (e.cast > 0 || e.hidden > 0 || e.sit > 0) { this.place(e); continue; }
        const slow = e.boss ? e.slow * 0.45 : e.slow;
        e.d += e.speed * (1 - slow) * (e.haste > 0 ? e.hasteMul || 2 : 1) * dt;
        if (e.d >= HOUSE_D) { this.leak(e); if (this.outcome) return; continue; }
        this.place(e);
      }
    }

    minions(e, type, n) {
      for (let i = 0; i < n; i++) this.spawn(type, clamp(e.d - 0.5 - i * 0.45, 0, HOUSE_D - 1), { minion: true });
      this.bus.emit('bossSummon', { e });
    }
    stunBears(e, r, t) {
      for (const b of this.grid.values()) if (dist(b.x, b.y, e.x, e.y) < r) { b.stun = Math.max(b.stun, t); b.wind = 0; this.bus.emit('stun', { bear: b }); }
    }
    phaseTo(e, n) { e.phase = n; this.bus.emit('bossPhase', { e, phase: n }); }

    /** Each boss has a clearly different rhythm. */
    bossAI(e, dt) {
      const f = e.hp / e.maxHp;
      if (e.cast > 0) { e.cast -= dt; if (e.cast <= 0 && e.onCast) { const fn = e.onCast; e.onCast = null; fn(); } return; }
      if (e.dizzy > 0) { e.dizzy -= dt; return; }
      e.act -= dt;
      switch (e.type) {
        case 'teamaster': { // holds a tea ceremony at each quarter: break the steam ward in time or he drinks and heals
          if (e.sit > 0) {
            e.sit -= dt;
            if (e.shield <= 0) { e.sit = 0; e.dizzy = e.stun = 3.2; this.bus.emit('bossDizzy', { e }); }
            else if (e.sit <= 0) { e.shield = 0; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.06); this.bus.emit('bossDrink', { e }); }
            break;
          }
          const next = [0, 0.75, 0.5, 0.25][e.phase];
          if (next && f < next) {
            this.phaseTo(e, e.phase + 1); e.cast = 1; e.castKind = 'brew'; this.bus.emit('bossCast', { e, kind: 'brew' });
            e.onCast = () => { e.shield = e.shieldMax = Math.round(e.maxHp * 0.075); e.sit = 7; e.act = 4; this.bus.emit('shieldUp', { e }); this.minions(e, 'wisp', 2 + e.phase); if (e.phase === 4) e.speed *= 1.25; };
          } else if (e.act <= 0) { // pours scalding steam over the busiest corner of the courtyard
            let aim = null, top = -1; const l = [...this.grid.values()];
            for (const b of l) { const n = l.filter((q) => dist(q.x, q.y, b.x, b.y) < 1.45).length + this.rng() * 0.9; if (n > top) { top = n; aim = b; } }
            e.act = 7 - e.phase * 0.5; if (!aim) break;
            const z = { x: aim.x, y: aim.y, r: 1.45 }; e.aim = z; e.cast = 1.4; e.castKind = 'pour'; this.bus.emit('bossCast', { e, kind: 'pour' });
            e.onCast = () => { e.aim = null; this.stunBears(z, z.r, 1.9); this.bus.emit('steam', { e: Object.assign({ size: 1, fly: 0 }, z), r: z.r }); };
          }
          break;
        }
        case 'tanuki': // winds its key, then dashes; halfway it drums up dust helpers
          if (e.phase === 1 && f < 0.5) { this.phaseTo(e, 2); this.minions(e, 'dust', 6); e.act = 0.8; }
          if (e.act <= 0) {
            e.act = e.phase === 2 ? 5 : 7;
            e.cast = 1.1; e.castKind = 'wind'; this.bus.emit('bossCast', { e, kind: 'wind' });
            e.onCast = () => { e.haste = 1.7; e.hasteMul = 2.6; this.bus.emit('bossDash', { e }); };
          }
          break;
        case 'dragon': { // lights lantern wards (shield) twice; while warded it calls kites
          const next = e.phase === 1 ? 0.7 : e.phase === 2 ? 0.35 : -1;
          if (f < next) {
            this.phaseTo(e, e.phase + 1);
            e.cast = 0.9; e.castKind = 'ward'; this.bus.emit('bossCast', { e, kind: 'ward' });
            e.onCast = () => { e.shield = e.shieldMax = Math.round(e.maxHp * 0.13); this.bus.emit('shieldUp', { e }); this.minions(e, 'kite', 4); };
          } else if (e.act <= 0) { e.act = 6.5; e.haste = 1.4; e.hasteMul = 1.8; this.bus.emit('bossDash', { e }); }
          break;
        }
        case 'golem': // vents steam that stuns nearby bears; at half HP the lid blows off: no armour, but fast
          if (e.phase === 1 && f < 0.5) { this.phaseTo(e, 2); e.armor = 0; e.speed *= 1.55; e.act = Math.min(e.act, 1.2); }
          if (e.act <= 0) {
            e.act = e.phase === 2 ? 6.5 : 8;
            e.cast = 1.2; e.castKind = 'steam'; this.bus.emit('bossCast', { e, kind: 'steam' });
            e.onCast = () => { this.stunBears(e, 2.35, 2.1); this.bus.emit('steam', { e, r: 2.35 }); };
          }
          break;
        case 'shogun': { // vanishes and blinks forward at each quarter, leaving shadow ninjas; last quarter adds a shield
          const next = [0, 0.75, 0.5, 0.25][e.phase];
          if (next && f < next) {
            this.phaseTo(e, e.phase + 1);
            e.hidden = 0.9; this.bus.emit('blinkOut', { e });
            this.minions(e, 'mouse', 3 + e.phase);
            e.d = Math.min(e.d + 3, HOUSE_D - 3.5); this.place(e);
            this.bus.emit('blinkIn', { e });
            if (e.phase === 4) { e.shield = e.shieldMax = Math.round(e.maxHp * 0.1); e.speed *= 1.2; this.bus.emit('shieldUp', { e }); }
          } else if (e.act <= 0) {
            e.act = 7;
            e.cast = 0.8; e.castKind = 'slash'; this.bus.emit('bossCast', { e, kind: 'slash' });
            e.onCast = () => { this.stunBears(e, 1.9, 1.3); this.bus.emit('shogunSlash', { e, r: 1.9 }); };
          }
          break;
        }
      }
    }

    targetFor(b, st, not) {
      const s = FB.BEARS[b.bear], air = s.air || st.ev.air;
      let best = null, score = -1;
      for (const e of this.enemies) {
        if (e.dead || e.hidden > 0 || e.d < 0.35) continue;
        if ((!air && e.fly) || (not && not.includes(e))) continue;
        if (dist(b.x, b.y, e.x, e.y) > st.range + (e.boss ? 0.3 : 0)) continue;
        // Furthest along the path first. Mochi prefers enemies that are not chilled yet.
        const v = e.d + (b.bear === 'mochi' && e.slowT <= 0 ? 6 : 0);
        if (v > score) { score = v; best = e; }
      }
      return best;
    }

    stepBears(dt) {
      const all = [...this.grid.values()]; this.aura = this.calcAura();
      for (const b of all) b.buff = 0;
      for (const d of all) if (d.bear === 'dot' && d.stun <= 0) {
        const st = this.statsOf(d);
        for (const b of all) if (b !== d && dist(b.x, b.y, d.x, d.y) <= st.buffR) { b.buff = Math.max(b.buff, st.buff); if (st.ev.cleanse && b.stun > 0) b.stun -= dt * 2; } // strongest Dot only
      }
      for (const b of all) {
        if (b.stun > 0) { b.stun -= dt; continue; }
        b.cd -= dt;
        const st = this.statsOf(b);
        if (b.wind > 0) {
          b.wind -= dt;
          if (b.wind <= 0) {
            let t = this.enemies.find((e) => e.id === b.target && !e.dead && e.hidden <= 0);
            if (!t) t = this.targetFor(b, st);
            if (t) this.fire(b, st, t); else b.cd = 0.1;
          }
        } else if (b.cd <= 0) {
          const t = this.targetFor(b, st);
          if (t) {
            b.target = t.id; b.cd = st.cd; b.wind = Math.min(FB.BEARS[b.bear].wind, st.cd * 0.5);
            this.bus.emit('attack', { bear: b, target: t, wind: b.wind, cd: st.cd });
          }
        }
      }
      this.aura = null;
    }

    fire(b, st, t) {
      const s = FB.BEARS[b.bear], ev = st.ev, mu = this.mutator;
      b.hits = (b.hits || 0) + 1;
      const royal = !!(mu && mu.royal && b.hits % mu.royal === 0), crit = royal || (st.crit > 0 && this.rng() < st.crit), dmg = st.dmg * (crit ? st.critMul : 1);
      this.bus.emit('fire', { bear: b, target: t, st, royal });
      const chill = (e) => { if (st.slow) { e.slow = Math.max(e.slow, st.slow); e.slowT = Math.max(e.slowT, s.slowT); } };
      if (s.proj === 'slam') {
        const hit = []; this.bus.emit('slam', { bear: b, r: st.splash, ev });
        this.area(b.x, b.y, st.splash, (e) => {
          if (e.fly && !ev.air) return; hit.push(e);
          this.hurt(e, e === t ? dmg : dmg * FB.SPLASH_FALLOFF, { src: b, kind: 'slam', area: true, crit, royal });
          if (!e.boss) { e.stun = Math.max(e.stun, ev.stun || s.stun); if (ev.push && !e.dead && e.d < HOUSE_D - 0.6 && (e.pushed || 0) < 5) { e.pushed = (e.pushed || 0) + ev.push; e.d = Math.max(0.4, e.d - ev.push); } }
        });
        if (ev.chain) { let from = b; for (let i = 0; i < ev.chain; i++) { let n = null, best = 2.4; for (const e of this.enemies) if (!e.dead && e.hidden <= 0 && e.d > 0.35 && !hit.includes(e)) { const q = dist(e.x, e.y, from.x, from.y); if (q < best) { best = q; n = e; } } if (!n) break; hit.push(n); this.bus.emit('zap', { from, to: n }); this.hurt(n, dmg * 0.6, { src: b, kind: 'zap', area: true }); from = n; } }
        return;
      }
      if (ev.storm) { this.bus.emit('storm', { bear: b, r: st.range }); this.area(b.x, b.y, st.range, (e) => { if (e.d < 0.35) return; chill(e); this.hurt(e, e === t ? dmg : dmg * 0.7, { src: b, kind: 'snow', area: true, crit }); }); return; }
      if (ev.roll) { const d = t.d + 0.4; this.projectiles.push({ id: this.nextId++, kind: 'glacier', d, d1: Math.max(0, d - ev.roll), hit: [], x0: b.x, y0: b.y, x: b.x, y: b.y, tx: t.x, ty: t.y, t: 0, T: 0.34, dmg, crit, slow: st.slow, slowT: s.slowT, src: b, star: b.star }); return; }
      const shoot = (e, x, y, k) => {
        const tx = x == null ? e.x : x, ty = y == null ? e.y : y, d = dist(b.x, b.y, tx, ty);
        this.projectiles.push({ id: this.nextId++, kind: ev.proj || s.proj, x0: b.x, y0: b.y, x: b.x, y: b.y, tx, ty, tz: e.fly, target: x == null ? e.id : 0, lead: e.id, t: 0, T: Math.max(0.08, d / (ev.speed || s.speed)) * (k || 1), dmg, crit, royal, splash: st.splash, slow: st.slow, slowT: s.slowT, src: b, star: b.star, sure: ev.sure, pierce: ev.pierce, bounce: ev.bounce || 0, seen: ev.bounce ? [e.id] : null, fall: ev.cleave ? 0.7 : 0 });
      };
      if (ev.multi) { const l = [t]; while (l.length < ev.multi) { const n = this.targetFor(b, st, l); if (!n) break; l.push(n); } for (let i = 0; i < ev.multi; i++) shoot(l[i % l.length], null, null, 1 + i * 0.12); return; }
      if (ev.scatter) { shoot(t); for (const q of [-1, 1]) { const p = FB.pathAt(clamp(t.d + q * ev.scatter, 0, HOUSE_D)); shoot(t, p.x, p.y, 1.12 + q * 0.1); } return; }
      shoot(t);
    }

    stepProjectiles(dt) {
      const l = this.projectiles, tail = FB.fx ? FB.fx.trail * 3 : 0; // recorded at the fixed step, so trails look the same at every speed
      for (const p of l) {
        if (tail) { const h = p.hist || (p.hist = []); h.push(p.x, p.y, Math.min(1, p.t / p.T)); if (h.length > tail) h.splice(0, h.length - tail); }
        p.t += dt;
        if (p.kind === 'glacier') { // tossed onto the path, then rolls back towards the gate
          if (p.t < p.T) { const k = p.t / p.T, q = FB.pathAt(p.d); p.x = FB.lerp(p.x0, q.x, k); p.y = FB.lerp(p.y0, q.y, k); continue; }
          p.d -= 5 * dt; FB.pathAt(Math.max(0, p.d), p);
          for (const e of this.enemies.slice()) if (!e.dead && e.hidden <= 0 && !p.hit.includes(e.id) && Math.abs(e.d - p.d) < 0.5) {
            p.hit.push(e.id); e.slow = Math.max(e.slow, p.slow); e.slowT = Math.max(e.slowT, p.slowT); if (!e.boss) e.stun = Math.max(e.stun, 0.35);
            this.hurt(e, p.dmg, { src: p.src, kind: 'snow', area: true, crit: p.crit });
          }
          if (p.d <= p.d1) { p.done = true; this.bus.emit('impact', { p: Object.assign({}, p, { kind: 'snow', tx: p.x, ty: p.y, splash: 0.8 }) }); }
          continue;
        }
        const e = p.target ? this.enemies.find((x) => x.id === p.target) : null;
        if (e && !e.dead) { p.tx = e.x; p.ty = e.y; p.tz = e.fly; }
        const k = Math.min(1, p.t / p.T);
        p.x = FB.lerp(p.x0, p.tx, k); p.y = FB.lerp(p.y0, p.ty, k);
        if (k < 1) continue;
        p.done = true;
        this.bus.emit('impact', { p });
        const o = { src: p.src, kind: p.kind, crit: p.crit, royal: p.royal, sure: p.sure, pierce: p.pierce };
        if (p.splash) this.area(p.tx, p.ty, p.splash, (x) => {
          if (p.slow) { x.slow = Math.max(x.slow, p.slow); x.slowT = Math.max(x.slowT, p.slowT); }
          this.hurt(x, x === e ? p.dmg : p.dmg * (p.fall || FB.SPLASH_FALLOFF), Object.assign({ area: true }, o));
        });
        else if (e && !e.dead) this.hurt(e, p.dmg, o);
        if (p.bounce > 0) {
          let n = null, best = 2.3; for (const x of this.enemies) if (!x.dead && x.hidden <= 0 && x.d > 0.35 && !p.seen.includes(x.id)) { const q = dist(x.x, x.y, p.tx, p.ty); if (q < best) { best = q; n = x; } }
          if (n) l.push(Object.assign({}, p, { id: this.nextId++, x0: p.tx, y0: p.ty, tx: n.x, ty: n.y, tz: n.fly, target: n.id, t: 0, T: Math.max(0.1, best / 7), dmg: p.dmg * 0.85, bounce: p.bounce - 1, seen: p.seen.concat(n.id), done: false, hop: true, hist: null }));
        }
      }
      this.projectiles = l.filter((p) => !p.done);
    }

    /* ---------- run persistence (checkpoint at the start of each prep phase) ---------- */
    snapshot() {
      return {
        v: 1, wave: this.wave, coins: this.coins, leaves: this.teaLeaves, hp: this.houseHp, diff: this.difficulty, stats: Object.assign({}, this.stats), relics: this.relics.slice(), tiles: this.tiles.slice(), draft: this.draft, lucky: this.draftLucky, rerolls: this.rerolls, ng: this.ng, endless: this.endless, banked: this.banked, asc: this.asc, pity: this.pity, focus: this.focusBear, waveRerolls: this.waveRerolls,
        bears: this.bears().map((b) => [b.bear, b.star, b.slot, b.col, b.row, b.evo]),
      };
    }
    restore(s) {
      this.ng = !!s.ng; this.wave = clamp(s.wave | 0, 1, 999); this.endless = !!s.endless; this.coins = s.coins | 0; this.teaLeaves = s.leaves | 0; this.banked = s.banked | 0;
      Object.assign(this.stats, s.stats); this.bench.fill(null); this.grid.clear();
      this.asc = clamp(s.asc | 0, 0, FB.MAX_ASCENSION); this.ascM = FB.ascensionMods(this.asc); this.pity = clamp(+s.pity || 0, 0, FB.STRATEGY.pityMax); this.focusBear = FB.BEARS[s.focus] ? s.focus : null; this.waveRerolls = Math.max(0, s.waveRerolls | 0);
      this.relics = (s.relics || []).filter((id) => FB.Relics.get(id));
      this.tiles = (s.tiles || []).filter((e) => Array.isArray(e) && FB.RINGS[e[0]] && FB.RINGS[e[0]][e[1]] !== undefined && (FB.BEARS[e[2]] || e[2] === 'gold' || e[2] === 'lotus'));
      this.tierId = undefined; this.rings = null; this.syncTier();
      this.houseMaxHp = this.calcMaxHp(); this.houseHp = clamp(s.hp | 0, 1, this.houseMaxHp);
      if (s.rerolls != null) this.rerolls = s.rerolls | 0;
      this.draftLucky = !!s.lucky; const d = (s.draft || []).filter((id) => FB.Relics.get(id)); this.draft = d.length ? d : null;
      for (const [type, star, slot, col, row, evo] of s.bears || []) {
        if (!FB.BEARS[type]) continue;
        const b = this.makeBear(type, star); b.evo = FB.EVOLUTIONS[type].some((e) => e.id === evo) ? evo : null;
        if (slot >= 0 && slot < this.benchSize) this.toBench(b, slot); else if (this.validCell(col, row)) this.toGrid(b, col, row); else continue;
        if (b.star === 3 && !b.evo) this.evoQueue.push(b.id);
      }
    }
  };
})();
