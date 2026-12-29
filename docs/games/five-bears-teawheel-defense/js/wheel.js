/* wheel.js - the three-ring Tea-Wheel: ring tables, result rules, spin animation and rendering */
(function () {
  'use strict';
  const FB = window.FB, TAU = FB.TAU;

  /* ---------- rules (pure) ---------- */
  FB.RINGS = [
    ['pop', 'coin', 'ink', 'mochi', 'lotus', 'dot', 'bao', 'ink'],
    ['dot', 'bao', 'lotus', 'pop', 'mochi', 'coin', 'ink', 'bao'],
    ['bao', 'pop', 'dot', 'coin', 'mochi', 'ink', 'lotus', 'pop'],
  ];
  const SECT = 8, SA = TAU / SECT;
  FB.rollRings = (rng, rings) => (rings || FB.RINGS).map((r) => r[(rng() * r.length) | 0]);
  /** Which wedge gives way to a new tile: the most common other bear, preferably not next to the same symbol. */
  FB.pickSector = (ring, sym) => {
    const n = {}; let best = 0, top = -1e9;
    for (const s of ring) n[s] = (n[s] || 0) + 1;
    ring.forEach((s, k) => {
      if (!FB.BEARS[s] || s === sym) return;
      const L = ring.length, q = n[s] * 10 - (ring[(k + 1) % L] === sym || ring[(k + L - 1) % L] === sym ? 4 : 0) + ((k * 5) % 8) * 0.1;
      if (q > top) { top = q; best = k; }
    });
    return best;
  };
  /** Best match wins; lotus is wild; coins pay on top (golden wedge = 2); a golden teacup doubles the bears. */
  FB.judgeRings = (res, rng) => {
    let coins = 0, lotus = 0, cups = 0, best = null;
    const n = {};
    for (const s of res) {
      if (s === 'coin') coins++;
      else if (s === 'gold') coins += 2;
      else if (s === 'cup') cups++;
      else if (s === 'lotus') lotus++;
      else { n[s] = (n[s] || 0) + 1; if (!best || n[s] > n[best]) best = s; }
    }
    const matches = Math.min(3, best ? n[best] + lotus : lotus);
    if (!best) best = FB.BEAR_IDS[(rng() * 5) | 0];
    return { bear: best, coins, matches, cups, star: matches >= 2 ? 2 : 1, copies: (matches >= 3 ? 2 : 1) * (cups ? 2 : 1) };
  };

  /* ---------- presentation ---------- */
  const BANDS = [[1, 0.735], [0.735, 0.49], [0.49, 0.265]];
  const RING_WOOD = ['#2f7a68', '#245f5a', '#348270']; // jade lacquer
  const WEDGE = { pop: '#ffd27a', dot: '#ffb3cf', mochi: '#dff3ff', ink: '#a9a6c9', bao: '#ffc08a', coin: '#ffe45e', lotus: '#c9f0c0', gold: '#ffb300', cup: '#fff0a0' };

  FB.Wheel = class Wheel {
    constructor(onTick) {
      this.rot = [0.2, -0.5, 0.9]; this.spin = null; this.onTick = onTick || (() => {});
      this.glow = 0; this.flash = 0; this.result = null; this.matched = [false, false, false]; this.t = 0; this.kick = 0; this.cache = null; this.idle = true; this.hist = [[], [], []]; this.vel = [0, 0, 0];
      this.rings = FB.RINGS.map((r) => r.slice()); this.fresh = []; this.waiting = null; this.preview = null; this.rainbow = false; this.petals = 0; this.speed = 1;
    }
    /** Swap in a new ring table; changed = [[ring, sector]] gets a pop-in glow. Waits for a running spin. */
    setRings(rings, changed) {
      if (this.spin) { this.waiting = [rings, changed]; return; }
      this.rings = rings.map((r) => r.slice()); this.cache = null; this.waiting = null; this.fresh = (changed || []).map(([ring, k]) => ({ ring, k, t: 0 }));
    }
    get spinning() { return !!this.spin; }
    /** Start animating so that each ring stops with its result under the top pointer. */
    /** keep = [bool x3]: rings that hold still (smart reroll). */
    start(result, onDone, keep) {
      this.idle = false; this.result = null; this.glow = 0; this.matched = [false, false, false];
      this.spin = {
        t: 0, onDone, result, last: [0, 0, 0], keep: keep || null,
        rings: result.map((sym, i) => {
          if (keep && keep[i]) return { from: this.rot[i], to: this.rot[i], dur: 0, stop: true };
          const idxs = this.rings[i].map((s, k) => (s === sym ? k : -1)).filter((k) => k >= 0);
          const idx = idxs[(Math.random() * idxs.length) | 0] || 0, dir = i % 2 ? -1 : 1;
          const from = this.rot[i];
          const want = -(idx * SA) + (Math.random() - 0.5) * SA * 0.35; // sector centre at pointer
          let delta = (((want - from) % TAU) + TAU) % TAU;
          if (dir < 0) delta -= TAU;
          return { from, to: from + delta + dir * TAU * (3 + i), dur: 1.15 + i * 0.42, stop: false };
        }),
      };
    }
    update(dt) { const was = this.rot.slice(); this.turn(dt); if (dt > 0) this.track(was, dt); }
    /** Remembers how far each ring turned in the last few frames; draw() smears it with that. Slow turning is never recorded. */
    track(was, dt) {
      const n = FB.fx.wheel ? 3 + FB.fx.wheel * 2 : 0; for (let i = 0; i < 3; i++) { const h = this.hist[i], v = this.spin && !this.spin.rings[i].stop ? this.rot[i] - was[i] : 0; this.vel[i] = v / dt; if (n && Math.abs(v) / dt > 1.3) h.push(v); else h.splice(0, 2); if (h.length > n) h.splice(0, h.length - n); }
    }
    turn(dt) {
      this.t += dt; this.petals += dt * (this.spin ? 2.6 : 0.3);
      if (this.fresh.length) { for (const f of this.fresh) f.t += dt; this.fresh = this.fresh.filter((f) => f.t < 2.6); }
      this.flash = Math.max(0, this.flash - dt * 1.6);
      this.kick *= Math.exp(-14 * dt);
      if (!this.spin) {
        this.glow = Math.max(0, this.glow - dt * 0.28);
        if (this.idle) { this.rot[0] += dt * 0.1; this.rot[1] -= dt * 0.13; this.rot[2] += dt * 0.17; }
        return;
      }
      const s = this.spin;
      s.t += dt * this.speed;
      let live = false;
      s.rings.forEach((r, i) => {
        if (r.stop) return;
        const k = Math.min(1, s.t / r.dur);
        this.rot[i] = r.from + (r.to - r.from) * FB.ease.outQuint(Math.pow(k, 0.86));
        const sector = Math.floor(this.rot[i] / SA + 0.5);
        if (sector !== s.last[i]) { s.last[i] = sector; this.kick = 1; this.onTick(i, k); }
        if (k >= 1) { r.stop = true; this.rot[i] = r.to % TAU; this.kick = 1.6; this.onTick(i, 1, true); } else live = true;
      });
      if (!live && s.t > Math.max(...s.rings.map((r) => r.dur)) + 0.12) {
        this.spin = null; this.result = s.result;
        const j = FB.judgeRings(s.result, Math.random); if (this.waiting) this.setRings(...this.waiting);
        if (j.matches >= 2) { this.matched = s.result.map((x) => x === 'lotus' || x === j.bear); this.glow = j.matches >= 3 ? 1.6 : 1; }
        this.flash = 1;
        s.onDone();
      }
    }

    /** Pre-render the three rings and table rim at the current size. */
    build(R, dpr) {
      const px = R * dpr;
      if (this.cache && Math.abs(this.cache.px - px) < 0.5) return this.cache;
      const rings = BANDS.map(([o, inn], i) => {
        const S = px * o * 2 + 4, k = FB.D.canvas(S, S), c = k.getContext('2d');
        c.translate(S / 2, S / 2);
        const ro = px * o, ri = px * inn, u = px / 165;
        for (let q = 0; q < SECT; q++) {
          const sym = this.rings[i][q], a0 = -Math.PI / 2 + (q - 0.5) * SA, a1 = a0 + SA;
          c.beginPath(); c.arc(0, 0, ro, a0, a1); c.arc(0, 0, ri, a1, a0, true); c.closePath();
          const g = c.createRadialGradient(0, 0, ri, 0, 0, ro), wood = q % 2 ? RING_WOOD[i] : FB.mix(RING_WOOD[i], '#8fe8c8', 0.22);
          g.addColorStop(0, FB.mix(wood, '#0c1c30', 0.4)); g.addColorStop(0.25, wood); g.addColorStop(0.85, FB.mix(wood, '#c8ffe8', 0.2)); g.addColorStop(1, FB.mix(wood, '#0c1c30', 0.2));
          c.fillStyle = g; c.fill(); c.globalAlpha = 0.34; c.fillStyle = WEDGE[sym]; c.fill(); c.globalAlpha = 1;
          c.save(); c.clip();
          const rng = FB.makeRng(i * 100 + q); // grain follows each plank
          c.rotate((a0 + a1) / 2);
          for (let n = 0; n < 9; n++) { const y = (rng() - 0.5) * ro * 0.9; c.strokeStyle = rng() > 0.5 ? 'rgba(6,30,34,.24)' : 'rgba(190,255,226,.16)'; c.lineWidth = u * (0.6 + rng()); c.beginPath(); c.moveTo(ri * 0.8, y); c.quadraticCurveTo((ri + ro) / 2, y + (rng() - 0.5) * 8 * u, ro, y); c.stroke(); }
          c.restore();
        }
        // carved grooves
        for (let q = 0; q < SECT; q++) {
          const a = -Math.PI / 2 + (q - 0.5) * SA, x = Math.cos(a), y = Math.sin(a);
          c.lineCap = 'round';
          c.beginPath(); c.moveTo(x * ri, y * ri); c.lineTo(x * ro, y * ro); c.strokeStyle = '#e8b04a'; c.lineWidth = 2.4 * u; c.stroke();
          c.beginPath(); c.moveTo(x * ri + u, y * ri + u); c.lineTo(x * ro + u, y * ro + u); c.strokeStyle = 'rgba(8,30,34,.55)'; c.lineWidth = u; c.stroke();
        }
        for (const [rr, col, lw] of [[ro - 1.5 * u, '#f0b84a', 3.4], [ro - 4.5 * u, 'rgba(8,30,34,.6)', 1.4], [ri + 1.5 * u, '#c98a2a', 3], [ri + 4 * u, 'rgba(8,30,34,.5)', 1.2]]) { c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.strokeStyle = col; c.lineWidth = lw * u; c.stroke(); }
        // icons on lacquered medallions
        const rm = (ro + ri) / 2, ir = Math.min((ro - ri) * 0.455, rm * Math.sin(SA / 2) * 0.86);
        for (let q = 0; q < SECT; q++) {
          const sym = this.rings[i][q], a = q * SA;
          c.save(); c.rotate(a); c.translate(0, -rm);
          FB.D.ell(c, 0, 1.6 * u, ir * 1.08, ir * 1.08); FB.D.fs(c, 'rgba(60,28,8,.45)');
          FB.D.ell(c, 0, 0, ir * 1.06, ir * 1.06);
          const mg = c.createRadialGradient(-ir * 0.3, -ir * 0.4, 0, 0, 0, ir * 1.1); mg.addColorStop(0, '#fffdf2'); mg.addColorStop(1, WEDGE[sym]);
          FB.D.fs(c, mg, sym === 'coin' ? '#b8780c' : sym === 'gold' || sym === 'cup' ? '#e07a00' : '#7a4520', 1.8 * u);
          FB.drawSymbol(c, sym, 0, 0, ir);
          c.restore();
        }
        return k;
      });
      // table rim
      const S = px * 2.44, base = FB.D.canvas(S, S), c = base.getContext('2d'), u = px / 165;
      c.translate(S / 2, S / 2);
      c.fillStyle = 'rgba(50,24,10,.3)'; FB.D.ell(c, 0, 13 * u, px * 1.1, px * 1.09); c.fill();
      FB.D.ell(c, 0, 8 * u, px * 1.095, px * 1.095); FB.D.fs(c, '#5a3410', '#22101a', 2 * u);
      const g = c.createLinearGradient(-px, -px, px, px); g.addColorStop(0, '#ffe08a'); g.addColorStop(0.35, '#e0982e'); g.addColorStop(0.65, '#a8621a'); g.addColorStop(1, '#e8ac44');
      FB.D.ell(c, 0, 0, px * 1.095, px * 1.095); FB.D.fs(c, g, '#4d2610', 2.4 * u);
      FB.D.ell(c, 0, 0, px * 1.045, px * 1.045); FB.D.fs(c, null, 'rgba(255,226,170,.45)', 1.6 * u);
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + TAU / 48; FB.D.ell(c, Math.cos(a) * px * 1.047, Math.sin(a) * px * 1.047, 3.1 * u, 3.1 * u); FB.D.fs(c, i % 2 ? '#7dffd0' : '#fff6d0', i % 2 ? '#0f5a4a' : '#8a5312', u); }
      FB.D.ell(c, 0, 0, px * 1.004, px * 1.004); FB.D.fs(c, '#4d2610');
      return (this.cache = { px, rings, base, smear: [], arcs: {} });
    }

    draw(c, x, y, R, dpr, o) {
      o = o || {}; const power = this.spin ? 0.6 : Math.min(1, this.glow); if (this.power == null) this.power = 0; this.power += (power - this.power) * 0.12;
      FB.drawCircle(c, x, y, R, this.t, this.power, dpr);
      const k = this.build(R, dpr), u = R / 165, D = FB.D;
      c.save(); c.translate(x, y);
      if (this.glow > 0) { // golden jackpot rays
        const a = Math.min(1, this.glow);
        c.globalAlpha = a * 0.6; c.fillStyle = '#ffd94a';
        for (let i = 0; i < 14; i++) { const q = this.t * 0.9 + (i / 14) * TAU; c.beginPath(); c.moveTo(Math.cos(q - 0.09) * R, Math.sin(q - 0.09) * R); c.lineTo(Math.cos(q) * R * (1.24 + 0.06 * Math.sin(this.t * 9 + i)), Math.sin(q) * R * 1.24); c.lineTo(Math.cos(q + 0.09) * R, Math.sin(q + 0.09) * R); c.fill(); }
        c.globalAlpha = 1;
      }
      if (!this.drawStill(c, k)) this.drawRings(c, k, dpr);
      if (this.spin) this.drawBlur(c, k, R, u, dpr);
      // new or previewed wedges glow in place on their ring
      const mark = (ring, k, a, sym) => {
        const [o1, o2] = BANDS[ring], a0 = -Math.PI / 2 + (k - 0.5) * SA; c.save(); c.rotate(this.rot[ring]);
        c.beginPath(); c.arc(0, 0, R * o1 - 2 * u, a0, a0 + SA); c.arc(0, 0, R * o2 + 2 * u, a0 + SA, a0, true); c.closePath(); c.fillStyle = `rgba(255,240,120,${0.35 * a})`; c.fill(); c.strokeStyle = `rgba(255,236,90,${a})`; c.lineWidth = 5 * u; c.stroke();
        if (sym) { const rm = R * (o1 + o2) / 2, z = R * (o1 - o2) * 0.46 * (1 + 0.08 * Math.sin(this.t * 7)); c.rotate(k * SA); c.translate(0, -rm); D.ell(c, 0, 0, z, z); D.fs(c, '#fffdf2', '#e8951a', 3 * u); FB.drawSymbol(c, sym, 0, 0, z * 0.94); }
        c.restore();
      };
      if (this.focusSym && !this.spin) this.rings.forEach((r, i) => r.forEach((s, q) => { if (s === this.focusSym) mark(i, q, 0.55 + 0.2 * Math.sin(this.t * 4 + q), null); })); // the focused family shines
      for (const f of this.fresh) { const q = Math.min(1, f.t / 0.35); mark(f.ring, f.k, Math.max(0, 1 - f.t / 2.6), f.t < 0.7 ? this.rings[f.ring][f.k] : null); if (q < 1) { const [o1, o2] = BANDS[f.ring], an = -Math.PI / 2 + f.k * SA + this.rot[f.ring], rm = R * (o1 + o2) / 2; D.ell(c, Math.cos(an) * rm, Math.sin(an) * rm, R * 0.3 * q, R * 0.3 * q); D.fs(c, null, `rgba(255,255,255,${1 - q})`, 6 * u); } }
      if (this.preview) for (const [ring, k, sym] of this.preview) mark(ring, k, 0.75 + 0.25 * Math.sin(this.t * 7), sym);
      // result window
      const res = !this.spin && this.result;
      for (let i = 0; i < 3; i++) {
        const [o1, o2] = BANDS[i], a0 = -Math.PI / 2 - SA / 2, a1 = a0 + SA, gold = res && this.matched[i];
        c.beginPath(); c.arc(0, 0, R * o1 - 2 * u, a0, a1); c.arc(0, 0, R * o2 + 2 * u, a1, a0, true); c.closePath();
        if (res) { if (gold) { c.fillStyle = `rgba(255,226,80,${0.18 + 0.16 * Math.sin(this.t * 7)})`; c.fill(); } c.strokeStyle = gold ? '#ffe04a' : 'rgba(255,248,224,.75)'; c.lineWidth = (gold ? 5 : 2.6) * u; c.stroke(); }
      }
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, R * BANDS[i][0] - 2 * u, 0, TAU); c.strokeStyle = `rgba(255,206,110,${0.3 + 0.14 * Math.sin(this.t * 2.4 - i * 1.3) + this.power * 0.3})`; c.lineWidth = 3.4 * u; c.stroke(); } c.restore(); if (this.power > 0.03) FB.softLight(c, 0, 0, R * 0.95, R * 0.95, '#4fe0b0', this.power * 0.45);
      // light sweep on lacquer
      c.globalAlpha = 0.08; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-R * 0.3, -R * 0.42, R * 0.52, R * 0.26, -0.65, 0, TAU); c.fill(); c.globalAlpha = 1;
      if (this.flash > 0) { c.globalAlpha = this.flash * 0.3; c.fillStyle = '#fff8d8'; D.ell(c, 0, 0, R, R); c.fill(); c.globalAlpha = 1; }
      if (this.glow > 0) { const a = Math.min(1, this.glow); for (const [w, q] of [[13, 0.25], [6, 0.6], [2.4, 1]]) { c.beginPath(); c.arc(0, 0, R * 1.05, 0, TAU); c.strokeStyle = `rgba(255,222,70,${a * q * (0.8 + 0.2 * Math.sin(this.t * 10))})`; c.lineWidth = w * u; c.stroke(); } }
      if (this.rainbow) for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + this.t * 0.8; c.beginPath(); c.arc(0, 0, R * 1.06, a, a + TAU / 24 + 0.01); c.strokeStyle = `hsla(${(i * 15) | 0},95%,62%,${0.75 + 0.25 * Math.sin(this.t * 4 + i)})`; c.lineWidth = 6 * u; c.stroke(); }
      FB.drawOrbit(c, R, this.t, this.power, x, y); this.drawHub(c, R * 0.27, u); if (!o.plain) this.drawTeaAir(c, R, u);
      if (o.pointer !== false) { // pointer: lacquered peg that flicks on every plank
        c.save(); c.translate(0, -R * 1.09); c.rotate(-this.kick * 0.22 * (this.spin ? 1 : 0.4));
        c.beginPath(); c.moveTo(0, 27 * u); c.lineTo(-13 * u, -2 * u); c.arc(0, -4 * u, 13 * u, Math.PI, 0); c.closePath(); c.lineJoin = 'round';
        const g = c.createLinearGradient(-12 * u, 0, 12 * u, 0); g.addColorStop(0, '#ff7a68'); g.addColorStop(1, '#c4242c'); D.fs(c, g, '#64101a', 2.6 * u);
        D.ell(c, 0, -4 * u, 5 * u, 5 * u); D.fs(c, '#ffe07a', '#8a5312', 1.4 * u);
        c.restore();
      }
      c.restore();
    }
    drawRings(c, k, dpr) { let S = k.base.width / dpr; c.drawImage(k.base, -S / 2, -S / 2, S, S); for (let i = 0; i < 3; i++) { c.save(); c.rotate(this.rot[i]); S = k.rings[i].width / dpr; c.drawImage(k.rings[i], -S / 2, -S / 2, S, S); c.restore(); } }
    /** A wheel at rest is kept as one flat picture, copied at whole pixels instead of turning four big ones. */
    drawStill(c, k) {
      const m = FB.softwareGL && !this.spin && c.getTransform(); if (!m || m.b || m.c || m.a !== m.d) return false; const X = Math.floor(m.e), Y = Math.floor(m.f), key = this.rot.join() + '|' + m.a + '|' + (m.e - X).toFixed(2) + '|' + (m.f - Y).toFixed(2); let q = k.still;
      if (!q || q.key !== key) { const again = q && q.next === key; if (!again) { k.still = { next: key }; return false; } const S = k.base.width + 4, n = FB.D.canvas(S, S), z = n.getContext('2d'), o = Math.round(S / 2); z.setTransform(m.a, 0, 0, m.a, o + m.e - X, o + m.f - Y); this.drawRings(z, k, m.a); q = k.still = { key, n, o }; }
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q.n, X - q.o, Y - q.o); c.restore(); return true;
    }
    /**
     * Rotational motion blur, all of it proportional to how fast a ring really turns (rad/s): the ring melts into a smeared copy of itself while golden and jade
     * comets race along its edge, longer and brighter with speed. Both shrink to nothing as the ring locks onto its result.
     */
    drawBlur(c, k, R, u, dpr) {
      const F = FB.fx; if (!F.wheel) return; let fresh = true; c.save(); c.lineCap = 'butt';
      for (let i = 0; i < 3; i++) {
        const w = this.hist[i].length ? this.vel[i] : 0, q = FB.clamp((Math.abs(w) - 1.6) / 11, 0, 1), m = q * q * (3 - 2 * q); if (m < 0.02) continue;
        const [o1, o2] = BANDS[i], S = k.rings[i].width / dpr, dir = w > 0 ? 1 : -1; let z = k.smear[i];
        if (!z && fresh) { z = k.smear[i] = this.smear(k.rings[i], F.wheel > 1 ? 6 : 4); fresh = false; } // one ring per frame, so a spin never starts with a hitch
        c.save(); c.rotate(this.rot[i] - dir * 0.1 * m); if (z) { c.globalAlpha = m * 0.86; c.drawImage(z, -S / 2, -S / 2, S, S); }
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = this.comets(c, k, i % 2, dir, Math.max(1, Math.round(q * 8))); const rim = (r, lw, al) => { c.globalAlpha = m * al; c.lineWidth = lw * u; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
        rim(R * o1 - 8 * u, 14, 0.24); rim(R * o1 - 6 * u, 4.6, 0.95); if (F.wheel > 1) { rim(R * (o1 * 0.52 + o2 * 0.48), 2.4, 0.6); rim(R * o2 + 6 * u, 3.4, 0.7); } c.restore();
      }
      c.restore();
    }
    /** The ring averaged over a short turn (n wide steps, each filled in by a second fine pass) and dimmed a little, so the comets stand out on it. */
    smear(ring, n) {
      const S = ring.width, pass = (src, n, span) => { const k = FB.D.canvas(S, S), c = k.getContext('2d'); c.translate(S / 2, S / 2); for (let j = 0; j < n; j++) { c.save(); c.rotate((j / (n - 1) - 0.5) * span); c.globalAlpha = 1 / (j + 1); c.drawImage(src, -S / 2, -S / 2); c.restore(); } return k; };
      const k = pass(pass(ring, 4, 0.09), n, 0.12 * (n - 1)), c = k.getContext('2d'); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; c.fillStyle = 'rgba(6,34,52,.42)'; c.fillRect(-S / 2, -S / 2, S, S); return k;
    }
    /** Three comets round a circle as one conic gradient; made once per colour, direction and speed step (1..8). */
    comets(c, k, jade, dir, b) {
      const key = jade + '|' + dir + '|' + b; if (k.arcs[key]) return k.arcs[key]; const tail = jade ? '#3fe0ae' : '#ffb838', head = jade ? '#86ffd6' : '#ffdc6e'; if (!c.createConicGradient) return (k.arcs[key] = FB.rgba(tail, 0.5));
      const g = c.createConicGradient(0, 0, 0), len = 0.05 + 0.031 * b, st = []; for (let i = 0; i < 3; i++) { const h = (i + 0.97) / 3; st.push([h - len, tail, 0], [h - len * 0.45, tail, 0.32], [h - len * 0.12, head, 0.8], [h, head, 1], [h + 0.006, head, 0]); }
      for (const [p, col, a] of dir > 0 ? st : st.map(([p, col, a]) => [1 - p, col, a]).reverse()) g.addColorStop(p, FB.rgba(col, a)); return (k.arcs[key] = g);
    }
    /** Steam curling off the hub cup and a few blossom petals drifting round the rim. Driven by time alone, no particles. */
    drawTeaAir(c, R, u) {
      const t = this.t, hot = this.spin ? 1.7 : this.glow > 0 ? 1.4 : 1; c.save(); c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.32 * hot + i / 3) % 1, x = (i - 1) * R * 0.075, y = -k * R * 0.42, w = R * 0.05 * (1 + k); c.globalAlpha = Math.sin(k * Math.PI) * 0.4;
        c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + Math.sin(t * 2 + i) * w * 2, y - R * 0.06, x - Math.sin(t * 2 + i) * w * 2, y - R * 0.12, x + Math.sin(t * 1.6 + i * 2) * w, y - R * 0.18); c.strokeStyle = '#fff'; c.lineWidth = (5 + k * 7) * u; c.stroke();
      }
      for (let i = 0; i < 7; i++) {
        const a = this.petals * (0.8 + (i % 3) * 0.12) + i * 0.9, r = R * (1.02 + 0.07 * Math.sin(t * 0.9 + i * 2)), z = R * (0.034 + (i % 3) * 0.008); c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r); c.rotate(a * 2 + t * 0.7); c.scale(1, 0.55 + 0.4 * Math.sin(t * 1.8 + i)); c.globalAlpha = 0.92;
        c.beginPath(); c.moveTo(0, z); c.quadraticCurveTo(-z * 1.3, -z * 0.2, -z * 0.3, -z); c.lineTo(0, -z * 0.6); c.lineTo(z * 0.3, -z); c.quadraticCurveTo(z * 1.3, -z * 0.2, 0, z); FB.D.fs(c, i % 2 ? '#ffb3cc' : '#ffdbe7', 'rgba(190,80,120,.55)', u); c.restore();
      }
      c.restore();
    }
    /** Celadon tea cup in the hub, seen from above. */
    drawHub(c, r, u) {
      const D = FB.D;
      D.ell(c, 0, 0, r, r); const w = c.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r); w.addColorStop(0, '#efc58a'); w.addColorStop(1, '#8a4e24'); D.fs(c, w, '#4d2610', 2.4 * u);
      D.ell(c, 0, 2 * u, r * 0.78, r * 0.78); D.fs(c, 'rgba(60,28,8,.35)');
      D.ell(c, 0, 0, r * 0.74, r * 0.74); const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#f4fff8'); g.addColorStop(1, '#8cc4b0'); D.fs(c, g, '#4f8a78', 1.8 * u);
      D.ell(c, 0, 0, r * 0.57, r * 0.57); const t = c.createRadialGradient(-r * 0.12, -r * 0.16, 0, 0, 0, r * 0.57); t.addColorStop(0, '#c2da6a'); t.addColorStop(1, '#7fa53a'); D.fs(c, t, '#5b8230', 1.4 * u);
      c.save(); c.rotate(this.t * 0.5 + this.rot[2]); c.strokeStyle = 'rgba(255,255,230,.65)'; c.lineWidth = 2 * u; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); c.arc(r * 0.16, 0, r * 0.24, -0.4, 1.5); c.stroke(); }
      c.restore();
      FB.Icon.leaf(c, Math.cos(this.t * 0.6) * r * 0.26, Math.sin(this.t * 0.6) * r * 0.26, r * 0.17, '#4f8f34', '#2c5a1c');
    }
  };
})();
