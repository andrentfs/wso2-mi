// Revisão espaçada (sistema de caixas de Leitner), sem servidor: tudo fica no navegador.
// Acertou → a pergunta sobe de caixa e volta depois de mais dias. Errou → volta para a caixa 1.

export const DAY = 24 * 60 * 60 * 1000;
export const RETRY = 10 * 60 * 1000; // errou: aparece de novo em 10 minutos
export const INTERVALS = [0, 1, 3, 7, 14, 30]; // dias de espera por caixa (1..5)
export const MAX_BOX = INTERVALS.length - 1;

/** Id estável de uma questão (hash do enunciado em PT). */
export function qid(q) {
  const t = typeof q.q === 'string' ? q.q : q.q.pt;
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0;
  return 'q' + h.toString(36);
}

/** Novo estado do cartão depois de uma resposta. */
export function review(card, correct, now) {
  const box = correct ? Math.min((card?.box || 0) + 1, MAX_BOX) : 1;
  return {
    box,
    due: correct ? now + INTERVALS[box] * DAY : now + RETRY,
    seen: (card?.seen || 0) + 1,
    right: (card?.right || 0) + (correct ? 1 : 0),
    last: now,
  };
}

/** Ids vencidos (prontos para revisar), os mais atrasados primeiro. */
export function dueIds(cards, now) {
  return Object.entries(cards || {})
    .filter(([, c]) => c.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);
}

/** Próximo vencimento futuro (ms) ou null. */
export function nextDue(cards, now) {
  const f = Object.values(cards || {}).map((c) => c.due).filter((d) => d > now);
  return f.length ? Math.min(...f) : null;
}

/** Monta uma sessão de revisão: vencidas primeiro, misturando lições (intercalação). */
export function buildSession(questions, cards, now, size = 10) {
  const byId = new Map(questions.map((q) => [qid(q), q]));
  const due = dueIds(cards, now).map((id) => byId.get(id)).filter(Boolean);
  // intercala: evita duas seguidas da mesma lição quando possível
  const out = [];
  const pool = [...due];
  while (pool.length && out.length < size) {
    const last = out[out.length - 1];
    const k = pool.findIndex((q) => !last || q.l !== last.l);
    out.push(pool.splice(k >= 0 ? k : 0, 1)[0]);
  }
  return out;
}

/** Resumo para mostrar ao aluno. */
export function stats(cards, now) {
  const all = Object.values(cards || {});
  return {
    seen: all.length,
    due: all.filter((c) => c.due <= now).length,
    mastered: all.filter((c) => c.box >= 4).length,
  };
}
