// Tolvslaget: fyrverkeriet över Kalmar, tajmat så att "2027" tänds exakt vid måltiden.
const Natt = {
  R: null, on: false,
  open(target, rubrik, prov, mjuk) {
    const $ = id => document.getElementById(id), box = $('natt'); box.hidden = false; document.activeElement?.blur();
    if (!this.R) { try { this.R = new Renderer($('sky'), MAX + 200); } catch (e) { console.error(e); } }
    this.sim = new Sim(); this.stilla = matchMedia('(prefers-reduced-motion: reduce)').matches; this.sim.calm = this.stilla || !!mjuk; this.snd ??= new Sound(); this.snd.init(); if (this.snd.fx) this.snd.fx.gain.value = mjuk ? .22 : .8;
    const R = this.R, sim = this.sim, snd = this.snd, A = () => (R ? R.A : 1) / 2;
    sim.onBoom = (x, s, t) => snd.boom(x / A(), mjuk ? s * .5 : s, mjuk ? '' : t); sim.onLift = (x, s) => snd.lift(x / A(), s); sim.onCrackle = (x, s) => mjuk || snd.crackle(x / A(), s);
    this.goal = prov ? Date.now() + 13500 : target; this.show = null; this.done = false; this.on = true; this.T = 0; this.last = 0; this.wake = 4; this.idle = 0; this.next = 1;
    $('nattrubrik').textContent = rubrik; R?.resize(); this.lock();
    const id = this.id = (this.id || 0) + 1, loop = ms => { if (this.on && id === this.id) { requestAnimationFrame(loop); this.frame(ms); } }; requestAnimationFrame(loop);
  },
  async lock() { try { this.wl = await navigator.wakeLock?.request('screen'); } catch { } },
  close() { this.on = false; document.getElementById('natt').hidden = true; this.wl?.release?.().catch(() => { }); this.wl = null; if (this.snd?.c) this.snd.c.suspend().catch(() => { }); },
  frame(ms) {
    const $ = id => document.getElementById(id), { R, sim, snd } = this, raw = Math.min(.25, (ms - this.last) / 1000 || .016), dt = Math.min(.034, raw); this.last = ms; this.T += dt;
    const left = (this.goal - Date.now()) / 1000;
    if (!this.show && !this.done && left < MIDNIGHT) { const t = MIDNIGHT - left; this.show = { t, cues: buildShow(R ? R.A : 2, yearToCelebrate()).filter(c => c.at >= t - .3), i: 0, step: Math.ceil(Math.max(0, t) / .125), off: null }; }
    const s = this.show;
    if (s) {
      s.t += raw; if (left > 0 && Math.abs(s.t + left - MIDNIGHT) > .12) s.t = MIDNIGHT - left;
      while (s.i < s.cues.length && s.cues[s.i].at <= s.t) { const c = s.cues[s.i++]; if (s.t - c.at < 1) c.f(sim); }
      if (snd.live) { const o = snd.c.currentTime - s.t; s.off = s.off === null || Math.abs(o - s.off) > .06 ? o : s.off + (o - s.off) * .05; while (s.step * .125 < s.t + .16) { const at = s.step * .125 + s.off; if (at > snd.c.currentTime - .02) snd.step(s.step, Math.max(at, snd.c.currentTime)); s.step++; } }
      if (s.t > SHOW_END) { this.show = null; this.done = true; $('nattrubrik').textContent = 'Gott nytt år!'; }
    } else if (!this.stilla && (this.idle += dt) > this.next) { this.idle = 0; this.next = rnd(3.4, 1.8); if (R) sim.launch(pick(['pion', 'krysantemum', 'tarpil', 'saturnus', 'palm']), rnd(R.A * .4, -R.A * .4), rnd(.5, .34), rnd(.75, .5), undefined, COL[pick(HUES)]); }
    const n = Math.max(0, Math.ceil(left)), p2 = v => String(v).padStart(2, '0'), txt = this.done ? '' + yearToCelebrate() : n >= 86400 ? Math.floor(n / 86400) + ' dygn' : n >= 3600 ? `${Math.floor(n / 3600)}:${p2(Math.floor(n / 60) % 60)}:${p2(n % 60)}` : `${Math.floor(n / 60)}:${p2(n % 60)}`;
    if ($('nattur').textContent !== txt) $('nattur').textContent = txt;
    // Klockan syns under musiken men viker för siffrorna på himlen de sista elva sekunderna
    $('natt').classList.toggle('show', !!R && !!s && s.t > MIDNIGHT - 11.5); this.wake -= raw; $('natt').classList.toggle('still', this.wake < 0);
    if (R) { sim.A = R.A; sim.step(dt, this.T); const span = R.A + .6; R.frame(sim, this.T, dt, { x: ((this.T * .011 + R.A * .5 + .62) % span) - span / 2, y: -.115, d: 1 }, this.stilla ? 0 : 1); this.slow = raw > .024 && raw < .2 ? (this.slow || 0) + 1 : Math.max(0, (this.slow || 0) - .5); if (this.slow > 50 && R.scale > .5) { R.scale *= .8; R.resize(); this.slow = 0; } }
  },
};
addEventListener('resize', () => Natt.on && Natt.R?.resize());
for (const t of ['pointermove', 'pointerdown', 'keydown']) addEventListener(t, () => { Natt.wake = 3; if (Natt.on) Natt.snd.init(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && Natt.on) Natt.lock(); });
document.getElementById('nattut').onclick = () => Natt.close();
addEventListener('keydown', e => { if (e.key === 'Escape' && Natt.on) Natt.close(); });
