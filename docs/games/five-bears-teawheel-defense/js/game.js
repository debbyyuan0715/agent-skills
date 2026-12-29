/* game.js - state machine, input, persistence, PlayablesAdapter and the window.__game test hook

   window.__game (automation hook; every action goes through the same code as the UI):
     state    getState()  getLayout()  getMutator()
     run      startRun({difficulty,ng,seed,wave})  startNGPlus()  unlockNGPlus()  restart()  continueRun('secret'|'endless')
              jumpToWave(n)  startWave()  setSpeed(1|2|3)  pause()  resume()  stepForTest(seconds)  setDifficulty(id)
     wheel    spin()  setNextSpin([outer,middle,inner])  toggleAutoSpin()  giveCoins(n)
     bears    addBear(type, star, 'bench'|'grid'|{col,row})  placeBear(slot,col,row)  merge(idA,idB)  chooseEvolution(0|1)
     charms   offerDraft([ids])  chooseDraft(0..2)  skipDraft()  addRelic(id)
     combat   damageEnemy(id,n)  killAllEnemies()  setHouseHp(n)
     secrets  triggerSurprise('spirit'|'petals'|'koi'|'tortoise')  catchSpirit()  goldenTeapot() = next spin is a three-of-a-kind  pokeBear(id) (title, tea party)
              showTeaParty() = jump to the wave 21 curtain call   getNumbers() = on-screen damage numbers [{x,y,w,h,crit,boss}]
     menus    openSettings()  openAchievements()  openTeaHouse()  openCharms()  closeModal()  setVolume(key,0..1)  giveLeaves(n)  buyUpgrade(id)
     strategy reroll()  setFocus(bearId|null)  getPity() = {value,max,ready}  setPity(n)  getOdds()  getSynergies()  buyTalent(id)  getTalents()
              setAscension(0..10)  unlockAscension(n)  openAscension()  openSynergies()  setGlow(bool)  setShake(bool)
   getState().modal is null or 'evolve' | 'draft' | 'settings' | 'trophies' | 'teahouse' | 'charms' | 'ascend' | 'synergy'; an open modal freezes the battle.
   getState().surprise is the visitor on stage or null; .brew the bear kind enjoying a Fresh Brew; .teapots and .spirits count this run's finds. */
(function () {
  'use strict';
  const FB = window.FB, STEP = 1 / 60;

  /* ---------- YouTube Playables SDK adapter (no-op everywhere else) ---------- */
  class PlayablesAdapter {
    constructor() { this.yt = typeof window.ytgame === 'object' && window.ytgame ? window.ytgame : null; this.first = false; this.ready = false; }
    get detected() { return !!this.yt; }
    call(path, ...args) {
      try { let o = this.yt; const ks = path.split('.'), fn = ks.pop(); for (const k of ks) o = o && o[k]; if (o && typeof o[fn] === 'function') return o[fn](...args); } catch (e) { /* the host SDK must never break the game */ }
      return undefined;
    }
    firstFrame() { if (!this.first) { this.first = true; this.call('game.firstFrameReady'); } }
    gameReady() { if (!this.ready) { this.ready = true; this.call('game.gameReady'); } }
    audioEnabled() { const v = this.call('system.isAudioEnabled'); return v === undefined ? true : !!v; }
    onAudio(fn) { this.call('system.onAudioEnabledChange', fn); }
    onPause(fn) { this.call('system.onPause', fn); }
    onResume(fn) { this.call('system.onResume', fn); }
    score(value) { const r = this.call('engagement.sendScore', { value }); if (r && r.catch) r.catch(() => {}); }
    async load() {
      let raw = null;
      if (this.yt) { try { raw = await this.call('game.loadData'); } catch (e) { raw = null; } }
      if (!raw) { try { raw = window.localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; } }
      try { const o = raw ? JSON.parse(raw) : null; return o && typeof o === 'object' ? o : null; } catch (e) { return null; }
    }
    save(obj) {
      const raw = JSON.stringify(obj);
      if (this.yt) { const r = this.call('game.saveData', raw); if (r && r.catch) r.catch(() => {}); }
      try { window.localStorage.setItem(SAVE_KEY, raw); } catch (e) { /* storage may be blocked */ }
    }
  }
  const SAVE_KEY = 'fivebears_teawheel_v1';
  const freshSave = () => ({ v: 3, ascension: 0, ascUnlocked: 0, bestAsc: 0, ascWaves: {}, bestWave: 0, wins: 0, finale: 0, runs: 0, leaves: 0, muted: false, speed: 1, auto: false, autoSpin: false, difficulty: 'normal', ngUnlocked: false, achievements: [], meta: {}, settings: { master: 0.8, bgm: 0.6, sfx: 0.9, gfx: 'high', glow: true, shake: true }, run: null });

  /** Older saves simply lack the v3 fields (freshSave fills them in); this repairs anything malformed. */
  function migrate(f) {
    f.v = 3; const m = {}; for (const id in FB.META_UPGRADES) { const n = f.meta && f.meta[id] | 0; if (n > 0) m[id] = Math.min(n, FB.META_UPGRADES[id].max); } f.meta = m;
    f.ascUnlocked = FB.clamp(f.ascUnlocked | 0, 0, FB.MAX_ASCENSION); f.bestAsc = FB.clamp(f.bestAsc | 0, 0, FB.MAX_ASCENSION); f.ascension = FB.clamp(f.ascension | 0, 0, f.ngUnlocked ? Math.max(1, f.ascUnlocked) : 0); if (!f.ascWaves || Array.isArray(f.ascWaves)) f.ascWaves = {};
    if (f.settings.gfx === 'perf') f.settings.gfx = 'low'; else if (!FB.GFX_IDS.includes(f.settings.gfx)) f.settings.gfx = 'high'; f.settings.glow = f.settings.glow !== false; f.settings.shake = f.settings.shake !== false; return f;
  }

  class Game {
    constructor() {
      this.canvas = document.getElementById('game'); this.bg = document.getElementById('bg');
      // Without a real GPU, accelerated canvas is emulated and far slower than plain CPU rasterising.
      this.soft = FB.softwareGL;
      this.c = this.canvas.getContext('2d', { willReadFrequently: this.soft }); this.b = this.bg.getContext('2d', { willReadFrequently: this.soft }); this.skyEl = document.getElementById('sky'); this.sk = this.skyEl.getContext('2d', { alpha: false, willReadFrequently: this.soft }); this.skyT = 0; this.skyAt = -1e9; this.par = { x: 0, y: 0, tx: 0, ty: 0 }; FB.D.live.add(this.c);
      this.eco = this.soft; this.layers = new Map(); this.rn = 0; this.snap = null; // see lazy() and render()
      this.yt = new PlayablesAdapter(); this.audio = new FB.Audio(); this.music = new FB.Music(this.audio); this.save = freshSave(); this.focus = null; this.usingPad = false; this.autoSpin = false; this.spinT = 0; this.draftT = 0; this.earned = 0; this.lowFx = false; this.nav = new FB.Nav(this); this.menus = new FB.Menus(this); this.tips = new FB.Tips(this); this.isTouch = false;
      this.mode = 'title'; this.prevMode = 'prep'; this.speed = 1; this.auto = false; this.autoT = 0; this.sim = null;
      this.selected = null; this.drag = null; this.pressed = null; this.hoverKey = null; this.hoverCell = null; this.overlayT = 0; this.frames = 0; this.fps = 60; this.fpsN = 0; this.fpsT = 0; this.acc = 0; this.dropPoint = null; this.saveT = 0; this.poked = new Set(); this.hugT = 0;
      this.wheel = new FB.Wheel((ring, k, stop) => this.audio.play(stop ? 'stop' : 'tick', ring)); this.titleWheel = new FB.Wheel();
      this.view = new FB.View(this); this.ui = new FB.UI(this);
      this.ach = new FB.AchievementTracker([], (a) => { this.menus.toast(a); this.persist(); });
      this.quality = 1; this.slowFor = 0; this.ecoFor = 0;
      this.resize(); this.bindInput();
      this.yt.onPause(() => { this.hostPaused = true; this.pause(); this.audio.suspend(); });
      this.yt.onResume(() => { this.hostPaused = false; this.audio.unlock(); });
      this.audio.setSystem(this.yt.audioEnabled()); this.yt.onAudio((v) => this.audio.setSystem(!!v));
      this.boot();
      this.last = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    }
    async boot() {
      const d = await this.yt.load();
      if (d) { const f = freshSave(); for (const k in f) if (d[k] !== undefined && (f[k] === null || typeof d[k] === typeof f[k])) f[k] = k === 'settings' ? Object.assign(f[k], d[k]) : d[k]; if (!FB.DIFFICULTY[f.difficulty]) f.difficulty = 'normal'; this.save = migrate(f); }
      for (const k of ['master', 'bgm', 'sfx']) { const v = +this.save.settings[k]; this.audio.vol[k] = this.save.settings[k] = Number.isFinite(v) ? FB.clamp(v, 0, 1) : 0.7; } this.autoSpin = !!this.save.autoSpin; this.applyGfx();
      this.audio.setUser(!this.save.muted); this.speed = [1, 2, 3].includes(this.save.speed) ? this.save.speed : 1; this.auto = !!this.save.auto;
      this.ach.unlocked = new Set(this.save.achievements); this.loaded = true;
    }
    /** Highest ascension the player may pick; opens with the first wave-20 clear. */
    get ascMax() { return this.save.ngUnlocked ? FB.clamp(this.save.ascUnlocked, 1, FB.MAX_ASCENSION) : 0; }
    setAscension(n) { n = FB.clamp(n | 0, 0, this.ascMax); this.save.ascension = n; this.audio.play('lantern', n); this.persist(); return n; }
    /** What is underneath a pause overlay. */
    get baseMode() { return this.mode === 'paused' ? this.prevMode : this.mode; }

    get live() { return this.mode === 'prep' || this.mode === 'battle'; }

    /** Button row under a pause, victory, finale or defeat card. */
    get overlayBtns() {
      const L = this.layout, s = this.sim; if (this.mode !== 'victory' && this.mode !== 'defeat') return L.overlayButtons;
      if (this.mode === 'defeat') return L.row(['main', 'teahouse', 'home']);
      return s && s.final ? L.row(['endless', 'ng', 'home'], L.H - L.btnSize - (L.portrait ? 40 : 24) * L.s) : L.row(['secret', 'endless', 'ng', 'home']);
    }

    /* ---------- settings ---------- */
    applyGfx() {
      const F = FB.QUALITY[this.save.settings.gfx] || FB.QUALITY.high, fresh = F !== FB.fx; FB.fx = F; this.lowFx = F.id === 'low'; FB.MAX_P = F.maxP; const l = this.view.fx.list; if (l.length > F.maxP) l.splice(0, l.length - F.maxP);
      const G = FB.glow; G.on = this.save.settings.glow !== false; G.buf = F.bloom > 0; G.k = F.bloom; G.low = F.id !== 'high' || this.soft;
      if (fresh) { this.quality = 1; this.slowFor = this.ecoFor = 0; this.eco = this.soft || this.lowFx; this.layers.clear(); this.view.clearTrails(); } this.snap = null; if (this.layout && !this.resize() && fresh) this.paintBg();
    }
    setGfx(id) { if (!FB.QUALITY[id]) return false; this.save.settings.gfx = id; this.applyGfx(); this.persist(); return id; }
    setVolume(k, v) { this.save.settings[k] = FB.clamp(v, 0, 1); this.audio.unlock(); this.audio.setVol(k, this.save.settings[k]); }
    fullscreen() { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) { /* not allowed inside some hosts */ } }

    /* ---------- layout ---------- */
    resize() {
      const W = Math.max(240, window.innerWidth), H = Math.max(240, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, this.soft ? FB.fx.softDpr : FB.fx.dpr) * this.quality, bench = this.sim ? this.sim.benchSize : FB.BENCH_SIZE;
      if (this.layout && this.layout.W === W && this.layout.H === H && this.dpr === dpr && this.benchN === bench) return false; // spurious resize must not cancel a drag
      this.dpr = dpr;
      for (const k of [this.canvas, this.bg]) { k.width = Math.round(W * this.dpr); k.height = Math.round(H * this.dpr); k.style.width = W + 'px'; k.style.height = H + 'px'; }
      const moved = !this.layout || this.layout.W !== W || this.layout.H !== H;
      this.benchN = bench; FB.D.dpr = dpr; FB.D.dropPanels(); this.layers.clear(); this.snap = null; FB.glow.resize(W, H); this.layout = FB.computeLayout(W, H, bench); this.ui.logo = null; this.menus.layout();
      if (moved) { this.drag = null; this.hoverCell = null; this.view.fx.list.length = 0; } // a pure resolution change keeps the drag alive
      this.paintBg(); return true;
    }
    paintBg() {
      const c = this.b; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.mode === 'title') FB.paintTitle(c, this.layout); else { FB.paintCourtyard(c, this.layout); this.ui.paintStatic(c); }
      const e = this.skyEl, r = this.layout.sky, on = FB.fx.sky > 0; e.style.display = on ? 'block' : 'none'; if (!on) return; // the strip behind the horizon, drawn at the resolution of its (soft) layers
      const q = (this.skyQ = this.layout.skyQ); e.width = Math.ceil(r.w * q); e.height = Math.ceil(r.h * q); e.style.left = r.x + 'px'; e.style.top = r.y + 'px'; e.style.width = r.w + 'px'; e.style.height = r.h + 'px'; this.skyAt = -1e9; this.drawSky(0);
    }
    /** Repaints the living sky a few dozen times a second; nothing in it moves fast enough to need more. */
    drawSky(dt) {
      const P = this.par; this.skyT += dt; P.x = FB.damp(P.x, P.tx, 3.2, dt); P.y = FB.damp(P.y, P.ty, 3.2, dt); if (!FB.fx.sky) return; const gap = FB.fx.sky * (this.soft && this.mode === 'title' ? 4 : this.eco ? 2 : 1); if ((this.skyAt += dt * 1000) < gap - 4 && this.skyAt >= 0) return; this.skyAt = 0;
      const c = this.sk; c.setTransform(this.skyQ, 0, 0, this.skyQ, 0, 0); FB.sky.draw(c, this.skyT, P.x, P.y, FB.fx);
    }

    /* ---------- run lifecycle ---------- */
    startRun(o, snap) {
      o = o || {};
      this.menus.stack.length = 0; this.sim = new FB.Sim({ difficulty: (snap && snap.diff) || o.difficulty || this.save.difficulty, ng: snap ? snap.ng : o.ng, asc: snap ? snap.asc : o.asc, wave: o.wave, seed: o.seed, meta: this.save.meta });
      if (snap) this.sim.restore(snap);
      this.resize(); this.view.reset(); this.view.attach(this.sim); this.ach.attach(this.sim); this.wheel.spin = null; this.wheel.preview = null; this.wheel.setRings(this.sim.rings, []); this.earned = 0; this.draftT = 0.2;
      if (this.sim.mutator && !(snap && snap.draft)) this.view.mut = { m: this.sim.mutator, t: 0 };
      const bus = this.sim.bus;
      bus.on('waveClear', (d) => { if (this.sim.outcome) return; this.setMode('prep'); this.draftT = 1.1; this.autoT = FB.ECON.autoStartSec; this.save.bestWave = Math.max(this.save.bestWave, d.wave); this.noteAscension(d.wave); this.persist(true); });
      bus.on('victory', ({ final }) => { if (final) this.save.finale++; else this.save.wins++; this.save.ngUnlocked = true; this.endRun('victory'); });
      bus.on('defeat', () => this.endRun('defeat'));
      for (const e of ['spinEnd', 'place', 'merge', 'sell', 'evolve']) bus.on(e, () => { if (this.mode === 'prep') this.saveT = 0.6; });
      this.wheel.spin = null; this.wheel.result = null; this.wheel.idle = true; this.wheel.glow = 0;
      this.selected = null; this.drag = null; this.acc = 0; this.autoT = FB.ECON.autoStartSec; this.ui.shown.coins = this.sim.coins; this.ui.shown.hp = this.sim.houseHp;
      if (!snap) this.save.runs++;
      this.setMode('prep'); this.persist(true);
    }
    noteAscension(wave) { const n = this.sim.asc, S = this.save; if (n) S.ascWaves[n] = Math.max(S.ascWaves[n] | 0, wave); }
    endRun(mode) {
      const s = this.sim; if (mode === 'victory') { this.noteAscension(s.wave); if (!s.final) { this.save.bestAsc = Math.max(this.save.bestAsc, s.asc); this.save.ascUnlocked = Math.max(this.save.ascUnlocked, Math.min(FB.MAX_ASCENSION, s.asc + 1)); } }
      this.selected = null; this.drag = null; this.wheel.spin = null;
      this.earned = s.teaLeaves - s.banked; s.banked = s.teaLeaves; this.save.leaves += this.earned; this.menus.stack.length = 0; if (mode === 'victory') this.save.bestWave = Math.max(this.save.bestWave, s.wave);
      // after wave 20 the door to the secret stage stays open even if the player leaves now
      if (mode === 'victory' && !s.final) { const q = s.snapshot(); q.wave = FB.SECRET_WAVE; q.hp = Math.min(s.houseMaxHp, q.hp + 5); this.save.run = q; } else this.save.run = null;
      this.setMode(mode); this.audio.play(mode); this.persist();
      this.yt.score((mode === 'victory' ? s.wave : s.wave - 1) * 1000 + s.houseHp * 10 + s.stats.kills);
    }
    /** From the victory card: 'secret' or 'endless'. */
    continueRun(kind) {
      const s = this.sim; if (!s || this.mode !== 'victory' || !s.continueRun(kind)) return false; this.audio.play('click'); this.draftT = 0.5; this.autoT = FB.ECON.autoStartSec; this.setMode('prep'); this.persist(true); return true;
    }
    setMode(m) {
      const wasTitle = this.mode === 'title'; if (m === 'paused') this.prevMode = this.mode;
      this.mode = m; this.overlayT = 0; this.hoverKey = null; this.pressed = null; this.tips.reset();
      this.focus = null; if (this.usingPad) this.nav.focusFirst(); if (m === 'victory') { this.view.confetti(60, this.layout.W / 2, this.layout.H * 0.3); this.view.shake = 0; }
      if (m === 'victory' && this.sim.final) { this.ui.toastN = null; this.view.pot = null; this.poked.clear(); for (const id of FB.BEAR_IDS) Object.assign(this.ui.titleAnims[id], { bowed: false, expr: null, party: 0 }); }
      if (wasTitle !== (m === 'title')) { this.view.fx.list.length = 0; this.paintBg(); }
    }
    /** Checkpoint is always a prep-phase state, so leaving mid-battle resumes at the start of that wave. */
    persist(checkpoint) {
      const s = this.save; s.achievements = [...this.ach.unlocked]; s.muted = !this.audio.user; s.speed = this.speed; s.auto = this.auto; s.autoSpin = this.autoSpin;
      if (checkpoint && this.sim && !this.sim.outcome && !this.sim.inBattle) s.run = this.sim.snapshot();
      if (this.loaded) this.yt.save(s);
    }
    toTitle() { this.persist(this.baseMode === 'prep'); this.sim = null; this.selected = null; this.drag = null; this.menus.stack.length = 0; this.resize(); this.view.reset(); this.setMode('title'); }

    /* ---------- player actions (shared by mouse, touch, keyboard and gamepad) ---------- */
    act(name, arg) {
      const m = this.mode, live = m === 'prep' || m === 'battle';
      switch (name) {
        case 'play': if (m === 'title') { this.audio.play('click'); this.startRun(); } return true;
        case 'ng': if (this.save.ngUnlocked && (m === 'title' || m === 'victory')) { this.audio.play('click'); this.startRun({ ng: true, asc: Math.min(this.ascMax, this.save.ascension) }); return true; } return false;
        case 'diff': this.save.difficulty = FB.DIFF_IDS[arg] || 'normal'; this.audio.play('click'); this.persist(); return true;
        case 'autoSpin': if (!live) return false; this.autoSpin = !this.autoSpin; this.spinT = 0; this.audio.play('click'); this.persist(); return true;
        case 'settings': case 'trophies': case 'teahouse': case 'ascend': this.menus.open(name); return true;
        case 'synergy': if (live) this.menus.open('synergy'); return live;
        case 'reroll': return live && this.reroll();
        case 'focus': return live && !this.menus.top && this.setFocus(FB.BEAR_IDS[arg]);
        case 'focusNext': { if (!live || this.menus.top) return false; const l = [...FB.BEAR_IDS, null], i = l.indexOf(this.sim.focusBear); return this.setFocus(l[(i + 1) % l.length]); }
        case 'charms': if (live) this.menus.open('charms'); return live;
        case 'spirit': return live && !this.menus.top && !!this.sim && this.sim.catchSpirit();
        case 'secret': case 'endless': return this.continueRun(name);
        case 'continue': if (m === 'title' && this.save.run) { this.audio.play('click'); this.startRun({}, this.save.run); } return true;
        case 'spin': return live && this.spin();
        case 'start': return m === 'prep' && this.startWave();
        case 'speed': return this.setSpeed(arg);
        case 'auto': this.auto = !this.auto; this.autoT = FB.ECON.autoStartSec; this.audio.play('click'); this.persist(); return true;
        case 'mute': this.audio.setUser(!this.audio.user); this.audio.play('click'); this.persist(); return true;
        case 'pause': return m === 'paused' ? this.resume() : this.pause();
        case 'restart': { this.audio.play('click'); const s = this.sim; this.startRun(s ? { ng: s.ng, difficulty: s.difficulty, asc: s.asc } : {}); return true; }
        case 'home': this.audio.play('click'); this.toTitle(); return true;
        case 'sell': { const id = arg || this.selected; if (!live || !id) return false; this.selected = null; return this.sim.sell(id); }
      }
      return false;
    }
    spin() {
      const s = this.sim;
      if (!s || this.menus.top || this.wheel.spinning || !(this.mode === 'prep' || this.mode === 'battle')) return false;
      const r = s.beginSpin(); if (!r) { this.audio.play('deny'); return false; }
      this.audio.play('spin'); this.wheel.start(r, () => { const o = s.settleSpin(); if (o && o.matches >= 2) this.celebrate(o); });
      return true;
    }
    /** Smart reroll: keeps the useful rings of the last spin and spins the others again. */
    reroll() {
      const s = this.sim; if (!s || this.menus.top || this.wheel.spinning || !this.live) return false;
      const r = s.beginReroll(); if (!r) { this.audio.play('deny'); return false; }
      this.audio.play('reroll'); this.wheel.start(r.result, () => { const o = s.settleSpin(); if (o && o.matches >= 2) this.celebrate(o); }, r.keep); return true;
    }
    setFocus(id) { const s = this.sim; if (!s || !s.setFocus(id)) return false; this.audio.play('focus', s.focusBear ? FB.BEAR_IDS.indexOf(s.focusBear) : -1); if (this.mode === 'prep') this.saveT = 0.6; return true; }
    celebrate(o) {
      const w = this.layout.wheel, fx = this.view.fx, big = o.matches >= 3;
      this.audio.play('jackpot', o.matches);
      fx.add({ kind: 'glow', x: w.x, y: w.y, size: w.r * 1.7, life: 0.9, a: 0.9, ui: true }); fx.add({ kind: 'ring', x: w.x, y: w.y, r0: w.r * 0.4, size: w.r * 1.5, col: '#ffe04a', life: 0.6, lw: 12, ui: true });
      fx.burst('star', w.x, w.y, big ? 26 : 13, big ? 420 : 300, { ui: true, size: 11 * this.layout.s, life: 1, drag: 1.8 });
      this.view.confetti(big ? 48 : 16, w.x, w.y); FB.burstOfLight(this.view, w.x, w.y + w.r * 0.2, big ? 3 : 2, { col: o.lucky ? '#ffb347' : '#7dffd0', k: 0.9 }); if (big) this.view.stop(0.05); if (o.lucky) fx.text(w.x, w.y - w.r * 0.62, 'LUCKY SPIN!', '#fff3b0', w.r * 0.24, { ui: true, life: 1.5, vy: -20, g: 8, edge: '#8a3a08' }); fx.text(w.x, w.y + w.r * 0.52, big ? '★ ★ ★' : '★ ★', '#ffe04a', w.r * 0.34, { ui: true, life: 1.3, vy: -26, g: 10, edge: '#8a3a08' });
      if (big) this.view.shake = 7;
    }
    /** Bears on the title and at the tea party love to be poked; greeting all five starts a group hug. */
    poke(x, y) { const l = this.mode === 'title' || (this.mode === 'victory' && this.sim.final) ? this.ui.spots : [], b = l.slice().reverse().find((q) => Math.hypot(x - q.x, y - q.y) < q.r); return b ? this.pokeBear(b.id) : false; }
    pokeBear(id) {
      const b = this.ui.spots.find((q) => q.id === id), s = this.layout.s, fx = this.view.fx; if (!b || !(this.mode === 'title' || this.mode === 'victory')) return false;
      FB.Anim.party(b.a, 0.9); FB.Anim.squash(b.a, -5); this.audio.play('giggle'); fx.burst('heart', b.x, b.y - b.r * 0.8, 5, 90 * s, { ui: true, size: 8 * s, g: -70, life: 1 }); this.poked.add(id);
      if (this.poked.size === 5) { this.poked.clear(); this.hugT = 8; this.audio.play('cheers'); for (const q of this.ui.spots) FB.Anim.party(q.a, 3, Math.random() * 0.3); this.view.confetti(70, this.layout.W / 2, this.layout.H * 0.35); FB.petalGust(this.view, 40); fx.text(this.layout.W / 2, this.layout.H * (this.layout.portrait ? 0.3 : 0.2), 'FAMILY HUG!', '#ffe45a', 38 * s, { ui: true, life: 2.4, vy: -16, g: 0, edge: '#7a2f08' }); }
      return true;
    }
    startWave() { if (this.mode !== 'prep' || !this.sim || this.menus.top || this.sim.draft || this.sim.evoQueue.length) return false; this.persist(true); if (!this.sim.startWave()) return false; this.setMode('battle'); return true; }
    setSpeed(n) { n = n | 0; if (![1, 2, 3].includes(n)) return false; this.speed = n; this.audio.play('click'); this.persist(); return true; }
    pause() { if (this.mode !== 'prep' && this.mode !== 'battle') return false; this.drag = null; this.setMode('paused'); this.persist(this.prevMode === 'prep'); return true; }
    resume() { if (this.mode !== 'paused') return false; this.mode = this.prevMode; this.overlayT = 0; this.hoverKey = null; this.tips.reset(); this.audio.play('click'); return true; }

    /* ---------- input ---------- */
    bindInput() {
      const cv = this.canvas, pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener('pointerdown', (e) => { if (e.button > 0 || (this.pid != null && this.pid !== e.pointerId)) return; e.preventDefault(); this.pid = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* synthetic events */ } this.usingPad = false; this.focus = null; this.audio.unlock(); this.down(...pos(e), e.pointerType === 'touch'); });
      cv.addEventListener('pointermove', (e) => { if (this.pid != null && this.pid !== e.pointerId) return; this.move(...pos(e), e.pointerType === 'touch'); });
      const up = (cancel) => (e) => { if (this.pid !== e.pointerId) return; this.pid = null; this.up(...pos(e), cancel); if (e.pointerType === 'touch') this.hoverKey = null; };
      cv.addEventListener('pointerup', up(false)); cv.addEventListener('pointercancel', up(true));
      cv.addEventListener('contextmenu', (e) => { e.preventDefault(); this.selected = null; });
      window.addEventListener('resize', () => this.resize());
      window.addEventListener('blur', () => { this.drag = null; this.pressed = null; });
      document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.mode === 'battle') this.pause(); this.audio.suspend(); } else if (this.audio.ctx && !this.hostPaused) this.audio.unlock(); });
      window.addEventListener('keydown', (e) => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; this.audio.unlock();
        const k = e.code, over = this.mode === 'victory' || this.mode === 'defeat', M = this.menus, num = /^(Digit|Numpad)[1-9]$/.test(k) ? +k.slice(-1) : 0;
        if (k === 'F11') { e.preventDefault(); return this.fullscreen(); }
        if (/^Arrow/.test(k)) { e.preventDefault(); const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; return this.nav.move(d[0], d[1]); }
        if ((k === 'Enter' || k === 'Space') && this.usingPad && this.focus && (k === 'Enter' || M.top || !this.live)) { e.preventDefault(); return this.nav.activate(); }
        if (M.top) { // number keys pick a card
          if (k === 'Space' || k === 'Enter') { e.preventDefault(); if (!['draft', 'evolve'].includes(M.kind)) M.back(); } else if (k === 'Escape') M.back(); else if (num && M.kind === 'draft') M.press('draft' + (num - 1)); else if (num && M.kind === 'evolve') M.press('evo' + (num - 1)); else if (k === 'KeyR' && M.kind === 'draft') M.press('reroll'); return;
        }
        if (k === 'Space' || k === 'Enter') { e.preventDefault(); if (this.mode === 'title') this.act('play'); else if (this.mode === 'paused') this.resume(); else if (over) { if (this.overlayT > 0.8) this.press('o_' + Object.keys(this.overlayBtns)[0]); } else this.act(k === 'Space' ? 'spin' : 'start'); }
        else if (num >= 1 && num <= 3) { if (this.mode === 'title') this.act('diff', num - 1); else this.act('speed', num); }
        else if (k === 'Escape' && this.selected && this.mode !== 'paused') this.selected = null;
        else if (k === 'Escape' || k === 'KeyP') { if (this.mode !== 'title' && !over) this.act('pause'); }
        else if (k === 'KeyM') this.act('mute');
        else if (k === 'KeyA') this.act('autoSpin');
        else if (k === 'KeyR') this.act('reroll');
        else if (k === 'KeyF') this.act('focusNext');
        else if (k === 'KeyC') this.act('charms');
        else if (k === 'KeyT') this.act('spirit');
        else if (k === 'KeyO') { if (this.mode === 'title' || this.mode === 'paused') this.act('settings'); }
        else if (k === 'KeyX' || k === 'Delete') this.act('sell');
      });
    }
    /** Every pressable thing on screen right now, as [{key, x, y, w, h}]. Shared by pointer hit tests and focus navigation. */
    buttons() {
      const L = this.layout, m = this.mode, l = [], add = (key, r) => { if (r) l.push({ key, x: r.x, y: r.y, w: r.w, h: r.h }); };
      if (this.menus.top) { for (const b of this.menus.btns) add('m_' + b.key, b); return l; }
      if (m === 'title') { add('play', L.playButton); if (this.save.run) add('continue', L.continueButton); if (this.save.ngUnlocked) add('ng', L.ngButton); L.diffButtons.forEach((r, i) => add('diff' + i, r)); ['teahouse', 'trophies', 'settings'].forEach((k, i) => add(k, L.titleIcons[L.portrait ? i : 2 - i])); add('ascend', L.titleIcons[3]); add('titleMute', L.titleMute); return l; }
      if (!this.live) { const O = this.overlayBtns; for (const k in O) add('o_' + k, O[k]); return l; }
      add('spin', L.spinButton); add('autoSpin', L.autoSpinButton); add('start', L.startWaveButton); add('auto', L.autoButton); add('pause', L.pauseButton); add('mute', L.muteButton); add('reroll', L.rerollButton); L.focusButtons.forEach((r, i) => add('focus' + i, r));
      L.speedButtons.forEach((r, i) => add('speed' + i, r)); L.benchSlots.forEach((r, i) => add('bench' + i, r)); add('sell', L.sellButton); if (this.sim && this.sim.relics.length) add('charms', L.charmStrip); add('synergy', L.synStrip);
      const ev = this.sim && this.sim.event; if (ev && ev.kind === 'spirit') { const p = FB.spiritAt(this.sim, L), r = L.u * 0.5; add('spirit', { x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 }); } return l;
    }
    /** Name of the interactive element at a point. */
    hit(x, y) {
      const L = this.layout, b = this.buttons().find((r) => FB.inRect(r, x, y, 2)); if (b) return b.key;
      return !this.menus.top && this.live && Math.hypot(x - L.wheel.x, y - L.wheel.y) < L.wheel.r * 0.3 ? 'spin' : null;
    }
    cellAt(x, y) { const q = this.layout.cells.find((r) => FB.inRect(r, x, y)); return q ? { col: q.col, row: q.row } : null; }
    bearAt(x, y) {
      const k = this.hit(x, y); if (k && k.startsWith('bench')) return this.sim.bench[+k.slice(5)]; if (k) return null;
      const q = this.cellAt(x, y); if (q && this.sim.at(q.col, q.row)) return this.sim.at(q.col, q.row);
      if (q && this.selected) return null; // an empty tile is a destination while something is selected
      const below = this.cellAt(x, y + this.layout.u * 0.45); // heads poke into the tile above
      return below ? this.sim.at(below.col, below.row) : null;
    }
    down(x, y, touch) {
      const k = this.hit(x, y), live = this.live && !this.menus.top; this.isTouch = !!touch; this.move(x, y, touch);
      if (k && k.startsWith('m_sl_')) { this.menus.drag = k.slice(2); this.menus.slide(this.menus.drag, x); }
      this.pressed = k && !k.startsWith('bench') ? k : null;
      if (k === 'spirit') { this.pressed = null; this.act('spirit'); return; } // it moves, so touching it is enough
      if (!live) { if (!k && !this.menus.top) this.poke(x, y); return; }
      const b = this.bearAt(x, y);
      this.downAt = { x, y };
      if (b && !this.view.hidden.has(b.id)) this.drag = { bear: b, x, y, sx: x, sy: y, moved: false, lift: touch ? 34 * this.layout.s : 0 };
    }
    move(x, y, touch) {
      this.tips.x = x; this.tips.y = y; this.tips.mute = false; this.isTouch = !!touch; if (!touch) { this.par.tx = FB.clamp((x / this.layout.W) * 2 - 1, -1, 1); this.par.ty = FB.clamp((y / this.layout.H) * 2 - 1, -1, 1); }
      if (this.menus.drag) { this.menus.slide(this.menus.drag, x); return; }
      const d = this.drag;
      if (d) {
        if (!d.moved && Math.hypot(x - d.sx, y - d.sy) > (touch ? 9 : 5)) { d.moved = true; this.selected = null; this.audio.play('pick'); FB.Anim.express(this.view.anim(d.bear), 'happy', 30); }
        d.x = x; d.y = y - d.lift; // on touch the bear floats above the finger so it stays visible
      }
      const ty = d && d.moved ? y - d.lift : y; let k = this.hit(x, y); if (d && d.moved && !k) k = this.hit(x, ty);
      this.hoverKey = k; this.hoverCell = this.sim && !(k && this.hit(x, ty)) ? this.cellAt(x, ty) : null;
      this.canvas.style.cursor = d && d.moved ? 'grabbing' : k && !(k === 'sell' && !this.selected) ? 'pointer' : this.live && !this.menus.top && (this.bearAt(x, y) || (this.selected && this.hoverCell)) ? 'pointer' : 'default';
    }
    up(x, y, cancel) {
      if (this.menus.drag) { this.menus.drag = null; this.pressed = null; this.audio.play('coin'); this.persist(); return; }
      const d = this.drag, k = this.hit(x, y), was = this.pressed; this.drag = null; this.pressed = null;
      if (d) FB.Anim.express(this.view.anim(d.bear), null, 0);
      if (cancel) return;
      if (d && d.moved) { if (this.sim) this.dropBear(d, x, y); this.hoverCell = null; return; }
      if (was && was === k) return this.press(k);
      if (this.live && !this.menus.top && !was) this.clickBoard(x, y, d && d.bear);
    }
    press(k) {
      if (k.startsWith('m_')) return this.menus.press(k.slice(2));
      if (k === 'titleMute') return this.act('mute'); if (k.startsWith('diff')) return this.act('diff', +k.slice(4)); if (k.startsWith('focus')) return this.act('focus', +k.slice(5));
      if (k.startsWith('o_') && k !== 'o_main') return this.act(k.slice(2));
      if (k === 'o_main') return this.mode === 'paused' ? this.resume() : this.act('restart');
      if (k.startsWith('speed')) return this.act('speed', +k.slice(5) + 1);
      if (k === 'start' && this.mode !== 'prep') return false;
      return this.act(k);
    }
    dropBear(d, x, y) {
      const s = this.sim, b = d.bear; if (!s.find(b.id)) return;
      const k = this.hit(x, y) || this.hit(x, d.y); this.dropPoint = { x: d.x, y: d.y + this.layout.u * 0.36 };
      let ok = false;
      if (k === 'sell') ok = s.sell(b.id); else if (k && k.startsWith('bench')) ok = s.moveToBench(b.id, +k.slice(5));
      else { const q = this.cellAt(x, d.y) || this.cellAt(x, y); if (q) ok = s.moveToCell(b.id, q.col, q.row); }
      this.dropPoint = null; if (!ok) FB.Anim.squash(this.view.anim(b), -3);
    }
    clickBoard(x, y, b) {
      const s = this.sim, sel = this.selected ? s.find(this.selected) : null, k = this.hit(x, y);
      if (sel && b && b !== sel && s.canMerge(sel, b)) { s.merge(sel.id, b.id); this.selected = null; return; }
      if (b) { this.selected = sel === b ? null : b.id; this.audio.play('pick'); const a = this.view.anim(b); FB.Anim.hop(a, 110); FB.Anim.express(a, 'happy', 0.6); return; }
      if (sel) { let ok = false; if (k && k.startsWith('bench')) ok = s.moveToBench(sel.id, +k.slice(5)); else { const q = this.cellAt(x, y); if (q) ok = s.moveToCell(sel.id, q.col, q.row); } void ok; this.selected = null; }
    }

    /* ---------- frame ---------- */
    /** Advance everything by real seconds dt. rate = battle speed multiplier. */
    update(dt, rate) {
      this.ui.update(dt); this.menus.update(dt); this.tips.update(dt); this.wheel.focusSym = this.sim ? this.sim.focusBear : null; if (this.hugT > 0) this.hugT -= dt; const tw = this.sim && this.sim.twist; this.wheel.speed = (tw && tw.wheel) || 1; this.music.setMood(this.mode === 'title' ? 'title' : this.mode === 'victory' ? 'finale' : this.mode === 'battle' ? (this.sim.boss ? 'boss' : 'battle') : this.mode === 'paused' ? this.music.mood || 'calm' : 'calm');
      if (this.mode === 'title') { this.titleWheel.update(dt); this.view.update(dt, dt); return; }
      this.overlayT += dt;
      if (this.mode === 'paused') return;
      if (this.live && !this.menus.top) { // choices waiting for the player open as soon as the animation before them has been seen
        const s = this.sim; if (s.evoQueue.length) { const b = s.find(s.evoQueue[0]); if (!b || b.evo) s.evoQueue.shift(); else if (!this.view.anim(b).mergeHide && (this.evoT = (this.evoT || 0) + dt) > 0.4) { this.evoT = 0; this.drag = null; this.selected = null; this.menus.open('evolve', { id: b.id, bear: b.bear }); } }
        else if (s.draft && this.mode === 'prep' && !this.wheel.spinning && !(this.drag && this.drag.moved) && (this.draftT -= dt) <= 0) { this.drag = null; this.selected = null; this.menus.open('draft'); }
      }
      if (this.menus.top) { this.wheel.update(dt); this.view.update(dt, dt); return; }
      const live = this.mode === 'prep' || this.mode === 'battle', sp = this.mode === 'battle' ? rate : 1;
      if (live) {
        this.wheel.update(dt * (1 + (rate - 1) * 0.35));
        if (this.mode === 'battle') { this.acc += dt * sp; let n = 0; while (this.acc >= STEP && n++ < 24 && this.mode === 'battle') { this.acc -= STEP; this.sim.step(STEP); } if (n >= 24) this.acc = 0; }
        else if (this.auto && this.sim.grid.size && !this.sim.draft && !this.wheel.spinning && !this.drag && (this.autoT -= dt) <= 0) this.startWave();
        if (this.autoSpin && !this.wheel.spinning && !this.drag && (this.spinT -= dt) <= 0) { this.spinT = 0.35; if (this.sim.canSpin()) this.spin(); }
        if (this.saveT > 0 && (this.saveT -= dt) <= 0 && this.mode === 'prep' && !this.sim.pending) this.persist(true);
      } else this.wheel.update(dt);
      this.view.update(dt, dt * sp);
    }
    render() {
      const c = this.c, L = this.layout, M = this.menus, S = this.snap, id = M.still ? M.kind + M.stack.length + this.mode : ''; this.rn++;
      if (S && id && S.id === id) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'copy'; c.drawImage(S.k, 0, 0); c.globalCompositeOperation = 'source-over'; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); return this.renderTop(c); }
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, L.W, L.H);
      if (this.mode === 'title') this.ui.drawTitle(c);
      else { this.view.drawWorld(c); this.ui.draw(c); if (this.mode === 'paused' || this.mode === 'victory' || this.mode === 'defeat') this.ui.overlay(c); }
      M.drawBase(c);
      if (id) { const k = S && S.k.width === this.canvas.width && S.k.height === this.canvas.height ? S.k : FB.D.canvas(this.canvas.width, this.canvas.height), n = k.getContext('2d'); n.globalCompositeOperation = 'copy'; n.drawImage(this.canvas, 0, 0); this.snap = { k, id }; } else if (S && !M.top) this.snap = null;
      this.renderTop(c);
    }
    /**
     * Economy mode (software canvas, performance setting, or a device that cannot keep up): slow-moving art is painted into its own layer
     * every n-th frame and copied in between. phase staggers the repaints; (ax, ay) is the anchor the layer moves with.
     */
    lazy(c, id, n, phase, ax, ay, box, paint, own) {
      if (!this.eco) { if (!own) return paint(c); n = 1; } // own: the painter needs a layer to itself (lantern rims), repainted every frame when we can afford it
      const d = this.dpr, X = Math.round(ax * d), Y = Math.round(ay * d), l = Math.ceil(box[0] * d), t = Math.ceil(box[1] * d), w = l + Math.ceil(box[2] * d), h = t + Math.ceil(box[3] * d); let q = this.layers.get(id);
      if (!q || q.k.width !== w || q.k.height !== h) { if (this.layers.size > 70) for (const [k, v] of this.layers) if (this.rn - v.used > 90) this.layers.delete(k); q = { k: FB.D.canvas(w, h), at: -1 }; q.c = q.k.getContext('2d'); FB.D.live.add(q.c); this.layers.set(id, q); }
      if (q.at < 0 || this.rn - q.used > 1 || (this.rn + phase) % n === 0) { const z = q.c; z.setTransform(1, 0, 0, 1, 0, 0); z.globalAlpha = 1; z.clearRect(0, 0, w, h); z.setTransform(d, 0, 0, d, l - ax * d, t - ay * d); paint(z); q.at = this.rn; }
      q.used = this.rn; c.drawImage(q.k, (X - l) / d, (Y - t) / d, w / d, h / d);
    }
    renderTop(c) {
      this.menus.draw(c); FB.glow.flush(c, 0.8); this.menus.drawToast(c); this.nav.draw(c); this.tips.draw(c);
    }
    loop(now) {
      const raw = (now - this.last) / 1000; this.last = now;
      const dt = Math.min(0.1, Math.max(0, raw));
      this.fpsN++; this.fpsT += raw; if (this.fpsT >= 0.5) { this.fps = this.fpsN / this.fpsT; this.fpsN = 0; this.fpsT = 0; }
      if (!this.hostPaused) { this.nav.poll(dt); this.wheel.rainbow = !!(this.sim && this.sim.mutator && this.sim.mutator.id === 'rainbow'); const st = this.view.stopT; if (st > 0) this.view.stopT = Math.max(0, st - dt); this.update(st > 0 ? dt * 0.06 : dt, this.speed); this.music.tick(); this.render(); if (!this.snap) this.drawSky(dt); this.adapt(dt); }
      this.frames++; this.yt.firstFrame(); if (this.loaded) this.yt.gameReady();
      requestAnimationFrame(this.loop);
    }
    /** Lower the internal resolution once on weak high-DPI devices. */
    adapt(dt) { if (!this.eco && !document.hidden) { this.ecoFor = this.fps < 48 ? this.ecoFor + dt : 0; if (this.ecoFor > 2) this.eco = true; } if (document.hidden || this.dpr <= 1.05 || this.drag) return; this.slowFor = this.fps < 36 ? this.slowFor + dt : 0; if (this.slowFor > 3) { this.slowFor = 0; this.quality *= 0.75; this.resize(); } }
  }

  const start = () => { const g = new Game(); window.__game = makeHook(g); Object.defineProperty(window.__game, '_g', { value: g }); };

  /* ---------- test hook ---------- */
  function makeHook(g) {
    const S = () => g.sim, rect = (r, extra) => Object.assign({ x: r.x, y: r.y, w: r.w, h: r.h, cx: r.x + r.w / 2, cy: r.y + r.h / 2 }, extra);
    const live = () => !!g.sim && g.live;
    return {
      getState() {
        const s = S(), b = s && s.boss, lb = s && s.lastBoss;
        return {
          mode: g.mode, modal: g.menus.kind, ng: !!(s && s.ng), endless: !!(s && s.endless), final: !!(s && s.final), mutator: s && s.mutator ? s.mutator.id : null, draft: s && s.draft ? s.draft.slice() : null, evoPending: s ? s.evoQueue.length : 0, rings: s ? s.rings.map((r) => r.slice()) : null, ngUnlocked: g.save.ngUnlocked, settings: Object.assign({}, g.save.settings), meta: Object.assign({}, g.save.meta), autoSpin: g.autoSpin, focus: g.focus, focusBear: s ? s.focusBear : null, pity: s ? s.pity : 0, pityMax: FB.STRATEGY.pityMax, rerollCost: s ? s.rerollCost : 0, canReroll: !!s && !s.rerollBlock, waveRerolls: s ? s.waveRerolls : 0, synergies: s ? s.synergies.filter((q) => q.active).map((q) => q.def.id) : [], ascension: s ? s.asc : g.save.ascension, ascensionPick: g.save.ascension, ascensionMax: g.ascMax, bestAscension: g.save.bestAsc, glow: FB.glow.on, benchSize: s ? s.benchSize : 0, heartsLost: s ? s.stats.lost : 0, wave: s ? s.wave : 0, maxWave: FB.MAX_WAVE, speed: g.speed, coins: s ? s.coins : 0, teaLeaves: g.save.leaves + (s && !s.outcome ? s.teaLeaves : 0), houseHp: s ? s.houseHp : 0, houseMaxHp: s ? s.houseMaxHp : 0,
          spinning: g.wheel.spinning, wheelResult: s && s.wheelResult ? s.wheelResult.slice() : null, jackpot: !!(s && s.jackpot), spinCost: s ? s.spinCost : 0, deployCap: s ? s.deployCap : 0,
          bench: s ? s.bench.filter(Boolean).map((x) => ({ id: x.id, bear: x.bear, star: x.star, slot: x.slot })) : [],
          grid: s ? [...s.grid.values()].map((x) => ({ id: x.id, bear: x.bear, star: x.star, col: x.col, row: x.row, evo: x.evo })) : [],
          enemies: s ? s.enemies.filter((e) => !e.dead).map((e) => ({ id: e.id, type: e.type, hp: e.hp, maxHp: e.maxHp, progress: Math.max(0, e.d / FB.PATH_LEN), slowed: e.slowT > 0, boss: e.boss })) : [],
          enemiesKilled: s ? s.stats.kills : 0, totalDamageDealt: s ? Math.round(s.stats.damage) : 0,
          boss: b ? { type: b.type, hp: b.hp, maxHp: b.maxHp, phase: b.phase, defeated: false } : lb ? Object.assign({}, lb) : null,
          surprise: s && s.event ? s.event.kind : null, brew: s && s.brew ? s.brew.bear : null, teapots: s ? s.stats.teapots | 0 : 0, spirits: s ? s.stats.spirits | 0 : 0,
          relics: s ? s.relics.slice() : [], difficulty: s ? s.difficulty : 'normal', achievements: [...g.ach.unlocked], audioEnabled: g.audio.enabled, ytgameDetected: g.yt.detected, frames: g.frames, fps: Math.round(g.fps * 10) / 10,
          spins: s ? s.stats.spins : 0, merges: s ? s.stats.merges : 0, summons: s ? s.stats.summons : 0,
        };
      },
      startRun(o) { g.startRun(o); return true; },
      spin: () => g.spin(),
      setNextSpin(r) { if (!S() || !Array.isArray(r) || r.length !== 3 || !r.every((x, i) => S().rings[i].includes(x))) return false; S().forced = r.slice(); return true; },
      reroll: () => g.act('reroll'), setFocus: (id) => { const s = S(); return !s ? false : id === s.focusBear ? true : g.setFocus(id); },
      getPity() { const s = S(); return s ? { value: s.pity, max: FB.STRATEGY.pityMax, ready: s.pity >= FB.STRATEGY.pityMax } : null; }, setPity(n) { const s = S(); if (!s) return false; s.pity = FB.clamp(+n || 0, 0, FB.STRATEGY.pityMax); return s.pity; },
      getOdds: () => (S() ? S().odds() : null), getSynergies: () => (S() ? S().synergies.map((q) => ({ id: q.def.id, active: q.active, missing: q.missing })) : []),
      buyTalent: (id) => g.menus.buy(id), getTalents: () => Object.fromEntries(Object.keys(FB.TALENTS).map((id) => [id, { level: g.save.meta[id] | 0, max: FB.META_UPGRADES[id].max, state: FB.talentState(id, g.save.meta) }])),
      setAscension: (n) => g.setAscension(n), unlockAscension(n) { g.save.ngUnlocked = true; g.save.ascUnlocked = FB.clamp(n | 0, 1, FB.MAX_ASCENSION); g.persist(); return g.ascMax; }, openAscension() { g.menus.open('ascend'); return true; }, openSynergies() { return g.act('synergy'); },
      setGraphicsQuality: (id) => g.setGfx(id), getGraphicsQuality: () => FB.fx.id,
      /** How much of the v3.1 atmosphere is alive right now. */
      getFxStats() { const s = S(), v = g.view; return { tier: FB.fx.id, dpr: g.dpr, maxParticles: FB.MAX_P, projectileTrail: s ? s.projectiles.reduce((m, p) => Math.max(m, p.hist ? p.hist.length / 3 : 0), 0) : 0, wheelTrail: Math.max(...g.wheel.hist.map((h) => h.length)), foeTrail: Math.max(0, ...[...v.foeHist.values()].map((h) => h.length)), pulses: v.pulses.length, heat: v.heat, spill: v.spilled, skyFrames: FB.sky ? FB.sky.drawn : 0, bloomFlushes: FB.glow.flushed }; },
      setGlow(v) { g.save.settings.glow = !!v; g.applyGfx(); g.persist(); return FB.glow.on; }, setShake(v) { g.save.settings.shake = !!v; g.persist(); return !!v; },
      giveCoins(n) { if (!S()) return false; S().coins += n | 0; return S().coins; },
      placeBear(i, col, row) { if (!live()) return false; const b = S().bench[i]; return b ? S().moveToCell(b.id, col, row) : false; },
      /** where: 'bench' | 'grid' | {col,row}. Ignores the deploy cap on purpose. Returns the bear id or false. */
      addBear(type, star, where) {
        const s = S(); if (!s || !FB.BEARS[type]) return false; const b = s.makeBear(type, star || 1);
        if (!where || where === 'bench') { const i = s.freeBench(); if (i < 0) return false; s.toBench(b, i); }
        else { let q = typeof where === 'object' ? where : null; if (!q) for (const c of [1, 2, 3, 0, 4, 5]) for (const r of [2, 1, 3, 0, 4]) if (!q && !s.at(c, r)) q = { col: c, row: r }; if (!q || !s.validCell(q.col, q.row) || s.at(q.col, q.row)) return false; s.toGrid(b, q.col, q.row); }
        FB.Anim.spawn(g.view.anim(b)); return b.id;
      },
      merge: (a, b) => (live() ? S().merge(a, b) : false),
      startWave: () => g.startWave(),
      setSpeed: (n) => g.setSpeed(n), pause: () => g.pause(), resume: () => g.resume(), restart() { g.startRun(); return true; },
      jumpToWave(n) { if (!S()) g.startRun(); g.menus.stack.length = 0; S().gotoWave(n); g.setMode('prep'); return S().wave; },
      damageEnemy(id, n) { const e = S() && S().enemies.find((x) => x.id === id && !x.dead); if (!e) return false; S().hurt(e, n, { force: true }); return true; },
      killAllEnemies() { const s = S(); if (!s) return 0; let n = 0; for (let k = 0; k < 4; k++) for (const e of s.enemies.slice()) if (!e.dead) { s.hurt(e, 1e12, { force: true }); n++; } return n; },
      getLayout() {
        const L = g.layout, O = g.overlayBtns;
        return { portrait: L.portrait, width: L.W, height: L.H, spinButton: rect(L.spinButton), speedButtons: L.speedButtons.map((r) => rect(r)), pauseButton: rect(L.pauseButton), muteButton: rect(L.muteButton), autoButton: rect(L.autoButton), startWaveButton: rect(L.startWaveButton), sellButton: rect(L.sellButton),
          benchSlots: L.benchSlots.map((r, slot) => rect(r, { slot })), gridCells: L.cells.map((q) => rect(q, { col: q.col, row: q.row })), wheel: Object.assign({}, L.wheel), board: rect(L.board),
          autoSpinButton: rect(L.autoSpinButton), rerollButton: rect(L.rerollButton), focusButtons: L.focusButtons.map((r) => rect(r)), focusBox: rect(L.focusBox), pityBar: rect(L.pityBar), synergyStrip: rect(L.synStrip), synergyIcons: L.synIcons ? rect(L.synIcons) : null, bond: rect(L.bond), bossBar: rect(L.bossBar), infoPanel: rect(L.info), charmStrip: rect(L.charmStrip), diffButtons: L.diffButtons.map((r) => rect(r)), ngButton: g.save.ngUnlocked ? rect(L.ngButton) : null, buttons: Object.fromEntries(g.buttons().map((r) => [r.key, rect(r)])), playButton: rect(L.playButton), continueButton: g.save.run ? rect(L.continueButton) : null, overlayButtons: { restart: O.restart ? rect(O.restart) : null, main: O.main ? rect(O.main) : null, home: rect(O.home) } };
      },
      stepForTest(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) g.update(STEP, 1); return n; },
      chooseEvolution(i) { const s = S(); if (!s || !s.evoQueue.length) return false; if (g.menus.kind === 'evolve') return g.menus.evolve(i); return s.evolve(s.evoQueue[0], i); },
      chooseDraft(i) { const s = S(); if (!s || !s.draft) return false; return g.menus.kind === 'draft' ? g.menus.draft(i) : s.chooseDraft(i); },
      skipDraft() { const s = S(); if (!s || !s.draft) return false; if (g.menus.kind === 'draft') g.menus.close(); return s.skipDraft(); },
      offerDraft(ids) { const s = S(); if (!s) return false; s.draft = ids && ids.length ? ids.filter((x) => FB.Relics.get(x)) : FB.Relics.roll(s, 3, false); g.draftT = 0; return s.draft.slice(); },
      addRelic: (id) => (S() ? S().addRelic(id) : false),
      triggerSurprise(kind) { const s = S(); if (!s || !FB.SURPRISES[kind]) return false; if (!s.inBattle && !g.startWave()) return false; return s.beginEvent(kind); },
      catchSpirit: () => g.act('spirit'),
      goldenTeapot() { const s = S(); if (!s) return false; const b = FB.BEAR_IDS.find((id) => s.rings.every((r) => r.includes(id))); s.forced = [b, b, b]; return b; },
      pokeBear: (id) => g.pokeBear(id),
      showTeaParty() { if (!S()) g.startRun(); const s = S(); g.menus.stack.length = 0; s.gotoWave(FB.SECRET_WAVE); s.startWave(); s.queue.length = 0; s.clearWave(); return g.mode === 'victory' && s.final; },
      /** Screen boxes of the boss, of every bear on the field, and of the visible tooltip. */
      getBossBox: () => (S() ? g.view.bossBox() : null), getBearBox(id) { const b = S() && S().find(id); return b ? g.view.bearBox(b) : null; }, getTooltip: () => (g.tips.cur && g.tips.t >= 0.3 && g.tips.box ? Object.assign({ title: g.tips.cur.title }, g.tips.box) : null),
      /** Centre line of the enemy path in screen pixels, with its half width. */
      getPathOnScreen() { const L = g.layout, l = []; for (let d = 0; d <= FB.PATH_LEN; d += 0.2) { const w = FB.pathAt(d), p = L.project(w.x, w.y); l.push({ x: p.x, y: p.y }); } return { points: l, half: L.u * 0.47 * (0.5 + L.k / 2) }; },
      getNumbers: () => g.view.nums.list.map((q) => ({ x: q.x - q.hw, y: q.y0 - q.rise * FB.ease.outCubic(Math.min(1, q.t / q.life)) - q.size * 0.6, w: q.hw * 2, h: q.size * 1.2, crit: q.crit, boss: q.boss })),
      startNGPlus() { g.save.ngUnlocked = true; g.startRun({ ng: true }); return true; },
      unlockNGPlus() { g.save.ngUnlocked = true; g.persist(); return true; },
      getMutator() { const m = S() && S().mutator; return m ? { id: m.id, name: m.name, tag: m.tag } : null; },
      continueRun: (kind) => g.continueRun(kind),
      openSettings() { g.menus.open('settings'); return true; }, openAchievements() { g.menus.open('trophies'); return true; }, openTeaHouse() { g.menus.open('teahouse'); return true; }, openCharms() { g.menus.open('charms'); return true; },
      closeModal: () => g.menus.back(), giveLeaves(n) { g.save.leaves += n | 0; g.persist(); return g.save.leaves; }, buyUpgrade: (id) => g.menus.buy(id),
      setDifficulty(id) { if (!FB.DIFFICULTY[id]) return false; g.save.difficulty = id; g.persist(); return true; }, setVolume(k, v) { g.setVolume(k, v); g.persist(); return true; }, toggleAutoSpin: () => g.act('autoSpin'),
      setHouseHp(n) { if (!S()) return false; S().houseHp = FB.clamp(n | 0, 1, S().houseMaxHp); return true; },
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
