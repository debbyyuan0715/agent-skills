/* data.js - all balance tables. Pure data, no rendering. */
(function () {
  'use strict';
  const FB = window.FB;

  FB.BEAR_IDS = ['pop', 'dot', 'mochi', 'ink', 'bao'];
  FB.MAX_STAR = 3;
  FB.BENCH_SIZE = 5;
  FB.deployCap = (wave) => Math.min(16, 6 + Math.floor((Math.max(1, wave) - 1) / 2)); // 6 on wave 1 -> 15 on wave 20

  /** Base (1-star) stats. Distances are world tiles, times are seconds. */
  FB.BEARS = {
    pop:   { name: 'Pop',   role: 'slam',   color: '#e9a93a', dmg: 24, cd: 1.55, range: 1.75, splash: 1.75, stun: 0.3, air: false, wind: 0.24, proj: 'slam' },
    ink:   { name: 'Ink',   role: 'crit',   color: '#4b4a63', dmg: 13, cd: 0.5, range: 2.15, crit: 0.25, critMul: 2.5, air: true, wind: 0.09, proj: 'shuriken', speed: 13 },
    mochi: { name: 'Mochi', role: 'frost',  color: '#9fd4ee', dmg: 9,  cd: 1.35, range: 2.45, splash: 1.0, slow: 0.38, slowT: 2.2, air: true, wind: 0.18, proj: 'snow', speed: 7 },
    dot:   { name: 'Dot',   role: 'buff',   color: '#ff7fb0', dmg: 18, cd: 0.95, range: 2.35, buff: 0.18, buffR: 1.5, air: true, wind: 0.18, proj: 'bubble', speed: 5.5 },
    bao:   { name: 'Bao',   role: 'mortar', color: '#ff8a2a', dmg: 27, cd: 2.4,  range: 4.1,  splash: 0.8, air: true, wind: 0.26, proj: 'carrot', speed: 7.5 },
  };
  /** Per-star multipliers (index = star). A merge must beat two separate bears. */
  FB.STAR = {
    dmg:   [0, 1, 2.25, 5.2],
    cd:    [0, 1, 0.95, 0.88],
    range: [0, 0, 0.2, 0.45],     // additive
    slow:  [0, 0, 0.08, 0.16],    // additive
    buff:  [0, 0, 0.1, 0.22],     // additive
    buffR: [0, 0, 0.1, 0.65],     // additive (3-star reaches diagonals and beyond)
  };
  /** Splash deals full damage to its target and this share to everyone else caught in it. */
  FB.SPLASH_FALLOFF = 0.55;
  /** Family Bond: number of different family members on the courtyard -> damage bonus. */
  FB.BOND = [0, 0, 0, 0.08, 0.14, 0.22];

  FB.ECON = {
    startCoins: 50, houseHp: 20,
    spinBase: 10, spinGrow: 0.7, spinMax: 55,
    waveBase: 12, wavePer: 1.2, interestPer: 10, interestMax: 5,
    coinWedge: [0, 0.6, 2, 6, 8, 10, 12], // payout as a multiple of spin cost, by coin rings (a golden wedge counts as two)
    sell: [0, 5, 12, 28],
    autoStartSec: 15, skipCoins: 10,
    brewSec: 6, brewSpeed: 0.2,           // Fresh Brew: a matched bear's whole kind attacks faster for a while
    teapotCoins: 8, teapotHaste: 8, teapotHeal: 1, earlyMend: 2, // secret Golden Teapot: all three rings match; earlyMend: hearts mended after each of waves 1-5 on Normal
  };

  /** Enemy archetypes. counter = bear that is especially good (documentation + Stage 2 codex). */
  FB.ENEMIES = {
    dust:     { hp: 30,  speed: 1.35,  coin: 1, dmg: 1, size: 0.62 },
    rice:     { hp: 88,  speed: 1.0, coin: 2, dmg: 1, size: 0.82, counter: 'pop' },
    kite:     { hp: 44,  speed: 1.6,  coin: 2, dmg: 1, size: 0.8, fly: 0.75, counter: 'dot' },
    beetle:   { hp: 105, speed: 0.88, coin: 3, dmg: 2, size: 0.84, armor: 7, counter: 'bao' },
    mouse:    { hp: 38,  speed: 2.4, coin: 2, dmg: 1, size: 0.68, dodge: 0.35, counter: 'mochi' },
    dumpling: { hp: 80,  speed: 1.1, coin: 2, dmg: 1, size: 0.8, split: ['mini', 2], counter: 'pop' },
    mini:     { hp: 26,  speed: 1.55, coin: 1, dmg: 1, size: 0.52 },
    chime:    { hp: 74,  speed: 1.1, coin: 3, dmg: 1, size: 0.78, fly: 0.45, heal: 0.07, healR: 1.7, healCd: 2.4, counter: 'ink' },
    wisp:     { hp: 58,  speed: 1.25, coin: 2, dmg: 1, size: 0.74, fly: 0.3, counter: 'dot' },
    tanuki:   { hp: 1000, speed: 0.72, coin: 26, dmg: 4,  size: 1.75, boss: true, armor: 1 },
    dragon:   { hp: 1000, speed: 0.7,  coin: 38, dmg: 5, size: 1.7,  boss: true, armor: 1 },
    golem:    { hp: 1000, speed: 0.55, coin: 50, dmg: 6, size: 1.95, boss: true, armor: 5 },
    shogun:   { hp: 1000, speed: 0.62, coin: 80, dmg: 7, size: 1.95, boss: true, armor: 2 },
    teamaster: { hp: 1000, speed: 0.5, coin: 120, dmg: 7, size: 2.1, boss: true, armor: 3 },
  };
  FB.BOSS_NAMES = { tanuki: 'Clockwork Tanuki', dragon: 'Paper-Lantern Dragon', golem: 'Giant Teapot Golem', shogun: 'Shadow Shogun', teamaster: 'Secret Tea-Master' };
  FB.BOSS_COLORS = { tanuki: '#e58a3a', dragon: '#ef4a3c', golem: '#3f9c94', shogun: '#8a5ae0', teamaster: '#5fae5a' };

  /** Boss bar tick marks. */
  FB.BOSS_MARKS = { tanuki: [0.5], dragon: [0.7, 0.35], golem: [0.5], shogun: [0.75, 0.5, 0.25], teamaster: [0.75, 0.5, 0.25] };

  /** Three tiers on the title screen. house = change to starting hearts, leaves = tea leaf multiplier. */
  FB.DIFFICULTY = {
    normal: { hp: 1,    speed: 1,    coins: 1, house: 0,  leaves: 1,   name: 'Normal' },
    hard:   { hp: 1.3, speed: 1.05, coins: 1, house: -4, leaves: 1.5, name: 'Hard' },
    master: { hp: 1.64, speed: 1.1,  coins: 1, house: -8, leaves: 2.2, name: 'Master' },
  };
  FB.DIFF_IDS = ['normal', 'hard', 'master'];

  /** Branch choice at 2 -> 3 star. mul multiplies base stats, mods are additive like relics; the rest are behaviour flags
      read by Sim.fire(): push, chain, cleave, multi, roll, storm, bounce, cleanse, heal, pierce, scatter. */
  FB.EVOLUTIONS = {
    pop: [
      { id: 'pop_sumo', name: 'Iron Sumo', tag: 'Long stun, shoves foes back', color: '#7f93ad', mul: { dmg: 1.3 }, mods: { splash: 0.15 }, stun: 0.55, push: 0.35 },
      { id: 'pop_bell', name: 'Thunder Bell', tag: 'Hits flyers, chain lightning', color: '#ffd23e', mul: { dmg: 1.15 }, mods: { splash: 0.25, range: 0.25 }, air: true, chain: 3 },
    ],
    ink: [
      { id: 'ink_blade', name: 'Blade Master', tag: 'Huge slash cuts a whole group', color: '#ef4a4a', mul: { dmg: 2.05, cd: 1.6 }, cleave: 1.1, proj: 'wave', speed: 11 },
      { id: 'ink_shadow', name: 'Shadow Ninja', tag: 'Three stars at once, never miss', color: '#8a5ae0', mul: { dmg: 0.62 }, mods: { crit: 0.08, range: 0.12 }, multi: 3, sure: true },
    ],
    mochi: [
      { id: 'mochi_glacier', name: 'Glacier Roll', tag: 'Giant snowball rolls down the path', color: '#4fb7e8', mul: { dmg: 1.45, cd: 1.35 }, roll: 3.6 },
      { id: 'mochi_storm', name: 'Snow Storm', tag: 'Chills everyone around her', color: '#b9a8f0', mul: { dmg: 1.35 }, mods: { slow: 0.06, range: 0.08 }, storm: true },
    ],
    dot: [
      { id: 'dot_prism', name: 'Prism Bubble', tag: 'Rainbow bubble bounces 4 times', color: '#ff7fd0', mul: { dmg: 1.25 }, bounce: 4, proj: 'prism', speed: 7 },
      { id: 'dot_breeze', name: 'Healing Breeze', tag: 'Wider cheer, heals the tea house', color: '#6cc96a', mul: { dmg: 0.9 }, mods: { buff: 0.12 }, buffR: 0.8, cleanse: true, heal: 1 },
    ],
    bao: [
      { id: 'bao_cannon', name: 'Carrot Cannon', tag: 'One mighty shot, ignores armour', color: '#ff8a2a', mul: { dmg: 1.75, splash: 0.6 }, pierce: true, proj: 'rocket', speed: 14 },
      { id: 'bao_mortar', name: 'Bamboo Mortar', tag: 'Three bombs carpet the path', color: '#79c956', mul: { dmg: 0.62 }, mods: { splash: 0.1 }, scatter: 0.75, proj: 'bamboo' },
    ],
  };
  FB.evoById = (id) => { for (const k in FB.EVOLUTIONS) for (const e of FB.EVOLUTIONS[k]) if (e.id === id) return e; return null; };

  /** Permanent Tea House upgrades bought with tea leaves. */
  FB.META_UPGRADES = {
    warm_cup:    { name: 'Warm Cup',     tag: '+8 starting coins',  icon: 'coin',  max: 5, cost: [8, 16, 28, 45, 70],   per: { startCoins: 8 } },
    thick_wall:  { name: 'Thick Walls',  tag: '+2 house hearts',    icon: 'heart', max: 5, cost: [8, 16, 28, 45, 70],   per: { houseHp: 2 } },
    honey_paws:  { name: 'Honey Paws',   tag: '+3% damage',         icon: 'power', max: 5, cost: [12, 24, 40, 60, 90],  per: { dmg: 0.03 } },
    smooth_axle: { name: 'Smooth Axle',  tag: 'Spins 4% cheaper',   icon: 'swirl', max: 3, cost: [20, 45, 90],          per: { spinCost: -0.04 } },
    wide_bench:  { name: 'Longer Bench', tag: '+1 bench seat',      icon: 'bench', max: 2, cost: [30, 80],              per: { bench: 1 } },
    tea_garden:  { name: 'Tea Garden',   tag: '+15% tea leaves',    icon: 'leaf',  max: 3, cost: [15, 35, 70],          per: { leaves: 0.15 } },
    fortune_jar: { name: 'Fortune Jar',  tag: '+1 draft reroll',    icon: 'dice',  max: 3, cost: [15, 35, 70],          per: { rerolls: 1 } },
    fifth_seat:  { name: 'Spare Cushion', tag: '+1 bear on the field', icon: 'cushion', max: 1, cost: [100],            per: { cap: 1 } },
  };

  /** NG+ Encore: every five waves a playful rule change takes over. twist = a small undocumented extra for players to find:
      cupHeal: a teacup wedge mends a heart; bonk: crits stop small foes for a blink; wheel: the wheel spins faster;
      petals: a match also shakes loose a hasty petal shower; royalCoin: a royal crit that beats a foe pays a coin. */
  FB.MUTATORS = [
    { id: 'teacup',  name: 'Golden Teacup',        tag: 'Teacup wedges double your bears!', color: '#ffc02e', twist: { cupHeal: 1 }, wheel: [[0, 'cup'], [2, 'cup']] },
    { id: 'bighead', name: 'Big-Head Crit Fiesta', tag: '+18% crit for everyone!',          color: '#ff7fb0', mods: { allCrit: 0.18 }, twist: { bonk: 0.12 }, head: 1.3 },
    { id: 'turbo',   name: 'Turbo Tea-Wind',       tag: 'Bears +35% speed, foes hurry too!', color: '#5cc8e8', mods: { atkSpeed: 0.35 }, twist: { wheel: 1.6 }, enemySpeed: 1.15 },
    { id: 'rainbow', name: 'Rainbow Lotus Jackpot', tag: 'More wild lotus, jackpots pay +12!', color: '#b06cf0', twist: { petals: 4 }, wheel: [[0, 'lotus'], [1, 'lotus'], [2, 'lotus']], jackpotPay: 12 },
    { id: 'crown',   name: 'Tea-Master Crowns',    tag: 'Every 4th attack is a royal crit!', color: '#ffd23e', royal: 4, twist: { royalCoin: 1 }, crown: true },
  ];
  FB.NG = { hp: 1.35, leaves: 1.5 };
  FB.tierOf = (wave) => (wave <= 21 ? Math.min(4, Math.floor((wave - 1) / 5)) : Math.floor((wave - 22) / 5) % 5);

  /* ---------- world geometry (tiles) ----------
     Six tile columns x five rows in three pockets, wrapped by an S-shaped garden path.
     Portrait screens draw the same world transposed, so balance is identical everywhere. */
  FB.WORLD = { w: 11.7, h: 7.75 };
  FB.COLS = 6; FB.ROWS = 5;
  const COLX = [2.02, 3.02, 5.02, 6.02, 8.02, 9.02];
  FB.cellPos = (col, row) => ({ x: COLX[col], y: 1.9 + row });
  FB.PATH = [[1, -0.75], [1, 6.9], [4.02, 6.9], [4.02, 0.9], [7.02, 0.9], [7.02, 6.9], [10.35, 6.9]];
  const seg = [];
  let total = 0;
  for (let i = 0; i < FB.PATH.length - 1; i++) {
    const a = FB.PATH[i], b = FB.PATH[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    seg.push({ a, l, s: total, dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l });
    total += l;
  }
  FB.PATH_LEN = total;
  FB.pathAt = (d, out) => {
    out = out || {};
    let i = 0;
    while (i < seg.length - 1 && d > seg[i].s + seg[i].l) i++;
    const s = seg[i], k = d - s.s;
    out.x = s.a[0] + s.dx * k; out.y = s.a[1] + s.dy * k; out.dx = s.dx; out.dy = s.dy;
    return out;
  };
})();
