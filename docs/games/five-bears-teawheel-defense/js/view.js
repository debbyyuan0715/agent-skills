/* view.js - battle presentation: turns simulation events into animation, particles, sound and screen shake */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, { lerp, clamp } = FB, Anim = FB.Anim;

  const EVO_SFX = { pop_bell: 'gong', ink_blade: 'blade', mochi_glacier: 'roll', mochi_storm: 'storm', bao_cannon: 'cannon', bao_mortar: 'mortar' };
  const LIGHT = { pop: '#ffc94a', dot: '#ff86b8', mochi: '#8fdcff', ink: '#b48cff', bao: '#ff9a4a' };
  const PROJ = { carrot: '#ff9a3a', snow: '#9fe4ff', bubble: '#ff8ac0', shuriken: '#d8c8ff', rocket: '#ffb03c', bamboo: '#a8f07a', wave: '#ff7a6a', prism: '#ffd0ff', glacier: '#9fe4ff' };
  FB.View = class {
    constructor(game) {
      this.g = game; this.fx = new FB.Particles(); this.tw = new FB.Tweens(); this.nums = new FB.DamageNumbers(this); this.POT_T = 3;
      this.reset();
    }
    reset() { this.anims = new Map(); this.ghosts = []; this.shake = 0; this.hurtFlash = 0; this.coinPulse = 0; this.capShake = 0; this.banner = null; this.fx.list.length = 0; this.tw.clear(); this.petT = 0; this.hidden = new Set(); this.t = 0; this.houseHit = 0; this.mut = null; this.aim = null; this.pot = null; this.syn = null; this.stopT = 0; this.nums.clear(); }
    /** Hit-stop in real time (30-60 ms). Only the live loop honours it, so simulated time never changes. */
    stop(sec) { this.stopT = Math.max(this.stopT || 0, Math.min(0.06, sec)); }
    get L() { return this.g.layout; }
    anim(b) { let a = this.anims.get(b.id); if (!a) this.anims.set(b.id, (a = FB.newAnim())); return a; }
    cub(b) { return b.slot >= 0 ? this.L.benchSlots[0].w * 0.62 : this.L.u * (this.L.portrait ? 0.96 : 0.86); }
    /** Pop is about twice a cub on the title; on the tight grid he is toned down so he never hides a neighbour. */
    scaleOf(b) { return b.slot < 0 && b.bear === 'pop' ? 0.86 : 1; }
    /** Feet position of a bear on screen. */
    feet(b) {
      const L = this.L;
      if (b.slot >= 0) { const r = L.benchSlots[b.slot]; return { x: r.x + r.w / 2, y: r.y + r.h * 0.86 }; }
      const p = L.project(b.x, b.y); return { x: p.x, y: p.y + L.u * L.k * 0.26 };
    }
    head(b) { const f = this.feet(b); return { x: f.x, y: f.y - this.cub(b) * FB.BEAR_LOOK[b.bear].S * 0.62 }; }
    /** Every bear on the courtyard bounces for joy, rippling outwards from a spot (world tiles). */
    party(sec, x, y) { const s = this.g.sim; if (s) for (const b of s.grid.values()) Anim.party(this.anim(b), sec, x == null ? Math.random() * 0.25 : Math.hypot(b.x - x, b.y - y) * 0.07); }
    enemyPos(e) { const p = this.L.project(e.x, e.y); return { x: p.x, y: p.y, cy: p.y - this.L.u * (0.42 * e.size + (e.fly || 0) * 0.55) }; }

    /** Screen box of a bear, stars included. */
    bearBox(b) { const f = this.feet(b), z = this.cub(b), S = FB.BEAR_LOOK[b.bear].S * this.scaleOf(b); return { x: f.x - z * S * 0.42, y: f.y - z * S * 1.22, w: z * S * 0.84, h: z * S * 1.28 }; }
    /** Screen box of the living boss, or null. Numbers and tooltips keep out of it. */
    bossBox() { const e = this.g.sim && this.g.sim.boss; if (!e || e.dead || e.d < 0) return null; const L = this.L, p = L.project(e.x, e.y), z = (L.portrait ? L.u * 0.78 : L.u) * e.size; return { x: p.x - z * 0.52, y: p.y - z * (1.02 + (e.fly || 0) * 0.55 / e.size), w: z * 1.04, h: z * 1.06 }; }

    /* ---------- event wiring ---------- */
    attach(sim) {
      const fx = this.fx, au = this.g.audio, on = (n, f) => sim.bus.on(n, f);
      on('attack', ({ bear, target, wind, cd }) => { const a = this.anim(bear), f = this.feet(bear), t = this.enemyPos(target); Anim.attack(a, wind, cd); Anim.lookAt(a, t.x - f.x, (t.y - f.y) * 0.7); });
      on('fire', ({ bear, royal }) => {
        Anim.squash(this.anim(bear), -1.6); au.play(EVO_SFX[bear.evo] || { ink: 'shuriken', dot: 'bubble', pop: 'slam' }[bear.bear] || 'throw'); this.anim(bear).prop = 0;
        if (royal) { const h = this.head(bear); fx.burst('star', h.x, h.y - 16 * this.L.s, 5, 110, { size: 6 * this.L.s, life: 0.5, col: '#ffe45a' }); fx.add({ kind: 'ring', x: h.x, y: h.y, size: 30 * this.L.s, col: '#ffd23e', life: 0.3, lw: 5 }); }
        if (bear.evo === 'bao_cannon') { const h = this.head(bear); fx.burst('puff', h.x, h.y, 6, 90, { col: '#ffe9c8', drag: 3, size: 8 * this.L.s, life: 0.4 }); }
      });
      on('zap', ({ from, to }) => { const a = from.bear ? this.head(from) : this.enemyPos(from), b = this.enemyPos(to); fx.add({ kind: 'zap', x: a.x, y: from.bear ? a.y : a.cy, x2: b.x, y2: b.cy, size: 7 * this.L.s, life: 0.26, rot: Math.random() }); fx.burst('spark', b.x, b.cy, 3, 90, { size: 7 * this.L.s, life: 0.3, col: '#fff27a' }); au.play('zap'); });
      on('storm', ({ bear, r }) => { const p = this.L.project(bear.x, bear.y), R = r * this.L.u; fx.add({ kind: 'ring', x: p.x, y: p.y, size: R, sq: this.L.k, col: '#d8ccff', life: 0.5, lw: 8 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + this.t, q = R * FB.rand(0.35, 0.95); fx.add({ kind: 'flake', x: p.x + Math.cos(a) * q, y: p.y - 20 * this.L.s + Math.sin(a) * q * this.L.k, vx: -Math.sin(a) * 120, vy: Math.cos(a) * 90 + 20, size: 6 * this.L.s, life: 0.65, vr: 4, col: i % 2 ? '#fff' : '#cfe8ff' }); } });
      on('evolve', ({ bear, evo }) => {
        const a = this.anim(bear), p = this.feet(bear), sz = this.cub(bear), y = p.y - sz * 0.55, ui = bear.slot >= 0, L = this.L; a.pop = 0.3; a.flash = 1; Anim.squash(a, 7); Anim.hop(a, 230); Anim.express(a, 'happy', 1.8); au.play('evolve'); this.shake = 6; this.stop(0.06); FB.burstOfLight(this, p.x, p.y, 3, { ui, col: FB.mix(evo.color, '#ffd76a', 0.35), k: 1.1 });
        fx.add({ kind: 'glow', x: p.x, y, size: 130 * L.s, life: 0.9, a: 1, ui }); for (let i = 0; i < 3; i++) fx.add({ kind: 'ring', x: p.x, y, size: (60 + i * 40) * L.s, col: [evo.color, '#fff', '#ffe04a'][i], life: 0.5 + i * 0.16, lw: 9, ui }); fx.burst('star', p.x, y, 22, 260, { ui, size: 10 * L.s, life: 1, drag: 2.2 }); this.confetti(18, p.x, y); fx.text(p.x, y - sz * 0.85, evo.name + '!', '#fff', 21 * L.s, { life: 1.7, vy: -26, g: 12, edge: '#5a2010', ui: true });
      });
      on('guard', ({ e }) => { const h = this.L.house; au.play('guard'); e.dead = true; fx.add({ kind: 'ring', x: h.x, y: h.y - h.w * 0.3, size: h.w * 0.8, col: '#ffd23e', life: 0.5, lw: 10 }); fx.burst('star', h.x, h.y - h.w * 0.3, 12, 200, { size: 8 * this.L.s, life: 0.7 }); });
      on('houseHeal', ({ n }) => { const h = this.L.house; fx.text(h.x, h.y - h.w * 0.6, '+' + n, '#9ff08a', 24 * this.L.s, { life: 1.2, edge: '#1d5a24' }); fx.burst('heart', h.x, h.y - h.w * 0.35, 6, 70, { size: 7 * this.L.s, g: -60, life: 0.9 }); });
      on('boom', ({ e }) => { const p = this.enemyPos(e); fx.add({ kind: 'ring', x: p.x, y: p.y, size: 0.95 * this.L.u, sq: this.L.k, col: '#ffb27a', life: 0.35, lw: 7 }); fx.burst('puff', p.x, p.cy, 5, 110, { col: '#fff', drag: 3, size: 9 * this.L.s, life: 0.45 }); });
      on('reroll', ({ bears }) => { for (const b of bears) { const p = this.feet(b); fx.burst('puff', p.x, p.y - 16 * this.L.s, 8, 80, { ui: true, drag: 3, size: 8 * this.L.s, life: 0.45, col: '#b8ffe4' }); this.anims.delete(b.id); this.hidden.delete(b.id); } const w = this.L.wheel; fx.add({ kind: 'shock', x: w.x, y: w.y, size: w.r * 1.25, r0: w.r * 0.5, col: '#7dffd0', life: 0.5, ui: true }); });
      on('focus', ({ bear }) => { if (!bear) return; const b = this.L.focusButtons[FB.BEAR_IDS.indexOf(bear)], w = this.L.wheel; fx.burst('spark', b.x + b.w / 2, b.y + b.h / 2, 8, 110 * this.L.s, { ui: true, size: 7 * this.L.s, life: 0.5, col: LIGHT[bear] }); fx.add({ kind: 'shock', x: w.x, y: w.y, size: w.r * 1.1, col: LIGHT[bear], life: 0.4, ui: true }); });
      on('pityFull', () => { const r = this.L.pityBar; au.play('lucky'); fx.burst('star', r.x + r.w / 2, r.y + r.h / 2, 14, 190 * this.L.s, { ui: true, size: 7 * this.L.s, life: 0.8, drag: 2 }); });
      on('synergy', ({ fresh }) => { if (fresh.length) { this.syn = { def: fresh[0], t: 0 }; au.play('synergy'); } });
      on('luckyHug', () => { const w = this.L.wheel; fx.text(w.x, w.y, 'LUCKY HUG!', '#ffd0e0', 22 * this.L.s, { ui: true, life: 1.2, vy: -26, g: 8, edge: '#8a2a50' }); });
      on('haste', (o) => { if (o.petals) FB.petalGust(this, this.g.lowFx ? 10 : 26); for (const b of sim.grid.values()) { const h = this.head(b); fx.burst('line', h.x, h.y, 3, 150, { size: 7 * this.L.s, life: 0.3, col: '#fff27a' }); Anim.hop(this.anim(b), 90); } });
      on('mutator', ({ m }) => { this.mut = { m, t: 0 }; this.party(1.4); });
      on('brew', ({ bear }) => { let n = 0; for (const b of sim.grid.values()) if (b.bear === bear) { const h = this.head(b); Anim.hop(this.anim(b), 130); Anim.express(this.anim(b), 'happy', 0.9); for (let i = 0; i < 4; i++) fx.add({ kind: 'steam', x: h.x + FB.rand(-12, 12) * this.L.s, y: h.y, vy: -36, size: 8 * this.L.s, life: 1.1, rot: i }); if (!n++) fx.text(h.x, h.y - 26 * this.L.s, 'FRESH BREW!', '#eaffb8', 15 * this.L.s, { life: 1.2, vy: -24, g: 8, edge: '#33611c' }); } });
      on('goldenTeapot', () => { this.pot = { t: 0 }; au.play('teapot'); this.party(1.8); });
      on('surprise', ({ kind }) => { au.play('surprise'); if (kind === 'petals') { FB.petalGust(this, this.g.lowFx ? 24 : 60); this.party(1.2); } });
      on('spiritCaught', ({ x, y }) => { const p = this.L.project(x, y); au.play('spirit'); fx.burst('star', p.x, p.y, 16, 220, { size: 8 * this.L.s, life: 0.8, drag: 2 }); fx.burst('leaf', p.x, p.y, 7, 150, { size: 7 * this.L.s, life: 0.9, drag: 2 }); fx.add({ kind: 'ring', x: p.x, y: p.y, size: 60 * this.L.s, col: '#fff3a0', life: 0.45, lw: 8 }); this.party(0.9, x, y); });
      on('splash', () => { const P = this.L.pond, s = this.L.s; au.play('koi'); if (P) { fx.burst('bubble', P.x, P.y, 14, 240 * s, { size: 6 * s, life: 0.9, g: 240 }); for (let i = 0; i < 3; i++) fx.add({ kind: 'ring', x: P.x, y: P.y, size: (70 + i * 60) * s, sq: this.L.k, col: '#bfeaff', life: 0.6 + i * 0.2, lw: 7 }); } for (const e of sim.enemies) if (!e.dead) { const p = this.enemyPos(e); fx.burst('flake', p.x, p.cy, 3, 70, { size: 5 * s, life: 0.6 }); } });
      on('rings', ({ rings, changed }) => { this.g.wheel.setRings(rings, changed); });
      on('bossBack', ({ e }) => { const p = this.enemyPos(e); fx.burst('puff', p.x, p.y, 16, 130, { col: '#efe2b8', drag: 3, size: 13 * this.L.s, life: 0.7 }); });
      on('bossDizzy', ({ e }) => { const p = this.enemyPos(e); au.play('shatter'); this.shake = 9; this.stop(0.045); fx.text(p.x, p.cy - 40 * this.L.s, 'DIZZY!', '#ffe45a', 28 * this.L.s, { life: 1.4, vy: -30, g: 10, edge: '#5a2010' }); fx.burst('leaf', p.x, p.cy, 14, 230, { size: 9 * this.L.s, life: 1, drag: 1.6 }); });
      on('bossDrink', ({ e }) => { const p = this.enemyPos(e); au.play('drink'); fx.text(p.x, p.cy - 40 * this.L.s, '+6%', '#9ff08a', 26 * this.L.s, { life: 1.3, vy: -30, g: 10, edge: '#1d5a24' }); fx.burst('heart', p.x, p.cy, 8, 90, { size: 8 * this.L.s, g: -60, life: 1 }); });
      on('slam', ({ bear, r, ev }) => {
        const L = this.L, p = L.project(bear.x, bear.y), R = r * L.u;
        fx.add({ kind: 'ring', x: p.x, y: p.y, size: R, sq: L.k, col: ev && ev.color ? ev.color : '#ffe08a', lw: 9, life: 0.45 }); fx.add({ kind: 'ring', x: p.x, y: p.y, size: R * 0.75, sq: L.k, col: '#fff', lw: 5, life: 0.36 });
        for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU; fx.add({ kind: 'puff', x: p.x + Math.cos(q) * R * 0.35, y: p.y + Math.sin(q) * R * 0.3, vx: Math.cos(q) * R * 1.5, vy: Math.sin(q) * R * 1.2 - 14, drag: 4, size: 6 * L.s + bear.star * 1.5, life: 0.5, col: '#f0dcae' }); }
        this.shake = Math.max(this.shake, 1.6 + bear.star);
      });
      on('impact', ({ p }) => this.impact(p));
      on('hit', ({ e, dmg, crit, kind, shield }) => { // numbers are summed per enemy and handed to the number layer, so they never pile up
        const p = this.enemyPos(e), s = this.L.s; this.nums.add(e, dmg, crit, shield ? 'shield' : kind);
        if (crit) { if (fx.list.length < 170) { fx.add({ kind: 'slash', x: p.x, y: p.cy, size: 26 * s, rot: FB.rand(-0.9, 0.9), life: 0.2, col: '#fff7d0' }); fx.burst('spark', p.x, p.cy, 3, 120, { life: 0.3, size: 6 * s }); } au.play('crit'); } else au.play('hit');
        if (e.hp <= 0) this.nums.last(e); // a boss leaves with one last big number
      });
      on('miss', ({ e }) => { const p = this.enemyPos(e); fx.burst('puff', p.x, p.cy, 3, 36, { col: '#cfc6e6', life: 0.35, size: 6 }); fx.add({ kind: 'line', x: p.x - 10, y: p.cy, vx: 160, vy: -20, size: 9, life: 0.22, col: '#e8e0ff' }); });
      on('kill', ({ e }) => {
        const p = this.enemyPos(e), L = this.L, col = { dust: '#a78ad0', rice: '#fffdf4', kite: '#ffd45e', beetle: '#6db4d0', mouse: '#8f86c8', dumpling: '#ffeccb', mini: '#ffeccb', chime: '#a4ecdf' }[e.type] || '#ffd98a';
        fx.burst('puff', p.x, p.cy, e.boss ? 22 : 6, e.boss ? 210 : 74, { col, drag: 3, size: (e.boss ? 15 : 7.5) * L.s, life: e.boss ? 0.9 : 0.45 }); fx.burst('star', p.x, p.cy, e.boss ? 18 : 3, e.boss ? 260 : 110, { life: e.boss ? 1.1 : 0.5, size: 7 * L.s, drag: 2 }); au.play('kill');
      });
      on('coin', ({ n, why, x, y }) => {
        const L = this.L, to = L.coinChip; if (this.g.mode === 'title') return;
        let from; if (x != null) { const p = L.project(x, y); from = { x: p.x, y: p.y - 14 }; } else if (why === 'wheel') from = { x: L.wheel.x, y: L.wheel.y }; else if (why === 'sell') from = { x: L.sellButton.x + L.sellButton.w / 2, y: L.sellButton.y }; else from = { x: L.board.w / 2, y: L.board.h / 2 };
        const k = why === 'kill' ? 1 : Math.min(12, Math.ceil(n / 4));
        for (let i = 0; i < k; i++) { const p = fx.add({ kind: 'coin', x: from.x, y: from.y, size: (L.portrait ? 6.5 : 8.5) * L.s, life: 3, ui: true, rot: i }), ox = FB.rand(-26, 26) * (k > 1 ? 1.5 : 0.7), oy = FB.rand(-34, -8), dl = i * 0.035; this.tw.add(0.62, (q) => { const m = q * q * (3 - 2 * q), h = Math.sin(Math.min(1, q * 1.4) * Math.PI) * 0.8; p.x = lerp(from.x, to.x + 20 * L.s, m) + ox * h; p.y = lerp(from.y, to.y + to.h / 2, m) + oy * h; }, () => { p.life = 0; this.coinPulse = 1; au.play('coin'); }, dl, (t) => t); }
      });
      on('summon', ({ bear }) => {
        const a = this.anim(bear), f = this.head(bear), L = this.L, w = L.wheel; this.hidden.add(bear.id);
        const o = { x: w.x, y: w.y - w.r * 0.6 };
        this.tw.add(0.3, (q) => { const x = lerp(o.x, f.x, q), y = lerp(o.y, f.y, q) - Math.sin(q * Math.PI) * 50; fx.add({ kind: 'star', x, y, size: 7 * L.s, life: 0.35, col: FB.BEARS[bear.bear].color, ui: true, vr: 5 }); }, () => {
          this.hidden.delete(bear.id); Anim.spawn(a); au.play('summon');
          fx.burst('puff', f.x, f.y, 9, 90, { ui: true, drag: 3, size: 9 * L.s, life: 0.5 }); FB.burstOfLight(this, f.x, this.feet(bear).y, bear.star > 1 ? 2 : 1, { col: LIGHT[bear.bear], k: bear.slot >= 0 ? 0.8 : 1 }); fx.burst('spark', f.x, f.y, 8, 130, { ui: true, size: 9 * L.s, life: 0.6, drag: 2 }); fx.add({ kind: 'ring', x: f.x, y: f.y, size: 46 * L.s, col: '#ffe27a', life: 0.4, ui: true });
        }, 0.05, (t) => t);
      });
      on('place', ({ bear }) => { const a = this.anim(bear), f = this.feet(bear); Anim.squash(a, -5); a.pop = Math.max(a.pop, 0.75); au.play('place'); fx.burst('puff', f.x, f.y, 5, 50, { ui: bear.slot >= 0, size: 5 * this.L.s, life: 0.35, col: '#efe2b8', drag: 3 }); });
      on('merge', (m) => this.merge(m));
      on('sell', ({ bear, at }) => { const p = at.slot >= 0 ? this.feet(Object.assign({}, bear, at)) : this.feet(Object.assign({}, bear, at)); fx.burst('heart', p.x, p.y - 26, 5, 60, { ui: true, size: 6, g: -60, life: 0.8 }); au.play('sell'); this.anims.delete(bear.id); });
      on('stun', ({ bear }) => { const a = this.anim(bear); Anim.express(a, 'hit', Math.max(0.6, bear.stun)); Anim.squash(a, -4); a.atk = -1; });
      on('capFull', () => { this.capShake = 1; au.play('deny'); });
      on('heal', ({ e }) => { const p = this.enemyPos(e); fx.add({ kind: 'spark', x: p.x, y: p.cy, vy: -40, size: 9, life: 0.5, col: '#8dffcf' }); });
      on('chime', ({ e }) => { const p = this.enemyPos(e); fx.add({ kind: 'ring', x: p.x, y: p.cy, size: 1.7 * this.L.u, sq: this.L.k, col: '#8df0dc', life: 0.6, lw: 4 }); au.play('chime'); });
      on('leak', ({ e, dmg }) => { const h = this.L.house; this.hurtFlash = 1; this.houseHit = 1; this.shake = Math.max(this.shake, e.boss ? 14 : 6); au.play('leak'); fx.text(h.x, h.y - h.w * 0.62, '-' + dmg, '#ff5a6a', 26 * this.L.s, { life: 1 }); for (let i = 0; i < Math.min(8, dmg * 2); i++) fx.add({ kind: 'heart', x: h.x, y: h.y - h.w * 0.3, vx: FB.rand(-90, 90), vy: FB.rand(-150, -60), g: 260, size: 7 * this.L.s, life: 0.8 }); for (const b of sim.grid.values()) Anim.express(this.anim(b), 'hit', 0.5); });
      on('waveStart', ({ wave, boss }) => { this.banner = { t: 0, wave, boss }; au.play(boss ? 'boss' : 'wave'); for (const b of sim.grid.values()) { const a = this.anim(b); Anim.hop(a, 120 + Math.random() * 60); Anim.express(a, 'attack', 0.7); } });
      on('waveClear', () => { au.play('clear'); for (const b of sim.grid.values()) { const a = this.anim(b); a.atk = -1; Anim.party(a, 0.9, Math.random() * 0.3); } });
      on('bossSpawn', () => { this.shake = 8; });
      on('kill', ({ e }) => { if (e.boss) this.aim = null; });
      on('bossCast', ({ e, kind }) => { const p = this.enemyPos(e); au.play('cast'); fx.add({ kind: 'ring', x: p.x, y: p.cy, r0: 90 * this.L.s, size: 12, col: { wind: '#ffd25a', ward: '#ff8a3c', steam: '#ffffff', slash: '#b48cff', brew: '#9fe07a', pour: '#ffffff' }[kind], life: 0.8, lw: 7 }); });
      on('bossDash', ({ e }) => { const p = this.enemyPos(e); fx.burst('puff', p.x, p.y, 8, 90, { col: '#efe2b8', drag: 3, size: 9 }); this.shake = Math.max(this.shake, 4); });
      on('bossPhase', ({ e }) => { const p = this.enemyPos(e); this.stop(0.045); fx.add({ kind: 'shock', x: p.x, y: p.y, size: 170 * this.L.s, sq: this.L.k * 0.6, col: '#ff7a5a', life: 0.6 }); this.shake = Math.max(this.shake, 8); fx.add({ kind: 'ring', x: p.x, y: p.cy, size: 120 * this.L.s, col: FB.BOSS_COLORS[e.type], life: 0.6, lw: 10 }); fx.burst('chunk', p.x, p.cy, 12, 220, { col: FB.BOSS_COLORS[e.type], g: 420, life: 0.9, size: 9 * this.L.s }); au.play('boss'); });
      on('bossSummon', ({ e }) => { const p = this.enemyPos(e); fx.burst('puff', p.x, p.y, 12, 120, { col: '#cdb4f0', drag: 3, size: 9 }); });
      on('shieldUp', ({ e }) => { const p = this.enemyPos(e); fx.add({ kind: 'ring', x: p.x, y: p.cy, size: 90 * this.L.s, col: '#ffe27a', life: 0.5, lw: 8 }); au.play('shield'); });
      on('shieldBreak', ({ e }) => { const p = this.enemyPos(e); fx.burst('chunk', p.x, p.cy, 16, 260, { col: '#ffe98a', g: 380, life: 0.8, size: 8 }); au.play('shatter'); });
      on('steam', ({ e, r }) => { const p = this.enemyPos(e), R = r * this.L.u; au.play('steam'); this.shake = Math.max(this.shake, 6); for (let i = 0; i < 26; i++) { const q = (i / 26) * TAU; fx.add({ kind: 'puff', x: p.x, y: p.y, vx: Math.cos(q) * R * 2.6, vy: Math.sin(q) * R * 2.2, drag: 3, size: 14 * this.L.s, life: 0.9, col: '#ffffff' }); } });
      on('shogunSlash', ({ e, r }) => { const p = this.enemyPos(e), R = r * this.L.u; au.play('crit'); this.shake = Math.max(this.shake, 7); fx.add({ kind: 'ring', x: p.x, y: p.y, size: R, sq: this.L.k, col: '#b48cff', life: 0.4, lw: 12 }); for (let i = 0; i < 3; i++) fx.add({ kind: 'slash', x: p.x, y: p.cy, size: R * 0.9, rot: i * 1.05 - 0.5, life: 0.3, col: '#efe4ff' }); });
      const smoke = ({ e }) => { const p = this.enemyPos(e); fx.burst('puff', p.x, p.cy, 14, 110, { col: '#6a50b4', drag: 3, size: 15 * this.L.s, life: 0.7 }); au.play('blink'); };
      on('blinkOut', smoke); on('blinkIn', smoke);
      on('bossDown', ({ e }) => { this.shake = 14; this.stop(0.06); { const q = this.enemyPos(e); FB.burstOfLight(this, q.x, q.y, 3, { ui: false, k: 1.4 }); } au.play('bossDown'); this.party(2.6, e.x, e.y); for (const b of sim.grid.values()) { const h = this.head(b); fx.burst('heart', h.x, h.y - 10 * this.L.s, 2, 60, { size: 6 * this.L.s, g: -50, life: 1.1 }); } FB.petalGust(this, this.g.lowFx ? 8 : 24); const p = this.enemyPos(e); fx.add({ kind: 'glow', x: p.x, y: p.cy, size: 190 * this.L.s, life: 0.8, a: 0.9 }); this.confetti(34, p.x, p.cy); });
    }

    confetti(n, x, y) { if (this.g.lowFx) n = n >> 1; for (let i = 0; i < n; i++) this.fx.add({ kind: 'confetti', x, y, vx: FB.rand(-240, 240), vy: FB.rand(-330, -60), g: 340, drag: 0.8, size: FB.rand(6, 11), life: FB.rand(1.1, 2.1), rot: Math.random() * 6, vr: FB.rand(-6, 6), col: FB.pick(['#ff7fb0', '#ffd23e', '#6cc0e8', '#8fd06a', '#ff8a2a']), ui: true }); }

    impact(p) {
      const L = this.L, fx = this.fx, au = this.g.audio, q = L.project(p.tx, p.ty), y = q.y - L.u * (0.35 + (p.tz || 0) * 0.55), R = (p.splash || 0) * L.u;
      if (p.kind === 'wave') { fx.burst('line', q.x, y, 7, 230, { size: 8 * L.s, life: 0.22, col: '#fff' }); fx.add({ kind: 'slash', x: q.x, y, size: R * 0.95, rot: FB.rand(-0.5, 0.5), life: 0.26, col: p.crit ? '#ffe27a' : '#ffd6d0' }); return; }
      if (p.kind === 'prism') { fx.add({ kind: 'ring', x: q.x, y, size: 24 * L.s, col: `hsl(${(this.t * 240) % 360},95%,68%)`, life: 0.28, lw: 5 }); fx.burst('spark', q.x, y, 4, 110, { size: 6 * L.s, life: 0.35 }); au.play('bubble'); return; }
      if (p.kind === 'bamboo') { au.play('carrot'); fx.add({ kind: 'ring', x: q.x, y: q.y, size: R, sq: L.k, col: '#b8f08a', life: 0.34, lw: 8 }); fx.burst('chunk', q.x, y, 6, 180, { col: '#86bd55', g: 520, life: 0.6, size: 6 * L.s }); fx.burst('puff', q.x, y, 4, 80, { col: '#f4ffd8', drag: 3, size: 9 * L.s, life: 0.4 }); this.shake = Math.max(this.shake, 2); return; }
      if (p.kind === 'carrot' || p.kind === 'rocket') { au.play('carrot'); fx.add({ kind: 'ring', x: q.x, y: q.y, size: R, sq: L.k, col: '#ffb04a', life: 0.34, lw: 8 }); fx.burst('chunk', q.x, y, 7 + p.star * 2, 190, { col: '#ff8b2c', g: 520, life: 0.6, size: 6.5 * L.s }); fx.burst('puff', q.x, y, 5, 80, { col: '#ffe0b0', drag: 3, size: 9 * L.s, life: 0.4 }); fx.burst('chunk', q.x, y, 3, 150, { col: '#79c956', g: 480, life: 0.6, size: 5 * L.s }); this.shake = Math.max(this.shake, 1 + p.star * 0.6); }
      else if (p.kind === 'snow') { au.play('snow'); fx.add({ kind: 'ring', x: q.x, y: q.y, size: R, sq: L.k, col: '#bfeaff', life: 0.45, lw: 7 }); fx.burst('flake', q.x, y, 8, 110, { size: 6 * L.s, life: 0.7, drag: 2, g: 60 }); fx.burst('puff', q.x, y, 5, 70, { col: '#eefaff', drag: 3, size: 8 * L.s, life: 0.4 }); }
      else if (p.kind === 'bubble') { fx.add({ kind: 'ring', x: q.x, y, size: 17 * L.s, col: '#ff9ccb', life: 0.25, lw: 4 }); fx.burst('bubble', q.x, y, 4, 70, { size: 4 * L.s, life: 0.45, g: -40 }); }
      else { fx.burst('line', q.x, y, 4, 190, { size: 6 * L.s, life: 0.18, col: p.crit ? '#ffd23e' : '#fff' }); }
    }

    /** Two bears hop together, flash, star burst, and the upgraded bear lands with a squash. */
    merge({ bear, from, eaten, star }) {
      const L = this.L, fx = this.fx, a = this.anim(bear), p0 = this.feet(Object.assign({}, eaten, from, from.col >= 0 ? FB.cellPos(from.col, from.row) : null)), p1 = this.feet(bear), ui = bear.slot >= 0 || from.slot >= 0;
      const ga = this.anims.get(eaten.id) || FB.newAnim(); this.anims.delete(eaten.id);
      const drop = this.g.dropPoint; if (drop) { p0.x = drop.x; p0.y = drop.y; this.g.dropPoint = null; }
      const gh = { bear: eaten.bear, a: ga, x: p0.x, y: p0.y, size: this.cub(bear), ui }; Anim.express(ga, 'happy', 1); Anim.express(a, 'happy', 1.4); this.ghosts.push(gh); a.mergeHide = star; Anim.hop(a, 150);
      this.tw.add(0.26, (q) => { gh.x = lerp(p0.x, p1.x, q); gh.y = lerp(p0.y, p1.y, q) - Math.sin(q * Math.PI) * 42 * L.s; }, () => {
        this.ghosts.splice(this.ghosts.indexOf(gh), 1); a.mergeHide = 0; a.pop = 0.35; a.flash = 1; Anim.squash(a, 6); Anim.hop(a, 190); this.g.audio.play('merge', star); FB.burstOfLight(this, p1.x, p1.y, star === 3 ? 3 : 2, { ui: true, col: LIGHT[bear.bear] }); if (star === 3) this.stop(0.05);
        const y = p1.y - gh.size * 0.55; fx.add({ kind: 'glow', x: p1.x, y, size: 90 * L.s, life: 0.5, a: 1, ui }); fx.add({ kind: 'ring', x: p1.x, y, size: 74 * L.s, col: '#ffe04a', life: 0.5, lw: 9, ui }); fx.add({ kind: 'ring', x: p1.x, y, size: 48 * L.s, col: '#fff', life: 0.35, lw: 6, ui });
        fx.burst('star', p1.x, y, star === 3 ? 22 : 13, 240, { ui, size: 9 * L.s, life: 0.8, drag: 2.4 }); fx.burst('spark', p1.x, y, 8, 160, { ui, size: 10 * L.s, life: 0.7, drag: 2 }); if (star === 3) { this.confetti(22, p1.x, y); this.shake = 5; Anim.party(a, 1.8); if (bear.col >= 0) this.party(1.1, bear.x, bear.y); else this.party(1.1); fx.burst('heart', p1.x, y, 7, 110 * L.s, { ui, size: 7 * L.s, g: -70, life: 1.1 }); }
      }, 0, FB.ease.inOut);
    }

    /* ---------- per-frame ---------- */
    update(dt, simDt) {
      this.t += dt; this.fx.update(dt); this.tw.update(dt);
      this.shake *= Math.exp(-9 * dt); this.hurtFlash = Math.max(0, this.hurtFlash - dt * 2.2); this.houseHit = Math.max(0, this.houseHit - dt * 3); this.coinPulse = Math.max(0, this.coinPulse - dt * 5); this.capShake = Math.max(0, this.capShake - dt * 2);
      if (this.banner && (this.banner.t += dt) > (this.banner.boss ? 2.6 : 1.5)) this.banner = null;
      const sim = this.g.sim;
      if (this.syn && (this.syn.t += dt) > 2.4) this.syn = null;
      if (this.mut && !this.g.menus.top) { if (!this.mut.t) this.g.audio.play('mutator'); if ((this.mut.t += dt) > 3.6) this.mut = null; }
      if (sim) { for (const b of sim.bears()) Anim.update(this.anim(b), b.bear, simDt); this.nums.update(dt); this.nums.flush(sim, this.t); if (this.pot && (this.pot.t += dt) > this.POT_T) this.pot = null; const mu = sim.mutator; if (mu && this.g.live) FB.mutatorAmbient(this, mu.id, dt); if (sim.event && sim.event.kind === 'petals' && Math.random() < dt * 14) FB.petalGust(this, 1); }
      for (const gh of this.ghosts) Anim.update(gh.a, gh.bear, dt);
      const L = this.L;
      if ((this.petT -= dt) <= 0) { this.petT = 0.45; this.fx.add({ kind: 'petal', x: FB.rand(-20, L.W * 0.9), y: -10, vx: FB.rand(12, 34), vy: FB.rand(24, 46), size: FB.rand(4, 7.5) * L.s, life: 9, vr: FB.rand(-1.4, 1.4), col: FB.pick(['#ffb0cc', '#ffd9e6', '#ffb36a']) }); if (!this.g.lowFx) this.fx.add({ kind: 'ember', x: FB.rand(0, L.board && sim ? L.board.w : L.W), y: (sim ? L.board.h : L.H) * FB.rand(0.5, 1), vy: -FB.rand(14, 34), vx: FB.rand(-6, 6), size: FB.rand(1.2, 2.4) * L.s, life: FB.rand(2.5, 4.5), rot: Math.random() * 6 }); if (this.g.lowFx) this.fx.list.pop(); if (!sim && L.pot) this.fx.add({ kind: 'steam', x: L.pot.x, y: L.pot.y, vy: -30, size: 11 * L.s, life: 2.2, rot: Math.random() * 6 }); if (sim && L.house) this.fx.add({ kind: 'steam', x: L.house.x + FB.rand(-3, 3), y: L.house.y - L.house.w * 0.28, vy: -20, size: 6 * L.s, life: 1.8, rot: Math.random() * 6 }); }
    }

    drawBearFull(c, b, x, y, size, o) {
      const a = this.anim(b), z = this.scaleOf(b), S = FB.BEAR_LOOK[b.bear].S * z, L = this.L;
      const mu = this.g.sim && this.g.sim.mutator, big = mu && mu.head ? mu.head * (1 + 0.035 * Math.sin(this.t * 6 + b.id)) : 1; // big heads bob to the beat
      const paint = (q) => FB.drawBear(q, b.bear, x, y, size, a, Object.assign({ trueScale: z, evo: b.evo, head: big, crown: !!(mu && mu.crown) }, o)); if (b === (this.g.drag && this.g.drag.bear)) paint(c); else this.g.lazy(c, 'b' + b.id, 2, b.id, x, y, FB.bearRoom(b.bear, size), paint);
      if (a.flash > 0.02) { c.globalAlpha = a.flash * 0.85; c.fillStyle = '#fffbe0'; D.ell(c, x, y - size * S * 0.5, size * S * 0.5, size * S * 0.58); c.fill(); c.globalAlpha = 1; }
      const n = b.star, r = Math.max(5.2, size * (n === 3 ? 0.125 : 0.11)), ty = y - size * S * (b.bear === 'pop' ? 1.12 : 1.08) - (a.hop * size) / 100 - r * 0.4 - (b.evo ? size * 0.07 : 0) - (big - 1) * size * 0.42 - (mu && mu.crown ? size * 0.2 : 0) + Math.sin(a.t * 2.4) * 1.2;
      if (a.pop > 0.7) for (let i = 0; i < n; i++) { const q = i - (n - 1) / 2; FB.Icon.star(c, x + q * r * 1.75, ty + Math.abs(q) * r * 0.32, r); }
      if (b.buff > 0) { const q = a.t * 2.2; for (let i = 0; i < 2; i++) { const an = q + i * Math.PI; D.ell(c, x + Math.cos(an) * size * 0.46, y - size * 0.34 + Math.sin(an) * size * 0.16, size * 0.055, size * 0.055); D.fs(c, 'rgba(255,190,225,.55)', '#ff7fb8', 1.3); } }
      if (b.stun > 0) for (let i = 0; i < 3; i++) { const q = a.t * 5 + (i * TAU) / 3; D.star(c, x + Math.cos(q) * size * 0.3, y - size * S * 0.98 + Math.sin(q) * size * 0.08, size * 0.075, 0.45); D.fs(c, '#ffe04a', '#8a5200', 1.2); }
      return L;
    }

    drawWorld(c) {
      const g = this.g, sim = g.sim, L = this.L, u = L.u, list = [], drag = g.drag && g.drag.moved ? g.drag.bear : null, sel = g.selected ? sim.find(g.selected) : null, act = drag || sel;
      c.save(); c.beginPath(); c.rect(L.board.x, L.board.y, L.board.w, L.board.h); c.clip();
      if (this.shake > 0.3 && g.save.settings.shake) c.translate(Math.sin(this.t * 71) * this.shake, Math.cos(this.t * 83) * this.shake * 0.7);
      this.drawKoi(c); this.drawNight(c); if (sim.mutator) FB.mutatorBack(this, c, sim.mutator.id);
      if (g.mode === 'prep' && !g.menus.top) this.drawRoute(c);
      for (const e of sim.enemies) if (e.aim) { // tea-master pour warning
        const p = L.project(e.aim.x, e.aim.y), k = clamp(1 - e.cast / 1.4, 0, 1), rx = e.aim.r * u, ry = rx * L.k; FB.glow.ring(p.x, p.y, rx, ry, 9, '#ff5a4a', 0.8); D.ell(c, p.x, p.y, rx, ry); D.fs(c, `rgba(255,70,60,${0.2 + 0.12 * Math.sin(this.t * 14)})`, '#fff', 3.4); D.ell(c, p.x, p.y, rx * k, ry * k); D.fs(c, 'rgba(255,90,70,.4)');
      }
      for (const e of sim.enemies) if (e.boss && !e.dead && e.cast > 0 && (e.castKind === 'steam' || e.castKind === 'slash')) { // stun radius of a boss that is winding up
        const p = L.project(e.x, e.y), T = e.castKind === 'steam' ? 1.2 : 0.8, k = clamp(1 - e.cast / T, 0, 1), rx = (e.castKind === 'steam' ? 2.35 : 1.9) * u, ry = rx * L.k, col = e.castKind === 'steam' ? '#ffb04a' : '#c890ff'; D.ell(c, p.x, p.y, rx, ry); D.fs(c, FB.rgba(col, 0.13), '#fff', 2.6); D.ell(c, p.x, p.y, rx * k, ry * k); D.fs(c, FB.rgba(col, 0.26), col, 3); FB.glow.ring(p.x, p.y, rx, ry, 9, col, 0.7);
      }
      // placement affordances
      if (act) for (const q of L.cells) {
        const o = sim.at(q.col, q.row), ok = !o || o === act ? 0 : sim.canMerge(act, o) ? 2 : 1, hov = g.hoverCell && g.hoverCell.col === q.col && g.hoverCell.row === q.row, full = act.slot >= 0 && sim.grid.size >= sim.deployCap;
        if (ok === 1 && !hov) continue;
        const pu = 0.5 + 0.5 * Math.sin(this.t * 5), m = 4; if (!o && full && !hov) continue;
        D.rr(c, q.x + m, q.y + m, q.w - m * 2, q.h - m * 2, 7); D.fs(c, ok === 2 ? `rgba(255,216,64,${0.4 + pu * 0.3})` : hov ? (full && !o ? 'rgba(255,90,80,.5)' : 'rgba(255,255,255,.6)') : `rgba(255,255,255,${0.16 + pu * 0.14})`, ok === 2 ? '#e8951a' : hov ? '#fff' : 'rgba(255,255,255,.7)', hov || ok === 2 ? 3 : 1.6);
      }
      // range preview
      let rc = null; if (drag && g.hoverCell) rc = FB.cellPos(g.hoverCell.col, g.hoverCell.row); else if (sel && sel.col >= 0 && !drag) rc = sel;
      if (rc) { const st = sim.statsOf(act), p = L.project(rc.x, rc.y), col = FB.BEARS[act.bear].color; D.ell(c, p.x, p.y, st.range * u, st.range * u * L.k); c.setLineDash([9, 7]); c.lineDashOffset = -this.t * 22; D.fs(c, FB.rgba(col, 0.2), '#fff', 2.6); c.setLineDash([]); if (st.buffR) { D.ell(c, p.x, p.y, st.buffR * u, st.buffR * u * L.k); D.fs(c, 'rgba(255,127,184,.22)', '#ff7fb8', 2.4); } }
      // depth-sorted actors
      for (const b of sim.grid.values()) if (b !== drag) { const f = this.feet(b); list.push({ y: f.y, b, f }); }
      for (const e of sim.enemies) { const p = L.project(e.x, e.y); list.push({ y: p.y + (e.boss ? 2 : 0), e, p }); if (e.type === 'dragon') for (let i = 5; i > 0; i--) { const d = e.d - i * 0.38; if (d < (L.portrait ? -0.7 : 0.7)) continue; const w = FB.pathAt(d), q = L.project(w.x, w.y); list.push({ y: q.y - 1, seg: i, p: q, lit: e.shield > 0, t: e.t }); } }
      list.sort((a, b) => a.y - b.y); const top = [];
      const size = u * (L.portrait ? 0.96 : 0.86);
      for (const it of list) {
        if (it.b) {
          const b = it.b, a = this.anim(b); if (this.hidden.has(b.id)) continue;
          FB.softLight(c, it.f.x, it.f.y - size * 0.34, size * 0.86, size * 0.8, b.bear === 'ink' ? '#ffb86a' : '#ffa94a', b.bear === 'ink' ? 0.62 : 0.42); // lantern halo, so nobody melts into the dusk
          FB.drawCushion(c, it.f.x, it.f.y - 2, u * 0.37, a.mergeHide ? a.mergeHide - 1 : b.star, this.t, 0.42);
          if (sel === b) { D.ell(c, it.f.x, it.f.y - 1, u * 0.5, u * 0.27); D.fs(c, null, '#fff', 3); }
          else if (act && act !== b && sim.canMerge(act, b)) { D.ell(c, it.f.x, it.f.y - 1, u * (0.46 + 0.05 * Math.sin(this.t * 7)), u * 0.27); D.fs(c, null, '#ffd23e', 4); }
          this.drawBearFull(c, a.mergeHide ? Object.assign({}, b, { star: a.mergeHide - 1 }) : b, it.f.x, it.f.y, size, { shadow: false });
        } else if (it.seg) FB.drawDragonSeg(c, it.p.x, it.p.y, u * 1.25, it.seg, it.t, it.lit);
        else {
          if (it.e.boss) top.push(it); else this.drawFoe(c, it);
        }
      }
      for (const gh of this.ghosts) if (!gh.ui) FB.drawBear(c, gh.bear, gh.x, gh.y, gh.size, gh.a, { shadow: false });
      for (const p of sim.projectiles) if (!top.length || p.kind === 'glacier') this.drawProj(c, p); // the giant snowball rolls behind a boss, too
      FB.drawSurprise(this, c); this.fx.draw(c, false, false, top.length ? 1 : 0); FB.glow.flush(c);
      if (top.length) { for (const it of top) this.drawFoe(c, it); for (const p of sim.projectiles) if (p.kind !== 'glacier') this.drawProj(c, p); this.fx.draw(c, false, false, 2); } // smoke, rings and bloom stay behind the boss; only shots and small sparks cross him
      this.nums.draw(c);
      if (this.houseHit > 0) { const h = L.house; c.globalAlpha = this.houseHit * 0.5; c.fillStyle = '#ff4a4a'; D.rr(c, h.x - h.w * 0.5, h.y - h.w * 0.7, h.w, h.w * 0.72, 12); c.fill(); c.globalAlpha = 1; }
      c.restore();
      if (this.hurtFlash > 0) { const B = L.board, v = c.createRadialGradient(B.w / 2, B.h / 2, Math.min(B.w, B.h) * 0.3, B.w / 2, B.h / 2, Math.max(B.w, B.h) * 0.7); v.addColorStop(0, 'rgba(255,40,40,0)'); v.addColorStop(1, `rgba(230,30,40,${0.55 * this.hurtFlash})`); c.fillStyle = v; c.fillRect(B.x, B.y, B.w, B.h); }
    }

    /** One enemy with its light, body and health bar. */
    drawFoe(c, it) {
      const L = this.L, u = L.u; {
          const e = it.e, w = L.portrait ? e.dy : e.dx; if (Math.abs(w) > 0.3) e.face = w > 0 ? 1 : -1;
          const fade = L.portrait ? 1 : clamp((e.d - 0.45) / 0.45, 0, 1); if (fade < 0.02) return;
          c.globalAlpha = fade; { const q = u * e.size * (e.boss ? 0.95 : 0.72), cy = it.p.y - u * (0.42 * e.size + (e.fly || 0) * 0.55) * (e.boss && L.portrait ? 0.78 : 1); FB.softLight(c, it.p.x, cy, q, q, e.boss ? FB.BOSS_COLORS[e.type] : '#ffe0b0', e.boss ? 0.38 : 0.5); } const px = e.boss && L.portrait ? u * 0.78 : u, z = px * e.size, fly = (e.fly || 0) * px * 0.55; this.g.lazy(c, 'e' + e.id, 2, e.id, it.p.x, it.p.y, [z * 1.15, z * 1.75 + fly, z * 1.15, z * 0.35], (q) => FB.drawEnemy(q, e, it.p.x, it.p.y, px, e.face || 1)); c.globalAlpha = 1;
          if (!e.boss && e.hp < e.maxHp) { const bw = u * (0.5 + 0.1 * e.size), by = it.p.y - u * (e.size * 1.02 + (e.fly || 0) * 0.55) - 4; c.fillStyle = 'rgba(50,20,10,.8)'; D.rr(c, it.p.x - bw / 2 - 1.5, by - 1.5, bw + 3, 7, 3); c.fill(); c.fillStyle = e.hp / e.maxHp > 0.5 ? '#7ed957' : e.hp / e.maxHp > 0.25 ? '#ffc23a' : '#ff5a4a'; D.rr(c, it.p.x - bw / 2, by, Math.max(2, (bw * e.hp) / e.maxHp), 4, 2); c.fill(); }
      }
    }
    /** Swinging, flickering lanterns under the eaves. Their rope and the light pools on the ground are baked into the backdrop. */
    drawNight(c) {
      const L = this.L, t = this.t; if (!L.lanterns) return; for (const q of L.lanterns) FB.drawLantern(c, q.x, q.y, q.r, q.kind, t, q.seed, { d: this.g.dpr });
    }
    /** Marching chevrons show where trouble comes in and where it is heading. */
    drawRoute(c) {
      const L = this.L, u = L.u, z = u * 0.15; c.lineCap = c.lineJoin = 'round';
      for (let d = 0.9; d < FB.PATH_LEN - 0.5; d += 1.05) {
        const k = 0.5 + 0.5 * Math.sin(this.t * 4 - d * 0.75); if (k < 0.12) continue; const w = FB.pathAt(d), p = L.project(w.x, w.y), a = L.portrait ? Math.atan2(w.dx, w.dy) : Math.atan2(w.dy, w.dx); c.save(); c.translate(p.x, p.y); c.rotate(a); c.globalAlpha = k * (d < 4 ? 1 : 0.62); c.beginPath(); c.moveTo(-z * 0.55, -z); c.lineTo(z * 0.55, 0); c.lineTo(-z * 0.55, z); D.fs(c, null, '#fff', u * 0.13); D.fs(c, null, d < 4 ? '#ef4a3c' : '#e8952a', u * 0.075); c.restore();
      }
      const q = L.project(1, L.portrait ? 0.12 : 0.55), b = Math.abs(Math.sin(this.t * 4)) * u * 0.1; c.globalAlpha = 1; c.save(); c.translate(q.x + (L.portrait ? u * 0.18 + b : 0), q.y + (L.portrait ? 0 : -u * 0.24 + b)); D.ell(c, 0, 0, u * 0.24, u * 0.24); D.fs(c, '#ef4a3c', '#fff', 3); FB.Icon.skull(c, 0, 0, u * 0.15); c.restore();
    }
    drawKoi(c) {
      const P = this.L.pond, u = this.L.u, t = this.t; if (!P) return;
      for (let i = 0; i < 3; i++) {
        const a = t * (0.32 + i * 0.07) * (i % 2 ? -1 : 1) + i * 2.1, q = 0.6 - i * 0.1, x = P.x + Math.cos(a) * P.rx * q, y = P.y + Math.sin(a) * P.ry * q, dir = Math.atan2(Math.cos(a) * P.ry, -Math.sin(a) * P.rx) + (i % 2 ? Math.PI : 0), r = u * 0.13;
        c.save(); c.translate(x, y); c.rotate(dir); const w = Math.sin(t * 7 + i) * 0.35; c.globalAlpha = 0.9;
        c.beginPath(); c.moveTo(-r * 0.9, 0); c.lineTo(-r * 1.75, -r * 0.5 + w * r); c.lineTo(-r * 1.75, r * 0.5 + w * r); c.closePath(); D.fs(c, '#ffb08a'); D.ell(c, 0, 0, r * 1.15, r * 0.5); D.fs(c, '#fff6ea', 'rgba(120,60,40,.45)', 1); D.ell(c, r * 0.3, -r * 0.08, r * 0.42, r * 0.3); D.fs(c, ['#ff6a3a', '#ffb02e', '#e8454a'][i]); D.ell(c, -r * 0.5, r * 0.08, r * 0.3, r * 0.22); D.fs(c, ['#ff6a3a', '#ffb02e', '#e8454a'][i]); c.restore();
      }
      const k = (t * 0.5) % 1; c.globalAlpha = 0.5 * (1 - k); D.ell(c, P.x - P.rx * 0.2, P.y + P.ry * 0.2, P.rx * (0.1 + k * 0.4), P.rx * (0.1 + k * 0.4) * 0.6); D.fs(c, null, '#fff', 1.6); c.globalAlpha = 1;
    }

    drawProj(c, p) {
      const L = this.L, u = L.u;
      if (p.kind === 'glacier') { // giant rolling snowball
        const k = clamp(p.t / p.T, 0, 1), q = L.project(p.x, p.y), r = u * (0.24 + 0.16 * k) * (1 + (p.star - 3) * 0.1), y = q.y - r * 0.9 - (k < 1 ? Math.sin(k * Math.PI) * u * 0.8 : 0), a = -(p.d || 0) * 3; D.softShadow(c, q.x, q.y, r, r * 0.4, 0.4); D.ell(c, q.x, y, r, r); D.fs(c, '#f2fbff', '#4f9cca', 2.6); c.save(); c.translate(q.x, y); c.rotate(a); for (const [x, yy, w] of [[-0.4, -0.3, 0.3], [0.35, 0.3, 0.26], [0.3, -0.45, 0.16]]) { D.ell(c, x * r, yy * r, w * r, w * r * 0.7); D.fs(c, '#b8e2f6'); } c.restore(); D.ell(c, q.x - r * 0.35, y - r * 0.42, r * 0.26, r * 0.18, -0.6); D.fs(c, '#fff');
        if (k >= 1 && Math.random() < 0.5) this.fx.add({ kind: 'puff', x: q.x, y: q.y, vx: FB.rand(-30, 30), vy: -20, size: 6 * L.s, life: 0.4, col: '#eefaff' }); return;
      }
      const k = clamp(p.t / p.T, 0, 1), dist = Math.hypot(p.tx - p.x0, p.ty - p.y0), lob = { carrot: 0.55, snow: 0.34, bubble: 0.12, shuriken: 0.02, rocket: 0.04, bamboo: 0.62, wave: 0, prism: 0.2 }[p.kind] * dist * u;
      const at = (q) => { const a = L.project(lerp(p.x0, p.tx, q), lerp(p.y0, p.ty, q)); return { x: a.x, y: a.y - lerp(u * 0.42, u * (0.35 + (p.tz || 0) * 0.55), q) - Math.sin(q * Math.PI) * lob }; };
      const a = at(k), s = 0.85 + p.star * 0.2; if (!this.g.lowFx && FB.glow.on) FB.softLight(c, a.x, a.y, u * 0.42 * s, u * 0.42 * s, p.crit ? '#ffd23e' : PROJ[p.kind] || '#ffd23e', 0.42);
      if (lob > u * 0.3) { const g = L.project(p.x, p.y); D.ell(c, g.x, g.y, u * 0.12, u * 0.06); D.fs(c, 'rgba(50,30,10,.25)'); }
      if (p.kind === 'wave') { const b = at(Math.max(0, k - 0.05)), an = Math.atan2(a.y - b.y, a.x - b.x), r = u * 0.46; c.save(); c.translate(a.x, a.y); c.rotate(an); for (const [w, col] of [[1, p.crit ? 'rgba(255,190,40,.55)' : 'rgba(255,90,80,.5)'], [0.72, '#fff']]) { c.beginPath(); c.moveTo(-r * 0.4, -r * w); c.quadraticCurveTo(r * 0.95 * w, 0, -r * 0.4, r * w); c.quadraticCurveTo(r * 0.24 * w, 0, -r * 0.4, -r * w); D.fs(c, col); } c.restore(); return; }
      if (p.kind === 'prism') { const r = u * 0.2 * s, h = (this.t * 240 + p.id * 40) % 360; for (let i = 1; i < 6; i++) { const q = at(Math.max(0, k - i * 0.05)); c.globalAlpha = 0.5 - i * 0.08; D.ell(c, q.x, q.y, r * (1 - i * 0.12), r * (1 - i * 0.12)); D.fs(c, `hsl(${(h + i * 50) % 360},95%,70%)`); } c.globalAlpha = 1; D.ell(c, a.x, a.y, r, r); D.fs(c, `hsla(${h},95%,82%,.7)`, `hsl(${h},85%,60%)`, 2.4); D.ell(c, a.x - r * 0.35, a.y - r * 0.4, r * 0.26, r * 0.18, -0.6); D.fs(c, '#fff'); return; }
      if (p.kind === 'bamboo') { D.ell(c, a.x, a.y, 1, 1); c.save(); c.translate(a.x, a.y); c.rotate(p.t * 11 + p.id); const r = u * 0.13; D.rr(c, -r, -r * 1.7, r * 2, r * 3.4, r * 0.6); D.fs(c, '#86bd55', '#33612a', 2); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); D.fs(c, null, '#33612a', 1.8); c.restore(); const f = 0.6 + 0.4 * Math.sin(p.t * 50); D.star(c, a.x, a.y - u * 0.2, u * 0.09 * f + 2, 0.4, 5); D.fs(c, '#ffb52e'); return; }
      if (p.kind === 'rocket') { const b = at(Math.max(0, k - 0.06)), ang = Math.atan2(a.y - b.y, a.x - b.x) - Math.PI / 2; for (let i = 1; i < 7; i++) { const q = at(Math.max(0, k - i * 0.055)), r = u * 0.17 * (1 - i * 0.12); c.globalAlpha = 0.75 - i * 0.1; D.ell(c, q.x, q.y, r, r); D.fs(c, i < 3 ? '#fff0a0' : i < 5 ? '#ffb03c' : '#f0e4d4'); } c.globalAlpha = 1; FB.drawCarrot(c, a.x, a.y, ang, u * 0.95); return; }
      if (p.kind === 'carrot') { const b = at(Math.max(0, k - 0.06)), ang = Math.atan2(a.y - b.y, a.x - b.x) - Math.PI / 2; for (let i = 1; i < 5; i++) { const q = at(Math.max(0, k - i * 0.05)); c.globalAlpha = 0.4 - i * 0.08; D.ell(c, q.x, q.y, u * 0.1 * s * (1 - i * 0.12), u * 0.1 * s * (1 - i * 0.12)); D.fs(c, p.star > 1 ? '#ffd23e' : '#ffe0b0'); } c.globalAlpha = 1; FB.drawCarrot(c, a.x, a.y, ang, u * 0.5 * s); }
      else if (p.kind === 'snow') { for (let i = 1; i < 4; i++) { const q = at(Math.max(0, k - i * 0.07)); c.globalAlpha = 0.42 - i * 0.1; D.ell(c, q.x, q.y, u * 0.12 * s, u * 0.12 * s); D.fs(c, '#d6f3ff'); } c.globalAlpha = 1; D.ell(c, a.x, a.y, u * 0.155 * s, u * 0.155 * s); D.fs(c, '#f2fbff', '#6eb4dc', 1.8); D.ell(c, a.x - u * 0.05, a.y - u * 0.05, u * 0.05, u * 0.04); D.fs(c, '#fff'); D.ell(c, a.x + u * 0.04, a.y + u * 0.05, u * 0.06, u * 0.04); D.fs(c, 'rgba(140,205,240,.7)'); }
      else if (p.kind === 'bubble') { const r = u * 0.16 * s, w = Math.sin(p.t * 24) * 0.1; c.save(); c.translate(a.x, a.y); c.scale(1 + w, 1 - w); D.ell(c, 0, 0, r, r); D.fs(c, 'rgba(255,186,222,.45)', '#ff7fb8', 1.8); c.beginPath(); c.arc(0, 0, r * 0.72, 0.4, 1.5); D.fs(c, null, 'rgba(150,220,255,.95)', 1.8); D.ell(c, -r * 0.35, -r * 0.4, r * 0.25, r * 0.17, -0.6); D.fs(c, '#fff'); c.restore(); }
      else { const b = at(Math.max(0, k - 0.3)); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(a.x, a.y); c.lineCap = 'round'; D.fs(c, null, p.crit ? 'rgba(255,190,40,.7)' : 'rgba(150,140,200,.5)', u * 0.07); D.star(c, a.x, a.y, u * 0.17 * s, 0.34, 4, p.t * 32); D.fs(c, p.crit ? '#ffd23e' : p.star > 1 ? '#cfc4ff' : '#eef0fa', '#2a2638', 1.7); D.ell(c, a.x, a.y, u * 0.035, u * 0.035); D.fs(c, '#2a2638'); }
    }
  };
})();
