/* data.js - bears, recipes, guests, the 13 shifts, shop upgrades and achievements. Pure data. */
(function (g) {
  'use strict';
  const BB = g.BB;
  /* counter order, left to right = keys 1..5 */
  BB.BEARS = ['ink', 'mochi', 'pop', 'dot', 'bao'];
  BB.BEAR = {
    pop:   { name: 'Pop',   col: '#ff9f3f', deep: '#c25e10', soft: '#ffe3bd', slots: 2 },
    dot:   { name: 'Dot',   col: '#ff6f9f', deep: '#b52d62', soft: '#ffd5e2', slots: 2 },
    mochi: { name: 'Mochi', col: '#ac8fe8', deep: '#6a4bb0', soft: '#e9defc', slots: 2 },
    ink:   { name: 'Ink',   col: '#4fa3ea', deep: '#1f62a6', soft: '#d2e9fb', slots: 2 },
    bao:   { name: 'Bao',   col: '#63bf5b', deep: '#2f7d34', soft: '#d8f2d0', slots: 2 },
  };
  /* t = cooking seconds, gold = seconds of "perfect" window, burn = seconds from ready to burnt (0 = never), from = ingredient handed over by another bear */
  BB.ITEMS = {
    rice:   { st: 'mochi', t: 3.0, gold: 7, burn: 0, val: 20 },
    sakura: { st: 'mochi', t: 3.8, gold: 7, burn: 0, val: 26 },
    dango:  { st: 'mochi', t: 4.2, gold: 7, burn: 0, val: 28 },
    tea:    { st: 'dot',   t: 2.6, gold: 6, burn: 0, val: 18 },
    boba:   { st: 'dot',   t: 3.8, gold: 6, burn: 0, val: 26 },
    juice:  { st: 'dot',   t: 3.2, gold: 6, burn: 0, val: 24 },
    fish:   { st: 'pop',   t: 5.0, gold: 3.4, burn: 8,  val: 32 },
    bun:    { st: 'pop',   t: 5.4, gold: 4,   burn: 10, val: 32 },
    corn:   { st: 'pop',   t: 4.4, gold: 3,   burn: 7,  val: 30 },
    stew:   { st: 'pop',   t: 5.2, gold: 4,   burn: 10, val: 48, from: 'shroom' },
    cuke:   { st: 'ink',   t: 3.4, gold: 7, burn: 0, val: 20 },
    tamago: { st: 'ink',   t: 3.8, gold: 7, burn: 0, val: 24 },
    sashimi:{ st: 'ink',   t: 4.2, gold: 6, burn: 0, val: 30 },
    shroom: { st: 'ink',   t: 3.0, gold: 7, burn: 0, val: 20 },
    carrot: { st: 'bao',   t: 2.8, gold: 7, burn: 0, val: 20 },
    wrap:   { st: 'bao',   t: 3.0, gold: 7, burn: 0, val: 44, from: 'rice' },
    golden: { st: 'bao',   t: 3.0, gold: 60, burn: 0, val: 120 },
  };
  BB.ITEM_IDS = Object.keys(BB.ITEMS);
  /* guest kinds: pat = patience multiplier, tip = tip multiplier, bump = extra order size, courses = orders in a row */
  BB.KINDS = {
    normal: { pat: 1, tip: 1, bump: 0, courses: 1 },
    big:    { pat: 1.1, tip: 1.2, bump: 0, courses: 2 },
    kid:    { pat: 0.68, tip: 1.5, bump: -1, courses: 1 },
    sleepy: { pat: 1, tip: 1.3, bump: 0, courses: 1 },
    vip:    { pat: 0.85, tip: 2.4, bump: 1, courses: 1 },
    critic: { pat: 1, tip: 3, bump: 0, courses: 3 },
  };
  BB.WORLDS = [
    { id: 'morning', name: 'Morning Tea-Cart',      col: '#8ccf5b', deep: '#3f7d2c', guests: ['rabbit', 'fox', 'hedgehog', 'sparrow'], music: 'morning', mut: 'rain' },
    { id: 'sakura',  name: 'Cherry-Blossom Station', col: '#ff9cc0', deep: '#b34675', guests: ['cat', 'rabbit', 'deer', 'sparrow', 'fox'], music: 'sakura', mut: 'bouncy' },
    { id: 'maple',   name: 'Maple Night-Market',    col: '#ff9147', deep: '#a8431a', guests: ['tanuki', 'fox', 'hedgehog', 'cat', 'deer'], music: 'maple', mut: 'slice' },
    { id: 'snow',    name: 'Snow-Peak Hot-Spring',  col: '#7cc7ee', deep: '#2a6c9c', guests: ['monkey', 'rabbit', 'crane', 'fox', 'deer'], music: 'snow', mut: 'giant' },
    { id: 'moon',    name: 'Moonlit Festival Royal Banquet', col: '#9b86ee', deep: '#4a3a9c', guests: ['crane', 'cat', 'tanuki', 'monkey', 'deer', 'fox'], music: 'moon', mut: 'cascade' },
  ];
  BB.MUTATORS = {
    rain:    { name: 'Golden Tips Rain',   col: '#ffc83d' },
    bouncy:  { name: 'Bouncy Mochi Rail',  col: '#ff9cc0' },
    slice:   { name: 'Double-Slice Turbo', col: '#58b0f4' },
    giant:   { name: 'Giant-Head Guests',  col: '#ff9a5c' },
    cascade: { name: 'Fever Cascade',      col: '#a793ff' },
  };
  /* waves: [startSecond, secondsBetweenGuests, 'rush' | 'vip'?] ('vip' = a rush of crowned guests). script: exact opening orders so each new dish is met alone first.
     size: weighted list of order sizes. kinds: weighted list of guest kinds. pat: base patience seconds.
     goals / enc: star scores for the normal and the Encore run. enc is fitted so equal play never earns more stars there (qa/test-balance.js). */
  BB.SHIFTS = [
    null,
    { w: 0, dur: 70,  seats: 3, items: ['rice', 'tea', 'fish'], size: [1, 2, 2], kinds: ['normal'], pat: 46, waves: [[0, 8], [32, 6.8]], script: [['tea'], ['rice'], ['rice', 'tea'], ['fish'], ['fish', 'tea']], intro: ['rice', 'tea', 'fish'], goals: [350, 800, 1200], enc: [400, 900, 1950] },
    { w: 0, dur: 80,  seats: 3, items: ['rice', 'tea', 'fish', 'cuke'], size: [1, 2, 2, 3], kinds: ['normal', 'normal', 'normal', 'kid'], pat: 42, waves: [[0, 7], [28, 6], [54, 5.2]], script: [['cuke'], ['cuke', 'rice']], intro: ['cuke'], goals: [450, 1100, 2000], enc: [500, 1250, 2700] },
    { w: 0, dur: 90,  seats: 3, items: ['rice', 'tea', 'fish', 'cuke', 'carrot'], size: [2, 2, 3], kinds: ['normal', 'normal', 'normal', 'kid', 'big'], pat: 42, waves: [[0, 7], [28, 5.8], [58, 5]], script: [['carrot'], ['carrot', 'tea'], ['rice', 'carrot', 'cuke']], intro: ['carrot'], goals: [500, 1250, 2700], enc: [550, 1400, 3300] },
    { w: 1, dur: 90,  seats: 3, train: 1, items: ['rice', 'sakura', 'tea', 'boba', 'cuke', 'carrot'], size: [1, 2, 2, 3], kinds: ['normal', 'normal', 'normal', 'kid'], pat: 48, waves: [[0, 3]], script: [['sakura'], ['boba'], ['sakura', 'tea']], intro: ['sakura', 'boba'], goals: [400, 1000, 1900], enc: [450, 1550, 2850] },
    { w: 1, dur: 95,  seats: 3, train: 1, items: ['sakura', 'rice', 'tea', 'boba', 'tamago', 'bun', 'carrot'], size: [2, 2, 3], kinds: ['normal', 'normal', 'kid', 'sleepy'], pat: 48, waves: [[0, 3]], script: [['tamago'], ['bun'], ['bun', 'tamago']], intro: ['tamago', 'bun'], goals: [450, 1150, 2200], enc: [500, 1750, 3050] },
    { w: 1, dur: 100, seats: 4, train: 1, items: ['rice', 'sakura', 'tea', 'boba', 'cuke', 'tamago', 'fish', 'bun', 'carrot'], size: [2, 2, 3, 3], kinds: ['normal', 'normal', 'kid', 'sleepy', 'big', 'vip'], pat: 52, waves: [[0, 2.5]], script: [], intro: [], goals: [700, 1700, 3000], enc: [800, 2500, 4250] },
    { w: 2, dur: 95,  seats: 4, items: ['rice', 'tea', 'fish', 'cuke', 'carrot', 'wrap'], size: [1, 2, 2, 3], kinds: ['normal', 'normal', 'big', 'kid'], pat: 44, waves: [[0, 6.2], [38, 3, 'rush'], [54, 5.8]], script: [['wrap'], ['rice', 'tea'], ['wrap', 'tea']], intro: ['wrap'], goals: [750, 1900, 3500], enc: [850, 2100, 3900] },
    { w: 2, dur: 100, seats: 4, items: ['rice', 'dango', 'boba', 'tea', 'corn', 'tamago', 'carrot', 'wrap'], size: [2, 2, 3], kinds: ['normal', 'normal', 'big', 'kid', 'sleepy'], pat: 43, waves: [[0, 6.2], [28, 3, 'rush'], [42, 5.9], [70, 3, 'rush'], [84, 5.8]], script: [['dango'], ['corn'], ['corn', 'dango']], intro: ['dango', 'corn'], goals: [800, 2100, 4200], enc: [1050, 2350, 4650] },
    { w: 2, dur: 110, seats: 4, items: ['rice', 'dango', 'tea', 'boba', 'corn', 'fish', 'cuke', 'tamago', 'carrot', 'wrap'], size: [2, 3, 3], kinds: ['normal', 'big', 'kid', 'sleepy', 'vip', 'normal'], pat: 43, waves: [[0, 6.2], [24, 3, 'rush'], [40, 6], [62, 3, 'rush'], [78, 5.8], [94, 2.8, 'rush']], script: [], intro: [], goals: [800, 2300, 5400], enc: [900, 2550, 5950] },
    { w: 3, dur: 100, seats: 4, steam: 1, items: ['rice', 'tea', 'juice', 'shroom', 'stew', 'fish', 'carrot'], size: [2, 2, 3], kinds: ['normal', 'normal', 'big', 'vip'], pat: 46, waves: [[0, 6.8], [40, 6], [72, 5.2]], script: [['stew'], ['juice'], ['stew', 'rice']], intro: ['stew', 'juice', 'shroom'], goals: [750, 2000, 4500], enc: [850, 2450, 6000] },
    { w: 3, dur: 110, seats: 4, steam: 1, items: ['rice', 'tea', 'juice', 'shroom', 'sashimi', 'stew', 'bun', 'carrot', 'wrap'], size: [2, 3, 3], kinds: ['normal', 'normal', 'big', 'vip', 'kid', 'sleepy'], pat: 45, waves: [[0, 6.6], [40, 5.8], [75, 5.2]], script: [['sashimi'], ['sashimi', 'juice']], intro: ['sashimi'], goals: [800, 2200, 4900], enc: [900, 2700, 6100] },
    { w: 3, dur: 120, seats: 4, steam: 1, items: ['rice', 'dango', 'tea', 'juice', 'shroom', 'sashimi', 'stew', 'fish', 'corn', 'carrot', 'wrap'], size: [2, 3, 3, 4], kinds: ['normal', 'vip', 'big', 'vip', 'kid', 'sleepy'], pat: 45, waves: [[0, 6.6], [35, 5.8], [60, 3.4, 'rush'], [76, 5.8], [104, 3.4, 'rush']], script: [], intro: [], goals: [850, 2400, 6000], enc: [950, 3100, 7050] },
    { w: 4, dur: 64,  seats: 4, boss: 1, fest: 1, items: ['rice', 'sakura', 'dango', 'tea', 'boba', 'juice', 'fish', 'bun', 'corn', 'cuke', 'tamago', 'sashimi', 'carrot', 'wrap'], size: [2, 3], kinds: ['normal', 'kid', 'normal'], pat: 46, waves: [[0, 6.6], [14, 3.4, 'vip'], [28, 6.6], [42, 3.1, 'vip'], [56, 7]], script: [], intro: [], goals: [1600, 3700, 5500], enc: [1800, 4900, 6600] },
  ];
  /* Shop. eff values are read by kitchen.js */
  BB.UPGRADES = [
    { id: 'steam',  name: 'Swift Steamer',   max: 5, cost: [120, 220, 380, 600, 900] },
    { id: 'tray',   name: 'Golden Trays',    max: 5, cost: [100, 200, 360, 560, 850] },
    { id: 'kettle', name: 'Patience Kettle', max: 5, cost: [120, 230, 400, 620, 920] },
    { id: 'fever',  name: 'Fever Baton',     max: 4, cost: [180, 360, 620, 980] },
    { id: 'heart',  name: 'Extra Heart',     max: 2, cost: [260, 800] },
    { id: 'combo',  name: 'Combo Keeper',    max: 4, cost: [110, 220, 400, 640] },
    { id: 'cool',   name: 'Cool Grill',      max: 3, cost: [140, 320, 600] },
    { id: 'slot',   name: 'Bigger Kitchen',  max: 2, cost: [420, 1200] },
  ];
  BB.ACH = [
    { id: 'serve1',  name: 'First Bento',        icon: 'bento' },
    { id: 'perfect', name: '25 Perfect Bentos',  icon: 'sparkle' },
    { id: 'combo8',  name: 'Combo x8',           icon: 'combo' },
    { id: 'relay',   name: 'Family Relay',       icon: 'baton' },
    { id: 'fever10', name: '10 Fevers',          icon: 'fever' },
    { id: 'noburn',  name: '3 Stars, No Burns',  icon: 'pan' },
    { id: 'world1',  name: 'Tea-Cart Star',      icon: 'w0' },
    { id: 'world2',  name: 'Blossom Star',       icon: 'w1' },
    { id: 'world3',  name: 'Lantern Star',       icon: 'w2' },
    { id: 'world4',  name: 'Hot-Spring Star',    icon: 'w3' },
    { id: 'critic',  name: 'Critic Charmed',     icon: 'monocle' },
    { id: 'encore',  name: 'Encore!',            icon: 'encore' },
    { id: 'stars36', name: '36 Stars',           icon: 'stars' },
    { id: 'shop5',   name: '5 Upgrades',         icon: 'shop' },
    { id: 'endless', name: 'Endless 6000',       icon: 'inf' },
    { id: 'cheer',   name: 'Family Chef Cheer!', icon: 'cheer', secret: 1, hint: 'Say hi to all five' },
    { id: 'golden',  name: 'Golden Carrot Deluxe', icon: 'golden', secret: 1, hint: 'Tickle Bao' },
    { id: 'bell',    name: 'Hidden Brass Bell',  icon: 'bell', secret: 1, hint: 'Ring the shelf' },
    { id: 'neko',    name: 'Lucky Cat Paw',      icon: 'neko', secret: 1, hint: 'A shelf cat naps' },
    { id: 'wave',    name: 'Big Bear Wave',      icon: 'wave', secret: 1, hint: 'Tap chefs 1 to 5' },
    { id: 'moon',    name: 'Moon Dumpling',      icon: 'moonbun', secret: 1, hint: 'It peeks at night' },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
