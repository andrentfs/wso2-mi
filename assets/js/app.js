import { h, L, P, state, store } from './ui.js';
import { DOMAINS, domainOf } from './exam/domains.js';
import { renderExam } from './exam/exam.js';
import { QUESTIONS } from './exam/questions.js';
import { STORIES } from './story/index.js';
import { story } from './story/engine.js';
import { lessonCheck, renderReview, dueCount } from './exam/quick.js';
import l01 from './lessons/01-por-que-integrar.js';
import l02 from './lessons/02-arquitetura.js';
import l03 from './lessons/03-gatilhos.js';
import l04 from './lessons/04-laboratorio.js';
import l05 from './lessons/05-contexto.js';
import l06 from './lessons/06-endpoints.js';
import l07 from './lessons/07-eips.js';
import l08 from './lessons/08-data-services.js';
import l09 from './lessons/09-extensoes.js';
import l10 from './lessons/10-observabilidade.js';
import l11 from './lessons/11-deploy.js';
import l12 from './lessons/12-testes.js';

export const LESSONS = [l01, l02, l03, l04, l05, l06, l07, l08, l09, l10, l11, l12];
const CONFIG = window.MIV_CONFIG || {};

const UI = {
  title: { pt: 'WSO2 MI Visual', en: 'WSO2 MI Visual' },
  tagline: { pt: 'Aprenda o WSO2 Integrator: MI vendo as mensagens andarem.', en: 'Learn WSO2 Integrator: MI by watching messages move.' },
  lessons: { pt: 'Lições', en: 'Lessons' },
  exam: { pt: 'Prova', en: 'Exam' },
  guide: { pt: 'Guia da prova', en: 'Exam guide' },
  sim: { pt: 'Simulado', en: 'Practice exam' },
  home: { pt: 'Início', en: 'Home' },
  prev: { pt: '← Anterior', en: '← Previous' },
  next: { pt: 'Próxima →', en: 'Next →' },
};

// ---------- estado global ----------
state.lang = store('lang') || (navigator.language?.startsWith('pt') ? 'pt' : 'en');
const theme = store('theme') || 'dark';
document.documentElement.dataset.theme = theme;
const done = new Set(store('done') || []);

const main = document.querySelector('main');
const nav = document.querySelector('nav.side');

function setLang(l) { state.lang = l; store('lang', l); document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en'; renderChrome(); route(); }

function renderChrome() {
  const top = document.querySelector('.topbar');
  top.replaceChildren(
    h('button.btn.small.menu-btn', { 'aria-label': 'menu', onclick: () => nav.classList.toggle('open') }, '☰'),
    h('a.brand', { href: '#/' }, h('span.logo', 'MI'), h('span', L(UI.title))),
    h('span.spacer'),
    h('a.pill.hide-sm', { href: '#/simulado', style: { textDecoration: 'none' } }, '📝 ', L(UI.sim)),
    h('button.pill', { 'aria-pressed': state.lang === 'pt', onclick: () => setLang('pt') }, 'PT'),
    h('button.pill', { 'aria-pressed': state.lang === 'en', onclick: () => setLang('en') }, 'EN'),
    h('button.pill', { 'aria-label': 'theme', onclick: () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store('theme', t); } }, '◐'),
  );
  const cur = location.hash;
  nav.replaceChildren(
    h('a', { href: '#/', class: cur === '' || cur === '#/' ? 'active' : '' }, h('span.num', '⌂'), L(UI.home)),
    h('h4', L(UI.lessons)),
    ...LESSONS.map((l, i) => h('a', { href: `#/licao/${l.id}`, class: [cur === `#/licao/${l.id}` ? 'active' : '', done.has(l.id) ? 'done' : ''].join(' ') }, h('span.num', String(i + 1).padStart(2, '0')), L(l.title))),
    h('h4', L(UI.exam)),
    h('a', { href: '#/revisao', class: cur === '#/revisao' ? 'active' : '' }, h('span.num', '🔁'), L({ pt: 'Revisão do dia', en: 'Today’s review' }), dueCount() ? h('span.tag.warn', { style: { marginLeft: 'auto' } }, String(dueCount())) : null),
    h('a', { href: '#/guia', class: cur === '#/guia' ? 'active' : '' }, h('span.num', '◎'), L(UI.guide)),
    h('a', { href: '#/simulado', class: cur === '#/simulado' ? 'active' : '' }, h('span.num', '✎'), L(UI.sim)),
  );
}

function footer() {
  return h('footer.credits',
    h('p', { html: L({
      pt: `Criado por <a href="${CONFIG.linkedin || 'https://www.linkedin.com/in/andrentfs'}" target="_blank" rel="noopener">André Luiz</a>. Projeto open source independente, sem vínculo com a WSO2. Código sob MIT, conteúdo sob CC BY 4.0. <a href="${CONFIG.repo || '#'}" target="_blank" rel="noopener">Código no GitHub</a>.`,
      en: `Created by <a href="${CONFIG.linkedin || 'https://www.linkedin.com/in/andrentfs'}" target="_blank" rel="noopener">André Luiz</a>. Independent open-source project, not affiliated with WSO2. Code under MIT, content under CC BY 4.0. <a href="${CONFIG.repo || '#'}" target="_blank" rel="noopener">Code on GitHub</a>.`,
    }) }),
    h('p.small', { html: L({
      pt: 'Selos <span class="model-badge">◇ modelo didático</span> marcam simulações: seguem as regras documentadas, mas não são o runtime real. Sempre confira a <a href="https://mi.docs.wso2.com/" target="_blank" rel="noopener">documentação oficial</a>.',
      en: '<span class="model-badge">◇ teaching model</span> badges mark simulations: they follow the documented rules but are not the real runtime. Always check the <a href="https://mi.docs.wso2.com/" target="_blank" rel="noopener">official docs</a>.',
    }) }),
  );
}

function home() {
  const progress = Math.round((done.size / LESSONS.length) * 100);
  main.append(
    h('div.eyebrow', 'WSO2 Integrator: MI 4.6 · MI Developer V4'),
    h('h1', L(UI.tagline)),
    P({ pt: 'Um curso interativo e gratuito: cada lição tem um laboratório onde você manda mensagens, quebra backends, muda configurações e vê o que o Micro Integrator faz. Os conteúdos seguem os domínios da certificação <b>WSO2 Certified Micro Integrator Developer – V4</b>.', en: 'A free, interactive course: every lesson has a lab where you send messages, break backends, change settings and watch what Micro Integrator does. The content follows the domains of the <b>WSO2 Certified Micro Integrator Developer – V4</b> certification.' }, '.lead'),
    h('div.row', { style: { margin: '18px 0' } },
      h('a.btn.primary', { href: `#/licao/${LESSONS[0].id}`, style: { textDecoration: 'none' } }, L({ pt: 'Começar pela lição 1', en: 'Start with lesson 1' })),
      h('a.btn', { href: '#/guia', style: { textDecoration: 'none' } }, L(UI.guide)),
      h('span.small.muted', L({ pt: `Progresso: ${done.size}/${LESSONS.length} lições (${progress}%)`, en: `Progress: ${done.size}/${LESSONS.length} lessons (${progress}%)` }))),
    dueCount() ? h('a.callout.exam', { href: '#/revisao', 'data-label': L({ pt: 'Revisão do dia', en: 'Today’s review' }), style: { display: 'block', textDecoration: 'none', color: 'var(--text)' } },
      L({ pt: `🔁 Você tem ${dueCount()} pergunta(s) para revisar agora. Leva uns 5 minutos e é o que mais ajuda a não esquecer. →`, en: `🔁 You have ${dueCount()} question(s) to review now. It takes about 5 minutes and is the best way not to forget. →` })) : null,
    h('div.grid.g3.hero-grid', LESSONS.map((l, i) => h('a.card', { href: `#/licao/${l.id}` },
      h('div.row', h('span.eyebrow', String(i + 1).padStart(2, '0')), h('span.spacer'), done.has(l.id) ? h('span.tag.ok', '✓') : null),
      h('h3', L(l.title)), h('p.small.muted', L(l.summary)), h('span.tag', L(domainOf(l.domain)))))),
  );
}

function guide() {
  main.append(
    h('div.eyebrow', L(UI.exam)),
    h('h1', 'WSO2 Certified Micro Integrator Developer – V4'),
    h('div.grid.g3',
      stat('50', { pt: 'questões de múltipla escolha', en: 'multiple-choice questions' }),
      stat('150 min', { pt: 'online, com fiscalização remota', en: 'online, remotely proctored' }),
      stat('MI 4.6', { pt: 'versão base da prova', en: 'exam base version' }),
    ),
    P({ pt: 'Segundo a página oficial da certificação: custa US$ 100, dá direito a duas tentativas por inscrição e recomenda os cursos <i>MI 4.6 Developer Fundamentals</i> e <i>Developer Advanced</i>, além de uns três meses de prática. Confira sempre a página oficial antes de agendar — valores e regras podem mudar.', en: 'According to the official certification page: it costs US$ 100, includes two attempts per registration and recommends the <i>MI 4.6 Developer Fundamentals</i> and <i>Developer Advanced</i> courses plus about three months of hands-on practice. Always check the official page before booking — prices and rules can change.' }),
    h('h2', L({ pt: 'Peso de cada domínio', en: 'Weight of each domain' })),
    h('div.card', DOMAINS.map((d) => {
      const lessons = LESSONS.filter((l) => l.domain === d.id || (d.id === 'monitoring' && l.domain === 'observability') || (d.id === 'security' && l.domain === 'deployment'));
      const nq = QUESTIONS.filter((q) => q.d === d.id).length;
      return h('div', { style: { margin: '12px 0' } },
        h('div.row.small', h('b', L(d)), h('span.spacer'), h('span.mono', `${d.weight}%`)),
        h('div.bar', h('i', { style: { width: `${d.weight * 3}%` } })),
        h('div.row.small.muted', { style: { marginTop: '4px' } }, lessons.map((l) => h('a', { href: `#/licao/${l.id}` }, L(l.title))), h('span.spacer'), `${nq} ${L({ pt: 'questões no simulado', en: 'practice questions' })}`));
    })),
    h('h2', L({ pt: 'Plano de estudo sugerido', en: 'Suggested study plan' })),
    h('ol', [
      { pt: '<b>Semana 1 — base (52%)</b>: lições 1, 2, 6 e 7 (conceitos centrais) + 4 e 5 (mediação). Faça o curso oficial <i>Developer Fundamentals</i> em paralelo.', en: '<b>Week 1 — foundation (52%)</b>: lessons 1, 2, 6 and 7 (core concepts) + 4 and 5 (mediation). Take the official <i>Developer Fundamentals</i> course in parallel.' },
      { pt: '<b>Semana 2 — extensões (20%)</b>: lição 9 e mão na massa: escreva um Class mediator, use um connector, crie um sequence template.', en: '<b>Week 2 — extensions (20%)</b>: lesson 9 and hands-on: write a Class mediator, use a connector, create a sequence template.' },
      { pt: '<b>Semana 3 — o resto (28%)</b>: lições 3, 8, 10, 11 e 12. Suba o MI em Docker, implante uma CApp, ligue wire logs pelo CLI, rode um teste unitário.', en: '<b>Week 3 — the rest (28%)</b>: lessons 3, 8, 10, 11 and 12. Run MI in Docker, deploy a CApp, enable wire logs via the CLI, run a unit test.' },
      { pt: '<b>Semana 4 — revisão</b>: simulado no modo Prova até passar de 80% em todos os domínios; revise as questões de amostra oficiais.', en: '<b>Week 4 — review</b>: practice exam in Exam mode until you beat 80% in every domain; review the official sample questions.' },
    ].map((o) => h('li', { html: L(o) }))),
    h('h2', L({ pt: 'Links oficiais', en: 'Official links' })),
    h('ul',
      h('li', h('a', { href: 'https://wso2.com/training/certification/certified-api-manager-developer-v4-micro-integrator-profile/', target: '_blank', rel: 'noopener' }, L({ pt: 'Página da certificação', en: 'Certification page' }))),
      h('li', h('a', { href: 'https://wso2.com/training/certified-api-manager-developer-v4-micro-integrator-profile-sample-question', target: '_blank', rel: 'noopener' }, L({ pt: 'Questões de amostra', en: 'Sample questions' }))),
      h('li', h('a', { href: 'https://mi.docs.wso2.com/', target: '_blank', rel: 'noopener' }, L({ pt: 'Documentação do MI', en: 'MI documentation' }))),
    ),
  );
}
function stat(big, small) { return h('div.card', h('div', { style: { fontSize: '30px', fontWeight: 800, color: 'var(--accent)' } }, big), h('div.small.muted', L(small))); }

function lesson(id) {
  const i = LESSONS.findIndex((l) => l.id === id);
  if (i < 0) return notFound();
  const l = LESSONS[i];
  main.append(h('div.eyebrow', `${L({ pt: 'Lição', en: 'Lesson' })} ${String(i + 1).padStart(2, '0')} · ${L(domainOf(l.domain))}`), h('h1', L(l.title)), h('p.lead', L(l.summary)));
  if (STORIES[l.id]) main.append(story(STORIES[l.id](L)));
  const body = h('div');
  main.append(body);
  l.render(body);
  const check = lessonCheck(l.id);
  if (check) main.append(check);
  const prev = LESSONS[i - 1];
  const next = LESSONS[i + 1];
  main.append(h('div.pager',
    prev ? h('a', { href: `#/licao/${prev.id}` }, h('div.card', h('div.small.muted', L(UI.prev)), h('b', L(prev.title)))) : h('span'),
    next ? h('a', { href: `#/licao/${next.id}`, style: { textAlign: 'right' } }, h('div.card', h('div.small.muted', L(UI.next)), h('b', L(next.title))))
      : h('a', { href: '#/simulado', style: { textAlign: 'right' } }, h('div.card', h('div.small.muted', L(UI.next)), h('b', L(UI.sim))))));
  done.add(l.id);
  store('done', [...done]);
}

function notFound() { main.append(h('h1', '404'), h('p', h('a', { href: '#/' }, L(UI.home)))); }

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  main.replaceChildren();
  nav.classList.remove('open');
  const [, page, arg] = hash.split('/');
  if (!page) home();
  else if (page === 'licao') lesson(arg);
  else if (page === 'guia') guide();
  else if (page === 'simulado') renderExam(main);
  else if (page === 'revisao') renderReview(main);
  else notFound();
  main.append(footer());
  renderChrome();
  document.title = `${page === 'licao' ? L(LESSONS.find((l) => l.id === arg)?.title || '') + ' · ' : ''}WSO2 MI Visual`;
  window.scrollTo(0, 0);
  if (window.gtag) window.gtag('event', 'page_view', { page_path: hash });
}

window.addEventListener('hashchange', route);
window.addEventListener('srs-change', () => renderChrome());
document.documentElement.lang = state.lang === 'pt' ? 'pt-BR' : 'en';
route();
