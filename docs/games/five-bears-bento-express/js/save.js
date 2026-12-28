/* save.js - versioned localStorage save with in-memory fallback. */
(function (g) {
  'use strict';
  const BB = g.BB, KEY = 'five-bears-bento-express.v1';
  const fresh = () => ({ v: 1, shifts: {}, enc: {}, coins: 0, earned: 0, upg: {}, ach: {}, secrets: {}, endless: 0, stats: { serves: 0, perfect: 0, fevers: 0 }, set: { bgm: 0.6, sfx: 0.8, shake: true }, seen: {} });
  let mem = null;
  const store = () => { try { return g.localStorage || null; } catch (e) { return null; } };
  const S = (BB.Save = {
    KEY, data: fresh(),
    load() {
      let raw = mem; try { const s = store(); if (s) raw = s.getItem(KEY) || raw; } catch (e) { /* private mode */ }
      const d = fresh();
      if (raw) try { const o = JSON.parse(raw); if (o && o.v === 1) for (const k in d) if (o[k] != null && typeof o[k] === typeof d[k]) d[k] = typeof d[k] === 'object' ? Object.assign(d[k], o[k]) : o[k]; } catch (e) { /* damaged save: start fresh */ }
      return (S.data = d);
    },
    store() { mem = JSON.stringify(S.data); try { const s = store(); if (s) s.setItem(KEY, mem); } catch (e) { /* quota / private mode */ } },
    reset() { const set = S.data.set; S.data = fresh(); S.data.set = set; S.store(); },
    rec: (n, enc) => (enc ? S.data.enc : S.data.shifts)[n] || null,
    cleared: (n, enc) => !!(S.rec(n, enc) || {}).stars,
    unlocked(n, enc) { if (enc) return S.encore(); if (n === 1) return true; if (S.data.seen.all) return true; return S.cleared(n - 1); },
    encore: () => S.cleared(12) || S.cleared(13) || !!S.data.seen.all,
    endlessOpen: () => S.cleared(3) || !!S.data.seen.all,
    stars() { let n = 0; for (let i = 1; i <= 12; i++) n += (S.rec(i) || {}).stars || 0; return n; },
    lv: (id) => S.data.upg[id] || 0,
    buy(id) { const u = BB.UPGRADES.find((x) => x.id === id), l = S.lv(id); if (!u || l >= u.max || S.data.coins < u.cost[l]) return false; S.data.coins -= u.cost[l]; S.data.upg[id] = l + 1; S.store(); return true; },
    /** Record a finished shift; returns {best, firstClear, newStars}. */
    finish(n, enc, stars, score, coins) {
      const m = enc ? S.data.enc : S.data.shifts, o = m[n] || { stars: 0, best: 0 }, r = { firstClear: !o.stars && stars > 0, best: score > o.best, newStars: Math.max(0, stars - o.stars) };
      m[n] = { stars: Math.max(o.stars, stars), best: Math.max(o.best, score) }; S.data.coins += coins; S.data.earned += coins; S.store(); return r;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
