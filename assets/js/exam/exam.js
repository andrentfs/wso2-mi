import { h, L, store } from '../ui.js';
import { QUESTIONS } from './questions.js';
import { DOMAINS, domainOf } from './domains.js';
import { record } from './quick.js';
import { HARD_QUESTIONS } from './hard/index.js';
import { shuffle, weightedPick } from './pick.js';

export const BANKS = {
  base: { qs: QUESTIONS, pt: 'Base', en: 'Base' },
  hard: { qs: HARD_QUESTIONS, pt: 'Difíceis', en: 'Hard' },
  all: { qs: [...QUESTIONS, ...HARD_QUESTIONS], pt: 'Todas', en: 'All' },
};

export function renderExam(root) {
  root.append(
    h('div.eyebrow', L({ pt: 'Simulado', en: 'Practice exam' })),
    h('h1', L({ pt: 'Simulado MI Developer V4', en: 'MI Developer V4 practice exam' })),
    h('p.lead', L({ pt: `${QUESTIONS.length} questões de base e ${HARD_QUESTIONS.length} difíceis, todas originais e conferidas na documentação oficial do MI 4.6. As difíceis ficam acima do nível da prova, com pegadinhas de padrões, unidades e exceções. Não são questões da prova real.`, en: `${QUESTIONS.length} base and ${HARD_QUESTIONS.length} hard questions, all original and checked against the official MI 4.6 docs. The hard ones sit above exam level, with traps on defaults, units and exceptions. They are not real exam questions.` })),
  );
  const best = store('exam-best');
  if (best) root.append(h('p.small.muted', L({ pt: `Seu melhor resultado: ${best.pct}% (${best.date})`, en: `Your best result: ${best.pct}% (${best.date})` })));

  const setup = h('div.card');
  let mode = 'train';
  let size = 20;
  let bank = 'hard';
  const modeBtns = h('div.row');
  const bankBtns = h('div.row');
  const sizeBtns = h('div.row');
  const drawSetup = () => {
    bankBtns.replaceChildren(...Object.entries(BANKS).map(([v, b]) => h('button.pill', { 'aria-pressed': bank === v, onclick: () => { bank = v; if (size > BANKS[v].qs.length) size = 20; drawSetup(); } }, `${L(b)} (${b.qs.length})`)));
    modeBtns.replaceChildren(...[['train', { pt: 'Treino (correção na hora)', en: 'Practice (instant feedback)' }], ['exam', { pt: 'Prova (cronômetro, correção no fim)', en: 'Exam (timer, graded at the end)' }]]
      .map(([v, lab]) => h('button.pill', { 'aria-pressed': mode === v, onclick: () => { mode = v; drawSetup(); } }, L(lab))));
    const total = BANKS[bank].qs.length;
    const sizes = [10, 20, 50, total].filter((n, i, a) => n <= total && a.indexOf(n) === i);
    sizeBtns.replaceChildren(...sizes.map((n) => h('button.pill', { 'aria-pressed': size === n, onclick: () => { size = n; drawSetup(); } },
      n === total ? L({ pt: `Todas (${n})`, en: `All (${n})` }) : n === 50 ? L({ pt: '50, pesos da prova', en: '50, exam weights' }) : String(n))));
  };
  drawSetup();
  setup.append(h('h3', L({ pt: 'Banco', en: 'Question bank' })), bankBtns, h('h3', L({ pt: 'Modo', en: 'Mode' })), modeBtns, h('h3', L({ pt: 'Quantidade', en: 'How many' })), sizeBtns,
    h('div', { style: { marginTop: '14px' } }, h('button.btn.primary', { onclick: () => start() }, L({ pt: 'Começar', en: 'Start' }))));
  root.append(setup);

  const area = h('div');
  root.append(area);

  function start() {
    setup.remove();
    const pool = BANKS[bank].qs;
    const qs = (size === 50 && pool.length > 50 ? weightedPick(pool, 50) : shuffle(pool).slice(0, size)).map((q) => ({ ...q, order: shuffle(q.o.map((_, i) => i)), chosen: new Set() }));
    const minutes = Math.round((150 / 50) * qs.length);
    let deadline = Date.now() + minutes * 60000;
    let timer = null;
    const clock = h('span.tag');
    area.replaceChildren();
    if (mode === 'exam') {
      area.append(h('div.row', { style: { position: 'sticky', top: '60px', background: 'var(--bg)', padding: '6px 0', zIndex: 2 } }, clock, h('span.small.muted', L({ pt: `Mesmo ritmo da prova real: 3 min por questão.`, en: `Same pace as the real exam: 3 min per question.` }))));
      const tick = () => {
        const left = Math.max(0, deadline - Date.now());
        clock.textContent = `⏱ ${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}`;
        if (left === 0) finish();
      };
      tick(); timer = setInterval(tick, 1000);
    }
    qs.forEach((q, idx) => {
      const fb = h('div.small', { style: { marginTop: '6px' } });
      const opts = q.order.map((oi) => {
        const b = h('button.opt', { onclick: () => {
          if (q.locked) return;
          if (q.multi) { q.chosen.has(oi) ? q.chosen.delete(oi) : q.chosen.add(oi); } else { q.chosen = new Set([oi]); }
          opts.forEach((x) => x.el.classList.toggle('sel', q.chosen.has(x.oi)));
          if (mode === 'train' && !q.multi) grade(q, opts, fb);
        } }, h('span.mono.muted', String.fromCharCode(97 + q.order.indexOf(oi)) + ')'), h('span', { html: L(q.o[oi]) }));
        return { el: b, oi };
      });
      const checkBtn = q.multi && mode === 'train' ? h('button.btn.small', { onclick: () => grade(q, opts, fb) }, L({ pt: 'Conferir', en: 'Check' })) : null;
      q.ui = { opts, fb };
      area.append(h('div.q.card',
        h('div.row', h('span.tag', `${idx + 1}/${qs.length}`), h('span.tag', L(domainOf(q.d))), q.multi ? h('span.tag.warn', L({ pt: 'marque todas', en: 'select all' })) : null),
        h('p', { html: L(q.q), style: { fontWeight: 600 } }), opts.map((x) => x.el), checkBtn, fb));
    });
    const finishBtn = h('button.btn.primary', { onclick: () => finish() }, L({ pt: 'Finalizar e ver resultado', en: 'Finish and see result' }));
    area.append(h('div', { style: { margin: '20px 0' } }, finishBtn));

    function finish() {
      if (timer) clearInterval(timer);
      finishBtn.disabled = true;
      qs.forEach((q) => grade(q, q.ui.opts, q.ui.fb));
      const byDomain = {};
      let right = 0;
      qs.forEach((q) => { const d = (byDomain[q.d] ||= { ok: 0, n: 0 }); d.n++; if (q.correct) { d.ok++; right++; } });
      const pct = Math.round((right / qs.length) * 100);
      const prev = store('exam-best');
      if (!prev || pct > prev.pct) store('exam-best', { pct, date: new Date().toLocaleDateString() });
      // barras entram em sequência: intervalos de 50 → 30 ms, cada vez mais curtos
      let delay = 120;
      const nextDelay = (k) => { const d = delay; delay += Math.max(30, 50 - k * 5); return `${d}ms`; };
      const res = h('div.card.result-enter', { style: { borderColor: 'var(--accent)' } },
        h('h2', { style: { marginTop: 0 } }, `${right}/${qs.length} · ${pct}%`),
        h('p.small.muted', L({ pt: 'A WSO2 não divulga a nota de corte nesta página; use 70%+ como meta pessoal de estudo.', en: 'WSO2 does not publish the pass mark on this page; use 70%+ as a personal study target.' })),
        DOMAINS.filter((d) => byDomain[d.id]).map((d, k) => {
          const s = byDomain[d.id]; const p = Math.round((s.ok / s.n) * 100);
          return h('div', { style: { margin: '8px 0' } }, h('div.row.small', h('span', L(d)), h('span.spacer'), h('span.mono', `${s.ok}/${s.n}`)), h('div.bar', h('i.bar-grow', { style: { width: `${p}%`, background: p >= 70 ? 'var(--ok)' : p >= 50 ? 'var(--warn)' : 'var(--bad)', animationDelay: nextDelay(k) } })));
        }),
        h('div', { style: { marginTop: '12px' } }, h('button.btn', { onclick: () => { root.replaceChildren(); renderExam(root); window.scrollTo(0, 0); } }, L({ pt: 'Novo simulado', en: 'New exam' }))));
      area.prepend(res);
      window.scrollTo({ top: 0 });
    }
  }
}

function grade(q, opts, fb) {
  if (q.locked) return;
  q.locked = true;
  const correct = new Set(q.a);
  q.correct = q.chosen.size === correct.size && [...q.chosen].every((c) => correct.has(c));
  opts.forEach(({ el, oi }) => {
    if (correct.has(oi)) el.classList.add('right');
    else if (q.chosen.has(oi)) el.classList.add('wrong');
  });
  fb.innerHTML = (q.correct ? '✅ ' : '❌ ') + L(q.e);
  record(q, q.correct); // alimenta a revisão espaçada
}
