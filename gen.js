/* Antrenament: exerciții cu numere noi. Răspunsul e calculat de cod.
 * Fiecare generator întoarce o întrebare; „test” (nefolosit de aplicație) permite verificarea independentă în tests/gen.test.js. */
(function () {
  'use strict';
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nz = (a, b) => { let x = 0; while (!x) x = int(a, b); return x; };
  const pick = a => a[int(0, a.length - 1)];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const num = n => n < 0 ? `−${-n}` : String(n);
  const par = n => n < 0 ? `(${num(n)})` : String(n);
  // fracție ireductibilă ca text de răspuns și ca marcaj
  const red = (n, d) => { const g = gcd(n, d) || 1; const s = d < 0 ? -1 : 1; return [s * n / g, s * d / g]; };
  const ans = (n, d = 1) => { const [a, b] = red(n, d); return b === 1 ? String(a) : `${a}/${b}`; };
  const frac = (n, d) => `${n < 0 ? '−' : ''}{{${Math.abs(n)}//${d}}}`;
  const show = (n, d) => { const [a, b] = red(n, d); return b === 1 ? num(a) : frac(a, b); };
  const factorText = n => { const parts = []; for (let p = 2; n > 1; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) parts.push(e > 1 ? `${p}^${e}` : `${p}`); } return parts.join(' · '); };
  const fill = (q, n, d, why, test) => ({ type: 'fill', q, answers: [ans(n, d)], show: show(n, d), why, test });

  const GEN = [
    { id: 'cmmdc', group: 'Numere naturale', icon: '🤝', title: 'C.m.m.d.c.', blurb: 'Cel mai mare divizor comun a două numere.', make() {
      const g = int(2, 15), x = int(2, 9); let y = int(2, 11); while (gcd(x, y) > 1 || y === x) y = int(2, 11);
      const a = g * x, b = g * y;
      return fill(`Calculați cel mai mare divizor comun: (${a}, ${b}).`, g, 1, `${a} = ${factorText(a)};  ${b} = ${factorText(b)}. Luăm factorii comuni, la puterea cea mai mică: ${g}.`, { op: 'gcd', a, b });
    } },
    { id: 'cmmmc', group: 'Numere naturale', icon: '🔁', title: 'C.m.m.m.c.', blurb: 'Cel mai mic multiplu comun a două numere.', make() {
      const a = int(4, 40); let b = int(4, 40); while (b === a) b = int(4, 40);
      const m = lcm(a, b);
      return fill(`Calculați cel mai mic multiplu comun: [${a}, ${b}].`, m, 1, `${a} = ${factorText(a)};  ${b} = ${factorText(b)}. Luăm toți factorii, la puterea cea mai mare: ${m}.`, { op: 'lcm', a, b });
    } },
    { id: 'proportii', group: 'Rapoarte și proporții', icon: '⚖️', title: 'Termenul necunoscut', blurb: 'Aflați x dintr-o proporție.', make() {
      const a = int(2, 12), b = int(2, 12), k = int(2, 9);
      return fill(`Aflați x din proporția {{x//${b * k}}} = {{${a}//${b}}}.`, a * k, 1, `Produsul extremilor este egal cu produsul mezilor: x · ${b} = ${b * k} · ${a}, deci x = ${a * k}.`, { op: 'prop', a, b, c: b * k });
    } },
    { id: 'procente', group: 'Rapoarte și proporții', icon: '🏷️', title: 'Procente', blurb: 'Procent dintr-un număr, scumpiri și reduceri.', make() {
      const p = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]), n = int(2, 30) * 20, kind = int(0, 2), part = n * p / 100;
      if (kind === 0) return fill(`Cât este ${p}% din ${n}?`, part, 1, `{{${p}//100}} · ${n} = ${part}.`, { op: 'pct', p, n, sign: 0 });
      const sign = kind === 1 ? -1 : 1;
      return fill(`Un obiect costă ${n} lei. Prețul ${sign < 0 ? 'se reduce' : 'crește'} cu ${p}%. Care este noul preț, în lei?`, n + sign * part, 1, `${p}% din ${n} este ${part}; ${n} ${sign < 0 ? '−' : '+'} ${part} = ${n + sign * part} lei.`, { op: 'pct', p, n, sign });
    } },
    { id: 'z-adunare', group: 'Numere întregi', icon: '➕', title: 'Adunări și scăderi în ℤ', blurb: 'Numere pozitive și negative.', make() {
      const a = int(-30, 30), b = nz(-30, 30), c = nz(-20, 20), o = pick(['+', '−']), p = pick(['+', '−']);
      const r = a + (o === '+' ? b : -b) + (p === '+' ? c : -c);
      return fill(`Calculați: ${num(a)} ${o} ${par(b)} ${p} ${par(c)}.`, r, 1, `Rezultatul este ${num(r)}. A scădea un număr înseamnă a aduna opusul lui.`, { op: 'expr', expr: `${a} ${o === '+' ? '+' : '-'} (${b}) ${p === '+' ? '+' : '-'} (${c})` });
    } },
    { id: 'z-inmultire', group: 'Numere întregi', icon: '✖️', title: 'Înmulțiri și împărțiri în ℤ', blurb: 'Regula semnelor.', make() {
      const q = nz(-12, 12), b = nz(-12, 12), c = nz(-9, 9), a = q * b;
      return fill(`Calculați: ${num(a)} : ${par(b)} · ${par(c)}.`, q * c, 1, `Efectuăm în ordine: ${num(a)} : ${par(b)} = ${num(q)}, apoi ${num(q)} · ${par(c)} = ${num(q * c)}.`, { op: 'expr', expr: `${a} / (${b}) * (${c})` });
    } },
    { id: 'z-puteri', group: 'Numere întregi', icon: '🚀', title: 'Puteri de numere întregi', blurb: 'Semnul unei puteri.', make() {
      const b = pick([-5, -4, -3, -2, -1]), e = int(2, Math.abs(b) > 3 ? 3 : 5), minus = int(0, 1) === 1, v = b ** e * (minus ? -1 : 1);
      return fill(`Calculați: ${minus ? '−' : ''}(${num(b)})^${e}.`, v, 1, `Baza negativă la exponent ${e % 2 ? 'impar dă rezultat negativ' : 'par dă rezultat pozitiv'}${minus ? '; apoi minusul din față schimbă semnul' : ''}.`, { op: 'expr', expr: `${minus ? '-1 * ' : ''}(${b}) ** ${e}` });
    } },
    { id: 'z-ordine', group: 'Numere întregi', icon: '🧱', title: 'Ordinea operațiilor', blurb: 'Paranteze, înmulțiri, apoi adunări.', make() {
      const a = int(-15, 15), b = nz(-9, 9), c = int(-12, 12), d = int(-12, 12);
      return fill(`Calculați: ${num(a)} − ${par(b)} · (${num(c)} + ${par(d)}).`, a - b * (c + d), 1, `Întâi paranteza: ${num(c + d)}. Apoi înmulțirea: ${par(b)} · ${par(c + d)} = ${num(b * (c + d))}. La final scăderea.`, { op: 'expr', expr: `${a} - (${b}) * ((${c}) + (${d}))` });
    } },
    { id: 'z-ecuatii', group: 'Numere întregi', icon: '🔍', title: 'Ecuații în ℤ', blurb: 'Rezolvați a · x + b = c.', make() {
      const a = pick([-9, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 9]), x = int(-12, 12), b = nz(-30, 30), c = a * x + b;
      return fill(`Rezolvați în ℤ ecuația: ${num(a)} · x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${num(c)}. Scrieți valoarea lui x.`, x, 1, `${num(a)} · x = ${num(c - b)}, deci x = ${num(x)}. Verificare: ${num(a)} · ${par(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${num(c)}.`, { op: 'eq', a, b, c });
    } },
    { id: 'q-adunare', group: 'Numere raționale', icon: '🍰', title: 'Adunări de fracții', blurb: 'Aduceți la același numitor.', make() {
      const b = int(2, 10), d = int(2, 10), a = nz(-9, 9), c = nz(-9, 9), o = pick(['+', '−']), s = o === '+' ? 1 : -1, m = lcm(b, d);
      const n = a * (m / b) + s * c * (m / d);
      return fill(`Calculați: ${frac(a, b)} ${o} ${c < 0 ? `(${frac(c, d)})` : frac(c, d)}.`, n, m, `Numitorul comun este ${m}: ${frac(a * (m / b), m)} ${o} (${frac(c * (m / d), m)}) = ${show(n, m)}.`, { op: 'expr', expr: `${a}/${b} ${o === '+' ? '+' : '-'} (${c}/${d})` });
    } },
    { id: 'q-inmultire', group: 'Numere raționale', icon: '🧮', title: 'Înmulțiri și împărțiri de fracții', blurb: 'Simplificați rezultatul.', make() {
      const b = int(2, 12), d = int(2, 12), a = nz(-11, 11), c = nz(-11, 11), o = pick(['·', ':']);
      const n = o === '·' ? a * c : a * d, m = o === '·' ? b * d : b * c;
      return fill(`Calculați: ${frac(a, b)} ${o} ${c < 0 ? `(${frac(c, d)})` : frac(c, d)}.`, n, m, `${o === ':' ? 'Împărțirea înseamnă înmulțire cu inversul. ' : ''}Rezultatul simplificat este ${show(n, m)}.`, { op: 'expr', expr: `(${a}/${b}) ${o === '·' ? '*' : '/'} (${c}/${d})` });
    } },
    { id: 'q-ecuatii', group: 'Numere raționale', icon: '🗝️', title: 'Ecuații în ℚ', blurb: 'x + a = b și a · x = b cu fracții.', make() {
      const b = int(2, 9), d = int(2, 9), a = nz(-8, 8), c = nz(-8, 8);
      if (int(0, 1)) return fill(`Rezolvați ecuația x + ${a < 0 ? `(${frac(a, b)})` : frac(a, b)} = ${frac(c, d)}. Scrieți valoarea lui x.`, c * b - a * d, b * d, `x = ${frac(c, d)} − (${frac(a, b)}) = ${show(c * b - a * d, b * d)}.`, { op: 'expr', expr: `${c}/${d} - (${a}/${b})` });
      return fill(`Rezolvați ecuația ${frac(a, b)} · x = ${frac(c, d)}. Scrieți valoarea lui x.`, c * b, d * a, `x = ${frac(c, d)} : (${frac(a, b)}) = ${show(c * b, d * a)}.`, { op: 'expr', expr: `(${c}/${d}) / (${a}/${b})` });
    } },
    { id: 'unghiuri', group: 'Geometrie', icon: '📐', title: 'Unghiuri', blurb: 'Complementare, suplementare, în jurul unui punct.', make() {
      const kind = int(0, 2);
      if (kind === 0) { const a = int(5, 85); return fill(`Două unghiuri sunt complementare. Unul are ${a}°. Câte grade are celălalt?`, 90 - a, 1, `Suma lor este 90°: 90° − ${a}° = ${90 - a}°.`, { op: 'angle', total: 90, known: [a] }); }
      if (kind === 1) { const a = int(5, 175); return fill(`Două unghiuri sunt suplementare. Unul are ${a}°. Câte grade are celălalt?`, 180 - a, 1, `Suma lor este 180°: 180° − ${a}° = ${180 - a}°.`, { op: 'angle', total: 180, known: [a] }); }
      const a = int(40, 130), b = int(40, 100), c = int(30, 360 - a - b - 20);
      return fill(`În jurul unui punct sunt patru unghiuri. Trei au ${a}°, ${b}° și ${c}°. Câte grade are al patrulea?`, 360 - a - b - c, 1, `Suma lor este 360°: 360° − ${a}° − ${b}° − ${c}° = ${360 - a - b - c}°.`, { op: 'angle', total: 360, known: [a, b, c] });
    } },
    { id: 'triunghi', group: 'Geometrie', icon: '🔺', title: 'Unghiurile triunghiului', blurb: 'Suma de 180°, unghi exterior, triunghi isoscel.', make() {
      const kind = int(0, 2);
      if (kind === 0) { const a = int(20, 100), b = int(20, 150 - a); return fill(`Într-un triunghi, două unghiuri au ${a}° și ${b}°. Câte grade are al treilea?`, 180 - a - b, 1, `180° − ${a}° − ${b}° = ${180 - a - b}°.`, { op: 'angle', total: 180, known: [a, b] }); }
      if (kind === 1) { const a = int(20, 80), b = int(20, 80); return fill(`Două unghiuri ale unui triunghi au ${a}° și ${b}°. Câte grade are unghiul exterior celui de al treilea?`, a + b, 1, `Unghiul exterior este egal cu suma unghiurilor neadiacente: ${a}° + ${b}° = ${a + b}°.`, { op: 'expr', expr: `${a} + ${b}` }); }
      const v = int(10, 85) * 2;
      return fill(`Un triunghi isoscel are unghiul de la vârf de ${v}°. Câte grade are un unghi de la bază?`, 180 - v, 2, `Unghiurile de la bază sunt congruente: (180° − ${v}°) : 2 = ${(180 - v) / 2}°.`, { op: 'expr', expr: `(180 - ${v}) / 2` });
    } },
    { id: 'pitagora', group: 'Geometrie', icon: '📏', title: 'Teorema lui Pitagora', blurb: 'Aflați o latură a triunghiului dreptunghic.', make() {
      const [x, y, z] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = int(1, 5), [a, b, c] = [x * k, y * k, z * k];
      if (int(0, 1)) return fill(`Un triunghi dreptunghic are catetele de ${a} cm și ${b} cm. Câți centimetri are ipotenuza?`, c, 1, `${a}^2 + ${b}^2 = ${a * a + b * b} = ${c}^2, deci ipotenuza are ${c} cm.`, { op: 'hyp', a, b });
      return fill(`Un triunghi dreptunghic are ipotenuza de ${c} cm și o catetă de ${a} cm. Câți centimetri are cealaltă catetă?`, b, 1, `${c}^2 − ${a}^2 = ${c * c - a * a} = ${b}^2, deci cateta are ${b} cm.`, { op: 'leg', c, a });
    } }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = GEN;
  else window.GEN = GEN;
})();
