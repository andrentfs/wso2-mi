import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../assets/js/exam/questions.js';
import { HARD_QUESTIONS } from '../assets/js/exam/hard/index.js';
import { DOMAINS } from '../assets/js/exam/domains.js';
import { quotas, weightedPick } from '../assets/js/exam/pick.js';

const both = (o) => typeof o === 'string' || (typeof o?.pt === 'string' && typeof o?.en === 'string' && o.pt.trim() && o.en.trim());
const LESSONS = ['por-que-integrar', 'arquitetura', 'gatilhos', 'laboratorio', 'contexto', 'endpoints', 'eips', 'data-services', 'extensoes', 'observabilidade', 'deploy', 'testes'];

test('banco difícil: 200 questões bilíngues com gabarito válido', () => {
  assert.equal(HARD_QUESTIONS.length, 200);
  for (const q of HARD_QUESTIONS) {
    const tag = JSON.stringify(q.q.pt).slice(0, 70);
    assert.ok(both(q.q) && both(q.e), `texto bilíngue: ${tag}`);
    assert.ok(q.o.length >= 3 && q.o.every(both), `opções: ${tag}`);
    assert.ok(q.a.length >= 1 && q.a.every((i) => Number.isInteger(i) && i >= 0 && i < q.o.length), `gabarito: ${tag}`);
    assert.equal(new Set(q.a).size, q.a.length, `gabarito repetido: ${tag}`);
    if (q.multi) assert.ok(q.a.length >= 2, `multi com 2+ respostas: ${tag}`);
    else assert.equal(q.a.length, 1, `simples com 1 resposta: ${tag}`);
    assert.ok(DOMAINS.some((d) => d.id === q.d), `domínio: ${tag}`);
    assert.ok(LESSONS.includes(q.l), `lição: ${tag}`);
    const opts = q.o.map((o) => (typeof o === 'string' ? o : o.pt));
    assert.equal(new Set(opts).size, opts.length, `opções repetidas: ${tag}`);
  }
});

test('ids da revisão espaçada são únicos entre base e difíceis', () => {
  const ids = [...QUESTIONS, ...HARD_QUESTIONS].map((q) => q.q.pt);
  assert.equal(new Set(ids).size, ids.length);
});

test('banco difícil cobre todos os domínios perto dos pesos oficiais', () => {
  for (const d of DOMAINS) {
    const n = HARD_QUESTIONS.filter((q) => q.d === d.id).length;
    assert.ok(n >= Math.floor(d.weight * 2 * 0.9), `${d.id}: ${n} questões para peso ${d.weight}`);
  }
});

test('cotas somam exatamente n e seguem os pesos', () => {
  for (const n of [10, 20, 50, 60]) assert.equal(Object.values(quotas(n)).reduce((s, v) => s + v, 0), n);
  const q = quotas(50);
  assert.equal(q.core, 16);
  assert.equal(q.mediating, 10);
  assert.equal(q.extension, 10);
});

test('prova ponderada: 50 questões distintas na proporção da prova', () => {
  const exam = weightedPick(HARD_QUESTIONS, 50);
  assert.equal(exam.length, 50);
  assert.equal(new Set(exam).size, 50);
  const q = quotas(50);
  for (const d of DOMAINS) assert.equal(exam.filter((x) => x.d === d.id).length, q[d.id], d.id);
});

test('prova ponderada completa com outros domínios quando falta questão', () => {
  const exam = weightedPick(QUESTIONS, 50);
  assert.equal(exam.length, 50);
  assert.equal(new Set(exam).size, 50);
});
