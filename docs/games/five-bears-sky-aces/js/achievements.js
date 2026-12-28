/* achievements.js - checks lifetime stats against goals and queues toasts. */
(function () {
  'use strict';
  const FB = window.FB; FB.toasts = []; FB.FLY = 8;
  FB.checkAch = () => { const d = FB.Save.d; for (const a of FB.ACHIEVEMENTS) if (!d.ach[a.id] && (d.stats[a.stat] || 0) >= a.goal) { d.ach[a.id] = 1; FB.toasts.push({ icon: a.icon, name: a.name, t: 0 }); if (FB.game) FB.game.audio.play('trophy'); } };
  /** Hidden things found so far (trophy room counter). */
  FB.SECRETS = [['flybys', 1], ['rainbow', 1], ['triples', 1], ['bells', 1], ['bells', 5], ['bellStages', 26], ['naps', 1], ['goldStars', 1]];
  FB.secretsFound = () => FB.SECRETS.filter(([k, n]) => (FB.Save.d.stats[k] || 0) >= n).length;
  FB.hasCharm = () => (FB.Save.d.stats.bells || 0) >= 5; FB.hasChoir = () => (FB.Save.d.stats.bellStages || 0) >= 26;
  FB.achProgress = (a) => Math.min(1, (FB.Save.d.stats[a.stat] || 0) / a.goal);
})();
