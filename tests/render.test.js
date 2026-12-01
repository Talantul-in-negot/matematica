// Redă toate textele din aplicație cu un DOM minimal: prinde recursii și notație rămasă brută.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

class Node {
  constructor(text) { this.kids = []; this.text = text; this.className = ''; }
  append(...xs) { for (const x of xs) this.kids.push(...(x.fragment ? x.kids : [x])); }
  get textContent() { return this.text != null ? this.text : this.kids.map(k => k.textContent).join(''); }
  set textContent(v) { this.kids = []; this.text = v; }
  find(cls) { return this.className === cls ? this : this.kids.reduce((a, k) => a || k.find(cls), null); }
}
global.document = {
  createElement: () => new Node(),
  createTextNode: t => new Node(t),
  createDocumentFragment: () => Object.assign(new Node(), { fragment: true })
};
const M = require('../math.js');
const render = s => { const d = new Node(); d.append(M.rich(s)); return d; };

test('paranteza din jurul unei fracții nu se rupe', () => {
  for (const s of ['({{1//2}})', '(−{{3//4}})^{−1} = x', 'a + ({{a//b}}) · 2', '(({{1//2}}))', '2 · (−{{2//3}}) + ({{1//5}})^2']) {
    const d = render(s);
    assert.ok(d.find('nw'), s);
    assert.strictEqual(d.textContent.replace(/\//g, ''), M.plain(s.replace(/\{\{(\w)\/\/(\w)\}\}/g, '$1$2')).replace(/[⁻¹²]/g, c => ({ '⁻': '−', '¹': '1', '²': '2' })[c]), s);
  }
});

test('tot conținutul se redă fără notație brută', () => {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8').replace(/^window\.DATA = /, '').replace(/;\s*$/, ''));
  let count = 0;
  const walk = (v, key) => {
    if (typeof v === 'string') {
      if (['check', 'id', 'figure', 'type', 'kind'].includes(key)) return;
      count++;
      for (const out of [render(v).textContent, M.plain(v)]) assert.ok(!/\{\{|\}\}|\^\{|_\{|~\{|&\{|\*\*/.test(out), `${v} → ${out}`);
    } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, Array.isArray(v) ? key : k);
  };
  walk(data, '');
  assert.ok(count > 3000, String(count));
});
