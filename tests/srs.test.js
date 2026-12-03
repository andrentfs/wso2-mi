import { test } from 'node:test';
import assert from 'node:assert/strict';
import { qid, review, dueIds, buildSession, stats, nextDue, DAY, RETRY, MAX_BOX } from '../assets/js/exam/srs.js';
import { QUESTIONS } from '../assets/js/exam/questions.js';

test('ids estáveis e únicos', () => {
  const ids = QUESTIONS.map(qid);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(qid(QUESTIONS[0]), qid({ ...QUESTIONS[0] }));
});

test('Leitner: acerto sobe de caixa, erro volta para a 1', () => {
  let c = review(undefined, true, 0);
  assert.deepEqual([c.box, c.due], [1, 1 * DAY]);
  c = review(c, true, 0); assert.equal(c.due, 3 * DAY);
  c = review(c, true, 0); c = review(c, true, 0); c = review(c, true, 0); c = review(c, true, 0);
  assert.equal(c.box, MAX_BOX);
  assert.equal(c.due, 30 * DAY);
  c = review(c, false, 100);
  assert.deepEqual([c.box, c.due], [1, 100 + RETRY]);
  assert.equal(c.seen, 7);
});

test('vencidas, próxima data e estatísticas', () => {
  const cards = { a: { due: 5, box: 1 }, b: { due: 1, box: 4 }, c: { due: 99, box: 2 } };
  assert.deepEqual(dueIds(cards, 10), ['b', 'a']);
  assert.equal(nextDue(cards, 10), 99);
  assert.deepEqual(stats(cards, 10), { seen: 3, due: 2, mastered: 1 });
});

test('sessão intercala lições', () => {
  const qs = QUESTIONS.filter((q) => ['endpoints', 'extensoes'].includes(q.l));
  const cards = Object.fromEntries(qs.map((q, i) => [qid(q), { due: i, box: 1 }]));
  const s = buildSession(QUESTIONS, cards, 1e9, 6);
  assert.equal(s.length, 6);
  for (let i = 1; i < s.length; i++) assert.notEqual(s[i].l, s[i - 1].l, 'duas seguidas da mesma lição');
});

test('toda lição tem pelo menos 2 perguntas', () => {
  const c = {};
  QUESTIONS.forEach((q) => { c[q.l] = (c[q.l] || 0) + 1; });
  assert.equal(Object.keys(c).length, 12);
  assert.ok(Object.values(c).every((n) => n >= 2));
});
