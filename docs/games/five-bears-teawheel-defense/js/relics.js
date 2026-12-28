/* relics.js - modifier system, Omamori charms + Tea-Wheel tiles (both drafted after each wave), achievements */
(function () {
  'use strict';
  const FB = window.FB;

  /** Every bonus source (charm, Tea House upgrade, evolution, mutator) adds fractions to these keys. */
  FB.MOD_KEYS = ['dmg', 'atkSpeed', 'range', 'crit', 'allCrit', 'critMul', 'splash', 'slow', 'buff', 'coins', 'spinCost', 'startCoins', 'houseHp', 'cap', 'bench', 'leaves', 'rerolls', 'interest', 'bossDmg', 'chilledDmg', 'rerollCost', 'pity', 'promise', 'bond', 'mergeLuck', 'bounty', 'focus', 'guest'];
  FB.emptyMods = () => { const m = {}; for (const k of FB.MOD_KEYS) m[k] = 0; return m; };
  FB.addMods = (into, src, times) => { for (const k in src) into[k] = (into[k] || 0) + src[k] * (times || 1); return into; };

  const reg = new Map(), WEIGHT = { common: 10, rare: 6, gold: 2.2 }, BOSS_WEIGHT = { common: 1.5, rare: 8, gold: 7 };
  FB.Relics = {
    /** def: {id, name, tag, icon, rarity, max, mods?, tile?: symbol | rings:'all'|'one'} */
    define(def) { def.max = def.max || 1; reg.set(def.id, def); return def; },
    get: (id) => reg.get(id),
    all: () => [...reg.values()],
    /** Three different offers: always at least one wheel tile and at least one charm. lucky = after a boss. */
    roll(sim, n, lucky) {
      const pool = [...reg.values()].filter((r) => sim.count(r.id) < r.max), W = lucky ? BOSS_WEIGHT : WEIGHT, out = [];
      const take = (ok) => { const l = pool.filter(ok); if (!l.length) return; let q = sim.rng() * l.reduce((a, r) => a + W[r.rarity], 0), r = l[0]; for (const x of l) { r = x; if ((q -= W[x.rarity]) <= 0) break; } pool.splice(pool.indexOf(r), 1); out.push(r); };
      take((r) => !r.tile); take((r) => !!r.tile);
      while (out.length < n && pool.length) take((r) => !r.tile || out.filter((x) => x.tile).length < 2);
      for (let i = out.length - 1; i > 0; i--) { const j = (sim.rng() * (i + 1)) | 0; [out[i], out[j]] = [out[j], out[i]]; }
      return out.slice(0, n).map((r) => r.id);
    },
  };
  const R = (id, name, tag, icon, rarity, max, mods, extra) => FB.Relics.define(Object.assign({ id, name, tag, icon, rarity, max, mods: mods || {} }, extra));
  R('strength', 'Power Paw', '+12% damage', 'power', 'common', 3, { dmg: 0.12 });
  R('wind', 'Swift Breeze', '+10% attack speed', 'bolt', 'common', 3, { atkSpeed: 0.1 });
  R('lantern', 'Paper Lantern', '+10% range', 'range', 'common', 2, { range: 0.1 });
  R('luckycat', 'Lucky Cat', '+20% coins from foes and waves', 'coin', 'common', 2, { coins: 0.2 });
  R('axle', 'Oiled Axle', 'Spins cost 10% less', 'swirl', 'common', 2, { spinCost: -0.1 });
  R('petal', 'Falling Petal', '+8% crit for every bear', 'petal', 'common', 2, { allCrit: 0.08 });
  R('ripple', 'Big Ripple', '+18% splash size', 'splash', 'common', 2, { splash: 0.18 });
  R('hearth', 'Warm Hearth', '+4 house hearts, heals 4', 'heart', 'common', 3, { houseHp: 4 });
  R('needle', 'Golden Needle', 'Every merge pays 6 coins', 'needle', 'common', 1);
  R('piggy', 'Piggy Teapot', '+5 savings interest per wave', 'piggy', 'common', 1, { interest: 5 });
  R('frostbell', 'Frost Bell', 'Chilled foes take +15% damage', 'flake', 'rare', 1, { slow: 0.05, chilledDmg: 0.15 });
  R('cushion', 'Extra Cushion', '+1 bear on the courtyard', 'cushion', 'rare', 2, { cap: 1 });
  R('trio', 'Cub Trio Aura', 'Dot + Mochi + Ink out: cubs +30% damage', 'trio', 'rare', 1);
  R('folks', 'Big Folks', 'Pop + Bao out: both +30% damage', 'folks', 'rare', 1);
  R('party', 'Tea Party Haste', 'Each spin: +35% attack speed for 6 s', 'party', 'rare', 1);
  R('giant', 'Giant Slayer', '+20% damage to bosses', 'giant', 'rare', 2, { bossDmg: 0.2 });
  R('daruma', 'Daruma Guard', 'Blocks the first leak of every wave', 'daruma', 'gold', 1);
  R('steam', 'Hot Steam', 'Beaten foes burst and scald neighbours', 'steam', 'gold', 1);
  R('feast', 'Family Feast', 'Family bond bonus x1.6', 'feast', 'gold', 1);
  for (const id of FB.BEAR_IDS) R('tile_' + id, 'More ' + FB.BEARS[id].name + '!', FB.BEARS[id].name + ' wedge on every ring', id, 'common', 2, null, { tile: id, rings: 'all' });
  R('tile_gold', 'Golden 2x Coin', 'A wedge worth two tea coins', 'gold', 'common', 3, null, { tile: 'gold', rings: 'one' });
  R('tile_lotus', 'Wild Lotus', 'One more wild wedge', 'lotus', 'rare', 3, null, { tile: 'lotus', rings: 'one' });

  /** Twelve Steam-style achievements; each listens to one simulation event. */
  FB.ACHIEVEMENTS = [
    { id: 'first_merge', name: 'Better Together', tag: 'Merge two bears', icon: 'star', on: 'merge', test: () => true },
    { id: 'evolved', name: 'Grown-Up Cub', tag: 'Evolve a 3-star bear', icon: 'evolve', on: 'evolve', test: () => true },
    { id: 'golden_wheel', name: 'Three of a Kind', tag: 'Match all three rings', icon: 'swirl', on: 'spinEnd', test: (d) => d.matches === 3 },
    { id: 'family_bond', name: 'Family Portrait', tag: 'All five bears on the field', icon: 'feast', on: 'place', test: (d, sim) => sim.bondCount() === 5 },
    { id: 'collector', name: 'Charm Collector', tag: 'Carry 8 different charms', icon: 'charm', on: 'relic', test: (d, sim) => new Set(sim.relics.filter((x) => !FB.Relics.get(x).tile)).size >= 8 },
    { id: 'spotless', name: 'Not One Crumb', tag: 'Clear wave 10 at full hearts', icon: 'heart', on: 'waveClear', test: (d, sim) => d.wave === 10 && sim.houseHp >= sim.houseMaxHp },
    { id: 'tanuki_down', name: 'Wound Down', tag: 'Beat the Clockwork Tanuki', icon: 'tanuki', on: 'bossDown', test: (d) => d.type === 'tanuki' },
    { id: 'dragon_down', name: 'Lights Out', tag: 'Beat the Lantern Dragon', icon: 'dragon', on: 'bossDown', test: (d) => d.type === 'dragon' },
    { id: 'golem_down', name: 'Tea Is Served', tag: 'Beat the Teapot Golem', icon: 'golem', on: 'bossDown', test: (d) => d.type === 'golem' },
    { id: 'shogun_down', name: 'Dawn Breaks', tag: 'Beat the Shadow Shogun', icon: 'shogun', on: 'bossDown', test: (d) => d.type === 'shogun' },
    { id: 'master_down', name: 'The Last Sip', tag: 'Beat the Secret Tea-Master', icon: 'teamaster', on: 'bossDown', test: (d) => d.type === 'teamaster' },
    { id: 'encore', name: 'Encore!', tag: 'Clear wave 20 in NG+', icon: 'crown', on: 'waveClear', test: (d, sim) => sim.ng && d.wave === 20 },
  ];
  FB.AchievementTracker = class {
    constructor(unlocked, onUnlock) { this.unlocked = new Set(unlocked || []); this.onUnlock = onUnlock; }
    attach(sim) {
      for (const a of FB.ACHIEVEMENTS) sim.bus.on(a.on, (d) => {
        if (this.unlocked.has(a.id) || !a.test(d, sim)) return;
        this.unlocked.add(a.id);
        if (this.onUnlock) this.onUnlock(a);
      });
    }
  };
})();
