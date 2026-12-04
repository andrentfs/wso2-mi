import { h, L, P, lab, examTip, note } from '../ui.js';

export default {
  id: 'observabilidade',
  domain: 'observability',
  title: { pt: 'Observabilidade e troubleshooting', en: 'Observability and troubleshooting' },
  summary: { pt: 'Logs, wire logs, correlation logs, métricas, tracing e ICP.', en: 'Logs, wire logs, correlation logs, metrics, tracing and ICP.' },
  render(root) {
    root.append(P({
      pt: 'Integração quebra no meio do caminho — e o meio do caminho é o MI. Saber <b>o que entrou</b>, <b>o que saiu</b> e <b>quanto demorou</b> é o que separa achar o problema em 5 minutos ou em 5 horas.',
      en: 'Integrations break in the middle — and the middle is MI. Knowing <b>what came in</b>, <b>what went out</b> and <b>how long it took</b> is the difference between finding the issue in 5 minutes or in 5 hours.',
    }));

    const opts = { wire: false, corr: false, level: 'INFO' };
    const out = h('div.logbox', { style: { maxHeight: '320px' } });
    const toggles = h('div.row');
    function tg(key, label) {
      return h('button.pill', { 'aria-pressed': String(opts[key]), onclick: (e) => { opts[key] = !opts[key]; e.target.setAttribute('aria-pressed', String(opts[key])); } }, label);
    }
    const level = h('select', { onchange: (e) => { opts.level = e.target.value; } }, ['ERROR', 'WARN', 'INFO', 'DEBUG'].map((l) => h('option', { selected: l === 'INFO' }, l)));
    toggles.append(tg('wire', 'Wire logs'), tg('corr', 'Correlation logs'), h('label.ctl', { style: { display: 'flex', gap: '6px', alignItems: 'center' } }, 'API logger', level));
    const rank = { ERROR: 0, WARN: 1, INFO: 2, DEBUG: 3 };
    let n = 0;

    function send(fail) {
      n++;
      const id = `c0ffee${String(n).padStart(2, '0')}-7a1b`;
      const ts = (ms) => `2026-12-02 11:${String(10 + n).padStart(2, '0')}:0${Math.min(9, Math.floor(ms / 100))},${String(ms % 1000).padStart(3, '0')}`;
      const lines = [];
      const add = (lvl, cat, text, cls) => lines.push([lvl, cat, text, cls]);
      if (opts.wire) {
        add('DEBUG', 'wire', 'HTTP-Listener I/O dispatcher-1 >> "POST /pedidos HTTP/1.1[\\r][\\n]"', 'wire');
        add('DEBUG', 'wire', 'HTTP-Listener I/O dispatcher-1 >> "Content-Type: application/json[\\r][\\n]"', 'wire');
        add('DEBUG', 'wire', 'HTTP-Listener I/O dispatcher-1 >> "{"cliente":"Ana","total":150}"', 'wire');
      }
      if (rank[opts.level] >= 2) add('INFO', 'API_LOG PedidosAPI', 'Pedido recebido de Ana');
      if (rank[opts.level] >= 3) add('DEBUG', 'API_LOG PedidosAPI', 'vars.vip = true; header X-Prioridade=alta');
      if (opts.wire) add('DEBUG', 'wire', 'HTTP-Sender I/O dispatcher-2 << "POST /reservas HTTP/1.1[\\r][\\n]"', 'wire');
      if (opts.corr) add('INFO', 'correlation', `${id} | HTTP | estoque:8080 | BACKEND LATENCY | ${fail ? 30000 : 182} ms`);
      if (fail) {
        add('WARN', 'TimeoutHandler', 'Expiring message ID : urn:uuid:… ; dropping message after GLOBAL_TIMEOUT of 30 seconds');
        add('ERROR', 'PedidosAPI', 'ERROR_CODE = 101504, ERROR_MESSAGE = Error connecting to the back end');
      } else if (opts.wire) {
        add('DEBUG', 'wire', 'HTTP-Sender I/O dispatcher-2 >> "HTTP/1.1 200 OK[\\r][\\n]"', 'wire');
      }
      if (opts.wire) add('DEBUG', 'wire', `HTTP-Listener I/O dispatcher-1 << "HTTP/1.1 ${fail ? 503 : 200}[\\r][\\n]"`, 'wire');
      if (opts.corr) add('INFO', 'correlation', `${id} | HTTP | /pedidos | ROUND-TRIP LATENCY | ${fail ? 30041 : 207} ms`);
      lines.forEach(([lvl, cat, text, cls], i) => out.append(h('div', h('span.muted', `[${ts(i * 37)}] `), h('span', { class: cls === 'wire' ? 'wire' : `lv-${lvl}` }, `${lvl.padEnd(5)} {${cat}} `), text)));
      out.append(h('div.muted', '—'));
      out.scrollTop = out.scrollHeight;
    }

    root.append(lab({ pt: 'Console do MI', en: 'MI console' }, toggles,
      h('div.row', { style: { margin: '10px 0' } },
        h('button.btn.primary', { onclick: () => send(false) }, L({ pt: 'Requisição OK', en: 'OK request' })),
        h('button.btn', { onclick: () => send(true) }, L({ pt: 'Requisição com backend travado', en: 'Request with stuck backend' })),
        h('button.btn', { onclick: () => out.replaceChildren() }, L({ pt: 'Limpar', en: 'Clear' }))),
      out,
      h('p.small.muted', { html: L({ pt: 'Nos wire logs, <code>&gt;&gt;</code> = bytes <b>entrando</b> no MI e <code>&lt;&lt;</code> = bytes <b>saindo</b> do MI. “HTTP-Listener” é o lado do cliente; “HTTP-Sender” é o lado do backend.', en: 'In wire logs, <code>&gt;&gt;</code> = bytes <b>coming into</b> MI and <code>&lt;&lt;</code> = bytes <b>going out</b> of MI. “HTTP-Listener” is the client side; “HTTP-Sender” is the backend side.' }) }),
    ));

    root.append(
      h('h2', L({ pt: 'O mapa da observabilidade', en: 'The observability map' })),
      h('table.t', h('tbody', [
        [{ pt: 'Logs', en: 'Logs' }, { pt: 'Configurados no <code>log4j2.properties</code> (<code>&lt;MI_HOME&gt;/conf</code>), que é recarregado sem reiniciar. Arquivos em <code>repository/logs</code> (ex.: <code>wso2carbon.log</code>, <code>wso2error.log</code>). Dá para ter logs por API/proxy.', en: 'Configured in <code>log4j2.properties</code> (<code>&lt;MI_HOME&gt;/conf</code>), which reloads without a restart. Files in <code>repository/logs</code> (e.g. <code>wso2carbon.log</code>, <code>wso2error.log</code>). Per-API/proxy logs are possible.' }],
        [{ pt: 'Wire logs', en: 'Wire logs' }, { pt: 'Bytes HTTP crus. Ligue o logger <code>synapse-transport-http-wire</code> em DEBUG. Em tempo de execução: pela <b>ICP</b> ou pelo <b>CLI</b> (<code>mi</code>), que usam a Management API. <b>Desligue em produção</b>: custa desempenho e expõe dados.', en: 'Raw HTTP bytes. Set the <code>synapse-transport-http-wire</code> logger to DEBUG. At runtime: through <b>ICP</b> or the <b>CLI</b> (<code>mi</code>), which use the Management API. <b>Turn off in production</b>: it costs performance and exposes data.' }],
        [{ pt: 'Correlation logs', en: 'Correlation logs' }, { pt: 'Um ID por requisição e o tempo de cada etapa (latência do backend, ida e volta). Ative com <code>-DenableCorrelationLogs=true</code> (ou em tempo de execução pela Management API).', en: 'One ID per request and the time of each hop (backend latency, round trip). Enable with <code>-DenableCorrelationLogs=true</code> (or at runtime through the Management API).' }],
        [{ pt: 'Métricas', en: 'Metrics' }, { pt: 'Endpoint Prometheus (ative o handler de métricas e a flag <code>-DenablePrometheusApi=true</code>) + painéis Grafana.', en: 'Prometheus endpoint (enable the metrics handler and the <code>-DenablePrometheusApi=true</code> flag) + Grafana dashboards.' }],
        [{ pt: 'Tracing', en: 'Tracing' }, { pt: 'OpenTelemetry (Jaeger, Zipkin…) para ver o caminho de uma mensagem entre sistemas, configurado no <code>deployment.toml</code>. Novidade do 4.6 nas notas de versão: <b>filtrar spans por mediator</b>, para não gerar um span para cada passo.', en: 'OpenTelemetry (Jaeger, Zipkin…) to see a message’s path across systems, configured in <code>deployment.toml</code>. New in 4.6 per the release notes: <b>filtering spans per mediator</b>, so you do not get one span for every step.' }],
        [{ pt: 'Health checks', en: 'Health checks' }, { pt: '<code>http://localhost:9201/healthz</code> (readiness): só responde “ready” quando <b>todas as CApps</b> subiram sem erro; se alguma falhar, lista as CApps com defeito. <code>http://localhost:9201/liveness</code>: “ready” assim que o servidor inicia. A porta é 9191 + offset (padrão 10). Para HTTPS, ative <code>[readiness_probe]</code>/<code>[liveness_probe]</code> com <code>protocols = "http https"</code> no <code>deployment.toml</code> e use a porta 9164.', en: '<code>http://localhost:9201/healthz</code> (readiness): answers “ready” only when <b>every CApp</b> deployed without errors; if one fails, it lists the faulty CApps. <code>http://localhost:9201/liveness</code>: “ready” as soon as the server starts. The port is 9191 + offset (default 10). For HTTPS, enable <code>[readiness_probe]</code>/<code>[liveness_probe]</code> with <code>protocols = "http https"</code> in <code>deployment.toml</code> and use port 9164.' }],
        [{ pt: 'ID do mediator nos logs (4.6)', en: 'Mediator ID in logs (4.6)' }, { pt: 'Os logs de execução podem trazer o ID do mediator, ligando cada linha ao ponto exato do fluxo.', en: 'Runtime logs can include the mediator ID, tying each line to the exact point in the flow.' }],
        [{ pt: 'Log mediator', en: 'Log mediator' }, { pt: 'Níveis <code>simple</code>, <code>headers</code>, <code>full</code> e <code>custom</code>, e categorias INFO/DEBUG/WARN/ERROR. Use um correlation ID (ex.: <code>MessageID</code>) para ligar as linhas de uma mesma requisição.', en: 'Levels <code>simple</code>, <code>headers</code>, <code>full</code> and <code>custom</code>, and INFO/DEBUG/WARN/ERROR categories. Use a correlation ID (e.g. <code>MessageID</code>) to tie together the lines of one request.' }],
        [{ pt: 'ICP', en: 'ICP' }, { pt: '<b>Integration Control Plane</b>: painel central que mostra os nós MI, artefatos implantados, ativa/desativa artefatos e muda níveis de log. Substituiu o antigo MI Dashboard.', en: '<b>Integration Control Plane</b>: central dashboard showing MI nodes, deployed artifacts, activating/deactivating artifacts and changing log levels. It replaced the old MI Dashboard.' }],
        [{ pt: 'Management API + CLI', en: 'Management API + CLI' }, { pt: 'API HTTPS na porta 9164. O CLI <code>mi</code> conversa com ela: listar APIs, ver logs, mudar log level, ativar/desativar proxies e message processors. No 4.6 também ativa, desativa e dispara <b>scheduled tasks</b> e liga ou desliga estatísticas em tempo de execução.', en: 'HTTPS API on port 9164. The <code>mi</code> CLI talks to it: list APIs, read logs, change log levels, activate/deactivate proxies and message processors. In 4.6 it also enables, disables and triggers <b>scheduled tasks</b> and turns statistics on or off at runtime.' }],
      ].map(([a, b]) => h('tr', h('td', h('b', L(a))), h('td', { html: L(b) })))),
      ),
      note({ pt: 'O texto das linhas de log neste console é ilustrativo: o formato real depende do <code>log4j2.properties</code> e da versão.', en: 'Log line text in this console is illustrative: the real format depends on <code>log4j2.properties</code> and the version.' }),
      examTip({
        pt: 'Pegadinha comum: mudanças no <code>deployment.toml</code> exigem <b>reinício</b>. Para ligar wire logs sem reiniciar, use ICP, CLI (Management API) ou edite o <code>log4j2.properties</code>.',
        en: 'Common trap: changes to <code>deployment.toml</code> need a <b>restart</b>. To turn on wire logs without restarting, use ICP, the CLI (Management API) or edit <code>log4j2.properties</code>.',
      }),
    );
  },
};
