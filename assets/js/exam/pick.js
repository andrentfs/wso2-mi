// Sorteio de questões. Funções puras, testadas em tests/pick.test.js.
import { DOMAINS } from './domains.js';

export const shuffle = (a, rnd = Math.random) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

/** Quantas questões de cada domínio numa prova de n questões (maior resto, soma exata = n). */
export function quotas(n, domains = DOMAINS) {
  const total = domains.reduce((s, d) => s + d.weight, 0);
  const raw = domains.map((d) => ({ id: d.id, exact: (d.weight / total) * n }));
  const out = Object.fromEntries(raw.map((r) => [r.id, Math.floor(r.exact)]));
  let left = n - Object.values(out).reduce((s, v) => s + v, 0);
  [...raw].sort((a, b) => (b.exact % 1) - (a.exact % 1)).forEach((r) => { if (left > 0) { out[r.id]++; left--; } });
  return out;
}

/** Sorteia n questões seguindo os pesos oficiais; se um domínio não tiver questões suficientes, completa com as demais. */
export function weightedPick(pool, n, rnd = Math.random) {
  const q = quotas(n);
  const picked = [];
  const rest = [];
  for (const d of DOMAINS) {
    const mix = shuffle(pool.filter((x) => x.d === d.id), rnd);
    picked.push(...mix.slice(0, q[d.id]));
    rest.push(...mix.slice(q[d.id]));
  }
  picked.push(...shuffle(rest, rnd).slice(0, Math.max(0, n - picked.length)));
  return shuffle(picked, rnd).slice(0, n);
}
