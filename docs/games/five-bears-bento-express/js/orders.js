/* orders.js - builds guests and their orders from a shift definition. */
(function (g) {
  'use strict';
  const BB = g.BB;
  const O = (BB.Orders = {});
  /** Pick n different dishes, spreading them over different bears when possible. */
  O.make = (items, n, r, avoid) => {
    const pool = items.filter((i) => i !== 'golden'), out = []; n = Math.min(n, pool.length);
    while (out.length < n) {
      let best = null, bs = -1;
      for (const it of pool) { if (out.includes(it)) continue; const same = out.filter((o) => BB.ITEMS[o].st === BB.ITEMS[it].st).length, s = r() / (1 + same * 1.8) / (avoid && avoid.includes(it) ? 1.6 : 1); if (s > bs) { bs = s; best = it; } }
      out.push(best);
    }
    return out.sort((a, b) => BB.BEARS.indexOf(BB.ITEMS[a].st) - BB.BEARS.indexOf(BB.ITEMS[b].st));
  };
  O.valid = (order, items) => order.length > 0 && order.length <= 6 && new Set(order).size === order.length && order.every((i) => i === 'golden' || (items.includes(i) && BB.ITEMS[i] && (!BB.ITEMS[i].from || items.includes(BB.ITEMS[i].from))));
  O.slots = (order) => order.map((item) => ({ item, st: 'need', gold: false }));
})(typeof window !== 'undefined' ? window : globalThis);
