import { h, L, P, lab, examTip, pretty, sleep, reduced, note } from '../ui.js';
import { createEngine, newMessage, toXml } from '../sim/engine.js';

const FAULT = [
  { type: 'log', category: 'ERROR', message: 'Falha: ${props.default.ERROR_MESSAGE}' },
  { type: 'property', name: 'HTTP_SC', scope: 'axis2', value: '503' },
  { type: 'payloadFactory', template: '{"erro":"servico indisponivel","detalhe":"${props.default.ERROR_MESSAGE}"}' },
  { type: 'respond' },
];

const SCENARIOS = [
  {
    id: 'vip',
    name: { pt: 'Pedido VIP', en: 'VIP order' },
    desc: { pt: 'Marca pedidos acima de R$ 100 como VIP, consulta o estoque e monta a resposta.', en: 'Flags orders above 100 as VIP, checks inventory and builds the response.' },
    payload: { cliente: 'Ana', pedido: { id: 981, total: 150.0, itens: [{ sku: 'CAFE-01', qtd: 2 }] } },
    sequence: [
      { type: 'log', message: 'Pedido ${payload.pedido.id} recebido de ${payload.cliente}' },
      { type: 'variable', name: 'vip', expression: '${payload.pedido.total >= 100}' },
      { type: 'filter', condition: 'vars.vip', then: [{ type: 'header', name: 'X-Prioridade', value: 'alta' }], else: [{ type: 'header', name: 'X-Prioridade', value: 'normal' }] },
      { type: 'variable', name: 'pedidoId', expression: '${payload.pedido.id}', varType: 'INTEGER' },
      { type: 'call', endpoint: 'EstoqueEP' },
      { type: 'payloadFactory', template: '{"pedido":${vars.pedidoId},"vip":${vars.vip},"entrega":"${payload.prazo}"}' },
      { type: 'respond' },
    ],
  },
  {
    id: 'switch',
    name: { pt: 'Roteamento por canal', en: 'Route by channel' },
    desc: { pt: 'Content-Based Router: o campo <code>canal</code> decide o tratamento. Troque para "app", "loja" ou "fax".', en: 'Content-Based Router: the <code>canal</code> field decides the handling. Try "app", "loja" or "fax".' },
    payload: { canal: 'app', cliente: 'Bruno', valor: 42 },
    sequence: [
      { type: 'switch', source: 'payload.canal', cases: [
        { regex: 'app|web', sequence: [{ type: 'variable', name: 'fila', value: 'digital' }, { type: 'log', message: 'Canal digital' }] },
        { regex: 'loja', sequence: [{ type: 'variable', name: 'fila', value: 'balcao' }, { type: 'log', message: 'Canal loja física' }] },
      ], default: [
        { type: 'log', category: 'WARN', message: 'Canal desconhecido: ${payload.canal}' },
        { type: 'property', name: 'HTTP_SC', scope: 'axis2', value: '400' },
        { type: 'payloadFactory', template: '{"erro":"canal invalido"}' },
        { type: 'respond' },
      ] },
      { type: 'payloadFactory', template: '{"fila":"${vars.fila}","cliente":"${payload.cliente}"}' },
      { type: 'respond' },
    ],
  },
  {
    id: 'filter-drop',
    name: { pt: 'Filtro + Drop', en: 'Filter + Drop' },
    desc: { pt: 'Message Filter: só deixa passar eventos com <code>temperatura > 30</code>; os outros são descartados com Drop.', en: 'Message Filter: only lets through events with <code>temperatura > 30</code>; the rest are discarded with Drop.' },
    payload: { sensor: 'galpao-3', temperatura: 34.5 },
    sequence: [
      { type: 'filter', condition: 'payload.temperatura > 30', then: [{ type: 'log', category: 'WARN', message: 'Alerta: ${payload.sensor} a ${payload.temperatura}°C' }], else: [{ type: 'drop' }] },
      { type: 'payloadFactory', template: '{"alerta":true,"sensor":"${payload.sensor}"}' },
      { type: 'respond' },
    ],
  },
];

export default {
  id: 'laboratorio',
  domain: 'mediating',
  title: { pt: 'Laboratório de mediação', en: 'Mediation lab' },
  summary: { pt: 'Execute sequences passo a passo e veja a mensagem mudar.', en: 'Run sequences step by step and watch the message change.' },
  render(root) {
    root.append(P({
      pt: 'Uma <b>sequence</b> é uma fila de mediators executados em ordem sobre o <b>contexto da mensagem</b> (payload, cabeçalhos, variáveis e propriedades). Escolha um cenário, edite o payload, ligue/desligue o backend e execute passo a passo.',
      en: 'A <b>sequence</b> is an ordered list of mediators run over the <b>message context</b> (payload, headers, variables and properties). Pick a scenario, edit the payload, switch the backend on/off and step through.',
    }));

    let sc = SCENARIOS[0];
    let backendUp = true;
    let run = null; // { flat, idx }
    const elOf = new Map();

    const scenarioBtns = h('div.row');
    const desc = h('p.small.muted');
    const payloadBox = h('textarea', { spellcheck: 'false' });
    const pipeline = h('div.pipeline');
    const inspector = h('pre');
    const logbox = h('div.logbox');
    const status = h('span.tag');
    const xml = h('pre', { style: { maxHeight: '320px' } });
    const backendBtn = h('button.btn', { onclick: () => { backendUp = !backendUp; paintBackend(); reset(); } });
    const stepBtn = h('button.btn.primary', { onclick: step });
    const allBtn = h('button.btn', { onclick: runAll }, L({ pt: '▶ Executar tudo', en: '▶ Run all' }));
    const resetBtn = h('button.btn', { onclick: reset }, L({ pt: '↺ Reiniciar', en: '↺ Reset' }));

    function paintBackend() {
      backendBtn.textContent = backendUp ? L({ pt: 'Backend EstoqueEP: no ar ✓', en: 'Backend EstoqueEP: up ✓' }) : L({ pt: 'Backend EstoqueEP: fora do ar ✗', en: 'Backend EstoqueEP: down ✗' });
      backendBtn.style.borderColor = backendUp ? 'var(--ok)' : 'var(--bad)';
    }

    function choose(s) {
      sc = s;
      payloadBox.value = pretty(s.payload);
      desc.innerHTML = L(s.desc);
      [...scenarioBtns.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === s.id));
      xml.textContent = `<resource methods="POST" uri-template="/">\n  <inSequence>\n${toXml(s.sequence, '  ').replace(/^/gm, '    ')}\n  </inSequence>\n  <faultSequence>\n${toXml(FAULT, '  ').replace(/^/gm, '    ')}\n  </faultSequence>\n</resource>`;
      reset();
    }
    SCENARIOS.forEach((s) => scenarioBtns.append(h('button.pill', { 'data-id': s.id, onclick: () => choose(s) }, L(s.name))));

    function drawPipeline(list, parent) {
      for (const m of list) {
        const el = h('div.med', h('span', { class: `kind k-${m.type}` }, m.type), h('span.mono.small', label(m)), h('span.note'));
        elOf.set(m, el);
        parent.append(el);
        if (m.type === 'filter') {
          parent.append(branch('then', m.then), branch('else', m.else));
        } else if (m.type === 'switch') {
          m.cases.forEach((c) => parent.append(branch(`case ${c.regex}`, c.sequence)));
          parent.append(branch('default', m.default));
        }
      }
    }
    function branch(name, list) {
      const b = h('div.branch', h('div.branch-label', name));
      drawPipeline(list || [], b);
      return b;
    }

    function reset() {
      elOf.clear();
      pipeline.replaceChildren(h('div.branch-label', 'inSequence'));
      drawPipeline(sc.sequence, pipeline);
      const faultWrap = h('div.branch', { style: { marginTop: '8px', borderColor: 'var(--bad)' } }, h('div.branch-label', 'faultSequence (onError)'));
      drawPipeline(FAULT, faultWrap);
      pipeline.append(faultWrap);
      logbox.replaceChildren(h('span.muted', '# logs'));
      run = null;
      inspector.textContent = L({ pt: '(clique em Próximo passo)', en: '(click Next step)' });
      status.textContent = 'ready';
      status.className = 'tag';
      stepBtn.disabled = false;
      stepBtn.textContent = L({ pt: 'Próximo passo →', en: 'Next step →' });
    }

    function prepare() {
      let payload;
      try { payload = JSON.parse(payloadBox.value); } catch (e) {
        inspector.textContent = `JSON inválido / invalid JSON: ${e.message}`; return false;
      }
      const engine = createEngine({
        faultSequence: FAULT,
        endpoints: {
          EstoqueEP: (body) => (backendUp
            ? { status: 200, payload: { pedido: body?.pedido?.id ?? null, disponivel: true, prazo: '2 dias úteis' } }
            : { error: { code: 101503, message: 'Connection refused (EstoqueEP)' } }),
        },
      });
      const { steps, message } = engine.run(sc.sequence, newMessage({ payload, headers: { 'Content-Type': 'application/json' } }));
      const flat = [];
      const walk = (ss) => ss.forEach((s) => { flat.push(s); if (s.children) walk(s.children); });
      walk(steps);
      run = { flat, idx: -1, message };
      return true;
    }

    function step() {
      if (!run && !prepare()) return;
      run.idx++;
      const s = run.flat[run.idx];
      elOf.forEach((el) => el.classList.remove('current'));
      if (!s) return finish();
      const el = elOf.get(s.mediator);
      if (el) {
        el.classList.add('current', 'done');
        el.querySelector('.note').textContent = s.note || '';
        el.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
      }
      if (s.after) showState(s.after, s.before);
      const newLogs = (s.mediator.type === 'log' && s.after) ? [run.message.logs[countLogs(run.idx) - 1]] : [];
      newLogs.filter(Boolean).forEach((lg) => logbox.append(h('div', h('span', { class: `lv-${lg.level}` }, `[${lg.level}] `), lg.text)));
      if (run.idx === run.flat.length - 1) finish();
    }

    function countLogs(uptoIdx) {
      return run.flat.slice(0, uptoIdx + 1).filter((s) => s.mediator.type === 'log').length;
    }

    async function runAll() {
      reset();
      if (!prepare()) return;
      while (run && run.idx < run.flat.length - 1) { step(); await sleep(reduced() ? 50 : 650); }
    }

    function finish() {
      elOf.forEach((el) => { el.classList.remove('current'); if (!el.classList.contains('done')) el.classList.add('skipped'); });
      const st = run.message.status;
      status.textContent = `${st} · HTTP ${run.message.httpStatus}`;
      status.className = `tag ${st === 'responded' && run.message.httpStatus < 400 ? 'ok' : st === 'dropped' ? 'warn' : 'bad'}`;
      stepBtn.disabled = true;
      stepBtn.textContent = L({ pt: 'Fim', en: 'Done' });
    }

    function showState(after, before) {
      const changed = (k) => before && JSON.stringify(before[k]) !== JSON.stringify(after[k]);
      const lines = [];
      for (const k of ['payload', 'vars', 'headers', 'props']) {
        lines.push(`${changed(k) ? '● ' : '  '}${k}: ${JSON.stringify(after[k], null, 2).replace(/\n/g, '\n  ')}`);
      }
      inspector.innerHTML = '';
      lines.forEach((ln) => inspector.append(h('div', { class: ln.startsWith('●') ? 'diff-add' : '' }, ln)));
    }

    paintBackend();
    root.append(lab({ pt: 'Laboratório', en: 'Lab' },
      scenarioBtns, desc,
      h('div.grid.g2', { style: { alignItems: 'start' } },
        h('div', h('div.branch-label', L({ pt: 'Mensagem de entrada (JSON)', en: 'Incoming message (JSON)' })), payloadBox,
          h('div.row', { style: { margin: '10px 0' } }, backendBtn),
          pipeline),
        h('div.inspector',
          h('div.row', h('div.branch-label', L({ pt: 'Contexto da mensagem', en: 'Message context' })), h('span.spacer'), status),
          inspector, logbox,
          h('details', h('summary.small', L({ pt: 'Ver XML Synapse aproximado', en: 'View approximate Synapse XML' })), xml)),
      ),
      h('div.row', { style: { marginTop: '12px' } }, stepBtn, allBtn, resetBtn),
    ));
    choose(sc);

    root.append(
      h('h2', L({ pt: 'Call, Send, Respond, Loopback e Drop', en: 'Call, Send, Respond, Loopback and Drop' })),
      P({ pt: 'Esses cinco decidem o que acontece com o fluxo. É o tema que mais gera pegadinha em mediação:', en: 'These five decide what happens to the flow. It is the topic with the most traps in mediation:' }),
      h('table.t', h('thead', h('tr', h('th', 'Mediator'), h('th', L({ pt: 'O que faz', en: 'What it does' })), h('th', L({ pt: 'O fluxo continua?', en: 'Does the flow continue?' })))),
        h('tbody', [
          ['call', { pt: 'Chama o endpoint e recebe a resposta <b>no próprio fluxo</b>.', en: 'Calls the endpoint and receives the response <b>in the same flow</b>.' }, { pt: '<b>Sim</b>: os mediators seguintes já veem a resposta.', en: '<b>Yes</b>: the next mediators already see the response.' }],
          ['send', { pt: 'Envia e entrega a resposta a <b>outra</b> sequence (out/onComplete).', en: 'Sends and hands the response to <b>another</b> sequence (out/onComplete).' }, { pt: 'Não: o fluxo atual termina.', en: 'No: the current flow ends.' }],
          ['respond', { pt: 'Devolve a mensagem atual ao cliente.', en: 'Returns the current message to the client.' }, { pt: 'Não.', en: 'No.' }],
          ['loopback', { pt: 'Passa a mensagem do fluxo de entrada para o de saída (out/response), sem chamar backend.', en: 'Moves the message from the in flow to the out (response) flow, without calling a backend.' }, { pt: 'Segue na sequence de saída.', en: 'Continues in the out sequence.' }],
          ['drop', { pt: 'Descarta a mensagem.', en: 'Discards the message.' }, { pt: 'Não.', en: 'No.' }],
        ].map(([a, b, c]) => h('tr', h('td', h('code', a)), h('td', { html: L(b) }), h('td', { html: L(c) }))))),
      note({
        pt: 'O <b>call</b> é <b>não bloqueante</b> por padrão: libera a thread enquanto espera o backend. Com <code>blocking="true"</code> ele segura a thread; isso existe para casos específicos (por exemplo, transportes que exigem bloqueio). Em integrações novas, o padrão é <code>call</code> não bloqueante + <code>respond</code>.',
        en: '<b>Call</b> is <b>non-blocking</b> by default: it frees the thread while waiting for the backend. With <code>blocking="true"</code> it holds the thread; that exists for specific cases (e.g. transports that require blocking). In new integrations, the default is non-blocking <code>call</code> + <code>respond</code>.',
      }),
      h('h2', L({ pt: 'Quem trata o erro?', en: 'Who handles the error?' })),
      P({
        pt: 'Quando algo falha, o MI procura uma fault sequence nesta ordem: (1) a <code>faultSequence</code>/onError do <b>resource, proxy ou sequence</b> onde o erro ocorreu; (2) se não houver, a fault sequence padrão, que se chama <b>fault</b> e registra no log a mensagem, o payload e o erro. Lá dentro estão <code>ERROR_CODE</code>, <code>ERROR_MESSAGE</code>, <code>ERROR_DETAIL</code> e <code>ERROR_EXCEPTION</code>.',
        en: 'When something fails, MI looks for a fault sequence in this order: (1) the <code>faultSequence</code>/onError of the <b>resource, proxy or sequence</b> where the error happened; (2) if there is none, the default fault sequence, named <b>fault</b>, which logs the message, the payload and the error. Inside it you have <code>ERROR_CODE</code>, <code>ERROR_MESSAGE</code>, <code>ERROR_DETAIL</code> and <code>ERROR_EXCEPTION</code>.',
      }),
      P({
        pt: 'Atenção: um backend que responde <b>HTTP 500</b> não é, por si só, uma falha de transporte; a resposta chega ao fluxo normalmente. Para tratar status não-2xx, confira <code>$axis2:HTTP_SC</code> num Filter depois do Call (ou use propriedades como <code>FORCE_ERROR_ON_SOAP_FAULT</code> para faults SOAP).',
        en: 'Watch out: a backend that replies with <b>HTTP 500</b> is not, by itself, a transport failure; the response reaches the flow normally. To handle non-2xx statuses, check <code>$axis2:HTTP_SC</code> in a Filter after the Call (or use properties such as <code>FORCE_ERROR_ON_SOAP_FAULT</code> for SOAP faults).',
      }),
      h('h2', L({ pt: 'Mediators por função', en: 'Mediators by function' })),
      P({ pt: 'Estude os mediators pelo que fazem, não em ordem alfabética:', en: 'Study mediators by what they do, not alphabetically:' }),
      h('table.t', h('tbody', [
        [{ pt: 'Chamada', en: 'Calling' }, 'Call, Send, Respond, Loopback, Callout'],
        [{ pt: 'Estado', en: 'State' }, 'Variable (4.4+), Property, Property Group'],
        [{ pt: 'Transformação', en: 'Transformation' }, 'PayloadFactory, Enrich, XSLT / FastXSLT, XQuery, Data Mapper, Header, JSON Transform'],
        [{ pt: 'Fluxo', en: 'Flow' }, 'Filter (then/else), Switch (case/default), Validate (on-fail), Drop'],
        [{ pt: 'Dividir e juntar', en: 'Split and merge' }, 'Iterate, ForEach, Aggregate, Clone, Scatter Gather'],
        [{ pt: 'Resiliência e controle', en: 'Resilience and control' }, 'Cache, Throttle, Store'],
        [{ pt: 'Dados', en: 'Data' }, 'DBLookup, DBReport, Data Service Call'],
        [{ pt: 'Extensão', en: 'Extension' }, 'Class, Script'],
        [{ pt: 'Observação', en: 'Observation' }, 'Log (simple, headers, full, custom)'],
      ].map(([a, b]) => h('tr', h('td', h('b', L(a))), h('td.mono.small', b))))),
      note({
        pt: 'Duas pegadinhas de PayloadFactory: o <code>media-type</code> (json ou xml) decide o formato gerado; e um XML sem namespace dentro do <code>&lt;format&gt;</code> precisa de <code>xmlns=""</code>, senão herda o namespace do Synapse.',
        en: 'Two PayloadFactory traps: <code>media-type</code> (json or xml) decides the generated format; and namespace-less XML inside <code>&lt;format&gt;</code> needs <code>xmlns=""</code>, otherwise it inherits the Synapse namespace.',
      }),
      h('h2', L({ pt: 'Mediators que mais caem', en: 'Most-tested mediators' })),
      h('table.t', h('tbody', [
        ['Log', { pt: 'Registra mensagem/propriedades. Categorias INFO, DEBUG, WARN, ERROR…', en: 'Logs a message/properties. Categories INFO, DEBUG, WARN, ERROR…' }],
        ['Variable', { pt: 'MI 4.4+: guarda um valor tipado (STRING, INTEGER, JSON…) acessível como <code>${vars.nome}</code>.', en: 'MI 4.4+: stores a typed value (STRING, INTEGER, JSON…) reachable as <code>${vars.name}</code>.' }],
        ['Property', { pt: 'Define/remove propriedades num <b>escopo</b> (default, transport, axis2…). Muitas controlam o comportamento do MI.', en: 'Sets/removes properties in a <b>scope</b> (default, transport, axis2…). Many control MI behavior.' }],
        ['Header', { pt: 'Manipula cabeçalhos de transporte ou SOAP.', en: 'Manipulates transport or SOAP headers.' }],
        ['PayloadFactory', { pt: 'Substitui o payload por um template (JSON, XML, texto; template padrão ou FreeMarker).', en: 'Replaces the payload with a template (JSON, XML, text; default or FreeMarker template).' }],
        ['Filter / Switch', { pt: 'Desvio condicional (if/else) e roteamento por regex (vários casos + default).', en: 'Conditional branch (if/else) and regex routing (several cases + default).' }],
        ['Call / Send', { pt: '<b>Call</b>: a resposta volta para a mesma sequence (estilo bloqueante, mas sem prender thread). <b>Send</b>: estilo antigo, a resposta vai para o out/onComplete.', en: '<b>Call</b>: the response returns to the same sequence (blocking style without holding a thread). <b>Send</b>: older style, the response goes to out/onComplete.' }],
        ['Respond / Drop', { pt: '<b>Respond</b> devolve a mensagem atual ao cliente; <b>Drop</b> descarta e encerra o fluxo.', en: '<b>Respond</b> returns the current message to the client; <b>Drop</b> discards it and ends the flow.' }],
        ['Enrich / DataMapper / XSLT', { pt: 'Transformações: copiar trechos, mapear visualmente, aplicar XSLT.', en: 'Transformations: copy fragments, map visually, apply XSLT.' }],
        ['Iterate / ForEach / Clone / Scatter-Gather / Aggregate', { pt: 'Dividir e juntar mensagens — veja a lição de EIPs.', en: 'Split and merge messages — see the EIP lesson.' }],
      ].map(([a, b]) => h('tr', h('td', h('b', a)), h('td', { html: L(b) })))),
      ),
      note({ pt: 'O XML mostrado é uma aproximação para estudo. Gere o XML real pelo editor visual da extensão de VS Code e compare.', en: 'The XML shown is an approximation for study. Generate the real XML with the VS Code extension’s visual editor and compare.' }),
      examTip({
        pt: 'Quando um erro acontece numa sequence, o controle vai para a <b>fault sequence</b> configurada (no resource/proxy: <code>faultSequence</code>/onError). Propriedades como <code>ERROR_CODE</code> e <code>ERROR_MESSAGE</code> ficam disponíveis lá. E use <code>HTTP_SC</code> no escopo <b>axis2</b> para definir o status HTTP da resposta.',
        en: 'When an error happens in a sequence, control moves to the configured <b>fault sequence</b> (on the resource/proxy: <code>faultSequence</code>/onError). Properties such as <code>ERROR_CODE</code> and <code>ERROR_MESSAGE</code> are available there. Use <code>HTTP_SC</code> in the <b>axis2</b> scope to set the response HTTP status.',
      }),
    );
  },
};

function label(m) {
  switch (m.type) {
    case 'log': return m.message;
    case 'variable': return `${m.name} = ${m.expression ?? m.value}`;
    case 'property': return `${m.scope || 'default'}:${m.name} = ${m.value ?? m.expression ?? ''}`;
    case 'header': return `${m.name}: ${m.value}`;
    case 'payloadFactory': return m.template.length > 56 ? m.template.slice(0, 56) + '…' : m.template;
    case 'filter': return m.condition;
    case 'switch': return m.source;
    case 'call': return m.endpoint;
    default: return '';
  }
}
