/* gamepad.js - Gamepad API polling plus spatial focus navigation (also used by the arrow keys).
   A/Cross: press or pick/place  B/Circle: back  X/Square: spin  Y/Triangle: start wave  LB/RB: speed  LT: sell  RT: auto-spin  L3: bear focus  R3: smart reroll  Start: pause  Select: charms */
(function () {
  'use strict';
  const FB = window.FB, DIRS = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] };
  FB.Nav = class {
    constructor(g) { this.g = g; this.prev = []; this.repeat = 0; this.dir = null; this.connected = false; }
    get focusRect() { const f = this.g.focus; return f ? this.items().find((q) => q.key === f) || null : null; }
    items() {
      const g = this.g, l = g.buttons(); if (g.menus.top || !g.live) return l;
      return l.concat(g.layout.cells.map((q) => ({ key: `cell${q.col},${q.row}`, x: q.x, y: q.y, w: q.w, h: q.h })));
    }
    focusFirst() { const l = this.items(), g = this.g, want = g.menus.top ? null : g.mode === 'title' ? 'play' : g.live ? 'spin' : 'o_main'; const f = l.find((q) => q.key === want) || l[0]; g.focus = f ? f.key : null; }
    move(dx, dy) {
      const g = this.g, cur = this.focusRect; g.usingPad = true; if (!cur) { this.focusFirst(); return; }
      if (dx && cur.key.startsWith('m_sl_')) { g.menus.nudge(cur.key.slice(2), dx * 0.1); return; }
      const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2; let best = null, top = 1e9;
      for (const q of this.items()) { if (q === cur || q.key === cur.key) continue; const x = q.x + q.w / 2 - cx, y = q.y + q.h / 2 - cy, along = x * dx + y * dy, side = Math.abs(x * dy) + Math.abs(y * dx); if (along < 4) continue; const over = Math.max(0, side - (dx ? cur.h + q.h : cur.w + q.w) * 0.25), v = along + over * 2.6 + side * 0.35; if (v < top) { top = v; best = q; } }
      if (best) { g.focus = best.key; g.audio.play('tick', 1); }
    }
    activate() {
      const g = this.g, f = this.focusRect; g.usingPad = true; if (!f) { this.focusFirst(); return; }
      if (f.key.startsWith('cell') || f.key.startsWith('bench')) { const x = f.x + f.w / 2, y = f.y + f.h / 2; g.clickBoard(x, y, g.bearAt(x, y)); } else g.press(f.key);
    }
    button(i) {
      const g = this.g, over = g.mode === 'victory' || g.mode === 'defeat'; g.usingPad = true; g.audio.unlock();
      if (i === 0) return this.activate();
      if (i === 1) { if (g.menus.top) return g.menus.back(); if (g.selected) { g.selected = null; return; } if (g.mode === 'paused') return g.resume(); return; }
      if (i === 9) { if (g.menus.top) return g.menus.back(); if (g.mode === 'title') return g.act('play'); if (over) return; return g.act('pause'); }
      if (g.menus.top || !g.live) return;
      if (i === 2) g.act('spin'); else if (i === 3) g.act('start'); else if (i === 4) g.setSpeed(Math.max(1, g.speed - 1)); else if (i === 5) g.setSpeed(Math.min(3, g.speed + 1)); else if (i === 6) g.act('sell'); else if (i === 7) g.act('autoSpin'); else if (i === 8) g.act('charms'); else if (i === 10) g.act('focusNext'); else if (i === 11) g.act('reroll');
    }
    poll(dt) {
      let pads = []; try { pads = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { return; }
      const p = pads.find((q) => q && q.connected && q.buttons.length >= 10); this.connected = !!p; if (!p) { this.prev = []; return; }
      const now = p.buttons.map((b) => b.pressed || b.value > 0.5);
      for (let i = 0; i < 12; i++) if (now[i] && !this.prev[i]) this.button(i);
      let d = null; for (const k in DIRS) if (now[k]) d = DIRS[k]; const [ax, ay] = [p.axes[0] || 0, p.axes[1] || 0]; if (!d && Math.max(Math.abs(ax), Math.abs(ay)) > 0.55) d = Math.abs(ax) > Math.abs(ay) ? [Math.sign(ax), 0] : [0, Math.sign(ay)];
      if (d) { const same = this.dir && this.dir[0] === d[0] && this.dir[1] === d[1]; if (!same) { this.repeat = 0.34; this.move(d[0], d[1]); } else if ((this.repeat -= dt) <= 0) { this.repeat = 0.11; this.move(d[0], d[1]); } }
      this.dir = d; this.prev = now;
    }
    draw(c) {
      const f = this.g.usingPad && this.focusRect; if (!f) return; const t = this.g.ui.t, q = 3 + Math.sin(t * 6) * 1.6, D = FB.D;
      D.rr(c, f.x - q, f.y - q, f.w + q * 2, f.h + q * 2, 14); D.fs(c, null, '#3a1a0c', 7); D.rr(c, f.x - q, f.y - q, f.w + q * 2, f.h + q * 2, 14); D.fs(c, null, '#fff27a', 4); FB.Icon.hand(c, f.x + f.w * 0.72, f.y + f.h * 0.72 + Math.abs(Math.sin(t * 4)) * 5, 13 * this.g.layout.s);
    }
  };
})();
