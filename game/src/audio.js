// audio.js: all the game's sound, through Web Audio (unlocked on the first input). Music by kind: a kind keeps
// playing (and keeps its place) across screens of that kind and crossfades (1.5 s) when the kind changes; it ducks
// under staged moments and the tale-done fanfare. Ambience per mood or place, crossfading (0.8 s) on every screen
// change. Effects, footsteps, bubble pips and the find chime, tuned by the rates in data/audio.json. Sounds are
// loaded by screen: what a screen needs is fetched before it opens, the rest streams in behind.
//
// Other modules use the one instance: import { audio } from './audio.js'; audio.sfx('stick-drop');
// audio.music('poohsticks') / audio.musicFor(...) / audio.duck(true|false) / audio.pip('pooh').

const DB = (db) => Math.pow(10, db / 20);
const PIP_ALIAS = { flute: 'wooden-flute', horn: 'french-horn', whistle: 'toy-whistle' };

class GameAudio {
  constructor() {
    this.ctx = null; this.data = null; this.buffers = new Map(); this.loading = new Map();
    this.settings = { music: 0.8, sounds: 0.9, mute: false };
    this.cur = { music: null, amb: null };
    this.offsets = {};      // where each music kind was, to carry on from there
    this.ducked = false; this.wanted = { music: null, amb: null };
    this.lastSfx = {};
  }
  init(data, settings) {
    this.data = data;
    if (settings) this.settings = settings;
  }
  // Create or resume the context: call from a real input event.
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const c = this.ctx;
      this.master = c.createGain(); this.master.connect(c.destination);
      this.musicBus = c.createGain(); this.musicBus.connect(this.master);
      this.duckBus = c.createGain(); this.duckBus.connect(this.musicBus);
      this.soundBus = c.createGain(); this.soundBus.connect(this.master);
      this.ambBus = c.createGain(); this.ambBus.connect(this.soundBus);
      this.applyVolumes();
      // anything asked for before the unlock starts now
      const w = this.wanted;
      if (w.music) this.music(w.music, { force: true });
      if (w.amb) this.ambience(w.amb, { force: true });
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  get state() { return this.ctx ? this.ctx.state : 'none'; }
  // The tab hidden: the context sleeps (music, ambience and all, holding their places); shown again: it wakes,
  // unless it was never started (that still waits for a real press).
  hidden(on) {
    if (!this.ctx) return;
    if (on) { this._wasRunning = this.ctx.state === 'running'; this.ctx.suspend().catch(() => {}); }
    else if (this._wasRunning !== false) this.ctx.resume().catch(() => {});
  }
  applyVolumes() {
    if (!this.ctx) return;
    const s = this.settings, t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.mute ? 0 : 1, t, 0.05);
    this.musicBus.gain.setTargetAtTime(0.55 * (s.music ?? 0.8), t, 0.05);
    this.soundBus.gain.setTargetAtTime(s.sounds ?? 0.9, t, 0.05);
    this.duckBus.gain.setTargetAtTime(this.ducked ? DB(-8) : 1, t, 0.15);
  }
  setSettings(s) { this.settings = s; this.applyVolumes(); }
  // Pause: music down a little, ambience down (the game is still there behind the menu).
  paused(on) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.ambBus.gain.setTargetAtTime(on ? 0.35 : 1, t, 0.2);
    this.duckBus.gain.setTargetAtTime(on ? DB(-10) : this.ducked ? DB(-8) : 1, t, 0.2);
  }

  // ------------------------------------------------------------------ loading
  url(name) { return `assets/audio/${name}.mp3`; }
  load(name) {
    if (this.buffers.has(name)) return Promise.resolve(this.buffers.get(name));
    if (this.loading.has(name)) return this.loading.get(name);
    const p = fetch(this.url(name)).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
      .then((ab) => this.decode(ab))
      .then((buf) => { this.buffers.set(name, buf); this.loading.delete(name); return buf; })
      .catch((e) => { this.loading.delete(name); console.warn('sound', name, e.message); return null; });
    this.loading.set(name, p);
    return p;
  }
  decode(ab) {
    // decoding needs a context; before the unlock use an offline one of the same rate
    const c = this.ctx || (this._oc ||= new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100));
    return new Promise((res, rej) => c.decodeAudioData(ab, res, rej));
  }
  need(names) { return Promise.all(names.filter(Boolean).map((n) => this.load(n))); }
  // Stream a list in order, one at a time, behind play.
  stream(names) {
    const q = names.filter((n) => !this.buffers.has(n));
    const next = () => { const n = q.shift(); if (n) this.load(n).then(() => setTimeout(next, 30)); };
    next();
  }

  // ------------------------------------------------------------------ music and ambience
  music(kind, { force = false } = {}) {
    this.wanted.music = kind;
    if (!this.ctx) return;
    if (!force && this.cur.music?.kind === kind) return;
    const fade = 1.5;
    this._stopLayer('music', fade);
    if (!kind) return;
    const name = 'music/' + kind;
    this.load(name).then((buf) => {
      if (!buf || this.wanted.music !== kind || (this.cur.music && this.cur.music.kind === kind)) return;
      const off = (this.offsets[kind] || 0) % buf.duration;
      this.cur.music = this._startLoop(buf, this.duckBus, fade, off, kind);
    });
  }
  // A one-off piece over the music (the tale-done fanfare): the music ducks under it.
  sting(kind) {
    if (!this.ctx) return;
    this.load('music/' + kind).then((buf) => {
      if (!buf) return;
      const c = this.ctx, src = c.createBufferSource(), g = c.createGain();
      src.buffer = buf; g.gain.value = 0.9; src.connect(g); g.connect(this.musicBus);
      src.start();
      this.duck(true); setTimeout(() => this.duck(false), buf.duration * 1000 + 200);
    });
  }
  ambience(name, { force = false, level = 1 } = {}) {
    this.wanted.amb = name;
    if (!this.ctx) return;
    // the same ambience at another level (the stream, half as loud in the snow): just fade to it
    if (!force && this.cur.amb?.kind === name) { if (this.cur.amb.level !== level) { this.cur.amb.level = level; this.cur.amb.g.gain.setTargetAtTime(0.5 * level, this.ctx.currentTime, 0.3); } return; }
    this._stopLayer('amb', 0.8);
    if (!name) return;
    this.load('ambience/' + name).then((buf) => {
      if (!buf || this.wanted.amb !== name || (this.cur.amb && this.cur.amb.kind === name)) return;
      this.cur.amb = this._startLoop(buf, this.ambBus, 0.8, Math.random() * buf.duration, name, 0.5 * level);
      this.cur.amb.level = level;
    });
  }
  _startLoop(buf, bus, fade, offset, kind, level = 1) {
    const c = this.ctx, src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf; src.loop = true;
    g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(level, c.currentTime + fade);
    src.connect(g); g.connect(bus);
    src.start(0, offset);
    return { kind, src, g, started: c.currentTime - offset, dur: buf.duration };
  }
  _stopLayer(layer, fade) {
    const cur = this.cur[layer]; if (!cur) return;
    const c = this.ctx, t = c.currentTime;
    if (layer === 'music') this.offsets[cur.kind] = (t - cur.started) % cur.dur;
    cur.g.gain.cancelScheduledValues(t); cur.g.gain.setValueAtTime(cur.g.gain.value, t); cur.g.gain.linearRampToValueAtTime(0, t + fade);
    try { cur.src.stop(t + fade + 0.05); } catch (e) { /* already stopped */ }
    this.cur[layer] = null;
  }
  duck(on) { this.ducked = on; if (this.ctx) this.duckBus.gain.setTargetAtTime(on ? DB(-8) : 1, this.ctx.currentTime, 0.25); }

  // ------------------------------------------------------------------ effects
  // sfx('find-chime', { rate, vol, detune }) ; a sound not loaded yet is loaded and skipped this once
  sfx(name, { rate = 1, vol = 1, vary = 0, minGap = 0.04 } = {}) {
    if (!this.ctx || this.settings.mute) return;
    const key = 'sfx/' + name, buf = this.buffers.get(key);
    if (!buf) { this.load(key); return; }
    const t = this.ctx.currentTime;
    if (this.lastSfx[name] && t - this.lastSfx[name] < minGap) return;
    this.lastSfx[name] = t;
    this._play(buf, this.soundBus, rate * (1 + (Math.random() - 0.5) * vary), vol);
  }
  _play(buf, bus, rate, vol) {
    const c = this.ctx, src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf; src.playbackRate.value = rate; g.gain.value = vol;
    src.connect(g); g.connect(bus); src.start();
    return src;
  }
  pip(instrument) {
    if (!this.ctx || this.settings.mute || !instrument) return;
    const n = PIP_ALIAS[instrument] || instrument, buf = this.buffers.get('pips/' + n);
    if (!buf) { this.load('pips/' + n); return; }
    this._play(buf, this.soundBus, this.data?.pips?.[n] ?? 1, 0.55);
  }
  chime(friend) { this.sfx('find-chime', { rate: this.data?.chime?.[friend] ?? 1, vol: 0.8, minGap: 0.2 }); }
}

export const audio = new GameAudio();
export const pipName = (p) => PIP_ALIAS[p] || p;
