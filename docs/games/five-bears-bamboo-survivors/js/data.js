/* data.js - all tunable content: bears, weapons, charms, evolutions, synergies, stages, meta upgrades, achievements. */
(function (G) {
  'use strict';
  const FB = G.FB;
  FB.IDS = ['pop', 'dot', 'mochi', 'ink', 'bao'];
  /* dash: dur (s), spd (px/s), cd (s) */
  FB.BEARS = {
    pop:   { name: 'Pop',   weapon: 'honey',  hp: 145, spd: 172, r: 25, might: 1.1,  armor: 2, col: '#f5b83d', dash: { id: 'bounce', dur: 0.5,  spd: 430, cd: 4.2 }, bars: [5, 2, 4] },
    dot:   { name: 'Dot',   weapon: 'bubble', hp: 95,  spd: 205, r: 17, might: 1,    armor: 0, col: '#ff7fb4', dash: { id: 'bubble', dur: 0.42, spd: 520, cd: 3.4 }, bars: [2, 4, 3] },
    mochi: { name: 'Mochi', weapon: 'mochi',  hp: 112, spd: 192, r: 18, might: 1,    armor: 1, col: '#ff9fb2', dash: { id: 'squish', dur: 0.62, spd: 470, cd: 3.8 }, bars: [3, 3, 3] },
    ink:   { name: 'Ink',   weapon: 'staff',  hp: 88,  spd: 226, r: 17, might: 1.08, armor: 0, col: '#8d84d8', dash: { id: 'shadow', dur: 0.2,  spd: 1050, cd: 2.4 }, bars: [2, 5, 4] },
    bao:   { name: 'Bao',   weapon: 'carrot', hp: 124, spd: 182, r: 21, might: 1.04, armor: 1, col: '#ff9040', dash: { id: 'spin',   dur: 0.75, spd: 330, cd: 4 },   bars: [4, 3, 4] },
  };

  /* Weapon base stats, then the bonus granted by each of levels 2..8 (also drives the "what improves" icons on cards).
     dmg/area/speed/dur are multipliers when given in `up`; amt and pierce add. */
  const up = (...l) => l;
  FB.WEAPONS = {
    honey:   { name: 'Honey Slam',     col: '#ffb52e', cd: 1.55, dmg: 15, amt: 1, area: 104, spd: 0, dur: 0.34, up: up({ dmg: 0.25 }, { area: 0.18 }, { cd: 0.12 }, { dmg: 0.3 }, { amt: 1 }, { area: 0.2 }, { dmg: 0.4 }) },
    bubble:  { name: 'Bubble Wand',    col: '#ff8fc4', cd: 1.15, dmg: 13, amt: 2, area: 50,  spd: 215, dur: 2.6, up: up({ amt: 1 }, { dmg: 0.25 }, { area: 0.2 }, { amt: 1 }, { cd: 0.14 }, { dmg: 0.3 }, { amt: 2 }) },
    mochi:   { name: 'Mochi Bounce',   col: '#ffd3dc', cd: 1.4,  dmg: 9,  amt: 1, area: 50,  spd: 265, dur: 5, pierce: 4, up: up({ pierce: 2 }, { dmg: 0.25 }, { amt: 1 }, { area: 0.2 }, { pierce: 2 }, { dmg: 0.3 }, { amt: 1 }) },
    staff:   { name: 'Bamboo Staff',   col: '#7fc95a', cd: 0.86, dmg: 13, amt: 1, area: 100, spd: 0, dur: 0.22, up: up({ dmg: 0.25 }, { area: 0.15 }, { amt: 1 }, { dmg: 0.25 }, { cd: 0.14 }, { area: 0.2 }, { amt: 1 }) },
    carrot:  { name: 'Carrot Toss',    col: '#ff8b2c', cd: 1.45, dmg: 15, amt: 1, area: 20,  spd: 440, dur: 1.6, up: up({ dmg: 0.25 }, { amt: 1 }, { area: 0.25 }, { cd: 0.14 }, { dmg: 0.3 }, { amt: 1 }, { dmg: 0.35 }) },
    lantern: { name: 'Lantern Ring',   col: '#ff6a4d', cd: 6,    dmg: 9,  amt: 2, area: 96,  spd: 2.5, dur: 4, up: up({ amt: 1 }, { dmg: 0.25 }, { dur: 0.25 }, { amt: 1 }, { area: 0.18 }, { dmg: 0.3 }, { amt: 1 }) },
    shoots:  { name: 'Shoot Volley',   col: '#b7d957', cd: 1.0,  dmg: 9,  amt: 3, area: 12,  spd: 560, dur: 0.9, pierce: 1, up: up({ amt: 1 }, { dmg: 0.25 }, { pierce: 1 }, { cd: 0.14 }, { amt: 2 }, { dmg: 0.3 }, { pierce: 1 }) },
    maple:   { name: 'Maple Pinwheel', col: '#ff7043', cd: 2.3,  dmg: 9,  amt: 2, area: 30,  spd: 128, dur: 3.2, up: up({ dmg: 0.25 }, { amt: 1 }, { dur: 0.25 }, { area: 0.2 }, { amt: 1 }, { cd: 0.14 }, { dmg: 0.4 }) },
    acorn:   { name: 'Acorn Mines',    col: '#c98a45', cd: 1.7,  dmg: 24, amt: 1, area: 72,  spd: 0, dur: 9, up: up({ dmg: 0.25 }, { amt: 1 }, { area: 0.18 }, { cd: 0.14 }, { dmg: 0.3 }, { amt: 1 }, { area: 0.2 }) },
    tea:     { name: 'Tea Splash',     col: '#7bbf6a', cd: 2.6,  dmg: 6,  amt: 1, area: 66,  spd: 0, dur: 3.2, up: up({ area: 0.15 }, { dmg: 0.3 }, { amt: 1 }, { dur: 0.25 }, { dmg: 0.3 }, { area: 0.18 }, { amt: 1 }) },
  };
  FB.WEAPON_IDS = Object.keys(FB.WEAPONS); FB.MAX_WLV = 8; FB.MAX_CLV = 5; FB.WEAPON_SLOTS = 5; FB.CHARM_SLOTS = 5; FB.MAX_SLV = 5;

  /* per-level effect on run stats; `stat` also picks the icon on cards */
  FB.CHARMS = {
    honeyjar: { name: 'Honey Jar',      stat: 'might',  per: 0.1,   txt: '+10%', col: '#ffb52e' },
    anklet:   { name: 'Bamboo Charm',   stat: 'speed',  per: 0.07,  txt: '+7%',  col: '#7fc95a' },
    ribbon:   { name: 'Silk Ribbon',    stat: 'area',   per: 0.09,  txt: '+9%',  col: '#f0508a' },
    teacup:   { name: 'Tea Cup',        stat: 'haste',  per: 0.07,  txt: '-7%',  col: '#66b7a4' },
    bell:     { name: 'Lucky Bell',     stat: 'pickup', per: 0.28,  txt: '+28%', col: '#ffd23e' },
    pendant:  { name: 'Moon Pendant',   stat: 'harmony', per: 0.18, txt: '+18%', col: '#a99bff' },
    pillow:   { name: 'Soft Pillow',    stat: 'maxHp',  per: 0.14,  txt: '+14%', col: '#ff9fb2' },
    clover:   { name: 'Clover Pin',     stat: 'crit',   per: 0.06,  txt: '+6%',  col: '#57b956' },
    cap:      { name: 'Acorn Cap',      stat: 'armor',  per: 1.2,   txt: '+1',   col: '#b57a3c' },
    chime:    { name: 'Twin Chime',     stat: 'amount', per: 1,     txt: '+1',   col: '#62b6e8', max: 2 },
  };
  FB.CHARM_IDS = Object.keys(FB.CHARMS);
  FB.charmMax = (id) => FB.CHARMS[id].max || FB.MAX_CLV;

  FB.EVOS = {
    honey:   { charm: 'honeyjar', name: 'Golden Honeyquake' },
    bubble:  { charm: 'ribbon',   name: 'Rainbow Bubble Parade' },
    mochi:   { charm: 'pillow',   name: 'Moonfall Mochi' },
    staff:   { charm: 'anklet',   name: 'Ink Dragon Dance' },
    carrot:  { charm: 'bell',     name: 'Carrot Comets' },
    lantern: { charm: 'pendant',  name: 'Lantern Festival' },
    shoots:  { charm: 'chime',    name: 'Bamboo Uprising' },
    maple:   { charm: 'clover',   name: 'Crimson Cyclone' },
    acorn:   { charm: 'cap',      name: 'Mighty Oak' },
    tea:     { charm: 'teacup',   name: 'Dragon Tea Geyser' },
  };

  /* Tag-synergies: active when all listed bears are in the squad (leader included). */
  FB.SYNERGIES = [
    { id: 'sweet',  name: 'Sweet Bubbles',  bears: ['pop', 'dot'],          stat: 'area',    val: 0.15 },
    { id: 'yinyang', name: 'Yin & Yang',    bears: ['mochi', 'ink'],        stat: 'crit',    val: 0.14 },
    { id: 'snack',  name: 'Snack Break',    bears: ['pop', 'bao'],          stat: 'regen',   val: 0.9 },
    { id: 'fluffy', name: 'Fluffy Duo',     bears: ['dot', 'mochi'],        stat: 'pickup',  val: 0.45 },
    { id: 'mono',   name: 'Kung Fu Lunch',  bears: ['ink', 'bao'],          stat: 'haste',   val: 0.1 },
    { id: 'cubs',   name: 'Cub Club',       bears: ['dot', 'mochi', 'ink'], stat: 'speed',   val: 0.1 },
    { id: 'house',  name: 'Full House',     bears: ['pop', 'dot', 'mochi', 'ink', 'bao'], stat: 'harmony', val: 0.5 },
  ];

  /* Enemies. ai: chase | dash | fly | shoot | hop | roll | float | still. hp/dmg are stage-1, minute-0 values. */
  FB.ENEMIES = {
    leaf:    { ai: 'chase', hp: 9,   spd: 74,  r: 15, dmg: 7,  xp: 1, h: 38 },
    beetle:  { ai: 'chase', hp: 38,  spd: 46,  r: 21, dmg: 11, xp: 3, h: 42, heavy: 0.45 },
    kite:    { ai: 'fly',   hp: 13,  spd: 128, r: 16, dmg: 7,  xp: 1, h: 44, air: 1 },
    tanuki:  { ai: 'dash',  hp: 28,  spd: 82,  r: 19, dmg: 11, xp: 3, h: 52 },
    maplet:  { ai: 'chase', hp: 11,  spd: 80,  r: 15, dmg: 8,  xp: 1, h: 38 },
    blob:    { ai: 'hop',   hp: 34,  spd: 92,  r: 21, dmg: 10, xp: 2, h: 40, split: 'bloblet' },
    bloblet: { ai: 'hop',   hp: 10,  spd: 110, r: 13, dmg: 6,  xp: 1, h: 25 },
    wisp:    { ai: 'shoot', hp: 22,  spd: 72,  r: 17, dmg: 8,  xp: 3, h: 50, air: 1, shot: 'ember' },
    brolly:  { ai: 'hop',   hp: 30,  spd: 128, r: 18, dmg: 11, xp: 3, h: 56 },
    cloudy:  { ai: 'chase', hp: 13,  spd: 82,  r: 17, dmg: 8,  xp: 1, h: 36, air: 1 },
    crane:   { ai: 'dash',  hp: 24,  spd: 104, r: 17, dmg: 11, xp: 2, h: 46, air: 1 },
    daruma:  { ai: 'roll',  hp: 52,  spd: 150, r: 22, dmg: 13, xp: 4, h: 46, heavy: 0.35 },
    fan:     { ai: 'shoot', hp: 26,  spd: 76,  r: 18, dmg: 9,  xp: 3, h: 50, air: 1, shot: 'gust' },
    moth:    { ai: 'fly',   hp: 15,  spd: 138, r: 16, dmg: 8,  xp: 1, h: 42, air: 1 },
    bunny:   { ai: 'hop',   hp: 26,  spd: 138, r: 17, dmg: 10, xp: 2, h: 54 },
    jelly:   { ai: 'shoot', hp: 32,  spd: 58,  r: 19, dmg: 9,  xp: 3, h: 52, air: 1, shot: 'star' },
    puffstar: { ai: 'chase', hp: 14, spd: 86,  r: 15, dmg: 8,  xp: 1, h: 36, air: 1 },
    gourd:   { ai: 'still', hp: 1,   spd: 0,   r: 17, dmg: 0,  xp: 0, h: 42, heavy: 0, prop: 1 },
    /* mini-bosses */
    stag:    { ai: 'dash',  hp: 1500, spd: 66,  r: 42, dmg: 15, xp: 0, h: 104, heavy: 0.05, mini: 1 },
    parasol: { ai: 'hop',   hp: 1700, spd: 122, r: 40, dmg: 15, xp: 0, h: 128, heavy: 0.05, mini: 1, slam: 1 },
    king:    { ai: 'roll',  hp: 1900, spd: 176, r: 46, dmg: 16, xp: 0, h: 108, heavy: 0.03, mini: 1 },
    luna:    { ai: 'shoot', hp: 2100, spd: 84,  r: 42, dmg: 15, xp: 0, h: 116, heavy: 0.05, mini: 1, air: 1, shot: 'star', volley: 10 },
    /* bosses: logic in bosses.js */
    b_tanuki: { ai: 'boss', hp: 27000, spd: 74, r: 62, dmg: 16, xp: 0, h: 178, heavy: 0, boss: 1, name: 'Chief Drumbelly' },
    b_fox:    { ai: 'boss', hp: 23000, spd: 92, r: 54, dmg: 17, xp: 0, h: 176, heavy: 0, boss: 1, name: 'Lady Maple' },
    b_dragon: { ai: 'boss', hp: 30000, spd: 120, r: 56, dmg: 18, xp: 0, h: 140, heavy: 0, boss: 1, name: 'Mist Dragon' },
    b_whale:  { ai: 'boss', hp: 32000, spd: 66, r: 84, dmg: 19, xp: 0, h: 190, heavy: 0, boss: 1, name: 'Lantern Whale' },
  };

  /* Stages. spawn: [type, from s, to s, per-second at start, per-second at end]. ev: [time, kind, arg, arg]. */
  FB.STAGES = [
    null,
    { id: 1, name: 'Sunlit Bamboo Meadow', w: 2600, h: 2000, hpMul: 1, dmgMul: 1.15, xpMul: 1, boss: 'b_tanuki', bossT: 225, mood: 'meadow', col: '#8fce5c',
      spawn: [['leaf', 0, 60, 2.21, 4.8], ['leaf', 60, 225, 3.74, 6.8], ['beetle', 35, 225, 0.42, 1.8], ['kite', 55, 225, 0.68, 3], ['tanuki', 90, 225, 0.42, 1.7]],
      ev: [[28, 'ring', 'leaf', 24], [40, 'lantern'], [75, 'ring', 'kite', 22], [95, 'lantern'], [105, 'mini', 'stag'], [130, 'ring', 'beetle', 22], [150, 'lantern'], [170, 'mini', 'stag'], [185, 'ring', 'leaf', 46], [198, 'lantern']] },
    { id: 2, name: 'Autumn Maple Courtyard', w: 2500, h: 2100, hpMul: 1.35, dmgMul: 1.4, xpMul: 0.92, boss: 'b_fox', bossT: 245, mood: 'maple', col: '#f0813c',
      spawn: [['maplet', 0, 70, 2.55, 5.4], ['maplet', 70, 245, 4.08, 7], ['blob', 25, 245, 0.59, 2], ['wisp', 60, 245, 0.34, 1.3], ['brolly', 95, 245, 0.59, 2.6]],
      ev: [[26, 'ring', 'maplet', 27], [35, 'lantern'], [70, 'ring', 'blob', 16], [90, 'lantern'], [100, 'mini', 'parasol'], [125, 'ring', 'wisp', 14], [145, 'lantern'], [165, 'mini', 'parasol'], [185, 'ring', 'brolly', 30], [200, 'lantern'], [215, 'ring', 'maplet', 54]] },
    { id: 3, name: 'Mist-Peak Pagoda', w: 2300, h: 2100, hpMul: 1.7, dmgMul: 1.25, xpMul: 1.05, boss: 'b_dragon', bossT: 262, mood: 'peak', col: '#6fb6c9',
      spawn: [['cloudy', 0, 70, 2.72, 5.8], ['cloudy', 70, 262, 4.42, 7.4], ['crane', 42, 262, 0.4, 2.6], ['daruma', 60, 262, 0.37, 1.6], ['fan', 90, 262, 0.34, 1.5]],
      ev: [[24, 'ring', 'cloudy', 30], [32, 'lantern'], [76, 'ring', 'crane', 12], [85, 'lantern'], [98, 'mini', 'king'], [130, 'ring', 'daruma', 13], [140, 'lantern'], [168, 'mini', 'king'], [190, 'ring', 'fan', 16], [200, 'lantern'], [225, 'ring', 'cloudy', 59]] },
    { id: 4, name: 'Moonlit Sky-Lantern Shrine', w: 2400, h: 2100, hpMul: 2.05, dmgMul: 1.6, xpMul: 1.0, boss: 'b_whale', bossT: 275, mood: 'moon', col: '#6b62c9', bonus: 1,
      spawn: [['puffstar', 0, 70, 3.06, 6.2], ['puffstar', 70, 275, 4.76, 8], ['moth', 20, 275, 0.77, 3.6], ['bunny', 45, 275, 0.59, 3], ['jelly', 80, 275, 0.34, 1.6]],
      ev: [[22, 'ring', 'puffstar', 32], [30, 'lantern'], [66, 'ring', 'moth', 32], [82, 'lantern'], [96, 'mini', 'luna'], [128, 'ring', 'bunny', 27], [138, 'lantern'], [170, 'mini', 'luna'], [192, 'ring', 'jelly', 19], [198, 'lantern'], [232, 'ring', 'puffstar', 62]] },
  ];
  FB.ENCORE = { hp: 1.75, dmg: 1.3, spd: 1.08, coin: 1.6 };
  FB.MUTATORS = {
    1: { id: 'acorn',   name: 'Golden Acorn Rain' },
    2: { id: 'pads',    name: 'Mochi Bounce-Zones' },
    3: { id: 'echo',    name: 'Shadow-Clone Echoes' },
    4: { id: 'gravity', name: 'Sky-Lantern Gravity' },
  };

  /* Pop's Treehouse: cost(level) grows; `stat` picks the icon */
  FB.META = {
    hp:      { name: 'Big Breakfast', stat: 'maxHp',   per: 0.08, max: 5, cost: 60 },
    might:   { name: 'Strong Paws',   stat: 'might',   per: 0.06, max: 5, cost: 80 },
    speed:   { name: 'Morning Jog',   stat: 'speed',   per: 0.03, max: 4, cost: 70 },
    haste:   { name: 'Green Tea',     stat: 'haste',   per: 0.03, max: 4, cost: 100 },
    pickup:  { name: 'Sticky Mitts',  stat: 'pickup',  per: 0.15, max: 4, cost: 50 },
    harmony: { name: 'Family Hugs',   stat: 'harmony', per: 0.1,  max: 5, cost: 80 },
    greed:   { name: 'Piggy Bank',    stat: 'coin',    per: 0.12, max: 5, cost: 70 },
    regen:   { name: 'Honey Tea',     stat: 'regen',   per: 0.2,  max: 3, cost: 120 },
    charm:   { name: 'Starter Charm', stat: 'charm',   per: 1,    max: 2, cost: 220 },
    reroll:  { name: 'Lucky Dice',    stat: 'reroll',  per: 1,    max: 4, cost: 90 },
    buddy:   { name: 'Best Buddy',    stat: 'buddy',   per: 1,    max: 1, cost: 450 },
    revive:  { name: 'Second Wind',   stat: 'revive',  per: 1,    max: 1, cost: 400 },
  };
  FB.META_IDS = Object.keys(FB.META);
  FB.metaCost = (id, lv) => Math.round((FB.META[id].cost * Math.pow(1.6, lv)) / 5) * 5;

  /* Achievements. `test(save, run)` is evaluated on every tracked event; icon is an icon key. coins = reward. */
  FB.ACHS = [
    { id: 'first',   name: 'First Friend',     icon: 'recruit', coins: 30,  test: (s, r) => r && r.recruits >= 1 },
    { id: 'family',  name: 'Whole Family',     icon: 'heart',   coins: 80,  test: (s, r) => r && r.squad >= 5 },
    { id: 'burst',   name: 'Fireworks!',       icon: 'burst',   coins: 30,  test: (s, r) => r && r.bursts >= 1 },
    { id: 'burst5',  name: 'Family Festival',  icon: 'lantern', coins: 80,  test: (s, r) => r && r.bursts >= 5 },
    { id: 'evo',     name: 'Next Level',       icon: 'evolve',  coins: 60,  test: (s, r) => r && r.evos >= 1 },
    { id: 'evo3',    name: 'Triple Bloom',     icon: 'star',    coins: 120, test: (s, r) => r && r.evos >= 3 },
    { id: 'combo',   name: 'Combo 100',        icon: 'combo',   coins: 50,  test: (s, r) => r && r.bestCombo >= 100 },
    { id: 'kills',   name: 'Tidy Garden',      icon: 'broom',   coins: 100, test: (s) => s.stats.kills >= 3000 },
    { id: 'st1',     name: 'Meadow Hero',      icon: 'stage1',  coins: 60,  test: (s) => s.cleared[1] },
    { id: 'st2',     name: 'Maple Hero',       icon: 'stage2',  coins: 80,  test: (s) => s.cleared[2] },
    { id: 'st3',     name: 'Peak Hero',        icon: 'stage3',  coins: 100, test: (s) => s.cleared[3] },
    { id: 'st4',     name: 'Moon Hero',        icon: 'stage4',  coins: 150, test: (s) => s.cleared[4] },
    { id: 'all5',    name: 'Everybody Leads',  icon: 'paw',     coins: 150, test: (s) => FB.IDS.every((b) => s.wins[b]) },
    { id: 'untouch', name: 'Fluffy & Fine',    icon: 'shield',  coins: 100, test: (s, r) => r && r.won && r.hits <= 5 },
    { id: 'house',   name: 'Home Improver',    icon: 'house',   coins: 60,  test: (s) => Object.values(s.meta).reduce((a, b) => a + b, 0) >= 10 },
    { id: 'encore',  name: 'Encore Champion',  icon: 'crown',   coins: 300, test: (s) => [1, 2, 3, 4].every((i) => s.encore[i]) },
    /* secret: shown as ??? until unlocked */
    { id: 'shrine',  name: 'Golden Acorn',     icon: 'spirit',  coins: 77,  secret: 1, test: (s) => Object.keys(s.shrines).length >= 1 },
    { id: 'shrines', name: 'Shrine Keepers',   icon: 'shrine',  coins: 222, secret: 1, test: (s) => [1, 2, 3, 4].every((i) => s.shrines[i]) },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
