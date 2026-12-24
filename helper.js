/* Asistentul: robotul 3D răspunde din noțiunile lecțiilor și te duce la locul unde e răspunsul.
   Răspunsurile vin din textul lecțiilor (nu e inteligență artificială). */
(function () {
  'use strict';
  const D = window.DATA, THEMES = window.THEMES || [];
  if (!D || !window.MATH || !window.Robotel) return;
  const $ = (t, c, kids) => { const e = document.createElement(t); if (c) e.className = c; (kids || []).flat().forEach(k => { if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); }); return e; };
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/\bnumar/g, 'numer'); // număr / numere
  const stem = w => { for (const suf of ['ului', 'ilor', 'elor', 'ul', 'le', 'ii', 'ei', 'ea', 'a', 'e', 'i']) if (w.endsWith(suf) && w.length - suf.length >= 4) return w.slice(0, -suf.length); return w; };
  const STOP = new Set(('ce este e sunt lui care cum unde cand cat cate cati de da in la pe cu si sau un o ar al ale ai fi are am nu se mi imi spune spuneti arata explica explicatie despre mai ceva vreau vrei stiu numeste numesc inseamna ma poti poate pot fac face fie dintre intre pentru ca cine ceea acest aceasta lectia lectie notiunea notiune').split(' '));
  const cut = (s, n) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;

  // ---------- baza de cunoștințe: toate noțiunile ----------
  const ALL = [];
  D.units.forEach(u => u.lessons.forEach(l => (l.theory || []).forEach((t, i) => ALL.push({ t, i, l, u, term: norm(MATH.plain(t.term)), text: norm(MATH.plain(t.text)), lt: norm(l.title) }))));
  const lessonById = id => { for (const u of D.units) for (const l of u.lessons) if (l.id === id) return { l, u }; return null; };

  // ---------- întrebări despre folosirea aplicației (scrise dinainte) ----------
  const FAQ = [
    { k: /(cum|de unde) (sa )?(invat|incep|studiez|folosesc)$|(cum|de unde).*(aplicatia|aplicatie)|cum merge aplicatia|^ajutor$/, q: 'Cum învăț cu aplicația?',
      a: 'Alege o lecție. La „Teorie” citești definițiile și exemplele rezolvate, la „Flashcarduri” te autotestezi, iar la „Exersează” primești întrebări. O noțiune e înțeleasă când o declari ȘI treci testele ei.', go: ['#/', 'Mergi la lecții'] },
    { k: /antrenament|exercitii (noi|generate)|numere noi/, q: 'Ce este Antrenamentul?',
      a: 'Exerciții cu numere noi de fiecare dată (divizibilitate, c.m.m.d.c., proporții, procente, calcule în ℤ și ℚ, ecuații, unghiuri). Răspunsul îl calculează aplicația, deci poți exersa cât vrei.', go: ['#/practice', 'Deschide Antrenamentul'] },
    { k: /salv|se pierde|pastr\w* progres|mut\w* progres|alt (telefon|calculator|browser|dispozitiv)/, q: 'Unde se salvează progresul?',
      a: 'În browserul în care înveți, pe acel dispozitiv. Ca să îl muți pe alt telefon sau browser, deschide statisticile, apasă „Mută pe alt aparat”, apoi deschide linkul pe celălalt.', go: null },
    { k: /\bprogres(ul)?\b|(ce|cat) am (inteles|invatat|acoperit|parcurs)/, q: 'Cum văd ce am înțeles?',
      a: 'Pe pagina „Progres” vezi noțiunile înțelese, cele slabe și lecțiile terminate. Fiecare capitol arată și câte noțiuni ai acoperit.', go: ['#/stats', 'Deschide Progres'] },
    { k: /gres(eal|el|ite)|recapitul|cum (sa )?repet\b|test cu nota|(dau|fac) un test|examen/, q: 'Cum recapitulez?',
      a: '„Recapitulare mixtă” îți dă întrebări din toate lecțiile și reține greșelile. „Recapitulare pe teme” strânge într-un loc tot ce ține de o temă, de exemplu ecuațiile sau cercul.', go: ['#/review', 'Începe recapitularea'] },
    { k: /tipar|\bprint(ez|are)?\b|\bfis[ae]\b|imprim/, q: 'Cum tipăresc o fișă?',
      a: 'În fiecare lecție ai fila „Fișă”, cu definițiile pe o pagină. Apeși „Tipărește”. Poți tipări și toate fișele unui capitol sau ale unei teme.', go: ['#/', 'Alege o lecție'] },
    { k: /raspuns.*(scriu|fractie|zecimal|virgula)|(scriu|introduc|tastez) (un |o )?raspuns/, q: 'Cum scriu răspunsurile numerice?',
      a: 'Poți scrie fracții (3/4), zecimale cu virgulă (0,75), numere mixte (1 1/2) sau numere negative. 1/2 și 0,5 sunt acceptate la fel, dacă nu se cere o formă anume.', go: null },
    { k: /decor|fundal|intunecat|mascot|(schimb|scot|ascund)\w* (\w+ )?(tema|culorile|animalele|norii)/, q: 'Cum schimb decorul?',
      a: 'Din lista de sus alegi Pădure, Ocean, Spațiu, Savană, Fermă sau Liniștit. Butonul rotund ◐ pornește tema întunecată.', go: null },
    { k: /glosar|cum caut|caut un termen/, q: 'Cum caut un termen?',
      a: 'În „Glosar” scrii un cuvânt (de exemplu „fracție”, „median” sau „bisectoare”) și apar noțiunile, lecția și tema lor. Mă poți întreba și pe mine direct.', go: ['#/glossary', 'Deschide Glosarul'] }
  ];

  // ---------- formulări de zi cu zi → noțiunea potrivită (cuvintele elevului nu apar mereu în lecție) ----------
  // [tipar pe întrebarea fără diacritice, lecția, începutul numelui noțiunii]; contează primul tipar potrivit
  const DIRECT = [
    [/(cat|ce) (la suta|procent)|\d ?% dintr-un numar (este|e) \d|procent.*reprezinta/, 'u2-l6', 'Legătura dintre p, a și b'],
    [/\d ?% ?(din|dintr)|din \d+ ?%|\d (la suta|procente) (din|dintr)|(calculez|aflu) (un )?procent/, 'u2-l6', 'p% dintr-un număr'],
    [/\d ?\/ ?\d+ (in|ca) .*(zecimal|virgula)|fracti\w* (ordinar\w* )?(in|ca) (un )?(numar |fracti\w* )?(cu virgula|zecimal)/, 'u4-l1', 'Din fracție ordinară în'],
    [/(numar\w*|zecimal\w*|virgula|\d,\d+) (in|ca) (o )?fracti|fracti\w* periodic/, 'u4-l1', 'Din fracție zecimală în'],
    [/(aflu|gasesc|calculez) (pe )?(x|termenul|necunoscuta).* proporti/, 'u2-l2', 'Aflarea unui termen'],
    [/(minus|plus) (cu|ori) (minus|plus)|regula semnelor$/, 'u3-l4', 'Regula semnelor'],
    [/(rezolv|rezolva|fac) (o |ecuatii|ecuatia)( ?ecuatie)?$/, 'u3-l9', 'Ecuații echivalente'],
    [/(grade|suma unghiurilor).*triunghi/, 'u6-l2', 'Suma măsurilor'],
    [/^(ce (este|e|inseamna) )?(un )?unghi(ul)?$/, 'u5-l1', 'Unghiul'],
    [/(adun|adunarea) (numere|numerele|numerelor|doua numere) (intregi|negative)/, 'u3-l3', 'Adunarea numerelor cu același semn'],
    [/^(ce (este|e|inseamna) )?(un )?unghi\w* (ascutit|obtuz|drept|alungit|nul)e?$/, 'u5-l1', 'Clasificarea unghiurilor'],
    [/(cand|cum).*divizibil\w* cu (alt|un)/, 'u1-l5', 'Divizibilitatea'],
  ];
  const faraDiacritice = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[?!.]+$/, '').replace(/\s+/g, ' ').trim();
  function direct(q) {
    const d = DIRECT.find(x => x[0].test(faraDiacritice(q)));
    return d && ALL.find(x => x.l.id === d[1] && MATH.plain(x.t.term).startsWith(d[2]));
  }

  // ---------- căutarea răspunsului ----------
  function search(query) {
    query = query.replace(/\b([a-z])\.([a-z])\.([a-z])\.([a-z])\.([a-z])\b\.?/gi, '$1$2$3$4$5'); // c.m.m.d.c → cmmdc
    const toks = norm(query).split(' ').filter(w => w.length > 2 && !STOP.has(w)).map(stem);
    if (!toks.length) { const d = direct(query); return { toks, hits: d ? [Object.assign({ sc: 1 }, d)] : [], themes: [] }; }
    const at = (txt, k) => (' ' + txt).includes(' ' + k);
    const themes = THEMES.filter(t => { const n = norm(t.title); return toks.every(k => at(n, k)); });
    const inTheme = new Set(themes.flatMap(t => t.lessons));
    // căutarea comună (shared/robotel.v2.js) + bonusurile matematicii: temă, termenul exact, termen scurt
    const bonus = x => {
      let sc = inTheme.has(x.l.id) ? 2 : 0;
      const tt = x.term.split(' ').filter(w => w.length > 2 && !STOP.has(w)).map(stem);
      if (tt.length === toks.length && toks.every(k => tt.includes(k))) sc += 6; // termenul exact
      if (tt.length) sc += 3 * tt.filter(k => toks.includes(k)).length / tt.length; // cât din termen acoperă întrebarea
      // termenul începe cu expresia căutată; „X” sau „X și Y” îl definește pe X, „X între ele” e altă noțiune
      const w = x.term.split(' ');
      if (toks.every((k, i) => stem(w[i] || '') === k)) sc += !w[toks.length] || w[toks.length] === 'si' ? 5 : 3;
      return sc + 1 / (1 + x.term.split(' ').length);
    };
    const { hits } = Robotel.cauta(ALL, query, { norm, stem, stop: STOP, bonus });
    const d = direct(query);
    return { toks, themes, hits: d ? [Object.assign({ sc: 1 + (hits[0] ? hits[0].sc : 0) }, d), ...hits.filter(x => x.t !== d.t)] : hits };
  }

  // ---------- du-mă la răspuns: deschide lecția, derulează și luminează noțiunea ----------
  function goTo(x) {
    const target = '#/l/' + x.l.id + '/theory';
    const after = () => setTimeout(() => {
      const el = document.querySelectorAll('.def')[x.i];
      if (!el) return;
      document.querySelectorAll('.hlit').forEach(n => n.classList.remove('hlit'));
      el.classList.remove('hidden'); el.classList.add('hlit');
      el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    }, 150);
    if (location.hash === target) window.dispatchEvent(new Event('hashchange')); else location.hash = target;
    after();
    if (innerWidth < 700) close();
  }

  // robotul ia locul animalului-mascotă (butonul din dreapta jos); fără mascotă, își face singur butonul
  const bot = document.querySelector('.mascot') || document.body.appendChild($('button', 'mascot'));
  bot.classList.add('hbot'); bot.title = 'Întreabă-mă'; bot.setAttribute('aria-label', 'Asistentul: pune o întrebare');
  bot.innerHTML = `<svg width="64" height="72" viewBox="0 0 64 72" aria-hidden="true"><defs>
    <radialGradient id="hbBody" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#8cc2f2"/><stop offset=".5" stop-color="#4a92dd"/><stop offset="1" stop-color="#2a63aa"/></radialGradient>
    <radialGradient id="hbScr" cx="40%" cy="25%" r="85%"><stop offset="0" stop-color="#1c3a63"/><stop offset="1" stop-color="#0b1c36"/></radialGradient>
    <radialGradient id="hbTip" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#f5b400"/></radialGradient></defs>
    <ellipse class="shadow" cx="32" cy="68" rx="15" ry="2.8" fill="#0b1c36" opacity=".3"/>
    <g class="head">
      <line x1="32" y1="8" x2="32" y2="17" stroke="#2a63aa" stroke-width="2" stroke-linecap="round"/><circle class="tip" cx="32" cy="7" r="3.2" fill="url(#hbTip)"/>
      <ellipse cx="9" cy="37" rx="3" ry="6" fill="#1f5195"/><ellipse cx="55" cy="37" rx="3" ry="6" fill="#1f5195"/>
      <ellipse cx="32" cy="37" rx="23" ry="21" fill="url(#hbBody)"/>
      <ellipse cx="25" cy="22" rx="10" ry="3.5" fill="#fff" opacity=".35"/>
      <rect x="14" y="26" width="36" height="22" rx="11" fill="url(#hbScr)"/>
      <g class="eye"><ellipse cx="24.5" cy="35" rx="3.3" ry="4" fill="#9ef3ff"/><circle cx="25.6" cy="33.6" r="1.1" fill="#fff"/></g>
      <g class="eye"><ellipse cx="39.5" cy="35" rx="3.3" ry="4" fill="#9ef3ff"/><circle cx="40.6" cy="33.6" r="1.1" fill="#fff"/></g>
      <path d="M26.5 42 q5.5 4.2 11 0" stroke="#9ef3ff" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
    <ellipse cx="17" cy="60" rx="5" ry="3.6" fill="#3b7ac4"/><ellipse cx="47" cy="60" rx="5" ry="3.6" fill="#3b7ac4"/></svg>`;

  const rich = s => MATH.rich(s);
  function suggestions() {
    const m = location.hash.match(/#\/l\/([^/]+)/), cur = m && lessonById(m[1]);
    const list = [];
    if (cur && cur.l.theory && cur.l.theory.length) {
      const imp = cur.l.theory.find(t => t.important) || cur.l.theory[0];
      list.push('Ce este ' + MATH.plain(imp.term).toLowerCase() + '?', 'Ce învăț în lecția aceasta?');
    }
    list.push('💡 Un sfat de învățat', 'Ce este un număr prim?', 'Cum compar două fracții?', 'Ce spune teorema lui Pitagora?', 'Cum învăț cu aplicația?', 'Cum văd ce am înțeles?');
    return [...new Set(list)].slice(0, 6);
  }
  const link = (href, text, ghost) => { const a = $('a', 'hgo' + (ghost ? ' ghost' : ''), [text]); a.href = href; a.onclick = () => { if (innerWidth < 700) close(); }; return a; };
  function noteCard(x, big) {
    const exs = x.t.examples || [];
    const a = $('div', 'hans', [$('div', 'src', ['Capitolul ' + x.u.unit.number + ' · lecția ' + x.l.number + ' · ' + x.l.title]), $('h4', '', [rich(x.t.term)]), $('p', '', [big ? rich(x.t.text) : cut(MATH.plain(x.t.text), 150)])]);
    if (big && exs.length) a.append($('p', '', ['Exemplu: ', rich(exs[0])]));
    const go = $('button', 'hgo' + (big ? '' : ' ghost'), [big ? '📍 Du-mă la răspuns' : 'Vezi în lecție →']); go.type = 'button'; go.onclick = () => goTo(x);
    a.append(go); return a;
  }

  function answer(question) {
    const q = String(question).trim(); if (!q) return;
    if (q.startsWith('💡')) { window.FUN && FUN.tip(); close(); return null; }
    const n = norm(q), parts = [];
    if (/(lectia|lectie).*(asta|aceasta)|ce invat|despre ce e/.test(n)) {
      const m = location.hash.match(/#\/l\/([^/]+)/), cur = m && lessonById(m[1]);
      if (cur && cur.l.theory && cur.l.theory.length) {
        parts.push($('p', '', ['Lecția „' + cur.l.title + '” are ' + cur.l.theory.length + ' noțiuni. Cele marcate ca importante:']));
        const imp = cur.l.theory.map((t, i) => ({ t, i, l: cur.l, u: cur.u })).filter(x => x.t.important).slice(0, 3);
        (imp.length ? imp : cur.l.theory.slice(0, 3).map((t, i) => ({ t, i, l: cur.l, u: cur.u }))).forEach(x => parts.push(noteCard(x, false)));
        return { noduri: parts, gasit: true };
      }
    }
    const r = search(q);
    // scheletul răspunsului (întrebări frecvente → rezultat → „Vezi și” → „nu am găsit”) vine din motorul comun
    return Robotel.compune({
      q, faq: FAQ, hits: r.hits, nesigur: true, tema: x => Lectii.tema(x.t, x.l, 1), // cardul mare arată primul exemplu
      carduri: {
        faq: f => $('div', 'hans', [$('h4', '', [f.q]), $('p', '', [f.a]), f.go && link(f.go[0], f.go[1])]),
        hit: noteCard,
        eticheta: (txt, fel) => fel === 'vezi' ? $('p', 'src', [txt]) : $('p', '', [txt]),
        nimic: () => $('div', 'hans', [$('h4', '', ['Nu am găsit un răspuns.']), $('p', '', ['Încearcă un singur termen din lecții, de exemplu „fracție”, „procent” sau „bisectoare”. Sau caută în glosar.']), link('#/glossary', '🔎 Deschide Glosarul', true)]),
      },
      post: r.themes.length ? [$('p', '', r.themes.map(t => link('#/topic/' + t.id, t.icon + ' Recapitulare: ' + t.title, true)))] : [],
      cand: () => ALL.map(x => ({ label: MATH.plain(x.t.term), n: x.term })),
    });
  }

  // ---------- fereastra și robotul 3D vin din motorul comun (shared/robotel.v2.js) ----------
  const close = () => Robotel.close();
  Robotel.init({
    stil: false, mascota: bot, svg: bot.innerHTML, clasaSugestie: 'hchip', clasa3D: 'b3d',
    panou: `<div class="hpanel" role="dialog" aria-label="Întreabă asistentul"><div class="hhead"><span class="hslot" data-rb="fata">🤖</span><span class="htitle"><strong>Întreabă-mă</strong><small>Răspund din lecțiile tale și te duc la locul lor.</small></span><button type="button" data-rb="inchide" aria-label="Închide">×</button></div><div class="hside"><div class="hchips" data-rb="sugestii"></div></div><form class="hform" data-rb="form"><input type="text" data-rb="intrebare" maxlength="120" placeholder="Scrie întrebarea ta (ex: ce este un număr prim?)" aria-label="Întrebarea ta"><button>Întreabă</button></form><div class="hbody" data-rb="raspuns" aria-live="polite"></div><p class="hnote">Răspunsurile vin din textul lecțiilor. Nu e inteligență artificială.</p></div>`,
    marime: { mic: 72, mare: 116, fata: [46, 52] },
    priveste: { in: '#app', nou: '.qbox .q, #app .q' },
    // „Ce fac acum?” și „Dă-mi un indiciu”: lecțiile, exercițiile și regulile vin din nucleul comun (shared/lectii.v1.js)
    pasi: () => Lectii.pasi(), exerseaza: s => Lectii.exerseaza(s), indiciu: q => Lectii.regula(q), desen: s => rich(s),
    teme: true,
    // „Întreabă-mă tu” și planul de test (shared/antrenor.v1.js)
    greseliCalcul: true, // „Găsește greșeala” are și calcule cu un pas greșit
    evaluare: 'matematica', // proba la care ține aplicația: planul și simulările pentru Evaluarea Națională
    seturi: () => Lectii.seturi(), notiuni: () => Lectii.notiuni(), exercitii: () => Lectii.optiuni(),
    pot: 'îți explic o noțiune din lecții și te duc la locul ei',
    sterge: 'Pe pagina „Progres”, butonul „Resetează progresul” șterge lecțiile învățate, punctele și statisticile. Nu se poate anula. Dacă vrei să le păstrezi, apasă întâi „Salvează progresul” în ecranul de statistici.',
    sugestii: suggestions,
    intrebare: q => $('div', 'hmsg me', [q]),
    raspunde: answer,
    laRaspuns: ok => { window.FUN && FUN.helperSaid && FUN.helperSaid(ok); },
    sinonime: [['cmmdc', 'c.m.m.d.c', 'cel mai mare divizor comun'], ['cmmmc', 'c.m.m.m.c', 'cel mai mic multiplu comun'], ['număr prim', 'numere prime și numere compuse']],
    salut: 'Salut! Întreabă-mă ceva din lecții. Răspund din textul lor și te duc la locul răspunsului.',
    salutNod: t => $('div', 'hmsg', [t]),
  });
  bot.onclick = () => { const b = document.querySelector('.bubble'); b && b.classList.remove('show'); Robotel.toggle(); };
  // doar ton pozitiv: la răspuns greșit robotul nu reacționează
  window.HELPER.react = mood => { if (mood === 'happy') Robotel.react('happy'); };
})();
