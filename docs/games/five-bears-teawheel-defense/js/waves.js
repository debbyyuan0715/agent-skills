/* waves.js - 20 hand-tuned waves, the secret wave 21 and the Endless generator. Group: [type, count, gap seconds, start delay seconds] */
(function () {
  'use strict';
  const FB = window.FB;
  FB.WAVES = [
    /* 1  first steps        */ { hp: 2, g: [['dust', 7, 1.15, 0]] },
    /* 2                     */ { hp: 3.6, g: [['dust', 11, 0.85, 0]] },
    /* 3  ninjas appear      */ { hp: 6, g: [['dust', 9, 0.9, 0], ['mouse', 4, 1.3, 3]] },
    /* 4  heavy rice         */ { hp: 11, g: [['rice', 6, 1.7, 0], ['dust', 8, 0.7, 4]] },
    /* 5  BOSS tanuki        */ { hp: 12.5, boss: 'tanuki', bossHp: 6800, g: [['dust', 8, 0.9, 0], ['tanuki', 1, 0, 3]] },
    /* 6  kites: Pop alone fails */ { hp: 34, g: [['kite', 9, 1.0, 0], ['dust', 8, 0.7, 3]] },
    /* 7  armour check       */ { hp: 43, g: [['beetle', 5, 1.9, 0], ['mouse', 7, 0.9, 4]] },
    /* 8  splitters          */ { hp: 64, g: [['dumpling', 9, 1.2, 0], ['dust', 10, 0.6, 5]] },
    /* 9  first healer       */ { hp: 91, g: [['rice', 9, 1.2, 0], ['chime', 2, 4, 2], ['kite', 8, 0.9, 6]] },
    /* 10 BOSS dragon        */ { hp: 63, boss: 'dragon', bossHp: 36000, g: [['kite', 8, 1.0, 0], ['dragon', 1, 0, 4]] },
    /* 11                    */ { hp: 81, g: [['beetle', 9, 1.2, 0], ['chime', 3, 3, 2], ['dust', 12, 0.5, 6]] },
    /* 12 ninja night        */ { hp: 185, g: [['mouse', 22, 0.55, 0]] },
    /* 13                    */ { hp: 147, g: [['dumpling', 13, 0.95, 0], ['kite', 11, 0.8, 4]] },
    /* 14                    */ { hp: 102, g: [['rice', 12, 0.95, 0], ['beetle', 8, 1.3, 3], ['chime', 3, 3, 4]] },
    /* 15 BOSS golem         */ { hp: 112, boss: 'golem', bossHp: 85000, g: [['beetle', 6, 1.5, 0], ['golem', 1, 0, 4], ['dust', 14, 0.7, 6]] },
    /* 16 sky and shadow     */ { hp: 302, g: [['kite', 18, 0.6, 0], ['mouse', 14, 0.65, 5]] },
    /* 17                    */ { hp: 121, g: [['dumpling', 14, 0.8, 0], ['beetle', 11, 1.0, 4], ['chime', 4, 2.6, 3]] },
    /* 18                    */ { hp: 353, g: [['rice', 16, 0.75, 0], ['mouse', 16, 0.55, 5], ['kite', 12, 0.7, 9]] },
    /* 19 everyone at once   */ { hp: 160, g: [['dust', 20, 0.35, 0], ['beetle', 12, 0.9, 3], ['dumpling', 12, 0.8, 6], ['chime', 5, 2, 5], ['kite', 12, 0.6, 12]] },
    /* 20 BOSS shogun        */ { hp: 141, boss: 'shogun', bossHp: 128000, g: [['mouse', 12, 0.7, 0], ['shogun', 1, 0, 5], ['beetle', 8, 1.6, 8], ['kite', 10, 1.0, 14]] },
    /* 21 SECRET tea-master  */ { hp: 247, boss: 'teamaster', bossHp: 235000, g: [['wisp', 12, 0.8, 0], ['teamaster', 1, 0, 6], ['dumpling', 10, 1.4, 10], ['beetle', 8, 1.8, 16], ['wisp', 12, 1.1, 22]] },
  ];
  FB.MAX_WAVE = 20; FB.SECRET_WAVE = 21;

  /* Endless: composition rotates, health compounds, a returning boss every fifth wave. */
  const MIX = [[['dust', 22, 0.4], ['kite', 12, 0.7], ['beetle', 8, 1.1]], [['rice', 16, 0.7], ['mouse', 14, 0.6], ['chime', 4, 2.4]], [['wisp', 18, 0.6], ['dumpling', 12, 0.9], ['mouse', 10, 0.8]], [['beetle', 14, 0.9], ['kite', 16, 0.6], ['chime', 5, 2]], [['dust', 14, 0.6], ['wisp', 10, 0.9]]];
  const BOSS = ['tanuki', 'dragon', 'golem', 'shogun', 'teamaster'], made = {};
  const endless = (n) => {
    if (made[n]) return made[n];
    const k = n - 21, d = { hp: 175 * Math.pow(1.13, k), g: MIX[k % 5].map(([t, c, gap], i) => [t, c + Math.min(12, (k / 3) | 0), gap, i * 4]) };
    if (n % 5 === 0) { d.boss = BOSS[(n / 5) % 5 | 0]; d.bossHp = 120000 * Math.pow(1.14, k); d.g.push([d.boss, 1, 0, 4]); }
    return (made[n] = d);
  };

  /** Flatten a wave into a time-sorted spawn queue. */
  FB.buildSpawns = (wave) => {
    const w = FB.waveDef(wave), out = [];
    for (const [type, n, gap, delay] of w.g) for (let i = 0; i < n; i++) out.push({ t: 0.4 + delay + i * gap, type });
    return out.sort((a, b) => a.t - b.t);
  };
  FB.waveDef = (wave) => FB.WAVES[wave - 1] || endless(wave);
  /** The boss wave the player is heading towards. */
  FB.nextBoss = (wave) => (wave === FB.SECRET_WAVE ? wave : Math.ceil(wave / 5) * 5);
  /** [{type,count,boss}] for the preview strip. */
  FB.wavePreview = (wave) => {
    const m = new Map();
    for (const [type, n] of FB.waveDef(wave).g) m.set(type, (m.get(type) || 0) + n);
    return [...m].map(([type, count]) => ({ type, count, boss: !!FB.ENEMIES[type].boss })).sort((a, b) => b.boss - a.boss);
  };
})();
