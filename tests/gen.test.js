// Răspunsurile generate sunt recalculate aici, independent de formulele din gen.js.
const test = require('node:test');
const assert = require('node:assert');
const M = require('../math.js');
const GEN = require('../gen.js');

const divisorsOf = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);
const expected = {
  gcd: ({ a, b }) => Math.max(...divisorsOf(a).filter(d => b % d === 0)),
  lcm: ({ a, b }) => { let m = a; while (m % b) m += a; return m; },
  prop: ({ a, b, c }) => a * c / b,
  pct: ({ p, n, sign }) => sign === 0 ? n * p / 100 : n * (100 + sign * p) / 100,
  expr: ({ expr }) => Function(`return (${expr});`)(), // expresii construite doar de gen.js
  angle: ({ total, known }) => known.reduce((s, x) => s - x, total),
  hyp: ({ a, b }) => Math.hypot(a, b),
  leg: ({ c, a }) => Math.sqrt(c * c - a * a)
};

for (const g of GEN) {
  test(g.id, () => {
    for (let i = 0; i < 3000; i++) {
      const q = g.make();
      const t = q.test;
      const value = M.parseNumber(q.answers[0]);
      assert.ok(value, `răspuns neinterpretabil ${q.answers[0]} la ${q.q}`);
      const v = Number(value.n) / Number(value.d);
      if (t.op === 'eq') assert.strictEqual(t.a * v + t.b, t.c, q.q);
      else assert.ok(Math.abs(v - expected[t.op](t)) < 1e-9, `${q.q} → ${q.answers[0]}`);
      if (['angle', 'hyp', 'leg'].includes(t.op)) assert.ok(v > 0, q.q);
      assert.ok(M.sameAnswer(q.answers[0], q.answers[0]));
      assert.ok(!/undefined|NaN|Infinity|−−|\+ −/.test(q.q + q.why + q.show), `${q.q} | ${q.why}`);
    }
  });
}
