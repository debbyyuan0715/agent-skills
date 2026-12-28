/* data.js - planes, worlds, perks, hangar upgrades, achievements. Pure data, no DOM. */
(function (G) {
  'use strict';
  const FB = G.FB;
  FB.FW = 500; FB.FH = 800; // logical playfield
  FB.ORDER = ['pop', 'dot', 'mochi', 'ink', 'bao'];
  /* speed px/s, hearts, hit = hitbox radius, graze = graze ring radius, crit chance, dmg multiplier */
  FB.PLANES = {
    pop:   { name: 'Pop',   craft: 'Honey Biplane',       speed: 370, hearts: 5, hit: 5.5, graze: 30, crit: 0.05, dmg: 1.0,  mount: 34, col: '#ffb52e', dark: '#8a4f14', bars: { hearts: 5, speed: 2, hit: 2, power: 3 }, trail: 'smoke' },
    dot:   { name: 'Dot',   craft: 'Bubble Scout',        speed: 470, hearts: 4, hit: 4.5, graze: 32, crit: 0.08, dmg: 0.97, mount: 24, col: '#ff6f9d', dark: '#8a1f48', bars: { hearts: 4, speed: 4, hit: 3, power: 2 }, trail: 'bubble' },
    mochi: { name: 'Mochi', craft: 'Cloud Dirigible',     speed: 385, hearts: 4, hit: 3.4, graze: 46, crit: 0.05, dmg: 0.95, mount: 28, col: '#9fc8ff', dark: '#5a6a9a', bars: { hearts: 4, speed: 2, hit: 5, power: 2 }, trail: 'puff' },
    ink:   { name: 'Ink',   craft: 'Bamboo Ninja Jet',    speed: 540, hearts: 3, hit: 4.0, graze: 32, crit: 0.22, dmg: 0.98, mount: 20, col: '#7fcf5a', dark: '#2c4a20', bars: { hearts: 3, speed: 5, hit: 4, power: 4 }, trail: 'ink' },
    bao:   { name: 'Bao',   craft: 'Carrot Rocket-Fighter', speed: 345, hearts: 4, hit: 5.5, graze: 30, crit: 0.05, dmg: 1.2, mount: 30, col: '#ff8b2c', dark: '#a04608', bars: { hearts: 4, speed: 1, hit: 2, power: 5 }, trail: 'flame' },
  };
  FB.WORLDS = [
    { id: 1, key: 'meadow', name: 'Sunlit Meadow',   col: '#6ec5f2', acc: '#7fcf5a', mutator: 'starrain' },
    { id: 2, key: 'canyon', name: 'Origami Canyon',  col: '#ff9d6e', acc: '#e8643f', mutator: 'gianthead' },
    { id: 3, key: 'teacup', name: 'Teacup Cloud Sea', col: '#ffb3cf', acc: '#57c0a4', mutator: 'overdrive' },
    { id: 4, key: 'thunder', name: 'Lantern Peaks',  col: '#7a6ad8', acc: '#ffb52e', mutator: 'cloudwalls' },
    { id: 5, key: 'aurora', name: 'Aurora Spire',    col: '#2f5ab8', acc: '#6ff0d0', mutator: 'turborescue' },
    { id: 6, key: 'parade', name: 'Grand Sky Parade', col: '#ffcf4a', acc: '#ff6f9d', mutator: 'parade' },
  ];
  FB.worldOf = (n) => (n >= 26 ? 6 : Math.floor((n - 1) / 5) + 1);
  FB.isBossStage = (n) => n === 26 || n % 5 === 0;

  /* In-run perks offered on pick cards */
  FB.PERKS = {
    rapid:  { name: 'Rapid',   max: 5, icon: 'rapid' },
    power:  { name: 'Power',   max: 5, icon: 'power' },
    crit:   { name: 'Crit',    max: 4, icon: 'crit' },
    magnet: { name: 'Magnet',  max: 3, icon: 'magnet' },
    graze:  { name: 'Graze',   max: 3, icon: 'graze' },
    charge: { name: 'Rescue',  max: 4, icon: 'charge' },
    heart:  { name: 'Heart',   max: 3, icon: 'maxHp' },
    shield: { name: 'Shield',  max: 2, icon: 'armor' },
    drone:  { name: 'Buddy',   max: 3, icon: 'drone' },
    burst:  { name: 'Firework', max: 3, icon: 'burst' },
    lucky:  { name: 'Lucky',   max: 3, icon: 'clover' },
    swift:  { name: 'Swift',   max: 2, icon: 'speed' },
  };
  /* Pop's Hangar: permanent upgrades bought with coins */
  FB.UPGRADES = {
    armor:  { name: 'Armor',   icon: 'maxHp',  max: 2, cost: [400, 1600] },
    power:  { name: 'Power',   icon: 'power',  max: 5, cost: [120, 280, 600, 1100, 1900] },
    rapid:  { name: 'Rapid',   icon: 'rapid',  max: 5, cost: [120, 280, 600, 1100, 1900] },
    crit:   { name: 'Crit',    icon: 'crit',   max: 4, cost: [150, 380, 800, 1500] },
    magnet: { name: 'Magnet',  icon: 'magnet', max: 3, cost: [80, 220, 520] },
    charge: { name: 'Rescue',  icon: 'charge', max: 4, cost: [140, 340, 760, 1400] },
    arsenal:{ name: 'Arsenal', icon: 'crate',  max: 3, cost: [260, 900, 2200] },
    fortune:{ name: 'Fortune', icon: 'coin',   max: 4, cost: [100, 260, 640, 1300] },
    wings:  { name: 'Second Wind', icon: 'revive', max: 1, cost: [2400] },
  };
  /* id, name, icon, goal, stat (read from save.stats) or custom flag awarded by code */
  FB.ACHIEVEMENTS = [
    { id: 'first',    name: 'Wheels Up',        icon: 'flag',    stat: 'clears', goal: 1 },
    { id: 'boss5',    name: 'Honey, We\'re Home', icon: 'w1',    stat: 'boss5', goal: 1 },
    { id: 'boss10',   name: 'Paper Trail',      icon: 'w2',      stat: 'boss10', goal: 1 },
    { id: 'boss15',   name: 'Tea Time Over',    icon: 'w3',      stat: 'boss15', goal: 1 },
    { id: 'boss20',   name: 'Storm Hugger',     icon: 'w4',      stat: 'boss20', goal: 1 },
    { id: 'boss25',   name: 'Starlight Ace',    icon: 'w5',      stat: 'boss25', goal: 1 },
    { id: 'parade',   name: 'Grand Parade',     icon: 'w6',      stat: 'boss26', goal: 1 },
    { id: 'encore',   name: 'Encore!',          icon: 'encore',  stat: 'encoreClears', goal: 1 },
    { id: 'encore5',  name: 'Five Curtain Calls', icon: 'encore', stat: 'encoreWorlds', goal: 5 },
    { id: 'graze100', name: 'Whisker Close',    icon: 'graze',   stat: 'grazes', goal: 300 },
    { id: 'graze2k',  name: 'Fur Breeze',       icon: 'graze',   stat: 'grazes', goal: 3000 },
    { id: 'combo50',  name: 'Combo Cub',        icon: 'combo',   stat: 'bestCombo', goal: 50 },
    { id: 'combo200', name: 'Combo Bear',       icon: 'combo',   stat: 'bestCombo', goal: 200 },
    { id: 'rescue5',  name: 'Family First',     icon: 'charge',  stat: 'rescueKinds', goal: 5 },
    { id: 'rescue50', name: 'On Speed Dial',    icon: 'charge',  stat: 'rescues', goal: 50 },
    { id: 'arsenal',  name: 'Full Arsenal',     icon: 'crate',   stat: 'fullArsenal', goal: 1 },
    { id: 'cannon25', name: 'All 25 Cannons',   icon: 'crate',   stat: 'cannonKinds', goal: 25 },
    { id: 'aces',     name: 'Five Aces',        icon: 'five',    stat: 'planesCleared', goal: 5 },
    { id: 'nohit',    name: 'Not a Scratch',    icon: 'armor',   stat: 'noHit', goal: 1 },
    { id: 'bell',     name: 'Ding Ding!',       icon: 'bell',    stat: 'bells', goal: 1 },
    { id: 'bell10',   name: 'Bell Ringer',      icon: 'bell',    stat: 'bellStages', goal: 10 },
    { id: 'charm',    name: 'Golden Charm',     icon: 'bell',    stat: 'bells', goal: 5 },
    { id: 'choir',    name: 'Bell Choir',       icon: 'bell',    stat: 'bellStages', goal: 26 },
    { id: 'flyby',    name: 'Secret Formation', icon: 'five',    stat: 'flybys', goal: 1 },
    { id: 'rainbow',  name: 'Rainbow Trail',    icon: 'rainbow', stat: 'rainbow', goal: 1 },
    { id: 'naptime',  name: 'Nap Time',         icon: 'moonz',   stat: 'naps', goal: 1 },
    { id: 'goldstar', name: 'Shy Star',         icon: 'gstar',   stat: 'goldStars', goal: 1 },
    { id: 'goldstar6', name: 'Six Shy Stars',   icon: 'gstar',   stat: 'goldStars', goal: 6 },
    { id: 'dance20',  name: 'Dance Troupe',     icon: 'five',    stat: 'dances', goal: 20 },
    { id: 'coins',    name: 'Piggy Bank',       icon: 'coin',    stat: 'coinsEarned', goal: 5000 },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
