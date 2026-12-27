/* menus.js - modal cards: evolution choice, charm/tile draft, settings, trophies, Tea House, owned charms; plus the trophy toast.
   A modal freezes the battle. Every modal publishes `btns`, so mouse, touch, keyboard and gamepad share one path. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, I = FB.Icon, TAU = FB.TAU, { clamp } = FB, INK = '#4a2412', RCOL = { common: '#5a86c8', rare: '#d8485c', gold: '#e8951a' };
  const R = (x, y, w, h) => ({ x, y, w, h });
  D.wrap = (c, s, x, y, w, size, col, lh) => { // centred, wrapped text; returns line count
    c.font = `800 ${size}px ${FB.FONT}`; const out = []; let l = ''; for (const q of s.split(' ')) { const n = l ? l + ' ' + q : q; if (c.measureText(n).width > w && l) { out.push(l); l = q; } else l = n; } out.push(l);
    out.forEach((q, i) => D.text(c, q, x, y + (i - (out.length - 1) / 2) * (lh || size * 1.22), size, col)); return out.length;
  };
  /** Shrinks the font until the string fits. */
  D.fit = (c, s, x, y, w, size, col, edge, lw, align) => { c.font = `800 ${size}px ${FB.FONT}`; const m = c.measureText(s).width; D.text(c, s, x, y, m > w ? (size * w) / m : size, col, edge, lw, align); };

  FB.Menus = class {
    constructor(g) { this.g = g; this.stack = []; this.toasts = []; this.t = 0; this.anims = [FB.newAnim(), FB.newAnim()]; this.btns = []; this.drag = null; this.busy = 0; }
    get top() { return this.stack[this.stack.length - 1] || null; }
    get kind() { return this.top ? this.top.kind : null; }
    open(kind, data) { this.stack.push(Object.assign({ kind, t: 0 }, data)); this.layout(); this.g.focus = null; this.g.audio.play('card'); if (kind === 'evolve') this.anims = [FB.newAnim(), FB.newAnim()]; if (this.g.usingPad) this.g.nav.focusFirst(); }
    close() { this.stack.pop(); this.layout(); this.g.wheel.preview = null; this.g.focus = null; this.g.hoverKey = null; this.g.pressed = null; }
    toast(a) { this.toasts.push({ a, t: 0 }); this.g.audio.play('trophy'); }

    /* ---------- geometry ---------- */
    layout() {
      const m = this.top, L = this.g.layout, s = L.s, W = L.W, H = L.H, p = L.portrait; this.btns = []; if (!m) return;
      const add = (key, r, o) => this.btns.push(Object.assign({ key }, r, o));
      const card = (w, h, cx, cy) => (this.card = R(Math.round((cx == null ? W / 2 : cx) - w / 2), Math.round((cy == null ? H / 2 : cy) - h / 2), w, h));
      if (m.kind === 'evolve') {
        const c = p ? card(W - 16 * s, 400 * s, W / 2, H * 0.4) : card(760 * s, 470 * s), n = 2, gap = 14 * s, w = (c.w - 32 * s - gap) / n;
        for (let i = 0; i < n; i++) add('evo' + i, R(c.x + 16 * s + i * (w + gap), c.y + 74 * s, w, c.h - 92 * s));
      } else if (m.kind === 'draft') { // lives on the board side so the real wheel stays in view for the preview
        const B = L.board, c = p ? card(W - 14 * s, Math.min(B.h - 56 * s, 430 * s), W / 2, B.h / 2 + 26 * s) : card(Math.min(B.w - 30 * s, 780 * s), 440 * s, B.w / 2, B.h / 2 + 24 * s), gap = (p ? 8 : 14) * s, bh = (p ? 40 : 46) * s, top = c.y + (p ? 50 : 62) * s, n = 3;
        for (let i = 0; i < n; i++) { if (p) { const h = (c.h - 50 * s - bh - 22 * s - gap * 2) / n; add('draft' + i, R(c.x + 12 * s, top + i * (h + gap), c.w - 24 * s, h)); } else { const w = (c.w - 36 * s - gap * 2) / n; add('draft' + i, R(c.x + 18 * s + i * (w + gap), top, w, c.h - 62 * s - bh - 26 * s)); } }
        const by = c.y + c.h - bh - 12 * s; add('skip', R(c.x + c.w - 112 * s, by, 96 * s, bh)); if (this.g.sim && this.g.sim.rerolls > 0) add('reroll', R(c.x + 16 * s, by, 96 * s, bh));
      } else if (m.kind === 'settings') {
        const c = card(p ? W - 24 * s : 520 * s, 430 * s); ['master', 'bgm', 'sfx'].forEach((k, i) => add('sl_' + k, R(c.x + 84 * s, c.y + (84 + i * 62) * s, c.w - 156 * s, 44 * s), { slider: k }));
        const y = c.y + 284 * s, w = (c.w - 60 * s) / 2; add('gfx', R(c.x + 24 * s, y, w, 60 * s)); add('full', R(c.x + 36 * s + w, y, w, 60 * s)); add('close', R(c.x + c.w - 52 * s, c.y + 8 * s, 44 * s, 44 * s)); add('ok', R(c.x + c.w / 2 - 60 * s, c.y + c.h - 70 * s, 120 * s, 54 * s));
      } else if (m.kind === 'trophies') { card(p ? W - 16 * s : 820 * s, p ? 640 * s : 560 * s); this.closeBtn(add, s); }
      else if (m.kind === 'charms') { card(p ? W - 16 * s : 720 * s, p ? 560 * s : 480 * s); this.closeBtn(add, s); }
      else if (m.kind === 'teahouse') {
        const c = card(p ? W - 16 * s : 860 * s, p ? 690 * s : 520 * s), ids = Object.keys(FB.META_UPGRADES), cols = p ? 2 : 4, rows = Math.ceil(ids.length / cols), gap = 10 * s, x0 = c.x + 16 * s, y0 = c.y + 76 * s, w = (c.w - 32 * s - gap * (cols - 1)) / cols, h = (c.h - 94 * s - gap * (rows - 1)) / rows;
        ids.forEach((id, i) => add('up_' + id, R(x0 + (i % cols) * (w + gap), y0 + ((i / cols) | 0) * (h + gap), w, h))); this.closeBtn(add, s);
      }
    }
    closeBtn(add, s) { add('close', R(this.card.x + this.card.w - 52 * s, this.card.y + 8 * s, 44 * s, 44 * s)); }
    hit(x, y) { const b = this.btns.find((q) => FB.inRect(q, x, y, 2)); return b ? b.key : null; }

    /* ---------- input ---------- */
    press(k) {
      const g = this.g, m = this.top, s = g.sim; if (!m || (m.t < 0.3 && (m.kind === 'draft' || m.kind === 'evolve'))) return false; // a stray click must not pick a card
      if (k.startsWith('evo')) return this.evolve(+k.slice(3));
      if (k.startsWith('draft')) return this.draft(+k.slice(5));
      if (k === 'skip') { s.skipDraft(); this.close(); g.persist(true); return true; }
      if (k === 'reroll') { if (s.rerollDraft()) { m.t = 0; this.layout(); g.audio.play('card'); g.persist(true); } return true; }
      if (k === 'close' || k === 'ok') { this.close(); g.audio.play('click'); g.persist(); return true; }
      if (k === 'gfx') { const q = g.save.settings; q.gfx = q.gfx === 'high' ? 'perf' : 'high'; g.applyGfx(); g.audio.play('click'); g.persist(); return true; }
      if (k === 'full') { g.fullscreen(); g.audio.play('click'); return true; }
      if (k.startsWith('up_')) return this.buy(k.slice(3));
      return true;
    }
    evolve(i) {
      const g = this.g, m = this.top; if (!m || m.kind !== 'evolve' || !g.sim.evolve(m.id, i)) return false;
      this.close(); g.persist(g.mode === 'prep'); return true;
    }
    draft(i) { const g = this.g; if (this.kind !== 'draft' || !g.sim.chooseDraft(i)) return false; this.close(); g.audio.play('charm'); g.persist(true); return true; }
    buy(id) {
      const g = this.g, u = FB.META_UPGRADES[id]; if (!u) return false; const n = g.save.meta[id] | 0;
      if (n >= u.max || g.save.leaves < u.cost[n]) { g.audio.play('deny'); return false; }
      g.save.leaves -= u.cost[n]; g.save.meta[id] = n + 1; g.audio.play('charm'); g.persist(); const b = this.btns.find((q) => q.key === 'up_' + id); if (b) g.view.fx.burst('star', b.x + b.w / 2, b.y + b.h * 0.4, 10, 180, { ui: true, top: true, size: 8, life: 0.7 }); return true;
    }
    slide(key, x) { const b = this.btns.find((q) => q.key === key); if (!b) return; this.g.setVolume(b.slider, clamp((x - b.x) / b.w, 0, 1)); }
    nudge(key, d) { const b = this.btns.find((q) => q.key === key); if (!b || !b.slider) return false; this.g.setVolume(b.slider, Math.round((this.g.save.settings[b.slider] + d) * 10) / 10); this.g.audio.play('tick'); return true; }
    /** Escape / B button. Choices cannot be dismissed. */
    back() { const k = this.kind; if (!k || k === 'draft' || k === 'evolve') return false; return this.press('close'); }

    /* ---------- frame ---------- */
    update(dt) {
      this.t += dt; const m = this.top; if (this.toasts.length && (this.toasts[0].t += dt) > 3.4) this.toasts.shift();
      if (!m) return; m.t += dt;
      if (m.kind === 'evolve') { this.anims.forEach((a, i) => { FB.Anim.update(a, m.bear, dt); a.demo = (a.demo == null ? 0.8 + i * 0.9 : a.demo) - dt; if (a.demo <= 0) { a.demo = 2.2; FB.Anim.attack(a, 0.25, 0.8); } }); }
      if (m.kind === 'draft') { const g = this.g, k = g.focus || g.hoverKey, i = k && k.startsWith('m_draft') ? +k.slice(7) : -1, id = i >= 0 && g.sim.draft ? g.sim.draft[i] : null, d = id && FB.Relics.get(id); g.wheel.preview = d && d.tile ? g.sim.tileEdits(id) : null; }
    }
    st(key, off) { return this.g.ui.st('m_' + key, off); }
    draw(c) {
      const m = this.top, g = this.g, L = g.layout, s = L.s; if (!m) return;
      const k = FB.ease.outBack(clamp(m.t / 0.28, 0, 1)), C = this.card, B = m.kind === 'draft' ? L.board : { x: 0, y: 0, w: L.W, h: L.H };
      c.fillStyle = `rgba(48,24,20,${0.5 * clamp(m.t * 5, 0, 1)})`; c.fillRect(B.x, B.y, B.w, B.h);
      c.save(); c.translate(C.x + C.w / 2, C.y + C.h / 2); c.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); c.translate(-C.x - C.w / 2, -C.y - C.h / 2);
      D.wood(c, C.x - 9 * s, C.y - 9 * s, C.w + 18 * s, C.h + 18 * s, 24 * s, { base: '#a9683a', knot: false }); D.paper(c, C.x, C.y, C.w, C.h, 17 * s, { shadow: false });
      this['draw_' + m.kind](c, C, s, m, L); c.restore();
      const x = this.btns.find((q) => q.key === 'close'); if (x && k > 0.9) { const o = D.button(c, x, '#d8604c', this.st('close')), cx = x.x + x.w / 2, cy = x.y + x.h / 2 - 2 + o, r = x.w * 0.17; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - r, cy - r); c.lineTo(cx + r, cy + r); c.moveTo(cx + r, cy - r); c.lineTo(cx - r, cy + r); D.fs(c, null, '#fff', 5 * s); }
      g.view.fx.draw(c, true, true);
    }
    title(c, C, s, icon, text) { const x = C.x + C.w / 2; D.fit(c, text, x + 16 * s, C.y + 34 * s, C.w - 150 * s, 25 * s, INK); c.font = `800 ${25 * s}px ${FB.FONT}`; const w = Math.min(C.w - 150 * s, c.measureText(text).width); FB.drawSym(c, icon, x - w / 2 - 12 * s, C.y + 32 * s, 17 * s); }
    plate(c, b, col, o) { // choice card
      const g = this.g, key = 'm_' + b.key, on = g.hoverKey === key || g.focus === key, y = b.y - (on ? 4 : 0) + (g.pressed === key ? 5 : 0); o = o || {};
      if (on) { D.rr(c, b.x - 5, y - 5, b.w + 10, b.h + 10, 19); D.fs(c, 'rgba(255,214,70,.6)'); }
      D.rr(c, b.x, y + 5, b.w, b.h, 15); D.fs(c, FB.mix(col, '#2a1208', 0.4)); D.rr(c, b.x, y, b.w, b.h, 15); const q = c.createLinearGradient(0, y, 0, y + b.h); q.addColorStop(0, '#fffdf3'); q.addColorStop(1, FB.mix(col, '#fff6e0', o.tint || 0.72)); D.fs(c, q, on ? '#ffb52e' : col, on ? 4 : 3); return y;
    }
    draw_evolve(c, C, s, m, L) {
      const p = L.portrait; for (let i = 0; i < 3; i++) I.star(c, C.x + C.w / 2 + (i - 1) * 40 * s, C.y + (i === 1 ? 32 : 38) * s, 17 * s);
      FB.EVOLUTIONS[m.bear].forEach((e, i) => {
        const b = this.btns[i], y = this.plate(c, b, e.color), cx = b.x + b.w / 2, sz = p ? 118 * s : 156 * s, fy = y + b.h * (p ? 0.62 : 0.66);
        c.save(); D.rr(c, b.x + 3, y + 3, b.w - 6, b.h - 6, 13); c.clip(); c.translate(cx, fy - sz * 0.5); c.rotate(this.t * 0.25); for (let q = 0; q < 12; q++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-20 * s, -260 * s); c.lineTo(20 * s, -260 * s); c.fillStyle = FB.rgba(e.color, 0.13); c.fill(); } c.restore();
        FB.drawCushion(c, cx, fy, sz * 0.38, 3, this.t, 0.34); FB.drawBear(c, m.bear, cx, fy, sz * (m.bear === 'pop' ? 0.72 : m.bear === 'bao' ? 0.9 : 1), this.anims[i], { shadow: false, evo: e.id });
        D.fit(c, e.name, cx, y + b.h * (p ? 0.75 : 0.79), b.w - 16 * s, 25 * s, INK); D.wrap(c, e.tag, cx, y + b.h * (p ? 0.88 : 0.895), b.w - 18 * s, (p ? 13.5 : 16) * s, '#8a5a34');
      });
    }
    draw_draft(c, C, s, m, L) {
      const g = this.g, sim = g.sim, p = L.portrait, d = sim.draft || []; this.title(c, C, s, 'charm', p ? 'Pick one!' : 'Pick a charm or wheel tile!');
      d.forEach((id, i) => {
        const r = FB.Relics.get(id), b = this.btns.find((q) => q.key === 'draft' + i); if (!b) return; const y = this.plate(c, b, RCOL[r.rarity]), own = sim.count(id);
        const spr = (x, yy, z) => c.drawImage(FB.charmSprite(id, z * 2 * g.dpr), x - z, yy - z, z * 2, z * 2);
        const pips = (x, yy) => { if (r.max > 1) for (let q = 0; q < r.max; q++) { D.ell(c, x + (q - (r.max - 1) / 2) * 14 * s, yy, 4.6 * s, 4.6 * s); D.fs(c, q < own ? '#ffb52e' : q === own ? '#fff3b0' : '#e2d2b0', '#a87842', 1.4); } };
        if (p) { const z = Math.min(b.h * 0.47, 46 * s); spr(b.x + 52 * s, y + b.h / 2, z); D.fit(c, r.name, b.x + 106 * s, y + b.h * 0.3, b.w - 118 * s, 19 * s, INK, null, 0, 'left'); const cx = b.x + 106 * s + (b.w - 118 * s) / 2; D.wrap(c, r.tag, cx, y + b.h * 0.63, b.w - 120 * s, 14 * s, '#8a5a34'); pips(b.x + b.w - 32 * s, y + 13 * s); }
        else { const cx = b.x + b.w / 2; spr(cx, y + b.h * 0.33 + Math.sin(this.t * 2 + i) * 3 * s, 72 * s); D.fit(c, r.name, cx, y + b.h * 0.67, b.w - 18 * s, 22 * s, INK); D.wrap(c, r.tag, cx, y + b.h * 0.825, b.w - 24 * s, 15.5 * s, '#8a5a34'); pips(cx, y + b.h * 0.955); }
      });
      for (const [k, col] of [['skip', '#c49a68'], ['reroll', '#7aa7b8']]) { const b = this.btns.find((q) => q.key === k); if (!b) continue; const o = D.button(c, b, col, this.st(k)), y = b.y + b.h / 2 - 2 + o; if (k === 'skip') { I.coin(c, b.x + b.w * 0.3, y, b.h * 0.25); D.text(c, '+' + FB.ECON.skipCoins, b.x + b.w * 0.66, y + 1, b.h * 0.42, '#fff', '#6a4420'); } else { I.dice(c, b.x + b.w * 0.33, y, b.h * 0.27); D.text(c, '×' + sim.rerolls, b.x + b.w * 0.7, y + 1, b.h * 0.42, '#fff', '#2f5a6a'); } }
    }
    draw_settings(c, C, s) {
      const g = this.g, S = g.save.settings; this.title(c, C, s, 'swirl', 'Settings');
      for (const b of this.btns) if (b.slider) {
        const v = S[b.slider], y = b.y + b.h / 2, h = 12 * s, x = C.x + 46 * s; D.ell(c, x, y, 21 * s, 21 * s); D.fs(c, '#7aa7b8', '#35606e', 2); if (b.slider === 'master') I.sound(c, x + 1, y, 12 * s, v > 0); else if (b.slider === 'bgm') this.note(c, x, y, 12 * s); else I.bolt(c, x, y, 12 * s, '#fff');
        D.rr(c, b.x, y - h / 2, b.w, h, h / 2); D.fs(c, '#d8bf94', '#a87842', 2); if (v > 0) { D.rr(c, b.x, y - h / 2, Math.max(h, b.w * v), h, h / 2); D.fs(c, '#ffb52e', '#a86414', 2); } const hot = g.hoverKey === 'm_' + b.key || g.focus === 'm_' + b.key, z = (hot ? 17 : 14.5) * s; D.ell(c, b.x + b.w * v, y + 2, z, z); D.fs(c, 'rgba(60,30,10,.3)'); D.ell(c, b.x + b.w * v, y, z, z); D.fs(c, '#fff6de', '#a86414', 3); I.leaf(c, b.x + b.w * v, y, z * 0.55); D.text(c, Math.round(v * 100) + '', b.x + b.w + 32 * s, y + 1, 19 * s, INK);
      }
      const q = (k) => this.btns.find((x) => x.key === k), hi = S.gfx === 'high', gb = q('gfx'), fb = q('full'), ok = q('ok');
      { const o = D.button(c, gb, hi ? '#5fb548' : '#c49a68', this.st('gfx')), y = gb.y + gb.h / 2 - 2 + o; D.star(c, gb.x + 32 * s, y, 13 * s, 0.4, hi ? 8 : 4); D.fs(c, '#fff3b0'); D.fit(c, hi ? 'High' : 'Performance', gb.x + 32 * s + (gb.w - 32 * s) / 2 + 4 * s, y + 1, gb.w - 66 * s, 20 * s, '#fff', '#3a4a20'); }
      { const on = !!document.fullscreenElement, o = D.button(c, fb, on ? '#5fb548' : '#c49a68', this.st('full')), y = fb.y + fb.h / 2 - 2 + o, z = 13 * s, x = fb.x + 32 * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (const a of [-1, 1]) for (const b of [-1, 1]) { c.moveTo(x + a * z, y + b * z * 0.35); c.lineTo(x + a * z, y + b * z); c.lineTo(x + a * z * 0.35, y + b * z); } D.fs(c, null, '#fff', 3.6 * s); D.fit(c, 'Fullscreen', x + (fb.w - 32 * s) / 2 + 4 * s, y + 1, fb.w - 66 * s, 20 * s, '#fff', '#4a3a20'); }
      { const o = D.button(c, ok, '#5fb548', this.st('ok')), x = ok.x + ok.w / 2, y = ok.y + ok.h / 2 - 2 + o; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 13 * s, y); c.lineTo(x - 3 * s, y + 9 * s); c.lineTo(x + 14 * s, y - 10 * s); D.fs(c, null, '#fff', 7 * s); }
    }
    note(c, x, y, r) { c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.3, y + r * 0.6); c.lineTo(x - r * 0.3, y - r * 0.7); c.lineTo(x + r * 0.6, y - r * 0.95); c.lineTo(x + r * 0.6, y + r * 0.35); D.fs(c, null, '#fff', r * 0.24); for (const [a, b] of [[-0.58, 0.64], [0.32, 0.4]]) { D.ell(c, x + a * r, y + b * r, r * 0.34, r * 0.27, -0.3); D.fs(c, '#fff'); } }
    draw_trophies(c, C, s, m, L) {
      const u = this.g.ach.unlocked, p = L.portrait, cols = p ? 3 : 4, rows = 12 / cols, x0 = C.x + 14 * s, y0 = C.y + 66 * s, w = (C.w - 28 * s) / cols, h = (C.h - 80 * s) / rows; this.title(c, C, s, 'trophy', 'Trophies  ' + u.size + ' / 12');
      FB.ACHIEVEMENTS.forEach((a, i) => { const x = x0 + (i % cols) * w, y = y0 + ((i / cols) | 0) * h, on = u.has(a.id), cx = x + w / 2, r = Math.min(34 * s, h * 0.24); D.rr(c, x + 4 * s, y + 4 * s, w - 8 * s, h - 8 * s, 12 * s); D.fs(c, on ? '#fff3c8' : '#eadcc0', on ? '#e8a51a' : '#c8b28c', 2.2);
        D.ell(c, cx, y + h * 0.33, r, r); D.fs(c, on ? '#ffd65a' : '#d2c3a6', on ? '#a8690e' : '#a8987e', 3); if (on) { c.save(); c.translate(cx, y + h * 0.33); c.rotate(this.t * 0.4); for (let q = 0; q < 10; q++) { c.rotate(TAU / 10); D.ell(c, 0, -r * 1.12, 2.6 * s, 2.6 * s); D.fs(c, '#ffb52e'); } c.restore(); FB.drawSym(c, a.icon, cx, y + h * 0.33, r * 0.72); } else { c.globalAlpha = 0.2; FB.drawSym(c, a.icon, cx, y + h * 0.33, r * 0.72); c.globalAlpha = 1; I.lock(c, cx + r * 0.7, y + h * 0.33 + r * 0.6, 10 * s); }
        D.fit(c, a.name, cx, y + h * 0.68, w - 18 * s, 16 * s, on ? INK : '#94815f'); D.wrap(c, a.tag, cx, y + h * 0.845, w - 20 * s, 11.6 * s, on ? '#8a5a34' : '#a8977a'); });
    }
    draw_charms(c, C, s, m, L) {
      const sim = this.g.sim, ids = [...new Set(sim.relics)], p = L.portrait, cols = p ? 4 : 6, w = (C.w - 28 * s) / cols, rows = Math.max(p ? 5 : 4, Math.ceil(ids.length / cols)), h = (C.h - 78 * s) / rows, z = Math.min(w * 0.36, h * 0.33); this.title(c, C, s, 'charm', 'Your charms');
      if (!ids.length) D.text(c, 'Clear a wave to earn one!', C.x + C.w / 2, C.y + C.h / 2, 20 * s, '#a8875a');
      ids.forEach((id, i) => { const x = C.x + 14 * s + ((i % cols) + 0.5) * w, y = C.y + 66 * s + ((i / cols) | 0) * h, r = FB.Relics.get(id), n = sim.count(id); c.drawImage(FB.charmSprite(id, z * 2 * this.g.dpr), x - z, y, z * 2, z * 2); if (n > 1) D.text(c, '×' + n, x + z * 0.8, y + z * 0.35, 15 * s, '#fff', '#8a3a08'); D.fit(c, r.name, x, y + z * 2 + 6 * s, w - 8 * s, 12.5 * s, INK); D.wrap(c, r.tag, x, y + z * 2 + 26 * s, w - 10 * s, 9.6 * s, '#8a5a34'); });
    }
    draw_teahouse(c, C, s) {
      const S = this.g.save; this.title(c, C, s, 'house', 'Tea House'); { const x = C.x + 22 * s; I.leaf(c, x + 10 * s, C.y + 34 * s, 14 * s, '#7cc04e'); D.text(c, String(S.leaves), x + 30 * s, C.y + 35 * s, 23 * s, '#3f7a24', null, 0, 'left'); }
      for (const b of this.btns) { if (!b.key.startsWith('up_')) continue; const u = FB.META_UPGRADES[b.key.slice(3)], n = S.meta[b.key.slice(3)] | 0, full = n >= u.max, can = !full && S.leaves >= u.cost[n], y = this.plate(c, b, full ? '#e8a51a' : can ? '#5fa548' : '#b8a27c'), cx = b.x + b.w / 2;
        FB.drawSym(c, u.icon, cx, y + b.h * 0.2, Math.min(24 * s, b.h * 0.145)); D.fit(c, u.name, cx, y + b.h * 0.43, b.w - 14 * s, 18 * s, INK); D.fit(c, u.tag, cx, y + b.h * 0.555, b.w - 12 * s, 13 * s, '#8a5a34');
        for (let i = 0; i < u.max; i++) { D.ell(c, cx + (i - (u.max - 1) / 2) * 17 * s, y + b.h * 0.67, 5.6 * s, 5.6 * s); D.fs(c, i < n ? '#ffb52e' : '#e8d8b6', '#a87842', 1.6); }
        const w = b.w * 0.6, h = b.h * 0.17; D.rr(c, cx - w / 2, y + b.h * 0.765, w, h, h / 2); D.fs(c, full ? '#ffd23e' : can ? '#5fb548' : '#b8a88c', full ? '#a8690e' : can ? '#2f6420' : '#8a7a60', 2); if (full) { I.star(c, cx, y + b.h * 0.85, h * 0.36); } else { I.leaf(c, cx - w * 0.2, y + b.h * 0.85, h * 0.32, '#d2f29a'); D.text(c, String(u.cost[n]), cx + w * 0.12, y + b.h * 0.855, h * 0.66, '#fff', can ? '#2f6420' : '#6a5a44'); } }
    }
    drawToast(c) {
      const q = this.toasts[0]; if (!q) return; const L = this.g.layout, s = L.s, k = q.t < 0.4 ? FB.ease.outBack(q.t / 0.4) : q.t > 3 ? 1 - (q.t - 3) / 0.4 : 1, w = 306 * s, h = 66 * s, x = (L.portrait ? L.W : L.board.w) / 2 - w / 2, y = -h + (h + (this.top ? 3 : L.portrait ? 62 : 70) * s) * k; // above the card while a choice is open
      D.wood(c, x, y, w, h, 18 * s, { base: '#a8622f', knot: false }); D.rr(c, x + 5 * s, y + 5 * s, w - 10 * s, h - 10 * s, 13 * s); D.fs(c, '#fff3c8', '#ffb52e', 2.4); D.ell(c, x + 40 * s, y + h / 2, 24 * s, 24 * s); D.fs(c, '#ffd65a', '#a8690e', 2.6); FB.drawSym(c, q.a.icon, x + 40 * s, y + h / 2, 17 * s);
      D.fit(c, q.a.name, x + 76 * s, y + h * 0.36, w - 124 * s, 19 * s, INK, null, 0, 'left'); D.fit(c, q.a.tag, x + 76 * s, y + h * 0.68, w - 124 * s, 13 * s, '#8a5a34', null, 0, 'left'); I.trophy(c, x + w - 30 * s, y + h / 2, 16 * s); for (let i = 0; i < 4; i++) { const a = q.t * 3 + i * 1.57; D.star(c, x + 40 * s + Math.cos(a) * 31 * s, y + h / 2 + Math.sin(a) * 31 * s, 5 * s, 0.3, 4); D.fs(c, '#fff6c8'); }
    }
  };
})();
