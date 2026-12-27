/* save.js - persistent progress with a localStorage fallback chain, plus achievement evaluation. Node-safe. */
(function (G) {
  'use strict';
  const FB = G.FB, KEY = 'five-bears-bamboo-survivors.v1';
  const fresh = () => ({ v: 1, coins: 0, meta: {}, cleared: {}, encore: {}, wins: {}, best: {}, ach: {}, seenHint: false, lastBear: 'pop', stats: { kills: 0, runs: 0, time: 0, bursts: 0 }, evoSeen: {}, shrines: {}, set: { bgm: 0.6, sfx: 0.8, shake: true } });
  FB.Save = class Save {
    /** store: {getItem,setItem} (defaults to localStorage when it works). */
    constructor(store) { this.store = store || null; if (!store) try { const s = G.localStorage; s.setItem(KEY + '.t', '1'); s.removeItem(KEY + '.t'); this.store = s; } catch (e) { this.store = null; } this.d = fresh(); this.cloud = null; this.load(); }
    /** Accepts only well-typed fields, so a corrupted save can never break the game. */
    merge(o) {
      const d = fresh(); if (!o || typeof o !== 'object' || Array.isArray(o)) return d; const num = (v, a, b, f) => (typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : f); d.coins = Math.floor(num(o.coins, 0, 1e9, 0));
      for (const id of FB.META_IDS) { const v = o.meta && num(o.meta[id], 0, FB.META[id].max, 0); if (v) d.meta[id] = Math.floor(v); } for (const i of [1, 2, 3, 4]) { if (o.cleared && o.cleared[i]) d.cleared[i] = true; if (o.encore && o.encore[i]) d.encore[i] = true; if (o.shrines && o.shrines[i]) d.shrines[i] = true; } for (const b of FB.IDS) if (o.wins && o.wins[b]) d.wins[b] = Math.floor(num(o.wins[b], 0, 1e6, 1));
      if (o.best && typeof o.best === 'object') for (const k of Object.keys(o.best)) if (/^[1-4]e?$/.test(k)) d.best[k] = num(o.best[k], 0, 1e9, 0); for (const a of FB.ACHS) if (o.ach && o.ach[a.id]) d.ach[a.id] = true; for (const w of FB.WEAPON_IDS) if (o.evoSeen && o.evoSeen[w]) d.evoSeen[w] = true; d.seenHint = !!o.seenHint; if (FB.IDS.includes(o.lastBear)) d.lastBear = o.lastBear;
      if (o.stats) for (const k in d.stats) d.stats[k] = num(o.stats[k], 0, 1e12, 0); if (o.set) { d.set.bgm = num(o.set.bgm, 0, 1, 0.6); d.set.sfx = num(o.set.sfx, 0, 1, 0.8); if (typeof o.set.shake === 'boolean') d.set.shake = o.set.shake; } return d;
    }
    load() { try { const s = this.store && this.store.getItem(KEY); this.d = this.merge(s ? JSON.parse(s) : null); } catch (e) { this.d = fresh(); } return this.d; }
    json() { return JSON.stringify(this.d); }
    save() { const s = this.json(); try { if (this.store) this.store.setItem(KEY, s); } catch (e) { /* private mode or quota: keep playing */ } if (this.cloud) try { this.cloud(s); } catch (e) { /* optional */ } }
    reset() { const set = this.d.set; this.d = fresh(); this.d.set = set; this.save(); }
    get encoreOpen() { return !!(this.d.cleared[1] && this.d.cleared[2] && this.d.cleared[3]); }
    stageOpen(i) { return i === 1 || !!this.d.cleared[i - 1]; }
    buy(id) { const lv = this.d.meta[id] || 0, c = FB.metaCost(id, lv); if (lv >= FB.META[id].max || this.d.coins < c) return false; this.d.coins -= c; this.d.meta[id] = lv + 1; this.save(); return true; }
    /** Returns newly unlocked achievements (rewards already paid). */
    check(run) { const out = []; for (const a of FB.ACHS) if (!this.d.ach[a.id] && a.test(this.d, run)) { this.d.ach[a.id] = true; this.d.coins += a.coins; out.push(a); } if (out.length) this.save(); return out; }
    /** Bank a finished run. */
    finish(W, won) { const d = this.d, s = W.stats, id = W.stage.id, score = FB.scoreOf(W, won), k = id + (W.encore ? 'e' : ''); d.coins += W.coins; d.stats.kills += s.kills; d.stats.runs++; d.stats.bursts += s.bursts; d.stats.time += Math.round(W.clock || 0); const first = won && !(W.encore ? d.encore : d.cleared)[id]; if (won) { d.cleared[id] = true; if (W.encore) d.encore[id] = true; d.wins[W.lead] = (d.wins[W.lead] || 0) + 1; } const rec = score > (d.best[k] || 0); if (rec) d.best[k] = score; this.save(); return { score, rec, first }; }
  };
  FB.scoreOf = (W, won) => Math.round(W.stats.kills * 10 + W.level * 100 + W.coins * 5 + W.stats.bestCombo * 5 + (won ? 5000 * W.stage.id : 0)) * (W.encore ? 2 : 1);
  FB.SAVE_KEY = KEY;
})(typeof window !== 'undefined' ? window : globalThis);
