/* Asistentul: robotul 3D răspunde din noțiunile lecțiilor și te duce la locul unde e răspunsul.
   Răspunsurile vin din textul lecțiilor (nu e inteligență artificială). */
(function () {
  'use strict';
  const D = window.DATA, THEMES = window.THEMES || [];
  if (!D || !window.MATH) return;
  const $ = (t, c, kids) => { const e = document.createElement(t); if (c) e.className = c; (kids || []).flat().forEach(k => { if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); }); return e; };
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/numar/g, 'numer'); // număr / numere
  const stem = w => { for (const suf of ['ului', 'ilor', 'elor', 'ul', 'le', 'ii', 'ei', 'ea', 'a', 'e', 'i']) if (w.endsWith(suf) && w.length - suf.length >= 4) return w.slice(0, -suf.length); return w; };
  const STOP = new Set(('ce este e sunt lui care cum unde cand cat cate cati de da in la pe cu si sau un o ar al ale ai fi are am nu se mi imi spune spuneti arata explica explicatie despre mai ceva vreau vrei stiu numeste numesc inseamna ma poti poate pot fac face fie dintre intre pentru ca cine ceea acest aceasta lectia lectie notiunea notiune').split(' '));
  const cut = (s, n) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;

  // ---------- baza de cunoștințe: toate noțiunile ----------
  const ALL = [];
  D.units.forEach(u => u.lessons.forEach(l => (l.theory || []).forEach((t, i) => ALL.push({ t, i, l, u, term: norm(MATH.plain(t.term)), text: norm(MATH.plain(t.text)), lt: norm(l.title) }))));
  const lessonById = id => { for (const u of D.units) for (const l of u.lessons) if (l.id === id) return { l, u }; return null; };

  // ---------- întrebări despre folosirea aplicației (scrise dinainte) ----------
  const FAQ = [
    { k: /(cum|de unde).*(invat|incep|folos|studi)|ajutor|cum merge/, q: 'Cum învăț cu aplicația?',
      a: 'Alege o lecție. La „Teorie” citești definițiile și exemplele rezolvate, la „Flashcarduri” te autotestezi, iar la „Exersează” primești întrebări. O noțiune e înțeleasă când o declari ȘI treci testele ei.', go: ['#/', 'Mergi la lecții'] },
    { k: /antrenament|exercitii noi|numere noi|genera/, q: 'Ce este Antrenamentul?',
      a: 'Exerciții cu numere noi de fiecare dată (divizibilitate, c.m.m.d.c., proporții, procente, calcule în ℤ și ℚ, ecuații, unghiuri). Răspunsul îl calculează aplicația, deci poți exersa cât vrei.', go: ['#/practice', 'Deschide Antrenamentul'] },
    { k: /progres|inteles|acoper|cat am|statistic/, q: 'Cum văd ce am înțeles?',
      a: 'Pe pagina „Progres” vezi noțiunile înțelese, cele slabe și lecțiile terminate. Fiecare capitol arată și câte noțiuni ai acoperit.', go: ['#/stats', 'Deschide Progres'] },
    { k: /greseal|recapitul|repet|test|examen/, q: 'Cum recapitulez?',
      a: '„Recapitulare mixtă” îți dă întrebări din toate lecțiile și reține greșelile. „Recapitulare pe teme” strânge într-un loc tot ce ține de o temă, de exemplu ecuațiile sau cercul.', go: ['#/review', 'Începe recapitularea'] },
    { k: /tipar|print|fisa|imprim|hartie/, q: 'Cum tipăresc o fișă?',
      a: 'În fiecare lecție ai fila „Fișă”, cu definițiile pe o pagină. Apeși „Tipărește”. Poți tipări și toate fișele unui capitol sau ale unei teme.', go: ['#/', 'Alege o lecție'] },
    { k: /raspuns.*(scriu|fractie|zecimal|virgula)|cum scriu|fractie sau zecimal/, q: 'Cum scriu răspunsurile numerice?',
      a: 'Poți scrie fracții (3/4), zecimale cu virgulă (0,75), numere mixte (1 1/2) sau numere negative. 1/2 și 0,5 sunt acceptate la fel, dacă nu se cere o formă anume.', go: null },
    { k: /decor|animal|fundal|culor|tema intunecat|intunecat|mascot|nor/, q: 'Cum schimb decorul?',
      a: 'Din lista de sus alegi Pădure, Ocean, Spațiu, Savană, Fermă sau Liniștit. Butonul rotund ◐ pornește tema întunecată.', go: null },
    { k: /salv|pastr|se pierde|telefon|calculator|browser/, q: 'Unde se salvează progresul?',
      a: 'În browserul în care înveți, pe acel dispozitiv. Dacă folosești alt telefon sau alt browser, începi de la zero.', go: null },
    { k: /glosar|cauta|caut/, q: 'Cum caut un termen?',
      a: 'În „Glosar” scrii un cuvânt (de exemplu „fracție”, „median” sau „bisectoare”) și apar noțiunile, lecția și tema lor. Mă poți întreba și pe mine direct.', go: ['#/glossary', 'Deschide Glosarul'] }
  ];

  // ---------- căutarea răspunsului ----------
  function search(query) {
    const toks = norm(query).split(' ').filter(w => w.length > 2 && !STOP.has(w)).map(stem);
    if (!toks.length) return { toks, hits: [], themes: [] };
    const at = (txt, k) => (' ' + txt).includes(' ' + k);
    const themes = THEMES.filter(t => { const n = norm(t.title); return toks.every(k => at(n, k)); });
    const inTheme = new Set(themes.flatMap(t => t.lessons));
    const hits = [];
    const pass = relaxed => ALL.forEach((x, idx) => {
      let matched = 0, sc = 0;
      toks.forEach(k => {
        const a = at(x.term, k), b = at(x.lt, k), c = at(x.text, k);
        if (a || b || c) matched++;
        sc += (a ? 4 : 0) + (b ? 2 : 0) + (c ? 1 : 0);
      });
      if (relaxed ? !toks.some(k => at(x.term, k) || at(x.lt, k)) : matched < (toks.length <= 2 ? toks.length : Math.ceil(toks.length * 2 / 3)) || !sc) return;
      if (matched === toks.length) sc += 3;
      if (inTheme.has(x.l.id)) sc += 2;
      const tt = x.term.split(' ').filter(w => w.length > 2 && !STOP.has(w)).map(stem);
      if (tt.length === toks.length && toks.every(k => tt.includes(k))) sc += 3; // termenul exact
      sc += 1 / (1 + x.term.split(' ').length);
      hits.push(Object.assign({}, x, { sc, idx }));
    });
    pass(false);
    if (!hits.length && toks.length > 1) pass(true);
    hits.sort((a, b) => b.sc - a.sc || a.idx - b.idx);
    return { toks, hits, themes };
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

  // ---------- robotul 3D (three.js); fără bibliotecă rămâne robotul desenat ----------
  const BOTS = [], T0 = performance.now(), clock = () => (performance.now() - T0) / 1000;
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
  function makeBot(w, h) {
    const T = window.THREE; if (!T) return null;
    let ren; try { ren = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
    ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); ren.setSize(w, h);
    ren.outputEncoding = T.sRGBEncoding;
    ren.domElement.style.cssText = 'display:block;width:' + w + 'px;height:' + h + 'px';
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, w / h, 0.1, 50);
    cam.position.set(0, 0.35, 7.2); cam.lookAt(0, 0.15, 0);
    scene.add(new T.HemisphereLight(0xffffff, 0x5a6a85, 0.9));
    const key = new T.DirectionalLight(0xffffff, 0.9); key.position.set(-3, 4, 5); scene.add(key);
    const rim = new T.DirectionalLight(0x9cc8ff, 0.6); rim.position.set(3, 1, -3); scene.add(rim);
    const std = (c, r, m, e) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m || 0, emissive: e || 0x000000 });
    const g = new T.Group(); scene.add(g);
    const head = new T.Group(); g.add(head);
    const shell = new T.Mesh(new T.SphereGeometry(1, 64, 48), std(0x3f86d8, 0.32, 0.15)); shell.scale.set(1.08, 0.95, 0.92); head.add(shell);
    const screen = new T.Mesh(new T.SphereGeometry(1, 64, 48), std(0x0f2440, 0.18, 0.3)); screen.scale.set(0.8, 0.6, 0.42); screen.position.set(0, 0.02, 0.6); head.add(screen);
    const glow = new T.MeshStandardMaterial({ color: 0x8ff0ff, emissive: 0x4fdcff, emissiveIntensity: 1.1, roughness: 0.3 });
    const eyes = [-0.3, 0.3].map(x => { const e = new T.Mesh(new T.SphereGeometry(1, 32, 24), glow); e.scale.set(0.12, 0.17, 0.06); e.position.set(x, 0.08, 1.0); head.add(e); return e; });
    const mouth = new T.Mesh(new T.TorusGeometry(0.15, 0.035, 12, 32, Math.PI), glow); mouth.position.set(0, -0.2, 1.0); mouth.rotation.z = Math.PI; head.add(mouth);
    [-1, 1].forEach(sd => { const ear = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.14, 32), std(0x1c4f8f, 0.35, 0.2)); ear.rotation.z = Math.PI / 2; ear.position.set(sd * 1.07, 0.02, 0); head.add(ear); });
    const stalk = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.42, 16), std(0x1c4f8f, 0.4)); stalk.position.y = 1.08; head.add(stalk);
    const tipMat = new T.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffb300, emissiveIntensity: 0.8, roughness: 0.3 });
    const tip = new T.Mesh(new T.SphereGeometry(0.13, 32, 24), tipMat); tip.position.y = 1.34; head.add(tip);
    const arms = [-1, 1].map(sd => { const a = new T.Mesh(new T.SphereGeometry(1, 32, 24), std(0x2f6fb8, 0.35, 0.1)); a.scale.set(0.16, 0.24, 0.16); a.position.set(sd * 1.0, -0.62, 0.15); g.add(a); return a; });
    const self = { el: ren.domElement, mood: 'ok', hopAt: -9, look: 0, lookY: 0, waveAt: -9 };
    self.wave = t => { self.waveAt = t; self.hopAt = t; };
    self.hop = t => { self.hopAt = t; };
    self.setMood = m => {
      self.mood = m;
      tipMat.color.set(m === 'worry' ? 0xff8a65 : 0xffd54f); tipMat.emissive.set(m === 'worry' ? 0xff5722 : 0xffb300);
      mouth.scale.set(m === 'happy' ? 1.7 : 1, m === 'happy' ? 1.7 : 1, 1); mouth.position.y = m === 'happy' ? -0.24 : -0.2;
    };
    const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    self.tick = t => {
      const a = still ? 0 : 1, dt = t - self.hopAt, hop = dt < 0.6 ? Math.sin(dt / 0.6 * Math.PI) * 0.35 : 0;
      const cheer = self.mood === 'happy' && dt < 2.2 ? dt / 2.2 * Math.PI * 2 : 0;
      g.position.y = a * (Math.sin(t * 1.8) * 0.07 + hop);
      g.rotation.y = a * (Math.sin(t * 0.6) * 0.2 + self.look * 0.75) + cheer;
      head.rotation.x = a * self.lookY * 0.5;
      head.rotation.z = a * (self.mood === 'worry' ? Math.sin(t * 1.3) * 0.08 : Math.sin(t * 0.9) * 0.04);
      const wd = t - self.waveAt, waving = wd >= 0 && wd < 2.2, bd = wd - 0.1;
      const blink = ((t % 4.3) < 0.13 || (bd > 0 && bd < 0.14) || (bd > 0.35 && bd < 0.49)) ? 0.15 : 1; // clipește dublu la salut
      eyes.forEach(e => { e.scale.y = 0.17 * blink; e.position.x = Math.sign(e.position.x) * 0.3 + self.look * 0.1; e.position.y = 0.08 - self.lookY * 0.08; });
      arms.forEach((arm, i) => {
        if (i && waving) { arm.position.set(1.18, -0.05, 0.2); arm.rotation.z = a * Math.sin(wd * 15) * 0.7; return; } // face cu mâna
        arm.position.set((i ? 1 : -1) * 1.0, -0.62, 0.15);
        arm.rotation.z = a * (self.mood === 'happy' && dt < 2.2 ? (i ? -1 : 1) * Math.sin(t * 9) * 0.6 : Math.sin(t * 1.8 + i) * 0.15);
      });
      tipMat.emissiveIntensity = 0.6 + 0.4 * Math.sin(t * 3.5);
      ren.render(scene, cam);
    };
    BOTS.push(self); return self;
  }
  let moodTimer = 0;
  // doar ton pozitiv: la răspuns greșit robotul nu reacționează
  const react = (mood) => { if (mood !== 'happy') return; cheer(); };
  const cheer = () => { BOTS.forEach(b => { b.setMood('happy'); b.hop(clock()); }); clearTimeout(moodTimer); moodTimer = setTimeout(() => BOTS.forEach(b => b.setMood('ok')), 2600); };
  function init3D() {
    if (BOTS.length) return;
    const big = innerWidth >= 900, W = big ? 116 : 72;
    const rb = makeBot(W, Math.round(W * 1.11)), hd = makeBot(46, 52);
    if (!rb) return;
    bot.replaceChildren(rb.el); bot.classList.add('b3d');
    const slot = panel.querySelector('.hslot'); if (slot && hd) slot.replaceChildren(hd.el);
    let mx = innerWidth / 2, my = innerHeight / 2, lockT = 0;
    const aim = (x, px, py) => { const r = x.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      x.look = Math.max(-1, Math.min(1, (px - cx) / 350)); x.lookY = Math.max(-1, Math.min(1, (py - cy) / 300)); };
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; if (clock() < lockT) return; BOTS.forEach(x => aim(x, mx, my)); });
    // la fiecare întrebare nouă robotul se uită la ea ~2,8 s, apoi revine la mouse
    const lookQ = q => { const r = q.getBoundingClientRect(), px = r.left + Math.min(r.width / 2, 160), py = r.top + r.height / 2;
      lockT = clock() + 2.8; BOTS.forEach(x => aim(x, px, py)); setTimeout(() => { if (clock() >= lockT - .05) BOTS.forEach(x => aim(x, mx, my)); }, 2900); };
    new MutationObserver(() => { const q = document.querySelector('.qbox .q, #app .q:not([data-s])'); if (q && !q.dataset.s) { q.dataset.s = 1; lookQ(q); } }).observe(document.getElementById('app'), { childList: true, subtree: true });
    (function loop() { const t = clock(); BOTS.forEach(x => { if (x.el.isConnected && x.el.offsetWidth > 0) x.tick(t); }); requestAnimationFrame(loop); })();
  }

  // ---------- fereastra ----------
  const panel = $('div', 'hpanel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Întreabă asistentul');
  const closeBtn = $('button', '', ['×']); closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', 'Închide');
  const chipsBox = $('div', 'hchips'), out = $('div', 'hbody'); out.setAttribute('aria-live', 'polite');
  const input = $('input'); input.type = 'text'; input.maxLength = 120; input.placeholder = 'Scrie întrebarea ta (ex: ce este un număr prim?)'; input.setAttribute('aria-label', 'Întrebarea ta');
  const form = $('form', 'hform', [input, $('button', '', ['Întreabă'])]);
  panel.append($('div', 'hhead', [$('span', 'hslot', ['🤖']), $('span', 'htitle', [$('strong', '', ['Întreabă-mă']), $('small', '', ['Răspund din lecțiile tale și te duc la locul lor.'])]), closeBtn]),
    $('div', 'hside', [chipsBox]), form, out, $('p', 'hnote', ['Răspunsurile vin din textul lecțiilor. Nu e inteligență artificială.']));
  document.body.append(panel);
  panel.hidden = true;

  if (window.THREE) init3D();
  else { const sc = document.createElement('script'); sc.async = true; sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; sc.onload = () => window.THREE && init3D(); sc.onerror = () => {}; document.head.append(sc); }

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
  function drawChips() { chipsBox.replaceChildren(...suggestions().map(q => { const b = $('button', 'hchip', [q]); b.type = 'button'; b.onclick = () => ask(q); return b; })); }
  const link = (href, text, ghost) => { const a = $('a', 'hgo' + (ghost ? ' ghost' : ''), [text]); a.href = href; a.onclick = () => { if (innerWidth < 700) close(); }; return a; };
  function noteCard(x, big) {
    const exs = x.t.examples || [];
    const a = $('div', 'hans', [$('div', 'src', ['Capitolul ' + x.u.unit.number + ' · lecția ' + x.l.number + ' · ' + x.l.title]), $('h4', '', [rich(x.t.term)]), $('p', '', [big ? rich(x.t.text) : cut(MATH.plain(x.t.text), 150)])]);
    if (big && exs.length) a.append($('p', '', ['Exemplu: ', rich(exs[0])]));
    const go = $('button', 'hgo' + (big ? '' : ' ghost'), [big ? '📍 Du-mă la răspuns' : 'Vezi în lecție →']); go.type = 'button'; go.onclick = () => goTo(x);
    a.append(go); return a;
  }
  function say(who, content) { out.replaceChildren($('div', 'hmsg me', [who]), ...content); out.scrollTop = 0; }
  function ask(question) {
    const q = String(question).trim(); if (!q) return;
    if (q.startsWith('💡')) { window.FUN && FUN.tip(); close(); return; }
    input.value = q;
    const n = norm(q), parts = [];
    if (/(lectia|lectie).*(asta|aceasta)|ce invat|despre ce e/.test(n)) {
      const m = location.hash.match(/#\/l\/([^/]+)/), cur = m && lessonById(m[1]);
      if (cur && cur.l.theory && cur.l.theory.length) {
        parts.push($('p', '', ['Lecția „' + cur.l.title + '” are ' + cur.l.theory.length + ' noțiuni. Cele marcate ca importante:']));
        const imp = cur.l.theory.map((t, i) => ({ t, i, l: cur.l, u: cur.u })).filter(x => x.t.important).slice(0, 3);
        (imp.length ? imp : cur.l.theory.slice(0, 3).map((t, i) => ({ t, i, l: cur.l, u: cur.u }))).forEach(x => parts.push(noteCard(x, false)));
        window.FUN && FUN.helperSaid && FUN.helperSaid(true);
        return say(q, parts);
      }
    }
    const faq = FAQ.find(f => f.k.test(n)), r = search(q);
    if (faq) parts.push($('div', 'hans', [$('h4', '', [faq.q]), $('p', '', [faq.a]), faq.go && link(faq.go[0], faq.go[1])]));
    if (faq && r.hits.length && r.hits[0].sc < 7) r.hits.length = 0;
    if (r.hits.length) {
      if (!faq) parts.push($('p', '', ['Am găsit asta:']));
      parts.push(noteCard(r.hits[0], !faq));
      const more = r.hits.filter((x, i) => i > 0 && x.term !== r.hits[0].term && x.sc >= r.hits[0].sc * 0.6).slice(0, 3);
      if (more.length) parts.push($('p', 'src', ['Vezi și:']), ...more.map(x => noteCard(x, false)));
    }
    if (r.themes.length) parts.push($('p', '', r.themes.map(t => link('#/topic/' + t.id, t.icon + ' Recapitulare: ' + t.title, true))));
    if (!parts.length) parts.push($('div', 'hans', [$('h4', '', ['Nu am găsit un răspuns.']), $('p', '', ['Încearcă un singur termen din lecții, de exemplu „fracție”, „procent” sau „bisectoare”. Sau caută în glosar.']), link('#/glossary', '🔎 Deschide Glosarul', true)]));
    window.FUN && FUN.helperSaid && FUN.helperSaid(parts.length > 0 && (r.hits.length > 0 || !!faq));
    say(q, parts);
  }
  form.onsubmit = e => { e.preventDefault(); ask(input.value); };
  function open() { panel.hidden = false; BOTS.forEach(b => b.wave(clock())); out.replaceChildren($('div', 'hmsg', ['Salut! Întreabă-mă ceva din lecții. Răspund din textul lor și te duc la locul răspunsului.'])); drawChips(); setTimeout(() => input.focus({ preventScroll: true }), 50); }
  function close() { panel.hidden = true; }
  bot.onclick = () => { const b = document.querySelector('.bubble'); b && b.classList.remove('show'); panel.hidden ? open() : close(); };
  closeBtn.onclick = close;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });
  window.HELPER = { open, close, toggle: () => panel.hidden ? open() : close(), react };
})();
