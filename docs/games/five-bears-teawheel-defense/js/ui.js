/* ui.js - icon-first HUD, title screen and overlays (all drawn on canvas, hit-tested through the layout) */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, I = FB.Icon, TAU = FB.TAU, { lerp, clamp } = FB;
  const INK = '#4a2412';
  const mid = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

  FB.UI = class {
    constructor(game) { this.g = game; this.t = 0; this.shown = { coins: 0, hp: 20, boss: 1 }; this.titleAnims = FB.BEAR_IDS.reduce((m, id) => ((m[id] = FB.newAnim()), m), {}); this.logo = null; }
    st(key, off) { const g = this.g; return { press: g.pressed === key, hover: g.hoverKey === key && !off, off }; }

    /* ---------- static panels painted into the background canvas ---------- */
    paintStatic(c) {
      const L = this.g.layout, s = L.s;
      const P = L.panel, b = L.bar;
      D.wood(c, P.x, P.y - 6, P.w + 6, P.h + 14, 0, { base: '#a9683a', vertical: !L.portrait, knot: false });
      D.wood(c, b.x - 6, b.y, b.w + (L.portrait ? 12 : 6), b.h + (L.portrait ? 0 : 10), 0, { base: '#c08a50', knot: false });
      // wheel alcove: washi disc inside a hinoki ring
      const w = L.wheel, r = w.r * 1.2, g = c.createRadialGradient(w.x, w.y, w.r * 0.8, w.x, w.y, r);
      g.addColorStop(0, '#fff3cf'); g.addColorStop(1, '#e6bf7c'); D.ell(c, w.x, w.y + 3 * s, r, r); D.fs(c, g, '#5d3216', 3);
      for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU; c.beginPath(); c.moveTo(w.x + Math.cos(a) * w.r * 1.1, w.y + 3 * s + Math.sin(a) * w.r * 1.1); c.lineTo(w.x + Math.cos(a) * r * 0.98, w.y + 3 * s + Math.sin(a) * r * 0.98); c.strokeStyle = 'rgba(168,100,28,.3)'; c.lineWidth = 2; c.stroke(); }
      for (const q of L.benchSlots) {
        D.rr(c, q.x, q.y + 2, q.w, q.h, 12 * s); D.fs(c, 'rgba(255,240,200,.5)'); D.rr(c, q.x, q.y, q.w, q.h, 12 * s);
        const g2 = c.createLinearGradient(0, q.y, 0, q.y + q.h); g2.addColorStop(0, '#74441f'); g2.addColorStop(1, '#94602f'); D.fs(c, g2, '#54290f', 2.4);
        D.rr(c, q.x + 7 * s, q.y + q.h * 0.7, q.w - 14 * s, q.h * 0.2, q.h * 0.1); D.fs(c, 'rgba(255,222,160,.22)');
      }
      D.paper(c, L.info.x, L.info.y, L.info.w, L.info.h, 13 * s, { lw: 2.6 });
      if (!L.bondVertical) D.paper(c, L.bond.x, L.bond.y, L.bond.w, L.bond.h, 12 * s);
    }

    /* ---------- HUD ---------- */
    draw(c) {
      const g = this.g, sim = g.sim, L = g.layout, s = L.s, p = L.portrait;
      const battle = g.baseMode === 'battle', prep = g.baseMode === 'prep';
      // status chips
      const chip = (r) => D.paper(c, r.x, r.y, r.w, r.h, r.h / 2, { lw: 2.4 });
      chip(L.hpChip); { const r = L.hpChip, k = this.shown.hp / sim.houseMaxHp, m = r.h * 0.2, x = r.x + r.h * 0.92, w = r.w - r.h * 0.92 - r.h * 0.34; D.rr(c, x, r.y + m, w, r.h - m * 2, 9); D.fs(c, '#6b2c2c', INK, 1.8); if (k > 0.01) { const gr = c.createLinearGradient(0, r.y, 0, r.y + r.h); gr.addColorStop(0, '#ff9aa0'); gr.addColorStop(0.5, k > 0.35 ? '#f25565' : '#ff3a3a'); gr.addColorStop(1, '#c22c44'); D.rr(c, x + 2, r.y + m + 2, Math.max(8, (w - 4) * k), r.h - m * 2 - 4, 7); D.fs(c, gr); } const bt = sim.houseHp <= 6 ? 1 + 0.12 * Math.sin(this.t * 9) : 1; I.heart(c, r.x + r.h * 0.52, r.y + r.h * 0.5, r.h * 0.31 * bt); D.text(c, sim.houseHp + (p ? '' : ' / ' + sim.houseMaxHp), x + w / 2, r.y + r.h / 2 + 1, r.h * 0.42, '#fff', '#5e1420'); }
      chip(L.coinChip); { const r = L.coinChip, q = 1 + g.view.coinPulse * 0.2; I.coin(c, r.x + r.h * 0.52, r.y + r.h * 0.5, r.h * 0.34 * q); D.text(c, String(Math.round(this.shown.coins)), r.x + r.h + (r.w - r.h) / 2 - r.h * 0.1, r.y + r.h / 2 + 1, r.h * 0.52, INK); }
      chip(L.waveChip); { const r = L.waveChip; this.flag(c, r.x + r.h * 0.5, r.y + r.h * 0.5, r.h * 0.32); D.text(c, sim.wave > FB.MAX_WAVE ? (sim.wave === FB.SECRET_WAVE ? '★ 21' : '∞ ' + (sim.wave - 21)) : p ? sim.wave + '/' + FB.MAX_WAVE : sim.wave + ' / ' + FB.MAX_WAVE, r.x + r.h * 0.8 + (r.w - r.h) / 2, r.y + r.h / 2 + 1, r.h * (p ? 0.42 : 0.48), INK); }
      this.charms(c);
      // speed / mute / pause
      L.speedButtons.forEach((r, i) => { const on = g.speed === i + 1, q = D.button(c, r, on ? '#ffb52e' : '#c49a68', this.st('speed' + i)), m = mid(r), n = i + 1, z = r.h * 0.13; for (let j = 0; j < n; j++) I.play(c, m.x + (j - (n - 1) / 2) * z * 1.7, m.y - 2 + q, z, on ? '#6a3400' : '#fff'); });
      { const q = D.button(c, L.muteButton, '#7aa7b8', this.st('mute')), m = mid(L.muteButton); I.sound(c, m.x, m.y - 2 + q, L.muteButton.h * 0.25, g.audio.enabled); }
      { const q = D.button(c, L.pauseButton, '#7aa7b8', this.st('pause')), m = mid(L.pauseButton); I.pause(c, m.x, m.y - 2 + q, L.pauseButton.h * 0.23); }
      // wheel + spin button
      g.wheel.draw(c, L.wheel.x, L.wheel.y, L.wheel.r, g.dpr);
      { const r = L.spinButton, cost = sim.spinCost, can = sim.canSpin() && !g.wheel.spinning, full = sim.freeBench() < 0, inv = can && prep ? 1 + 0.012 * Math.sin(this.t * 5) : 1; c.save(); const m = mid(r); c.translate(m.x, m.y); c.scale(inv, inv); c.translate(-m.x, -m.y);
        const q = D.button(c, r, '#ef5a3c', this.st('spin', !can)), y = m.y - 2 + q; this.swirl(c, r.x + r.h * (p ? 0.42 : 0.6), y, r.h * (p ? 0.23 : 0.29), g.wheel.spinning ? this.t * 9 : this.t * 0.8);
        D.text(c, 'SPIN', r.x + r.w * (p ? 0.66 : 0.47), y - (p ? r.h * 0.16 : 0), r.h * (p ? 0.3 : 0.4), '#fff', can ? '#7e1d10' : '#5e564c');
        const cx = p ? r.x + r.w * 0.65 : r.x + r.w - r.h * 0.78, cy = p ? y + r.h * 0.2 : y; I.coin(c, cx - r.h * 0.2, cy, r.h * (p ? 0.14 : 0.19)); D.text(c, String(cost), cx + r.h * 0.22, cy + 1, r.h * (p ? 0.28 : 0.34), sim.coins >= cost ? '#fff3b0' : '#ff9a8a', '#5e1a0c');
        if (full) { D.rr(c, r.x + r.w - 25 * s, r.y - 9 * s, 34 * s, 24 * s, 9 * s); D.fs(c, '#ffd23e', '#7a4a08', 2); D.text(c, sim.benchSize + '/' + sim.benchSize, r.x + r.w - 8 * s, r.y + 3.5 * s, 13 * s, INK); } c.restore(); }
      { const r = L.autoSpinButton, on = g.autoSpin, m = mid(r), q = D.button(c, r, on ? '#ffb52e' : '#c49a68', this.st('autoSpin')), z = Math.min(r.w, r.h) * 0.27, y = m.y - 2 + q; this.swirl(c, m.x, y - r.h * 0.1, z * 0.92, on ? this.t * 5 : 0.4); D.text(c, 'AUTO', m.x, y + r.h * 0.3, r.w * 0.24, '#fff', on ? '#8a4e06' : '#6a4420'); }
      this.info(c); this.bond(c); this.bench(c);
      // start wave
      { const r = L.startWaveButton, off = !prep, q = D.button(c, r, '#5fb548', this.st('start', off)), m = mid(r), gl = prep && sim.grid.size ? 0.5 + 0.5 * Math.sin(this.t * 4.5) : 0; if (gl) { D.rr(c, r.x - 2, r.y - 2, r.w + 4, r.h + 2, 15 * s); D.fs(c, null, `rgba(255,240,130,${gl * 0.9})`, 4); }
        if (battle) { const tot = FB.buildSpawns(sim.wave).length, left = sim.queue.length + sim.enemies.length; const f = clamp(1 - left / tot, 0, 1); D.rr(c, r.x + 12 * s, m.y + r.h * 0.12, r.w - 24 * s, r.h * 0.15, 5); D.fs(c, '#5e564c'); D.rr(c, r.x + 12 * s, m.y + r.h * 0.12, Math.max(6, (r.w - 24 * s) * f), r.h * 0.15, 5); D.fs(c, '#b8f08a'); const sp = FB.enemySprite('dust', Math.round(r.h * 0.42)); this.img(c, sp, m.x - r.h * 0.3, m.y - r.h * 0.17, r.h * 0.42); D.text(c, String(left), m.x + r.h * 0.18, m.y - r.h * 0.15, r.h * 0.32, '#fff', '#4a443c'); }
        else { I.play(c, r.x + r.w * 0.27, m.y - 2 + q, r.h * 0.22); const bo = FB.waveDef(sim.wave).boss; if (bo) this.img(c, FB.enemySprite(bo, Math.round(r.h * 1.6)), r.x + r.w * 0.68, m.y - 3 + q, r.h * 0.8); else { this.flag(c, r.x + r.w * 0.56, m.y - 2 + q, r.h * 0.17); D.text(c, String(sim.endless ? sim.wave - 21 : sim.wave), r.x + r.w * 0.78, m.y - 1 + q, r.h * 0.42, '#fff', '#255c18'); } } }
      { const r = L.autoButton, m = mid(r), q = D.button(c, r, g.auto ? '#ffb52e' : '#c49a68', this.st('auto')); c.save(); c.translate(m.x, m.y - 2 + q); if (g.auto && prep) { const k = clamp(g.autoT / FB.ECON.autoStartSec, 0, 1); c.beginPath(); c.arc(0, 0, r.w * 0.34, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.strokeStyle = '#fff'; c.lineWidth = 3.4 * s; c.stroke(); D.text(c, String(Math.ceil(g.autoT)), 0, 1, r.w * 0.34, '#fff', '#7a4a08'); } else { c.beginPath(); c.arc(0, 0, r.w * 0.27, -1.1, 4.3); c.strokeStyle = '#fff'; c.lineWidth = 3 * s; c.lineCap = 'round'; c.stroke(); I.play(c, 1, 0, r.w * 0.11); } c.restore(); }
      // sell bin
      { const r = L.sellButton, b = g.drag && g.drag.moved ? g.drag.bear : g.selected ? sim.find(g.selected) : null, hot = b && g.hoverKey === 'sell', m = mid(r); D.rr(c, r.x, r.y, r.w, r.h, 12 * s); D.fs(c, b ? (hot ? '#ffb0a0' : '#ffd9c0') : 'rgba(255,240,205,.45)', b ? '#b5402a' : 'rgba(110,62,28,.55)', b ? 3 : 2); const k = hot ? 1.14 : 1; c.save(); c.globalAlpha = b ? 1 : 0.55; c.translate(m.x, m.y - (b ? r.h * 0.13 : 0)); c.scale(k, k); this.basket(c, r.w * 0.3); c.restore(); if (b) { I.coin(c, m.x - r.w * 0.2, r.y + r.h * 0.8, r.w * 0.12); D.text(c, '+' + FB.ECON.sell[b.star], m.x + r.w * 0.14, r.y + r.h * 0.81, r.w * 0.26, INK); } }
      if (sim.boss) this.bossBar(c, sim.boss);
      if (g.view.banner) this.banner(c, g.view.banner);
      if (g.view.mut && !g.menus.top) this.mutBanner(c, g.view.mut);
      if (!g.menus.top) this.hint(c);
      for (const gh of g.view.ghosts) if (gh.ui) FB.drawBear(c, gh.bear, gh.x, gh.y, gh.size, gh.a, { shadow: false });
      g.view.fx.draw(c, true);
      if (g.drag && g.drag.moved) { const b = g.drag.bear, sz = L.u * (p ? 1.08 : 1); D.softShadow(c, g.drag.x, g.drag.y + sz * 0.46, sz * 0.36, sz * 0.12, 0.4); g.view.drawBearFull(c, b, g.drag.x, g.drag.y + sz * 0.36, sz, { shadow: false }); }
    }
    img(c, sp, x, y, w) { c.drawImage(sp, x - w / 2, y - w / 2, w, w); }
    face(c, id, x, y, r, dim) { const d = this.g.dpr; c.drawImage(FB.faceSprite(id, Math.round(r * 2 * d), dim), x - r, y - r, r * 2, r * 2); }
    flag(c, x, y, r) { c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.6, y - r); c.lineTo(x - r * 0.6, y + r); c.strokeStyle = INK; c.lineWidth = r * 0.28; c.stroke(); c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.95); c.quadraticCurveTo(x + r * 0.2, y - r * 1.2, x + r * 0.95, y - r * 0.75 + Math.sin(this.t * 4) * r * 0.1); c.lineTo(x + r * 0.55, y - r * 0.3); c.lineTo(x + r * 0.95, y + r * 0.15); c.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x - r * 0.5, y + r * 0.1); c.closePath(); c.lineJoin = 'round'; D.fs(c, '#e8434f', INK, r * 0.16); }
    swirl(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); c.arc(0, 0, r, 0, 1.45); c.strokeStyle = '#fff'; c.lineWidth = r * 0.3; c.stroke(); const px = Math.cos(1.55) * r, py = Math.sin(1.55) * r; D.poly(c, [px + r * 0.1, py - r * 0.45, px + r * 0.12, py + r * 0.45, px - r * 0.55, py + r * 0.02]); D.fs(c, '#fff'); } D.ell(c, 0, 0, r * 0.32, r * 0.32); D.fs(c, '#ffd23e'); c.restore(); }
    basket(c, r) { c.lineJoin = 'round'; c.beginPath(); c.arc(0, -r * 0.2, r * 0.72, Math.PI, TAU); D.fs(c, null, '#7a4520', r * 0.17); D.poly(c, [-r, -r * 0.25, r, -r * 0.25, r * 0.72, r * 0.85, -r * 0.72, r * 0.85]); D.fs(c, '#d99a52', '#7a4520', r * 0.14); c.beginPath(); for (const x of [-0.45, 0, 0.45]) { c.moveTo(x * r, -r * 0.2); c.lineTo(x * r * 0.8, r * 0.8); } c.moveTo(-r * 0.86, r * 0.28); c.lineTo(r * 0.86, r * 0.28); D.fs(c, null, 'rgba(122,69,32,.6)', r * 0.1); I.coin(c, 0, -r * 0.42, r * 0.36); }

    bench(c) {
      const g = this.g, sim = g.sim, L = g.layout, dr = g.drag && g.drag.moved ? g.drag.bear : null, act = dr || (g.selected ? sim.find(g.selected) : null);
      sim.bench.forEach((b, i) => {
        const r = L.benchSlots[i], hov = g.hoverKey === 'bench' + i;
        if (act && hov) { D.rr(c, r.x, r.y, r.w, r.h, 12 * L.s); D.fs(c, 'rgba(255,255,255,.35)', '#fff', 3); }
        if (!b || b === dr || g.view.hidden.has(b.id)) return;
        if (g.selected === b.id) { D.rr(c, r.x, r.y, r.w, r.h, 12 * L.s); D.fs(c, 'rgba(255,232,140,.45)', '#ffe04a', 4); } else if (act && sim.canMerge(act, b)) { D.rr(c, r.x, r.y, r.w, r.h, 12 * L.s); D.fs(c, 'rgba(255,216,64,.4)', '#ffb52e', 3 + Math.sin(this.t * 7)); }
        const a = g.view.anim(b), f = g.view.feet(b); FB.drawCushion(c, f.x, f.y - 3, r.w * 0.33, a.mergeHide ? a.mergeHide - 1 : b.star, this.t, 0.3);
        g.view.drawBearFull(c, a.mergeHide ? Object.assign({}, b, { star: a.mergeHide - 1 }) : b, f.x, f.y, g.view.cub(b) * (b.bear === 'pop' ? 0.84 : b.bear === 'bao' ? 0.93 : 1), { shadow: false });
      });
    }

    /** Family Bond meter + deployed / cap counter */
    bond(c) {
      const g = this.g, sim = g.sim, L = g.layout, r = L.bond, s = L.s, have = new Set([...sim.grid.values()].map((b) => b.bear)), brave = have.size ? sim.courage : 0, bonus = FB.BOND[have.size] + brave, sh = Math.sin(this.t * 50) * g.view.capShake * 5, full = sim.grid.size >= sim.deployCap;
      const cap = sim.grid.size + '/' + sim.deployCap;
      if (L.bondVertical) {
        D.rr(c, r.x, r.y, r.w, r.h, 12 * s); D.fs(c, 'rgba(255,248,226,.9)', '#a87842', 1.8);
        FB.BEAR_IDS.forEach((id, i) => this.face(c, id, r.x + r.w / 2, r.y + (13 + i * 21) * s, 10.2 * s, !have.has(id)));
        D.text(c, cap, r.x + r.w / 2 + sh, r.y + 119 * s, 11.5 * s, full ? '#d8402c' : INK);
        if (bonus) { D.rr(c, r.x - 1 * s, r.y - 21 * s, 33 * s, 18 * s, 8 * s); D.fs(c, brave ? FB.mix('#ffd23e', '#ff7a5a', 0.5 + 0.5 * Math.sin(this.t * 5)) : '#ffd23e', '#7a4a08', 1.6); D.text(c, '+' + Math.round(bonus * 100) + '%', r.x + 15.5 * s, r.y - 11.5 * s, 10.5 * s, INK); }
      } else {
        const st = (r.w - 14 * s) / 5; FB.BEAR_IDS.forEach((id, i) => this.face(c, id, r.x + 7 * s + st * (i + 0.5), r.y + 24 * s, Math.min(16 * s, st * 0.5), !have.has(id)));
        I.power(c, r.x + 20 * s, r.y + 57 * s, 11 * s); D.text(c, '+' + Math.round(bonus * 100) + '%', r.x + 52 * s, r.y + 58 * s, 16 * s, brave ? '#e02440' : bonus ? '#c2410c' : '#a08a70'); if (brave) I.heart(c, r.x + 82 * s, r.y + 57 * s, (6 + Math.sin(this.t * 6)) * s);
        D.ell(c, r.x + r.w - 62 * s + sh, r.y + 60 * s, 13 * s, 6 * s); D.fs(c, '#a8394b', '#661a2a', 1.6); D.text(c, cap, r.x + r.w - 28 * s + sh, r.y + 58 * s, 16 * s, full ? '#d8402c' : INK);
      }
    }

    /** Selected bear stats, otherwise the upcoming wave. */
    info(c) {
      const g = this.g, sim = g.sim, L = g.layout, r = L.info, s = L.s, b = (g.drag && g.drag.bear) || (g.selected && sim.find(g.selected));
      if (b) {
        const st = sim.statsOf(b), F = FB.BEARS[b.bear], n = (v) => (v >= 100 ? Math.round(v) : +v.toFixed(1)) + '';
        const extra = st.buff ? ['bubble', '+' + Math.round(st.buff * 100) + '%'] : st.slow ? ['flake', '-' + Math.round(st.slow * 100) + '%'] : st.crit ? ['crit', Math.round(st.crit * 100) + '%'] : st.splash ? ['splash', n(st.splash)] : null;
        const cells = [['power', n(st.dmg)], ['bolt', n(1 / st.cd) + '/s'], ['range', n(st.range)], extra];
        const ic = (k, x, y, q) => { if (I[k]) I[k](c, x, y, q); else if (k === 'bubble') { I.bolt(c, x, y, q * 0.9, '#ff8fc0'); } else if (k === 'flake') { c.save(); c.translate(x, y); c.strokeStyle = '#4aa8d8'; c.lineWidth = q * 0.26; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; c.moveTo(-Math.cos(a) * q, -Math.sin(a) * q); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); c.restore(); } else if (k === 'crit') { D.star(c, x, y, q, 0.45, 8); D.fs(c, '#ffb21c', '#b5402a', q * 0.14); } else { D.ell(c, x, y, q, q * 0.62); D.fs(c, null, '#e8792a', q * 0.24); D.ell(c, x, y, q * 0.42, q * 0.26); D.fs(c, '#e8792a'); } };
        if (L.portrait) { this.face(c, b.bear, r.x + 18 * s, r.y + 20 * s, 14 * s); for (let i = 0; i < b.star; i++) I.star(c, r.x + (18 + (i - (b.star - 1) / 2) * 10) * s, r.y + 41 * s, 5 * s); cells.forEach((q, i) => { if (!q) return; const x = r.x + (46 + (i % 2) * 56) * s, y = r.y + (15 + (i >> 1) * 23) * s; ic(q[0], x, y, 7.4 * s); D.text(c, q[1], x + 11 * s, y + 1, 12.5 * s, INK, null, 0, 'left'); }); return; }
        D.ell(c, r.x + 58 * s, r.y + 72 * s, 44 * s, 44 * s); D.fs(c, FB.rgba(F.color, 0.35), F.color, 3); this.face(c, b.bear, r.x + 58 * s, r.y + 70 * s, 39 * s);
        for (let i = 0; i < 3; i++) { c.globalAlpha = i < b.star ? 1 : 0.22; I.star(c, r.x + (58 + (i - 1) * 23) * s, r.y + 133 * s, 10 * s); } c.globalAlpha = 1;
        D.fit(c, b.evo ? FB.evoById(b.evo).name : F.name, r.x + 214 * s, r.y + 25 * s, 190 * s, 21 * s, INK);
        cells.forEach((q, i) => { if (!q) return; const x = r.x + (134 + (i % 2) * 96) * s, y = r.y + (66 + (i >> 1) * 40) * s; ic(q[0], x, y, 12 * s); D.text(c, q[1], x + 19 * s, y + 1, 18 * s, INK, null, 0, 'left'); });
        if (b.buff > 0) { I.bolt(c, r.x + 134 * s, r.y + 148 * s, 9 * s, '#ff8fc0'); D.text(c, '+' + Math.round(b.buff * 100) + '%', r.x + 150 * s, r.y + 149 * s, 15 * s, '#d8407c', null, 0, 'left'); }
        return;
      }
      const list = FB.wavePreview(sim.wave), n = list.length;
      if (L.portrait) { const w = (r.w - 8 * s) / Math.max(3, n), z = Math.min(32 * s, w * 1.02); list.forEach((q, i) => { const x = r.x + r.w / 2 + (i - (n - 1) / 2) * w; if (q.boss) { D.ell(c, x, r.y + 20 * s, z * 0.56, z * 0.56); D.fs(c, 'rgba(232,67,79,.25)', '#e8434f', 2); } this.img(c, FB.enemySprite(q.type, Math.round(z * g.dpr)), x, r.y + 20 * s, z); D.text(c, q.boss ? '!' : '×' + q.count, x, r.y + 43 * s, 11 * s, q.boss ? '#d8283a' : INK); }); return; }
      this.flag(c, r.x + 28 * s, r.y + 26 * s, 13 * s); D.text(c, String(sim.endless ? sim.wave - 21 : sim.wave), r.x + 56 * s, r.y + 27 * s, 24 * s, INK);
      const next = FB.nextBoss(sim.wave); // boss countdown track
      for (let i = 0; i < 5; i++) { const w = next - 4 + i, x = r.x + (112 + i * 40) * s, y = r.y + 27 * s; if (i) { c.beginPath(); c.moveTo(x - 31 * s, y); c.lineTo(x - 9 * s, y); c.lineCap = 'round'; D.fs(c, null, w <= sim.wave ? '#e8792a' : '#d8bf94', 3.4 * s); } if (i === 4) this.img(c, FB.enemySprite(FB.waveDef(next).boss, Math.round(42 * s * g.dpr)), x + 6 * s, y - 3 * s, 42 * s); else { D.ell(c, x, y, 6.5 * s, 6.5 * s); D.fs(c, w < sim.wave ? '#e8792a' : w === sim.wave ? '#ffd23e' : '#ecd9b2', INK, 1.8); } }
      c.beginPath(); c.moveTo(r.x + 16 * s, r.y + 54 * s); c.lineTo(r.x + r.w - 16 * s, r.y + 54 * s); D.fs(c, null, 'rgba(168,120,66,.4)', 1.6);
      const w = Math.min(84 * s, (r.w - 16 * s) / n), z = Math.min(66 * s, w * 1.02);
      list.forEach((q, i) => { const x = r.x + r.w / 2 + (i - (n - 1) / 2) * w, y = r.y + 97 * s; if (q.boss) { D.ell(c, x, y, z * 0.58, z * 0.58); D.fs(c, `rgba(232,67,79,${0.2 + 0.1 * Math.sin(this.t * 5)})`, '#e8434f', 2.6); } this.img(c, FB.enemySprite(q.type, Math.round(z * g.dpr)), x, y, z); D.text(c, q.boss ? '!!!' : '×' + q.count, x, r.y + 148 * s, 18 * s, q.boss ? '#d8283a' : INK); });
    }

    bossBar(c, e) {
      const L = this.g.layout, r = L.bossBar, s = L.s, k = this.shown.boss, col = FB.BOSS_COLORS[e.type];
      D.rr(c, r.x, r.y + 3, r.w, r.h, r.h / 2); D.fs(c, 'rgba(40,16,8,.4)'); D.rr(c, r.x, r.y, r.w, r.h, r.h / 2); D.fs(c, '#4a1c1c', '#ffd25a', 3); const f = clamp(e.hp / e.maxHp, 0, 1), m = 4 * s, w = r.w - m * 2;
      if (k > 0.01) { D.rr(c, r.x + m, r.y + m, Math.max(r.h - m * 2, w * k), r.h - m * 2, r.h / 2); D.fs(c, '#ffe9b0'); }
      if (f > 0.005) { const g = c.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, FB.mix(col, '#ffffff', 0.45)); g.addColorStop(0.5, col); g.addColorStop(1, FB.mix(col, '#2a0c0c', 0.3)); D.rr(c, r.x + m, r.y + m, Math.max(r.h - m * 2, w * f), r.h - m * 2, r.h / 2); D.fs(c, g); }
      for (const q of FB.BOSS_MARKS[e.type]) { c.fillStyle = 'rgba(255,240,200,.85)'; c.fillRect(r.x + m + w * q - 1, r.y + m, 2.4, r.h - m * 2); }
      if (e.shield > 0) { D.rr(c, r.x + m, r.y + m, w * (e.shield / e.shieldMax), (r.h - m * 2) * 0.4, 4); D.fs(c, '#fff3a0', '#c8860a', 1); }
      this.img(c, FB.enemySprite(e.type, Math.round(r.h * 2.1 * this.g.dpr)), r.x + 2 * s, r.y + r.h * 0.4, r.h * 2.1);
      D.text(c, FB.BOSS_NAMES[e.type], r.x + r.w / 2, r.y + r.h / 2 + 1, r.h * 0.52, '#fff', '#3a1010');
    }
    banner(c, b) {
      const L = this.g.layout, s = L.s, B = L.board, T = b.boss ? 2.6 : 1.5, k = b.t < 0.28 ? FB.ease.outBack(b.t / 0.28) : b.t > T - 0.3 ? (T - b.t) / 0.3 : 1, h = (b.boss ? 116 : 78) * s, y = B.h * 0.43;
      c.save(); c.globalAlpha = clamp(k, 0, 1); c.translate(B.w / 2, y); c.scale(1, clamp(k, 0.02, 1.2)); const g = c.createLinearGradient(-B.w / 2, 0, B.w / 2, 0), a = b.boss ? '120,18,30' : '92,48,20'; g.addColorStop(0, `rgba(${a},0)`); g.addColorStop(0.2, `rgba(${a},.92)`); g.addColorStop(0.8, `rgba(${a},.92)`); g.addColorStop(1, `rgba(${a},0)`); c.fillStyle = g; c.fillRect(-B.w / 2, -h / 2, B.w, h); c.fillStyle = '#ffd25a'; c.globalAlpha *= 0.85; c.fillRect(-B.w * 0.36, -h / 2 + 5 * s, B.w * 0.72, 2.4); c.fillRect(-B.w * 0.36, h / 2 - 7 * s, B.w * 0.72, 2.4); c.globalAlpha = clamp(k, 0, 1);
      if (b.boss) { const z = 142 * s, nm = FB.BOSS_NAMES[b.boss], fs = L.portrait ? 19 * s : 34 * s; this.img(c, FB.enemySprite(b.boss, Math.round(z * this.g.dpr)), -(L.portrait ? 118 : 235) * s + Math.sin(this.t * 30) * 2, -8 * s, z); D.text(c, nm, (L.portrait ? 48 : 58) * s, 0, fs, '#ffe9a8', '#4a0c12'); }
      else { this.flag(c, -46 * s, 0, 24 * s); D.text(c, String(b.wave > FB.SECRET_WAVE ? b.wave - 21 : b.wave), 24 * s, 2, 52 * s, '#fff6d8', '#4a2412'); }
      c.restore();
    }
    /** NG+ rule-change announcement: icon, name, what it does. */
    mutBanner(c, b) {
      const L = this.g.layout, s = L.s, B = L.board, p = L.portrait, T = 3.6, k = b.t < 0.4 ? FB.ease.outBack(b.t / 0.4) : b.t > T - 0.35 ? (T - b.t) / 0.35 : 1, w = Math.min(B.w - 24 * s, 560 * s), h = (p ? 96 : 118) * s, x = B.w / 2, y = B.h * (p ? 0.5 : 0.44), m = b.m;
      c.save(); c.translate(x, y); c.scale(clamp(k, 0.02, 1.2), clamp(k, 0.02, 1.2)); c.globalAlpha = clamp(k, 0, 1);
      for (let i = 0; i < 16; i++) { c.save(); c.rotate((i * TAU) / 16 + this.t * 0.3); c.beginPath(); c.moveTo(0, 0); c.lineTo(-26 * s, -w * 0.46); c.lineTo(26 * s, -w * 0.46); c.fillStyle = m.id === 'rainbow' ? `hsla(${i * 22},95%,68%,.28)` : FB.rgba(m.color, 0.24); c.fill(); c.restore(); }
      D.wood(c, -w / 2, -h / 2, w, h, 26 * s, { base: '#a8622f', knot: false }); D.rr(c, -w / 2 + 7 * s, -h / 2 + 7 * s, w - 14 * s, h - 14 * s, 20 * s); D.fs(c, FB.mix(m.color, '#fffdf0', 0.74), m.color, 3.4); const ix = -w / 2 + h * 0.56, z = h * 0.36;
      D.ell(c, ix, 0, z * 1.14, z * 1.14); D.fs(c, '#fffdf2', m.color, 4); FB.drawSym(c, m.id, ix, Math.sin(this.t * 5) * 2, z * 0.84); const tx = ix + z * 1.4, tw = w / 2 - tx - 16 * s; D.fit(c, m.name, tx + tw / 2, -h * 0.15, tw, (p ? 21 : 29) * s, INK); D.fit(c, m.tag, tx + tw / 2, h * 0.19, tw, (p ? 13.5 : 18) * s, '#8a4a24'); c.restore();
    }
    /** Owned charms (tap for details) with the active NG+ mutator in front. */
    charms(c) {
      const g = this.g, sim = g.sim, L = g.layout, r = L.charmStrip, s = L.s, ids = [...new Set(sim.relics)].filter((x) => !FB.Relics.get(x).tile), mu = sim.mutator, p = L.portrait; let z = p ? 23 * s : r.h / 2; let x = r.x, y = r.y, n = 0; if (!ids.length && !mu) return;
      if (g.hoverKey === 'charms') { D.rr(c, r.x - 4, r.y - 3, r.w + 8, r.h + 6, 10); D.fs(c, 'rgba(255,255,255,.35)'); }
      if (mu) { const R0 = p ? 12 * s : r.h * 0.48, cx = x + R0, cy = r.y + r.h / 2; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + this.t; c.beginPath(); c.arc(cx, cy, R0, a, a + TAU / 10); c.strokeStyle = `hsl(${i * 36},95%,62%)`; c.lineWidth = 4 * s; c.stroke(); } D.ell(c, cx, cy, R0 * 0.88, R0 * 0.88); D.fs(c, '#fffdf2'); FB.drawSym(c, mu.id, cx, cy, R0 * 0.66); x += R0 * 2 + 6 * s; }
      if (!p) { const big = r.h * 0.8; if (ids.length * big <= r.x + r.w - x) { z = big; y += r.h * 0.1; } }
      const cols = Math.max(1, Math.floor((r.x + r.w - x) / z)); for (const id of ids) { const i = n % cols, j = p ? 0 : (n / cols) | 0; if (j > 1 || (p && n >= cols)) break; const X = x + i * z, Y = y + j * z; c.drawImage(FB.charmSprite(id, z * g.dpr), X, Y, z, z); const k = sim.count(id); if (k > 1) D.text(c, String(k), X + z * 0.8, Y + z * 0.78, z * 0.42, '#fff', '#5a2010'); n++; }
    }
    /** Wordless onboarding: a paw-shaped hand shows the next useful gesture. */
    hint(c) {
      const g = this.g, sim = g.sim, L = g.layout, s = L.s; if (g.drag || g.wheel.spinning || g.mode === 'paused' || sim.wave > 2 || g.save.wins > 0) return;
      const tap = (r) => { const m = mid(r), k = Math.abs(Math.sin(this.t * 3)); c.globalAlpha = 0.7 * (1 - k); D.ell(c, m.x, m.y, (12 + 26 * k) * s, (12 + 26 * k) * s); D.fs(c, null, '#fff', 4); c.globalAlpha = 1; I.hand(c, m.x + 4 * s, m.y + (6 + k * 7) * s, 20 * s); };
      const swipe = (a, b) => { const q = (this.t * 0.6) % 1, k = FB.ease.inOut(clamp(q * 1.35, 0, 1)); c.globalAlpha = q > 0.86 ? (1 - q) / 0.14 : 1; c.setLineDash([7, 8]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(lerp(a.x, b.x, k), lerp(a.y, b.y, k)); D.fs(c, null, 'rgba(255,255,255,.9)', 4); c.setLineDash([]); I.hand(c, lerp(a.x, b.x, k), lerp(a.y, b.y, k), 20 * s); c.globalAlpha = 1; };
      if (sim.wave > 1 && sim.stats.merges) return;
      const l = sim.bears(); if (!sim.stats.merges) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (sim.canMerge(l[i], l[j])) return swipe(g.view.head(l[i]), g.view.head(l[j]));
      if (g.mode !== 'prep' || sim.wave > 1) return;
      const b = sim.bench.find(Boolean);
      if (b && sim.grid.size < 2) { const cell = [[1, 2], [2, 2], [1, 3], [2, 3], [1, 1], [2, 1]].find(([x, y]) => !sim.at(x, y)); if (cell) { const w = FB.cellPos(cell[0], cell[1]); return swipe(g.view.head(b), L.project(w.x, w.y)); } }
      if (sim.canSpin()) return tap(L.spinButton);
      if (sim.grid.size) tap(L.startWaveButton);
    }

    /* ---------- title ---------- */
    buildLogo(L) {
      const s = L.s, d = this.g.dpr, W = (L.portrait ? 370 : 520) * s, H = (L.portrait ? 168 : 236) * s;
      if (this.logo && this.logo.w === W && this.logo.d === d) return this.logo;
      const k = D.canvas(W * d, H * d), c = k.getContext('2d'); c.scale(d, d);
      const word = (t, y, size, arc, cols) => { c.font = `900 ${size}px ${FB.FONT}`; const ws = [...t].map((h) => c.measureText(h).width * 1.02), tot = ws.reduce((a, b) => a + b, 0); let x = W / 2 - tot / 2; [...t].forEach((h, i) => { const cx = x + ws[i] / 2, q = (cx - W / 2) / (W / 2); x += ws[i]; if (h === ' ') return; c.save(); c.translate(cx, y + q * q * arc); c.rotate(q * 0.13 + (i % 2 ? 0.03 : -0.03)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#4a2010'; c.lineWidth = size * 0.3; c.strokeText(h, 0, size * 0.07); c.strokeStyle = '#7e3d18'; c.lineWidth = size * 0.24; c.strokeText(h, 0, 0); c.strokeStyle = '#fff3cf'; c.lineWidth = size * 0.13; c.strokeText(h, 0, 0); const g = c.createLinearGradient(0, -size * 0.45, 0, size * 0.45); cols.forEach((z, j) => g.addColorStop(j / (cols.length - 1), z)); c.fillStyle = g; c.fillText(h, 0, 0); c.restore(); }); };
      const z = L.portrait ? 0.8 : 1.1; word('FIVE BEARS', 62 * s * z, 66 * s * z, 16 * s, ['#ffd84a', '#ff9d2e', '#ef5f2c']);
      const pw = 418 * s * z, ph = 58 * s * z, px = (W - pw) / 2, py = 128 * s * z; D.wood(c, px, py, pw, ph, 14 * s, { base: '#a8622f', lw: 3.4 }); for (const x of [px + 15 * s, px + pw - 15 * s]) { D.ell(c, x, py + ph / 2, 5 * s, 5 * s); D.fs(c, '#ffd25a', '#6a3a10', 1.6); }
      D.text(c, 'TEA-WHEEL DEFENSE', W / 2, py + ph / 2 + 1, 31 * s * z, '#fff6da', '#4a2010');
      I.leaf(c, W / 2 + 172 * s * z, 112 * s * z, 22 * s * z, '#7cc04e', '#2f6420'); I.leaf(c, W / 2 + 196 * s * z, 124 * s * z, 15 * s * z, '#a4d866', '#2f6420');
      return (this.logo = { k, w: W, h: H, d });
    }
    drawTitle(c) {
      const g = this.g, L = g.layout, s = L.s, { W, H } = L, p = L.portrait, t = this.t, S = g.save;
      const wx = p ? W / 2 : W - 392 * s, wy = p ? H * 0.42 : H * 0.42, wr = (p ? 132 : 226) * s;
      const sway = Math.sin(t * 0.8) * 3 * s; g.titleWheel.draw(c, wx, wy + sway, wr, g.dpr);
      const lg = this.buildLogo(L), lx = p ? W / 2 - lg.w / 2 : L.playButton.x + L.playButton.w / 2 + 28 * s - lg.w / 2, ly = p ? 66 * s : L.playButton.y - 316 * s; c.drawImage(lg.k, lx, ly + Math.sin(t * 1.3) * 3 * s, lg.w, lg.h);
      const cub = (p ? 98 : 152) * s, fy = p ? H - 178 * s : H - 40 * s, A = this.titleAnims, crown = S.finale > 0;
      const spots = p ? [['pop', 0.36, -46, 1.06], ['bao', 0.72, -40, 1], ['ink', 0.17, 0, 1], ['mochi', 0.51, 6, 1], ['dot', 0.84, 2, 1]].map(([id, x, y, k]) => [id, W * x, fy + y * s, k]) : [['pop', 398, -38, 1.12], ['ink', 640, -4, 1], ['mochi', 500, 14, 1], ['dot', 270, 12, 1], ['bao', 120, -8, 1.04]].map(([id, x, y, k]) => [id, W - x * s, fy + y * s, k]);
      for (const [id, x, y, k] of spots) { FB.drawCushion(c, x, y - 2 * s, cub * (id === 'pop' ? 0.62 : 0.46) * k, 1, t, 0.26); FB.drawBear(c, id, x, y - 5 * s, cub * k, A[id], { shadow: false, crown }); }
      g.view.fx.draw(c, false);
      // difficulty: one, two or three peppers of trouble
      L.diffButtons.forEach((r, i) => { const id = FB.DIFF_IDS[i], on = S.difficulty === id, q = D.button(c, r, on ? ['#5fb548', '#ffa52e', '#d8485c'][i] : '#c9ac84', this.st('diff' + i)), m = mid(r), y = m.y - 2 + q, z = r.h * 0.13; for (let j = 0; j <= i; j++) I.skull(c, m.x + (j - i / 2) * z * 2.5, y - r.h * 0.17, z, on ? '#fff' : '#f2e2c4'); D.text(c, FB.DIFFICULTY[id].name, m.x, y + r.h * 0.2, r.h * 0.29, '#fff', on ? '#4a2412' : '#8a6a44'); });
      { const r = L.playButton, q = 1 + 0.02 * Math.sin(t * 4), m = mid(r); c.save(); c.translate(m.x, m.y); c.scale(q, q); c.translate(-m.x, -m.y); const o = D.button(c, r, '#ef5a3c', Object.assign(this.st('play'), { r: 26 * s })); I.play(c, m.x + 3 * s, m.y - 2 + o, r.h * 0.27); c.restore(); }
      if (S.ngUnlocked) { const r = L.ngButton, m = mid(r); D.rr(c, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 18 * s); D.fs(c, `hsla(${(t * 60) % 360},95%,65%,.75)`); const o = D.button(c, r, '#8a5ae0', this.st('ng')); I.cup(c, m.x, m.y - r.h * 0.17 + o, r.h * 0.23); D.text(c, 'NG+', m.x, m.y + r.h * 0.27 + o, r.h * 0.3, '#fff', '#3a1f78'); }
      if (S.run) { const r = L.continueButton, o = D.button(c, r, '#5fb548', this.st('continue')), m = mid(r); I.play(c, m.x - r.w * 0.14, m.y - r.h * 0.18 + o, r.h * 0.13); I.play(c, m.x + r.w * 0.06, m.y - r.h * 0.18 + o, r.h * 0.13); this.flag(c, m.x - r.w * 0.2, m.y + r.h * 0.2 + o, r.h * 0.13); D.text(c, S.run.wave > 21 ? '∞' + (S.run.wave - 21) : String(S.run.wave), m.x + r.w * 0.12, m.y + r.h * 0.2 + o, r.h * 0.26, '#fff', '#255c18'); if (S.run.ng) I.cup(c, r.x + r.w - 6 * s, r.y + 4 * s, 13 * s); }
      if (S.bestWave > 0) { const x = p ? W / 2 + 14 * s : 40 * s, y = p ? 61 * s : 34 * s; I.star(c, x, y, 12 * s); D.text(c, S.bestWave > 21 ? '∞ ' + (S.bestWave - 21) : String(S.bestWave), x + 34 * s, y + 1, 23 * s, '#fff', INK); }
      ['teahouse', 'trophies', 'settings'].forEach((k, i) => { const r = L.titleIcons[p ? i : 2 - i], o = D.button(c, r, ['#5fb548', '#ffa52e', '#7aa7b8'][i], this.st(k)), m = mid(r), y = m.y - 2 + o, z = r.h * 0.3; if (k === 'settings') I.gear(c, m.x, y, z * 1.05); else if (k === 'trophies') I.trophy(c, m.x, y, z * 1.1); else { I.house(c, m.x, y - 1, z * 1.1); if (S.leaves > 0) { const bw = 40 * s, by = r.y + r.h - 1 * s; D.rr(c, m.x - bw / 2, by - 8 * s, bw, 17 * s, 8 * s); D.fs(c, '#fffbe6', '#3f7a24', 1.8); I.leaf(c, m.x - bw * 0.27, by + 0.6 * s, 6 * s); D.fit(c, String(S.leaves), m.x + bw * 0.16, by + 1.2 * s, bw * 0.52, 12.5 * s, '#3f7a24'); } } });
      { const o = D.button(c, L.titleMute, '#7aa7b8', this.st('titleMute')), m = mid(L.titleMute); I.sound(c, m.x, m.y - 2 + o, L.titleMute.h * 0.25, g.audio.enabled); }
      g.view.fx.draw(c, true);
    }

    /* ---------- overlays ---------- */
    leaves(c, x, y, s, n) { const w = 92 * s; D.rr(c, x - w / 2, y - 15 * s, w, 30 * s, 15 * s); D.fs(c, '#e4f5cc', '#5a9a3c', 2.4); I.leaf(c, x - w * 0.24, y, 11 * s, '#7cc04e'); D.text(c, '+' + n, x + w * 0.16, y + 1, 18 * s, '#3f7a24'); }
    /** The true ending: every bear crowned and dancing, fireworks, no paper card in the way. */
    finale(c) {
      const g = this.g, L = g.layout, s = L.s, { W, H } = L, p = L.portrait, t = this.t, q = g.overlayT, cx = W / 2, a0 = clamp(q * 2, 0, 1);
      const bg = c.createRadialGradient(cx, H * 0.55, 10, cx, H * 0.55, Math.max(W, H) * 0.75); bg.addColorStop(0, 'rgba(255,214,110,.96)'); bg.addColorStop(0.5, 'rgba(224,110,70,.95)'); bg.addColorStop(1, 'rgba(92,34,72,.97)'); c.globalAlpha = a0; c.fillStyle = bg; c.fillRect(0, 0, W, H);
      c.save(); c.translate(cx, H * 0.6); for (let i = 0; i < 20; i++) { c.save(); c.rotate((i * TAU) / 20 + t * 0.12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-60 * s, -900 * s); c.lineTo(60 * s, -900 * s); c.fillStyle = 'rgba(255,240,170,.16)'; c.fill(); c.restore(); } c.restore();
      const ts = (p ? 40 : 76) * s, ty = p ? H * 0.13 : 84 * s, word = 'TEA MASTERS!'; [...word].forEach((h, i) => { const x = cx + (i - (word.length - 1) / 2) * ts * 0.73, y = ty + Math.sin(t * 4 + i * 0.55) * 6 * s, k = FB.ease.outBack(clamp((q - 0.2 - i * 0.05) / 0.35, 0, 1)); D.text(c, h, x, y, ts * k, ['#fff', '#ffe45a'][i % 2], '#7a2418', ts * 0.24); });
      const cub = (p ? 104 : 172) * s, fy = p ? H * 0.61 : H * 0.735, pos = p ? [['pop', 0.32, -112, 0.98], ['bao', 0.7, -108, 0.94], ['ink', 0.18, 0, 1], ['mochi', 0.5, 14, 1], ['dot', 0.82, 0, 1]].map(([i, x, y, k]) => [i, W * x, fy + y * s, k]) : [['ink', -390, 0, 1], ['mochi', -215, 14, 1], ['pop', 0, -6, 1.04], ['dot', 215, 14, 1], ['bao', 392, 0, 1]].map(([i, x, y, k]) => [i, cx + x * s, fy + y * s, k]);
      for (const [id, x, y, k] of pos) { const A = this.titleAnims[id], i = FB.BEAR_IDS.indexOf(id); A.expr = 'happy'; A.exprT = 0.2; if (A.hop === 0 && Math.sin(t * 3.2 + i * 1.26) > 0.93) FB.Anim.hop(A, 230); FB.drawCushion(c, x, y - 2 * s, cub * (id === 'pop' ? 0.6 : 0.44) * k, 3, t, 0.28); FB.drawBear(c, id, x, y - 4 * s, cub * k, A, { shadow: false, crown: true }); }
      const y = p ? H * 0.695 : H * 0.8; D.rr(c, cx - 190 * s, y - 20 * s, 380 * s, 40 * s, 20 * s); D.fs(c, 'rgba(255,250,228,.95)', '#a8690e', 2.6); const sim = g.sim; [['heart', sim.houseHp], ['kill', sim.stats.kills], ['star', sim.stats.merges], ['leaf', '+' + g.earned]].forEach(([ic, v], i) => { const x = cx + (i - 1.5) * 92 * s; if (ic === 'kill') this.img(c, FB.enemySprite('dust', 60), x - 20 * s, y, 26 * s); else I[ic](c, x - 20 * s, y, 11 * s); D.text(c, String(v), x + 12 * s, y + 1, 19 * s, INK); });
      this.overlayButtons(c); c.globalAlpha = 1; g.view.fx.draw(c, true);
      if (q > 0.6 && (this.fwT = (this.fwT || 0) - 1 / 60) <= 0) { this.fwT = 0.42; const col = FB.pick(['#ff7fb0', '#ffe45a', '#6cd0f8', '#9fe07a', '#ffffff']), x = FB.rand(W * 0.08, W * 0.92), yy = FB.rand(H * 0.06, H * 0.42); g.view.fx.burst('star', x, yy, 16, 230 * s, { ui: true, size: 8 * s, life: 1, drag: 1.6, col }); g.view.fx.add({ kind: 'ring', x, y: yy, size: 70 * s, col, life: 0.5, lw: 6, ui: true }); if (Math.random() < 0.6) g.view.confetti(8, x, yy); }
    }
    overlayButtons(c) {
      const g = this.g, O = g.overlayBtns, s = g.layout.s, paused = g.mode === 'paused';
      const bt = (key, col, fn) => { const q = O[key]; if (!q) return; if (key === 'secret') { D.rr(c, q.x - 5, q.y - 5, q.w + 10, q.h + 10, 20 * s); D.fs(c, `hsla(${(this.t * 70) % 360},95%,65%,.85)`); } const o = D.button(c, q, col, this.st('o_' + key)), z = mid(q); fn(z.x, z.y - 2 + o, q.h * 0.27); };
      bt('restart', '#ffb52e', (x, y, q) => I.restart(c, x, y, q)); bt('main', '#5fb548', (x, y, q) => (paused ? I.play(c, x, y, q) : I.restart(c, x, y, q * 1.1)));
      bt('secret', '#3f8a55', (x, y, q) => { this.img(c, FB.enemySprite('teamaster', Math.round(q * 8)), x, y, q * 3.5); D.text(c, '21', x + q * 1.1, y + q * 1.02, q * 0.72, '#ffe45a', '#1d3a24'); });
      bt('endless', '#d8485c', (x, y, q) => I.endless(c, x, y, q)); bt('ng', '#8a5ae0', (x, y, q) => { I.cup(c, x, y - q * 0.42, q * 0.82); D.text(c, 'NG+', x, y + q * 0.86, q * 0.72, '#fff', '#3a1f78'); });
      bt('teahouse', '#5fb548', (x, y, q) => I.house(c, x, y, q * 1.05)); bt('settings', '#7aa7b8', (x, y, q) => I.gear(c, x, y, q)); bt('home', '#7aa7b8', (x, y, q) => I.home(c, x, y, q));
    }
    overlay(c) {
      const g = this.g, L = g.layout, s = L.s, m = g.mode, r = L.card, win = m === 'victory', sim = g.sim, k = FB.ease.outBack(clamp(g.overlayT / 0.35, 0, 1));
      if (win && sim.final) return this.finale(c);
      c.fillStyle = win ? 'rgba(90,50,10,.5)' : 'rgba(40,20,24,.55)'; c.globalAlpha = clamp(g.overlayT * 4, 0, 1); c.fillRect(0, 0, L.W, L.H); c.globalAlpha = 1;
      c.save(); c.translate(L.W / 2, L.H / 2); c.scale(k, k); c.translate(-L.W / 2, -L.H / 2);
      if (win) { c.save(); c.translate(L.W / 2, r.y + 70 * s); for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.beginPath(); c.moveTo(0, 0); c.lineTo(-46 * s, -520 * s); c.lineTo(46 * s, -520 * s); c.fillStyle = 'rgba(255,226,110,.2)'; c.fill(); } c.restore(); }
      D.wood(c, r.x - 12 * s, r.y - 12 * s, r.w + 24 * s, r.h + 24 * s, 26 * s, { base: win ? '#d08a3a' : '#a9683a', knot: false }); D.paper(c, r.x, r.y, r.w, r.h, 18 * s, { shadow: false });
      const cx = L.W / 2, crown = !!(sim.mutator && sim.mutator.crown);
      if (m === 'paused') { D.ell(c, cx, r.y + 66 * s, 40 * s, 40 * s); D.fs(c, '#7aa7b8', INK, 3); I.pause(c, cx, r.y + 66 * s, 20 * s); D.text(c, FB.DIFFICULTY[sim.difficulty].name + (sim.ng ? '  NG+' : ''), cx, r.y + 126 * s, 18 * s, '#8a5a34'); FB.BEAR_IDS.forEach((id, i) => { FB.drawBear(c, id, cx + (i - 2) * 62 * s, r.y + 244 * s, (id === 'pop' ? 58 : 66) * s, this.titleAnims[id], { trueScale: id === 'pop' ? 0.86 : 1, crown }); }); }
      else {
        if (win) { const n = sim.houseHp >= sim.houseMaxHp * 0.9 ? 3 : sim.houseHp >= sim.houseMaxHp * 0.45 ? 2 : 1; for (let i = 0; i < 3; i++) { const q = clamp((g.overlayT - 0.3 - i * 0.22) / 0.3, 0, 1), y = r.y + (i === 1 ? 40 : 54) * s; D.star(c, cx + (i - 1) * 84 * s, y, 38 * s, 0.5); D.fs(c, '#e6cf9e', '#c8a76a', 3); if (i < n && q > 0) I.star(c, cx + (i - 1) * 84 * s, y, 38 * s * FB.ease.outBack(q)); } }
        else { I.heart(c, cx, r.y + 54 * s, 32 * s, '#a89c9c'); c.beginPath(); c.moveTo(cx + 2 * s, r.y + 31 * s); c.lineTo(cx - 7 * s, r.y + 48 * s); c.lineTo(cx + 7 * s, r.y + 58 * s); c.lineTo(cx - 2 * s, r.y + 79 * s); D.fs(c, null, '#fff6e2', 5 * s); }
        FB.BEAR_IDS.forEach((id, i) => { const a = this.titleAnims[id]; if (win) { a.expr = 'happy'; a.exprT = 0.2; if (a.hop === 0 && Math.sin(this.t * 2 + i * 1.3) > 0.97) FB.Anim.hop(a, 200); } else { a.expr = 'sad'; a.exprT = 0.2; } FB.drawBear(c, id, cx + (i - 2) * 62 * s, r.y + 196 * s, 62 * s, a, { trueScale: id === 'pop' ? 0.86 : 1 }); });
        const y = r.y + 232 * s, cells = [['flag', win ? FB.MAX_WAVE : sim.endless ? '∞' + (sim.wave - 21) : sim.wave], ['kill', sim.stats.kills], ['merge', sim.stats.merges]], cw = r.w / 3.3; cells.forEach(([ic, v], i) => { const x = cx + (i - 1) * cw; if (ic === 'flag') this.flag(c, x - 24 * s, y, 14 * s); else if (ic === 'kill') this.img(c, FB.enemySprite('dust', Math.round(34 * s * g.dpr)), x - 26 * s, y, 34 * s); else I.star(c, x - 24 * s, y, 13 * s); D.text(c, String(v), x + 14 * s, y + 1, 24 * s, INK); });
        this.leaves(c, cx, r.y + 273 * s, s, g.earned);
      }
      this.overlayButtons(c); c.restore(); g.view.fx.draw(c, true);
    }
    update(dt) {
      this.t += dt; const g = this.g, sim = g.sim, S = this.shown;
      if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'victory' || g.mode === 'defeat') for (const id of FB.BEAR_IDS) FB.Anim.update(this.titleAnims[id], id, dt);
      if (sim) { S.coins = Math.abs(S.coins - sim.coins) < 0.6 ? sim.coins : FB.damp(S.coins, sim.coins, 12, dt); S.hp = FB.damp(S.hp, sim.houseHp, 8, dt); S.boss = sim.boss ? FB.damp(S.boss, clamp(sim.boss.hp / sim.boss.maxHp, 0, 1), 3, dt) : 1; }
    }
  };
})();
