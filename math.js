/* Notație matematică și verificarea răspunsurilor. Fără biblioteci.
 * Marcaj în texte:
 *   {{a//b}}   fracție          x^2, x^{n+1}   putere        D_{84}   indice
 *   ~{ab}      bară deasupra    &{AB}          arc de cerc   **text** îngroșat
 * Acoladele simple rămân text obișnuit (mulțimi: {1, 2, 3}).
 */
(function (root) {
  'use strict';

  // ---------- analiză ----------
  // nod: șir de caractere sau {t: 'frac'|'sup'|'sub'|'over'|'arc'|'b', kids: [...], den: [...]}
  function parse(str) {
    const s = String(str);
    let i = 0;
    const GROUPS = { '^{': 'sup', '_{': 'sub', '~{': 'over', '&{': 'arc' };
    function seq(stops) {
      const out = [];
      let text = '';
      const flush = () => { if (text) { out.push(text); text = ''; } };
      let depth = 0; // acolade literale deschise în interiorul unui grup
      while (i < s.length) {
        if (depth === 0 && stops.some(x => s.startsWith(x, i))) break;
        const two = s.substr(i, 2);
        if (two === '{{') {
          flush(); i += 2;
          const num = seq(['//', '}}']);
          let den = [];
          if (s.startsWith('//', i)) { i += 2; den = seq(['}}']); }
          i += 2;
          out.push({ t: 'frac', kids: num, den });
        } else if (GROUPS[two]) {
          flush(); i += 2;
          const kids = seq(['}']); i += 1;
          out.push({ t: GROUPS[two], kids });
        } else if (two === '**') {
          if (stops.includes('**')) break;
          flush(); i += 2;
          const kids = seq(['**']); i += 2;
          out.push({ t: 'b', kids });
        } else if (s[i] === '^' || s[i] === '_') {
          const m = /^(?:[-−]?\d+|[a-zA-Z*])/.exec(s.slice(i + 1));
          if (m) { flush(); out.push({ t: s[i] === '^' ? 'sup' : 'sub', kids: [m[0]] }); i += 1 + m[0].length; } else { text += s[i++]; }
        } else {
          if (s[i] === '{') depth++; else if (s[i] === '}' && depth) depth--;
          text += s[i++];
        }
      }
      flush();
      return out;
    }
    return seq([]);
  }

  // ---------- redare în pagină ----------
  function el(tag, cls, nodes, glued) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (nodes) e.append(toDom(nodes, glued));
    return e;
  }
  // „(−", fracția, „)" și exponentul rămân pe același rând
  function glue(nodes) {
    const out = nodes.slice();
    for (let i = 1; i < out.length - 1; i++) {
      const before = out[i - 1], after = out[i + 1];
      if (out[i].t !== 'frac' || typeof before !== 'string' || typeof after !== 'string' || after[0] !== ')') continue;
      const open = /\(\s*[−-]?\s*$/.exec(before);
      if (!open) continue;
      const kids = [open[0], out[i], ')'];
      let used = 2;
      if (after === ')' && out[i + 2] && out[i + 2].t === 'sup') { kids.push(out[i + 2]); used = 3; }
      const rest = used === 2 ? after.slice(1) : '';
      out.splice(i - 1, used + 1, before.slice(0, open.index), { t: 'nw', kids }, ...(rest ? [rest] : []));
      i++;
    }
    return out;
  }
  function toDom(nodes, glued) {
    const f = document.createDocumentFragment();
    (glued ? nodes : glue(nodes)).forEach(n => {
      if (typeof n === 'string') f.append(document.createTextNode(n));
      else if (n.t === 'frac') {
        const e = el('span', 'frac');
        const bar = el('span', 'sr'); bar.textContent = '/'; // pentru cititoare de ecran și copiere
        e.append(el('span', 'num-f', n.kids), bar, el('span', 'den-f', n.den));
        f.append(e);
      } else if (n.t === 'nw') f.append(el('span', 'nw', n.kids, true)); // deja grupat: nu regrupăm
      else if (n.t === 'over') f.append(el('span', 'over', n.kids));
      else if (n.t === 'arc') f.append(el('span', 'arc', n.kids));
      else f.append(el(n.t === 'b' ? 'strong' : n.t, '', n.kids));
    });
    return f;
  }
  const rich = str => toDom(parse(str));

  // ---------- text simplu (pentru liste derulante, căutare) ----------
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻', '+': '⁺', n: 'ⁿ' };
  const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
  function flat(nodes) {
    return nodes.map(n => {
      if (typeof n === 'string') return n;
      const k = flat(n.kids);
      if (n.t === 'frac') {
        const w = x => /^[−-]?[\w,⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻₀₁₂₃₄₅₆₇₈₉]+$/.test(x) ? x : `(${x})`;
        return `${w(k)}/${w(flat(n.den))}`;
      }
      if (n.t === 'sup' || n.t === 'sub') {
        const map = n.t === 'sup' ? SUP : SUB;
        if ([...k].every(c => c in map)) return [...k].map(c => map[c]).join('');
        const mark = n.t === 'sup' ? '^' : '_';
        return k === '*' ? '*' : k.length === 1 ? mark + k : `${mark}(${k})`;
      }
      return k;
    }).join('');
  }
  const plain = str => flat(parse(str));

  // ---------- numere raționale exacte ----------
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const mk = (n, d) => { if (d === 0n) return null; if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
  // zecimal finit sau periodic: 12 · 1,5 · 2,3(4)
  function decimal(s) {
    const m = /^(\d+)(?:[.,](\d*)(?:\((\d+)\))?)?$/.exec(s);
    if (!m) return null;
    const [, int, fix = '', per] = m;
    const scale = 10n ** BigInt(fix.length);
    if (!per) return mk(BigInt(int + fix), scale);
    const rep = 10n ** BigInt(per.length) - 1n;
    return mk(BigInt(int + fix) * rep + BigInt(per), scale * rep);
  }
  // acceptă: -3 · 0,5 · 1,(3) · 3/4 · -3/4 · 1 1/2
  function parseNumber(input) {
    let s = String(input).trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
    let sign = 1n;
    const sm = /^([+-]) ?/.exec(s);
    if (sm) { if (sm[1] === '-') sign = -1n; s = s.slice(sm[0].length); }
    let m = /^(\d+) (\d+) ?\/ ?(\d+)$/.exec(s); // număr mixt
    if (m) return mk(sign * (BigInt(m[1]) * BigInt(m[3]) + BigInt(m[2])), BigInt(m[3]));
    m = /^([+-]?)(\d+) ?\/ ?([+-]?)(\d+)$/.exec(s);
    if (m) {
      const neg = (m[1] === '-') !== (m[3] === '-');
      return mk(sign * (neg ? -1n : 1n) * BigInt(m[2]), BigInt(m[4]));
    }
    const d = decimal(s); // „5 6" nu înseamnă 56
    return d && mk(sign * d.n, d.d);
  }
  // scoate „x =" din față și unitatea de măsură de la sfârșit
  const bare = s => String(s).trim()
    .replace(/^[a-zA-Z] ?= ?/, '')
    .replace(/ ?(%|°|º|lei|de lei|km\/h|mm|cm|dm|km|m|kg|g|l|ore|zile|ani)(\^?[23]|²|³)?$/i, '')
    .trim();
  const normText = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/[.;]+$/, '');
  // exact = se cere o anumită formă (de ex. fracția ireductibilă): nu comparăm după valoare
  function sameAnswer(input, expected, exact) {
    if (!exact) {
      const b = parseNumber(bare(expected)); let t = bare(input);
      // „1.000” scris de elev = o mie; dar dacă se cere un număr cu zecimale, „2.125” e 2,125 (la fel în shared/exercitii.v1.js)
      if (/^[-+−–]? ?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t) && (!b || b.n % b.d === 0n || /,|\..*\./.test(t))) t = t.replace(/\./g, '');
      const a = parseNumber(t);
      if (a && b) return a.n === b.n && a.d === b.d;
    }
    return normText(input) === normText(expected) || (exact && normText(bare(input)) === normText(expected));
  }

  const api = { parse, rich, plain, parseNumber, sameAnswer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MATH = api;
})(typeof window !== 'undefined' ? window : globalThis);
