import { h, L, P, lab, examTip, note } from '../ui.js';
import { dispatch } from '../sim/uri.js';

const API = {
  context: '/pedidos',
  resources: [
    { methods: ['GET'], uriTemplate: '/{id}' },
    { methods: ['GET'], uriTemplate: '/?status={status}' },
    { methods: ['POST'], urlMapping: '/' },
    { methods: ['GET'], urlMapping: '/relatorios/*' },
    { methods: ['PUT', 'DELETE'], uriTemplate: '/{id}/itens/{item}' },
  ],
};

const SAMPLES = [
  ['GET', '/pedidos/42'],
  ['GET', '/pedidos?status=aberto'],
  ['POST', '/pedidos'],
  ['GET', '/pedidos/relatorios/2026/dez.pdf'],
  ['DELETE', '/pedidos/42/itens/7'],
  ['PATCH', '/pedidos/42'],
  ['GET', '/clientes/1'],
];

export default {
  id: 'gatilhos',
  domain: 'triggering',
  title: { pt: 'Gatilhos: como a mensagem entra', en: 'Triggers: how a message gets in' },
  summary: { pt: 'APIs, Proxy Services, Inbound Endpoints e Scheduled Tasks.', en: 'APIs, Proxy Services, Inbound Endpoints and Scheduled Tasks.' },
  render(root) {
    root.append(
      P({ pt: 'Nada acontece no MI até uma mensagem entrar. Existem quatro formas de <b>disparar</b> uma integração:', en: 'Nothing happens in MI until a message gets in. There are four ways to <b>trigger</b> an integration:' }),
      h('div.grid.g2',
        trig('🌐', 'REST API', { pt: 'Cliente chama por HTTP. Você define o <b>contexto</b> (<code>/pedidos</code>) e os <b>resources</b> (método + caminho). Escuta nas portas do transporte Passthrough (8290/8253).', en: 'A client calls over HTTP. You define the <b>context</b> (<code>/orders</code>) and the <b>resources</b> (method + path). Listens on the Passthrough transport ports (8290/8253).' }),
        trig('🪞', 'Proxy Service', { pt: 'Um serviço “de fachada” na frente de outro. Ótimo para SOAP/WSDL e para transportes não HTTP: JMS, VFS (arquivos), e-mail.', en: 'A “facade” service in front of another. Great for SOAP/WSDL and non-HTTP transports: JMS, VFS (files), email.' }),
        trig('📥', 'Inbound Endpoint', { pt: 'Escuta ou faz polling de uma fonte e injeta na sequence: HTTP/HTTPS (porta própria), Kafka, RabbitMQ, JMS, arquivo, MQTT… Existem tipos <b>listening</b>, <b>polling</b> e <b>event-based</b>.', en: 'Listens to or polls a source and injects into a sequence: HTTP/HTTPS (own port), Kafka, RabbitMQ, JMS, file, MQTT… There are <b>listening</b>, <b>polling</b> and <b>event-based</b> kinds.' }),
        trig('⏰', 'Scheduled Task', { pt: 'Dispara por tempo (intervalo/contador ou cron) e injeta uma mensagem fixa numa sequence ou proxy. Bom para jobs: “a cada 5 min, sincronize o estoque”.', en: 'Fires on a schedule (interval/count or cron) and injects a fixed message into a sequence or proxy. Good for jobs: “every 5 min, sync the inventory”.' }),
      ),
      h('h2', L({ pt: 'Como a API escolhe o resource', en: 'How the API picks a resource' })),
      P({
        pt: 'Cada resource tem métodos HTTP e <b>um</b> padrão de caminho: <code>uri-template</code> (com variáveis entre chaves) ou <code>url-mapping</code> (exato, prefixo <code>/*</code> ou extensão <code>*.pdf</code>). Teste abaixo — a API tem o contexto <code>/pedidos</code>.',
        en: 'Each resource has HTTP methods and <b>one</b> path pattern: <code>uri-template</code> (with variables in braces) or <code>url-mapping</code> (exact, prefix <code>/*</code> or extension <code>*.pdf</code>). Try it below — the API has the context <code>/pedidos</code>.',
      }),
    );

    const method = h('select', ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].map((m) => h('option', m)));
    const path = h('input', { type: 'text', value: '/pedidos/42', style: { flex: 1, minWidth: '220px' } });
    const rows = API.resources.map((r) => h('tr',
      h('td', h('code', r.methods.join(' '))),
      h('td', h('code', r.uriTemplate ? `uri-template="${r.uriTemplate}"` : `url-mapping="${r.urlMapping}"`)),
      h('td.small.muted'),
    ));
    const result = h('div.card', { style: { marginTop: '12px' } });

    function send() {
      const res = dispatch(API.context, API.resources, method.value, path.value.trim());
      rows.forEach((tr) => { tr.style.background = ''; tr.lastChild.textContent = ''; });
      if (res.error) {
        result.innerHTML = res.error === 'context'
          ? L({ pt: '<span class="tag bad">sem API</span> O caminho não começa com o contexto <code>/pedidos</code>: nenhuma API desta CApp atende. O MI responde com erro.', en: '<span class="tag bad">no API</span> The path does not start with the <code>/pedidos</code> context: no API in this CApp handles it. MI replies with an error.' })
          : L({ pt: '<span class="tag bad">sem resource</span> O contexto casou, mas nenhum resource aceita esse <b>método + caminho</b>. O MI responde com erro HTTP 4xx sem executar nenhuma sequence.', en: '<span class="tag bad">no resource</span> The context matched, but no resource accepts this <b>method + path</b>. MI replies with an HTTP 4xx error without running any sequence.' });
        return;
      }
      const idx = API.resources.indexOf(res.resource);
      rows[idx].style.background = 'color-mix(in srgb, var(--ok) 14%, transparent)';
      rows[idx].lastChild.textContent = '✓';
      const vars = [
        ...Object.entries(res.params.uri || {}).map(([k, v]) => [`get-property('uri.var.${k}')`, v]),
        ...Object.entries(res.params.query || {}).map(([k, v]) => [`get-property('query.param.${k}')`, v]),
      ];
      result.replaceChildren(
        h('div', h('span.tag.ok', 'match'), ' ', L({ pt: 'Resource', en: 'Resource' }), ` #${idx + 1}`),
        vars.length
          ? h('table.t', { style: { marginTop: '8px' } }, h('tbody', vars.map(([k, v]) => h('tr', h('td', h('code', k)), h('td', h('code', v))))))
          : h('p.small.muted', L({ pt: 'Nenhuma variável capturada.', en: 'No variables captured.' })),
      );
    }

    root.append(lab({ pt: 'Despachante de resources', en: 'Resource dispatcher' },
      h('div.row', method, path, h('button.btn.primary', { onclick: send }, L({ pt: 'Enviar', en: 'Send' }))),
      h('div.row.small', { style: { margin: '8px 0' } }, L({ pt: 'Exemplos:', en: 'Examples:' }),
        SAMPLES.map(([m, p]) => h('button.btn.small', { onclick: () => { method.value = m; path.value = p; send(); } }, `${m} ${p}`))),
      h('table.t.dispatch', h('thead', h('tr', h('th', L({ pt: 'Métodos', en: 'Methods' })), h('th', 'Pattern'), h('th', ''))), h('tbody', rows)),
      result,
    ));
    send();

    root.append(
      note({
        pt: 'Os valores capturados ficam no contexto da mensagem: <code>uri.var.*</code> para variáveis de caminho e <code>query.param.*</code> para a query (também acessível como <code>$url:nome</code> em XPath). No MI 4.4+ as novas <b>Synapse Expressions</b> (<code>${...}</code>) dão acesso a esses parâmetros com uma sintaxe mais simples.',
        en: 'Captured values live in the message context: <code>uri.var.*</code> for path variables and <code>query.param.*</code> for the query (also reachable as <code>$url:name</code> in XPath). In MI 4.4+ the new <b>Synapse Expressions</b> (<code>${...}</code>) reach these parameters with simpler syntax.',
      }),
      examTip({
        pt: 'Cuidado com afirmações do tipo “todo resource precisa de uri-template <i>e</i> url-mapping” — é um <b>ou</b> outro (ou nenhum, e aí casa com qualquer caminho do contexto). E uma API pode ser exposta também por um <b>HTTP Inbound Endpoint</b>, numa porta separada.',
        en: 'Watch out for statements like “every resource needs uri-template <i>and</i> url-mapping” — it is <b>one or</b> the other (or neither, which then matches any path under the context). An API can also be exposed through an <b>HTTP Inbound Endpoint</b> on a separate port.',
      }),
    );
  },
};

function trig(icon, title, text) {
  return h('div.card', h('div.row', h('span', { style: { fontSize: '22px' } }, icon), h('h3', { style: { margin: 0 } }, title)), h('p.small', { html: L(text) }));
}
