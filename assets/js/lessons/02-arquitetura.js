import { h, L, P, lab, examTip, sleep, reduced } from '../ui.js';

const NODES = [
  { id: 'client', x: 50, label: { pt: 'Cliente', en: 'Client' } },
  { id: 'transport', x: 160, label: { pt: 'Transporte', en: 'Transport' }, sub: ':8290' },
  { id: 'trigger', x: 270, label: { pt: 'API', en: 'API' }, sub: '/pedidos' },
  { id: 'sequence', x: 390, label: { pt: 'Sequence', en: 'Sequence' }, sub: 'mediators' },
  { id: 'endpoint', x: 510, label: { pt: 'Endpoint', en: 'Endpoint' } },
  { id: 'backend', x: 620, label: { pt: 'Backend', en: 'Backend' } },
];

const STEPS = [
  { at: 'client', text: { pt: 'O cliente faz <code>POST http://mi:8290/pedidos</code> com um JSON.', en: 'The client sends <code>POST http://mi:8290/pedidos</code> with a JSON body.' } },
  { at: 'transport', text: { pt: 'O <b>transporte HTTP Passthrough</b> recebe os bytes na porta 8290. Ele só constrói (faz o “build” do) payload se algum mediator precisar ler o conteúdo — isso é o que torna o MI rápido.', en: 'The <b>HTTP Passthrough transport</b> receives the bytes on port 8290. It only builds the payload if some mediator needs to read the content — that is what makes MI fast.' } },
  { at: 'trigger', text: { pt: 'O <b>gatilho</b> (aqui, uma API REST com contexto <code>/pedidos</code>) escolhe o <b>resource</b> pelo método e pelo caminho, e entrega a mensagem para a sequence desse resource.', en: 'The <b>trigger</b> (here, a REST API with context <code>/pedidos</code>) picks the <b>resource</b> by method and path, and hands the message to that resource’s sequence.' } },
  { at: 'sequence', text: { pt: 'A <b>sequence</b> é uma fila de <b>mediators</b>. Cada um faz uma coisa: logar, criar variável, filtrar, transformar o payload, chamar outro serviço…', en: 'A <b>sequence</b> is an ordered list of <b>mediators</b>. Each does one thing: log, set a variable, filter, transform the payload, call another service…' } },
  { at: 'endpoint', text: { pt: 'O mediator <b>Call</b> usa um <b>endpoint</b>: a definição reutilizável do destino (URL, timeout, política de suspensão, failover).', en: 'The <b>Call</b> mediator uses an <b>endpoint</b>: the reusable definition of the target (URL, timeout, suspension policy, failover).' } },
  { at: 'backend', text: { pt: 'O backend responde. Com o Call, a resposta volta para a <b>mesma sequence</b>, logo depois do Call.', en: 'The backend replies. With Call, the response comes back to the <b>same sequence</b>, right after the Call.' } },
  { at: 'sequence', text: { pt: 'Os mediators seguintes podem transformar a resposta. O <b>Respond</b> devolve a mensagem atual ao cliente.', en: 'The following mediators can transform the response. <b>Respond</b> sends the current message back to the client.' } },
  { at: 'client', text: { pt: 'O cliente recebe a resposta. Se algo falhar no caminho, a <b>fault sequence</b> (onError) assume.', en: 'The client receives the response. If anything fails along the way, the <b>fault sequence</b> (onError) takes over.' } },
];

export default {
  id: 'arquitetura',
  domain: 'core',
  title: { pt: 'O MI por dentro', en: 'Inside MI' },
  summary: { pt: 'O caminho de uma mensagem: transporte, gatilho, sequence, endpoint.', en: 'A message’s path: transport, trigger, sequence, endpoint.' },
  render(root) {
    root.append(P({
      pt: 'Antes de decorar mediators, vale ver o <b>caminho completo</b> de uma requisição. Clique em “Próximo passo” e acompanhe o pacote laranja.',
      en: 'Before memorizing mediators, it pays to see a request’s <b>full path</b>. Click “Next step” and follow the orange packet.',
    }));

    const svg = h('svg', { viewBox: '0 0 680 170', width: '100%' });
    const boxes = {};
    svg.append(h('line', { x1: 50, y1: 80, x2: 620, y2: 80, stroke: 'var(--line)', 'stroke-width': 2 }));
    NODES.forEach((n) => {
      const g = h('g');
      const rect = h('rect', { x: n.x - 46, y: 55, width: 92, height: 50, rx: 10, fill: 'var(--card)', stroke: 'var(--line)', 'stroke-width': 2 });
      g.append(rect, h('text', { x: n.x, y: 78, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700 }, L(n.label)));
      if (n.sub) g.append(h('text', { x: n.x, y: 96, 'text-anchor': 'middle', 'font-size': 11, class: 'muted' }, n.sub));
      boxes[n.id] = rect;
      svg.append(g);
    });
    svg.append(h('text', { x: 230, y: 30, 'font-size': 12, class: 'muted' }, 'WSO2 Integrator: MI'));
    svg.append(h('rect', { x: 110, y: 40, width: 455, height: 80, rx: 14, fill: 'none', stroke: 'var(--accent)', 'stroke-dasharray': '6 5', opacity: 0.6 }));
    const dot = h('circle', { r: 9, cx: 50, cy: 130, fill: 'var(--accent)', class: 'dot' });
    svg.append(dot);

    const text = h('div.card', { style: { minHeight: '84px' } });
    let i = -1;
    const counter = h('span.tag');
    const next = h('button.btn.primary', { onclick: () => go(i + 1) });
    const reset = h('button.btn', { onclick: () => go(0) }, L({ pt: 'Recomeçar', en: 'Restart' }));
    const auto = h('button.btn', { onclick: async () => { for (let k = 0; k < STEPS.length; k++) { go(k); await sleep(reduced() ? 300 : 1900); } } }, L({ pt: '▶ Automático', en: '▶ Autoplay' }));

    function go(k) {
      i = Math.min(k, STEPS.length - 1);
      const s = STEPS[i];
      const node = NODES.find((n) => n.id === s.at);
      Object.values(boxes).forEach((b) => b.setAttribute('stroke', 'var(--line)'));
      boxes[s.at].setAttribute('stroke', 'var(--accent)');
      dot.style.transform = `translate(${node.x - 50}px, 0)`;
      text.innerHTML = L(s.text);
      counter.textContent = `${i + 1}/${STEPS.length}`;
      next.disabled = i === STEPS.length - 1;
      next.textContent = L({ pt: 'Próximo passo →', en: 'Next step →' });
    }
    go(0);

    root.append(lab({ pt: 'Siga a requisição', en: 'Follow the request' }, svg, text, h('div.row', { style: { marginTop: '10px' } }, next, reset, auto, h('span.spacer'), counter)));

    root.append(
      h('h2', L({ pt: 'Os artefatos que você vai criar', en: 'The artifacts you will build' })),
      P({ pt: 'Uma integração no MI é um conjunto de <b>artefatos</b>. Os principais:', en: 'An MI integration is a set of <b>artifacts</b>. The main ones:' }),
      table([
        ['REST API', { pt: 'Gatilho HTTP com contexto e resources (GET /pedidos/{id}).', en: 'HTTP trigger with a context and resources (GET /orders/{id}).' }],
        ['Proxy Service', { pt: 'Gatilho “virtual service” que fica na frente de um serviço (muito usado com SOAP e transportes como JMS/VFS).', en: 'A “virtual service” trigger in front of a service (common with SOAP and transports such as JMS/VFS).' }],
        ['Inbound Endpoint', { pt: 'Gatilho que escuta ou faz polling de uma fonte (HTTP, Kafka, RabbitMQ, JMS, arquivo) e injeta a mensagem numa sequence.', en: 'A trigger that listens to or polls a source (HTTP, Kafka, RabbitMQ, JMS, file) and injects the message into a sequence.' }],
        ['Scheduled Task', { pt: 'Gatilho por tempo: injeta uma mensagem numa sequence ou proxy em intervalos (cron ou contador).', en: 'Time-based trigger: injects a message into a sequence or proxy on a schedule (cron or count).' }],
        ['Sequence', { pt: 'Lista ordenada de mediators, reutilizável por nome.', en: 'Ordered list of mediators, reusable by name.' }],
        ['Endpoint', { pt: 'Destino de saída (HTTP, address, WSDL, failover, load balance, template).', en: 'Outbound target (HTTP, address, WSDL, failover, load balance, template).' }],
        ['Message Store / Processor', { pt: 'Guarda mensagens (memória, JMS, RabbitMQ, JDBC…) e as processa depois — entrega garantida.', en: 'Stores messages (in-memory, JMS, RabbitMQ, JDBC…) and processes them later — guaranteed delivery.' }],
        ['Template', { pt: 'Sequence ou endpoint parametrizável, para não repetir configuração.', en: 'Parameterized sequence or endpoint, so you do not repeat configuration.' }],
        ['Local Entry / Registry', { pt: 'Valores e arquivos reutilizáveis (XSLT, schemas, configurações).', en: 'Reusable values and files (XSLT, schemas, configuration).' }],
        ['Data Service', { pt: 'Expõe um banco ou CSV como serviço (próximas lições).', en: 'Exposes a database or CSV as a service (later lessons).' }],
      ]),
      examTip({
        pt: 'Pergunta clássica: “quais mecanismos <b>injetam mensagens</b> em sequences?” — Proxy Services, APIs, Inbound Endpoints e Scheduled Tasks são todos gatilhos.',
        en: 'Classic question: “which mechanisms <b>inject messages</b> into sequences?” — Proxy Services, APIs, Inbound Endpoints and Scheduled Tasks are all triggers.',
      }),
      h('h2', L({ pt: 'Empacotamento', en: 'Packaging' })),
      P({
        pt: 'No VS Code você trabalha num <b>projeto de integração</b> (Maven). O build gera um <b>Carbon Application</b> (arquivo <code>.car</code>, a “CApp”) com todos os artefatos. Para implantar, a CApp vai para <code>&lt;MI_HOME&gt;/repository/deployment/server/carbonapps</code> — o MI faz hot deploy — ou é embutida numa imagem Docker.',
        en: 'In VS Code you work in an <b>integration project</b> (Maven). The build produces a <b>Carbon Application</b> (a <code>.car</code> file, the “CApp”) with all artifacts. To deploy, the CApp goes to <code>&lt;MI_HOME&gt;/repository/deployment/server/carbonapps</code> — MI hot-deploys it — or gets baked into a Docker image.',
      }),
      h('h2', L({ pt: 'Content-aware × content-unaware', en: 'Content-aware vs content-unaware' })),
      P({
        pt: 'O transporte <b>PassThrough</b> encaminha os bytes sem interpretá-los. Enquanto ninguém lê o corpo, a mensagem nem é montada na memória. Quando um mediador <b>content-aware</b> precisa do conteúdo (PayloadFactory, Enrich, Filter com JSONPath/XPath sobre o corpo, Log com <code>full</code>), o MI <b>constrói</b> a mensagem com o <b>message builder</b> do <code>Content-Type</code>. Na saída, o <b>message formatter</b> (escolhido por <code>messageType</code>) serializa de volta. Isso custa CPU e memória.',
        en: 'The <b>PassThrough</b> transport forwards bytes without interpreting them. As long as nobody reads the body, the message is not even built in memory. When a <b>content-aware</b> mediator needs the content (PayloadFactory, Enrich, Filter with JSONPath/XPath on the body, Log with <code>full</code>), MI <b>builds</b> the message with the <code>Content-Type</code>’s <b>message builder</b>. On the way out, the <b>message formatter</b> (picked by <code>messageType</code>) serializes it back. That costs CPU and memory.',
      }),
      table([
        [{ pt: 'Content-unaware', en: 'Content-unaware' }, { pt: 'Não tocam o corpo: Call/Send sem transformação, Property com valor fixo, Drop, Respond. A mensagem passa direto.', en: 'Do not touch the body: Call/Send without transformation, Property with a fixed value, Drop, Respond. The message streams through.' }],
        [{ pt: 'Content-aware', en: 'Content-aware' }, { pt: 'Leem ou mudam o corpo: PayloadFactory, Enrich, XSLT, Data Mapper, Iterate/ForEach, Script. Forçam o build.', en: 'Read or change the body: PayloadFactory, Enrich, XSLT, Data Mapper, Iterate/ForEach, Script. They force a build.' }],
        [{ pt: 'Condicionalmente content-aware', en: 'Conditionally content-aware' }, { pt: 'Depende da configuração: Log (só se pedir o payload), Filter/Switch (só se a expressão olhar o corpo), Property (só se a expressão ler o corpo).', en: 'Depends on configuration: Log (only if it asks for the payload), Filter/Switch (only if the expression looks at the body), Property (only if its expression reads the body).' }],
      ]),
      examTip({
        pt: 'A documentação classifica cada mediator nessas três categorias. Pergunta típica: “quais mediators forçam a construção da mensagem?”. Lembre que builders e formatters entram em cena justamente quando alguém precisa do conteúdo.',
        en: 'The docs classify each mediator into these three categories. Typical question: “which mediators force the message to be built?”. Remember that builders and formatters come into play exactly when someone needs the content.',
      }),
    );
  },
};

function table(rows) {
  return h('table.t', h('tbody', rows.map(([a, b]) => h('tr', h('td', h('b', a)), h('td', L(b))))));
}
