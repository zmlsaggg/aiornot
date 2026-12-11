const test = require('node:test');
const assert = require('node:assert/strict');
const { analyzeCode, detectLanguage } = require('../analyzer.js');

test('rejects non-string input', () => assert.throws(() => analyzeCode(null), TypeError));
test('enforces input size limit', () => assert.throws(() => analyzeCode('x'.repeat(101), {maxChars:100}), RangeError));
test('reports insufficient sample without inventing a score', () => {
  const result = analyzeCode('const x = 1;');
  assert.equal(result.score, null);
  assert.equal(result.confidence, 'low');
});
test('detects common source languages', () => {
  assert.equal(detectLanguage('def hello():\n  print("hi")'), 'Python');
  assert.equal(detectLanguage('const value: string = "ok";'), 'TypeScript');
  assert.equal(detectLanguage('fn main() { println!("hi"); }'), 'Rust');
});
test('returns bounded, explainable scores for a larger sample', () => {
  const source = Array.from({length:35}, () => 'function processData(data) { // This function processes the provided data\n  const result = data.map((item) => item.value);\n  return result;\n}').join('\n');
  const result = analyzeCode(source);
  assert.ok(result.score >= 0 && result.score <= 100);
  assert.ok(result.signals.length > 0);
  assert.ok(['low','medium','moderate'].includes(result.confidence));
  assert.ok(result.signals.every(signal => Number.isFinite(signal.points)));
});
test('does not claim human authorship when no patterns are found', () => {
  const result = analyzeCode(('x();\n').repeat(45));
  assert.match(result.summary, /not an authorship probability/);
});
