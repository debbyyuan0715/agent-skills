/* talents.js - v3.0 strategy tables: Tea-House Talent Tree, relic/bear synergies, Ascension levels, Lucky-Spin and reroll economy, new trophies.
   Pure data and small pure helpers, no rendering (the headless balance bot loads this file too). */
(function () {
  'use strict';
  const FB = window.FB;

  /* ---------- wheel control: the anti-RNG kit ---------- */
  FB.STRATEGY = {
    pityMax: 8,          // Lucky Spin gauge: this many match-less spins guarantee the next match
    pityReroll: 0.5,     // a reroll that still misses fills half a point
    rerollBase: 0.5,     // first reroll of a wave costs this share of a spin...
    rerollGrow: 0.35,    // ...and each further one this share of a spin more (resets every wave)
    focusWeight: 2.2,    // a focused family's wedges count this many times
    focusFee: 0.1,       // focused spins cost a little more
  };
  /** Pick from a ring with per-symbol weights. Uses exactly one random number. */
  FB.pickWeighted = (rng, ring, weight) => { let tot = 0; for (const s of ring) tot += weight(s); let q = rng() * tot; for (const s of ring) if ((q -= weight(s)) < 0) return s; return ring[ring.length - 1]; };

  /* ---------- talent tree: four branches, four tiers ---------- */
  const U = FB.META_UPGRADES, node = (id, name, tag, icon, max, cost, per) => { U[id] = { name, tag, icon, max, cost, per }; };
  node('thrifty_hand',  'Thrifty Paw',     'Rerolls cost 12% less',              'dice',    3, [18, 36, 64],  { rerollCost: -0.12 });
  node('fate_thread',   'Red Thread',      'Lucky Spin fills 20% faster',        'needle',  3, [24, 48, 85],  { pity: 0.2 });
  node('golden_promise', 'Golden Promise', 'Lucky Spin matches all 3 rings',     'gold',    1, [160],         { promise: 1 });
  node('bear_bond',     'Family Ties',     'Family bond bonus +15%',             'feast',   3, [20, 42, 80],  { bond: 0.15 });
  node('merge_luck',    'Lucky Hug',       '+8% chance a merge invites a cub',   'evolve',  3, [25, 50, 90],  { mergeLuck: 0.08 });
  node('boss_bounty',   'Boss Bounty',     'Bosses: +25% coins, +1 tea leaf',    'giant',   3, [20, 40, 75],  { bounty: 0.25 });
  node('focus_lens',    'Festival Lens',   'Bear Focus pulls 25% harder',        'range',   3, [18, 38, 70],  { focus: 0.25 });
  node('welcome_guest', 'Welcome Guest',   'Start each run with a cub',          'cushion', 1, [60],          { guest: 1 });

  /** col = branch, row = tier; req = talents that must own at least one level first. */
  FB.TALENT_BRANCHES = [['Fortune', '#ffc23a'], ['Family', '#ff7f9c'], ['Hearth', '#ff9a4a'], ['Workshop', '#5fd6b0']];
  FB.TALENTS = {
    warm_cup:    { col: 0, row: 0, req: [] },            honey_paws: { col: 1, row: 0, req: [] },
    thick_wall:  { col: 2, row: 0, req: [] },            wide_bench: { col: 3, row: 0, req: [] },
    smooth_axle: { col: 0, row: 1, req: ['warm_cup'] },  bear_bond:  { col: 1, row: 1, req: ['honey_paws'] },
    tea_garden:  { col: 2, row: 1, req: ['thick_wall'] }, focus_lens: { col: 3, row: 1, req: ['wide_bench'] },
    fate_thread: { col: 0, row: 2, req: ['smooth_axle'] }, merge_luck: { col: 1, row: 2, req: ['bear_bond'] },
    boss_bounty: { col: 2, row: 2, req: ['tea_garden'] }, thrifty_hand: { col: 3, row: 2, req: ['focus_lens'] },
    golden_promise: { col: 0, row: 3, req: ['fate_thread'] }, fifth_seat: { col: 1, row: 3, req: ['merge_luck'] },
    welcome_guest: { col: 2, row: 3, req: ['boss_bounty'] }, fortune_jar: { col: 3, row: 3, req: ['thrifty_hand'] },
  };
  /** 'max' | 'open' | 'locked'. Anything already owned (older saves) stays open whatever its roots look like. */
  FB.talentState = (id, meta) => {
    const u = U[id], t = FB.TALENTS[id], n = (meta && meta[id]) | 0; if (!u) return 'locked';
    if (n >= u.max) return 'max'; return n > 0 || !t || t.req.every((q) => ((meta && meta[q]) | 0) > 0) ? 'open' : 'locked';
  };
  FB.talentLevels = (meta) => { let n = 0; for (const id in U) n += Math.max(0, Math.min(U[id].max, (meta && meta[id]) | 0)); return n; };

  /* ---------- synergies: charms + bears that work together ----------
     need: [label, test(ctx)] pairs, ctx = { has(relic), n(relic), on(bear), tiles }. All must hold; one missing shows as a hint. */
  const relic = (id) => [() => FB.Relics.get(id).name, (x) => x.has(id), id], bear = (id) => [() => FB.BEARS[id].name + ' on the field', (x) => x.on(id), id];
  FB.SYNERGIES = [
    { id: 'blizzard', name: 'Blizzard Tea',    tag: '+20% damage to chilled foes', icon: 'flake',   color: '#7fd0ff', need: [relic('frostbell'), bear('mochi')], mods: { chilledDmg: 0.2 } },
    { id: 'petals',   name: 'Thousand Petals', tag: '+10% crit, crits hit harder', icon: 'petal',   color: '#ff8fc0', need: [relic('petal'), bear('ink')], mods: { allCrit: 0.1, critMul: 0.25 } },
    { id: 'gale',     name: 'Festival Gale',   tag: '+12% attack speed',           icon: 'party',   color: '#ffe06a', need: [relic('wind'), relic('party')], mods: { atkSpeed: 0.12 } },
    { id: 'ledger',   name: 'Golden Ledger',   tag: '+25% coins',                  icon: 'piggy',   color: '#ffc23a', need: [relic('luckycat'), relic('piggy')], mods: { coins: 0.25 } },
    { id: 'hearth',   name: 'Unshaken Hearth', tag: '+12% damage',                 icon: 'daruma',  color: '#ff8a4a', need: [relic('hearth'), relic('daruma')], mods: { dmg: 0.12 } },
    { id: 'tide',     name: 'Rolling Thunder', tag: '+15% splash size',            icon: 'splash',  color: '#ff9f5a', need: [relic('ripple'), bear('pop'), bear('bao')], mods: { splash: 0.15 } },
    { id: 'watch',    name: 'Lantern Watch',   tag: '+8% range, +8% damage',       icon: 'range',   color: '#ffb84a', need: [relic('lantern'), relic('strength')], mods: { range: 0.08, dmg: 0.08 } },
    { id: 'hunters',  name: 'Boss Hunters',    tag: '+20% damage to bosses',       icon: 'giant',   color: '#ff6a5a', need: [relic('giant'), relic('steam')], mods: { bossDmg: 0.2 } },
    { id: 'wright',   name: 'Wheelwright',     tag: 'Spins cost 8% less',          icon: 'swirl',   color: '#5fe0b8', need: [relic('axle'), [() => 'Two wheel tiles', (x) => x.tiles >= 2, 'tile']], mods: { spinCost: -0.08 } },
    { id: 'reunion',  name: 'Grand Reunion',   tag: '+15% damage, +10% speed',     icon: 'feast',   color: '#ffd76a', need: [relic('feast'), [() => 'All five bears out', (x) => x.family === 5, 'family']], mods: { dmg: 0.15, atkSpeed: 0.1 } },
    { id: 'trio',     name: 'Cub Trio Aura',   tag: 'Cubs +30% damage',            icon: 'trio',    color: '#ff9fd0', need: [relic('trio'), bear('dot'), bear('mochi'), bear('ink')], mods: {} },
    { id: 'folks',    name: 'Big Folks',       tag: 'Pop and Bao +30% damage',     icon: 'folks',   color: '#ffb060', need: [relic('folks'), bear('pop'), bear('bao')], mods: {} },
  ];
  /** [{def, active, missing:[labels]}] for every synergy with at least its first charm owned. */
  FB.synergiesOf = (sim) => {
    const on = new Set(); if (sim.grid) for (const b of sim.grid.values()) on.add(b.bear);
    const x = { has: (id) => sim.relics.includes(id), on: (id) => on.has(id), family: on.size, tiles: sim.relics.filter((id) => { const r = FB.Relics.get(id); return r && r.tile; }).length }, out = [];
    for (const d of FB.SYNERGIES) { if (!d.need.some((q) => FB.Relics.get(q[2]) && q[1](x))) continue; const missing = d.need.filter((q) => !q[1](x)).map((q) => q[0]()); out.push({ def: d, active: !missing.length, missing }); }
    return out.sort((a, b) => b.active - a.active || a.missing.length - b.missing.length);
  };

  /* ---------- ascension: ten cumulative rules ---------- */
  FB.ASCENSIONS = [
    { tag: 'Foes have 10% more health', hp: 0.1 },
    { tag: 'The tea house loses 3 hearts', house: -3 },
    { tag: 'Foes walk 6% faster', speed: 0.06 },
    { tag: 'Bosses have 20% more health', bossHp: 0.2 },
    { tag: 'Spins cost 8% more', spinCost: 0.08 },
    { tag: 'Wave rewards shrink by 12%', wave: -0.12 },
    { tag: 'Foes have 12% more health', hp: 0.12 },
    { tag: 'Rerolls cost 40% more', rerollCost: 0.4 },
    { tag: 'Bosses walk 10% faster', bossSpeed: 0.1 },
    { tag: 'Foes +20% health, house loses 3 hearts', hp: 0.2, house: -3 },
  ];
  FB.MAX_ASCENSION = FB.ASCENSIONS.length;
  FB.ASC_LEAVES = 0.15; // extra tea leaves per level
  FB.ascensionMods = (n) => { const m = { hp: 0, house: 0, speed: 0, bossHp: 0, spinCost: 0, wave: 0, rerollCost: 0, bossSpeed: 0 }; for (let i = 0; i < Math.min(n | 0, FB.MAX_ASCENSION); i++) for (const k in FB.ASCENSIONS[i]) if (k !== 'tag') m[k] += FB.ASCENSIONS[i][k]; return m; };

  /* ---------- six more trophies ---------- */
  FB.ACHIEVEMENTS.push(
    { id: 'second_steep', name: 'Second Steeping', tag: 'Reroll a miss into a match', icon: 'dice', on: 'spinEnd', test: (d) => !!d.reroll && d.matches > (d.was || 0) && d.matches >= 2 },
    { id: 'focus_match', name: 'Eyes on You', tag: 'Match the bear in focus', icon: 'range', on: 'spinEnd', test: (d, sim) => d.matches >= 2 && !!sim.focusBear && d.bear === sim.focusBear },
    { id: 'lucky_spin', name: 'Good Things Come', tag: 'Cash in a Lucky Spin', icon: 'gold', on: 'spinEnd', test: (d) => !!d.lucky },
    { id: 'synergist', name: 'Perfect Blend', tag: 'Three synergies at once', icon: 'party', on: 'synergy', test: (d) => d.active >= 3 },
    { id: 'deep_roots', name: 'Deep Roots', tag: 'Own ten talent levels', icon: 'leaf', on: 'never', test: () => false },
    { id: 'ascendant', name: 'Lantern Climber', tag: 'Clear wave 20 on Ascension 1+', icon: 'crown', on: 'waveClear', test: (d, sim) => sim.asc > 0 && d.wave === 20 },
  );
  FB.AchievementTracker.prototype.grant = function (id) { const a = FB.ACHIEVEMENTS.find((q) => q.id === id); if (!a || this.unlocked.has(id)) return false; this.unlocked.add(id); if (this.onUnlock) this.onUnlock(a); return true; };
})();
