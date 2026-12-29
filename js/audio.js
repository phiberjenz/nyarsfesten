// All ljud syntetiseras: dova smällar, knaster, kyrkklockor och ett helt musikspår i 120 bpm.
class Sound {
  constructor() { this.on = true; this.voices = 0; }
  init() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume().catch(() => { }); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.c = new C(); if (c.state === 'suspended') c.resume().catch(() => { });
    const G = v => { const g = c.createGain(); g.gain.value = v; return g; };
    this.master = G(this.on ? .85 : 0); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .22; this.master.connect(comp).connect(c.destination);
    this.fx = G(.8); this.music = G(.52); this.fx.connect(this.master); this.music.connect(this.master);
    const n = c.sampleRate, buf = (s, f) => { const b = c.createBuffer(2, n * s, n); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); f(d, k); } return b; };
    this.noise = buf(3, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    this.crk = buf(1.5, d => { for (let j = 0; j < 150; j++) { const s = Math.random() ** .7 * 1.3 * n | 0, a = Math.random() ** 2 * .9; for (let i = 0; i < 260 && s + i < d.length; i++) d[s + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / 42); } });
    const rev = this.rev = c.createConvolver(); rev.buffer = buf(3.2, d => { let l = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; l += ((Math.random() * 2 - 1) - l) * (.5 - .42 * t); d[i] = l * (1 - t) ** 2.6; } }); rev.connect(G(.5)).connect(this.master); this.rev.out = 1;
    const dl = this.dly = c.createDelay(1), fb = G(.36), lp = c.createBiquadFilter(); dl.delayTime.value = .375; lp.frequency.value = 2600; dl.connect(lp).connect(fb).connect(dl); lp.connect(this.music); lp.connect(rev);
  }
  get live() { return this.c && this.c.state === 'running'; }
  set(on) { this.on = on; if (this.c) this.master.gain.setTargetAtTime(on ? .85 : 0, this.c.currentTime, .05); }
  pan(x) { const p = this.c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, x)) * .75; return p; }
  hit(buf, t, dur, type, f0, f1, g, x, rev = 0, q = .7) { // filtrerat brus
    const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), p = this.pan(x); s.buffer = buf; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0004, t + dur);
    s.connect(f).connect(a).connect(p); p.connect(this.fx); if (rev) { const r = c.createGain(); r.gain.value = rev; p.connect(r).connect(this.rev); } s.start(t, Math.random()); s.stop(t + dur); this.voices++; s.onended = () => this.voices--;
  }
  boom(x, size, type) {
    if (!this.live || this.voices > 34) return; const c = this.c, t = c.currentTime + .09, g = Math.min(1, .38 + size * .3);
    this.hit(this.noise, t, 1.1 + size * .4, 'lowpass', 1500, 60, g, x, .55); this.hit(this.noise, t, .09, 'bandpass', 2400, 700, g * .35, x, .2);
    const o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(34, t + .5); a.gain.setValueAtTime(g * .9, t); a.gain.exponentialRampToValueAtTime(.001, t + .75); o.connect(a).connect(this.fx); o.start(t); o.stop(t + .8);
    if (type === 'tarpil' || type === 'glitter') this.hit(this.crk, t + .5, 1.4, 'highpass', 3600, 5200, .16, x, .25);
  }
  lift(x, size) { if (!this.live || this.voices > 26) return; const t = this.c.currentTime; this.hit(this.noise, t, .22, 'lowpass', 420, 70, .3 * size, x, .15); this.hit(this.noise, t, .95, 'bandpass', 900, 2600, .022, x, .1, 5); }
  crackle(x, size) { if (!this.live) return; this.hit(this.crk, this.c.currentTime, 1.4, 'highpass', 2400, 3800, .5 * Math.min(1.2, size), x, .35); }

  // --- Musik
  tone(type, m, t, dur, g, { cut = 0, det = 0, att = .005, rel = .08, dly = 0, rev = 0, to = 0 } = {}) {
    const c = this.c, o = c.createOscillator(), a = c.createGain(); let n = a; o.type = type; o.frequency.setValueAtTime(440 * 2 ** ((m - 69) / 12), t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur); o.detune.value = det;
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + att); a.gain.setValueAtTime(g, Math.max(t + att, t + dur - rel)); a.gain.linearRampToValueAtTime(.0001, t + dur + rel);
    if (cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(120, cut * .35), t + dur + rel); o.connect(f).connect(a); } else o.connect(a);
    n.connect(this.music); if (dly) { const d = c.createGain(); d.gain.value = dly; n.connect(d).connect(this.dly); } if (rev) { const d = c.createGain(); d.gain.value = rev; n.connect(d).connect(this.rev); } o.start(t); o.stop(t + dur + rel + .02);
  }
  nz(t, dur, type, f0, f1, g, up) { const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); if (up) { a.gain.setValueAtTime(.0005, t); a.gain.exponentialRampToValueAtTime(g, t + dur); a.gain.linearRampToValueAtTime(0, t + dur + .03); } else { a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0005, t + dur); } s.connect(f).connect(a).connect(this.music); s.start(t, Math.random()); s.stop(t + dur + .04); }
  kick(t, g = .95) { this.tone('sine', 57, t, .2, g, { to: 42, att: .002, rel: .1 }); this.nz(t, .02, 'highpass', 1500, 3000, .22); }
  clap(t, g = .4) { for (const d of [0, .012, .024]) this.nz(t + d, d === .024 ? .19 : .02, 'bandpass', 1700, 1300, g * 1.6); }
  hat(t, g = .13, d = .04) { this.nz(t, d, 'highpass', 8000, 9500, g); }
  bell(t, m = 50, g = .3) { if (!this.live) return; for (const [r, a, d] of [[.5, .5, 5], [1, 1, 4], [1.19, .6, 2.8], [1.5, .4, 2.2], [2, .7, 2], [2.52, .3, 1.2], [3.01, .22, .9], [4.1, .16, .6]]) { const c = this.c, o = c.createOscillator(), v = c.createGain(); o.frequency.value = 440 * 2 ** ((m - 69) / 12) * 2 * r; v.gain.setValueAtTime(g * a, t); v.gain.exponentialRampToValueAtTime(.0003, t + d); o.connect(v); v.connect(this.music); const w = c.createGain(); w.gain.value = .5; v.connect(w).connect(this.rev); o.start(t); o.stop(t + d); } }

  // En sextondel i taget; bar räknas från showens början
  step(i, t) {
    const bar = i >> 4, s = i & 15, beat = s >> 2, on = s % 4 === 0;
    const CH = { Bm: [47, 62, 66, 71], G: [43, 59, 62, 67], D: [50, 62, 66, 69], A: [45, 61, 64, 69], Em: [40, 59, 64, 67] };
    const pad = (c, g, cut, bars = 1) => { for (const m of CH[c].slice(1)) for (const d of [-9, 8]) this.tone('sawtooth', m, t, 2 * bars - .1, g, { cut, det: d, att: .25, rel: .35, rev: .4 }); };
    const arp = (c, g, cut) => { const n = CH[c], o = [1, 2, 3, 2, 1, 3, 2, 3][(i >> 0) % 8]; this.tone('triangle', n[o] + (s % 8 > 3 ? 12 : 0) + 12, t, .09, g, { rel: .12, dly: .42, rev: .25 }); if (cut) this.tone('sawtooth', n[o] + 12, t, .07, g * .4, { cut, dly: .2 }); };
    const bass = (c, g) => { this.tone('sawtooth', CH[c][0] - 12, t, .17, g, { cut: 520 }); this.tone('sine', CH[c][0] - 12, t, .2, g * 1.2); };
    if (bar < 32) {
      const c = ['Bm', 'G', 'D', 'A'][bar % 4]; if (!s) pad(c, bar < 16 ? .035 : .042, bar < 8 ? 700 : bar < 16 ? 1200 : 2600); if (s % 2 === 0 || bar >= 16) arp(c, bar < 8 ? .11 : .13, bar >= 16 ? 2600 : 0);
      if (bar >= 8 && s % 4 === 2) this.hat(t); if (bar >= 8 && on) bass(c, .13); if (bar >= 12 && bar < 16 && beat % 2 === 0 && on) this.kick(t, .6);
      if (bar === 15 && !s) this.nz(t, 1.98, 'bandpass', 500, 7000, .3, 1);
      if (bar >= 16) { if (on) this.kick(t); if (s === 4 || s === 12) this.clap(t); if (s % 2 === 0 && !on) bass(c, .17); if (s % 2) this.hat(t, .05, .025);
        const L = [[78, 0, 6], [76, 6, 4], [74, 10, 6], [74, 16, 6], [71, 22, 10], [69, 32, 6], [74, 38, 4], [78, 42, 6], [76, 48, 14]]; const q = i % 64; for (const [m, a, d] of L) if (a === q) for (const e of [-6, 6]) this.tone('sawtooth', m, t, d * .125 * .92, bar < 24 ? .05 : .065, { cut: 3800, det: e, dly: .3, rev: .3 }); }
    } else if (bar < 44) {
      const c = ['G', 'A', 'Bm', 'D'][(bar >> 1) % 4]; if (!s && bar % 2 === 0) pad(c, .045, 1100, 2); if (s % 4 === 0 || s === 6 || s === 14) arp(c, .12, 0); if (!s) this.tone('sine', CH[c][0] - 12, t, 1.7, .2, { att: .1, rel: .2 });
      const L = [[74, 0, 8], [78, 8, 8], [76, 32, 12], [73, 48, 8], [71, 64, 12], [74, 80, 8], [69, 96, 24]]; for (const [m, a, d] of L) if (a === i % 128) this.tone('triangle', m, t, d * .125, .16, { att: .03, rel: .3, dly: .35, rev: .5 });
    } else if (bar < 51) {
      const c = ['Em', 'G', 'A', 'A'][(bar - 44) % 4]; if (!s) pad(c, .04, 900 + (bar - 44) * 420); if (s % 2 === 0) { arp(c, .12, 1500 + (bar - 44) * 300); bass(c, .13); } if (on) this.kick(t, .7); if (bar >= 48 && s % 2 === 0) this.clap(t, .09 + (bar - 48) * .05);
      if (bar === 47 && !s) this.nz(t, 7.9, 'bandpass', 300, 6500, .26, 1);
    } else if (bar < 56) { // tio sekunder, ett slag i sekunden
      if (s % 8 === 0) { this.kick(t, 1); this.tone('triangle', 57 + (i - 816) / 8, t, .3, .26, { rev: .6, dly: .3 }); this.tone('sine', 33, t, .7, .3); } if (bar >= 54) { const n = bar === 55 ? 1 : 2; if (s % n === 0) this.clap(t, .05 + (i - 864) * .007); } if (bar === 53 && !s) this.nz(t, 5.95, 'bandpass', 250, 9000, .4, 1);
    } else if (bar < 73) { // Auld Lang Syne (trad.)
      const b = bar - 56, H = [['D', 'D'], ['A', 'A'], ['D', 'D'], ['G', 'G'], ['D', 'D'], ['A', 'A'], ['G', 'A'], ['D', 'D']], c = b === 16 ? 'D' : H[b % 8][beat > 1 ? 1 : 0];
      if (!s && b < 16) for (const m of CH[c].slice(1)) for (const d of [-10, 0, 10]) this.tone('sawtooth', m, t, 1.92, .034, { cut: 3600, det: d, att: .02, rel: .1, rev: .3 });
      if (b < 16) { if (on) this.kick(t); if (s === 4 || s === 12) this.clap(t, .42); if (s % 2 === 0 && !on) bass(c, .18); if (s % 4 === 2) this.hat(t, .15, .07); arp(c, .055, 0); if (!s && b % 8 === 0) this.nz(t, 2.4, 'highpass', 4200, 7000, .32); }
      const M = [[74, 74, 74, 78], [76, 74, 76, 78], [74, 74, 78, 81], [83, 0, 0, 83], [81, 78, 78, 74], [76, 74, 76, 78], [74, 71, 71, 69], [74, 0, 0, 83], [81, 78, 78, 74], [76, 74, 76, 83], [81, 78, 78, 81], [83, 0, 0, 86], [81, 78, 78, 74], [76, 74, 76, 78], [74, 71, 71, 69], [74, 0, 0, 0]][b];
      if (M) { const w = { 0: 0, 6: 1, 8: 2, 12: 3 }[s]; if (w !== undefined && M[w]) { const d = [M[1] ? .72 : 1.45, .24, .47, .47][w]; for (const [o, g] of [[0, .085], [-12, .06]]) for (const e of [-7, 7]) this.tone('sawtooth', M[w] + o, t, d, g, { cut: 5200, det: e, dly: .2, rev: .35 }); this.tone('triangle', M[w] + 12, t, d, .07, { rev: .3 }); } }
      if (b === 16 && !s) { pad('D', .06, 2600, 3); this.kick(t); this.nz(t, 4, 'highpass', 3800, 6000, .34); this.tone('sine', 38, t, 4, .3, { rel: 1.5 }); }
    }
    if (bar >= 56 && bar < 68 && !s) this.bell(t, 50, .15); // tolv slag från domkyrkan
  }
}
