/* layout.js - turns the window size into game coordinates. Landscape is 720 units tall, portrait is 540 units wide. */
(function (g) {
  'use strict';
  const BB = g.BB, { clamp } = BB;
  /** View box for a window of w x h CSS pixels. */
  BB.viewBox = (w, h) => { const P = h > w * 1.05; let W, H; if (P) { W = 540; H = clamp((540 * h) / w, 860, 1260); } else { H = 720; W = clamp((720 * w) / h, 1040, 1640); } const s = Math.min(w / W, h / H); return { W, H, s, P, ox: (w - W * s) / 2, oy: (h - H * s) / 2 }; };
  /** HUD slots: every counter owns its own box, so nothing can sit on top of anything else.
      o: {hearts, bears, mut} -> {hearts, coins, score, timer, mut, combo, relay, pause} as {x, y, w, h} */
  BB.hudSlots = (L, o) => {
    const { W, P } = L, h = 40, hw = o.hearts * 28 + 14, S = {}, box = (x, y, w, hh) => ({ x, y, w, h: hh || h });
    if (P) { S.hearts = box(12, 8, hw); S.pause = box(W - 55, 9, 46, 43); S.score = box(hw + 20, 8, W - 65 - hw - 20); S.timer = box(12, 55, 88); S.coins = box(108, 55, 94); S.mut = o.mut ? box(209, 53, 44, 44) : null; S.combo = box(o.mut ? 262 : 212, 51, 48, 48); const rw = o.bears * 32 + 12; S.relay = box(W - 9 - rw, 55, rw); }
    else { S.hearts = box(12, 12, hw); S.coins = box(hw + 20, 12, 98); S.pause = box(W - 80, 12, 48, 46); const rw = o.bears * 34 + 12, rx = W - 92 - rw, x0 = hw + 126, tail = 96 + (o.mut ? 52 : 0) + 64, sw = Math.min(340, rx - x0 - tail), sx = x0 + (rx - x0 - tail - sw) * 0.45; S.relay = box(rx, 12, rw); S.score = box(sx, 12, sw); S.timer = box(sx + sw + 8, 12, 88); S.mut = o.mut ? box(sx + sw + 104, 10, 44, 44) : null; S.combo = box(sx + sw + (o.mut ? 156 : 104), 8, 48, 48); }
    return S;
  };
  /** Kitchen layout for the current view. seats = number of guests, k = kitchen (optional, for slot / product counts). */
  BB.layout = (v, seats, k) => {
    const { W, H, P } = v, fest = !!(k && k.def.fest), L = { W, H, P, fest, seats: [], st: {} }, prodOf = (b) => (k ? k.items.filter((i) => BB.ITEMS[i].st === b) : []), nslot = (b) => (k ? k.st[b].slots.length : 2);
    if (!P) {
      L.hudH = 66; L.counterY = 304; L.railY = 346; L.railB = 384; const x0 = 10, aw = W - 118, sw = aw / seats;
      for (let i = 0; i < seats; i++) L.seats.push(seat(x0 + i * sw, sw));
      const stw = (W - 16) / 5; BB.BEARS.forEach((b, i) => station(b, 8 + i * stw, stw, L.railB, H, 0));
      L.toast = { x: W - 111, y: 71, w: 106, h: 96 }; if (fest) L.sign = { x: (W - 118) / 2, y: 87, w: Math.min(W - 360, 640), h: 36 }; L.fever = { x: W - 56, y: 218, r: 44 }; L.pause = { x: W - 56, y: 34, r: 24 }; L.rows = [[L.railB, H]];
      L.shelves = [0, 1, 2, 3].map((i) => ({ x: 8 + (i + 1) * stw, y: 452 }));
    } else {
      const ex = clamp((H - 1168) / 100, -3.1, 1); L.hudH = 104; L.bubY = fest ? 150 : 114 + ex * 4; L.counterY = 352 + ex * 24 + (fest ? 34 : 0); if (fest) L.sign = { x: W / 2, y: 118, w: W - 28, h: 32 }; L.railY = L.counterY + 40; L.railB = L.counterY + 74; const sw = (W - 8) / seats;
      for (let i = 0; i < seats; i++) L.seats.push(seat(4 + i * sw, sw));
      const rh = (H - L.railB) / 2, cw = W / 3; BB.BEARS.forEach((b, i) => station(b, (i % 3) * cw, cw, L.railB + Math.floor(i / 3) * rh, L.railB + Math.floor(i / 3) * rh + rh, 1)); L.rows = [[L.railB, L.railB + rh], [L.railB + rh, H]];
      L.fever = { x: cw * 2.5, y: L.railB + rh * 1.44, r: 66 }; L.pause = { x: W - 32, y: 30, r: 23 }; { const y = Math.max(L.fever.y + 76, H - 114); L.toast = { x: cw * 2 + 6, y, w: cw - 12, h: H - 6 - y }; } L.shelves = [{ x: cw, y: L.railB + rh * 0.17 }, { x: cw * 2, y: L.railB + rh * 0.17 }, { x: cw, y: L.railB + rh * 1.17 }, { x: cw * 2, y: L.railB + rh * 1.17 }];
    }
    function seat(x, sw, crit) {
      const cx = x + sw / 2; if (!P) { const bw = crit ? 236 : Math.min(158, sw * 0.52), gw = sw - bw - 8, gs = crit ? (fest ? 150 : 172) : Math.min(150, gw * 1.18); return { x, w: sw, cx, gx: x + gw / 2 + 4, gy: L.counterY - 6, gs, bub: { x: x + sw - bw - 8, y: crit ? (fest ? 132 : 84) : fest ? 114 : 92, w: bw, h: crit ? (fest ? 146 : 168) : 128 }, tray: { x: cx, y: L.railY, w: crit ? 230 : 132, h: crit ? 66 : 58 } }; }
      const bw = crit ? sw - 28 : Math.min(sw - 8, 150); return { x, w: sw, cx, gx: crit ? x + sw * 0.5 : cx, gy: L.counterY - 6, gs: crit ? 106 : Math.min(118, sw * 0.86), bub: { x: cx - bw / 2, y: L.bubY, w: bw, h: crit ? 104 : 102 }, tray: { x: cx, y: L.railY, w: Math.min(crit ? 200 : 122, sw - 10), h: 56 } };
    }
    function station(b, x, w, top, bot, small) {
      const n = nslot(b), pr = prodOf(b).slice(0, 3), cx = x + w / 2, r = small ? (n > 2 ? 25 : 27) : 30, gap = small ? (n > 2 ? 57 : 70) : n > 2 ? 72 : 82, feet = small ? bot - 152 : bot - 156, py = small ? bot - 86 : bot - 100, pm = pr.length || 1, pw = small ? (pm > 2 ? 55 : 74) : Math.min(pm > 2 ? 76 : 86, (w - 14) / pm - 5), ph = small ? 74 : 88;
      const S = { b, x, w, top, bot, cx, ct: small ? bot - 180 : bot - 186, feet, size: (small ? clamp((bot - top - 176) / 1.26, 100, 142) : 148) * (b === 'pop' ? 0.79 : b === 'bao' ? 0.93 : 1), slots: [], prods: [] };
      for (let i = 0; i < n; i++) S.slots.push({ x: cx + (i - (n - 1) / 2) * gap, y: small ? bot - 131 : bot - 149, r });
      pr.forEach((it, i) => S.prods.push({ item: it, x: cx + (i - (pr.length - 1) / 2) * (pw + (small ? 4 : 5)), y: py + ph / 2 - 2, w: pw, h: ph }));
      L.st[b] = S;
    }
    /** Boss wave: seats 2 and 3 merge into one grand seat. */
    L.merge = () => { if (L.merged) return; L.merged = true; const a = L.seats[1], b = L.seats[2]; L.seats[1] = seat(a.x, a.w + b.w, true); L.seats[2] = Object.assign({}, L.seats[1], { hidden: true }); };
    L.railX = (x) => x; return L;
  };
})(typeof window !== 'undefined' ? window : globalThis);
