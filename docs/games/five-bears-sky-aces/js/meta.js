/* meta.js - save data: progress, coins, upgrades, options, lifetime stats. localStorage plus optional ytgame cloud save. */
(function () {
  'use strict';
  const FB = window.FB, KEY = 'five-bears-sky-aces-v1';
  const blank = () => ({ v: 1, coins: 0, up: {}, clear: {}, enc: {}, stars: {}, best: {}, plane: 'pop', rescue: 'pop', rotate: true, ach: {}, seen: {}, rainbow: false, top: 0, stats: {}, sets: { rescueKinds: {}, cannonKinds: {}, planesCleared: {}, bellStages: {}, encoreWorlds: {}, goldStars: {} }, opt: { bgm: 0.6, sfx: 0.9, shake: true, autofire: true } });
  const SV = (FB.Save = {
    d: blank(), persist: true,
    /** Accept only a well-formed object; unknown or broken fields fall back to defaults. */
    merge(o) { const b = blank(); if (!o || typeof o !== 'object' || o.v !== 1) return b; for (const k in b) if (typeof o[k] === typeof b[k] && o[k] !== null) b[k] = typeof b[k] === 'object' ? Object.assign(b[k], o[k]) : o[k]; if (!FB.PLANES[b.plane]) b.plane = 'pop'; if (!FB.PLANES[b.rescue]) b.rescue = 'pop'; if (!Number.isFinite(b.coins) || b.coins < 0) b.coins = 0; for (const k in b.up) if (!FB.UPGRADES[k]) delete b.up[k]; else b.up[k] = FB.clamp(b.up[k] | 0, 0, FB.UPGRADES[k].max); return b; },
    load() { try { SV.d = SV.merge(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { SV.d = blank(); } return SV.d; },
    async loadCloud() { const g = window.ytgame && window.ytgame.game; if (!g || !g.loadData) return false; try { const s = await g.loadData(); if (!s) return false; const o = SV.merge(JSON.parse(s)); if (Object.keys(o.clear).length >= Object.keys(SV.d.clear).length) SV.d = o; return true; } catch (e) { return false; } },
    save() { if (!SV.persist) return; const s = JSON.stringify(SV.d); try { localStorage.setItem(KEY, s); } catch (e) { /* storage blocked: play on without saving */ } try { const g = window.ytgame && window.ytgame.game; if (g && g.saveData) { const p = g.saveData(s); if (p && p.catch) p.catch(() => {}); } } catch (e) { /* SDK absent */ } },
    wipe() { const o = SV.d.opt; SV.d = blank(); SV.d.opt = o; SV.save(); },
    unlocked(n, enc) { const d = SV.d; if (enc) return SV.encore() && (n < 26 || !!d.clear[25]); return n === 1 || !!d.clear[n] || !!d.clear[n - 1]; },
    encore() { return !!(SV.d.clear[25] || SV.d.clear[26]); },
    add(k, n) { SV.d.stats[k] = (SV.d.stats[k] || 0) + n; FB.checkAch(); }, max(k, n) { if (n > (SV.d.stats[k] || 0)) { SV.d.stats[k] = n; FB.checkAch(); } },
    mark(set, id) { const s = SV.d.sets[set] || (SV.d.sets[set] = {}); if (!s[id]) { s[id] = 1; SV.d.stats[set] = Object.keys(s).length; FB.checkAch(); } },
    buy(id) { const U = FB.UPGRADES[id], lv = SV.d.up[id] || 0; if (!U || lv >= U.max || SV.d.coins < U.cost[lv]) return false; SV.d.coins -= U.cost[lv]; SV.d.up[id] = lv + 1; SV.save(); return true; },
  });
})();
