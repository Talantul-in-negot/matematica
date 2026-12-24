// node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const M = require('../math.js');

test('răspunsuri egale ca valoare', () => {
  for (const [a, b] of [['0,5', '1/2'], ['0.5', '1/2'], ['2/4', '1/2'], ['−3', '-3'], ['x = 5', '5'],
    ['1,(3)', '4/3'], ['2,3(4)', '211/90'], ['1 1/2', '1,5'], ['-1 1/2', '-3/2'], ['25%', '25'], ['12 cm', '12'],
    ['40°', '40'], ['16 cm²', '16'], ['3/-4', '-3/4'], ['+7', '7'], ['Isoscel', 'isoscel']]) {
    assert.ok(M.sameAnswer(a, b), `${a} = ${b}`);
  }
});
test('răspunsuri diferite', () => {
  for (const [a, b] of [['3', '-3'], ['<', '>'], ['1/3', '0,33'], ['', '0'], ['1/0', '0'], ['5 6', '56/1'], ['12', '1,2'], ['abc', '0']]) {
    assert.ok(!M.sameAnswer(a, b), `${a} != ${b}`);
  }
});
test('forma exactă', () => {
  assert.ok(M.sameAnswer('3/4', '3/4', true));
  assert.ok(M.sameAnswer(' 3 / 4 ', '3/4', true));
  assert.ok(!M.sameAnswer('6/8', '3/4', true));
});
test('marcaj → text simplu', () => {
  assert.strictEqual(M.plain('{{3//4}} + 2^{3}'), '3/4 + 2³');
  assert.strictEqual(M.plain('{{1//2^{3}}}'), '1/2³');
  assert.strictEqual(M.plain('{{a+1//b}}'), '(a+1)/b');
  assert.strictEqual(M.plain('D_{84} = {1, 2}'), 'D₈₄ = {1, 2}');
  assert.strictEqual(M.plain('A ∩ B = {x | x ∈ ℕ}; 3^n; ~{ab}; &{AB}; **Atenție**'), 'A ∩ B = {x | x ∈ ℕ}; 3ⁿ; ab; AB; Atenție');
  assert.strictEqual(M.plain('({{−2//3}})^{−1}'), '(−2/3)⁻¹');
  assert.strictEqual(M.plain('ℕ^* și ℕ^{*}; 2^a; x^{ab}'), 'ℕ* și ℕ*; 2^a; x^(ab)');
});
test('„1.000” e o mie; punctul în loc de virgulă merge când se cere un număr cu zecimale', () => {
  for (const [a, b] of [['1.000', '1000'], ['300.000 lei', '300000'], ['1.000.000', '1000000'], ['12.500,5', '12500,5'], ['x = -1.000', '-1000'], ['2.125', '2,125'], ['0.125', '1/8'], ['2.125', '17/8']]) assert.ok(M.sameAnswer(a, b), `${a} = ${b}`);
  for (const [a, b] of [['1.000', '1'], ['300.000', '300'], ['1.00', '100']]) assert.ok(!M.sameAnswer(a, b), `${a} != ${b}`);
});
