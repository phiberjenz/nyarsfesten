// Alla bilder ritas som SVG
const Bild = (() => {
  const svg = (w, h, s, t) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${t}">${s}</svg>`;
  let nr = 0;
  const finger = (typ, sudd) => {
    const id = 'f' + nr++; let s = '';
    if (typ === 'virvel') for (let r = 5; r < 92; r += 9) s += `<ellipse cx="80" cy="96" rx="${r * .82}" ry="${r}"/>`;
    if (typ === 'bage') for (let y = 20; y < 260; y += 10) s += `<path d="M0 ${y}C45 ${y} 58 ${y - 34} 80 ${y - 34}S115 ${y} 160 ${y}"/>`;
    if (typ === 'slinga') { for (let r = 5; r < 80; r += 9) s += `<path d="M${84 - r * .8} 210L${84 - r * .8} ${84}A${r * .8} ${r} 0 0 1 ${84 + r * .8} 84Q${84 + r * .8} ${130 + r * .3} ${150 + r} ${190 - r * .2}"/>`; }
    return svg(160, 200, `<defs><clipPath id="${id}"><ellipse cx="80" cy="100" rx="66" ry="88"/></clipPath>${sudd ? `<filter id="${id}s"><feGaussianBlur stdDeviation="1.3"/></filter>` : ''}</defs><rect width="160" height="200" rx="12" fill="#fff8e6"/><g clip-path="url(#${id})" fill="none" stroke="#1c2b3a" stroke-width="4.2"${sudd ? ` filter="url(#${id}s)"` : ''}>${s}</g>`, 'Fingeravtryck');
  };
  const SULA = {
    klack: '<path d="M80 12C112 12 124 44 118 82C114 106 106 116 104 132H56C54 116 46 106 42 82C36 44 48 12 80 12Z"/><path d="M57 146H103V172Q103 188 80 188T57 172Z"/>',
    filt: '<path d="M80 12C116 12 126 52 116 92C108 124 114 140 112 158C110 180 96 188 80 188S50 180 48 158C46 140 52 124 44 92C34 52 44 12 80 12Z"/><g stroke="#fff8e6" stroke-width="3" stroke-linecap="round">' + [...Array(16)].map((_, i) => `<path d="M${58 + i % 4 * 14} ${40 + (i >> 2) * 36}l5 6"/>`).join('') + '</g>',
    tra: '<path d="M80 8C104 26 122 52 118 88C114 110 112 116 112 124H48C48 116 46 110 42 88C38 52 56 26 80 8Z"/><path d="M48 142H112V178Q112 188 102 188H58Q48 188 48 178Z"/><g stroke="#fff8e6" stroke-width="2.5" fill="none"><path d="M66 40Q60 80 66 118M80 30V118M94 40Q100 80 94 118M66 148V182M94 148V182"/></g>',
    rafflad: '<path d="M80 12C114 12 124 48 116 90C110 118 114 140 112 158C110 180 96 188 80 188S50 180 48 158C46 140 50 118 44 90C36 48 46 12 80 12Z"/><g stroke="#fff8e6" stroke-width="6" fill="none">' + [...Array(9)].map((_, i) => `<path d="M34 ${34 + i * 18}l23 -9 23 9 23 -9 23 9"/>`).join('') + '</g>',
  };
  const SULNAMN = { klack: 'Slät sula med klack', filt: 'Mjuk filttoffel', tra: 'Träsko', rafflad: 'Räfflad gummisula' };
  const sula = t => svg(160, 200, `<rect width="160" height="200" rx="12" fill="#fff8e6"/><g fill="#33251a">${SULA[t]}</g>`, SULNAMN[t]);
  const spar = () => svg(620, 340, `<rect width="620" height="340" fill="#6b4226"/>${[...Array(5)].map((_, i) => `<path d="M0 ${68 * i}H620" stroke="#54321b" stroke-width="3"/>`).join('')}<path d="M40 170C60 40 190 22 320 34S590 60 588 176 470 318 300 312 20 300 40 170Z" fill="#fdf9ef"/>${[[120, 190], [240, 90], [360, 190], [480, 90]].map(([x, y]) => `<g transform="translate(${x + 62} ${y - 30}) rotate(90) scale(.62)" fill="#a98f74">${SULA.klack}</g>`).join('')}`, 'Fotspår med slät sula och klack i florsocker');
  const papper = () => svg(400, 300, '<rect width="400" height="300" rx="16" fill="#123c36"/><path d="M90 70L300 50 320 230 110 250Z" fill="#fff8e6"/><path d="M90 70L200 160 300 50M110 250L200 160 320 230" fill="none" stroke="#cdbf9d" stroke-width="3"/><circle cx="205" cy="160" r="22" fill="#c8323f"/><path d="M205 148v24M193 160h24" stroke="#fff" stroke-width="6"/><g fill="#fff">' + [...Array(40)].map((_, i) => `<circle cx="${70 + (i * 71) % 270}" cy="${215 + (i * 37) % 60}" r="${2 + i % 4}"/>`).join('') + '</g>', 'Ett hopvikt papper med vitt puder på');
  const skiva = () => svg(400, 400, `<rect width="400" height="400" rx="16" fill="#123c36"/><circle cx="200" cy="200" r="176" fill="#101010"/><g fill="none" stroke="#333" stroke-width="2">${[...Array(10)].map((_, i) => `<circle cx="200" cy="200" r="${76 + i * 10}"/>`).join('')}</g><path d="M96 78L286 330" stroke="#f1e7cf" stroke-width="4"/><circle cx="200" cy="200" r="66" fill="#c8323f"/><g fill="#fff8e6" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="900"><text x="200" y="172" font-size="17">TREMOLO</text><text x="200" y="234" font-size="13">Stjärnor</text><text x="200" y="250" font-size="13">över sundet</text></g><circle cx="200" cy="200" r="6" fill="#101010"/>`, 'En grammofonskiva med en repa');
  const rum = () => svg(800, 560, `<rect width="800" height="560" fill="#143b35"/><rect y="430" width="800" height="130" fill="#5a3620"/>
    <g>${[0, 1, 2].map(r => `<rect x="30" y="${50 + r * 108}" width="250" height="100" fill="#3a2414"/>` + [...Array(12)].map((_, i) => `<rect x="${38 + i * 19.6}" y="${62 + r * 108 + (i * 7 + r * 5) % 16}" width="17" height="${84 - (i * 7 + r * 5) % 16}" fill="${['#c8323f', '#e0a93e', '#2f7d72', '#f6ecd4', '#7a4a8c'][(i * 3 + r) % 5]}"/>`).join('')).join('')}</g>
    <rect x="560" y="50" width="180" height="210" fill="#0a1626" stroke="#3a2414" stroke-width="12"/><path d="M650 50V260M560 155H740" stroke="#3a2414" stroke-width="8"/><g fill="#fff">${[...Array(16)].map((_, i) => `<circle cx="${574 + (i * i * 37 + i * 11) % 152}" cy="${66 + (i * 53 + i * i * 7) % 180}" r="3"/>`).join('')}</g>
    <circle cx="420" cy="110" r="46" fill="#f6ecd4" stroke="#e0a93e" stroke-width="9"/><path d="M420 110V80M420 110L397 97" stroke="#17231f" stroke-width="6" stroke-linecap="round"/>
    <path d="M120 500Q300 470 640 498T700 545H130Z" fill="#fdf9ef"/>
    <path d="M300 420C296 300 340 268 410 268S524 300 520 420Z" fill="#1d2430"/><path d="M330 330Q300 350 306 392M490 330Q520 350 514 392" stroke="#1d2430" stroke-width="40" stroke-linecap="round" fill="none"/>
    <circle cx="410" cy="318" r="56" fill="#f0bf9a"/><path d="M356 306Q360 262 410 260T464 306Q440 284 410 284T356 306Z" fill="#d9d9d9"/>
    <ellipse cx="410" cy="380" rx="128" ry="22" fill="#f6ecd4"/><path d="M302 344Q302 322 330 326 346 306 372 324 392 334 410 330T448 324Q474 306 490 326 518 322 518 344V376Q410 398 302 376Z" fill="#fffdf6"/><path d="M302 358Q410 382 518 358" stroke="#c8323f" stroke-width="9" fill="none"/><g fill="#c8323f"><circle cx="322" cy="324" r="10"/><circle cx="498" cy="324" r="10"/></g>
    <g fill="none" stroke="#fff" stroke-width="3"><circle cx="470" cy="312" r="9"/><circle cx="486" cy="294" r="6"/><circle cx="478" cy="278" r="4"/></g>
    <ellipse cx="300" cy="396" rx="27" ry="19" fill="#fff"/><ellipse cx="522" cy="396" rx="27" ry="19" fill="#fff"/>
    <rect x="170" y="402" width="480" height="24" rx="4" fill="#8a5430"/><path d="M196 426H262V520H196ZM558 426H624V520H558Z" fill="#6f4123"/>
    <path d="M576 366H622V384Q622 402 599 402T576 384Z" fill="#e0a93e"/><path d="M622 372Q640 374 622 390" stroke="#e0a93e" stroke-width="6" fill="none"/>
    <path d="M212 402V350" stroke="#e0a93e" stroke-width="8"/><path d="M176 352L194 306H232L250 352Z" fill="#2f9d84"/>`, 'Biblioteket. Konsuln sitter vid skrivbordet med ansiktet i gräddtårtan');
  const P = {
    kugge: ['#6d5a9c', '<g fill="#e0a93e"><circle cx="75" cy="22" r="17"/>' + [...Array(8)].map((_, i) => `<rect x="71" y="0" width="8" height="10" transform="rotate(${i * 45} 75 22)"/>`).join('') + '</g><circle cx="75" cy="22" r="7" fill="#1b453e"/><path d="M38 56Q28 34 48 36M112 56Q122 34 102 36" stroke="#d9d9d9" stroke-width="11" stroke-linecap="round" fill="none"/><g fill="#ffffff66" stroke="#17231f" stroke-width="4"><circle cx="60" cy="70" r="13"/><circle cx="90" cy="70" r="13"/></g>'],
    tremolo: ['#c8323f', '<path d="M38 66Q30 22 75 22T112 66Q104 40 75 42T38 66Z" fill="#2a1a12"/><path d="M96 34Q124 0 130 26 122 34 100 40Z" fill="#e0a93e"/><path d="M42 118Q75 140 108 118" stroke="#fff" stroke-width="9" stroke-dasharray="1 12" stroke-linecap="round" fill="none"/>'],
    ore: ['#3d5a80', '<path d="M34 50Q75 24 116 50L122 58H28Z" fill="#2f9d64"/><circle cx="90" cy="70" r="13" fill="none" stroke="#e0a93e" stroke-width="4"/><path d="M103 72Q116 90 108 124" stroke="#e0a93e" stroke-width="3" fill="none"/>'],
    sky: ['#f6ecd4', '<path d="M44 52V34Q24 30 32 14 44 0 58 10 75 -4 92 10 108 0 118 14 126 30 106 34V52Z" fill="#fff"/><path d="M44 46H106" stroke="#d8cdb2" stroke-width="4"/><path d="M52 122L98 122 75 138Z" fill="#c8323f"/>'],
    bolja: ['#1c3358', '<path d="M40 48Q40 18 75 18T110 48Z" fill="#fff"/><path d="M34 46H116L108 58H42Z" fill="#17231f"/><circle cx="75" cy="38" r="7" fill="#e0a93e"/><path d="M48 84Q75 116 102 84 102 108 75 112T48 84Z" fill="#d9d9d9"/>'],
    plaster: ['#e9f3f1', '<path d="M38 60Q36 28 75 28T112 60Q100 44 75 44T38 60Z" fill="#a4562a"/><circle cx="75" cy="36" r="12" fill="#dfe8ea" stroke="#7d8b90" stroke-width="3"/><path d="M52 114Q48 146 75 146T98 114" stroke="#17231f" stroke-width="5" fill="none"/><circle cx="75" cy="146" r="7" fill="#7d8b90"/>'],
  };
  const person = id => svg(150, 160, `<path d="M12 160Q14 112 75 112T138 160Z" fill="${P[id][0]}"/><rect x="62" y="98" width="26" height="24" fill="#e3ab84"/><ellipse cx="75" cy="72" rx="37" ry="41" fill="#f0bf9a"/><g fill="#17231f"><circle cx="60" cy="70" r="4.5"/><circle cx="90" cy="70" r="4.5"/></g><path d="M62 93Q75 101 88 93" stroke="#17231f" stroke-width="4" fill="none" stroke-linecap="round"/>${P[id][1]}`, 'Porträtt');
  const F = { rum, spar, papper, skiva, bage: () => finger('bage'), virvel: () => finger('virvel', true) };
  return { finger, sula, SULNAMN, person, rita: k => F[k] ? F[k]() : '' };
})();
