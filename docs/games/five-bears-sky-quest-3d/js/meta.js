/* ============================================================================
 * Five Bears Sky Quest 3D — js/meta.js
 * Persistent progress: stars, golden stars, relics, best times, medals,
 * achievements, unlocked worlds, settings, Hard Mode.
 * Saves from localStorage and the platform cloud are MERGED (best-of / union),
 * so neither source can ever wipe the other. No DOM or rendering in here.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var WORLDS = [1, 2, 3, 4, 5];       // 5 = bonus shrine, opened by the boss clear

  // Clear-time limits in seconds
  var MEDAL_TIMES = {
    1: { gold: 80, silver: 130, bronze: 210 },
    2: { gold: 75, silver: 125, bronze: 205 },
    3: { gold: 85, silver: 140, bronze: 225 },
    4: { gold: 60, silver: 110, bronze: 190 },
    5: { gold: 70, silver: 120, bronze: 200 }
  };
  var RANK = { bronze: 1, silver: 2, gold: 3 };

  var ACHIEVEMENTS = [
    { id: 'first_clear', name: 'First Clear', icon: 'flag' },
    { id: 'five_bears', name: 'Team Five', icon: 'paw' },
    { id: 'all_golden', name: 'Honey Hunter', icon: 'honey' },
    { id: 'all_relics', name: 'Relic Finder', icon: 'relic' },
    { id: 'gold_medal', name: 'Gold Rush', icon: 'medal' },
    { id: 'boss_clear', name: 'Oni Tamer', icon: 'horns' },
    { id: 'boss_rush', name: 'Boss Rush', icon: 'flame' },
    { id: 'no_damage', name: 'Untouched', icon: 'shield' },
    { id: 'shrine', name: 'Shrine Star', icon: 'torii' },
    { id: 'encore', name: 'Encore Hero', icon: 'encore' },
    { id: 'secrets', name: 'Secret Keeper', icon: 'bell' }
  ];
  var ACH_IDS = ACHIEVEMENTS.map(function (a) { return a.id; });

  function fresh() {
    return {
      v: 2, bestStars: {}, golden: {}, relics: {}, secrets: {}, bestTimes: {}, medals: {}, cleared: {}, ach: {},
      ngTimes: {}, ngMedals: {},      // Encore keeps its own records: its rules change how fast a stage can be
      hardMode: false, ngPlus: false,
      settings: { master: 0.8, bgm: 0.7, sfx: 0.85, sens: 1, quality: 'high', muted: false },
      settingsTs: 0
    };
  }

  function num(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v >= lo && v <= hi; }

  // Fold an untrusted save blob into `d`, keeping the best of both
  function merge(d, src) {
    if (!src || typeof src !== 'object') return d;
    WORLDS.forEach(function (n) {
      function get(k) { return src[k] && typeof src[k] === 'object' ? src[k][n] : undefined; }
      var bs = get('bestStars');
      if (num(bs, 0, 5)) d.bestStars[n] = Math.max(d.bestStars[n] || 0, bs);
      var g = get('golden');
      if (Array.isArray(g)) {
        var have = d.golden[n] || (d.golden[n] = []);
        for (var i = 1; i <= 3; i++) { var id = 'g' + n + '_' + i; if (g.indexOf(id) >= 0 && have.indexOf(id) < 0) have.push(id); }
      }
      if (get('relics')) d.relics[n] = 1;
      if (get('secrets')) d.secrets[n] = 1;
      if (get('cleared')) d.cleared[n] = 1;
      ['bestTimes', 'ngTimes'].forEach(function (k) {
        var bt = get(k);
        if (num(bt, 0.5, 86400)) d[k][n] = Math.min(d[k][n] || Infinity, bt);
      });
      ['medals', 'ngMedals'].forEach(function (k) {
        var m = get(k);
        if (RANK[m] && RANK[m] > (RANK[d[k][n]] || 0)) d[k][n] = m;
      });
    });
    if (src.ach && typeof src.ach === 'object') ACH_IDS.forEach(function (a) { if (src.ach[a]) d.ach[a] = 1; });
    if (WORLDS.every(function (n) { return d.secrets[n]; })) d.ach.secrets = 1;   // two devices may each hold a part of the set
    var ts = num(src.settingsTs, 0, 1e15) ? src.settingsTs : 0;
    if (src.settings && typeof src.settings === 'object' && ts >= d.settingsTs) {
      ['master', 'bgm', 'sfx'].forEach(function (k) { if (num(src.settings[k], 0, 1)) d.settings[k] = src.settings[k]; });
      if (num(src.settings.sens, 0.2, 3)) d.settings.sens = src.settings.sens;
      if (src.settings.quality === 'high' || src.settings.quality === 'performance') d.settings.quality = src.settings.quality;
      d.settings.muted = !!src.settings.muted;
      d.hardMode = !!src.hardMode;
      d.ngPlus = !!src.ngPlus;
      d.settingsTs = ts;
    }
    return d;
  }

  var Meta = {
    data: fresh(),
    WORLDS: WORLDS,
    ACHIEVEMENTS: ACHIEVEMENTS,
    MEDAL_TIMES: MEDAL_TIMES,
    RANK: RANK,
    save: function () {},            // bound by the platform adapter
    onAchievement: null,             // bound by the UI

    load: function (str) {
      if (!str) return false;
      try { merge(this.data, typeof str === 'string' ? JSON.parse(str) : str); return true; } catch (e) { return false; }
    },
    serialize: function () { return JSON.stringify(this.data); },

    touchSettings: function () { this.data.settingsTs = Date.now(); this.save(); },

    isUnlocked: function (n) {
      return n === 1 || !!this.data.cleared[n - 1] || !!this.data.cleared[n] || this.data.bestStars[n - 1] !== undefined;
    },
    // Encore (NG+) opens with the first boss clear, together with the bonus shrine
    encoreUnlocked: function () { return this.isUnlocked(5); },
    encoreOn: function () { return !!this.data.ngPlus && this.encoreUnlocked(); },
    unlockedCount: function () { var self = this; return WORLDS.filter(function (n) { return self.isUnlocked(n); }).length; },

    goldenCount: function (n) { return (this.data.golden[n] || []).length; },
    goldenTotal: function () { var s = this; return WORLDS.reduce(function (t, n) { return t + s.goldenCount(n); }, 0); },
    relicTotal: function () { var s = this; return WORLDS.reduce(function (t, n) { return t + (s.data.relics[n] ? 1 : 0); }, 0); },
    hasGolden: function (n, id) { return (this.data.golden[n] || []).indexOf(id) >= 0; },

    addGolden: function (n, id) {
      if (this.hasGolden(n, id)) return false;
      (this.data.golden[n] = this.data.golden[n] || []).push(id);
      if (this.goldenTotal() >= WORLDS.length * 3) this.award('all_golden');
      this.save();
      return true;
    },
    addRelic: function (n) {
      if (this.data.relics[n]) return false;
      this.data.relics[n] = 1;
      if (this.relicTotal() >= WORLDS.length) this.award('all_relics');
      this.save();
      return true;
    },

    // Hidden toys (js/secrets.js): one per stage. True only for a first-ever find.
    hasSecret: function (n) { return !!this.data.secrets[n]; },
    secretTotal: function () { var s = this; return WORLDS.filter(function (n) { return s.data.secrets[n]; }).length; },
    addSecret: function (n) {
      if (WORLDS.indexOf(n) < 0 || this.data.secrets[n]) return false;
      this.data.secrets[n] = 1;
      if (this.secretTotal() >= WORLDS.length) this.award('secrets');
      this.save();
      return true;
    },

    medalFor: function (n, sec) {
      var t = MEDAL_TIMES[n];
      return sec <= t.gold ? 'gold' : sec <= t.silver ? 'silver' : sec <= t.bronze ? 'bronze' : null;
    },

    // run: { world, stars, time, hard, encore, damage, abilities } -> what the clear screen should celebrate
    recordClear: function (run) {
      var d = this.data, n = run.world, medal = this.medalFor(n, run.time);
      var times = run.encore ? d.ngTimes : d.bestTimes, medals = run.encore ? d.ngMedals : d.medals;
      var res = { medal: medal, newBest: !(times[n] <= run.time), newMedal: false, unlocked: n === 4 && !this.encoreUnlocked() };
      d.cleared[n] = 1;
      d.bestStars[n] = Math.max(d.bestStars[n] || 0, run.stars);
      if (res.newBest) times[n] = Math.round(run.time * 100) / 100;
      if (medal && RANK[medal] > (RANK[medals[n]] || 0)) { medals[n] = medal; res.newMedal = true; }
      this.award('first_clear');
      if (run.abilities >= 5) this.award('five_bears');
      if (medal === 'gold') this.award('gold_medal');
      if (run.damage === 0) this.award('no_damage');
      if (n === 4) { this.award('boss_clear'); if (run.hard) this.award('boss_rush'); }
      if (n === 5) this.award('shrine');
      if (WORLDS.every(function (k) { return d.ngTimes[k] !== undefined; })) this.award('encore');
      this.save();
      return res;
    },

    award: function (id) {
      if (this.data.ach[id] || ACH_IDS.indexOf(id) < 0) return false;
      this.data.ach[id] = 1;
      var a = ACHIEVEMENTS[ACH_IDS.indexOf(id)];
      if (this.onAchievement) this.onAchievement(a);
      return true;
    },
    achievementList: function () { return ACH_IDS.filter(function (a) { return Meta.data.ach[a]; }); }
  };

  SQ.Meta = Meta;
})();
