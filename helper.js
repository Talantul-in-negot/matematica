/* Ajutorul: răspunde din textul lecțiilor (fără AI) și te duce la locul răspunsului. */
(function () {
  'use strict';
  const D = window.DATA;
  if (!D || !window.MATH) return;
  const $ = (t, c, kids) => { const e = document.createElement(t); if (c) e.className = c; (kids || []).forEach(k => e.append(k.nodeType ? k : document.createTextNode(k))); return e; };
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const STOP = new Set('ce este sunt un o la in de si sau cu pe care cum se ca fi imi spune spuneti arata explica unde gasesc gasi mai da mi ma te al ale lui a ai din pentru'.split(' '));
  // „stem” grosier: primele 7 litere, ca să potrivească singular/plural și cazuri
  const stem = w => w.length > 7 ? w.slice(0, 7) : w;
  const toks = s => norm(s).split(' ').filter(w => w && !STOP.has(w)).map(stem);

  // ---------- index ----------
  const docs = [];
  D.units.forEach(u => u.lessons.forEach(l => {
    docs.push({ kind: 'lesson', lesson: l, unit: u, title: l.title, text: '', tt: toks(l.title), bt: [], url: '#/l/' + l.id + '/theory' });
    (l.theory || []).forEach((t, i) => docs.push({ kind: 'notion', lesson: l, unit: u, i, t, title: MATH.plain(t.term), text: t.text, tt: toks(MATH.plain(t.term)), bt: toks(MATH.plain(t.text) + ' ' + (t.examples || []).map(MATH.plain).join(' ') + ' ' + l.title), url: '#/l/' + l.id + '/theory' }));
  }));
  function search(q) {
    const qt = toks(q);
    if (!qt.length) return [];
    const out = [];
    for (const d of docs) {
      let s = 0, hit = 0;
      for (const w of qt) {
        const a = d.tt.includes(w), b = d.bt.includes(w);
        if (a) { s += 6; hit++; } else if (b) { s += 1; hit++; }
      }
      if (!hit) continue;
      s *= hit / qt.length + 0.5;
      if (d.kind === 'lesson') s *= 0.8;
      if (d.t && d.t.important) s += 0.5;
      out.push([s, d]);
    }
    return out.sort((x, y) => y[0] - x[0]).slice(0, 3).map(x => x[1]);
  }

  // ---------- mers la locul răspunsului ----------
  function goTo(d) {
    const finish = () => {
      document.querySelectorAll('.hlit').forEach(x => x.classList.remove('hlit'));
      const defs = document.querySelectorAll('.def');
      const el = d.kind === 'notion' ? defs[d.i] : null;
      if (el) { el.classList.remove('hidden'); el.classList.add('hlit'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    };
    if (location.hash === d.url) { finish(); return; }
    location.hash = d.url;
    setTimeout(finish, 150); // pagina se redă la hashchange
  }

  // ---------- fereastra ----------
  const bot = $('button', 'hbot'); bot.title = 'Ajutorul: întreabă-mă ceva'; bot.setAttribute('aria-label', 'Deschide ajutorul');
  bot.innerHTML = `<svg width="64" height="72" viewBox="0 0 64 72" aria-hidden="true"><defs>
    <radialGradient id="hbBody" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#6fa8e6"/><stop offset=".55" stop-color="#2f6fb8"/><stop offset="1" stop-color="#173e70"/></radialGradient>
    <radialGradient id="hbFace" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d6e2f0"/></radialGradient>
    <radialGradient id="hbTip" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#fff6c2"/><stop offset="1" stop-color="#f5b400"/></radialGradient></defs>
    <ellipse cx="32" cy="68" rx="17" ry="3.2" fill="#173e70" opacity=".3"/>
    <line x1="32" y1="6" x2="32" y2="15" stroke="#2f6fb8" stroke-width="3" stroke-linecap="round"/><circle class="tip" cx="32" cy="6" r="4.2" fill="url(#hbTip)"/>
    <rect x="8" y="26" width="5" height="14" rx="2.5" fill="#173e70"/><rect x="51" y="26" width="5" height="14" rx="2.5" fill="#173e70"/>
    <rect x="10" y="14" width="44" height="40" rx="15" fill="url(#hbBody)"/><rect x="15" y="21" width="34" height="25" rx="10" fill="url(#hbFace)"/>
    <g class="eye"><ellipse cx="25" cy="32" rx="3.4" ry="4.2" fill="#173e70"/><circle cx="26.2" cy="30.6" r="1.2" fill="#fff"/></g>
    <g class="eye"><ellipse cx="39" cy="32" rx="3.4" ry="4.2" fill="#173e70"/><circle cx="40.2" cy="30.6" r="1.2" fill="#fff"/></g>
    <circle cx="20" cy="38" r="2.3" fill="#f7a1a1" opacity=".7"/><circle cx="44" cy="38" r="2.3" fill="#f7a1a1" opacity=".7"/>
    <path d="M27 39.5 q5 3.5 10 0" stroke="#173e70" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="22" y="55" width="20" height="8" rx="4" fill="url(#hbBody)"/></svg><span class="hq">?</span>`;
  const panel = $('div', 'hpanel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ajutorul');
  const close = $('button', '', ['×']); close.setAttribute('aria-label', 'Închide');
  const body = $('div', 'hbody'); body.setAttribute('aria-live', 'polite');
  const input = $('input'); input.type = 'text'; input.placeholder = 'Întreabă: ce este un număr prim?'; input.setAttribute('aria-label', 'Întrebarea ta');
  const form = $('form', 'hform', [input, $('button', '', ['Caută'])]);
  panel.append($('div', 'hhead', [$('span', '', ['🤖 Ajutorul']), close]), body, form);
  document.body.append(bot, panel);

  function msg(text, me) { body.append($('div', 'hmsg' + (me ? ' me' : ''), [text])); }
  function chips(qs) {
    const c = $('div', 'hchips');
    qs.forEach(q => { const b = $('button', 'hchip', [q]); b.type = 'button'; b.onclick = () => ask(q); c.append(b); });
    body.append(c);
  }
  function answer(d) {
    const a = $('div', 'hans');
    if (d.kind === 'notion') {
      const t = d.t, ex = (t.examples || [])[0];
      a.append($('h4', '', [MATH.rich(t.term)]), $('div', 'src', [`Capitolul ${d.unit.unit.number} · ${d.lesson.title}`]), $('p', '', [MATH.rich(t.text)]));
      if (ex) a.append($('p', '', ['Exemplu: ', MATH.rich(ex)]));
    } else a.append($('h4', '', ['Lecția: ' + d.lesson.title]), $('div', 'src', [`Capitolul ${d.unit.unit.number}`]));
    const go = $('button', 'hgo', ['Du-mă acolo →']); go.onclick = () => { goTo(d); if (matchMedia('(max-width:700px)').matches) panel.classList.remove('open'); };
    a.append(go); body.append(a);
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    msg(q, true);
    const r = search(q);
    if (!r.length) { msg('Nu am găsit asta în lecții. Încearcă cu alte cuvinte, de exemplu „fracție”, „triunghi”, „procent”.'); }
    else { msg(r.length > 1 ? 'Am găsit asta. Apasă „Du-mă acolo” ca să vezi unde se află în lecție:' : 'Am găsit asta:'); r.forEach(answer); }
    body.scrollTop = body.scrollHeight;
  }
  // întrebări gata, după pagina deschisă
  function suggestions() {
    const m = /^#\/l\/([^/]+)/.exec(location.hash);
    const l = m && D.units.flatMap(u => u.lessons).find(x => x.id === m[1]);
    const own = l ? (l.theory || []).filter(t => t.important).slice(0, 3).map(t => 'Ce este ' + MATH.plain(t.term).toLowerCase() + '?') : [];
    return own.length ? own : ['Ce este cel mai mare divizor comun?', 'Cum compar două fracții?', 'Care e suma unghiurilor într-un triunghi?', 'Ce spune teorema lui Pitagora?'];
  }
  function open() {
    panel.classList.add('open');
    body.replaceChildren();
    msg('Salut! Întreabă-mă ceva din lecții. Răspund din textul manualului și te duc la locul lui. (Nu sunt AI: caut în lecții.)');
    chips(suggestions());
    input.focus();
  }
  bot.onclick = () => panel.classList.contains('open') ? panel.classList.remove('open') : open();
  close.onclick = () => panel.classList.remove('open');
  form.onsubmit = e => { e.preventDefault(); const q = input.value; input.value = ''; ask(q); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') panel.classList.remove('open'); });
})();
