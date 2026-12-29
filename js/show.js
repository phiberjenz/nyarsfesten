// Koreografin: varje brisad ligger på ett taktslag. 120 bpm, tolvslaget på takt 56 = 112 sekunder in.
const MIDNIGHT = 112, SHOW_END = 158;
function yearToCelebrate(d = new Date()) { return d.getMonth() < 6 ? d.getFullYear() : d.getFullYear() + 1; }
function buildShow(A, year) {
  const q = [], hw = Math.min(A / 2 * .82, 1.25), C = COL; let seed = 11; const R = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  // sh: brisad i takt `bar`, slag `beat`; x är -1..1 över bredden
  const sh = (bar, beat, type, x, y, size, a, b, opt) => { const t = bar * 2 + beat * .5, rise = opt?.rise ?? 1.35; q.push({ at: t - rise, f: s => s.launch(type, x * hw, y, size, a, b, { ...opt, rise }) }); };
  const now = (bar, beat, f) => q.push({ at: bar * 2 + beat * .5, f });
  const fan = (bar, beat, c, n = 9, x = 0, spread = .5, v = 1.15) => now(bar, beat, s => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) * 2 - 1 : 0; s.comet(x * hw, t * spread, v * (1 - .22 * t * t), c); } s.light(x * hw, .1, c, .5); s.onLift(x * hw, 1.6); });
  const sweep = (bar, beat, c, dir = 1, n = 12, over = 2) => { for (let i = 0; i < n; i++) now(bar, beat + i / n * over, s => { const u = (i / (n - 1) * 2 - 1) * dir; s.comet(u * hw, -u * .16, .98, c, 1.3); s.onLift(u * hw, .55); }); };
  const hue = i => C[HUES[i % HUES.length]];

  // Takt 1-8: ensamma pjäser i det stilla
  [['tarpil', 0, .7, 1.15], ['pion', -.5, .62, .8], ['pion', .5, .66, .8], ['tarpil', -.25, .74, 1], ['saturnus', .35, .68, .9], ['krysantemum', -.6, .64, .85], ['krysantemum', .6, .66, .85]].forEach((v, i) => sh(i + 1, 0, ...v, hue(i + 2), hue(i + 4)));
  // 8-16: fråga och svar
  for (let b = 8; b < 16; b++) { const s = b % 2 ? 1 : -1; sh(b, 0, ['pion', 'glitter', 'saturnus', 'krysantemum'][b % 4], s * (.3 + R() * .4), .58 + R() * .2, .85, hue(b), C.titan); sh(b, 2, 'pion', -s * (.3 + R() * .4), .5 + R() * .2, .65, hue(b + 3), hue(b)); }
  sweep(15, 0, C.titan, 1, 16, 4);
  // 16-32: fullt tempo
  for (let b = 16; b < 32; b++) {
    const m = b % 4, c = hue(b >> 1), d = hue((b >> 1) + 3);
    if (m === 0) { fan(b, 0, c, 11); sh(b, 0, 'krysantemum', 0, .72, 1.2, c, d); sh(b, 2, 'pion', -.65, .55, .8, d); sh(b, 3, 'pion', .65, .55, .8, d); }
    if (m === 1) { sh(b, 0, 'korsett', -.45, .66, 1, c, d); sh(b, 1, 'korsett', .45, .66, 1, d, c); sh(b, 2, 'korsett', 0, .76, 1.1, C.titan, c); fan(b, 2, C.guld, 5, -.8, .24); fan(b, 3, C.guld, 5, .8, .24); }
    if (m === 2) { sh(b, 0, 'knaster', -.6, .62, 1, c); sh(b, 2, 'knaster', .6, .66, 1, d); sweep(b, 0, d, b % 8 < 4 ? 1 : -1); }
    if (m === 3) { sh(b, 0, 'palm', 0, .66, 1.1, C.guld); for (let i = 0; i < 4; i++) sh(b, 2 + i * .5, 'pion', -.75 + i * .5, .5 + .1 * (i % 2), .6, hue(b + i), C.titan); }
  }
  sh(31, 3, 'glitter', 0, .72, 1.3, C.titan); sh(31, 3, 'glitter', -.6, .6, 1, C.titan); sh(31, 3, 'glitter', .6, .6, 1, C.titan);
  // 32-44: vila med figurer
  sh(33, 0, 'hjarta', 0, .66, 1.15, C.strontium); sh(34, 2, 'hjarta', -.6, .56, .75, C.rosa); sh(35, 0, 'hjarta', .6, .56, .75, C.rosa);
  sh(37, 0, 'hast', 0, .63, 1.25); sh(38, 2, 'tarpil', -.65, .68, .9); sh(39, 0, 'tarpil', .65, .68, .9);
  sh(40, 2, 'saturnus', 0, .7, 1.1, C.turkos, C.guld); sh(41, 2, 'tarpil', -.35, .74, 1.1); sh(42, 2, 'tarpil', .35, .74, 1.1); sh(43, 2, 'glitter', 0, .7, 1.2, C.titan);
  // 44-51: trycket ökar
  for (let b = 44; b < 51; b++) { const n = b < 47 ? 2 : b < 49 ? 4 : 8; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; fan(b, i * 4 / n, hue(b + i), b < 48 ? 3 : 5, s * (.85 - .1 * (b - 44)), .16, .9 + (b - 44) * .05); } if (b % 2 === 0) sh(b, 0, 'krysantemum', (b % 4 ? .4 : -.4), .66, .9, hue(b), C.titan); }
  // 51-56: nedräkning, en siffra i sekunden
  for (let n = 10; n > 0; n--) { const b = 51 + (10 - n) * .5; now(b, 0, s => { s.burst('text', 0, .6, 1.2, n > 3 ? C.titan : C.guld, n > 3 ? C.koppar : C.strontium, { text: '' + n, life: 1, drag: 9, clean: 1, mute: 1 }); s.comet(-hw * .9, .05, .7, C.guld, .9); s.comet(hw * .9, -.05, .7, C.guld, .9); s.onLift(0, .8); }); }
  // 56: tolvslaget
  now(56, 0, s => s.burst('text', 0, .56, 1.15, C.titan, C.guld, { text: '' + year, life: 5.2, drag: 3.4 }));
  for (const x of [-.95, -.6, .6, .95]) sh(56, 0, 'krysantemum', x, .74, 1.05, C.guld, C.strontium); fan(56, 0, C.guld, 17, 0, .75, 1.1); sh(57, 0, 'pion', -.7, .8, .9, C.koppar, C.titan); sh(57, 2, 'pion', .7, .8, .9, C.koppar, C.titan);
  // 58-72: final till Auld Lang Syne, i blått och guld för flaggan
  const T = ['krysantemum', 'pion', 'knaster', 'saturnus', 'korsett', 'glitter', 'palm'];
  for (let b = 58; b < 72; b++) {
    const rich = b >= 64; for (let i = 0; i < 4; i++) sh(b, i, T[(b * 3 + i) % 7], (i % 2 ? 1 : -1) * (.15 + R() * .75), .5 + R() * .3, .75 + R() * .35, (b + i) % 3 ? (i % 2 ? C.natrium : C.koppar) : hue(b + i), i % 2 ? C.koppar : C.guld);
    if (b % 2 === 0) fan(b, 0, b % 4 ? C.koppar : C.natrium, 9, 0, .55); if (rich) { sweep(b, 0, b % 2 ? C.natrium : C.koppar, b % 2 ? 1 : -1, 10, 3.5); sh(b, 2, 'krysantemum', 0, .76, 1.15, hue(b), C.titan); }
  }
  for (let i = 0; i < 8; i++) { sh(71, i * .5, 'knaster', -.9 + i * .257, .5 + .14 * (i % 3), .8, C.titan); fan(71, i * .5, C.titan, 5, .9 - i * .257, .2, 1.1); }
  // 72: en sista tårpil över hela sundet
  for (const [x, y, z] of [[0, .78, 1.7], [-.5, .7, 1.4], [.5, .7, 1.4], [-.95, .62, 1.2], [.95, .62, 1.2]]) sh(72, 0, 'tarpil', x, y, z);
  sh(75, 0, 'text', 0, .56, .85, C.guld, C.kol, { text: 'Gott nytt år', life: 3.4 });
  return q.sort((a, b) => a.at - b.at);
}
