/* Contrastul textului (WCAG AA) și numele controalelor, pe toate tipurile de pagini × decoruri × teme.
   Rulare în pagina deschisă local: import('/tests/acces.browser.js'), apoi window.__acces. Nu lasă urme în datele salvate. */
const PAG = ['#/', '#/u/u1', '#/l/u4-l1/theory', '#/l/u4-l1/cards', '#/l/u1-l1/quiz', '#/l/u4-l1/sheet', '#/practice', '#/topics', '#/topic/cerc', '#/glossary', '#/review', '#/stats'];
const R = window.__acces = { done: false, verificate: 0, contrast: {}, nume: {} };
const vechi = Object.assign({}, localStorage), root = document.documentElement, v0 = { t: root.dataset.theme, s: root.dataset.scene };
const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
const peste = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
const lum = c => { const [r, g, b] = c.map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const rap = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
function fundal(e) { // null = textul stă direct pe decor sau pe o imagine
  const st = []; for (; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') { const g = s.backgroundImage.includes('url(') ? [] : s.backgroundImage.match(/rgba?\([^)]*\)/g) || []; if (!g.length || g.some(c => rgba(c)[3] < .99)) return null; // degradé opac: cea mai deschisă culoare (textul de deasupra e alb)
      return st.reduceRight((b, x) => peste(x, b), g.map(rgba).sort((a, b) => lum(b) - lum(a))[0]); } const c = rgba(s.backgroundColor); if (c[3] > 0) { st.push(c); if (c[3] > .99) return st.reduceRight((b, x) => peste(x, b), [0, 0, 0, 1]); } } return null; }
const vizibil = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('.sr,svg');
const nume = e => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') && 'x') || (e.labels && e.labels.length && e.labels[0].textContent) || (/INPUT|SELECT|TEXTAREA/.test(e.tagName) ? '' : e.textContent) || e.title || '').trim();
const sel = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : '');
function masoara(unde) {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const t = w.currentNode.data.trim(), e = w.currentNode.parentElement; if (!/[\p{L}\p{N}]/u.test(t) || /^(SCRIPT|STYLE|OPTION)$/.test(e.tagName) || !vizibil(e)) continue;
    const s = getComputedStyle(e), f = fundal(e); R.verificate++; if (!f) { (R.peDecor = R.peDecor || {})[sel(e)] = t.slice(0, 30); continue; }
    const px = parseFloat(s.fontSize), mare = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700), k = rap(peste(rgba(s.color), f), f);
    if (k < (mare ? 3 : 4.5) - .02) { const id = sel(e), o = R.contrast[id] = R.contrast[id] || { min: 99, unde: new Set(), text: t.slice(0, 30) }; if (k < o.min) o.min = +k.toFixed(2); o.unde.add(unde); } }
  document.querySelectorAll('button,a[href],input,select,textarea,[role=button],[tabindex="0"]').forEach(e => { if (vizibil(e) && !nume(e)) R.nume[sel(e)] = unde; });
}
const pauza = ms => new Promise(r => setTimeout(r, ms));
const st = document.head.appendChild(document.createElement('style')); st.textContent = '*{transition:none!important;animation:none!important}';
for (const p of PAG) { location.hash = p; await pauza(120); const inp = document.querySelector('#app .q ~ * input, #app .qbox input'); if (inp) { inp.value = '999'; const b = [...document.querySelectorAll('#app button')].find(x => /Verifică/.test(x.textContent)); b && b.click(); await pauza(60); } const f = document.querySelector('#app .flash'); f && f.click();
  if (p === '#/stats') { // mostre: stările care apar abia după ce elevul lucrează
    const m = document.createElement('div'); m.className = 'card'; document.getElementById('app').append(m);
    for (const c of ['fb ok', 'fb bad', 'badge done', 'badge score', 'st st-ok', 'st st-weak', 'st st-part', 'st st-new', 'st st-test', 'st st-decl', 'st st-okn', 'st st-nt', 'chk on', 'btn', 'btn ghost', 'opt ok', 'opt bad', 'ex-da', 'ex-nu']) { const e = document.createElement('div'); e.className = c; e.textContent = 'Mostră'; m.append(e); } }
  if (p === '#/') { Robotel.open(); Robotel.ask('Ce este un număr prim?'); await pauza(80); }
  for (const t of ['light', 'dark']) for (const s of ['padure', 'ocean', 'spatiu', 'savana', 'ferma', 'linistit']) { root.dataset.theme = t; root.dataset.scene = s; masoara(t + '/' + s + ' ' + p); }
  if (p === '#/') Robotel.close(); }
st.remove(); localStorage.clear(); for (const k in vechi) localStorage.setItem(k, vechi[k]); for (const [k, v] of [['theme', v0.t], ['scene', v0.s]]) v == null ? delete root.dataset[k] : root.dataset[k] = v;
for (const k in R.contrast) { const u = [...R.contrast[k].unde]; R.contrast[k].unde = u.slice(0, 2).concat(u.length > 2 ? '+' + (u.length - 2) : []); }
R.done = true;
