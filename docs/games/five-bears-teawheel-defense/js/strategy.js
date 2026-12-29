/* strategy.js - v3.0 presentation of the strategy layer: smart reroll, bear focus, Lucky Spin gauge, synergy strip, hover tooltips,
   and three "night" menus: Talent Tree, Ascension, Synergy book. Rules live in talents.js and combat.js. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, I = FB.Icon, TAU = FB.TAU, { clamp } = FB, INK = '#4a2412', IVORY = '#fff1d2', DIM = '#b79fc4', GOLD = '#ffd76a';
  const pct = (v) => Math.round(v * 100) + '%', mid = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  /** Dark lacquer panel with a gold hairline. */
  D.night = D.cached(5, (r, o) => 'n' + r.toFixed(1) + (o ? JSON.stringify(o) : ''), (c, x, y, w, h, r, o) => { o = o || {}; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.top || '#43265e'); g.addColorStop(1, o.bottom || '#23133e'); D.rr(c, x, y, w, h, r); D.fs(c, g, o.edge || '#d99a3e', o.lw || 2); });

  /* ---------- control row beside the wheel ---------- */
  FB.drawStrategy = (ui, c) => {
    const g = ui.g, sim = g.sim, L = g.layout, s = L.s, p = L.portrait, t = ui.t, max = FB.STRATEGY.pityMax;
    { const r = L.rerollButton, why = sim.rerollBlock, can = !why && !g.wheel.spinning, m = mid(r), cost = sim.rerollCost, inv = can ? 0.5 + 0.5 * Math.sin(t * 5) : 0; if (can) { D.rr(c, r.x - 2, r.y - 2, r.w + 4, r.h + 2, 14 * s); D.fs(c, null, `rgba(125,255,208,${0.35 + inv * 0.6})`, 3.4); }
      const q = D.button(c, r, '#1f9e80', ui.st('reroll', !can)), y = m.y - 2 + q, z = r.h * 0.25; I.dice(c, r.x + r.w * 0.17, y, z, can ? '#fff' : '#ded3c4'); D.fit(c, 'REROLL', r.x + r.w * 0.64, y - r.h * 0.16, r.w * 0.62, 15 * s, '#fff', can ? '#0d4a3c' : '#5e564c');
      I.coin(c, r.x + r.w * 0.52, y + r.h * 0.2, 7.5 * s); D.text(c, String(cost), r.x + r.w * 0.71, y + r.h * 0.21, 15 * s, sim.coins >= cost ? '#fff3b0' : '#ffb0a0', can ? '#0d4a3c' : '#5e564c'); }
    { const r = L.focusBox, on = sim.focusBear; D.night(c, r.x, r.y, r.w, r.h, 12 * s, { edge: on ? GOLD : '#8a6a9a' }); if (!p) { I.range(c, r.x + 15 * s, r.y + r.h * 0.38, 9 * s); D.text(c, 'FOCUS', r.x + 16 * s, r.y + r.h * 0.79, 8 * s, IVORY); }
      L.focusButtons.forEach((b, i) => { const id = FB.BEAR_IDS[i], m = mid(b), sel = on === id, hov = g.hoverKey === 'focus' + i, z = Math.min(b.w, b.h) * (sel ? 0.5 : hov ? 0.48 : 0.43); if (sel) { FB.softLight(c, m.x, m.y, z * 1.9, z * 1.9, '#ffb347', 0.8); D.ell(c, m.x, m.y, z * 1.12, z * 1.12); D.fs(c, '#6a3f1e', GOLD, 2.6 * s); } c.globalAlpha = on && !sel && !hov ? 0.5 : 1; ui.face(c, id, m.x, m.y, z); c.globalAlpha = 1; }); }
    { const r = L.pityBar, k = clamp(sim.pity / max, 0, 1), full = k >= 1, pu = 0.5 + 0.5 * Math.sin(t * 6);
      D.night(c, r.x, r.y, r.w, r.h, L.pityTall ? 11 * s : r.h / 2, { top: '#2c1744', bottom: '#1a0e30', edge: full ? GOLD : '#8a6a9a', lw: full ? 2.6 : 1.8 }); if (full) FB.glow.light(r.x + r.w / 2, r.y + r.h / 2, r.w * 0.55, '#ffc23a', 0.35 + pu * 0.3, 0.5);
      const bar = L.pityTall ? { x: r.x + 6 * s, y: r.y + r.h - 14 * s, w: r.w - 12 * s, h: 8 * s } : { x: r.x + 4 * s, y: r.y + 3.4 * s, w: r.w - 8 * s, h: r.h - 6.8 * s }, seg = bar.w / max;
      for (let i = 0; i < max; i++) { const f = clamp(sim.pity - i, 0, 1), x = bar.x + i * seg + 1; D.rr(c, x, bar.y, seg - 2, bar.h, bar.h * 0.35); D.fs(c, 'rgba(255,220,170,.13)'); if (f > 0) { D.rr(c, x, bar.y, (seg - 2) * f, bar.h, bar.h * 0.35); D.fs(c, full ? FB.mix('#ffc23a', '#fff6c0', pu) : FB.mix('#ff8a3a', '#ffd23e', i / max)); } }
      const label = full ? 'LUCKY SPIN READY!' : `LUCKY SPIN  ${+sim.pity.toFixed(1)}/${max}`; if (L.pityTall) { D.fit(c, full ? 'LUCKY!' : 'LUCKY SPIN', r.x + r.w / 2, r.y + 14 * s, r.w - 10 * s, 13 * s, full ? '#ffe45a' : IVORY); } else D.text(c, label, r.x + r.w / 2, r.y + r.h / 2 + 0.6, (full ? 11.5 : 10.5) * s, full ? '#5a2408' : '#fff', full ? '#fff3b0' : '#2a1238', (full ? 2.4 : 3.2) * s); }
    FB.drawSynStrip(ui, c);
  };

  /** Synergy HUD: a counter pill, then one named chip per synergy. Active ones glow, ones missing a piece stay quiet. Phones get icons only. */
  FB.drawSynStrip = (ui, c) => {
    const g = ui.g, sim = g.sim, L = g.layout, r = L.synStrip, s = L.s, p = L.portrait, l = sim.synergies || [], on = l.filter((q) => q.active).length, z = r.h, hov = g.hoverKey === 'synergy', w0 = (p ? 107 : 126) * s; ui.synRects = [];
    D.night(c, r.x, r.y, w0, z, z / 2, { edge: on ? GOLD : hov ? '#fff' : '#a88abc', lw: 2 }); FB.drawSym(c, 'party', r.x + z * 0.56, r.y + z / 2, z * 0.34);
    D.fit(c, 'SYNERGY ' + on, r.x + z + (w0 - z * 1.3) / 2, r.y + z / 2 + 1, w0 - z * 1.35, 15 * s, on ? GOLD : IVORY);
    const chip = (q, x, y, w, h, name) => { // rounded chip, icon on ivory, name beside it
      if (q.active) FB.softLight(c, x + h / 2, y + h / 2, h * 0.95, h * 0.95, q.def.color, 0.5 + 0.15 * Math.sin(ui.t * 3)); if (name) D.night(c, x, y, w, h, h / 2, { edge: q.active ? q.def.color : '#7a6290', lw: 2, top: q.active ? '#54306e' : '#33204a' });
      D.ell(c, x + h / 2, y + h / 2, h * 0.42, h * 0.42); D.fs(c, q.active ? '#fff6dc' : '#6a5480', q.active ? q.def.color : '#a88abc', 2 * s); c.globalAlpha = q.active ? 1 : 0.6; FB.drawSym(c, q.def.icon, x + h / 2, y + h / 2, h * 0.3); c.globalAlpha = 1;
      if (name) D.text(c, name, x + h + 1 * s, y + h / 2 + 1, 14 * s, q.active ? '#fff' : '#cdbbd8', null, 0, 'left'); ui.synRects.push({ q, x, y, w, h });
    };
    if (p) { const k = L.synIcons, n = Math.min(l.length, Math.floor(k.w / k.h)); for (let i = 0; i < n; i++) chip(l[i], k.x + k.w - (n - i) * k.h, k.y, k.h, k.h); return; }
    let x = r.x + w0 + 7 * s, i = 0; const end = r.x + L.synMax - 40 * s; c.font = `800 ${14 * s}px ${FB.FONT}`;
    for (; i < l.length; i++) { c.font = `800 ${14 * s}px ${FB.FONT}`; const w = z + c.measureText(l[i].def.name).width + 13 * s; if (x + w > end) break; chip(l[i], x, r.y, w, z, l[i].def.name); x += w + 6 * s; }
    if (i < l.length) { D.text(c, '+' + (l.length - i), x + 15 * s, r.y + z / 2 + 1, 16 * s, IVORY, '#2a1238'); x += 32 * s; }
    r.w = Math.round(x - r.x - 6 * s); // the clickable area follows what is shown
  };
  /** "Festival Gale!" ribbon when a synergy lights up. */
  FB.drawSynToast = (view, c) => {
    const q = view.syn; if (!q) return; const L = view.L, s = L.s, k = q.t < 0.25 ? FB.ease.outBack(q.t / 0.25) : clamp((2.4 - q.t) / 0.3, 0, 1), w = 250 * s, h = 48 * s, x = L.board.w / 2 - w / 2, y = L.board.h - (L.portrait ? 128 : 92) * s; c.save(); c.globalAlpha = clamp(k, 0, 1); c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.translate(-w / 2, -h / 2); FB.softLight(c, w / 2, h / 2, w * 0.7, h * 1.4, q.def.color, 0.5); D.night(c, 0, 0, w, h, h / 2, { edge: q.def.color, lw: 2.6 });
    D.ell(c, h / 2, h / 2, h * 0.38, h * 0.38); D.fs(c, '#fff6dc', q.def.color, 2); FB.drawSym(c, q.def.icon, h / 2, h / 2, h * 0.27); D.fit(c, q.def.name, h + (w - h * 1.3) / 2, h * 0.34, w - h * 1.4, 18 * s, '#ffe9a8'); D.fit(c, q.def.tag, h + (w - h * 1.3) / 2, h * 0.7, w - h * 1.4, 12.5 * s, IVORY); c.restore();
  };

  /* ---------- tooltips ---------- */
  const PLAIN = {
    spin: () => ['Spin the Tea-Wheel', 'Space. Two matching rings bring a 2-star bear, three bring two.'], autoSpin: () => ['Auto-spin', 'A. Spins whenever you can afford it.'], start: () => ['Start the wave', 'Enter'], auto: () => ['Auto-start', 'Begins the next wave after a short break.'],
    pause: () => ['Pause', 'Esc or P'], mute: () => ['Sound on / off', 'M'], titleMute: () => ['Sound on / off', 'M'], speed0: () => ['Normal speed', 'Key 1'], speed1: () => ['Fast', 'Key 2'], speed2: () => ['Very fast', 'Key 3'], sell: () => ['Sell basket', 'Drop a bear here for coins (X).'],
    play: () => ['New run', 'Space or Enter'], continue: () => ['Continue', 'Pick up your saved run.'], teahouse: () => ['Talent Tree', 'Spend tea leaves on permanent talents.'], trophies: () => ['Trophy Room', 'Every achievement and how to earn it.'], settings: () => ['Settings', 'Volume, glow, screen shake, controls (O)'],
    ascend: (g) => ['Ascension', g.ascMax ? 'Harder runs, more tea leaves. Highest unlocked: ' + g.ascMax : 'Clear wave 20 once to unlock.'], ng: (g) => ['NG+ Encore' + (g.save.ascension ? ' at Ascension ' + g.save.ascension : ''), 'A new playful rule every five waves.'], diff0: () => ['Normal', 'A warm welcome.'], diff1: () => ['Hard', '+38% foe health, 4 fewer hearts, x1.5 leaves'], diff2: () => ['Master', '+90% foe health, 8 fewer hearts, x2.2 leaves'],
    m_glow: () => ['Glow / Bloom', 'Soft light around lanterns, the wheel and magic.'], m_shake: () => ['Screen shake', 'Turn off for a steady picture.'], m_gfx: () => ['Quality: ' + FB.fx.name, { low: 'Fastest. For phones and older computers.', med: 'Balanced lights and motion trails.', high: 'Everything: living sky, trails and lantern light.' }[FB.fx.id]], m_full: () => ['Fullscreen', 'F11'], synergy: () => ['Synergies', 'Charms and bears that boost each other. Click for the full book.'],
  };
  const ROLE = { pop: 'Slams the ground and stuns foes around him.', ink: 'Fast stars with big critical hits.', mochi: 'Snowballs that chill and slow.', dot: 'Bubbles, and she cheers neighbours to attack faster.', bao: 'Long-range carrots with splash.' };
  FB.Tips = class {
    constructor(g) { this.g = g; this.t = 0; this.key = null; this.x = this.y = 0; this.mute = false; }
    /** A card opened, closed or the game changed state: whatever was hovered is gone until the pointer moves again. */
    reset() { this.cur = null; this.key = null; this.t = 0; this.box = null; this.mute = true; }
    /** Screen areas a tooltip has to leave free: the boss, his health bar, and the thing being asked about. */
    avoid(f) { const g = this.g, l = []; if (g.live && g.sim && !g.menus.top) { const b = g.view.bossBox(); if (b) l.push(b, g.layout.bossBar); } if (f.rect) l.push(f.rect); return l; }
    /** First free spot around the pointer; if every one is taken, the one that hides least. */
    place(w, h, avoid) {
      const g0 = this.g, L = g0.layout, q = 18 * Math.max(0.8, L.s), x = this.x, y = this.y, r = avoid[avoid.length - 1], xs = [x + q, x - w - q, x - w / 2], ys = [y + q * 1.2, y - h - q * 0.7, y - h / 2]; if (r) { xs.push(r.x + r.w + 8, r.x - w - 8); ys.push(r.y + r.h + 8, r.y - h - 8); } let best = null, cost = Infinity;
      xs.forEach((a) => ys.forEach((b) => { const X = clamp(a, 6, Math.max(6, L.W - w - 6)), Y = clamp(b, 6, Math.max(6, L.H - h - 6)); let n = Math.hypot(X + w / 2 - x, Y + h / 2 - y) * 0.02; for (const k of [...avoid, { x: x - 6, y: y - 6, w: 20, h: 24 }]) n += Math.max(0, Math.min(X + w, k.x + k.w) - Math.max(X, k.x)) * Math.max(0, Math.min(Y + h, k.y + k.h) - Math.max(Y, k.y)); if (g0.live && g0.sim && !g0.menus.top) for (const b of g0.sim.grid.values()) { const k = g0.view.bearBox(b); n += 0.3 * Math.max(0, Math.min(X + w, k.x + k.w) - Math.max(X, k.x)) * Math.max(0, Math.min(Y + h, k.y + k.h) - Math.max(Y, k.y)); } if (n < cost - 0.01) { cost = n; best = { x: X, y: Y, w, h }; } })); return best;
    }
    /** {key, title, lines} for whatever is under the pointer. */
    find() {
      const g = this.g, L = g.layout, k = g.hoverKey, x = this.x, y = this.y, sim = g.sim; if (this.mute || g.isTouch || g.usingPad || (g.drag && g.drag.moved)) return null;
      if (g.menus.top) { if (k && k.startsWith('m_up_')) return this.talent(k.slice(5)); if (k && k.startsWith('m_') && PLAIN[k]) { const [a, b] = PLAIN[k](g); return { key: k, title: a, lines: [b] }; } return null; }
      if (g.live && sim) {
        if (k === 'reroll') { const why = sim.rerollBlock, plan = !why && sim.rerollPlan(); return { key: k + why, title: 'Smart Reroll  (R)', lines: [why === 'none' ? 'Spin first, then refresh a result you do not like.' : why === 'best' ? 'Three of a kind. It cannot get better!' : why === 'used' ? 'That cub has already been merged or sold.' : `Keeps ${FB.BEARS[(plan || sim.rerollPlan()).bear].name}, rolls the other rings again.`, 'The new result replaces the last one. Price rises each time and resets every wave.'] }; }
        if (k && k.startsWith('focus')) { const id = FB.BEAR_IDS[+k.slice(5)], on = sim.focusBear === id, o = sim.odds(); return { key: k + on, title: (on ? 'Focused: ' : 'Focus on ') + FB.BEARS[id].name, lines: [`${FB.BEARS[id].name} wedges count x${sim.focusWeight.toFixed(1)}. Spins cost 10% more.`, `Chance of ${FB.BEARS[id].name} right now: ${pct(o.bear[id] || 0)}`, on ? 'Click again to let go (F cycles).' : 'F cycles through the family.'] }; }
        if (k === 'charms') { const q = (g.ui.charmRects || []).find((r) => FB.inRect(r, x, y)); if (q) { const r = FB.Relics.get(q.id); return { key: 'c' + q.id, title: r.name + (sim.count(q.id) > 1 ? '  x' + sim.count(q.id) : ''), lines: [r.tag] }; } return { key: k, title: 'Your charms', lines: ['Click to see them all (C).'] }; }
        if (k === 'synergy') { const q = (g.ui.synRects || []).find((r) => FB.inRect(r, x, y)); if (q) { const d = q.q.def; return { key: 's' + d.id + q.q.active, title: d.name, lines: [d.tag].concat(q.q.active ? ['Active!'] : ['Still needs: ' + q.q.missing.join(', ')]) }; } }
        if (!k || k === 'spin') { if (Math.hypot(x - L.wheel.x, y - L.wheel.y) < L.wheel.r) { const o = sim.odds(); return { key: 'wheel', title: 'Tea-Wheel odds', lines: [`Match: ${pct(o.match)}    Three of a kind: ${pct(o.triple)}`, FB.BEAR_IDS.map((id) => FB.BEARS[id].name + ' ' + pct(o.bear[id] || 0)).join('   '), 'Lotus is wild. Coins pay on top.'] }; } }
        if (!k && FB.inRect(L.pityBar, x, y)) return { key: 'pity', title: 'Lucky Spin', lines: [sim.pity >= FB.STRATEGY.pityMax ? 'Ready! Your next spin is a sure match.' : `Every spin without a match fills it. At ${FB.STRATEGY.pityMax} the next spin is a sure match.`, sim.focusBear ? 'It will aim for ' + FB.BEARS[sim.focusBear].name + '.' : 'It aims for the bear you need most.'] };
        if (!k && FB.inRect(L.bond, x, y)) { const have = [...new Set([...sim.grid.values()].map((b) => b.bear))], n = have.length; return { key: 'bond' + n, title: `Family bond  ${n}/5`, lines: [n ? 'On the field: ' + have.map((q) => FB.BEARS[q].name).join(', ') : 'Place different family members together.', 'Damage: 3 kinds +8%, 4 kinds +14%, 5 kinds +22%' + (sim.mods.bond ? `  (x${(1 + sim.mods.bond).toFixed(2)})` : ''), sim.courage > 0 && n ? `Courage for a hurt tea house: +${pct(sim.courage)}` : `Cushions in use: ${sim.grid.size} of ${sim.deployCap}`] }; }
        if (!k || k.startsWith('bench')) { const b = g.bearAt(x, y); if (b) { const st = sim.statsOf(b), F = FB.BEARS[b.bear], ev = b.evo && FB.evoById(b.evo); return { rect: g.view.bearBox(b), key: 'b' + b.id + b.star + b.evo, title: (ev ? ev.name + '  (' + F.name + ')' : F.name) + '  ' + '\u2605'.repeat(b.star), lines: [ev ? ev.tag : ROLE[b.bear], `Damage ${Math.round(st.dmg)}   every ${st.cd.toFixed(2)} s   range ${st.range.toFixed(1)}`, b.star < 3 ? 'Merge two alike to grow.' : ev ? 'Damage dealt: ' + Math.round(b.dealt).toLocaleString('en-US') : 'Ready to evolve!'] }; } }
      }
      if (k && PLAIN[k]) { const [a, b] = PLAIN[k](g); return { key: k, title: a, lines: b ? [b] : [] }; }
      return null;
    }
    talent(id) {
      const g = this.g, u = FB.META_UPGRADES[id], n = g.save.meta[id] | 0, st = FB.talentState(id, g.save.meta), t = FB.TALENTS[id]; if (!u) return null;
      return { key: 't' + id + n + st, title: `${u.name}  ${n}/${u.max}`, lines: [u.tag + (u.max > 1 ? ' per level' : ''), st === 'max' ? 'Fully grown.' : st === 'locked' ? 'Needs: ' + t.req.map((q) => FB.META_UPGRADES[q].name).join(', ') : `Next level: ${u.cost[n]} tea leaves` + (g.save.leaves < u.cost[n] ? ` (you have ${g.save.leaves})` : '')] };
    }
    update(dt) { const f = this.find(); if (!f) { this.t = 0; this.key = null; this.cur = null; return; } if (f.key !== this.key) { this.t = this.t > 0.3 ? 0.24 : 0; this.key = f.key; } this.cur = f; this.t += dt; }
    draw(c) {
      const f = this.cur; if (!f || this.t < 0.3) return; const L = this.g.layout, s = Math.max(0.8, L.s), a = clamp((this.t - 0.3) / 0.12, 0, 1), pad = 12 * s, W = 330 * s, out = []; c.font = `800 ${13 * s}px ${FB.FONT}`;
      for (const q of f.lines) { let l = ''; for (const w of q.split(' ')) { const n = l ? l + ' ' + w : w; if (c.measureText(n).width > W - pad * 2 && l) { out.push(l); l = w; } else l = n; } if (l) out.push(l); }
      let w = 0; for (const q of out) w = Math.max(w, c.measureText(q).width); c.font = `800 ${16 * s}px ${FB.FONT}`; w = Math.max(w, c.measureText(f.title).width) + pad * 2; const h = pad * 1.7 + 19 * s + out.length * 17 * s, { x, y } = (this.box = this.place(w, h, this.avoid(f)));
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,4,24,.45)'; D.rr(c, x + 2, y + 5, w, h, 12 * s); c.fill(); D.night(c, x, y, w, h, 12 * s, { top: '#3c2158', bottom: '#201038', lw: 2 }); D.text(c, f.title, x + pad, y + pad + 7 * s, 16 * s, '#ffe08a', null, 0, 'left'); out.forEach((q, i) => D.text(c, q, x + pad, y + pad + (29 + i * 17) * s, 13 * s, IVORY, null, 0, 'left')); c.restore();
    }
  };

  /* ---------- night menus ---------- */
  const R = (x, y, w, h) => ({ x, y, w, h });
  FB.NIGHT_MENUS = {
    teahouse: {
      layout(M, add, card, L) {
        const s = L.s, p = L.portrait, c = p ? card(L.W - 12 * s, Math.min(L.H - 16 * s, 752 * s)) : card(1040 * s, 650 * s), x0 = c.x + (p ? 7 : 22) * s, gx = (p ? 5 : 18) * s, w = (c.w - (p ? 14 : 44) * s - gx * 3) / 4, top = c.y + (p ? 82 : 96) * s, foot = (p ? 74 : 14) * s, gy = (p ? 22 : 28) * s, h = (c.y + c.h - foot - top - gy * 3) / 4;
        for (const id in FB.TALENTS) { const t = FB.TALENTS[id]; add('up_' + id, R(x0 + t.col * (w + gx), top + t.row * (h + gy), w, h)); } M.closeBtn(add, s);
      },
      draw(M, c, C, s, m, L) {
        const g = M.g, S = g.save, p = L.portrait, B = {}; for (const b of M.btns) if (b.key.startsWith('up_')) B[b.key.slice(3)] = b;
        M.title(c, C, s, 'leaf', p ? 'Talent Tree' : 'Tea-House Talent Tree', IVORY); const pw = (p ? 74 : 96) * s; D.rr(c, C.x + 12 * s, C.y + 16 * s, pw, 34 * s, 17 * s); D.fs(c, 'rgba(120,200,90,.2)', '#8fd66a', 2); I.leaf(c, C.x + (p ? 28 : 32) * s, C.y + 33 * s, (p ? 10 : 12) * s, '#8fe06a'); D.fit(c, String(S.leaves), C.x + (p ? 60 : 72) * s, C.y + 34 * s, (p ? 40 : 56) * s, 20 * s, '#d8ffb8');
        FB.TALENT_BRANCHES.forEach(([n, col], i) => { const b = Object.values(B)[0], q = B[Object.keys(FB.TALENTS).find((id) => FB.TALENTS[id].col === i && !FB.TALENTS[id].row)]; if (!b || !q) return; const y = q.y - (p ? 13 : 17) * s; D.fit(c, n, q.x + q.w / 2, y, q.w, (p ? 12 : 16) * s, col); });
        // branches first: gold when the root is owned, jade when buying is possible, dim otherwise
        for (const id in FB.TALENTS) for (const r of FB.TALENTS[id].req) { const a = B[r], b = B[id], st = FB.talentState(id, S.meta), own = (S.meta[id] | 0) > 0, x0 = a.x + a.w / 2, y0 = a.y + a.h, x1 = b.x + b.w / 2, y1 = b.y, col = own ? '#ffc23a' : st === 'open' ? '#5fe0b0' : '#b596d4'; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + 9 * s, y0 + (y1 - y0) * 0.4, x1 - 9 * s, y0 + (y1 - y0) * 0.6, x1, y1); c.lineCap = 'round'; D.fs(c, null, '#140824', 11 * s); D.fs(c, null, col, 6 * s); if (st !== 'locked') { const k = (M.t * 0.7 + FB.TALENTS[id].col * 0.2) % 1; D.ell(c, x0 + Math.sin(k * TAU) * 4 * s, FB.lerp(y0, y1, k), 3.4 * s, 3.4 * s); D.fs(c, '#fff6c8'); I.leaf(c, x0 + 9 * s, y0 + (y1 - y0) * 0.45, 6 * s, '#8fe06a', '#2f6420'); } }
        for (const id in B) {
          const b = B[id], u = FB.META_UPGRADES[id], n = S.meta[id] | 0, st = FB.talentState(id, S.meta), full = st === 'max', can = st === 'open' && S.leaves >= u.cost[n], key = 'm_' + b.key, on = g.hoverKey === key || g.focus === key || M.pick === id, col = FB.TALENT_BRANCHES[FB.TALENTS[id].col][1], y = b.y + (g.pressed === key ? 3 : 0);
          if (on || can) { D.rr(c, b.x - 4, y - 4, b.w + 8, b.h + 8, 17 * s); D.fs(c, on ? 'rgba(255,220,110,.55)' : `rgba(95,224,176,${0.22 + 0.14 * Math.sin(M.t * 4)})`); }
          D.night(c, b.x, y, b.w, b.h, 14 * s, full ? { top: '#8a5a1c', bottom: '#4a2a1c', edge: '#ffd76a', lw: 2.6 } : st === 'locked' ? { top: '#3c2b56', bottom: '#2a1c42', edge: '#927ab0' } : { top: '#543072', bottom: '#2f1a4e', edge: can ? '#5fe0b0' : col, lw: 2.4 });
          const pips = (x, yy, z) => { for (let i = 0; i < u.max; i++) { D.ell(c, x + (i - (u.max - 1) / 2) * z * 2.7, yy, z, z); D.fs(c, i < n ? '#ffc23a' : 'rgba(255,230,190,.12)', i < n ? '#fff0b0' : '#b39ac6', 1.4); } };
          const pill = (x, yy, w, h) => { if (st === 'locked') { I.lock(c, x, yy + h * 0.1, h * 0.62); return; } D.rr(c, x - w / 2, yy - h / 2, w, h, h / 2); D.fs(c, full ? '#ffc23a' : can ? '#1f9e80' : '#54406a', full ? '#fff0b0' : can ? '#7dffd0' : '#7a6290', 1.8); if (full) D.text(c, 'MAX', x, yy + 1, h * 0.62, '#5a2a08'); else { I.leaf(c, x - w * 0.24, yy, h * 0.3, '#a8f07a'); D.text(c, String(u.cost[n]), x + w * 0.13, yy + 1, h * 0.68, can ? '#fff' : '#d6c4e0'); } };
          const lock = st === 'locked', name = lock ? '#dccfe8' : IVORY, medal = (x, yy, z) => { D.ell(c, x, yy, z, z); D.fs(c, lock ? '#a294b4' : '#fff3d4', lock ? '#cdbfdc' : col, 2.6 * s); c.globalAlpha = lock ? 0.62 : 1; FB.drawSym(c, u.icon, x, yy, z * 0.66); c.globalAlpha = 1; };
          if (p) { medal(b.x + b.w / 2, y + b.h * 0.22, Math.min(b.w * 0.24, b.h * 0.17)); D.wrap(c, u.name, b.x + b.w / 2, y + b.h * 0.52, b.w - 8 * s, 12.5 * s, name, 14 * s); pips(b.x + b.w / 2, y + b.h * 0.71, 3.3 * s); pill(b.x + b.w / 2, y + b.h * 0.86, b.w * 0.72, 18 * s); }
          else { const z = 25 * s, tx = b.x + 66 * s, tw = b.w - 74 * s; medal(b.x + 35 * s, y + b.h * 0.36, z); D.fit(c, u.name, tx, y + b.h * 0.2, tw, 18 * s, name, null, 0, 'left'); D.wrap(c, u.tag, tx + tw / 2, y + b.h * 0.48, tw, 13 * s, lock ? '#cfc0dc' : '#f0dff2', 14.8 * s); pips(b.x + 35 * s, y + b.h * 0.8, 4.2 * s); pill(b.x + b.w * 0.63, y + b.h * 0.81, 78 * s, 23 * s); }
        }
        if (p) { const id = M.pick, y = C.y + C.h - 68 * s; D.rr(c, C.x + 8 * s, y, C.w - 16 * s, 60 * s, 12 * s); D.fs(c, 'rgba(12,4,28,.5)', '#8a6a9a', 1.6); const f = id && g.tips.talent(id); if (f) { D.fit(c, f.title, C.x + C.w / 2, y + 13 * s, C.w - 40 * s, 15 * s, '#ffe08a'); D.fit(c, f.lines[0], C.x + C.w / 2, y + 31 * s, C.w - 34 * s, 13 * s, IVORY); D.fit(c, FB.talentState(id, S.meta) === 'open' && S.leaves >= FB.META_UPGRADES[id].cost[S.meta[id] | 0] ? 'Tap again to grow it' : f.lines[1], C.x + C.w / 2, y + 48 * s, C.w - 34 * s, 12 * s, '#a8f0d0'); } else D.fit(c, 'Tap a talent to read about it', C.x + C.w / 2, y + 30 * s, C.w - 40 * s, 14 * s, DIM); }
      },
    },
    ascend: {
      layout(M, add, card, L) {
        const s = L.s, p = L.portrait, c = p ? card(L.W - 12 * s, 620 * s) : card(860 * s, 580 * s), n = FB.MAX_ASCENSION, cols = p ? 5 : 10, w = (c.w - 36 * s) / cols, h = (p ? 78 : 96) * s; for (let i = 0; i < n; i++) add('asc' + (i + 1), R(c.x + 18 * s + (i % cols) * w, c.y + 92 * s + ((i / cols) | 0) * h, w, h));
        const bw = (p ? 164 : 250) * s, y = c.y + c.h - 72 * s; add('asc_go', R(c.x + c.w / 2 - bw - 8 * s, y, bw, 58 * s)); add('asc_ng', R(c.x + c.w / 2 + 8 * s, y, bw, 58 * s)); M.closeBtn(add, s);
      },
      draw(M, c, C, s, m, L) {
        const g = M.g, S = g.save, max = g.ascMax, lv = Math.min(max, S.ascension), p = L.portrait; M.title(c, C, s, 'crown', 'Ascension  ' + lv, IVORY); D.fit(c, max ? 'Light a lantern for each rule you dare. Clear wave 20 to unlock the next.' : 'Clear wave 20 once to light the first lantern.', C.x + C.w / 2, C.y + 66 * s, C.w - 40 * s, 15 * s, max ? '#e6cfe8' : '#ffb0a0');
        for (const b of M.btns) { const i = /^asc(\d+)$/.exec(b.key); if (!i) continue; const n = +i[1], lit = n <= lv, open = n <= max, r = Math.min(b.w * 0.3, b.h * 0.26), hot = g.hoverKey === 'm_' + b.key || g.focus === 'm_' + b.key, x = b.x + b.w / 2; if (hot && open) FB.softLight(c, x, b.y + b.h / 2, b.w * 0.8, b.h * 0.7, '#ffd76a', 0.4); if (lit) FB.softLight(c, x, b.y + b.h * 0.44, r * 2.4, r * 2.4, n % 2 ? '#ff6a4a' : '#ffb347', 0.75); c.globalAlpha = lit ? 1 : open ? 0.55 : 0.2; const k = FB.lanternSprite(lit ? n % 2 : 0, r, g.dpr); c.drawImage(k, x - r * 1.5, b.y - r * 0.2, r * 3, r * 4.4); c.globalAlpha = 1; D.text(c, String(n), x, b.y + r * 1.58, r * 0.95, lit ? '#fff' : '#cbb6d8', '#4a1020'); if (!open) I.lock(c, x + r * 0.8, b.y + r * 2.3, r * 0.42); }
        const y0 = C.y + (p ? 262 : 206) * s, cols = p ? 1 : 2, rows = Math.ceil(FB.MAX_ASCENSION / cols), rh = (p ? 24 : 42) * s, cw = (C.w - 40 * s) / cols;
        FB.ASCENSIONS.forEach((a, i) => { const x = C.x + 20 * s + ((i / rows) | 0) * cw, y = y0 + (i % rows) * rh, on = i < lv; D.rr(c, x + 3 * s, y, cw - 6 * s, rh - 4 * s, 9 * s); D.fs(c, on ? 'rgba(255,150,70,.24)' : 'rgba(12,4,28,.35)', on ? '#ffb347' : '#5c4672', 1.5); D.text(c, String(i + 1), x + 20 * s, y + rh / 2 - 1.5 * s, (p ? 13 : 17) * s, on ? '#ffe08a' : '#8a7498'); D.fit(c, a.tag, x + 40 * s, y + rh / 2 - 1.5 * s, cw - 54 * s, (p ? 13 : 15.5) * s, on ? '#fff' : '#a890b8', null, 0, 'left'); });
        const y1 = y0 + rows * rh + (p ? 13 : 20) * s, w = S.ascWaves[lv] | 0; D.fit(c, lv ? `Tea leaves +${Math.round(lv * FB.ASC_LEAVES * 100)}%` + (w ? `     Best wave here: ${w}` : '') + (S.bestAsc ? `     Highest cleared: ${S.bestAsc}` : '') : 'Level 0: the classic festival' + (S.bestAsc ? `     Highest cleared: ${S.bestAsc}` : ''), C.x + C.w / 2, y1, C.w - 40 * s, 15 * s, '#d8ffb8');
        for (const [k, col, t1, t2] of [['asc_go', '#e2543a', 'Classic run', 'then Endless'], ['asc_ng', '#8a5ae0', 'NG+ Encore', 'then Endless']]) { const b = M.btns.find((q) => q.key === k), o = D.button(c, b, col, M.st(k, !max)), y = b.y + b.h / 2 - 2 + o; D.fit(c, t1, b.x + b.w / 2, y - 8 * s, b.w - 20 * s, 20 * s, '#fff', '#3a1020'); D.fit(c, t2, b.x + b.w / 2, y + 13 * s, b.w - 20 * s, 12.5 * s, '#ffe9c8'); }
      },
    },
    synergy: {
      layout(M, add, card, L) { const s = L.s; card(L.portrait ? L.W - 12 * s : 900 * s, L.portrait ? 700 * s : 560 * s); M.closeBtn(add, s); },
      draw(M, c, C, s, m, L) {
        const sim = M.g.sim, p = L.portrait, cols = p ? 2 : 3, rows = Math.ceil(FB.SYNERGIES.length / cols), x0 = C.x + 12 * s, y0 = C.y + 62 * s, w = (C.w - 24 * s) / cols, h = (C.h - 74 * s) / rows, live = {}; for (const q of (sim && sim.synergies) || []) live[q.def.id] = q; M.title(c, C, s, 'party', 'Synergy Book', IVORY);
        FB.SYNERGIES.forEach((d, i) => { const x = x0 + (i % cols) * w + 4 * s, y = y0 + ((i / cols) | 0) * h + 4 * s, bw = w - 8 * s, bh = h - 8 * s, q = live[d.id], on = q && q.active; if (on) FB.softLight(c, x + bw / 2, y + bh / 2, bw * 0.65, bh * 0.8, d.color, 0.35); D.night(c, x, y, bw, bh, 12 * s, { top: on ? '#6a3f6a' : '#38224f', bottom: on ? '#40204a' : '#24143c', edge: on ? d.color : '#5c4672', lw: on ? 2.8 : 1.6 });
          const z = Math.min(22 * s, bh * 0.24); D.ell(c, x + z + 9 * s, y + z + 8 * s, z, z); D.fs(c, '#fff3d4', d.color, 2.2); FB.drawSym(c, d.icon, x + z + 9 * s, y + z + 8 * s, z * 0.68); const tx = x + z * 2 + 17 * s, tw = bw - z * 2 - 24 * s; D.fit(c, d.name, tx, y + 18 * s, tw, 16 * s, on ? '#ffe08a' : IVORY, null, 0, 'left'); D.fit(c, d.tag, tx, y + 37 * s, tw, 12.5 * s, '#e6cfe8', null, 0, 'left');
          const parts = d.need.map((n) => n[0]()), miss = new Set(q ? q.missing : parts), step = Math.min(17 * s, (bh - z * 2 - 12 * s) / parts.length); parts.forEach((n, k) => { const yy = y + z * 2 + 18 * s + k * step, ok = !miss.has(n); D.ell(c, x + 16 * s, yy, 4 * s, 4 * s); D.fs(c, ok ? '#7dffb0' : 'rgba(255,255,255,.1)', ok ? '#1f7a4a' : '#8a6a9a', 1.3); D.fit(c, n, x + 27 * s, yy, bw - 36 * s, 12 * s, ok ? '#c8ffd8' : DIM, null, 0, 'left'); }); });
      },
    },
  };
  void INK;
})();
