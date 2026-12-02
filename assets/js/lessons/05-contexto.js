import { h, L, P, lab, examTip, note } from '../ui.js';

// Representação XML que o MI usa internamente para JSON (raiz <jsonObject>, arrays com <?xml-multiple?>).
export function jsonToMiXml(value) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const out = [];
  const pad = (d) => '  '.repeat(d);
  const field = (k, v, d) => {
    if (Array.isArray(v)) {
      out.push(`${pad(d)}<?xml-multiple ${k}?>`);
      v.forEach((item) => field(k, item, d));
    } else if (v !== null && typeof v === 'object') {
      out.push(`${pad(d)}<${k}>`);
      Object.entries(v).forEach(([kk, vv]) => field(kk, vv, d + 1));
      out.push(`${pad(d)}</${k}>`);
    } else if (v === null) {
      out.push(`${pad(d)}<${k}/>`);
    } else {
      out.push(`${pad(d)}<${k}>${esc(v)}</${k}>`);
    }
  };
  if (Array.isArray(value)) {
    out.push('<jsonArray>');
    out.push('  <?xml-multiple jsonElement?>');
    value.forEach((v) => field('jsonElement', v, 1));
    out.push('</jsonArray>');
  } else {
    out.push('<jsonObject>');
    Object.entries(value || {}).forEach(([k, v]) => field(k, v, 1));
    out.push('</jsonObject>');
  }
  return out.join('\n');
}

const QUIZ = [
  { q: { pt: 'Você quer mandar o cabeçalho HTTP <code>X-Correlation-Id</code> para o backend.', en: 'You want to send the <code>X-Correlation-Id</code> HTTP header to the backend.' }, a: 'transport' },
  { q: { pt: 'Você quer que a resposta ao cliente saia com status 404.', en: 'You want the response to the client to have status 404.' }, a: 'axis2', why: { pt: '<code>HTTP_SC</code> no escopo axis2.', en: '<code>HTTP_SC</code> in axis2 scope.' } },
  { q: { pt: 'Você só quer guardar o ID do cliente para usar três mediators depois.', en: 'You just want to keep the customer ID to use three mediators later.' }, a: 'variable', why: { pt: 'No MI 4.4+ o Variable mediator é o jeito recomendado; antes, Property no escopo default.', en: 'In MI 4.4+ the Variable mediator is the recommended way; before that, Property in default scope.' } },
  { q: { pt: 'Você quer converter a resposta para XML antes de devolver (mudar o formatter).', en: 'You want to convert the response to XML before returning (change the formatter).' }, a: 'axis2', why: { pt: '<code>messageType</code> no escopo axis2 escolhe o message formatter.', en: '<code>messageType</code> in axis2 scope selects the message formatter.' } },
  { q: { pt: 'Você precisa remover um sufixo de URL que o MI anexaria ao endpoint.', en: 'You need to remove a URL suffix MI would append to the endpoint.' }, a: 'axis2', why: { pt: '<code>REST_URL_POSTFIX</code> (axis2), com action="remove".', en: '<code>REST_URL_POSTFIX</code> (axis2), with action="remove".' } },
];

export default {
  id: 'contexto',
  domain: 'mediating',
  title: { pt: 'Contexto da mensagem e escopos', en: 'Message context and scopes' },
  summary: { pt: 'Payload, variáveis, propriedades e como o MI enxerga JSON.', en: 'Payload, variables, properties and how MI sees JSON.' },
  render(root) {
    root.append(
      P({
        pt: 'Toda mensagem no MI viaja dentro de um <b>MessageContext</b>. Pense numa caixa com quatro gavetas: o <b>payload</b> (corpo), os <b>cabeçalhos</b> de transporte, as <b>variáveis</b> que você cria e as <b>propriedades</b>, que também servem como “botões de controle” do próprio MI.',
        en: 'Every MI message travels inside a <b>MessageContext</b>. Picture a box with four drawers: the <b>payload</b> (body), the transport <b>headers</b>, the <b>variables</b> you create, and the <b>properties</b>, which also act as MI’s own “control knobs”.',
      }),
      h('table.t', h('thead', h('tr', h('th', L({ pt: 'Escopo', en: 'Scope' })), h('th', L({ pt: 'Para que serve', en: 'What it is for' })), h('th', L({ pt: 'Exemplos', en: 'Examples' })))),
        h('tbody', [
          ['default (synapse)', { pt: 'Propriedades da mediação, visíveis em todo o fluxo daquela mensagem.', en: 'Mediation properties, visible across that message’s flow.' }, 'ERROR_MESSAGE, OUT_ONLY, FORCE_ERROR_ON_SOAP_FAULT'],
          ['transport', { pt: 'Vira <b>cabeçalho</b> do transporte (HTTP, JMS…).', en: 'Becomes a transport <b>header</b> (HTTP, JMS…).' }, 'Content-Type, Authorization, X-*'],
          ['axis2', { pt: 'Controle da camada Axis2/transporte: status, formatter, URL.', en: 'Axis2/transport layer control: status, formatter, URL.' }, 'HTTP_SC, messageType, REST_URL_POSTFIX, NO_ENTITY_BODY'],
          ['axis2-client / operation', { pt: 'Casos mais específicos (opções do cliente, propriedades compartilhadas entre ramos de split).', en: 'More specific cases (client options, properties shared across split branches).' }, 'operation: usado com Aggregate'],
          ['vars (MI 4.4+)', { pt: 'Variáveis tipadas do Variable mediator; o jeito novo de guardar dados intermediários.', en: 'Typed variables from the Variable mediator; the new way to hold intermediate data.' }, '${vars.total}'],
        ].map(([a, b, c]) => h('tr', h('td', h('code', a)), h('td', { html: L(b) }), h('td.small.muted', L(c)))))),
    );

    // mini-jogo de escopos
    const quizBox = h('div');
    QUIZ.forEach((item) => {
      const fb = h('div.small', { style: { minHeight: '22px', marginTop: '4px' } });
      const btns = ['default', 'transport', 'axis2', 'variable'].map((s) => h('button.btn.small', { onclick: (e) => {
        const ok = s === item.a;
        [...e.target.parentNode.children].forEach((b) => (b.style.borderColor = ''));
        e.target.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)';
        fb.innerHTML = (ok ? '✅ ' : '❌ ') + (ok ? L({ pt: 'Isso!', en: 'Right!' }) : L({ pt: `Resposta: <b>${item.a}</b>.`, en: `Answer: <b>${item.a}</b>.` })) + (item.why ? ' ' + L(item.why) : '');
      } }, s === 'variable' ? 'Variable' : s));
      quizBox.append(h('div.card', { style: { margin: '8px 0' } }, h('div', { html: L(item.q) }), h('div.row', { style: { marginTop: '8px' } }, btns), fb));
    });
    root.append(lab({ pt: 'Qual escopo usar?', en: 'Which scope?' }, quizBox));

    root.append(
      h('h2', L({ pt: 'Como o MI enxerga um JSON', en: 'How MI sees JSON' })),
      P({
        pt: 'Por baixo, o Synapse trabalha com um modelo XML (SOAP envelope). Quando chega um JSON, o MI pode mantê-lo como stream JSON; mas se algum mediator usar XPath ou um recurso XML, ele cria uma <b>representação XML</b> do JSON. Arrays ganham a instrução <code>&lt;?xml-multiple?&gt;</code> para que a conversão de volta gere um array. Digite um JSON:',
        en: 'Underneath, Synapse works with an XML model (SOAP envelope). When JSON arrives, MI can keep it as a JSON stream; but if a mediator uses XPath or an XML feature, MI builds an <b>XML representation</b> of the JSON. Arrays get the <code>&lt;?xml-multiple?&gt;</code> instruction so that converting back yields an array. Type some JSON:',
      }),
    );
    const input = h('textarea', { spellcheck: 'false' });
    input.value = JSON.stringify({ pedido: { id: 7, itens: [{ sku: 'A' }, { sku: 'B' }] }, pago: true }, null, 2);
    const outXml = h('pre');
    const conv = () => { try { outXml.textContent = jsonToMiXml(JSON.parse(input.value)); } catch (e) { outXml.textContent = `JSON inválido / invalid: ${e.message}`; } };
    input.addEventListener('input', conv);
    conv();
    root.append(lab({ pt: 'JSON → XML interno', en: 'JSON → internal XML' }, h('div.grid.g2', input, outXml)));

    root.append(
      note({
        pt: 'Por isso prefira <b>JSONPath / Synapse Expressions</b> em payloads JSON: evitam a conversão para XML e são mais rápidas. O mesmo vale para <code>messageType</code>: definir <code>application/xml</code> antes de responder faz o MI serializar o payload como XML.',
        en: 'That is why you should prefer <b>JSONPath / Synapse Expressions</b> on JSON payloads: they avoid the XML conversion and are faster. Same for <code>messageType</code>: setting <code>application/xml</code> before responding makes MI serialize the payload as XML.',
      }),
      examTip({
        pt: 'Saiba de cor o trio: <b>transport</b> = cabeçalhos; <b>axis2</b> = <code>HTTP_SC</code>, <code>messageType</code>, <code>REST_URL_POSTFIX</code>; <b>default</b> = propriedades de mediação. Mediação vale 20% da prova e escopo de propriedade é base para quase tudo nela.',
        en: 'Know the trio by heart: <b>transport</b> = headers; <b>axis2</b> = <code>HTTP_SC</code>, <code>messageType</code>, <code>REST_URL_POSTFIX</code>; <b>default</b> = mediation properties. Mediation is 20% of the exam and property scope underpins most of it.',
      }),
    );
  },
};
