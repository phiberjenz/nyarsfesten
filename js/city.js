// Ritar Kalmar till två dukar: färg (belyses av fyrverkerierna) och sken (fönster, lyktor).
// Koordinater: x -800..800, y uppåt från vattenlinjen.
function drawCity(W, H) {
  const s = Math.max(W / 1600, H * 0.35 / 330);
  const cx = W / 2 / s < 700 ? -70 : 0;
  const mk = () => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.setTransform(s, 0, 0, -s, W / 2 - cx * s, H); return g;
  };
  const a = mk(), e = mk();
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Allt som målas i färglagret släcker skenet bakom sig.
  const path = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
  const cut = f => { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = '#000'; f(e); e.fill(); e.restore(); };
  const poly = (c, ...p) => { a.fillStyle = c; path(a, p); a.fill(); cut(g => path(g, p)); };
  const box = (c, x, y, w, h) => poly(c, [x, y], [x + w, y], [x + w, y + h], [x, y + h]);
  const oval = (c, x, y, rx, ry) => { const f = g => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); }; a.fillStyle = c; f(a); a.fill(); cut(f); };
  const glow = (c, x, y, w, h) => { e.fillStyle = c; e.fillRect(x, y, w, h); };
  const line = (c, w, ...p) => { a.strokeStyle = c; a.lineWidth = w; a.beginPath(); p.forEach((q, i) => i ? a.lineTo(q[0], q[1]) : a.moveTo(q[0], q[1])); a.stroke(); };
  const lamp = (x, y, r, c = '255,196,120') => {
    const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(.12, `rgba(${c},.8)`); g.addColorStop(.3, `rgba(${c},.34)`); g.addColorStop(1, `rgba(${c},0)`);
    e.fillStyle = g; e.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  const warm = () => ['#ffc877', '#ffb45c', '#ffd898', '#f7a24a', '#ffe6bd'][R() * 5 | 0];
  const windows = (x, y, w, h, dx, dy, ww, wh, p) => {
    for (let j = y; j + wh <= y + h; j += dy) for (let i = x; i + ww <= x + w; i += dx) {
      a.fillStyle = '#0b1417'; a.fillRect(i, j, ww, wh);
      if (R() < p) { e.globalAlpha = .45 + R() * .55; glow(warm(), i, j, ww, wh); e.globalAlpha = 1; }
    }
  };
  const SNOW = '#c9d9de', DARK = '#1a2428';
  // Hus med snötak
  const house = (x, w, h, c, roof, p = .42) => {
    box(c, x, 0, w, h);
    box('#00000038', x + w * .8, 0, w * .2, h);
    poly(DARK, [x - 1, h], [x + w + 1, h], [x + w * .82, h + roof], [x + w * .18, h + roof]);
    poly(SNOW, [x + w * .06, h + roof * .35], [x + w * .94, h + roof * .35], [x + w * .82, h + roof], [x + w * .18, h + roof]);
    if (R() < .7) { const k = x + w * (.25 + R() * .4); box('#4a2f29', k, h + roof * .6, 4, 9); box(SNOW, k - .5, h + roof * .6 + 9, 5, 1.6); }
    windows(x + 4, 9, w - 6, h - 12, 7.5, 11, 3.6, 6, p);
  };
  const gable = (x, w, h, c, p = .5) => {
    box(c, x, 0, w, h);
    poly(c, [x, h], [x + w, h], [x + w * .72, h + 12], [x + w / 2, h + 22], [x + w * .28, h + 12]);
    line(SNOW, 1.8, [x, h], [x + w * .28, h + 12], [x + w / 2, h + 22], [x + w * .72, h + 12], [x + w, h]);
    windows(x + 4, 9, w - 6, h - 10, 7.2, 11, 3.6, 6.4, p);
    a.fillStyle = '#0b1417'; a.fillRect(x + w / 2 - 1.8, h + 4, 3.6, 6); if (R() < .6) glow(warm(), x + w / 2 - 1.8, h + 4, 3.6, 6);
  };

  const shape = (c, f) => { a.fillStyle = c; f(a); a.fill(); cut(f); };
  // Barockhuv: klockformad kupol, lanternin, lök och spets
  const hood = (x, y, w, h, c, hi) => {
    const r = w / 2, bell = (k, q) => g => { g.beginPath(); g.moveTo(x - r * k, y); g.bezierCurveTo(x - r * k, y + h * .22, x - r * .3, y + h * .2, x - r * .26, y + h * .36); g.lineTo(x + r * q * .26, y + h * .36); g.bezierCurveTo(x + r * q * .3, y + h * .2, x + r * q, y + h * .22, x + r * q, y); g.closePath(); };
    shape(c, bell(1.1, 1.1)); shape(hi, bell(1.0, -.25));
    box('#2a3838', x - r * .24, y + h * .36, r * .48, h * .13); glow('#ffcf8a', x - r * .15, y + h * .375, r * .3, h * .1);
    oval(c, x, y + h * .55, r * .34, h * .085); poly(c, [x - r * .2, y + h * .6], [x + r * .2, y + h * .6], [x, y + h * .95]);
    line('#e2bd66', 1.5, [x, y + h * .9], [x, y + h * 1.06]);
  };
  const COP = '#4f8175', COPL = '#7db3a4', WALL = '#b9ab8e', WALL2 = '#9d8f74';

  // --- Långt bort: Öland och Ölandsbron
  const far = '#1f3034';
  const isle = [[330, 0]]; for (let x = 330; x <= 840; x += 15) isle.push([x, 9 + 3 * Math.sin(x * .03) + R() * 2]); isle.push([840, 0]); poly(far, ...isle);
  for (let i = 0; i < 46; i++) { e.globalAlpha = .3 + R() * .4; glow(warm(), 480 + R() * 340, 4 + R() * 5, 1.7, 1.7); } e.globalAlpha = 1;
  // Högbron ligger närmast fastlandet och sluttar sedan ner mot Öland
  const deck = x => x < 640 ? 24 + 38 * (1 - ((x - 640) / 230) ** 2) : 14 + 48 * Math.exp(-(((x - 640) / 92) ** 2));
  for (let x = 442, d = 27; x < 835; x += d, d = Math.max(11, d * .965)) { const h = deck(x); poly('#6e7f80', [x - 2.6, 0], [x + 2.6, 0], [x + 1.7, h], [x - 1.7, h]); poly('#8fa09f', [x - 6, h], [x + 6, h], [x + 2, h - 6], [x - 2, h - 6]); }
  const top = [], low = []; for (let x = 405; x <= 836; x += 6) { top.push([x, deck(x) + 3.4]); low.unshift([x, deck(x) - 1.6]); }
  poly('#93a3a2', ...top, ...low); line(SNOW, 1.2, ...top);
  for (let x = 412, d = 17; x < 834; x += d, d = Math.max(8, d * .975)) { const y = deck(x) + 3; line('#6e7f80', .8, [x, y], [x, y + 9]); lamp(x, y + 9.5, 7.5, '255,208,140'); }
  lamp(640, 58, 7, '90,255,150'); lamp(618, 56, 6, '255,70,50');

  // --- Fastlandet i dis bakom slottet
  const ridge = [[-830, 0], [-830, 30]];
  for (let x = -800; x <= 420; x += 14) { const h = 25 + 9 * Math.sin(x * .013 + 1) + R() * 12; ridge.push([x, h], [x + 14, h]); }
  ridge.push([434, 0]); poly('#25383d', ...ridge);
  for (let i = 0; i < 150; i++) { e.globalAlpha = .25 + R() * .4; glow(warm(), -800 + R() * 1210, 8 + R() * 22, 1.7, 2.1); } e.globalAlpha = 1;

  // --- Gamla stan och Stadsparken: låga trähus och kala träd
  const wood = ['#8a4a35', '#b59a5c', '#a8a08a', '#7b5a40', '#94643f', '#c0b392', '#6f7f78'];
  let x = -812, k = 0; while (x < -470) { const w = 27 + R() * 17; house(x, w, 27 + R() * 15, wood[k++ % 7], 12, .45); x += w + (R() < .25 ? 5 : 0); }
  const tree = (i, h) => { line('#243031', 2.1, [i, 0], [i, h * .55]); for (let j = 0; j < 11; j++) { const t = -1.15 + j * .23, l = h * (.42 + R() * .16); line('#46575a', .9, [i, h * (.32 + R() * .2)], [i + Math.sin(t) * l * .7, h * .42 + Math.cos(t) * l]); } };
  for (let i = -505; i < -385; i += 13 + R() * 5) tree(i, 40 + R() * 22);

  // --- Kvarnholmen: domkyrkan, vattentornet, gavlar mot hamnen
  // Gamla vattentornet
  box('#8a4631', 338, 0, 34, 116); box('#00000038', 362, 0, 10, 116); box('#9b523a', 333, 116, 44, 27); box('#00000038', 366, 116, 11, 27);
  for (let i = 337; i < 374; i += 7.6) { a.fillStyle = '#160d0a'; a.fillRect(i, 121, 3.6, 13); glow('#ffc071', i, 121, 3.6, 12); }
  windows(343, 34, 26, 76, 11, 22, 4, 11, .5); poly(DARK, [330, 143], [380, 143], [366, 161], [344, 161]); poly(SNOW, [334, 148], [376, 148], [366, 161], [344, 161]); box('#4a5a5c', 350, 161, 10, 8); poly(COP, [347, 169], [363, 169], [355, 184]);
  // Domkyrkan: korsformad barock utan mittorn, fyra hörntorn
  const dx = 176, stone = '#c2b28c', stone2 = '#a39370';
  for (const i of [-47, 47]) { box(stone2, dx + i - 9, 0, 18, 104); hood(dx + i, 104, 21, 42, COP, COPL); }
  box(stone, dx - 74, 0, 148, 66); box('#00000026', dx + 34, 0, 40, 66); box('#d8caa4', dx - 76, 64, 152, 4); poly(SNOW, [dx - 74, 68], [dx + 74, 68], [dx + 58, 80], [dx - 58, 80]);
  for (const i of [-66, 66]) { box(stone, dx + i - 11, 0, 22, 92); box('#00000030', dx + i + 4, 0, 7, 92); box('#d8caa4', dx + i - 12.5, 90, 25, 3.5); a.fillStyle = '#120f0b'; a.fillRect(dx + i - 3.5, 70, 7, 14); glow('#ffc071', dx + i - 3, 70, 6, 13); hood(dx + i, 93.5, 25, 48, COP, COPL); }
  box('#cdbd97', dx - 29, 0, 58, 88); poly('#cdbd97', [dx - 32, 88], [dx + 32, 88], [dx, 113]); line(SNOW, 2.4, [dx - 34, 88], [dx, 114], [dx + 34, 88]); box('#e0d2ae', dx - 31, 50, 62, 3);
  for (const i of [-23, -10, 7, 20]) { box('#ded0ab', dx + i, 0, 3.4, 50); box('#ded0ab', dx + i, 53, 3.4, 33); }
  a.fillStyle = '#120f0b'; a.fillRect(dx - 4.5, 0, 9, 25); glow('#ffb963', dx - 4, 0, 8, 23);
  shape('#120f0b', g => { g.beginPath(); g.ellipse(dx, 70, 4.6, 9, 0, 0, 7); }); e.fillStyle = '#ffd08a'; e.beginPath(); e.ellipse(dx, 70, 4, 8, 0, 0, 7); e.fill();
  for (const i of [-50, -39, 35, 46]) { a.fillStyle = '#120f0b'; a.fillRect(dx + i, 26, 5, 24); glow('#ffb963', dx + i + .4, 26, 4.2, 23); }
  lamp(dx, 100, 7, '255,220,160');
  const tones = ['#b98a4a', '#a3563c', '#bba678', '#8f4632', '#c29a62', '#9c8f74'];
  x = 258; k = 0; while (x < 440) { const w = 24 + R() * 10, h = 38 + R() * 17; k % 3 == 1 ? house(x, w, h + 5, tones[k % 6], 10, .5) : gable(x, w, h, tones[k % 6]); x += w; k++; }
  x = 52; for (const [w, h, c] of [[27, 34, '#a3563c'], [24, 41, '#bba678']]) { gable(x, w, h, c); x += w; }

  // --- Kalmar slott
  const wing = (x, w, h, roof, c = WALL) => {
    box(c, x, 0, w, h); poly(DARK, [x - 2, h], [x + w + 2, h], [x + w - 7, h + roof], [x + 7, h + roof]); poly(SNOW, [x + 1, h + roof * .28], [x + w - 1, h + roof * .28], [x + w - 7, h + roof], [x + 7, h + roof]);
    line('#d9ccb0', 1.6, [x, h - 1], [x + w, h - 1]);
    for (let i = x + 14; i < x + w - 10; i += 25) { box(c, i, h, 9, 9); poly(COP, [i - 1.5, h + 9], [i + 10.5, h + 9], [i + 4.5, h + 16]); a.fillStyle = '#120f0b'; a.fillRect(i + 2.8, h + 1.5, 3.4, 5.5); if (R() < .7) glow('#ffc071', i + 2.8, h + 1.5, 3.4, 5.5); }
  };
  // Rundtorn: ljus sida åt vänster, skugga åt höger
  const tower = (x, w, h, cap, round = true) => {
    box(WALL, x - w / 2, 0, w, h); const g = a.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    if (round) { g.addColorStop(0, '#0000002a'); g.addColorStop(.3, '#ffffff22'); g.addColorStop(1, '#00000066'); } else { g.addColorStop(.62, '#00000000'); g.addColorStop(.63, '#00000040'); g.addColorStop(1, '#00000040'); }
    a.fillStyle = g; a.fillRect(x - w / 2, 0, w, h); box('#d0c2a3', x - w / 2 - 1.5, h - 4, w + 3, 4);
    const n = w > 40 ? 3 : 2; for (let y = 46; y < h - 14; y += 21) for (let i = 0; i < n; i++) { const q = x - w / 2 + w * (i + .5) / n - 2; a.fillStyle = '#120f0b'; a.fillRect(q, y, 4.2, 10); if (R() < .6) glow(warm(), q, y, 4.2, 9.5); }
    hood(x, h, w, cap, COP, COPL);
  };
  tower(-196, 34, 128, 62, false);
  wing(-330, 150, 82, 24, WALL2); wing(-190, 170, 88, 25);
  for (let i = -314; i < -30; i += 15.5) for (const y of [36, 60]) { a.fillStyle = '#120f0b'; a.fillRect(i, y, 5.4, 12); if (R() < .66) glow(warm(), i, y, 5.4, 11.5); line('#d9ccb0', 1, [i - 1, y + 13], [i + 6.4, y + 13]); }
  tower(-276, 52, 142, 92, false);            // Kuretornet
  tower(-96, 40, 126, 78, false);             // Kungsmakstornet
  tower(-342, 38, 94, 46); tower(-10, 42, 98, 50); tower(-154, 30, 96, 42);
  lamp(-276, 190, 20, '255,196,120'); lamp(-96, 166, 16, '255,196,120');
  // Vallar med runda bastioner
  poly('#55625d', [-404, 0], [48, 0], [36, 27], [-392, 27]); poly('#00000030', [-404, 0], [48, 0], [45, 9], [-401, 9]); line(SNOW, 2.6, [-392, 27.4], [36, 27.4]);
  for (const i of [-388, -240, -88, 32]) {
    shape('#76807a', g => { g.beginPath(); g.moveTo(i - 24, 0); g.lineTo(i - 20, 34); g.lineTo(i + 20, 34); g.lineTo(i + 24, 0); g.closePath(); }); poly('#00000038', [i + 5, 0], [i + 24, 0], [i + 20, 34], [i + 5, 34]);
    line(SNOW, 2.4, [i - 20, 34], [i + 20, 34]); for (const j of [-11, 5]) { a.fillStyle = '#10181a'; a.fillRect(i + j, 17, 6, 6); }
  }
  for (let i = -372; i < 20; i += 29) { const g = e.createRadialGradient(i, 27, 0, i, 27, 34); g.addColorStop(0, 'rgba(255,176,96,.62)'); g.addColorStop(1, 'rgba(255,176,96,0)'); e.fillStyle = g; e.fillRect(i - 34, 27, 68, 34); }

  // --- Strandkant och hamnkaj med lyktor
  box('#3a4547', -830, 0, 1272, 6); line(SNOW, 1.6, [-830, 6.4], [442, 6.4]);
  for (let i = -800; i < 440; i += 31) if (i < -415 || i > 58) { line('#1b2426', 1.1, [i, 6], [i, 18]); lamp(i, 19, 13); }
  box('#c9d3d0', 436, 0, 7, 15); poly('#b8402b', [434, 15], [445, 15], [443, 21], [436, 21]); lamp(439.5, 18, 16, '255,90,70');
  return { color: a.canvas, glow: e.canvas };
}

// Passagerarbåt som korsar Kalmarsund
function drawBoat() {
  const mk = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'); g.setTransform(1, 0, 0, -1, 0, 160); return g; };
  const a = mk(), e = mk();
  const p = (c, ...q) => { a.fillStyle = c; a.beginPath(); q.forEach(v => a.lineTo(v[0], v[1])); a.fill(); };
  p('#e6ecea', [18, 0], [470, 0], [500, 44], [10, 40]); p('#28484c', [18, 0], [470, 0], [476, 9], [16, 9]);
  p('#f4f7f4', [60, 40], [410, 42], [396, 74], [66, 74]); p('#dfe7e4', [110, 74], [350, 74], [336, 102], [116, 102]);
  p('#c98f45', [286, 102], [332, 102], [326, 122], [290, 122]); p('#d8a53c', [196, 102], [228, 102], [224, 142], [200, 142]); p('#15211f', [199, 132], [225, 132], [224, 142], [200, 142]);
  a.fillStyle = '#26383a'; a.fillRect(420, 44, 3, 62); a.fillRect(40, 40, 3, 50);
  e.fillStyle = '#ffd08a';
  for (let x = 76; x < 390; x += 20) e.fillRect(x, 50, 12, 13);
  for (let x = 124; x < 330; x += 20) e.fillRect(x, 81, 12, 12);
  for (let x = 40; x < 460; x += 28) { e.beginPath(); e.arc(x, 26, 4, 0, 7); e.fill(); }
  e.fillStyle = '#fff2d0'; e.fillRect(294, 108, 30, 8);
  for (let i = 0; i <= 26; i++) { const t = i / 26, x = 41 + 380 * t, y = 90 + 16 * t + 48 * Math.sin(t * Math.PI); e.fillStyle = '#ffe2a8'; e.beginPath(); e.arc(x, Math.min(y, 156), 2.6, 0, 7); e.fill(); }
  return { color: a.canvas, glow: e.canvas };
}
