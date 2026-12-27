/* ============================================================================
 * Five Bears Sky Quest 3D — js/ui.js
 * DOM layer: inline-SVG icon set, stage cards, settings and trophy modals,
 * achievement toasts, phase banner, clear summary, fullscreen, menu focus.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});

  function svg(body, vb) { return '<svg viewBox="0 0 ' + (vb || 24) + ' ' + (vb || 24) + '" aria-hidden="true">' + body + '</svg>'; }
  function path(d, fill, extra) { return '<path d="' + d + '" fill="' + (fill || 'currentColor') + '" ' + (extra || '') + '/>'; }
  var LN = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  var STAR = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';
  var GEM = 'M12 1.5L20 10l-8 12.5L4 10z';

  var ICONS = {
    star: svg(path(STAR, '#ffe14a', 'stroke="#b98210" stroke-width="1.4"')),
    honey: svg(path('M12 .8l9.800 5.600v11.200L12 23.200l-9.800-5.600V6.400z', '#f08c0a', 'stroke="#8a4a04" stroke-width="1.400" stroke-linejoin="round"') + path('M12 5l2.200 4.500 4.900.7-3.500 3.400.8 4.900L12 16.200l-4.400 2.300.8-4.900-3.500-3.400 4.900-.7z', '#fff0b0')),
    relic: svg(path(GEM, '#6fe3ff', 'stroke="#2b4d8c" stroke-width="1.3" stroke-linejoin="round"') + path('M4 10h16l-8 12.5z', '#b78bff') + path('M12 3l-3.4 7H12z', '#ffffff', 'opacity=".75"')),
    clock: svg('<circle cx="12" cy="13" r="8" ' + LN + '/><path d="M12 9v4.4l3 1.8M9.5 2.5h5M12 2.5V5" ' + LN + '/>'),
    gear: svg(path('M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.600 11a7.600 7.600 0 0 0 0 2l-2.200 1.600 2 3.500 2.500-1a7.600 7.600 0 0 0 1.700 1l.4 2.600h4l.3-2.600a7.600 7.600 0 0 0 1.700-1l2.500 1 2-3.500zM13 15.400a3.400 3.400 0 1 1 0-6.800 3.400 3.400 0 0 1 0 6.800z')),
    trophy: svg(path('M6 3h12v2h3v3c0 2.500-1.800 4.300-4.200 4.500A6 6 0 0 1 13.200 15v2.500H17V21H7v-3.500h3.800V15a6 6 0 0 1-3.600-2.500C4.800 12.300 3 10.500 3 8V5h3V3zm0 4H5v1c0 1 .5 1.900 1.300 2.300A8 8 0 0 1 6 8.500V7zm12 0v1.500a8 8 0 0 1-.3 1.800C18.500 9.900 19 9 19 8V7h-1z')),
    horns: svg(path('M3 2c0 5 2 7.500 5 8.200A7 7 0 0 1 12 9a7 7 0 0 1 4 1.200C19 9.500 21 7 21 2c2 5 1.500 9-1.700 11.300.1.500.2 1 .2 1.600 0 4.200-3.300 7.100-7.500 7.100s-7.500-2.900-7.500-7.100c0-.6.1-1.100.2-1.600C1.500 11 1 7 3 2zm4.500 11.700l3.300 2.500c-1.300 1-3.200.3-3.300-2.500zm9 0c-.1 2.800-2 3.500-3.300 2.500l3.300-2.500zM9 18.500h6l-1 1.500h-4l-1-1.500z')),
    flame: svg(path('M12 1.500c1 4 6.500 6.300 6.500 12.200A6.600 6.600 0 0 1 12 22a6.600 6.600 0 0 1-6.500-8.300c.5-2.600 2.400-4 2.900-6.200 1.300.8 1.900 2 2 3.300C12.200 8.600 12.600 5 12 1.500zm0 11.500c-1.600 1.800-2.700 2.900-2.700 4.700a2.700 2.700 0 0 0 5.400 0c0-1.800-1.100-2.900-2.700-4.700z')),
    torii: svg(path('M1.500 3.200C8 5 16 5 22.500 3.200L22 6.600C16 7.600 8 7.600 2 6.600zM4 9.500h16v2.200H4zM5.500 11h2.600l.4 11H5zM15.900 11h2.600l.5 11h-3.500zM11 7h2v3h-2z')),
    encore: svg('<path d="M4.500 13.500A7.500 7.500 0 0 1 17 6.800M19.500 10.500A7.500 7.500 0 0 1 7 17.200" ' + LN + '/>' + path('M18.800 2.500v6h-6zM5.200 21.500v-6h6z') + path('M11 9h2v2h2v2h-2v2h-2v-2H9v-2h2z')),
    petal: svg('<g fill="#ffa3c8" stroke="#d9588c" stroke-width=".8"><ellipse cx="12" cy="6" rx="3.300" ry="4.400"/><ellipse cx="12" cy="6" rx="3.300" ry="4.400" transform="rotate(72 12 12)"/><ellipse cx="12" cy="6" rx="3.300" ry="4.400" transform="rotate(144 12 12)"/><ellipse cx="12" cy="6" rx="3.300" ry="4.400" transform="rotate(216 12 12)"/><ellipse cx="12" cy="6" rx="3.300" ry="4.400" transform="rotate(288 12 12)"/></g><circle cx="12" cy="12" r="2.600" fill="#ffd24c"/>'),
    dash: svg(path('M14 1L5 13h5.500L9 23l10.500-13H13z', '#ffd23f', 'stroke="#b3700a" stroke-width="1.200" stroke-linejoin="round"') + '<path d="M1 7h4M1 11.500h2.500M1 16h4" stroke="#ffd23f" stroke-width="1.800" stroke-linecap="round"/>'),
    bighead: svg('<g fill="#f3b650" stroke="#8a4f1c" stroke-width="1"><circle cx="4.800" cy="5" r="3.300"/><circle cx="19.200" cy="5" r="3.300"/><rect x="8.500" y="17" width="7" height="6" rx="3"/><ellipse cx="12" cy="11" rx="10" ry="8.300"/></g><circle cx="8" cy="10.500" r="1.500" fill="#2b1a12"/><circle cx="16" cy="10.500" r="1.500" fill="#2b1a12"/><ellipse cx="12" cy="14" rx="3.200" ry="2.400" fill="#ffeac2"/><circle cx="12" cy="13.200" r="1" fill="#5a3015"/>'),
    crown: svg(path('M2 7l5 4 5-8 5 8 5-4-2.200 12H4.200z', '#ff7a2a', 'stroke="#8a2408" stroke-width="1.200" stroke-linejoin="round"') + path('M4 18.500h16V22H4z', '#ffcf40') + '<circle cx="12" cy="14" r="1.900" fill="#fff0a8"/>'),
    party: svg(path('M12 2l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 15.400l-5.200 2.800 1-5.900L3.500 8.200l5.900-.8z', '#ffd94a', 'stroke="#b3700a" stroke-width="1"') + '<circle cx="3" cy="3.500" r="1.600" fill="#ff6f9f"/><circle cx="21" cy="3" r="1.600" fill="#62d0ff"/><circle cx="3.500" cy="20" r="1.600" fill="#7ee08a"/><circle cx="20.500" cy="20.500" r="1.600" fill="#c18bff"/>'),
    flag: svg(path('M5 2h2v20H5zM8 3h11l-3 4 3 4H8z')),
    bell: svg(path('M12 1.6a1.9 1.9 0 0 1 1.900 2.200C17.400 4.700 19 7.700 19 11v4l2.200 3.200H2.800L5 15v-4c0-3.300 1.600-6.300 5.100-7.200A1.900 1.900 0 0 1 12 1.600z', '#ffc83a', 'stroke="#8f5406" stroke-width="1.300" stroke-linejoin="round"') + path('M7.700 13v-2.200c0-2 .9-3.700 2.600-4.500', 'none', 'stroke="#fff3c0" stroke-width="1.700" stroke-linecap="round"') + '<circle cx="12" cy="20.600" r="2.300" fill="#e8891a" stroke="#8f5406" stroke-width="1.100"/>'),
    pot: svg(path('M6 6.500h12c3 2 4 4.700 4 7.500 0 4.800-4 8-10 8S2 18.800 2 14c0-2.800 1-5.500 4-7.500z', '#ffc83a', 'stroke="#8f5406" stroke-width="1.300" stroke-linejoin="round"') + path('M5.600 3h12.800a1.700 1.700 0 0 1 0 3.900c-.2 0-.2 4.600-1.700 4.600S15.400 8.200 14.300 8.200s-.8 5.300-2.500 5.300-1.200-4.600-2.500-4.600-.8 2-1.900 2S6.200 6.900 5.600 6.900a1.900 1.900 0 0 1 0-3.900z', '#ff8f1f', 'stroke="#8f5406" stroke-width="1.100" stroke-linejoin="round"') + '<circle cx="8.500" cy="16" r="1.200" fill="#5a2c0c"/><circle cx="15.500" cy="16" r="1.200" fill="#5a2c0c"/>'),
    paw: svg('<ellipse cx="12" cy="16" rx="5" ry="4.200" fill="currentColor"/><ellipse cx="5" cy="11" rx="2" ry="2.700" fill="currentColor"/><ellipse cx="9.300" cy="6.500" rx="2" ry="2.900" fill="currentColor"/><ellipse cx="14.700" cy="6.500" rx="2" ry="2.900" fill="currentColor"/><ellipse cx="19" cy="11" rx="2" ry="2.700" fill="currentColor"/>'),
    medal: svg(path('M7 1h4l1.500 5H8.500zM17 1h-4l-1.500 5h4z', '#e8505f') + '<circle cx="12" cy="14.500" r="7.500" fill="currentColor" stroke="rgba(60,30,0,.45)" stroke-width="1.200"/>' + path('M12 10l1.400 2.900 3.100.4-2.300 2.200.6 3.100-2.800-1.500-2.800 1.500.6-3.100-2.300-2.200 3.100-.4z', 'rgba(255,255,255,.85)')),
    shield: svg(path('M12 1.500l8.500 3v7c0 5-3.500 8.800-8.500 11-5-2.200-8.500-6-8.500-11v-7zM11 16l6-6.500-1.700-1.500L11 12.700 8.700 10.500 7 12z')),
    lock: svg(path('M6 10V8a6 6 0 0 1 12 0v2h1.500v12h-15V10H6zm2.500 0h7V8a3.500 3.500 0 0 0-7 0v2zM12 13.500a1.800 1.800 0 0 0-1 3.300V19h2v-2.200a1.800 1.800 0 0 0-1-3.300z')),
    speaker: svg(path('M3 9v6h4l5 5V4L7 9H3zm13.500 3c0-1.800-1-3.300-2.500-4v8c1.500-.7 2.500-2.200 2.500-4zM14 3.200v2.100c2.900.9 5 3.500 5 6.700s-2.100 5.800-5 6.700v2.100c4-.9 7-4.500 7-8.800s-3-7.900-7-8.800z')),
    note: svg(path('M9 3l11-2v14.500a3.500 3.500 0 1 1-2.500-3.300V6l-6 1.100v11.400A3.500 3.500 0 1 1 9 15.200z')),
    burst: svg(path('M12 1l2.300 6 5.700-3-3 5.700 6 2.300-6 2.300 3 5.700-5.700-3L12 23l-2.300-6L4 20l3-5.700L1 12l6-2.300L4 4l5.700 3z')),
    camera: svg('<circle cx="12" cy="12" r="3.500" fill="currentColor"/><path d="M4 9a9 9 0 0 1 16 0M20 15a9 9 0 0 1-16 0M20 4.500V9h-4.500M4 19.500V15h4.500" ' + LN + '/>'),
    sparkle: svg(path('M10 2l2 6.500L18.500 10.500 12 12.500 10 19 8 12.500 1.500 10.500 8 8.500zM18.500 14l1 3.200 3 1-3 1-1 3.300-1-3.300-3-1 3-1z')),
    bolt: svg(path('M13 1L4 14h6l-1 9 10-13h-6.500z')),
    expand: svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" ' + LN + '/>'),
    close: svg('<path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/>'),
    pad: svg(path('M7 6h10a5.500 5.500 0 0 1 5.400 6.500l-.8 4.200a2.800 2.800 0 0 1-5 1.100L15 15.500H9l-1.600 2.300a2.800 2.800 0 0 1-5-1.100l-.8-4.200A5.500 5.500 0 0 1 7 6zm-.7 3v1.700H4.600v1.600h1.700V14h1.600v-1.700h1.700v-1.600H7.900V9H6.300zm9 .2a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zm2.700 2.300a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z'))
  };

  var $ = function (id) { return document.getElementById(id); };
  function fmt(sec) {
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  var UI = {
    ICONS: ICONS,
    fmt: fmt,
    game: null,
    modal: null,
    toastQueue: [],
    toastBusy: false,

    init: function (game) {
      this.game = game;
      var self = this;
      document.querySelectorAll('[data-ico]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', ICONS[el.getAttribute('data-ico')] || ''); });
      this._buildSettings();
      this._buildTrophies();
      function each(sel, fn) { document.querySelectorAll(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
      each('.open-settings', function () { SQ.Audio.unlock(); self.open('settings'); });
      each('.open-trophies', function () { SQ.Audio.unlock(); self.open('trophies'); });
      each('.close-modal', function () { self.close(); });
      each('.btn-fullscreen', function () { self.toggleFullscreen(); });
      $('btn-hard').addEventListener('click', function () { SQ.Audio.unlock(); game.setHardMode(!game.hardMode); SQ.Audio.play('uiOpen'); });
      $('btn-encore').addEventListener('click', function () {
        var b = this;
        SQ.Audio.unlock();
        if (!SQ.Meta.encoreUnlocked()) { SQ.Audio.play('locked'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
        game.setNgPlus(!SQ.Meta.data.ngPlus); SQ.Audio.play('uiOpen');
      });
      document.querySelectorAll('.modal-layer').forEach(function (l) {
        l.addEventListener('pointerdown', function (e) { if (e.target === l) self.close(); });
      });
      // HUD buttons must never keep keyboard focus, or Space would re-click them mid-jump
      document.querySelectorAll('#hud-root button').forEach(function (b) {
        b.tabIndex = -1; b.addEventListener('click', function () { b.blur(); });
      });
      if (!this.fullscreenAvailable()) document.querySelectorAll('.btn-fullscreen').forEach(function (b) { b.classList.add('hidden'); });
      ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
        document.addEventListener(ev, function () { document.body.classList.toggle('is-fullscreen', !!self._fsEl()); });
      });
      SQ.Meta.onAchievement = function (a) { self.toast(a); };
      this.refresh();
    },

    /* ---------------------------- Fullscreen ------------------------------ */
    _fsEl: function () { return document.fullscreenElement || document.webkitFullscreenElement || null; },
    fullscreenAvailable: function () {
      var el = document.documentElement;
      return !!((document.fullscreenEnabled || document.webkitFullscreenEnabled) && (el.requestFullscreen || el.webkitRequestFullscreen));
    },
    toggleFullscreen: function () {
      if (!this.fullscreenAvailable()) return false;
      try {
        var el = document.documentElement, r;
        if (this._fsEl()) r = (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
        if (r && r.catch) r.catch(function () {});
      } catch (e) { return false; }
      return true;
    },

    /* ------------------------------ Modals -------------------------------- */
    modalOpen: function () { return !!this.modal; },
    open: function (name) {
      if (this.game.mode === 'playing') this.game.pause();
      if (this.modal) $('modal-' + this.modal).classList.add('hidden');
      this.modal = name;
      if (name === 'trophies') this._refreshTrophies();
      if (name === 'settings') this._refreshSettings();
      $('modal-' + name).classList.remove('hidden');
      SQ.Audio.play('uiOpen');
      this.focusDefault();
    },
    close: function () {
      if (!this.modal) return false;
      $('modal-' + this.modal).classList.add('hidden');
      this.modal = null;
      SQ.Audio.play('ui');
      this.focusDefault();
      return true;
    },

    _buildSettings: function () {
      var S = SQ.Meta.data.settings, self = this;
      var rows = [['master', 'speaker', 'Master', 0, 1], ['bgm', 'note', 'Music', 0, 1], ['sfx', 'burst', 'Effects', 0, 1], ['sens', 'camera', 'Camera', 0.3, 2]];
      $('settings-rows').innerHTML = rows.map(function (r) {
        return '<label class="set-row"><span class="set-ico">' + ICONS[r[1]] + '</span>' +
          '<input type="range" id="set-' + r[0] + '" aria-label="' + r[2] + '" min="' + r[3] + '" max="' + r[4] + '" step="0.05"><output></output></label>';
      }).join('');
      rows.forEach(function (r) {
        var el = $('set-' + r[0]);
        el.addEventListener('input', function () {
          SQ.Audio.unlock();
          S[r[0]] = parseFloat(el.value);
          self._refreshSettings();
          self.game.applySettings();
          SQ.Meta.touchSettings();
        });
        el.addEventListener('change', function () { if (r[0] !== 'bgm') SQ.Audio.play('ui'); });
      });
      document.querySelectorAll('.quality-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          S.quality = b.getAttribute('data-q');
          self._refreshSettings(); self.game.applySettings(); SQ.Meta.touchSettings(); SQ.Audio.play('ui');
        });
      });
    },
    _refreshSettings: function () {
      var S = SQ.Meta.data.settings;
      ['master', 'bgm', 'sfx', 'sens'].forEach(function (k) {
        var el = $('set-' + k); el.value = S[k];
        el.style.setProperty('--fill', (100 * (S[k] - el.min) / (el.max - el.min)) + '%');
        el.nextElementSibling.textContent = Math.round(S[k] * 100);
      });
      document.querySelectorAll('.quality-btn').forEach(function (b) {
        var on = b.getAttribute('data-q') === S.quality;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      });
    },

    _buildTrophies: function () {
      $('trophy-grid').innerHTML = SQ.Meta.ACHIEVEMENTS.map(function (a) {
        return '<div class="trophy" data-ach="' + a.id + '"><span class="trophy-ico">' + ICONS[a.icon] + '</span><b>' + a.name + '</b></div>';
      }).join('');
    },
    _refreshTrophies: function () {
      var d = SQ.Meta.data;
      document.querySelectorAll('.trophy').forEach(function (t) { t.classList.toggle('got', !!d.ach[t.getAttribute('data-ach')]); });
      $('trophy-count').textContent = SQ.Meta.achievementList().length + '/' + SQ.Meta.ACHIEVEMENTS.length;
      $('trophy-golden').textContent = SQ.Meta.goldenTotal() + '/' + SQ.Meta.WORLDS.length * 3;
      $('trophy-secrets').textContent = SQ.Meta.secretTotal() + '/' + SQ.Meta.WORLDS.length;
      $('trophy-relics').textContent = SQ.Meta.relicTotal() + '/' + SQ.Meta.WORLDS.length;
    },

    /* ------------------------------ Toasts -------------------------------- */
    toast: function (a, quiet) { if (quiet) a.quiet = true; this.toastQueue.push(a); this._nextToast(); },
    _nextToast: function () {
      if (this.toastBusy || !this.toastQueue.length) return;
      this.toastBusy = true;
      var a = this.toastQueue.shift(), el = $('toast'), self = this;
      $('toast-ico').innerHTML = ICONS[a.icon];
      $('toast-name').textContent = a.name;
      el.classList.remove('hidden');
      void el.offsetWidth;
      el.classList.add('show');
      if (!a.quiet) SQ.Audio.play('achievement');
      window.setTimeout(function () {
        el.classList.remove('show');
        window.setTimeout(function () { el.classList.add('hidden'); self.toastBusy = false; self._nextToast(); }, 350);
      }, 2600);
    },

    // Full-width boss phase ribbon: horned emblem + lit pips, no words
    phaseBanner: function (phase) {
      var el = $('phase-banner');
      el.querySelectorAll('i').forEach(function (p, i) { p.classList.toggle('on', i < phase); });
      el.classList.remove('hidden', 'show'); void el.offsetWidth; el.classList.add('show');
      window.clearTimeout(this._phaseT);
      this._phaseT = window.setTimeout(function () { el.classList.add('hidden'); }, 1900);
    },
    // Stage-start ribbon for the Encore rule in play: big icon + two or three words
    encoreBanner: function (mut) {
      var el = $('encore-banner'), pill = $('hud-mut');
      window.clearTimeout(this._encT);
      el.classList.add('hidden');
      pill.classList.toggle('hidden', !mut.id);
      if (!mut.id) return;
      pill.innerHTML = ICONS[mut.icon];
      [el, pill].forEach(function (n) { n.style.setProperty('--m1', mut.color[0]); n.style.setProperty('--m2', mut.color[1]); });
      pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop');
      el.innerHTML = '<span>' + ICONS[mut.icon] + '</span><b>' + mut.name + '</b><span>' + ICONS.encore + '</span>';
      el.classList.remove('hidden', 'show'); void el.offsetWidth; el.classList.add('show');
      this._encT = window.setTimeout(function () { el.classList.add('hidden'); }, 3000);
    },
    flash: function (color) {
      var el = $('fx-flash');
      el.style.background = color; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
    },

    /* ------------------------- Cards & clear screen ----------------------- */
    refresh: function () {
      var M = SQ.Meta, d = M.data, enc = M.encoreOn();
      document.querySelectorAll('.stage-card').forEach(function (c) {
        var n = +c.getAttribute('data-world'), open = M.isUnlocked(n);
        c.classList.toggle('locked', !open);
        c.setAttribute('aria-disabled', !open);
        var md = c.querySelector('.card-medal');
        md.className = 'card-medal ' + ((enc ? d.ngMedals : d.medals)[n] || 'none');
        var mu = c.querySelector('.card-mut');
        mu.innerHTML = enc ? ICONS[SQ.Encore.LIST[n].icon] : '';
        mu.classList.toggle('done', d.ngTimes[n] !== undefined);
        var got = M.goldenCount(n), dots = '';
        for (var i = 0; i < 3; i++) dots += '<i class="' + (i < got ? 'on' : '') + '">' + ICONS.honey + '</i>';
        c.querySelector('.card-loot').innerHTML = dots + '<i class="' + (d.relics[n] ? 'on' : '') + '">' + ICONS.relic + '</i>';
        c.querySelector('.card-secret').classList.toggle('hidden', !M.hasSecret(n));
      });
      $('btn-hard').classList.toggle('on', !!d.hardMode);
      $('btn-hard').setAttribute('aria-pressed', !!d.hardMode);
      document.body.classList.toggle('hard-mode', !!d.hardMode);
      $('btn-encore').classList.toggle('locked', !M.encoreUnlocked());
      $('btn-encore').classList.toggle('on', enc);
      $('btn-encore').setAttribute('aria-pressed', enc);
      document.body.classList.toggle('encore-mode', enc);
    },

    showClear: function (sum) {
      var medal = $('clear-medal');
      medal.className = 'clear-medal ' + (sum.medal || 'none');
      $('clear-time').textContent = fmt(sum.time);
      $('clear-best').classList.toggle('hidden', !sum.newBest);
      $('clear-golden').textContent = sum.golden + '/3';
      $('clear-relic').textContent = sum.relic + '/1';
      $('clear-secret').classList.toggle('on', SQ.Meta.hasSecret(sum.world));
      // Next goal hint: which time earns the next medal up
      var T = SQ.Meta.MEDAL_TIMES[sum.world], next = sum.medal === 'gold' ? null : sum.medal === 'silver' ? 'gold' : sum.medal === 'bronze' ? 'silver' : 'bronze';
      $('clear-next').className = 'clear-next ' + (next || 'hidden');
      $('clear-next-time').textContent = next ? fmt(T[next]) : '';
      if (sum.medal) window.setTimeout(function () { SQ.Audio.play('medal'); }, 900);
    },

    /* ---------------------- Controller / keyboard focus ------------------- */
    _root: function () {
      if (this.modal) return $('modal-' + this.modal);
      var m = this.game.mode;
      return $(m === 'title' ? 'screen-title' : m === 'paused' ? 'screen-pause' : m === 'clear' ? 'screen-clear' : m === 'gameover' ? 'screen-gameover' : '');
    },
    _items: function () {
      var r = this._root();
      return r ? Array.prototype.filter.call(r.querySelectorAll('button, input'), function (b) { return b.offsetWidth > 0; }) : [];
    },
    focusDefault: function () {
      var its = this._items(), a = document.activeElement;
      if (a && a !== document.body && a.blur) a.blur();
      if (!its.length || !(document.body.classList.contains('pad-mode') || document.body.classList.contains('key-nav'))) return;
      var pref = its.filter(function (b) { return b.hasAttribute('data-default'); })[0];
      if (this.game.mode === 'title' && !this.modal) {     // newest unlocked world first
        its.forEach(function (b) { if (b.classList.contains('stage-card') && !b.classList.contains('locked')) pref = b; });
      }
      (pref || its[0]).focus();
    },
    navigate: function (dir) {
      var its = this._items(), cur = document.activeElement;
      document.body.classList.add('key-nav');
      if (!its.length) return;
      if (its.indexOf(cur) < 0) { this.focusDefault(); return; }
      if (cur.type === 'range' && (dir === 'left' || dir === 'right')) {
        cur.value = parseFloat(cur.value) + (dir === 'right' ? 0.05 : -0.05);
        cur.dispatchEvent(new Event('input', { bubbles: true })); cur.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
      var a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bd = 1e9;
      its.forEach(function (b) {
        if (b === cur) return;
        var r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay;
        var f = dir === 'left' ? -dx : dir === 'right' ? dx : dir === 'up' ? -dy : dy, s = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
        if (f < 6) return;
        var d = f + s * 2.2;
        if (d < bd) { bd = d; best = b; }
      });
      if (best) { best.focus(); SQ.Audio.play('ui'); }
    },
    confirm: function () {
      var its = this._items(), cur = document.activeElement;
      if (its.indexOf(cur) < 0) { document.body.classList.add('key-nav'); this.focusDefault(); return; }
      if (cur.type !== 'range') cur.click();
    },
    back: function () {
      if (this.close()) return;
      if (this.game.mode === 'paused') this.game.resume();
      else if (this.game.mode === 'clear' || this.game.mode === 'gameover') this.game.goTitle();
    }
  };

  SQ.UI = UI;
})();
