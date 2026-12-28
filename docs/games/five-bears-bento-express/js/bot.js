/* bot.js - decides the next sensible action. Drives the first-shift tap hint and the QA autoplayer. */
(function (g) {
  'use strict';
  const BB = g.BB;
  const Bot = (BB.Bot = {});
  /** Next action or null. Never mutates the kitchen. */
  Bot.decide = (k) => {
    if (k.fever >= 100 && k.fev <= 0 && k.guests().length > 1) return { a: 'fever', id: 'fever' };
    for (const s of k.seats) if (k.canServe(s.i)) return { a: 'guest', j: s.i, id: 'guest:' + s.i };
    for (const b of BB.BEARS) for (let i = 0; i < k.st[b].slots.length; i++) if (k.st[b].slots[i].s === 'burnt') return { a: 'slot', b, i, id: `slot:${b}:${i}` };
    let best = null; for (const b of BB.BEARS) k.st[b].slots.forEach((s, i) => { if (s.s !== 'ready') return; const w = k.who(s.item); if (w) { const u = (BB.ITEMS[s.item].burn ? 5 : 0) + s.tr; if (!best || u > best.u) best = { a: 'slot', b, i, id: `slot:${b}:${i}`, u }; } });
    if (best) return best;
    let c = null; for (const b of BB.BEARS) { const d = k.demand(b)[0]; if (!d || !k.st[b].slots.some((s) => s.s === 'empty')) continue; const t = BB.ITEMS[d].t + (BB.ITEMS[d].from ? 3 : 0), w = k.who(d), u = t - (w && w.g.kind !== 'critic' ? (w.g.p / w.g.max) * 6 : 0); if (!c || u > c.u) c = { a: 'cook', b, item: d, id: `prod:${b}:${d}`, u }; }
    if (c) return c;
    for (const s of k.seats) if (s.g && (s.g.s === 'sleep' && s.g.t > 0.6 || s.g.fog > 0.5 && !s.g.wipe)) return { a: 'guest', j: s.i, id: 'guest:' + s.i };
    // stuck pans: every slot full of dishes nobody wants while someone needs this bear
    for (const b of BB.BEARS) if (k.demand(b).length && k.st[b].slots.every((s) => s.s === 'ready')) return { a: 'slot', b, i: 0, id: `slot:${b}:0` };
    const d = k.drops.find((q) => !q.bad && q.y > 0.1 && q.y < 0.9); if (d) return { a: 'drop', d: d.id, id: 'drop:' + d.id };
    return null;
  };
  Bot.act = (k, m) => { if (!m) return false; if (m.a === 'fever') return k.fireFever(); if (m.a === 'guest') return k.tapGuest(m.j); if (m.a === 'slot') return k.tapSlot(m.b, m.i); if (m.a === 'cook') return k.cook(m.b, m.item); if (m.a === 'drop') return k.tapDrop(m.d); return false; };
  /** Reaction-limited autoplayer. pace = seconds between taps, slip = chance to hesitate. */
  Bot.make = (o) => { o = Object.assign({ pace: 0.45, slip: 0.1, seed: 7 }, o); const r = BB.rng(o.seed); let t = 0.5; return (k, dt) => { if ((t -= dt) > 0) return null; t = o.pace * (0.8 + r() * 0.5); if (r() < o.slip) { t += o.pace; return null; } const m = Bot.decide(k); if (m) Bot.act(k, m); return m; }; };
  /** Headless full run. */
  Bot.run = (opt, o) => { const k = new BB.Kitchen(opt), b = Bot.make(o), dt = 1 / 60; let i = 0; const lim = (o && o.max) || 400; while (!k.over && k.t < lim && i++ < 1e6) { b(k, dt); k.step(dt); } return k; };
})(typeof window !== 'undefined' ? window : globalThis);
