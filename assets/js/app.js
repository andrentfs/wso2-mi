import { h, L, P, state, store, examTip } from './ui.js';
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
// Tema: aplica no <html> e acerta a cor da barra do navegador no celular (theme-color).
const THEME_BAR = { dark: '#0b1020', light: '#f6f7fb' };
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_BAR[t] || THEME_BAR.dark);
}
applyTheme(store('theme') || 'dark');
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
    h('button.pill', { 'aria-label': 'theme', onclick: () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(t); store('theme', t); } }, '◐'),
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
    h('h2', L({ pt: 'Plano de estudo: 6 semanas, ~10 h por semana', en: 'Study plan: 6 weeks, ~10 h per week' })),
    P({ pt: 'As horas seguem o peso de cada domínio. Faça os cursos oficiais <i>Developer Fundamentals</i> e <i>Developer Advanced</i> em paralelo e use este site como reforço e laboratório.', en: 'Hours follow each domain’s weight. Take the official <i>Developer Fundamentals</i> and <i>Developer Advanced</i> courses in parallel and use this site as reinforcement and lab.' }),
    h('table.t', h('thead', h('tr', h('th', L({ pt: 'Semana', en: 'Week' })), h('th', L({ pt: 'Foco', en: 'Focus' })), h('th', L({ pt: 'Lições', en: 'Lessons' })), h('th', L({ pt: 'Entrega prática', en: 'Hands-on deliverable' })))),
      h('tbody', [
        ['1', { pt: 'Conceitos centrais: artefatos, caminho da mensagem, endpoints (~10 h)', en: 'Core concepts: artifacts, message path, endpoints (~10 h)' }, [1, 2, 6], { pt: 'Diagrama do fluxo + 3 APIs simples; mude o offset e confira as portas', en: 'Flow diagram + 3 simple APIs; change the offset and check the ports' }],
        ['2', { pt: 'Conceitos centrais: EIPs, content-awareness, builders (~9 h)', en: 'Core concepts: EIPs, content-awareness, builders (~9 h)' }, [7, 2], { pt: 'Pedido com split (Iterate) e Aggregate', en: 'Order with split (Iterate) and Aggregate' }],
        ['3', { pt: 'Mediação: escopos, call/send/respond, transformação, fault sequences (~12 h)', en: 'Mediation: scopes, call/send/respond, transformation, fault sequences (~12 h)' }, [4, 5], { pt: 'A mesma integração em JSON e em XML; fault sequence que devolve JSON padronizado', en: 'The same integration in JSON and XML; a fault sequence returning standard JSON' }],
        ['4', { pt: 'Pontos de extensão (~12 h)', en: 'Extension points (~12 h)' }, [9], { pt: 'Class mediator que valida CPF, o mesmo em Script, um connector e um sequence template', en: 'A Class mediator validating a CPF, the same in Script, a connector and a sequence template' }],
        ['5', { pt: 'Dados e gatilhos (~8 h)', en: 'Data and triggers (~8 h)' }, [3, 8], { pt: 'Data service (GET + POST), DBLookup e um inbound endpoint', en: 'Data service (GET + POST), DBLookup and an inbound endpoint' }],
        ['6', { pt: 'Domínios pequenos + revisão (~9 h)', en: 'Small domains + review (~9 h)' }, [10, 11, 12], { pt: 'CApp em Docker, wire logs pelo CLI, um teste unitário; simulado até 80% em todos os domínios', en: 'CApp in Docker, wire logs via the CLI, one unit test; practice exam until 80% in every domain' }],
      ].map(([w, f, ls, d]) => h('tr', h('td.mono', w), h('td', L(f)), h('td', ls.map((n, k) => [k ? ', ' : '', h('a', { href: `#/licao/${LESSONS[n - 1].id}` }, String(n).padStart(2, '0'))])), h('td.small', L(d)))))),
    h('h2', L({ pt: 'Novidades do MI 4.6 que podem cair', en: 'MI 4.6 features that may show up' })),
    P({ pt: 'A prova usa o 4.6 como base. Esta é a lista da página oficial “About this Release” da documentação 4.6.0. Novidades da versão base costumam virar questão:', en: 'The exam is based on 4.6. This is the list from the official “About this Release” page of the 4.6.0 docs. New features of the base version often become questions:' }),
    h('table.t', h('tbody', [
      [{ pt: 'Plataforma', en: 'Platform' }, { pt: 'Roda em <b>JDK 21 ou 25</b>.', en: 'Runs on <b>JDK 21 or 25</b>.' }],
      [{ pt: 'Segurança', en: 'Security' }, { pt: 'Runtime pós-quântico; provedor <b>Bouncy Castle FIPS</b>; handler <b>OAuth 2.0 (JWT)</b> para APIs REST (lição 11).', en: 'Post-quantum runtime; <b>Bouncy Castle FIPS</b> provider; <b>OAuth 2.0 (JWT)</b> handler for REST APIs (lesson 11).' }],
      [{ pt: 'Management API', en: 'Management API' }, { pt: 'Ativar, desativar e disparar <b>scheduled tasks</b> e ligar ou desligar estatísticas em tempo de execução (lição 10).', en: 'Enable, disable and trigger <b>scheduled tasks</b> and turn statistics on or off at runtime (lesson 10).' }],
      [{ pt: 'Logs', en: 'Logs' }, { pt: '<b>ID do mediator</b> nos logs de execução (lição 10).', en: '<b>Mediator ID</b> in runtime logs (lesson 10).' }],
      [{ pt: 'Observabilidade', en: 'Observability' }, { pt: 'Prometheus API 1.x; publicação para Moesif; OpenTelemetry em data services e para traces e logs; <b>filtro de spans por mediator</b>; operações de connector como um único span (lição 10).', en: 'Prometheus API 1.x; publishing to Moesif; OpenTelemetry in data services and for traces and logs; <b>span filtering per mediator</b>; connector operations as a single span (lesson 10).' }],
      [{ pt: 'VS Code', en: 'VS Code' }, { pt: 'Depuração remota e <b>cobertura de testes unitários</b> para artefatos Synapse (lição 12).', en: 'Remote debugging and <b>unit test coverage</b> for Synapse artifacts (lesson 12).' }],
      [{ pt: 'Connectors', en: 'Connectors' }, { pt: 'AMQP 1.0; connector gRPC com importação; gerar connectors do MI a partir de connectors Ballerina (lição 9).', en: 'AMQP 1.0; gRPC connector with import; generating MI connectors from Ballerina connectors (lesson 9).' }],
      [{ pt: 'IA', en: 'AI' }, { pt: 'Ferramentas MCP para agentes no AI connector; resumo da memória do agente; WSO2 Integrator Copilot no VS Code.', en: 'MCP tools for agents in the AI connector; agent memory summarization; WSO2 Integrator Copilot in VS Code.' }],
    ].map(([a, b]) => h('tr', h('td', h('b', L(a))), h('td', { html: L(b) }))))),
    examTip({
      pt: 'A prova tem 50 questões em 150 minutos: a pressão é de leitura, não de tempo. As questões de amostra cobram critério de escolha (“qual o cenário mais adequado”) mais do que XML decorado. Em “qual afirmação é FALSA”, procure o absoluto: “sempre”, “apenas”, “é obrigatório”.',
      en: 'The exam has 50 questions in 150 minutes: the pressure is on reading, not time. The sample questions test judgment (“which scenario fits best”) more than memorized XML. In “which statement is FALSE”, look for the absolute: “always”, “only”, “is mandatory”.',
    }),
    h('h2', L({ pt: 'Projeto final', en: 'Final project' })),
    P({ pt: 'Para juntar tudo, construa uma <b>API de pedidos</b> que: valida o payload (Validate), separa os itens (Iterate), consulta o estoque em paralelo, junta as respostas (Aggregate), grava o pedido num data service, avisa o cliente por e-mail (connector), guarda o que falhar numa Message Store para reentrega e responde erros por uma fault sequence. Empacote numa CApp, rode em Docker, ligue métricas e escreva um teste unitário com mock do estoque.', en: 'To tie it all together, build an <b>orders API</b> that: validates the payload (Validate), splits the items (Iterate), checks stock in parallel, merges the responses (Aggregate), stores the order through a data service, emails the customer (connector), keeps failures in a Message Store for redelivery and answers errors through a fault sequence. Package it in a CApp, run it in Docker, turn on metrics and write a unit test with a stock mock.' }),
    h('h2', L({ pt: 'Links oficiais', en: 'Official links' })),
    h('ul',
      h('li', h('a', { href: 'https://wso2.com/training/certification/certified-api-manager-developer-v4-micro-integrator-profile/', target: '_blank', rel: 'noopener' }, L({ pt: 'Página da certificação', en: 'Certification page' }))),
      h('li', h('a', { href: 'https://wso2.com/training/certified-api-manager-developer-v4-micro-integrator-profile-sample-question', target: '_blank', rel: 'noopener' }, L({ pt: 'Questões de amostra', en: 'Sample questions' }))),
      h('li', h('a', { href: 'https://mi.docs.wso2.com/', target: '_blank', rel: 'noopener' }, L({ pt: 'Documentação do MI', en: 'MI documentation' }))),
    ),
  );
}
function stat(big, small) { return h('div.card', h('div', { style: { fontSize: '1.875rem', fontWeight: 800, color: 'var(--accent-ink)' } }, big), h('div.small.muted', L(small))); }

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
