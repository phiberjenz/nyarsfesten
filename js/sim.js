// Partiklar på CPU. Världen: x i mitten, y=0 vid vattnet, y=1 vid skärmens överkant, z är djup.
const MAX = 46000, ST = 21;
const X = 0, Y = 1, Z = 2, VX = 3, VY = 4, VZ = 5, AGE = 6, LIFE = 7, RAD = 8, CR = 9, DR = 12, DRAG = 15, GRAV = 16, FX = 17, PX = 18, PY = 19, EM = 20;
const F = { PLAIN: 0, TRAIL: 1, STROBE: 2, CRACKLE: 3, SPLIT: 4, EMBER: 5, SHAPE: 6 };
// Färger efter metallsalterna som ger dem
const COL = { strontium: [3.4, .34, .2], barium: [.45, 2.9, .75], koppar: [.32, .85, 3.6], natrium: [3.4, 1.75, .3], guld: [3, 1.35, .34], titan: [2.7, 2.8, 3], rosa: [3.3, .5, 1.7], turkos: [.3, 2.5, 2.5], violett: [1.6, .5, 3.4], kol: [2.1, .72, .15] };
const HUES = ['strontium', 'barium', 'koppar', 'natrium', 'rosa', 'turkos', 'violett'];
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const pick = a => a[Math.random() * a.length | 0];

// Former som punktmoln, normaliserade till bredd eller höjd 1
const Shapes = {
  cache: {},
  sample(key, draw, w, h, step, max) {
    if (this.cache[key]) return this.cache[key];
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; draw(g, w, h);
    const d = g.getImageData(0, 0, w, h).data, p = []; let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (d[(y * w + x) * 4 + 3] > 120) { p.push([x, y, d[(y * w + x) * 4 + 1] > 120]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    while (p.length > max) p.splice(Math.random() * p.length | 0, 1);
    const k = Math.max(1, y1 - y0), out = { pts: p.map(q => [(q[0] - (x0 + x1) / 2) / k, ((y0 + y1) / 2 - q[1]) / k, q[2]]), w: (x1 - x0) / k };
    return this.cache[key] = out;
  },
  text(s) { const w = Math.max(200, s.length * 90 + 60); return this.sample('t' + s, g => { g.font = '900 120px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, 90, w - 10); }, w, 180, s.length < 3 ? 5 : 6, 1500); },
  heart() { const p = []; for (let i = 0; i < 150; i++) { const t = i / 150 * Math.PI * 2; p.push([Math.sin(t) ** 3 * .55, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 29 + .08]); } return { pts: p, w: 1.1 }; },
  horse() { // rött blir hästens färg, vitt blir seldon och sadel
    return this.sample('horse', g => {
      g.fillStyle = '#f00'; g.fill(new Path2D('M62 262 L60 168 Q56 118 96 112 Q130 122 160 110 Q170 66 192 40 L190 16 L206 30 L214 14 L222 36 Q252 52 268 92 Q272 112 252 114 Q236 112 224 104 Q222 132 222 160 L224 262 L184 262 L178 192 Q142 204 106 192 L102 262 Z'));
      g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 9; const l = d => g.stroke(new Path2D(d));
      g.fill(new Path2D('M114 116 Q138 124 160 112 Q160 150 137 156 Q114 150 114 116 Z')); l('M222 38 Q206 62 232 104'); l('M170 92 Q194 122 224 122'); l('M66 236 L98 236'); l('M186 236 L218 236');
      g.clearRect(226, 60, 10, 10);
    }, 320, 280, 6, 1100);
  }
};

class Sim {
  constructor() { this.p = new Float32Array(MAX * ST); this.n = 0; this.shells = []; this.lights = []; this.smoke = []; this.onBoom = this.onLift = this.onCrackle = () => { }; this.A = 2; this.calm = false; this.later = []; }
  get k() { return Math.min(1, Math.max(.5, this.A * .62)); }
  star(x, y, z, vx, vy, vz, life, rad, c, d, drag, grav, fx) {
    if (this.n >= MAX) return; const p = this.p, i = this.n++ * ST;
    p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = vx; p[i + 4] = vy; p[i + 5] = vz; p[i + 6] = 0; p[i + 7] = life; p[i + 8] = rad;
    p[i + 9] = c[0]; p[i + 10] = c[1]; p[i + 11] = c[2]; p[i + 12] = d[0]; p[i + 13] = d[1]; p[i + 14] = d[2]; p[i + 15] = drag; p[i + 16] = grav; p[i + 17] = fx; p[i + 18] = NaN; p[i + 19] = 0; p[i + 20] = 0;
  }
  light(x, y, c, i, fade = 3.2) { this.lights.push({ x, y, c, i: i * (this.calm ? .35 : 1), fade }); if (this.lights.length > 24) this.lights.shift(); }
  puff(x, y, r, a) { this.smoke.push({ x, y, r, a, t: 0, vx: rnd(.012, .004), vy: rnd(.006, -.003) }); if (this.smoke.length > 150) this.smoke.shift(); }
  // Skjut så att pjäsen briserar efter `rise` sekunder i (x,y)
  launch(type, x, y, size = 1, a, b, opt = {}) {
    const rise = opt.rise ?? 1.35; const lx = opt.from ?? x * .82 + rnd(.05, -.05);
    this.shells.push({ type, lx, x, y, size, a: a || COL[pick(HUES)], b, opt, t: 0, rise, em: 0, px: lx, py: 0 }); this.onLift(lx, size);
  }
  comet(x, vx, vy, c, life = 1.5) { this.star(x, .02, 0, vx, vy, rnd(.05, -.05), life, 1.5, c, c, .75, .34, F.TRAIL); }
  sphere(n, f) { const g = Math.PI * (3 - Math.sqrt(5)), r = rnd(6.28); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), t = i * g + r; f(q * Math.cos(t), y, q * Math.sin(t), i); } }
  burst(type, x, y, size = 1, a = COL.guld, b, opt = {}) {
    const k = this.k * size, S = (dx, dy, dz, v, ...r) => this.star(x, y, 0, dx * v, dy * v, dz * v, ...r); let loud = size, c = a, lum = 1;
    b = b || a;
    switch (type) {
      case 'pion': this.sphere(230 * Math.min(1.5, size) | 0, (u, v, w) => S(u, v, w, k * .62 * rnd(1.04, .94), rnd(2, 1.5), 1.35, a, b, 2, .11, F.PLAIN)); this.sphere(60, (u, v, w) => S(u, v, w, k * .27, rnd(1.6, 1.2), 1.2, b, COL.titan, 2, .1, F.PLAIN)); break;
      case 'krysantemum': this.sphere(130 * Math.min(1.4, size) | 0, (u, v, w) => S(u, v, w, k * .7 * rnd(1.04, .92), rnd(2.4, 1.9), 1.25, a, b, 1.9, .1, F.TRAIL)); break;
      case 'tarpil': c = COL.guld; this.sphere(135 * Math.min(1.4, size) | 0, (u, v, w) => S(u, v + .12, w, k * .55 * rnd(1.05, .85), rnd(4.6, 3.5), 1.15, COL.guld, COL.kol, 1.55, .135, F.TRAIL)); break;
      case 'palm': c = b === a ? COL.guld : a; for (let i = 0; i < 13; i++) { const t = i / 13 * 6.283 + rnd(.2), e = rnd(.75, .1); for (let j = 0; j < 7; j++) S(Math.cos(t) * Math.cos(e) + rnd(.05, -.05), Math.sin(e) + rnd(.05, -.05), Math.sin(t) * Math.cos(e), k * rnd(.62, .5), rnd(2.5, 2), 1.9, c, COL.kol, 1.5, .2, F.TRAIL); } break;
      case 'saturnus': { this.sphere(130, (u, v, w) => S(u, v, w, k * .4, rnd(2, 1.6), 1.3, a, a, 2, .1, F.PLAIN)); const t = rnd(.6, -.6), q = rnd(.55, .3); for (let i = 0; i < 90; i++) { const r = i / 90 * 6.283, u = Math.cos(r), w = Math.sin(r), v = w * q; S(u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t), w * .8, k * .82, rnd(2.1, 1.8), 1.35, b, b, 2, .1, F.PLAIN); } break; }
      case 'korsett': this.sphere(20, (u, v, w) => S(u, v, w * .6, k * .62, .72, 1.9, a, b, 1.5, .1, F.SPLIT)); lum = .7; break;
      case 'knaster': this.sphere(150 * Math.min(1.4, size) | 0, (u, v, w) => S(u, v, w, k * .6 * rnd(1.06, .8), rnd(2, 1.15), 1.1, a, COL.guld, 1.9, .1, F.CRACKLE)); setTimeout(() => this.onCrackle(x, size), 1050); break;
      case 'glitter': c = COL.titan; this.sphere(190 * Math.min(1.4, size) | 0, (u, v, w) => S(u, v, w, k * .55 * rnd(1.1, .5), rnd(3.4, 2), 1.5, COL.titan, b === a ? COL.titan : b, 1.7, .075, F.STROBE)); break;
      case 'hjarta': this.form(Shapes.heart(), x, y, k * .5, 3.6, 2.6, a, a, 1.7); break;
      case 'hast': c = COL.strontium; this.form(Shapes.horse(), x, y, k * .56, 3.6, 3.8, [3, .13, .06], [3, 2.5, 1.5], 1.25, true); break;
      case 'text': { const s = Shapes.text(opt.text || '2027'), h = Math.min(.34 * size, this.A * .86 / s.w); this.form(s, x, y, h, opt.drag || 4.2, opt.life || 3.4, a, b, opt.life < 1.5 ? 1.25 : 1.4); break; }
    }
    this.light(x, y, c, .95 * lum * Math.min(1.6, size), type === 'tarpil' ? 1.1 : 2.4);
    this.sphere(1, () => this.star(x, y, 0, 0, 0, 0, .12, 9 * size, [6, 6, 6], c, 1, 0, F.PLAIN));
    if (!opt.clean) for (let i = 0; i < 3; i++) this.puff(x + rnd(.1, -.1) * k, y + rnd(.1, -.1) * k, rnd(.17, .1) * k, .12);
    if (!opt.mute) this.onBoom(x, loud, type);
  }
  form(s, x, y, h, drag, life, a, b, rad, two) { const at = life < 1.5 ? .9 : 0; rad *= Math.min(1, Math.max(.55, h / .3)); for (const q of s.pts) { const c = two && q[2] ? b : a; this.star(x + q[0] * h * at, y + q[1] * h * at, 0, q[0] * h * drag * (1 - at), q[1] * h * drag * (1 - at), 0, life * rnd(1, .82), rad, c, two ? c : b, drag, .012, F.SHAPE); } }
  step(dt, t) {
    const p = this.p; let i = 0;
    for (const s of this.shells) {
      s.t += dt; const q = Math.min(1, s.t / s.rise), e = 1 - (1 - q) ** 2; const nx = s.lx + (s.x - s.lx) * q + Math.sin(s.t * 21) * .0016, ny = .015 + (s.y - .015) * e;
      if (!s.opt.ghost) { this.star(s.px, s.py || ny, 0, (nx - s.px) / dt, (ny - s.py) / dt, 0, .05, 1.25, COL.guld, COL.guld, 0, 0, F.PLAIN); for (let j = 0; j < 2; j++) this.star(nx, ny, 0, rnd(.025, -.025), rnd(0, -.06), 0, rnd(.6, .25), .7, COL.guld, COL.kol, 1, .08, F.EMBER); }
      s.px = nx; s.py = ny; if (s.t >= s.rise) { s.dead = 1; this.burst(s.type, s.x, s.y, s.size, s.a, s.b, s.opt); }
    }
    this.shells = this.shells.filter(s => !s.dead);
    while (i < this.n) {
      const o = i * ST; const age = p[o + AGE] += dt, life = p[o + LIFE], fx = p[o + FX];
      if (age >= life) {
        const x = p[o], y = p[o + 1], z = p[o + 2];
        if (fx === F.SPLIT) { const c = [p[o + DR], p[o + DR + 1], p[o + DR + 2]], r = rnd(1.5), v = .3 * this.k; for (let j = 0; j < 4; j++) this.star(x, y, z, p[o + VX] * .3 + Math.cos(r + j * 1.5708) * v, p[o + VY] * .3 + Math.sin(r + j * 1.5708) * v, 0, rnd(1.15, .9), 1.35, c, c, 1.5, .12, F.TRAIL); }
        else if (fx === F.CRACKLE) for (let j = 0; j < 6; j++) { const r = rnd(6.28), v = rnd(.22, .08); this.star(x, y, z, Math.cos(r) * v, Math.sin(r) * v, 0, rnd(.24, .1), 1, [4, 3.3, 2.2], COL.guld, 4, .05, F.PLAIN); }
        // Sista partikeln flyttas in; den som just lades till kan vara den
        this.n--; if (i !== this.n) p.copyWithin(o, this.n * ST, this.n * ST + ST); continue;
      }
      const d = Math.exp(-p[o + DRAG] * dt); p[o + VX] *= d; p[o + VY] = p[o + VY] * d - p[o + GRAV] * dt; p[o + VZ] *= d;
      p[o] += (p[o + VX] + .006) * dt; p[o + 1] += p[o + VY] * dt; p[o + 2] += p[o + VZ] * dt;
      if (fx === F.TRAIL) { p[o + EM] += dt * (this.n > MAX * .7 ? 9 : 30) * (1 - .6 * age / life); while (p[o + EM] > 1) { p[o + EM]--; this.star(p[o] - p[o + VX] * dt * Math.random(), p[o + 1] - p[o + VY] * dt * Math.random(), p[o + 2], p[o + VX] * .12 + rnd(.012, -.012), p[o + VY] * .12 + rnd(.012, -.012), 0, rnd(.95, .35), .62, [p[o + CR] * .5, p[o + CR + 1] * .5, p[o + CR + 2] * .5], COL.kol, 1.5, .07, F.EMBER); } }
      i++;
    }
    for (const l of this.lights) l.i *= Math.exp(-l.fade * dt); this.lights = this.lights.filter(l => l.i > .004).sort((a, b) => b.i - a.i);
    for (const s of this.smoke) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * .016; } this.smoke = this.smoke.filter(s => s.t < 9);
    this.t = t;
  }
  write(out, px) {
    let k = 0;
    for (const s of this.smoke) {
      let r = .0035, g = .005, b = .006; for (let i = 0; i < Math.min(6, this.lights.length); i++) { const l = this.lights[i], d = (l.x - s.x) ** 2 + (l.y - s.y) ** 2, q = l.i * .05 / (.12 + d * 6); r += l.c[0] * q; g += l.c[1] * q; b += l.c[2] * q; }
      out[k++] = s.x; out[k++] = s.y; out[k++] = s.x; out[k++] = s.y; out[k++] = s.r; out[k++] = r; out[k++] = g; out[k++] = b; out[k++] = s.a * Math.min(1, s.t * 3) * (1 - s.t / 9);
    }
    const p = this.p, base = 1.25 * px, lum = Math.sqrt(this.k);
    for (let i = 0; i < this.n; i++) {
      const o = i * ST, w = 1 / (1 + p[o + Z] * .55), x = p[o] * w, y = .45 + (p[o + 1] - .45) * w, q = p[o + AGE] / p[o + LIFE], fx = p[o + FX];
      let f = q < .55 ? 1 : (1 - q) / .45; f *= f * lum; if (fx === F.EMBER) f = lum * (1 - q) * (.55 + .45 * Math.random());
      if (fx === F.STROBE) f *= q < .16 ? .5 : this.calm ? .5 : Math.random() < .16 ? 2.3 : .03; if (fx === F.SHAPE) f *= .8 + .2 * Math.random();
      const m = Math.min(1, Math.max(0, (q - .3) * 2.6));
      const ox = p[o + PX]; out[k] = ox === ox ? ox : x; out[k + 1] = ox === ox ? p[o + PY] : y; out[k + 2] = x; out[k + 3] = y; p[o + PX] = x; p[o + PY] = y;
      out[k + 4] = base * p[o + RAD] * w * (.75 + .25 * f); for (let c = 0; c < 3; c++) out[k + 5 + c] = (p[o + CR + c] * (1 - m) + p[o + DR + c] * m) * f; out[k + 8] = 1; k += 9;
    }
    return { smoke: this.smoke.length, stars: this.n };
  }
}
