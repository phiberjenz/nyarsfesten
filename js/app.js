{
  // Länken i QR-koden: sidans egen adress när den ligger på en egen webbplats, annars artifactens
  const URL_SIDA = self === top && !/^(localhost|127\.|$)/.test(location.hostname) ? 'https://' + location.host + location.pathname : 'https://claude.ai/artifact/59yq8i2Fqpjo2wUJxV6i1A';
  const $ = id => document.getElementById(id), vy = $('vy'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
  const ORD = ['bubbel', 'raket', 'konfetti', 'girlang', 'tomtebloss', 'serpentin', 'stjarnfall', 'fanfar'];
  const ANTAL = { barn: 5, vuxna: 6 }; // så många nummer visas direkt
  // --- Sparat i den här webbläsaren
  const KEY = 'nyarsfesten1', S = { lage: 'barn', kod: '', jag: {}, upp: {}, lag: ['Lag Raket', 'Lag Tomtebloss', 'Lag Konfetti'], med: [], mjuk: true, pek: {}, gaster: { barn: [], vuxna: [] }, tid: '20:00', quiz: null, salt: '', plan: null };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { }
  const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
  // --- Slump som blir lika på alla mobiler med samma festkod
  const frö = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
  const blanda = (a, s) => { const r = frö(s), b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[b[i], b[j]] = [b[j], b[i]]; } return b; };
  const urLänk = () => { if (Namn.ta(S, location.hash)) spara(); };
  urLänk(); if (!S.kod) { S.kod = ORD[Math.random() * 8 | 0] + '-' + (10 + Math.random() * 90 | 0); spara(); }

  if (!S.salt) { S.salt = Math.random().toString(36).slice(2); spara(); } // egen kortordning på varje enhet, så att ingen kan tjuvkika på quizet
  // Mordgåtan sparar numret i samma post, så läs om det när det har ändrats
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) { const f = JSON.parse(e.newValue); S.jag = f.jag || {}; if (f.gaster) S.gaster = f.gaster; } });
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  let vemSen = 'hem', timer = 0, sida = 'hem', sagT = 0, ljud = null;
  const stopp = () => { clearInterval(timer); timer = 0; };
  const sag = t => { $('sag').textContent = t; clearTimeout(sagT); sagT = setTimeout(() => $('sag').textContent = '', 2600); };
  const pip = (f, d = .12, g = .12, t = 0) => { try { ljud ??= new (window.AudioContext || window.webkitAudioContext)(); if (ljud.state === 'suspended') ljud.resume(); const o = ljud.createOscillator(), a = ljud.createGain(), n = ljud.currentTime + t; o.type = 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g, n); a.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(a).connect(ljud.destination); o.start(n); o.stop(n + d); } catch { } };
  const fanfar = () => [523, 659, 784, 1047].forEach((f, i) => pip(f, .3, .14, i * .11));
  const visa = (namn, html) => { stopp(); sida = namn; document.documentElement.dataset.lage = S.lage; vy.innerHTML = html; $('hem').hidden = namn === 'hem'; $('lage').hidden = false; scrollTo(0, 0); };
  const val = (id, namn, alt, nu) => `<fieldset><legend>${namn}</legend><div class="val" id="${id}">${alt.map(([k, t]) => `<button data-v="${k}" aria-pressed="${k == nu}">${t}</button>`).join('')}</div></fieldset>`;
  const koppla = (id, f) => $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $(id).children) x.setAttribute('aria-pressed', x === b); f(b.dataset.v); };

  // Nästa kort ur en blandad lek; minns var vi är så att inget upprepas förrän leken är slut
  const dra = (lek, a) => { const k = lek + '.' + S.lage, i = S.pek[k] || 0; S.pek[k] = i + 1; spara(); return blanda(a, S.salt + k + (i / a.length | 0))[i % a.length]; };

  // --- Hem: affischen med klockan som visar rätt tid
  const klocka = () => {
    const barn = S.lage === 'barn', p = (r, d) => [200 + r * Math.sin(d * Math.PI / 180), 236 - r * Math.cos(d * Math.PI / 180)].map(v => v.toFixed(1));
    const r = frö('konfetti'), F = barn ? ['#e8372c', '#1f63d6', '#0f8a4c', '#8a35c9', '#fffaf0'] : ['#f0785a', '#f8e6c4', '#d9a441', '#9c2f4f'];
    let k = ''; for (let i = 0; i < 54; i++) { const a = r() * 360, d = 166 + r() * 66, [x, y] = p(d, a), s = 6 + r() * 9; k += i % 3 ? `<rect x="${x}" y="${y}" width="${s}" height="${s * .5}" fill="${F[i % F.length]}" transform="rotate(${r() * 180} ${x} ${y})"/>` : i % 2 ? `<circle cx="${x}" cy="${y}" r="${s * .38}" fill="${F[i % F.length]}"/>` : `<path d="M${x} ${y}q9 -12 0 -22t0 -20" fill="none" stroke="${F[i % F.length]}" stroke-width="4" stroke-linecap="round"/>`; }
    const tal = [...Array(12)].map((_, i) => { const [x, y] = p(118, (i + 1) * 30); return `<text x="${x}" y="${y}" dy=".36em" text-anchor="middle" font-size="${i === 11 ? 40 : 27}" fill="${i === 11 ? 'var(--main)' : 'var(--cink)'}">${i + 1}</text>`; }).join('');
    const hatt = barn ? `<g transform="rotate(12 258 96)"><path d="M214 106 262 4 306 106Q260 122 214 106Z" fill="#1f63d6"/><path d="M262 4 306 106Q288 113 268 114Z" fill="#164aa3"/><path d="M243 45 280 42 290 66 232 69ZM224 86 298 84 306 106 214 106Z" fill="#fffaf0" opacity=".92"/><circle cx="262" cy="6" r="14" fill="#e8372c"/></g>`
      : `<g transform="rotate(14 262 92)"><path d="M224 14H304L298 92H230Z" fill="#17060d"/><path d="M280 14H304L298 92H276Z" fill="#2e1220"/><path d="M230 74H299L298 92H230Z" fill="#f0785a"/><path d="M200 88Q264 108 328 88 326 104 264 106 202 104 200 88Z" fill="#17060d"/></g>`;
    const min = barn ? `<circle cx="164" cy="212" r="11" fill="var(--cink)"/><circle cx="236" cy="212" r="11" fill="var(--cink)"/><circle cx="168" cy="208" r="4" fill="#fff"/><circle cx="240" cy="208" r="4" fill="#fff"/><path d="M158 262Q200 312 242 262Q200 276 158 262Z" fill="#e8372c"/><circle cx="140" cy="246" r="12" fill="#ff9d8a"/><circle cx="260" cy="246" r="12" fill="#ff9d8a"/>`
      : `<circle cx="164" cy="214" r="6" fill="var(--cink)"/><circle cx="238" cy="214" r="21" fill="none" stroke="#d9a441" stroke-width="5"/><path d="M256 226Q276 280 262 330" fill="none" stroke="#d9a441" stroke-width="2.5"/><circle cx="238" cy="214" r="6" fill="var(--cink)"/><path d="M200 268q-14 -14 -34 -2 -12 8 -22 -2 6 24 32 18 14 -2 24 -10 10 8 24 10 26 6 32 -18 -10 10 -22 2 -20 -12 -34 2Z" fill="var(--cink)"/>`;
    return `<svg viewBox="0 0 400 460" role="img" aria-label="En klocka i festhatt som visar rätt tid">${k}<path d="M118 372 96 432M282 372 304 432" stroke="var(--cink)" stroke-width="18" stroke-linecap="round"/><circle cx="200" cy="236" r="160" fill="var(--main)"/><path d="M313 123A160 160 0 0 1 87 349 160 160 0 0 0 313 123Z" fill="#0002"/><circle cx="200" cy="236" r="142" fill="var(--face)"/><g style="font-family:var(--disp)">${tal}</g>${min}<g stroke="var(--cink)" stroke-linecap="round"><line id="vt" x1="200" y1="236" x2="200" y2="166" stroke-width="13"/><line id="vm" x1="200" y1="236" x2="200" y2="134" stroke-width="8"/></g><line id="vs" x1="200" y1="258" x2="200" y2="122" stroke="var(--main)" stroke-width="4" stroke-linecap="round"/><circle cx="200" cy="236" r="10" fill="var(--main)"/>${hatt}</svg>`;
  };
  const hem = () => {
    ändra = false;
    const b = S.lage === 'barn';
    visa('hem', `<div class="hem"><div>${klocka()}</div><div class="text"><h1>Nyårsfesten</h1><p id="kvar"></p><div class="spel">${[['uppdrag', 'Hemliga uppdrag', b ? 'Tre uppdrag som ingen annan får veta om' : 'Tre uppdrag att smyga in under middagen'], ['quiz', 'Quizet', b ? 'Spring till rätt hörn eller tävla i lag' : 'Lagtävling om 2026 och allt annat'], ['charader', 'Charader', '60 sekunder, så många ord ni hinner'], ['hellre', 'Vad väljer du?', 'Två val, inget är lätt'], ['mord', 'Mordet i gräddtårtan', 'Mordgåta för hela sällskapet, ungefär en timme'], ['tolv', 'Tolvslaget', b ? 'Fyrverkeri och nedräkning, så tidigt ni vill' : 'Fyrverkeri och nedräkning på storskärm'], ['plan', 'Kvällens plan', 'Vad som händer när, och vad som kommer härnäst']].map(([k, t, u]) => `<button data-ga="${k}"><b>${t}</b><span>${u}</span></button>`).join('')}</div></div></div><p class="timmen" id="nast" hidden></p><p class="timmen" id="timmen"></p>`);
    const tick = () => {
      const d = new Date(), sek = Math.ceil((new Date(d.getFullYear() + 1, 0, 1) - d) / 1000), p = v => String(v).padStart(2, '0'), dy = sek / 86400 | 0;
      const nyår = d.getMonth() === 0 && d.getDate() === 1; $('kvar').textContent = nyår ? `Gott nytt ${d.getFullYear()}!` : `${dy ? dy + ' dygn ' : ''}${p((sek / 3600 | 0) % 24)}:${p((sek / 60 | 0) % 60)}:${p(sek % 60)} kvar till ${d.getFullYear() + 1}`;
      const s = d.getSeconds(), m = d.getMinutes(), v = (id, g) => $(id).setAttribute('transform', `rotate(${g} 200 236)`); v('vs', s * 6); v('vm', m * 6 + s * .1); v('vt', d.getHours() % 12 * 30 + m * .5);
      const t = `Hela festen fram till klockan ${p((d.getHours() + 1) % 24)}: ${blanda(TIMMEN, S.kod)[(d.getDate() * 24 + d.getHours()) % TIMMEN.length]}`; if ($('timmen').textContent !== t) $('timmen').textContent = t;
      const l = läget(), h = l && l.nästa ? `Härnäst, klockan ${punkt(l.nästa.t)}: ${l.nästa.v}` : ''; $('nast').hidden = !h; if ($('nast').textContent !== h) $('nast').textContent = h;
    }; tick(); timer = setInterval(tick, 250);
  };

  // --- Hemliga uppdrag
  // --- Vem är du? Var och en trycker på sitt namn i gästlistan
  const vem = sen => {
    if (sen) vemSen = sen;
    visa('vem', `<h2>Vem är du?</h2><p>Tryck på ditt namn. Det gäller hela kvällen på den här mobilen.</p>${['barn', 'vuxna'].map(l => S.gaster[l].some(Boolean) ? `<h3>${l === 'barn' ? 'Barn' : 'Vuxna'}</h3><div class="vem">${S.gaster[l].map((n, i) => n ? `<button data-vl="${l}" data-n="${i + 1}">${esc(n)}</button>` : '').join('')}</div>` : '').join('')}<p class="liten">Saknas ditt namn? Be den som håller i festen att lägga till dig och skanna sedan rutan igen.</p>`);
    for (const b of vy.querySelectorAll('[data-vl]')) b.onclick = () => { S.jag[b.dataset.vl] = +b.dataset.n; läge(b.dataset.vl); const d = vemSen; vemSen = 'hem'; VY[d](); sag('Hej, ' + b.textContent + '!'); };
  };
  const uppdrag = () => {
    const l = S.lage, nr = S.jag[l], namn = l === 'barn' ? 'Barn' : 'Vuxen';
    if (!nr && Namn.finns(S.gaster)) return vem('uppdrag');
    if (!nr) { visa('uppdrag', `<h2>Vilket nummer har du?</h2><p>Ta ett nummer som ingen annan har tagit. Det gäller hela kvällen, även i mordgåtan. Om den som håller i festen skriver in gästerna under Festkod räcker det att trycka på sitt namn.</p><div class="nummer" id="nummer">${[...Array(20)].map((_, i) => `<button data-n="${i + 1}" aria-label="${namn} ${i + 1}"${i < ANTAL[l] ? '' : ' hidden'}>${i + 1}</button>`).join('')}</div><div class="rad"><button id="fler">Visa fler nummer</button></div>`); $('fler').onclick = () => { for (const b of $('nummer').children) b.hidden = false; $('fler').remove(); }; $('nummer').onclick = e => { const n = +e.target.dataset.n; if (n) { S.jag[l] = n; spara(); uppdrag(); } }; return; }
    const lek = blanda(UPPDRAG[l], S.kod + l), st = S.upp[l + nr] ??= { s: ['', '', ''], bytt: -1 }, omg = st.omg || 0, idx = [0, 1, 2].map(i => ((nr - 1) * 8 + omg * 4 + (st.bytt === i ? 3 : i)) % lek.length);
    visa('uppdrag', `<div class="rad"><h2>${esc(S.gaster[l][nr - 1] || namn + ' ' + nr)}</h2><button id="byt">Byt person</button></div><p>Håll fingret på ett kort för att läsa. Släpp när någon tittar. Blir du påkommen är uppdraget förlorat.</p><div class="kort">${idx.map((x, i) => `<article class="upp ${st.s[i]}"><button class="tit" data-i="${i}">${st.s[i] === 'klar' ? 'Klarat!' : st.s[i] === 'miss' ? 'Avslöjad' : 'Håll för att läsa'}</button><div class="rad">${st.s[i] ? `<button data-g="" data-i="${i}">Ångra</button>` : `<button data-g="klar" data-i="${i}">Klarade det</button><button data-g="miss" data-i="${i}">Avslöjad</button>${st.bytt < 0 ? `<button data-g="byt" data-i="${i}">Byt</button>` : ''}`}</div></article>`).join('')}</div>${st.s.every(x => x) && !omg ? '<div class="rad"><button class="go" id="omg2">Hämta tre nya uppdrag</button></div>' : ''}<p><strong>${(st.forra || 0) + st.s.filter(x => x === 'klar').length} av ${3 + omg * 3} klarade.</strong> ${st.bytt < 0 ? 'Du får byta ut ett uppdrag.' : 'Du har använt ditt byte.'}</p>`);
    if ($('omg2')) $('omg2').onclick = () => { st.forra = st.s.filter(x => x === 'klar').length; st.omg = 1; st.s = ['', '', '']; st.bytt = -1; spara(); uppdrag(); };
    $('byt').onclick = () => { delete S.jag[l]; spara(); uppdrag(); };
    for (const b of vy.querySelectorAll('.tit')) {
      const i = +b.dataset.i, vila = b.textContent, öppna = () => { b.textContent = lek[idx[i]]; b.classList.add('oppen'); }, stäng = () => { b.textContent = vila; b.classList.remove('oppen'); };
      b.onpointerdown = e => { e.preventDefault(); b.focus(); try { b.setPointerCapture(e.pointerId); } catch { } öppna(); }; b.onpointerup = b.onpointercancel = b.onblur = stäng; b.oncontextmenu = e => e.preventDefault();
      b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); öppna(); } }; b.onkeyup = stäng;
    }
    for (const b of vy.querySelectorAll('[data-g]')) b.onclick = () => { const i = +b.dataset.i, g = b.dataset.g; if (g === 'byt') { st.bytt = i; sag('Nytt uppdrag. Håll för att läsa.'); } else { st.s[i] = g; if (g === 'klar') fanfar(); } spara(); uppdrag(); };
  };

  // --- Quiz
  const Q = { vem: '', antal: 10, tema: 'allt' };
  const quizstart = () => {
    if (S.quiz) { visa('quiz', `<h2>Ni är mitt i ett quiz</h2><p>Fråga ${S.quiz.i + 1} av ${S.quiz.f.length}.</p><div class="rad"><button class="go" id="fort">Fortsätt</button><button id="nytt">Börja om</button></div>`); $('fort').onclick = fraga; $('nytt').onclick = () => { S.quiz = null; spara(); quizstart(); }; return; }
    Q.vem ||= S.lage;
    visa('quiz', `<h2>Quizet</h2><p>Visa på tv:n eller en dator. Dela in er i lag, eller låt varje hörn i rummet vara ett svar och spring.</p>${val('qv', 'Vilka spelar?', [['barn', 'Barnfrågor'], ['vuxna', 'Vuxenfrågor'], ['mix', 'Varannan']], Q.vem)}${val('qt', 'Frågor om', [['allt', 'Allt möjligt'], ['2026', 'Bara året 2026']], Q.tema)}${val('qa', 'Antal frågor', [[5, '5'], [10, '10'], [20, '20']], Q.antal)}<fieldset><legend>Lag</legend><div class="lag" id="lag"></div></fieldset><div class="rad"><button id="lotta">Lotta lag av gästerna</button><button id="pluslag">Lägg till lag</button><button class="go" id="kor">Starta quizet</button></div>`);
    koppla('qv', v => Q.vem = v); koppla('qt', v => Q.tema = v); koppla('qa', v => Q.antal = +v);
    const rita = () => { $('lag').innerHTML = S.lag.map((n, i) => `<section><div><input id="lag${i}" maxlength="22" value="${esc(n)}" aria-label="Lag ${i + 1}">${S.lag.length > 1 ? `<button data-x="${i}" aria-label="Ta bort ${esc(n)}">Ta bort</button>` : ''}</div>${S.med[i]?.length ? `<p>${esc(S.med[i].join(', '))}</p>` : ''}</section>`).join(''); $('pluslag').disabled = S.lag.length > 5; };
    $('lag').oninput = e => { S.lag[+e.target.id.slice(3)] = e.target.value; spara(); }; $('lag').onclick = e => { const x = e.target.dataset.x; if (x) { S.lag.splice(x, 1); S.med = []; spara(); rita(); } };
    $('lotta').onclick = () => {
      const g = ['vuxna', 'barn'].map(l => S.gaster[l].filter(Boolean).sort(() => Math.random() - .5)); if (g.flat().length < S.lag.length) return sag('Skriv in gästerna under Festkod först.');
      S.med = S.lag.map(() => []); g.flat().forEach((n, i) => S.med[i % S.lag.length].push(n)); fanfar(); spara(); rita();
    };
    $('pluslag').onclick = () => { S.med = []; S.lag.push(['Lag Raket', 'Lag Tomtebloss', 'Lag Konfetti', 'Lag Serpentin', 'Lag Fanfar', 'Lag Bubbel'].find(n => !S.lag.includes(n)) || 'Nytt lag'); spara(); rita(); }; rita();
    $('kor').onclick = () => {
      const ta = (l, n) => { const p = QUIZ[l].map((q, i) => i).filter(i => Q.tema === 'allt' || QUIZ[l][i][3]), k = 'quiz.' + l + Q.tema, u = []; n = Math.min(n, p.length); for (let j = S.pek[k] || 0; u.length < n; j++) { const c = blanda(p, S.salt + k + (j / p.length | 0))[j % p.length]; if (!u.includes(c)) u.push(c); S.pek[k] = j + 1; } return u.map(i => [l, i]); };
      let f; if (Q.vem === 'mix') { const a = ta('barn', Math.ceil(Q.antal / 2)), b = ta('vuxna', Math.floor(Q.antal / 2)); f = a.flatMap((x, i) => b[i] ? [x, b[i]] : [x]); } else f = ta(Q.vem, Q.antal);
      S.lag = S.lag.map((n, i) => n.trim() || 'Lag ' + (i + 1)); S.quiz = { f, i: 0, mix: Q.vem === 'mix', p: S.lag.map(() => 0), visad: false, ratt: [] }; spara(); fraga();
    };
  };
  const fraga = () => {
    const z = S.quiz; if (z.i >= z.f.length) return slut(); const [l, i] = z.f[z.i], [q, alt, fakta] = QUIZ[l][i], bl = blanda(alt, S.salt + q), TID = l === 'barn' ? 25 : 20; let kvar = TID;
    visa('quiz', `<div class="fraga"><div class="meta"><span>Fråga ${z.i + 1} av ${z.f.length}</span><span>${z.mix ? (l === 'barn' ? 'Barnfråga: bara barnen får svara' : 'Vuxenfråga: bara de vuxna får svara') : ''}</span></div><h2>${esc(q)}</h2><ol class="svar" id="svar">${bl.map((a, j) => `<li class="${a === alt[0] ? 'ratt' : ''}"><b>${'ABCD'[j]}</b>${esc(a)}</li>`).join('')}</ol><div id="under"><div class="tid"><i id="tid"></i></div><div class="rad" style="margin-top:14px"><button class="go" id="facit">Visa svaret</button><button id="mer">Mer tid</button></div></div></div>`);
    document.documentElement.dataset.lage = l; $('lage').hidden = true;
    const visaSvar = () => {
      stopp(); z.visad = true; spara(); $('svar').classList.add('visa');
      $('under').innerHTML = `<p class="fakta">${esc(fakta)}</p><p style="margin:12px 0 8px">Vilka hade rätt?</p><div class="poang" id="poang">${S.lag.map((n, j) => `<button data-j="${j}" aria-pressed="${z.ratt.includes(j)}"><span>${esc(n)}</span><output>${z.p[j]}</output></button>`).join('')}</div><div class="rad" style="margin-top:14px"><button class="go" id="nasta">${z.i + 1 < z.f.length ? 'Nästa fråga' : 'Visa resultatet'}</button></div>`;
      $('poang').onclick = e => { const b = e.target.closest('button'); if (!b) return; const j = +b.dataset.j, på = !z.ratt.includes(j); z.ratt = på ? [...z.ratt, j] : z.ratt.filter(x => x !== j); z.p[j] += på ? 1 : -1; b.setAttribute('aria-pressed', på); b.querySelector('output').textContent = z.p[j]; if (på) pip(880, .18); spara(); };
      $('nasta').onclick = () => { z.i++; z.visad = false; z.ratt = []; spara(); fraga(); }; $('nasta').scrollIntoView({ block: 'nearest' });
    };
    if (z.visad) return visaSvar();
    $('facit').onclick = () => { fanfar(); visaSvar(); }; $('mer').onclick = () => { kvar = Math.min(TID, kvar + 15); if (!timer) tid(); };
    const tid = () => { let f = performance.now(); timer = setInterval(() => { const n = performance.now(), förr = Math.ceil(kvar); kvar -= (n - f) / 1000; f = n; $('tid').style.transform = `scaleX(${Math.max(0, kvar / TID)})`; if (kvar <= 0) { stopp(); pip(220, .6, .2); sag('Tiden är ute!'); } else if (kvar < 5 && Math.ceil(kvar) < förr) pip(660, .08); }, 100); }; tid();
  };
  const slut = () => {
    const z = S.quiz, r = S.lag.map((n, i) => [n, z.p[i] || 0]).sort((a, b) => b[1] - a[1]), m = Math.max(1, r[0][1]), v = r.filter(x => x[1] === r[0][1]);
    visa('quiz', `<h2>${v.length > 1 ? 'Oavgjort! ' + v.map(x => esc(x[0])).join(' och ') + ' delar segern' : esc(v[0][0]) + ' vinner!'}</h2><div class="stapel">${r.map(([n, p]) => `<div><span>${esc(n)}</span><i style="width:${Math.max(8, p / m * 100)}%">${p}</i></div>`).join('')}</div><div class="rad"><button class="go" id="igen">Spela igen</button><button data-ga="hem">Till start</button></div>`); fanfar(); S.quiz = null; spara(); $('igen').onclick = quizstart;
  };

  // --- Charader
  const charader = () => {
    visa('charader', `<h2>Charader</h2><p>En håller mobilen och visar ordet med kroppen. Inga ljud, inga ord. Resten gissar.</p><div class="rad"><button class="go" id="kor">Starta 60 sekunder</button></div>`);
    $('kor').onclick = () => {
      let kvar = 60, ratt = [], pass = 0, ord, f = performance.now(); visa('charader', `<div class="meta rad"><strong id="sek" style="font-size:28px"></strong><span id="antal"></span></div><div class="ord" id="ord" lang="sv"></div><div class="par"><button class="go" id="ja">Rätt!</button><button id="nej">Pass</button></div>`);
      const nästa = () => { ord = dra('charad', CHARADER[S.lage]); $('ord').textContent = ord; $('antal').textContent = ratt.length + ' rätt'; }; nästa();
      $('ja').onclick = () => { ratt.push(ord); pip(880, .15); nästa(); }; $('nej').onclick = () => { pass++; pip(300, .12); nästa(); };
      const t = () => { const n = performance.now(), förr = Math.ceil(kvar); kvar -= (n - f) / 1000; f = n; $('sek').textContent = Math.max(0, Math.ceil(kvar)) + ' sekunder'; if (kvar < 5 && Math.ceil(kvar) < förr) pip(660, .08); if (kvar <= 0) { fanfar(); visa('charader', `<h2>${ratt.length} rätt!</h2><p>${ratt.length ? esc(ratt.join(', ')) + '.' : 'Skärpning. Det går bättre nästa gång.'} ${pass ? pass + ' pass.' : ''}</p><div class="rad"><button class="go" id="igen">Nästa person</button></div>`); $('igen').onclick = charader; } }; t(); timer = setInterval(t, 100);
    };
  };

  // --- Vad väljer du?
  const hellre = () => {
    const [a, b] = dra('hellre', HELLRE[S.lage]), n = [0, 0];
    visa('hellre', `<h2>Vill du hellre …</h2><div class="tva" id="tva" lang="sv">${[a, b].map((t, i) => `<button class="stor" data-i="${i}"><span>${esc(t)}</span><output>0</output></button>`).join('')}</div><p>Ställ er på var sin sida, eller tryck en gång per röst.</p><div class="rad"><button class="go" id="nasta">Nästa</button></div>`);
    $('tva').onclick = e => { const k = e.target.closest('button'); if (k) { k.querySelector('output').textContent = ++n[k.dataset.i]; pip(520 + 180 * k.dataset.i, .1); } }; $('nasta').onclick = hellre;
  };

  // --- Tolvslaget
  const mål = hm => { const d = new Date(), [h, m] = hm.split(':').map(Number); if (hm === '24:00') return new Date(d.getMonth() || d.getDate() > 1 ? d.getFullYear() + 1 : d.getFullYear(), 0, 1); return new Date(d.getFullYear(), 11, 31, h, m); };
  const tolv = () => {
    visa('tolv', `<h2>Tolvslaget</h2><p>Koppla en dator till tv:n och starta i god tid. Musiken börjar knappt två minuter före, sedan räknar himlen ner från tio och 2027 tänds på sekunden.</p><fieldset><legend>Barnens tolvslag på nyårsafton</legend><div class="rad"><input type="time" id="tid" value="${esc(S.tid)}" aria-label="Klockslag för barnens tolvslag"><button class="go" id="tidigt">Öppna nedräkningen</button></div><label class="kryss"><input type="checkbox" id="mjuk"${S.mjuk ? ' checked' : ''}> Lugnare för de minsta: svagare smällar, inget knaster och mindre blinkande</label></fieldset><fieldset><legend>Riktiga tolvslaget, klockan 00.00</legend><div class="rad"><button class="go" id="midnatt">Öppna nedräkningen</button></div></fieldset><fieldset><legend>Se hur det blir</legend><div class="rad"><button id="prov">Provkör de sista tio sekunderna</button></div></fieldset><p class="liten">Showen innehåller blinkande ljus och ljud. Slå på ljudet på datorn och stäng av skärmsläckaren.</p>`);
    $('tid').onchange = () => { if ($('tid').value) { S.tid = $('tid').value; for (const p of S.plan || []) if (p.barn) p.t = S.tid; spara(); } };
    $('mjuk').onchange = () => { S.mjuk = $('mjuk').checked; spara(); };
    $('tidigt').onclick = () => { const m = mål(S.tid); if (m < Date.now()) return sag('Det klockslaget har redan varit. Välj ett senare.'); Natt.open(+m, 'Barnens tolvslag klockan ' + S.tid.replace(':', '.'), false, S.mjuk); };
    $('midnatt').onclick = () => Natt.open(+mål('24:00'), 'Kvar till ' + mål('24:00').getFullYear()); $('prov').onclick = () => Natt.open(0, 'Provkörning', true, S.mjuk);
  };

  // --- Kvällens plan. Tider efter midnatt räknas till samma kväll.
  const FÖRSLAG = () => [['17:00', 'Gästerna kommer. Skanna koden och ta tre hemliga uppdrag', 'uppdrag'], ['17:30', 'Charader för alla. De små visar djur', 'charader'], ['18:00', 'Middag'], ['19:15', 'Efterrätt och Vad väljer du?', 'hellre'], [S.tid, 'Barnens tolvslag', 'tolv', { barn: 1 }], ['20:20', 'De små lägger sig'], ['20:45', 'Mordet i gräddtårtan', 'mord'], ['22:00', 'Snacks och fri lek'], ['22:30', 'Quiz i lag, varannan barnfråga och vuxenfråga', 'quiz'], ['23:15', 'Avslöja de hemliga uppdragen', 'uppdrag'], ['23:50', 'Öppna den riktiga nedräkningen på tv:n', 'tolv', { fast: 1 }], ['00:00', 'Gott nytt år!', '', { fast: 1 }]].map(([t, v, ga, x]) => ({ t, v, ga: ga || '', ...x }));
  const minut = t => { const [h, m] = t.split(':').map(Number); return (h < 6 ? h + 24 : h) * 60 + m; }, punkt = t => t.replace(':', '.');
  const planen = () => (S.plan || FÖRSLAG()).sort((a, b) => minut(a.t) - minut(b.t));
  // Var i kvällen vi är; bara på själva nyårsafton och natten efter
  const läget = () => { const d = new Date(), afton = d.getMonth() === 11 && d.getDate() === 31 && d.getHours() > 5, natt = d.getMonth() === 0 && d.getDate() === 1 && d.getHours() < 6; if (!afton && !natt) return null; const n = (d.getHours() + (natt ? 24 : 0)) * 60 + d.getMinutes(), p = planen(); return { n, nu: p.filter(x => minut(x.t) <= n).pop(), nästa: p.find(x => minut(x.t) > n) }; };
  let ändra = false;
  const plan = () => {
    const p = planen().filter(x => ändra || x.v.trim()), kn = (id, t, c = '') => `<button id="${id}"${c && ` class="${c}"`}>${t}</button>`;
    const rad = (x, i) => ändra
      ? `<li><input type="time" id="pt${i}" value="${esc(x.t)}" aria-label="Tid"><input id="pv${i}" maxlength="90" value="${esc(x.v)}" aria-label="Vad som händer" autocomplete="off"><button data-bort="${i}" aria-label="Ta bort ${esc(x.v)}">Ta bort</button></li>`
      : `<li id="pr${i}"><time>${punkt(esc(x.t))}</time><span>${esc(x.v)}</span>${VY[x.ga] ? `<button data-ga="${x.ga}" aria-label="Öppna ${esc(x.v)}">Öppna</button>` : ''}</li>`;
    visa('plan', `<div class="rad"><h2 style="margin-inline-end:auto">Kvällens plan</h2>${ändra ? kn('klar', 'Klar', 'go') : kn('andra', 'Ändra', 'go')}</div><ol class="plan${ändra ? ' redigera' : ''}" id="plan">${p.map(rad).join('')}</ol><div class="rad">${ändra ? kn('ny', 'Lägg till en rad') + kn('aterst', 'Återställ förslaget') : kn('tidigare', '15 minuter tidigare') + kn('senare', '15 minuter senare') + kn('kopplan', 'Kopiera som text')}</div><p class="liten">${ändra ? 'Raderna sorteras efter tid när du trycker på Klar.' : 'Knapparna för 15 minuter flyttar det som är kvar av kvällen, men aldrig tolvslaget. Planen sparas bara i den här webbläsaren, så skicka den som text till de andra.'}</p>`);
    const spar = () => { S.plan = p; const b = p.find(x => x.barn); if (b) S.tid = b.t; spara(); };
    if (ändra) {
      $('plan').oninput = e => { const i = +e.target.id.slice(2); if (e.target.type === 'time') { if (e.target.value) p[i].t = e.target.value; } else p[i].v = e.target.value; spar(); };
      $('plan').onclick = e => { const i = e.target.dataset.bort; if (i !== undefined) { p.splice(i, 1); spar(); plan(); } };
      $('ny').onclick = () => { const x = { t: p.length ? p[p.length - 1].t : '20:00', v: '', ga: '' }; p.push(x); spar(); plan(); const i = planen().indexOf(x); $('pv' + i).focus(); };
      let säker = false; $('aterst').onclick = () => { if (!säker) { säker = true; $('aterst').textContent = 'Tryck igen för att återställa'; return; } S.plan = null; spara(); plan(); };
      $('klar').onclick = () => { S.plan = p.filter(x => x.v.trim()); spara(); ändra = false; plan(); };
      return;
    }
    $('andra').onclick = () => { ändra = true; plan(); };
    const flytta = d => {
      const n = läget()?.n ?? 0, kvar = p.filter(x => !x.fast && minut(x.t) > n), tak = 23 * 60 + 45; if (!kvar.length) return sag('Det finns inget kvar att flytta.');
      if (kvar.some(x => minut(x.t) + d > tak && minut(x.t) < 1440)) return sag('Då krockar det med tolvslaget. Ändra raderna var för sig.'); if (kvar.some(x => minut(x.t) + d <= Math.max(n, 360))) return sag('Då hamnar något före nu. Ändra raderna var för sig.');
      for (const x of kvar) { const m = (minut(x.t) + d) % 1440; x.t = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); } spar(); plan(); sag(d > 0 ? 'Resten av kvällen är framflyttad.' : 'Resten av kvällen är tidigarelagd.');
    };
    $('senare').onclick = () => flytta(15); $('tidigare').onclick = () => flytta(-15);
    $('kopplan').onclick = async () => { try { await navigator.clipboard.writeText('Nyårsfesten\n' + p.map(x => punkt(x.t) + '  ' + x.v).join('\n')); sag('Planen är kopierad.'); } catch { sag('Det gick inte att kopiera.'); } };
    const märk = () => { const l = läget(); p.forEach((x, i) => { $('pr' + i).className = !l ? '' : x === l.nu ? 'nu' : minut(x.t) <= l.n ? 'forbi' : ''; }); }; märk(); timer = setInterval(märk, 5000);
  };

  // --- Bjud in: festkod, QR och nummerlista
  const bjud = () => {
    const länk = () => URL_SIDA + '#fest-' + S.kod + (self === top ? Namn.packa(S.gaster) : ''), qr = () => { try { const q = qrcode(0, 'M'); q.addData(länk()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch { return ''; } };
    visa('bjud', `<div class="bjud"><div><div class="qr" id="qr"></div><p class="liten" style="margin-top:10px">Rutan innehåller gästlistan och er festkod, så att alla mobiler hör till samma fest. Orden i koden är slumpade och betyder inget.</p><p class="koden" style="margin-top:14px">${esc(S.kod)}</p><div class="rad" style="margin-top:14px"><button id="kopiera">Kopiera länken</button></div></div><div style="display:grid;gap:18px"><h2>Bjud in gästerna</h2><p>Skriv in alla först och låt dem sedan skanna rutan. Var och en trycker på sitt namn i mobilen, och det gäller hela kvällen.</p><p class="liten">Namnen finns i rutan och i länken, så dela dem bara med gästerna. De skickas inte till någon server.</p><form id="gform" class="rad"><input id="gnamn" maxlength="24" placeholder="Namn" aria-label="Gästens namn" autocomplete="off" style="flex:1 1 160px"><button data-l="barn">Lägg till barn</button><button data-l="vuxna">Lägg till vuxen</button></form><ul class="gaster" id="gaster"></ul><details><summary>Har du redan en festkod?</summary><form id="kform" class="rad" style="margin-top:10px"><input id="kodin" placeholder="till exempel raket-42" aria-label="Festkod" autocapitalize="none" autocomplete="off"><button>Använd koden</button></form></details></div></div>`);
    const rita = () => { $('gaster').innerHTML = ['barn', 'vuxna'].flatMap(l => S.gaster[l].map((n, i) => n === null ? '' : `<li><b>${l === 'barn' ? 'Barn' : 'Vuxen'}</b><span>${esc(n)}</span><button data-l="${l}" data-i="${i}" aria-label="Ta bort ${esc(n)}">Ta bort</button></li>`)).join(''); $('qr').innerHTML = qr(); }; rita();
    $('gform').onsubmit = e => { e.preventDefault(); const n = $('gnamn').value.trim(), l = e.submitter?.dataset.l || 'barn'; if (!n) return $('gnamn').focus(); const g = S.gaster[l], i = g.indexOf(null); i < 0 && g.length >= 20 ? sag('Det finns bara tjugo nummer i varje grupp.') : (i < 0 ? g.push(n) : g[i] = n); S.lanad = false; spara(); rita(); $('gnamn').value = ''; $('gnamn').focus(); };
    $('gaster').onclick = e => { const b = e.target.closest('button'); if (b) { S.gaster[b.dataset.l][b.dataset.i] = null; S.lanad = false; spara(); rita(); } };
    $('kopiera').onclick = async () => { try { await navigator.clipboard.writeText(länk()); sag('Länken är kopierad.'); } catch { sag('Det gick inte att kopiera. Använd rutan i stället.'); } };
    $('kform').onsubmit = e => { e.preventDefault(); const k = $('kodin').value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'); if (!/^[a-z]+-\d{2}$/.test(k)) return sag('Koden ska se ut som raket-42.'); S.kod = k; S.jag = {}; S.upp = {}; spara(); if (location.hash) location.hash = 'fest-' + k; bjud(); sag('Klart. Nu är du med på festen.'); };
  };

  const VY = { mord: () => { location.href = 'mord/'; }, hem, vem, uppdrag, quiz: quizstart, charader, hellre, tolv, bjud, plan };
  const läge = l => { S.lage = l; document.documentElement.dataset.lage = l; for (const b of $('lage').children) { const p = b.dataset.l === l; b.setAttribute('aria-checked', p); b.tabIndex = p ? 0 : -1; } spara(); };
  $('lage').onclick = e => { const l = e.target.dataset.l; if (l && l !== S.lage) { läge(l); Q.vem = l; if (!(sida === 'quiz' && S.quiz)) VY[sida](); } };
  $('lage').onkeydown = e => { if (/Arrow/.test(e.key)) { const l = S.lage === 'barn' ? 'vuxna' : 'barn'; $('l-' + l).click(); $('l-' + l).focus(); } };
  $('hem').onclick = hem; $('kod').onclick = bjud;
  vy.addEventListener('click', e => { const g = e.target.closest('[data-ga]'); if (g) VY[g.dataset.ga](); });
  // Den som kommer via rutan och inte har valt sitt namn får göra det först
  const börja = () => location.hash && Namn.finns(S.gaster) && S.lanad && !Object.keys(S.jag).length ? vem('hem') : hem();
  addEventListener('hashchange', () => { urLänk(); börja(); });
  läge(S.lage); börja();
}
