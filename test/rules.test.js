const test = require('node:test'), assert = require('node:assert');
const { SECTIONS, COLLEGE_SUBS } = require('../js/schema.js');
const R = require('../js/validate.js');
const sub = (id) => SECTIONS.flatMap((s) => s.subs).find((s) => s.id === id);
const field = (s, id) => sub(s).fields.find((f) => f.id === id);
const w = (n) => Array(n).fill('word').join(' ');

test('essay accepts 250 to 650 words', () => {
  const f = field('essay', 'essay');
  for (const [n, ok] of [[249, false], [250, true], [650, true], [651, false]]) assert.equal(!R.fieldError(f, { essay: w(n) }), ok, String(n));
});
test('challenges is 250 words and additional information is 300', () => {
  for (const [id, n] of [['challenge', 250], ['more', 300]]) {
    const f = field('additional', id);
    assert.equal(R.fieldError(f, { [id]: w(n) }), ''); assert.match(R.fieldError(f, { [id]: w(n + 1) }), /1 over/);
  }
});
test('activity limits are 10 entries and 50/100/150 characters', () => {
  const acts = field('activitylist', 'acts');
  assert.equal(acts.limit, 10);
  for (const [id, n] of [['role', 50], ['org', 100], ['desc', 150]]) {
    const f = acts.fields.find((x) => x.id === id);
    assert.equal(R.fieldError(f, { [id]: 'x'.repeat(n) }), ''); assert.ok(R.fieldError(f, { [id]: 'x'.repeat(n + 1) }));
  }
});
test('honors are 5 entries of 100 characters and siblings go to 10', () => {
  const h = field('honors', 'honors');
  assert.equal(h.limit, 5); assert.equal(h.fields[0].max, 100); assert.equal(field('sibling', 'siblings').limit, 10);
});
test('scores and GPA respect their ranges', () => {
  const s = field('sat', 'satM');
  for (const [v, ok] of [['790', true], ['795', false], ['810', false], ['190', false]]) assert.equal(!R.fieldError(s, { satM: v }), ok, v);
  const g = field('grades', 'gpa');
  assert.equal(R.fieldError(g, { gpa: '3.9', gpaScale: '4' }), ''); assert.ok(R.fieldError(g, { gpa: '4.2', gpaScale: '4' }));
});
test('independent students skip parent and sibling pages', () => {
  const fam = SECTIONS.find((s) => s.id === 'family');
  assert.deepEqual(R.subsOf(fam, { independent: 'Yes' }).map((s) => s.id), ['household']);
  assert.equal(R.subsOf(fam, { independent: 'No' }).length, 4);
});
test('lowering a count hides entries without deleting them', () => {
  const h = field('honors', 'honors'), d = { honors: [{ title: 'a' }, { title: 'b' }], honorsCount: '1' };
  assert.equal(R.items(h, d).length, 1); d.honorsCount = '2'; assert.equal(R.items(h, d)[1].title, 'b');
});
test('field ids are unique and every rule renders', () => {
  const ids = SECTIONS.flatMap((s) => s.subs).flatMap((s) => s.fields).map((f) => f.id).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length);
  const walk = (fs) => fs.forEach((f) => { if (f.type !== 'info') assert.ok(R.limitText(f)); if (f.fields) walk(f.fields); });
  [...SECTIONS.flatMap((s) => s.subs), ...COLLEGE_SUBS].forEach((s) => walk(s.fields));
});
