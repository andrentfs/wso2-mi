import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STORIES } from '../assets/js/story/index.js';

const L = (o) => (typeof o === 'string' ? o : o.pt);
const both = (o) => typeof o === 'string' || (typeof o?.pt === 'string' && typeof o?.en === 'string');

test('cada lição tem uma historinha', () => {
  assert.equal(Object.keys(STORIES).length, 12);
});

test('historinhas: atores existem, textos bilíngues, tempos crescentes', () => {
  for (const [id, make] of Object.entries(STORIES)) {
    const def = make(L);
    assert.ok(both(def.title), `${id}: título`);
    assert.ok(def.scenes.length >= 4, `${id}: poucas cenas`);
    for (const [i, sc] of def.scenes.entries()) {
      const where = `${id} cena ${i + 1}`;
      assert.ok(both(sc.say), `${where}: narração bilíngue`);
      const sets = [sc.set || {}, ...(sc.then || []).map((t) => t.set)];
      for (const set of sets) for (const k of Object.keys(set)) assert.ok(k in def.actors, `${where}: ator "${k}" não existe`);
      for (const b of [...(sc.bubbles || []), ...(sc.then || []).flatMap((t) => t.bubbles || [])]) assert.ok(both(b.text), `${where}: balão bilíngue`);
      const ats = (sc.then || []).map((t) => t.at);
      assert.deepEqual(ats, [...ats].sort((a, b) => a - b), `${where}: then fora de ordem`);
    }
    for (const row of def.legend || []) assert.ok(both(row[1]) && both(row[2]), `${id}: legenda bilíngue`);
  }
});
