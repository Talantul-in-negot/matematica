/* Întrebări obișnuite puse robotului → noțiunea care trebuie să apară prima („capitol-lecție noțiune”) sau întrebarea frecventă.
   Rulare în pagina deschisă local: await import('/tests/intrebari.browser.js'), apoi window.__intrebari */
const CAZURI = [
  ['Cât am din 20%?', /^p% dintr-un număr/], ['Cum calculez 20% din 50?', /^p% dintr-un număr/], ['cât este 15% din 200', /^p% dintr-un număr/],
  ['procente', /procent|^p% /i], ['cum aflu cât la sută', /p, a și b|procent/], ['Cum scriu un număr ca fracție?', /fracție ordinară|Raportul a două numere|Număr rațional/],
  ['cum transform 0,25 în fracție', /zecimală în fracție ordinară/], ['cum transform o fracție în număr zecimal', /ordinară în fracție zecimală/],
  ['fracție periodică', /zecimală în fracție ordinară/], ['Ce este un număr prim?', /Numere prime și numere compuse/], ['numere compuse', /Numere prime și numere compuse/],
  ['numere prime între ele', /Numere prime între ele/], ['cmmdc', /mare divizor comun/i], ['cum calculez c.m.m.d.c.', /Calculul c\.m\.m\.d\.c|mare divizor comun/i],
  ['cel mai mic multiplu comun', /mic multiplu comun/i], ['ce este o mulțime', /Mulțimea și elementele/], ['reuniune', /^Reuniunea/], ['intersecția a două mulțimi', /Intersecția/],
  ['mulțimea vidă', /vidă/], ['submulțime', /ubmulțim/], ['cardinal', /ardinal/], ['Ce este o proporție?', /^Proporția$/], ['cum aflu x din proporție', /termen necunoscut/],
  ['regula de trei simplă', /Regula de trei/], ['mărimi invers proporționale', /invers proporționale/], ['direct proporțional', /direct proporționale|directă/],
  ['scara hărții', /Scara unei hărți/], ['concentrația soluției', /Concentrația/], ['cum calculez media', /Media/], ['probabilitate', /robabilit/], ['diagramă circulară', /circulară/],
  ['ce sunt numerele întregi', /numerelor întregi, ℤ|întregi/], ['modul', /^Modulul/], ['valoarea absolută', /Modulul/], ['minus cu minus', /semnelor|Adunarea numerelor cu același semn/],
  ['cum adun numere negative', /același semn|Adunarea/], ['minus în fața parantezei', /minus în față|Minusul în fața/], ['ordinea operațiilor', /Ordin/], ['ce este o ecuație', /cuați/],
  ['cum rezolv o ecuație', /cuați|transformări/], ['inecuație', /necuați/], ['Cum compar două fracții?', /Compararea a două numere pozitive/], ['inversul unui număr', /Inversul/],
  ['opusul unui număr', /opuse/], ['exponent negativ', /exponent negativ/], ['putere', /uter/], ['ce este un unghi', /^Unghiul$/], ['unghi ascuțit', /Clasificarea/], ['unghi obtuz', /Clasificarea/],
  ['unghiuri complementare', /complementare/], ['câte grade are un triunghi', /Suma măsurilor/], ['suma unghiurilor unui triunghi', /Suma măsurilor/], ['bisectoare', /^Bisectoarea/],
  ['mediatoare', /ediatoarea unui segment/], ['drepte paralele', /aralel/], ['ce este mediana', /^Mediana$/], ['înălțime', /nălțimea unui/], ['ortocentru', /Ortocentrul/],
  ['cerc înscris', /înscris/], ['rază', /^Cercul$|raza/], ['diametru', /diametrul/], ['tangentă', /angent/], ['perimetru', /Perimetrul/], ['triunghi isoscel', /isoscel|laturi/i],
  ['ipotenuză', /unghiuri|ipotenuz/i], ['Ce spune teorema lui Pitagora?', /^Teorema lui Pitagora/], ['pitagora', /Pitagora/], ['cum arăt că două triunghiuri sunt congruente', /Criteriul|congruent/],
  ['când sunt două triunghiuri congruente', /Triunghiuri congruente|Criteri/], ['divizor', /ivizor/], ['multiplu', /ultipl/], ['când e un număr divizibil cu alt număr', /Divizibilitatea/],
  ['25% din 80', /^p% dintr-un număr/], ['ce procent din 40 este 10', /p, a și b/], ['cum calculez un procent', /^p% dintr-un număr/], ['transformă 3/4 în număr zecimal', /fracție zecimală$/],
  ['minus ori plus', /Regula semnelor/], ['cum fac o ecuație', /Ecuații echivalente/], ['ce este un unghi drept', /Clasificarea/], ['ecuații cu modul', /Ecuații cu modul/],
  ['unghiuri drepte paralele', /aralel/], ['adunarea numerelor întregi', /Adunarea|Proprietățile adunării/], ['axa numerelor', /axa numerelor/], ['fracții echivalente', /Reprezentanți|raportului/],
  ['axa de simetrie', /Axa de simetrie/], ['Cum învăț cu aplicația?', /Cum învăț cu/], ['unde se salvează progresul', /Unde se salvează/],
];
const S = window.Robotel, vechi = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); vechi[k] = localStorage.getItem(k); }
const gresite = [];
for (const [q, bun] of CAZURI) {
  S.ask(q); await new Promise(r => setTimeout(r, 15));
  const h = document.querySelectorAll('.hbody .hmsg.me'), dupa = h.length ? [...document.querySelectorAll('.hbody h4')].filter(x => h[h.length - 1].compareDocumentPosition(x) & 4) : [...document.querySelectorAll('.hbody h4')];
  const curat = n => { if (!n) return ''; const c = n.cloneNode(true); c.querySelectorAll('.katex,.sr').forEach(e => e.classList.contains('sr') || e.remove()); return c.textContent; };
  const t = dupa.map(curat); if (!bun.test(t[0] || '')) gresite.push([q, ...t.slice(0, 4)]);
}
S.close(); localStorage.clear(); for (const k in vechi) localStorage.setItem(k, vechi[k]);
window.__intrebari = { total: CAZURI.length, gresite };
