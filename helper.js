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

  // ---------- robotul 3D (three.js; dacă lipsește, rămâne robotul desenat) ----------
  const BOTS = [], T0 = performance.now(), clock = () => (performance.now() - T0) / 1000;

  // ---------- fereastra ----------
  // robotul ia locul animalului-mascotă (butonul din dreapta jos); fără mascotă, își face singur butonul
  const bot = document.querySelector('.mascot') || document.body.appendChild($('button', 'mascot'));
  bot.classList.add('hbot'); bot.title = 'Ajutorul: întreabă-mă ceva'; bot.setAttribute('aria-label', 'Deschide ajutorul');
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
  const panel = $('div', 'hpanel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ajutorul');
  const close = $('button', '', ['×']); close.setAttribute('aria-label', 'Închide');
  const body = $('div', 'hbody'); body.setAttribute('aria-live', 'polite');
  const input = $('input'); input.type = 'text'; input.placeholder = 'Întreabă: ce este un număr prim?'; input.setAttribute('aria-label', 'Întrebarea ta');
  const form = $('form', 'hform', [input, $('button', '', ['Caută'])]);
  panel.append($('div', 'hhead', [$('span', 'hslot', ['🤖']), $('span', 'htitle', ['Ajutorul']), close]), body, form);
  document.body.append(panel);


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
    if (window.FUN && FUN.answer) { const old = FUN.answer; FUN.answer = ok => { old(ok); if (ok) cheer(); }; }
    (function loop() { const t = clock(); BOTS.forEach(x => { if (x.el.isConnected && x.el.offsetWidth > 0) x.tick(t); }); requestAnimationFrame(loop); })();
  }
  if (window.THREE) init3D();
  else { const sc = document.createElement('script'); sc.async = true; sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; sc.onload = () => window.THREE && init3D(); sc.onerror = () => {}; document.head.append(sc); }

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
    BOTS.forEach(b => b.wave(clock()));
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
