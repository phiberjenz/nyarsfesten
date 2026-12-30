(() => {
  const $ = i => document.getElementById(i), vy = $('vy'), NYCKEL = 'mordgatan1', FINGER = { virvel: 'Virvel', bage: 'Båge', slinga: 'Slinga' };
  let S = { steg: 0, not: {}, val: '' }; try { S = { ...S, ...JSON.parse(localStorage.getItem(NYCKEL)) }; } catch { }
  const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { } };
  // --- Numret är gemensamt med Nyårsfesten och sparas i samma post i webbläsaren
  const FEST = 'nyarsfesten1', SLAG = { vuxen: ['vuxna', 6], detektiv: ['barn', 5] };
  const fest = () => { try { return JSON.parse(localStorage.getItem(FEST)) || {}; } catch { return {}; } };
  const sparaFest = f => { try { localStorage.setItem(FEST, JSON.stringify(f)); } catch { } };
  const mitt = typ => { const n = fest().jag?.[SLAG[typ][0]]; return n >= 1 && n <= SLAG[typ][1] ? n : 0; };
  const välj = (typ, n) => { const f = fest(); f.jag = { ...f.jag, [SLAG[typ][0]]: n }; sparaFest(f); };
  const lista = typ => (fest().gaster?.[SLAG[typ][0]] || []).slice(0, SLAG[typ][1]), namn = (typ, n) => lista(typ)[n - 1] || '';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const li = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, stor = s => s[0].toUpperCase() + s.slice(1);
  const roll = id => M.ROLLER.find(r => r.id === id), expert = id => M.EXPERTER.find(r => r.id === id);
  const visa = h => { vy.innerHTML = h; scrollTo(0, 0); vy.focus({ preventScroll: true }); };

  // --- Ljud: ett klirr för nya ledtrådar och en snarkning på slutet
  let ac; const ljud = f => { try { ac ||= new AudioContext(); ac.resume(); f(ac, ac.currentTime + .03); } catch { } };
  const klirr = () => ljud((a, t) => [1320, 1980, 2640].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.12 / (i + 1), t + i * .07); g.gain.exponentialRampToValueAtTime(.0008, t + 1 + i * .07); o.connect(g).connect(a.destination); o.start(t + i * .07); o.stop(t + 1.2); }));
  const snark = () => ljud((a, t) => { for (let k = 0; k < 3; k++) { const o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), g = a.createGain(), f = a.createBiquadFilter(), s = t + k * 1.9; o.type = 'sawtooth'; o.frequency.setValueAtTime(62, s); o.frequency.linearRampToValueAtTime(92, s + 1); l.frequency.value = 24; lg.gain.value = .16; f.type = 'lowpass'; f.frequency.value = 620; g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(.3, s + .6); g.gain.linearRampToValueAtTime(.0001, s + 1.15); l.connect(lg).connect(g.gain); o.connect(f).connect(g).connect(a.destination); o.start(s); l.start(s); o.stop(s + 1.15); l.stop(s + 1.15); } });

  // --- Start
  const start = () => {
    const url = location.origin + location.pathname + (fest().kod ? '#fest-' + fest().kod + Namn.packa(fest().gaster) : ''), vn = mitt('vuxen'), dn = mitt('detektiv'); let qr = ''; try { const q = qrcode(0, 'M'); q.addData(url); q.make(); qr = `<div class="rad"><div class="qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><p style="flex:1 1 180px">Skanna rutan med mobilen. Har du redan valt ditt namn i Nyårsfesten kommer du direkt till ditt blad.</p></div>`; } catch { }
    visa(`<div class="start"><div><h1>${esc(M.TITEL)}</h1><p>En mordgåta för sex misstänkta vuxna och fem detektiver. Den tar ungefär en timme, och ingen behöver kunna lösningen i förväg.</p><div class="val"><button class="go" id="tv">Det här är tv:n<span>${S.steg ? 'Fortsätt där ni var' : 'Berättelsen och ledtrådarna visas här'}</span></button><button id="vux">${vn ? esc(namn('vuxen', vn) || `Du är vuxen ${vn}`) : 'Jag är vuxen och misstänkt'}<span>${vn ? 'Öppna ditt hemliga blad' : 'Hemligt blad med din roll'}</span></button><button id="det">${dn ? esc(namn('detektiv', dn) || `Du är detektiv ${dn}`) : 'Jag är detektiv'}<span>Dina verktyg och din lista</span></button></div></div><div>${Bild.rita('rum')}${qr}<div class="rad"><button class="tyst" id="skriv">Skriv ut allt på papper</button><a class="kn" style="background:none;color:var(--gr)" href="../">Till Nyårsfesten</a></div></div></div>`);
    $('tv').onclick = () => { klirr(); location.hash = 'tv'; }; $('vux').onclick = () => location.hash = 'vuxen' + (vn ? '-' + vn : ''); $('det').onclick = () => location.hash = 'detektiv' + (dn ? '-' + dn : ''); $('skriv').onclick = () => location.hash = 'skriv';
  };
  const vem = () => {
    visa(`<div class="blad"><h2>Vem är du?</h2><p>Tryck på ditt namn.</p>${Object.keys(SLAG).map(t => lista(t).some(Boolean) ? `<h3>${t === 'vuxen' ? 'Misstänkta' : 'Detektiver'}</h3><div class="vem">${lista(t).map((n, i) => n ? `<button data-t="${t}" data-n="${i + 1}">${esc(n)}</button>` : '').join('')}</div>` : '').join('')}<p>Mordgåtan har roller för sex vuxna och fem barn.</p><div class="rad"><button class="tyst" id="ater">Till startsidan</button></div></div>`);
    vy.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { välj(b.dataset.t, +b.dataset.n); location.hash = b.dataset.t + '-' + b.dataset.n; }); $('ater').onclick = () => location.hash = '';
  };
  const nummer = (typ, antal, text) => { visa(`<div class="blad"><h2>Vilket nummer har du?</h2><p>${text}</p><div class="nummer">${[...Array(antal)].map((_, i) => `<button data-n="${i + 1}">${i + 1}</button>`).join('')}</div><div class="rad"><button class="tyst" id="ater">Tillbaka</button></div></div>`); vy.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { välj(typ, +b.dataset.n); location.hash = typ + '-' + b.dataset.n; }); $('ater').onclick = () => location.hash = ''; };

  // --- Den misstänktas blad
  const ledtext = r => `<section class="ruta"><h3>Säg detta när du presenterar dig</h3><p>”${esc(r.presentation)}”</p></section><section class="ruta"><h3>Klockan 21.40–21.50</h3><p>${esc(r.var)}</p></section><section class="ruta"><h3>Det här vet du</h3><p>${esc(r.sag)}</p></section><section class="ruta"><h3>Din hemlighet</h3><p>${esc(r.latsas)}</p><p>${esc(r.motiv)}</p></section>${r.extra ? `<section class="ruta"><h3>Särskild regel för dig</h3><p>${esc(r.extra)}</p></section>` : ''}<section class="ruta"><h3>Så spelar du</h3>${li(M.REGLER.vuxen)}</section>`;
  const vuxen = n => {
    const r = M.ROLLER[n - 1], jag = namn('vuxen', n);
    visa(`<div class="blad"><h2>${esc(jag || 'Vuxen ' + n)}</h2><p>Här står din roll och dina hemligheter. Håll mobilen så att ingen annan ser.</p><div class="rad"><button class="go" id="se">Jag är ${esc(jag || 'vuxen ' + n)}, visa bladet</button><button class="tyst" id="ater">${jag ? 'Det är inte jag' : 'Fel nummer'}</button><button class="tyst" id="tillstart">Till startsidan</button></div></div>`);
    $('ater').onclick = () => location.hash = 'vuxen'; $('tillstart').onclick = () => location.hash = '';
    $('se').onclick = () => {
      visa(`<div class="blad"><div class="topp">${Bild.person(r.id)}<div><h2>${esc(r.namn)}</h2>${r.namn.toLowerCase().includes(r.yrke) ? '' : `<p>${stor(r.yrke)}</p>`}</div></div><p>Tryck här när detektiverna ber att få se. Då syns inget annat på skärmen.</p><div class="tre"><button class="go" data-v="ficka">Visa fickor</button><button class="go" data-v="sula">Visa skosula</button><button class="go" data-v="finger">Visa finger</button></div>${ledtext(r)}</div>`);
      vy.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
        const v = b.dataset.v; $('visa').innerHTML = `<p><strong>${esc(r.namn)}</strong></p>${v === 'ficka' ? `<ul>${r.ficka.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : v === 'sula' ? Bild.sula(r.sula) : Bild.finger(r.finger)}<button id="stang">Stäng</button>`;
        $('visa').hidden = false; vy.inert = true; $('stang').focus(); $('stang').onclick = () => { $('visa').hidden = true; vy.inert = false; b.focus(); };
      });
    };
  };

  // --- Detektivens verktyg
  const verktyg = id => ({
    finger: () => `<div class="verktyg">${Object.keys(FINGER).map(k => `<div>${Bild.finger(k)}${FINGER[k]}</div>`).join('')}</div>`,
    spar: () => `<div class="verktyg">${Object.keys(Bild.SULNAMN).map(k => `<div>${Bild.sula(k)}${Bild.SULNAMN[k]}</div>`).join('')}</div>`,
    kemi: () => `<div class="tab">${M.PULVER.map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('')}</div>`,
    tid: () => `<div class="tab">${M.SNURR.map(([a, b]) => `<b>${b}</b><span>${a}</span>`).join('')}</div>`,
    kod: () => `<div class="alfa">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'].map((b, i) => `<div><b>${b}</b>${i + 1}</div>`).join('')}</div>`,
  })[id]();
  const VERKTYG = { finger: 'Registret', spar: 'Skosulor', kemi: 'Vita pulver', tid: 'Saker som snurrar', kod: 'Kodnyckeln' };
  const detblad = e => `<section class="ruta"><h3>${VERKTYG[e.id]}</h3><p>${esc(e.kan)}</p>${verktyg(e.id)}</section><section class="ruta"><h3>Bra frågor att ställa</h3>${li(e.fraga)}</section>`;
  const detektiv = n => {
    const e = M.EXPERTER[n - 1], T = ['Vet inte', 'Misstänkt', 'Oskyldig'];
    visa(`<div class="blad"><h2>${esc(e.namn)}</h2>${namn('detektiv', n) ? `<p>Detektiv ${esc(namn('detektiv', n))}</p>` : ''}${detblad(e)}<h3>Dina misstänkta</h3><div class="block">${M.ROLLER.map(r => { const x = S.not[r.id] || { v: 0, t: '' }; return `<section>${Bild.person(r.id)}<span>${esc(r.namn)}</span><button data-r="${r.id}" data-v="${x.v}">${T[x.v]}</button><input data-t="${r.id}" value="${esc(x.t)}" maxlength="140" placeholder="Anteckning" aria-label="Anteckning om ${esc(r.namn)}" autocomplete="off"></section>`; }).join('')}</div><section class="ruta"><h3>Så jobbar detektiver</h3>${li(M.REGLER.barn)}</section><div class="rad"><button class="tyst" id="ater">Byt person</button><button class="tyst" id="tillstart">Till startsidan</button></div></div>`);
    const not = id => S.not[id] ||= { v: 0, t: '' };
    vy.onclick = ev => { const id = ev.target.dataset?.r; if (!id) return; const x = not(id); x.v = (x.v + 1) % 3; ev.target.dataset.v = x.v; ev.target.textContent = T[x.v]; spara(); };
    vy.oninput = ev => { const id = ev.target.dataset?.t; if (id) { not(id).t = ev.target.value; spara(); } };
    $('ater').onclick = () => location.hash = 'detektiv'; $('tillstart').onclick = () => location.hash = '';
  };

  // --- Storskärmen: en lång rad steg
  const kod = l => `<div class="kod">${l.kod.map(o => `<span>${o.map(s => `<b>${s}</b>`).join('')}</span>`).join('')}${l.efter ? `<em>${esc(l.efter)}</em>` : ''}</div>`;
  const led = l => { const b = Bild.rita(l.bild), t = `<h2>${esc(l.t)}</h2>${l.expert ? `<span class="for">${esc([expert(l.expert).namn, namn('detektiv', M.EXPERTER.findIndex(e => e.id === l.expert) + 1)].filter(Boolean).join(' '))}, din tur</span>` : ''}${l.kod ? kod(l) : ''}${l.lista ? `<dl>${l.lista.map(([a, c]) => `<dt>${esc(a)}</dt><dd>${esc(c)}</dd>`).join('')}</dl>` : ''}${l.text ? `<p>${esc(l.text)}</p>` : ''}`; return b ? `<div class="mitt delad"><div>${t}</div><div>${b}</div></div>` : `<div class="mitt">${t}</div>`; };
  const gang = (tag, extra) => `<div class="gang">${M.ROLLER.map((r, i) => `<${tag}${extra ? ` data-p="${r.id}"` : ''}>${Bild.person(r.id)}${esc(r.namn)}${r.namn.toLowerCase().includes(r.yrke) ? '' : `<small>${stor(r.yrke)}</small>`}${namn('vuxen', i + 1) ? `<small>Spelas av ${esc(namn('vuxen', i + 1))}</small>` : ''}</${tag}>`).join('')}</div>`;
  const STEG = [];
  M.INTRO.forEach((t, i) => STEG.push({ rub: 'Villa Sundsro', h: () => i === 2 ? `<div class="mitt delad"><p>${esc(t)}</p><div>${Bild.rita('rum')}</div></div>` : `<div class="mitt">${i ? '' : `<h1>${esc(M.TITEL)}</h1>`}<p style="font-size:clamp(24px,3.3vw,48px);max-width:32ch">${esc(t)}</p></div>` }));
  STEG.push({ rub: 'De misstänkta', h: () => `<div class="mitt"><h2>Vem av er gjorde det?</h2>${gang('div')}<p>${esc(M.AKTER[0].start)}</p></div>` });
  M.AKTER.forEach((a, n) => {
    if (n) STEG.push({ rub: a.namn, h: () => `<div class="mitt"><h2>${esc(a.namn)}</h2><p>${esc(a.start)}</p></div>` });
    a.ledtradar.forEach((l, i) => STEG.push({ rub: `${a.namn}, ledtråd ${i + 1} av ${a.ledtradar.length}`, ny: true, h: () => led(l) }));
    STEG.push({ rub: `${a.namn}, ${a.tid}`, upp: n, h: () => `<div class="mitt"><h2>Nu är det detektivernas tur</h2><p>${esc(a.uppgift)}</p><p style="font-size:18px">Titta på ledtrådarna igen:</p><div class="minnen">${M.AKTER.slice(0, n + 1).flatMap((x, ai) => x.ledtradar.map((l, li) => `<button class="tyst" data-l="${ai}-${li}">${esc(l.t)}</button>`)).join('')}</div></div>` });
  });
  const ANKLAGA = STEG.push({ rub: 'Anklagelsen', val: true, h: () => `<div class="mitt"><h2>Detektiver, vem gjorde det?</h2><p>Enas om en person. Peka, säg hur det gick till och tryck sedan på bilden.</p>${gang('button', true)}</div>` }) - 1;
  STEG.push({ rub: 'Avslöjandet', h: () => `<div class="mitt delad"><div><h2>${S.val === M.FACIT.vem ? 'Rätt, detektiver!' : `Inte ${esc(roll(S.val)?.namn || 'rätt person')}!`}</h2><p>${S.val === M.FACIT.vem ? 'Den skyldiga får nu stiga fram och erkänna, så dramatiskt som möjligt.' : 'Den riktiga skurken satt tyst och log. Nu får den skyldiga stiga fram och erkänna.'}</p></div><div>${Bild.person(S.val || M.FACIT.vem)}</div></div>` });
  STEG.push({ rub: 'Så gick det till', h: () => `<div class="mitt"><h2>${esc(M.FACIT.text[0])}</h2><ol class="tat">${M.FACIT.text.slice(1).map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>` });
  M.FACIT.epilog.forEach((t, i) => STEG.push({ rub: 'Men vänta …', snark: i === 2, h: () => `<div class="mitt${i === 0 ? ' delad' : ''}"><p style="font-size:clamp(24px,3.3vw,48px);max-width:32ch">${esc(t)}</p>${i === 0 ? `<div>${Bild.rita('rum')}</div>` : ''}</div>` }));
  const tv = () => {
    S.steg = Math.max(0, Math.min(STEG.length - 1, S.steg)); const s = STEG[S.steg], sist = S.steg === STEG.length - 1;
    visa(`<div class="scen"><header><span>${esc(s.rub)}</span></header>${s.h()}<footer>${S.steg ? '<button class="tyst" id="bak">Tillbaka</button>' : ''}${sist ? '<button class="tyst" id="om">Börja om från början</button>' : ''}${sist || s.val ? '' : `<button class="go" id="fram">${s.upp !== undefined ? s.upp === M.AKTER.length - 1 ? 'Vi är redo att anklaga' : 'Vi är klara, nästa akt' : 'Nästa'}</button>`}</footer></div>`);
    const gå = d => { S.steg += d; spara(); tv(); const n = STEG[S.steg]; if (d > 0) n.snark ? snark() : n.ny && klirr(); };
    if ($('fram')) $('fram').onclick = () => gå(1); if ($('bak')) $('bak').onclick = () => gå(-1);
    if ($('om')) $('om').onclick = () => { if ($('om').dataset.ja) { S.steg = 0; S.val = ''; spara(); location.hash = ''; } else { $('om').dataset.ja = 1; $('om').textContent = 'Tryck igen för att börja om'; } };
    vy.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { S.val = b.dataset.p; gå(1); });
    vy.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const [a, i] = b.dataset.l.split('-'); visa(`<div class="scen"><header><span>${esc(M.AKTER[a].namn)}</span></header>${led(M.AKTER[a].ledtradar[i])}<footer><button class="go" id="ater">Tillbaka till uppgiften</button></footer></div>`); $('ater').onclick = tv; });
  };
  addEventListener('keydown', e => { if (location.hash !== '#tv') return; if (e.key === 'ArrowRight') $('fram')?.click(); if (e.key === 'ArrowLeft') $('bak')?.click(); });

  // --- Papper
  const skriv = () => {
    const ark = (h, c = '') => `<article class="ark ${c}">${h}</article>`;
    visa(`<div class="rad ejskriv"><button class="go" id="ut">Skriv ut</button><button class="tyst" id="ater">Tillbaka</button><p>Titta inte på bladen om du själv ska vara med och spela. Skriv ut med framsidan nedåt och dela ut efter nummer.</p></div>`
      + ark(`<h2>${esc(M.TITEL)}</h2><p>Vuxna 1–6 får var sitt rollblad och barn 1–5 får var sitt detektivblad. Dela ut bladen i nummerordning, utan att läsa dem.</p><p>Läs upp berättelsen här nedanför. Lägg sedan fram ledtrådarna akt för akt. Sista bladet är facit. Vik ihop det och spara det till slutet.</p>${M.INTRO.map(t => `<p>${esc(t)}</p>`).join('')}`)
      + M.ROLLER.map((r, i) => ark(`<p>Vuxen ${i + 1}${namn('vuxen', i + 1) && ', ' + esc(namn('vuxen', i + 1))}. Hemligt!</p><div class="topp">${Bild.person(r.id)}<h2>${esc(r.namn)}</h2></div>${ledtext(r)}`) + ark(`<p>Vuxen ${i + 1}${namn('vuxen', i + 1) && ', ' + esc(namn('vuxen', i + 1))}. Visa det här bladet när detektiverna ber om det.</p><h2>${esc(r.namn)}</h2><h3>I fickorna</h3>${li(r.ficka)}<div class="rad"><div class="bild"><h3>Skosula</h3>${Bild.sula(r.sula)}</div><div class="bild"><h3>Finger</h3>${Bild.finger(r.finger)}</div></div>`)).join('')
      + M.EXPERTER.map((e, i) => ark(`<p>Detektiv ${i + 1}${namn('detektiv', i + 1) && ', ' + esc(namn('detektiv', i + 1))}</p><h2>${esc(e.namn)}</h2>${detblad(e)}<section class="ruta"><h3>Misstänkta</h3><div class="tab">${M.ROLLER.map(r => `<b>${esc(r.namn)}</b><span style="border-bottom:1px solid #111">&nbsp;</span>`).join('')}</div></section><section class="ruta"><h3>Så jobbar detektiver</h3>${li(M.REGLER.barn)}</section>`)).join('')
      + M.AKTER.map(a => ark(`<h2>${esc(a.namn)}</h2><p>${esc(a.start)}</p>${a.ledtradar.map(l => `<section class="ruta"><h3>${esc(l.t)}</h3>${l.expert ? `<p><strong>${esc(expert(l.expert).namn)}</strong></p>` : ''}${l.kod ? kod(l) : ''}${l.lista ? `<dl>${l.lista.map(([x, c]) => `<dt>${esc(x)}</dt><dd>${esc(c)}</dd>`).join('')}</dl>` : ''}${l.text ? `<p>${esc(l.text)}</p>` : ''}${l.bild ? `<div class="bild">${Bild.rita(l.bild)}</div>` : ''}</section>`).join('')}<p><strong>${esc(a.uppgift)}</strong></p>`, 'ledark')).join('')
      + ark(`<h2>Facit</h2><p>Läs inte förrän detektiverna har anklagat någon.</p><div style="height:9cm" aria-hidden="true"></div>${M.FACIT.text.concat(M.FACIT.epilog).map(t => `<p>${esc(t)}</p>`).join('')}`));
    $('ut').onclick = () => print(); $('ater').onclick = () => location.hash = '';
  };

  const väg = () => {
    vy.onclick = vy.oninput = null; $('visa').hidden = true; vy.inert = false;
    const h = location.hash.slice(1), m = h.match(/^(vuxen|detektiv)-(\d)$/);
    if (h === 'tv') return tv(); if (h === 'skriv') return skriv();
    if (m?.[1] === 'vuxen' && M.ROLLER[m[2] - 1]) return vuxen(+m[2]); if (m?.[1] === 'detektiv' && M.EXPERTER[m[2] - 1]) return detektiv(+m[2]);
    if (/^fest-/.test(h)) return location.reload();
    if (h === 'vem' || (SLAG[h] && lista(h).some(Boolean))) return vem();
    if (h === 'vuxen') return nummer('vuxen', 6, 'Ta ett nummer som ingen annan vuxen har. Det gäller hela kvällen, även för Hemliga uppdrag.');
    if (h === 'detektiv') return nummer('detektiv', 5, 'Ta ett nummer som inget annat barn har. Det gäller hela kvällen, även för Hemliga uppdrag.');
    start();
  };
  // Mobiler med en känd person går direkt till sitt blad. Tv:n och datorn stannar på startsidan.
  const f0 = fest(), länkad = Namn.ta(f0, location.hash, true); if (länkad) { sparaFest(f0); history.replaceState(null, '', location.pathname + location.search); }
  if (!location.hash && matchMedia('(pointer:coarse)').matches) { const t = Object.keys(SLAG).filter(mitt); if (t.length === 1) history.replaceState(null, '', '#' + t[0] + '-' + mitt(t[0])); else if (!t.length && länkad && Namn.finns(f0.gaster)) history.replaceState(null, '', '#vem'); }
  addEventListener('hashchange', väg); väg();
})();
