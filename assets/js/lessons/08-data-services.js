import { h, L, P, lab, examTip, note } from '../ui.js';

const SEED = [
  { id: 1, nome: 'Clínica Sorriso', cidade: 'Goiânia', plano: 'pro' },
  { id: 2, nome: 'Imobiliária Lar', cidade: 'Anápolis', plano: 'basic' },
  { id: 3, nome: 'Escola Saber', cidade: 'Goiânia', plano: 'basic' },
  { id: 4, nome: 'Ótica Visão', cidade: 'Brasília', plano: 'pro' },
];

const QUERIES = {
  porCidade: { method: 'GET', path: '/clientes?cidade={cidade}', sql: 'SELECT id, nome, plano FROM clientes WHERE cidade = :cidade', params: ['cidade'], kind: 'read',
    exec: (rows, p) => rows.filter((r) => r.cidade.toLowerCase() === (p.cidade || '').toLowerCase()).map(({ id, nome, plano }) => ({ id, nome, plano })) },
  porId: { method: 'GET', path: '/clientes/{id}', sql: 'SELECT * FROM clientes WHERE id = :id', params: ['id'], kind: 'read',
    exec: (rows, p) => rows.filter((r) => String(r.id) === String(p.id)) },
  inserir: { method: 'POST', path: '/clientes', sql: 'INSERT INTO clientes (nome, cidade, plano) VALUES (:nome, :cidade, :plano)', params: ['nome', 'cidade', 'plano'], kind: 'write',
    exec: (rows, p) => { const id = Math.max(...rows.map((r) => r.id)) + 1; rows.push({ id, nome: p.nome, cidade: p.cidade, plano: p.plano }); return []; } },
};

function toXml(list) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return ['<Clientes xmlns="http://ws.wso2.org/dataservice">', ...list.flatMap((r) => ['  <Cliente>', ...Object.entries(r).map(([k, v]) => `    <${k}>${esc(v)}</${k}>`), '  </Cliente>']), '</Clientes>'].join('\n');
}

export default {
  id: 'data-services',
  domain: 'data',
  title: { pt: 'Data Services', en: 'Data Services' },
  summary: { pt: 'Transforme um banco ou CSV numa API sem escrever código.', en: 'Turn a database or CSV into an API without writing code.' },
  render(root) {
    root.append(
      P({
        pt: 'Um <b>data service</b> expõe dados como serviço. Você declara três coisas num arquivo <code>.dbs</code>: o <b>datasource</b> (onde estão os dados), as <b>queries</b> (SQL com parâmetros e o mapeamento do resultado) e como chamá-las — <b>operations</b> (SOAP, o padrão) e/ou <b>resources</b> REST, que respondem em XML ou JSON.',
        en: 'A <b>data service</b> exposes data as a service. You declare three things in a <code>.dbs</code> file: the <b>datasource</b> (where the data lives), the <b>queries</b> (SQL with parameters and result mapping) and how to call them — <b>operations</b> (SOAP, the default) and/or REST <b>resources</b>, which answer in XML or JSON.',
      }),
    );

    let rows = SEED.map((r) => ({ ...r }));
    let ds = 'rdbms';
    let fmt = 'json';
    let q = 'porCidade';
    const dsBtns = h('div.row');
    const qBtns = h('div.row');
    const fmtBtns = h('div.row');
    const sql = h('pre');
    const inputs = h('div.row');
    const table = h('div');
    const out = h('pre');
    const req = h('div.mono.small');

    function pills(container, items, cur, set) {
      container.replaceChildren(...items.map(([v, label]) => h('button.pill', { 'aria-pressed': v === cur, onclick: () => { set(v); draw(); } }, label)));
    }
    function draw() {
      pills(dsBtns, [['rdbms', 'RDBMS (MySQL/Postgres…)'], ['csv', 'CSV']], ds, (v) => (ds = v));
      pills(qBtns, Object.entries(QUERIES).map(([k, v]) => [k, `${v.method} ${v.path}`]), q, (v) => (q = v));
      pills(fmtBtns, [['json', 'Accept: application/json'], ['xml', 'Accept: application/xml']], fmt, (v) => (fmt = v));
      const Q = QUERIES[q];
      sql.textContent = Q.sql;
      const defaults = { cidade: 'Goiânia', id: '3', nome: 'Pet Shop Amigo', plano: 'basic' };
      inputs.replaceChildren(...Q.params.map((p) => h('label.ctl', `:${p}`, h('input', { type: 'text', 'data-p': p, value: defaults[p] }))),
        h('button.btn.primary', { onclick: exec, style: { alignSelf: 'end' } }, L({ pt: 'Chamar', en: 'Call' })));
      table.replaceChildren(h('table.t', h('thead', h('tr', ['id', 'nome', 'cidade', 'plano'].map((c) => h('th', c)))),
        h('tbody', rows.map((r) => h('tr', ['id', 'nome', 'cidade', 'plano'].map((c) => h('td', String(r[c]))))))));
      out.textContent = '';
      req.textContent = '';
    }
    function exec() {
      const Q = QUERIES[q];
      const p = Object.fromEntries([...inputs.querySelectorAll('input')].map((i) => [i.dataset.p, i.value]));
      req.textContent = `${Q.method} http://localhost:8290/services/ClientesDS${Q.path.replace(/\{(\w+)\}/g, (_, k) => encodeURIComponent(p[k] ?? ''))}`;
      if (Q.kind === 'write' && ds === 'csv') {
        out.textContent = L({ pt: '✗ Erro: datasources CSV são somente leitura. O MI não insere, atualiza nem apaga linhas num CSV.', en: '✗ Error: CSV datasources are read-only. MI does not insert, update or delete rows in a CSV.' });
        return;
      }
      const res = Q.exec(rows, p);
      if (Q.kind === 'write') { out.textContent = L({ pt: '202 Accepted — linha inserida (veja a tabela).', en: '202 Accepted — row inserted (see the table).' }); const keep = out.textContent; draw(); out.textContent = keep; table.querySelector('tbody tr:last-child')?.classList.add('row-new'); return; }
      out.textContent = fmt === 'json' ? JSON.stringify({ Clientes: { Cliente: res } }, null, 2) : toXml(res);
    }
    draw();

    root.append(lab({ pt: 'Seu primeiro data service', en: 'Your first data service' },
      h('div.branch-label', 'Datasource'), dsBtns,
      h('div.branch-label', { style: { marginTop: '10px' } }, 'Resource → Query'), qBtns, sql, inputs,
      h('div.branch-label', { style: { marginTop: '10px' } }, L({ pt: 'Formato da resposta', en: 'Response format' })), fmtBtns,
      h('div.grid.g2', { style: { marginTop: '12px', alignItems: 'start' } }, table, h('div', req, out)),
    ));

    root.append(
      h('pre', `<data name="ClientesDS" transports="http https">
  <config id="clientesDB">
    <property name="driverClassName">com.mysql.cj.jdbc.Driver</property>
    <property name="url">jdbc:mysql://db:3306/crm</property>
    <property name="username">app</property>
    <property name="password">\${env.DB_PASS}</property>
  </config>
  <query id="porCidade" useConfig="clientesDB">
    <sql>SELECT id, nome, plano FROM clientes WHERE cidade = :cidade</sql>
    <param name="cidade" sqlType="STRING"/>
    <result element="Clientes" rowName="Cliente" outputType="json|xml">…</result>
  </query>
  <resource method="GET" path="clientes">
    <call-query href="porCidade"><with-param name="cidade" query-param="cidade"/></call-query>
  </resource>
</data>`),
      note({ pt: 'XML simplificado para estudo; os nomes de elementos e atributos seguem o formato <code>.dbs</code>, mas confira os detalhes no editor do VS Code.', en: 'Simplified XML for study; element and attribute names follow the <code>.dbs</code> format, but check the details in the VS Code editor.' }),
      h('h2', L({ pt: 'O que mais saber', en: 'What else to know' })),
      h('ul',
        li({ pt: '<b>Tipos de datasource:</b> RDBMS (via JDBC — o driver .jar vai em <code>&lt;MI_HOME&gt;/lib</code>), CSV, Carbon datasource (definido no servidor e reutilizável) e <b>datasource customizado</b> (uma classe Java sua), que é a forma de estender o suporte para outras fontes.', en: '<b>Datasource types:</b> RDBMS (via JDBC — the driver .jar goes into <code>&lt;MI_HOME&gt;/lib</code>), CSV, Carbon datasource (defined on the server and reusable) and a <b>custom datasource</b> (your own Java class), which is how you extend support to other sources.' }),
        li({ pt: '<b>CSV é somente leitura.</b>', en: '<b>CSV is read-only.</b>' }),
        li({ pt: '<b>OData:</b> habilitar OData num data service RESTful gera operações CRUD automaticamente.', en: '<b>OData:</b> enabling OData on a RESTful data service generates CRUD operations automatically.' }),
        li({ pt: '<b>Batch requests</b> e <b>request box</b>: executar várias operações numa só chamada, com comportamento transacional.', en: '<b>Batch requests</b> and <b>request box</b>: run several operations in one call, with transactional behavior.' }),
        li({ pt: '<b>Nested queries</b>: o resultado de uma query alimenta outra (ex.: cliente + pedidos).', en: '<b>Nested queries</b>: one query’s result feeds another (e.g. customer + orders).' }),
        li({ pt: 'Data services podem ser chamados de dentro de uma sequence pelo mediator <b>Data Service Call</b> — integração de dados + mediação no mesmo runtime.', en: 'Data services can be called from inside a sequence with the <b>Data Service Call</b> mediator — data integration and mediation in the same runtime.' }),
        li({ pt: 'Outras fontes além de RDBMS e CSV aparecem na documentação do 4.6, como planilhas Excel (XLS/XLSX) e MongoDB. Cada uma tem limites diferentes: o CSV, por exemplo, é só de leitura, e o OData só funciona com RDBMS.', en: 'Sources beyond RDBMS and CSV appear in the 4.6 docs, such as Excel spreadsheets (XLS/XLSX) and MongoDB. Each has different limits: CSV, for example, is read-only, and OData only works with RDBMS.' }),
      ),
      h('h2', L({ pt: 'Banco direto na mediação: DBLookup e DBReport', en: 'Database straight from mediation: DBLookup and DBReport' })),
      P({
        pt: 'Quando você só precisa de uma consulta ou uma gravação simples no meio de um fluxo, não precisa criar um data service. O <b>DBLookup</b> faz um SELECT e guarda o resultado em propriedades (ex.: enriquecer o pedido com o nome do cliente). O <b>DBReport</b> grava no banco (ex.: uma linha de auditoria). Os dois usam um datasource (por nome do pool, definido no <code>deployment.toml</code>) ou uma conexão própria.',
        en: 'When you only need a simple query or write in the middle of a flow, you do not need a data service. <b>DBLookup</b> runs a SELECT and stores the result in properties (e.g. enrich an order with the customer name). <b>DBReport</b> writes to the database (e.g. an audit row). Both use a datasource (by pool name, defined in <code>deployment.toml</code>) or their own connection.',
      }),
      h('pre', `<dblookup>
  <connection><pool><dsName>crmDB</dsName></pool></connection>
  <statement>
    <sql>SELECT nome FROM clientes WHERE id = ?</sql>
    <parameter expression="$ctx:clienteId" type="INTEGER"/>
    <result name="nomeCliente" column="nome"/>
  </statement>
</dblookup>`),
      note({ pt: 'Regra prática: consulta/gravação pontual dentro de um fluxo → DBLookup/DBReport. Expor dados como API reutilizável, com várias queries → Data Service.', en: 'Rule of thumb: a one-off query/write inside a flow → DBLookup/DBReport. Exposing data as a reusable API with several queries → Data Service.' }),
      examTip({
        pt: 'A questão de amostra oficial desse domínio pergunta qual afirmação sobre tipos de datasource é verdadeira. Lembre: CSV não tem escrita, e o suporte a outras fontes se estende com datasources customizados.',
        en: 'The official sample question for this domain asks which statement about datasource types is true. Remember: CSV has no writes, and support for other sources is extended with custom datasources.',
      }),
    );
  },
};

function li(o) { return h('li', { html: L(o) }); }
