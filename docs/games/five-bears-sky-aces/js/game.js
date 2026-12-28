/* game.js - boot, main loop, scenes, run flow, SDK hooks. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, FW = FB.FW, FH = FB.FH, SV = FB.Save, A = FB.Anim, STEP = 1 / 60;
  const yt = () => (window.ytgame ? window.ytgame : null), sdk = (fn) => { try { const y = yt(); if (y) { const r = fn(y); if (r && r.catch) r.catch(() => {}); } } catch (e) { /* SDK absent or refused */ } };
  const a0 = (a) => a.exprT > 0 && a.expr === 'hit';
  class Game {
    constructor() {
      this.cv = document.getElementById('game'); this.c = this.cv.getContext('2d', { alpha: false }); SV.load(); this.audio = new FB.Audio(); this.music = new FB.Music(this.audio); this.fx = new FB.Fx(); this.ui = new FB.UI(this); this.t = 0; this.dt = 0; this.skyT = 0; this.acc = 0; this.timeScale = 1; this.quality = 0; this.scene = 'title'; this.tab = 0; this.encore = false; this.w = null; this.run = null; this.res = null; this.paused = false; this.bot = null; this.god = false; this.cardT = 0; this.peek = 0; this.wipeT = 0; this.skies = new Map(); this.perf = { fps: 60, ms: 0, worst: 0, frames: 0 };
      this.anims = {}; FB.ORDER.forEach((id) => { this.anims[id] = FB.newAnim(); this.anims[id].wind = 1; }); this.pview = { expr: null, cheer: 0 }; this.titleS = { tap: {}, fly: 0, idle: 0, doze: false, choir: -0.8 }; this.inp = {}; this.code = [];
      this.input = new FB.Input(this.cv, { playing: () => this.live(), nav: (x, y, tab) => { this.wake(); this.ui.nav(x, y, tab); }, ok: () => { this.wake(); this.okKey(); }, back: () => { this.wake(); this.back(); }, pause: () => this.act('pause'), unlock: () => { this.audio.unlock(); }, full: () => this.full(), mute: () => this.mute(), digit: (i) => { if (this.w && this.w.state === 'pick') this.pickCard(i); }, uiDown: (x, y) => this.ui.tap(x, y), weapon: (i) => this.act('weapon', i), cycle: (d) => { if (this.w) this.w.cycle(d); }, rescue: () => this.act('rescue'), auto: () => this.act('auto'), code: (k) => this.onCode(k), tab: () => { if (this.scene === 'hangar') this.tab = 1 - this.tab; } });
      for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => this.wake(), true);
      this.applyOpt(); this.menuSky = this.getSky(this.lastStage()); addEventListener('resize', () => this.resize()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.hide(); }); addEventListener('blur', () => { if (this.live() && !this.bot && !this.noBlurPause) this.act('pause'); }); this.resize();
      sdk((y) => y.system && y.system.onPause && y.system.onPause(() => this.hide())); sdk((y) => y.system && y.system.onResume && y.system.onResume(() => this.audio.unlock())); sdk((y) => { if (y.system && y.system.isAudioEnabled) this.audio.setSystem(y.system.isAudioEnabled()); if (y.system && y.system.onAudioEnabledChange) y.system.onAudioEnabledChange((v) => this.audio.setSystem(v)); });
      SV.loadCloud().then((ok) => { if (ok) { this.applyOpt(); FB.checkAch(); } }); this.last = performance.now(); requestAnimationFrame((n) => this.frame(n));
    }
    /* ---------- helpers ---------- */
    live() { return this.scene === 'play' && !!this.w && !this.paused && !this.res && (this.w.state === 'play' || this.w.state === 'dead' || this.w.state === 'clear'); }
    get autofire() { return SV.d.opt.autofire; }
    lastStage() { let n = 1; for (let i = 1; i <= 25; i++) if (SV.unlocked(i)) n = i; return n; }
    getSky(stage, world) { const k = stage + ':' + (world || 0); let s = this.skies.get(k); if (!s) { s = new FB.Scenery(stage, world); this.skies.set(k, s); if (this.skies.size > 5) this.skies.delete(this.skies.keys().next().value); } else { this.skies.delete(k); this.skies.set(k, s); } return s; }
    applyOpt() { const o = SV.d.opt; this.audio.setVol('bgm', o.bgm); this.audio.setVol('sfx', o.sfx); this.fx.shakeOn = o.shake; }
    mute() { const on = this.audio.user; this.audio.setUser(!on); }
    full() { try { if (document.fullscreenElement) document.exitFullscreen(); else { const p = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } } catch (e) { /* not allowed in this frame */ } }
    hide() { if (this.live() && !this.bot) this.paused = true; this.audio.suspend(); this.input.clear(); SV.save(); }
    resize() {
      const w = innerWidth, h = innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1) * (this.quality > 1 ? 0.75 : 1); this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.dpr = dpr; this.ui.resize(w, h); const L = (this.L = {}); if (this.ui.port) { const top = 46, s = Math.min(w / FW, (h - top - 118) / FH); L.s = s; L.fw = FW * s; L.fh = FH * s; L.fx = (w - L.fw) / 2; L.fy = top; } else { const m = Math.min(10, h * 0.012), s = Math.min((h - m * 2) / FH, w / FW); L.s = s; L.fw = FW * s; L.fh = FH * s; L.fx = (w - L.fw) / 2; L.fy = (h - L.fh) / 2; } L.w = w; L.h = h; this.backdrop = null;
    }
    onCode(k) { const Q = this.code; Q.push(k); if (Q.length > 10) Q.shift(); if (Q.length === 10 && Q.every((v, i) => v === FB.Secrets.KONAMI[i])) this.konami(); }
    konami() { SV.d.rainbow = !SV.d.rainbow; if (SV.d.rainbow) SV.max('rainbow', 1); this.audio.play('flyby'); FB.toasts.push({ icon: 'rainbow', name: SV.d.rainbow ? 'Rainbow Trail ON' : 'Rainbow Trail OFF', t: 0 }); SV.save(); }

    /* ---------- navigation ---------- */
    go(s) { this.scene = s; this.ui.focus = null; this.audio.play('click'); if (s === 'title') { this.menuSky = this.getSky(this.lastStage()); this.titleS.idle = 0; this.titleS.choir = -0.8; } FB.ORDER.forEach((id) => { this.anims[id].win = 0; }); }
    back() { if (this.scene === 'play') { if (this.res) return this.toMap(); if (this.pauseSet) { this.pauseSet = false; return; } if (this.w && this.w.state === 'pick') return; return this.act('pause'); } if (this.scene === 'airshow') return this.endShow(); if (this.scene !== 'title') this.go(this.scene === 'map' ? 'hangar' : 'title'); }
    okKey() { if (this.input.mode === 'keys' || this.input.mode === 'pad') this.ui.ok(); }
    play() { if (!SV.d.clear[1]) { this.audio.play('click'); this.startStage(1, false); } else this.go('map'); }
    tapBear(id, quiet) { const T = this.titleS; T.tap[id] = this.t + 1.5; A.hop(this.anims[id], 150); A.squash(this.anims[id], 3); this.audio.play('cheer', FB.ORDER.indexOf(id)); if (FB.hasChoir()) this.audio.play('chime', FB.ORDER.indexOf(id)); if (quiet) return; SV.d.plane = id; T.set = T.set || new Set(); T.last = this.t; T.set.add(id); if (T.set.size === 5) { T.set.clear(); this.flyby(); } }
    /** Title secret: greet all five bears for a formation flyby. */
    flyby() { this.titleS.fly = FB.FLY; this.titleS.doze = false; this.titleS.idle = 0; SV.add('flybys', 1); this.audio.play('flyby'); if (!SV.d.seen.flyby) { SV.d.seen.flyby = 1; SV.d.coins += 100; FB.toasts.push({ icon: 'coin', name: '+100', t: 0 }); } SV.save(); }

    /** Title left alone for a while: the family dozes off. Any tap or key wakes everybody with a hop. */
    doze() { const T = this.titleS; if (this.scene !== 'title' || T.fly > 0 || T.doze) return; T.doze = true; T.dozeT = 0; this.audio.play('yawn'); }
    wake() { const T = this.titleS; T.idle = 0; if (!T.doze) return; T.doze = false; T.woke = this.t; FB.ORDER.forEach((id, i) => { const a = this.anims[id]; A.hop(a, 170 + i * 14); A.squash(a, 3); A.express(a, 'hit', 0.45); T.tap[id] = this.t + 1.5; }); this.audio.play('wake'); SV.add('naps', 1); SV.save(); }
    titleTick(dt) {
      const T = this.titleS; if (this.scene !== 'title') { T.idle = 0; T.doze = false; return; } T.idle += dt; if (T.doze) T.dozeT += dt; else if (T.idle > 20 && T.fly <= 0) this.doze();
      if (FB.hasChoir() && !T.doze && T.fly <= 0) { const was = T.choir; T.choir += dt; if (was < 0 && T.choir >= 0) this.audio.play('choir'); if (T.choir > 16) T.choir = -0.01; }
    }

    /* ---------- run flow ---------- */
    newRun(stage, enc) { const d = SV.d, r = FB.newRun(d.plane, { up: d.up, rescue: d.rescue, rotate: d.rotate, encore: enc }); return stage > 1 ? FB.catchUp(r, stage) : r; }
    startStage(n, enc, o) {
      o = o || {}; if (o.plane) SV.d.plane = o.plane; this.run = o.run || this.newRun(n, enc); this.run.encore = !!enc; this.stageRun = JSON.stringify(this.run); this.w = new FB.World({ stage: n, run: this.run, encore: enc, seed: o.seed, god: this.god }); this.scene = 'play'; this.res = null; this.paused = this.pauseSet = false; this.acc = 0; this.endT = 0; this.fx.clear(); this.pview = { expr: null, cheer: 0, charm: FB.hasCharm() }; this.joyT = 0; this.joyN = 0; this.introBanner(); this.oldScenery = null; this.scenery = this.getSky(n, n === 26 ? 1 : 0); this.sceneK = 1; this.input.clear(); this.input.used = 0; this.ui.focus = null; FB.ORDER.forEach((id) => { const a = this.anims[id]; a.win = 0; a.expr = null; }); this.music.setMood('w' + (n === 26 ? 1 : this.w.world)); return this.w;
    }
    /** The first flight under each Encore mutator (and into the bonus stage) opens with a named banner. */
    introBanner() { const w = this.w, S = SV.d.seen, k = w.mutKey ? 'mut_' + w.mutKey : w.stage === 26 ? 'bonus26' : null; this.banner = null; if (!k || S[k]) return; S[k] = 1; SV.save(); this.banner = w.mut ? { t: 0, life: 3.6, icon: w.mut.icon, col: w.mut.col, top: w.stage === 26 ? 'ENCORE · BONUS 26' : 'ENCORE · WORLD ' + w.world, name: w.mut.name } : { t: 0, life: 3.6, icon: 'w6', col: '#ff9ac0', top: 'BONUS 26', name: 'Grand Sky Parade' }; }
    retry() { const s = this.w.stage, e = this.w.encore; let run = null; try { run = JSON.parse(this.stageRun); run.up = SV.d.up; run.score = 0; run.maxHearts = Math.max(run.maxHearts, FB.PLANES[run.plane].hearts + (run.up.armor || 0)); run.hearts = run.maxHearts; run.gauge = 100; } catch (x) { run = null; } this.startStage(s, e, { run }); }
    next() { const r = this.run, w = this.w; r.score += Math.round(w.score); r.hearts = Math.min(r.maxHearts, r.hearts + 2); this.startStage(w.stage + 1, w.encore, { run: r }); }
    quit() { this.bank(false); this.toMap(); }
    toMap() { this.res = null; this.paused = false; this.w = null; this.menuSky = this.getSky(this.lastStage()); this.go('map'); }
    toHangar(tab) { this.toMap(); this.tab = tab || 0; this.go('hangar'); }
    /** Store coins and lifetime stats once per flight. */
    bank(win) {
      const w = this.w, d = SV.d, s = w.stats; if (w.banked) return; w.banked = true; const c = Math.round(s.coins); d.coins += c; SV.add('coinsEarned', c); SV.add('grazes', s.grazes); SV.max('bestCombo', w.bestCombo); SV.add('rescues', s.rescues); SV.add('kills', s.kills); for (const k in s.rescueKinds) SV.mark('rescueKinds', k); for (const k in s.cannons) SV.mark('cannonKinds', k); if (s.triple) SV.add('triples', s.triple); if (s.goldStars) SV.mark('goldStars', w.world); if (s.bells) { SV.add('bells', s.bells); SV.mark('bellStages', w.stage); }
      if (win) { const key = (w.encore ? 'e' : 'n') + w.stage; (w.encore ? d.enc : d.clear)[w.stage] = 1; d.stars[key] = Math.max(d.stars[key] || 0, w.stars); SV.add('clears', 1); SV.mark('planesCleared', w.plane); if (FB.isBossStage(w.stage)) SV.add('boss' + w.stage, 1); if (w.encore) { SV.add('encoreClears', 1); SV.mark('encoreWorlds', w.world); } if (!s.hits) SV.max('noHit', 1); } SV.save();
    }
    finish(win) {
      if (win) SV.add('dances', 1); const w = this.w, d = SV.d, was25 = !!d.clear[25], wasE = SV.encore(), total = Math.round(this.run.score + w.score), key = (w.encore ? 'e' : 'n') + w.stage; this.bank(win); const best = total > (d.best[key] || 0); if (best) d.best[key] = total; if (total > d.top) d.top = total; const unlock = []; if (win && !was25 && d.clear[25]) unlock.push({ icon: 'crown', name: 'Stage 26' }); if (win && !wasE && SV.encore()) unlock.push({ icon: 'encore', name: 'Encore' }); if (win && !w.encore && w.stage % 5 === 0 && w.stage < 25) unlock.push({ icon: 'w' + (w.world + 1), name: FB.WORLDS[w.world].name });
      this.res = { win, conf: [], stage: w.stage, encore: w.encore, plane: w.plane, stars: w.stars || 0, score: total, best: best && total > 0, coins: w.stats.coins, combo: w.bestCombo, grazes: w.stats.grazes, kills: w.stats.kills, prog: w.boss ? 0.9 : w.progress, unlock, t: 0 }; this.ui.focus = null; this.input.clear(); this.music.setMood(win ? 'win' : 'hangar'); SV.save(); sdk((y) => y.engagement && y.engagement.sendScore({ value: total }));
    }
    startShow() { this.scene = 'airshow'; this.show = { t: 0, p: [], fw: 0, wi: 0 }; this.music.setMood('w6'); this.ui.focus = null; }
    endShow() { if (this.scene !== 'airshow') return; this.scene = 'play'; this.finish(true); }
    act(k, v) { const w = this.w; if (k === 'pause') return this.pause(); if (!w || !this.live()) return; if (k === 'rescue') { if (w.callRescue(false) && w.t > 0) SV.d.seen.rescue = 1; } else if (k === 'weapon') w.select(v); else if (k === 'auto') { SV.d.opt.autofire = !SV.d.opt.autofire; this.audio.play('click'); SV.save(); } }
    pause() { if (this.scene !== 'play' || this.res || !this.w || this.w.state === 'pick' || this.w.state === 'dead') return; this.paused = !this.paused; this.pauseSet = false; this.ui.focus = null; this.input.clear(); this.audio.play('click'); }
    pickCard(i) { if (this.w && this.w.state === 'pick' && this.cardT > 0.35 && this.w.choose(i)) { this.drain(); this.input.clear(); } }

    /* ---------- frame ---------- */
    drain() {
      const w = this.w, au = this.audio, an = this.anims[w.plane]; for (const e of w.events) {
        this.fx.on(e, w); const k = e.k; if (k === 'shot') au.play('shot', e.a); else if (k === 'rescue') { au.play('rescue', e.a); A.express(an, 'happy', 1.4); A.squash(this.anims[e.a], 3); } else if (k === 'slash') au.play('slash', e.b); else if (k === 'switch') au.play('switch', e.a); else if (k === 'boom') { if (e.a > 36) au.play('boom'); } else au.play(k, e.a);
        if (k === 'bell') { const n = Object.keys(Object.assign({}, SV.d.sets.bellStages, { [w.stage]: 1 })).length; this.fx.text(n + ' / 26', e.x < 250 ? e.x + 62 : e.x - 62, e.y - 14, 19, '#fff', { out: '#8a4e06', pop: 1, life: 1.6, vy: -24 }); A.hop(an, 170); } else if (k === 'goldstar') { A.express(an, 'happy', 1.6); A.hop(an, 170); }
        if ((k === 'kill' && ++this.joyN >= 7) || ((k === 'star' || k === 'coin') && (this.joyN += 0.5) >= 7)) { this.joyN = 0; if (this.t > this.joyT && !a0(an)) { this.joyT = this.t + 3.2; A.express(an, 'happy', 0.75); A.hop(an, 90); } }
        if (k === 'hurt' || k === 'shield') { A.squash(an, -6); for (const id of FB.ORDER) if (id !== w.plane) { A.express(this.anims[id], 'hit', 0.7); } } else if (k === 'bigkill' || k === 'heal' || k === 'crate') A.squash(an, 3.4);
        if (k === 'hurt') A.express(an, 'hit', 0.9); else if (k === 'heal' || k === 'crate' || k === 'bell' || k === 'combo' || k === 'shieldUp' || k === 'triple') A.express(an, 'happy', 1.1); else if (k === 'bigkill' || k === 'bossDown') { A.express(an, 'happy', 2); FB.ORDER.forEach((id) => A.hop(this.anims[id], 150)); } else if (k === 'offer') { this.cardT = 0; this.ui.focus = null; this.input.clear(); } else if (k === 'bossIn') this.music.setMood('boss'); else if (k === 'world') { const n = e.a; this.oldScenery = this.scenery; this.scenery = this.getSky(n >= 6 ? 26 : n * 5 - 2, n); this.sceneK = 0; this.music.setMood('w' + n); } else if (k === 'arsenal') SV.max('fullArsenal', 1);
      } w.events.length = 0;
    }
    stepWorld() { const w = this.w; if (w.hs > 0) { w.hs -= STEP; return; } const I = this.bot && w.state !== 'clear' ? this.bot.act(w) : this.input.read(this.inp, this.L.s, this.autofire); w.step(STEP, I); if (!this.bot) this.input.consume(I, this.L.s); }
    update(dt) {
      this.t += dt; const w = this.w; for (const id of FB.ORDER) { const a = this.anims[id]; A.update(a, id, dt); } this.titleTick(dt); if (this.titleS.fly > 0) this.titleS.fly -= dt; if (this.titleS.set && this.titleS.set.size && this.t - this.titleS.last > 6) this.titleS.set.clear();
      if (this.scene === 'play' && w && !this.paused) {
        this.acc += Math.min(dt, 0.05) * this.timeScale; let n = 0; const cap = Math.ceil(this.timeScale) * 4; if (!this.res) while (this.acc >= STEP && n++ < cap) { this.acc -= STEP; this.stepWorld(); if (w.state === 'pick') { if (this.bot && this.cardT > 0.6) { w.choose(this.bot.best(w)); this.cardT = 0; } break; } } else this.acc = 0; if (this.acc > STEP * 4) this.acc = 0; this.drain(); this.fx.step(dt); this.skyT += dt * (w.slowT > 0 ? 0.35 : 1) * (w.state === 'clear' ? 2.4 : 1); if (this.banner && (this.banner.t += dt) > this.banner.life) this.banner = null; if (this.sceneK < 1) this.sceneK = Math.min(1, this.sceneK + dt * 0.8); else this.oldScenery = null;
        this.pview.rainbow = SV.d.rainbow; const p = w.p, a = this.anims[w.plane]; if (Math.abs(p.vx) + Math.abs(p.vy) > 60) A.lookAt(a, p.vx, p.vy); else if (w.boss) A.lookAt(a, (w.boss.x - p.x) * 0.5, -160); a.dash = 0; const low = (this.pview.low = w.state === 'play' && w.run.hearts <= (w.run.maxHearts >= 5 ? 2 : 1)); const danger = w.B.n > 26 || (w.boss && !w.boss.dying); this.pview.expr = a.expr || (w.state === 'clear' ? 'happy' : low ? (danger && Math.sin(this.t * 0.9) > 0.55 ? 'attack' : 'worry') : danger && Math.sin(this.t * 0.6) > -0.2 ? 'attack' : null); this.pview.cheer = w.state === 'clear' ? 1 : 0; if (this.input.used > 24 && w.t > 2.6 && !SV.d.seen.move && !this.bot) { SV.d.seen.move = 1; SV.save(); }
        if (w.combo !== this.lastCombo) { this.lastCombo = w.combo; this.comboPop = w.t; }
        if ((w.state === 'clear' || w.state === 'dead') && !this.res) { this.endT += dt * Math.max(1, this.timeScale); const show = w.state === 'clear' && FB.isBossStage(w.stage), T = this.endT; if (show && T < 3.7) { p.x = FB.damp(p.x, FW / 2, 5, dt); p.y = FB.damp(p.y, 360 - (T > 3 ? Math.abs(Math.sin((T - 3) / 0.7 * Math.PI * 2)) * 30 : 0), 6, dt); p.bank = 0; this.pview.tilt = FB.ease.inOut(FB.clamp((T - 1.9) / 0.7, 0, 1)) * Math.PI * 2; } else if (w.state === 'clear' && T > 1.2) { this.pview.tilt = 0; p.y -= dt * (show ? 760 : 520) * Math.max(1, this.timeScale); } if (this.endT > (show ? FB.Render.DANCE : w.state === 'clear' ? 2.6 : 2)) { if (w.state === 'clear' && w.stage === 26 && !this.noShow) { w.banked = false; this.startShow(); } else this.finish(w.state === 'clear'); } }
      }
      if (this.scene !== 'play' && this.scene !== 'airshow') this.music.setMood(this.scene === 'title' ? 'title' : 'hangar'); else if (this.scene === 'play' && w && !w.boss && !this.res && this.music.mood === 'boss') this.music.setMood('w' + (w.showWorld || w.world));
      this.input.pollPad(dt); this.music.tick();
    }
    drawField() {
      const c = this.c, L = this.L, fx = this.fx, port = this.ui.port; c.save(); c.translate(L.fx, L.fy); c.beginPath(); if (port) c.rect(0, 0, L.fw, L.fh); else D.rr(c, 0, 0, L.fw, L.fh, 14); c.clip(); c.scale(L.s, L.s); if (fx.shakeV && fx.shakeOn && !this.paused) c.translate((Math.random() - 0.5) * fx.shakeV * 1.3, (Math.random() - 0.5) * fx.shakeV * 1.3); if (fx.punch > 0 && fx.shakeOn && !this.paused) { const q = 1 + 0.03 * fx.punch * fx.punch; c.translate(FW / 2, FH / 2); c.scale(q, q); c.translate(-FW / 2, -FH / 2); } FB.Render.field(c, this, this.t); c.restore();
      c.save(); c.translate(L.fx, L.fy); c.scale(L.s, L.s); this.ui.c = c; FB.Hud.field(this); c.restore();
      if (!port) { D.rr(c, L.fx - 2, L.fy - 2, L.fw + 4, L.fh + 4, 16); D.fs(c, null, '#7a4312', 9); D.fs(c, null, '#f0bd78', 5); }
    }
    draw() {
      const c = this.c, u = this.ui, L = this.L; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.imageSmoothingQuality = 'medium'; if (this.scene === 'play' && this.w) { if (u.port) { if (L.fx > 0.5) { c.fillStyle = '#c98a4b'; c.fillRect(0, 0, L.w, L.h); } } else this.sideArt(); this.drawField(); }
      c.save(); c.scale(u.s, u.s); u.begin(c, this.dt); if (this.scene === 'play' && this.w) { FB.Hud.draw(this); if (this.res) FB.Menus.result(this); else if (this.paused) FB.Menus.pause(this); else if (this.w.state === 'pick') FB.Menus.cards(this); } else (FB.Menus[this.scene] || FB.Menus.title)(this); FB.Hud.toasts(this); if ((this.input.mode === 'keys' || this.input.mode === 'pad') && !this.live()) u.ensure(); c.restore();
    }
    /** Wide screens: the surrounding sky is painted once per stage, then lightly animated. */
    sideArt() {
      const c = this.c, L = this.L, S = this.scenery; if (!this.backdrop || this.backdrop.s !== S) { const k = D.canvas(this.cv.width, this.cv.height), q = k.getContext('2d'); q.scale(this.dpr, this.dpr); S.wide(q, L.w, L.h, 30); this.backdrop = { s: S, k }; } const K = this.backdrop.k, r = this.dpr, a = Math.ceil((L.fx + 8) * r), e = Math.floor((L.fx + L.fw - 8) * r), hy = Math.ceil((L.fy + 6) * r), by = K.height - hy; /* only the strips around the playfield */ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(K, 0, 0, a, K.height, 0, 0, a, K.height); c.drawImage(K, e, 0, K.width - e, K.height, e, 0, K.width - e, K.height); c.drawImage(K, a, 0, e - a, hy, a, 0, e - a, hy); c.drawImage(K, a, by, e - a, hy, a, by, e - a, hy); c.restore();
      const n = this.quality ? 0 : 6; c.globalAlpha = S.dark ? 0.35 : 0.8; for (let i = 0; i < n; i++) { const spr = D.sprite('sidecloud' + S.w + S.v, 160, 90, 1, (q) => FB.cloudArt(q, 0, 0, 1, S.P[3], S.P[4], FB.makeRng(5))); const y = ((this.skyT * (30 + i * 9) + i * 190) % (L.h + 160)) - 80, x = i % 2 ? L.w - ((i * 83) % Math.max(60, L.fx - 40)) - 30 : ((i * 97) % Math.max(60, L.fx - 40)) + 30; D.put(c, spr, x, y, 1.1 + (i % 3) * 0.3); } c.globalAlpha = 1;
    }
    clicks() { const I = this.input; for (const [x, y] of I.clicks) this.ui.tap(x, y); I.clicks.length = 0; I.wheel = 0; this.cv.style.cursor = 'default'; }
    frame(now) {
      requestAnimationFrame((n) => this.frame(n)); const raw = (now - this.last) / 1000; this.last = now; this.tickFrame(Math.min(0.1, Math.max(0, raw)));
    }
    /** Slow device: after two seconds under 45 fps drop decorative layers, then resolution. Never switches back mid-session. */
    pace(dt) { if (this.scene !== 'play' || this.paused || this.res || dt <= 0 || dt >= 0.1 || this.quality >= 2) { this.slowF = this.allF = 0; return; } this.allF = (this.allF || 0) + dt; if (dt > 0.0225) this.slowF = (this.slowF || 0) + dt; if (this.allF > 2) { if (this.slowF > this.allF * 0.6) { this.quality++; if (this.quality > 1) this.resize(); } this.slowF = this.allF = 0; } }
    tickFrame(dt) {
      const t0 = performance.now(); this.dt = dt; this.pace(dt); this.clicks(); this.update(dt); this.draw(); const ms = performance.now() - t0, P = this.perf; P.ms += (ms - P.ms) * 0.08; P.frames++; if (dt > 0) P.fps += (1 / dt - P.fps) * 0.08; if (ms > P.worst) P.worst = ms;
      if (!this.ready) { this.ready = true; sdk((y) => y.game && y.game.firstFrameReady && y.game.firstFrameReady()); setTimeout(() => sdk((y) => y.game && y.game.gameReady && y.game.gameReady()), 0); }
    }
  }
  FB.Game = Game; FB.game = new Game(); FB.installTestApi(FB.game); void FH;
})();
