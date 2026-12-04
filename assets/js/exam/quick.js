// Perguntas rápidas com correção na hora, ligadas à revisão espaçada.
import { h, L, store } from '../ui.js';
import { QUESTIONS } from './questions.js';
import { HARD_QUESTIONS } from './hard/index.js';
import { domainOf } from './domains.js';
import { qid, review, buildSession, stats, nextDue } from './srs.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const loadCards = () => store('srs') || {};

export function record(q, correct) {
  const cards = loadCards();
  const id = qid(q);
  cards[id] = review(cards[id], correct, Date.now());
  store('srs', cards);
  window.dispatchEvent(new Event('srs-change'));
}

export const dueCount = () => stats(loadCards(), Date.now()).due;

/** Um cartão de pergunta com correção imediata. */
export function questionCard(q, { index, total, onAnswer } = {}) {
  const order = shuffle(q.o.map((_, i) => i));
  const chosen = new Set();
  let done = false;
  const fb = h('div.small', { style: { marginTop: '6px' } });
  const opts = order.map((oi, k) => {
    const b = h('button.opt', { onclick: () => {
      if (done) return;
      if (q.multi) { chosen.has(oi) ? chosen.delete(oi) : chosen.add(oi); b.classList.toggle('sel', chosen.has(oi)); return; }
      chosen.add(oi);
      grade();
    } }, h('span.mono.muted', String.fromCharCode(97 + k) + ')'), h('span', { html: L(q.o[oi]) }));
    return { b, oi };
  });
  const check = q.multi ? h('button.btn.small', { onclick: () => chosen.size && grade() }, L({ pt: 'Conferir', en: 'Check' })) : null;
  function grade() {
    done = true;
    const right = new Set(q.a);
    const ok = chosen.size === right.size && [...chosen].every((c) => right.has(c));
    opts.forEach(({ b, oi }) => { if (right.has(oi)) b.classList.add('right'); else if (chosen.has(oi)) b.classList.add('wrong'); });
    fb.innerHTML = (ok ? '✅ ' : '❌ ') + L(q.e) + (ok ? '' : ` <span class="muted">${L({ pt: '(ela volta na Revisão)', en: '(it comes back in Review)' })}</span>`);
    if (check) check.disabled = true;
    record(q, ok);
    onAnswer?.(ok);
  }
  return h('div.q.card',
    h('div.row', total ? h('span.tag', `${index + 1}/${total}`) : null, h('span.tag', L(domainOf(q.d))), q.multi ? h('span.tag.warn', L({ pt: 'marque todas', en: 'select all' })) : null),
    h('p', { html: L(q.q), style: { fontWeight: 600 } }), opts.map((x) => x.b), check, fb);
}

/** Bloco "Confira se ficou" no fim da lição. */
export function lessonCheck(lessonId) {
  const qs = shuffle(QUESTIONS.filter((q) => q.l === lessonId)).slice(0, 3);
  if (!qs.length) return null;
  let right = 0; let answered = 0;
  const score = h('span.tag');
  const paint = () => { score.textContent = `${right}/${qs.length}`; score.className = `tag${answered === qs.length ? (right === qs.length ? ' ok' : ' warn') : ''}`; };
  paint();
  return h('section', { style: { marginTop: '40px' } },
    h('div.row', h('h2', { style: { margin: 0 } }, L({ pt: '✍️ Confira se ficou', en: '✍️ Check what stuck' })), h('span.spacer'), score),
    h('p.small.muted', L({ pt: 'Tentar lembrar a resposta é o que mais fixa o conteúdo. O que você errar volta daqui a pouco na Revisão; o que acertar volta daqui a alguns dias, para não esquecer.', en: 'Trying to recall the answer is what makes it stick. What you miss comes back soon in Review; what you get right comes back in a few days, so you don’t forget.' })),
    qs.map((q, i) => questionCard(q, { index: i, total: qs.length, onAnswer: (ok) => { answered++; if (ok) right++; paint(); } })));
}

/** Página de revisão espaçada. */
export function renderReview(root) {
  const now = Date.now();
  const cards = loadCards();
  const st = stats(cards, now);
  root.append(
    h('div.eyebrow', L({ pt: 'Revisão espaçada', en: 'Spaced review' })),
    h('h1', L({ pt: 'Revisão do dia', en: 'Today’s review' })),
    h('p.lead', L({ pt: 'A gente esquece aos poucos. Cada vez que você lembra uma resposta perto de esquecer, ela fica guardada por mais tempo. Por isso cada pergunta volta no momento certo: errou, volta em minutos; acertou, volta em 1, 3, 7, 14 e 30 dias.', en: 'We forget little by little. Each time you recall an answer just before forgetting it, it stays for longer. So each question comes back at the right moment: miss it and it returns in minutes; get it right and it returns in 1, 3, 7, 14 and 30 days.' })),
    h('div.grid.g3',
      stat(st.due, { pt: 'para revisar agora', en: 'due now' }),
      stat(st.seen, { pt: 'perguntas já vistas', en: 'questions seen' }),
      stat(st.mastered, { pt: 'dominadas (caixa 4+)', en: 'mastered (box 4+)' })),
  );
  const area = h('div', { style: { marginTop: '20px' } });
  root.append(area);
  const session = buildSession([...QUESTIONS, ...HARD_QUESTIONS], cards, now, 10);
  if (session.length) {
    area.append(h('p', h('b', L({ pt: `${session.length} pergunta(s) de lições misturadas:`, en: `${session.length} question(s) from mixed lessons:` }))));
    session.forEach((q, i) => area.append(questionCard(q, { index: i, total: session.length })));
    area.append(h('p.small.muted', L({ pt: 'Terminou? Volte amanhã: as próximas aparecem sozinhas.', en: 'Done? Come back tomorrow: the next ones show up by themselves.' })));
  } else {
    const nd = nextDue(cards, now);
    area.append(h('div.card',
      h('h3', { style: { marginTop: 0 } }, st.seen ? L({ pt: '🎉 Nada vencido por hoje!', en: '🎉 Nothing due today!' }) : L({ pt: 'Você ainda não respondeu nenhuma pergunta.', en: 'You have not answered any question yet.' })),
      h('p.small', st.seen && nd
        ? L({ pt: `Próxima revisão: ${new Date(nd).toLocaleString('pt-BR')}.`, en: `Next review: ${new Date(nd).toLocaleString('en-US')}.` })
        : L({ pt: 'Responda o “Confira se ficou” no fim das lições ou faça o simulado: tudo entra na revisão.', en: 'Answer “Check what stuck” at the end of lessons or take the practice exam: everything feeds the review.' })),
      h('button.btn.primary', { onclick: () => {
        area.replaceChildren(h('p', h('b', L({ pt: 'Treino livre: 5 perguntas misturadas', en: 'Free practice: 5 mixed questions' }))));
        shuffle(QUESTIONS).slice(0, 5).forEach((q, i) => area.append(questionCard(q, { index: i, total: 5 })));
      } }, L({ pt: 'Treinar mesmo assim (5 misturadas)', en: 'Practice anyway (5 mixed)' }))));
  }
}
function stat(big, small) { return h('div.card', h('div', { style: { fontSize: '1.875rem', fontWeight: 800, color: 'var(--accent-ink)' } }, String(big)), h('div.small.muted', L(small))); }
