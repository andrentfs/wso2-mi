import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { QUESTIONS } from '../assets/js/exam/questions.js';
import { DOMAINS } from '../assets/js/exam/domains.js';
import { jsonToMiXml } from '../assets/js/lessons/05-contexto.js';

const both = (o) => typeof o === 'string' || (typeof o?.pt === 'string' && typeof o?.en === 'string');

test('domínios somam 100%', () => {
  assert.equal(DOMAINS.reduce((s, d) => s + d.weight, 0), 100);
});

test('questões: bilíngues, gabarito válido e todos os domínios cobertos', () => {
  for (const q of QUESTIONS) {
    assert.ok(both(q.q) && both(q.e), `texto bilíngue: ${JSON.stringify(q.q).slice(0, 60)}`);
    assert.ok(q.o.every(both), 'opções bilíngues');
    assert.ok(q.a.length >= 1 && q.a.every((i) => i >= 0 && i < q.o.length), 'índice de resposta válido');
    if (!q.multi) assert.equal(q.a.length, 1, 'questão simples tem uma resposta');
    assert.ok(DOMAINS.some((d) => d.id === q.d), `domínio existe: ${q.d}`);
  }
  for (const d of DOMAINS) assert.ok(QUESTIONS.some((q) => q.d === d.id), `domínio sem questão: ${d.id}`);
});

test('lições: id único, título e resumo em PT e EN', async () => {
  const files = readdirSync(new URL('../assets/js/lessons/', import.meta.url)).filter((f) => f.endsWith('.js'));
  const ids = new Set();
  for (const f of files) {
    const { default: l } = await import(`../assets/js/lessons/${f}`);
    assert.ok(both(l.title) && both(l.summary), f);
    assert.ok(DOMAINS.some((d) => d.id === l.domain) || l.domain === 'observability', `${f} domínio`);
    assert.ok(!ids.has(l.id), `id repetido ${l.id}`);
    ids.add(l.id);
    assert.equal(typeof l.render, 'function');
  }
  assert.equal(ids.size, 12);
});

test('JSON → XML interno do MI', () => {
  const xml = jsonToMiXml({ a: 1, itens: [{ s: 'x' }, { s: 'y' }] });
  assert.match(xml, /^<jsonObject>/);
  assert.match(xml, /<\?xml-multiple itens\?>/);
  assert.equal((xml.match(/<itens>/g) || []).length, 2);
  assert.match(jsonToMiXml([1, 2]), /<jsonArray>/);
});
