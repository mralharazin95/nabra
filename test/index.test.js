'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { rewrite, analyze } = require('../src');

test('replaces stock phrases', () => {
  assert.strictEqual(rewrite('We leverage tools in order to win.'), 'We use tools to win.');
});
test('removes filler openers', () => {
  assert.strictEqual(rewrite('It is important to note that this works.'), 'This works.');
});
test('dashes become periods', () => {
  assert.strictEqual(rewrite('It works — mostly.'), 'It works. Mostly.');
});
test('colons are limited by profile', () => {
  assert.ok(!rewrite('Note: this is fine. Also: that.').includes(':'));
  assert.strictEqual((rewrite('Note: this.', { maxColons: 1 }).match(/:/g) || []).length, 1);
});
test('contractions', () => {
  assert.strictEqual(rewrite('We do not know.'), "We don't know.");
  assert.ok(rewrite('We do not know.', { contractions: false }).includes('do not'));
});
test('long sentences are split', () => {
  const s = 'This is a fairly long sentence that keeps going and going for quite a while, and then it finally gets to the second half which also keeps going for a bit longer than it should.';
  assert.ok(rewrite(s, { maxSentenceWords: 20 }).split('. ').length >= 2);
});
test('custom profile replacements', () => {
  assert.strictEqual(rewrite('Kindly sit.', { replacements: { kindly: 'please' } }), 'Please sit.');
});
test('arabic colons and commas are reduced, text kept', () => {
  const out = rewrite('مهم: نبدأ، وبعدين نكمل');
  assert.ok(!out.includes(':') && !out.includes('،'));
  assert.ok(out.includes('نبدأ'));
});
test('analyze reports', () => {
  const r = analyze('Furthermore: we utilize it — yes.');
  assert.strictEqual(r.colons, 1);
  assert.strictEqual(r.dashes, 1);
  assert.ok(r.stockPhrases.includes('furthermore'));
});
