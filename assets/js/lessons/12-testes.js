import { h, L, P, lab, examTip, note } from '../ui.js';
import { createEngine, newMessage } from '../sim/engine.js';
import { evaluate } from '../sim/expr.js';

const SEQ = [
  { type: 'variable', name: 'vip', expression: '${payload.pedido.total >= 100}' },
  { type: 'call', endpoint: 'EstoqueEP' },
  { type: 'payloadFactory', template: '{"vip":${vars.vip},"entrega":"${payload.prazo}"}' },
  { type: 'respond' },
];

export default {
  id: 'testes',
  domain: 'testing',
  title: { pt: 'Testes unitários', en: 'Unit testing' },
  summary: { pt: 'Synapse unit test: casos de teste, mocks e asserções.', en: 'Synapse unit tests: test cases, mocks and assertions.' },
  render(root) {
    root.append(
      P({
        pt: 'O MI tem um framework de <b>testes unitários Synapse</b>. Cada <b>test suite</b> mira um artefato (API, sequence ou proxy) e contém <b>test cases</b>: uma entrada (payload, propriedades, método/recurso), <b>mock services</b> que substituem os endpoints reais e <b>asserções</b> sobre o resultado (<code>assertEquals</code>, <code>assertNotNull</code>) no payload ou em propriedades.',
        en: 'MI has a <b>Synapse unit test</b> framework. Each <b>test suite</b> targets one artifact (API, sequence or proxy) and holds <b>test cases</b>: an input (payload, properties, method/resource), <b>mock services</b> that stand in for real endpoints, and <b>assertions</b> on the result (<code>assertEquals</code>, <code>assertNotNull</code>) on the payload or properties.',
      }),
      P({
        pt: 'Os testes rodam pela extensão do VS Code ou no build Maven, contra um servidor de testes — ideal para CI. Abaixo, um runner de brinquedo com a mesma ideia:',
        en: 'Tests run from the VS Code extension or in the Maven build, against a test server — ideal for CI. Below is a toy runner with the same idea:',
      }),
    );

    const input = h('textarea', { spellcheck: 'false' });
    input.value = JSON.stringify({ pedido: { id: 1, total: 180 } }, null, 2);
    const mock = h('textarea', { spellcheck: 'false', style: { minHeight: '70px' } });
    mock.value = JSON.stringify({ prazo: '2 dias' }, null, 2);
    const asserts = [
      { expr: 'payload.vip', expected: 'true' },
      { expr: 'payload.entrega', expected: '2 dias' },
    ];
    const list = h('div');
    const result = h('div');
    function drawAsserts() {
      list.replaceChildren(...asserts.map((a, i) => h('div.row', { style: { margin: '4px 0' } },
        h('code', 'assertEquals('), h('input', { type: 'text', value: a.expr, oninput: (e) => (a.expr = e.target.value), style: { width: '170px' } }),
        h('code', ','), h('input', { type: 'text', value: a.expected, oninput: (e) => (a.expected = e.target.value), style: { width: '120px' } }), h('code', ')'),
        h('button.btn.small', { onclick: () => { asserts.splice(i, 1); drawAsserts(); } }, '✕'))),
        h('button.btn.small', { onclick: () => { asserts.push({ expr: 'payload.', expected: '' }); drawAsserts(); } }, '+ assert'));
    }
    drawAsserts();

    function runTests() {
      let payload; let mockBody;
      try { payload = JSON.parse(input.value); mockBody = JSON.parse(mock.value); } catch (e) { result.textContent = e.message; return; }
      const engine = createEngine({ endpoints: { EstoqueEP: () => ({ status: 200, payload: mockBody }) } });
      const { message } = engine.run(SEQ, newMessage({ payload }));
      const ctx = { payload: message.payload, vars: message.vars, headers: message.headers, props: message.props, params: {} };
      let pass = 0;
      const rows = asserts.map((a) => {
        let actual; let ok;
        try { actual = evaluate(a.expr, ctx); ok = String(actual) === a.expected; } catch (e) { actual = `✗ ${e.message}`; ok = false; }
        if (ok) pass++;
        return h('tr', h('td', ok ? h('span.tag.ok', 'PASS') : h('span.tag.bad', 'FAIL')), h('td.mono', a.expr), h('td.mono', a.expected), h('td.mono', String(actual)));
      });
      result.replaceChildren(
        h('div.row', { style: { margin: '8px 0' } }, h('b', `${pass}/${asserts.length}`), L({ pt: ' asserções passaram', en: ' assertions passed' })),
        h('table.t', h('thead', h('tr', h('th', ''), h('th', 'actual ←'), h('th', 'expected'), h('th', 'actual'))), h('tbody', rows)),
        h('details', h('summary.small', L({ pt: 'Payload final', en: 'Final payload' })), h('pre', JSON.stringify(message.payload, null, 2))),
      );
    }

    root.append(lab({ pt: 'Test runner', en: 'Test runner' },
      h('div.grid.g2', { style: { alignItems: 'start' } },
        h('div', h('div.branch-label', 'Test case — input payload'), input,
          h('div.branch-label', { style: { marginTop: '8px' } }, 'Mock service — EstoqueEP (200)'), mock),
        h('div', h('div.branch-label', L({ pt: 'Sequence sob teste', en: 'Sequence under test' })),
          h('pre.small', 'variable vip = ${payload.pedido.total >= 100}\ncall EstoqueEP   ← mock\npayloadFactory {"vip":${vars.vip},"entrega":"${payload.prazo}"}\nrespond'),
          h('div.branch-label', { style: { marginTop: '8px' } }, 'Assertions'), list)),
      h('div.row', { style: { marginTop: '10px' } }, h('button.btn.primary', { onclick: runTests }, L({ pt: '▶ Rodar testes', en: '▶ Run tests' })),
        h('span.small.muted', L({ pt: 'Dica: mude o total para 50 e rode de novo.', en: 'Tip: change total to 50 and run again.' }))),
      result,
    ));
    runTests();

    root.append(
      h('pre', `<unit-test>
  <artifacts>
    <test-artifact><artifact>src/main/wso2mi/artifacts/apis/PedidosAPI.xml</artifact></test-artifact>
  </artifacts>
  <test-cases>
    <test-case name="pedidoVip">
      <input>
        <request-path>/</request-path>
        <request-method>POST</request-method>
        <payload><![CDATA[{"pedido":{"id":1,"total":180}}]]></payload>
      </input>
      <assertions>
        <assertEquals>
          <actual>$body</actual>
          <expected><![CDATA[{"vip":true,"entrega":"2 dias"}]]></expected>
          <message>VIP deve ser true</message>
        </assertEquals>
      </assertions>
    </test-case>
  </test-cases>
  <mock-services><mock-service>EstoqueMock</mock-service></mock-services>
</unit-test>`),
      note({ pt: 'Estrutura simplificada para estudo; gere a sua pelo assistente de testes da extensão do VS Code.', en: 'Simplified structure for study; generate yours with the VS Code extension’s test wizard.' }),
      note({ pt: 'Novidade do 4.6 nas notas de versão: <b>cobertura de testes</b> para artefatos Synapse, ou seja, o relatório mostra quais mediators os seus testes realmente executaram. Como a prova usa o 4.6, vale ler essa parte da documentação.', en: 'New in 4.6 per the release notes: <b>test coverage</b> for Synapse artifacts, meaning the report shows which mediators your tests actually executed. Since the exam uses 4.6, it is worth reading that part of the docs.' }),
      examTip({
        pt: 'Saiba os três blocos: <b>input</b> do caso de teste, <b>mock services</b> (no lugar dos endpoints, com porta, contexto, recursos e resposta) e <b>assertions</b> (<code>assertEquals</code>/<code>assertNotNull</code> sobre <code>$body</code>, propriedades, etc.).',
        en: 'Know the three blocks: the test case <b>input</b>, <b>mock services</b> (standing in for endpoints, with port, context, resources and response) and <b>assertions</b> (<code>assertEquals</code>/<code>assertNotNull</code> on <code>$body</code>, properties, etc.).',
      }),
    );
  },
};
