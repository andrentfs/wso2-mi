import { h, L, P, lab, examTip, note, reduced } from '../ui.js';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'; // = --ease-out
import { initialState, request, failover, ACTIVE, TIMEOUT, SUSPENDED } from '../sim/endpoint.js';

const COLORS = { [ACTIVE]: 'var(--ok)', [TIMEOUT]: 'var(--warn)', [SUSPENDED]: 'var(--bad)' };

export default {
  id: 'endpoints',
  domain: 'core',
  title: { pt: 'Endpoints e resiliência', en: 'Endpoints and resilience' },
  summary: { pt: 'Timeout, suspensão progressiva, failover e load balance.', en: 'Timeout, progressive suspension, failover and load balance.' },
  render(root) {
    root.append(
      P({
        pt: 'Um <b>endpoint</b> descreve para onde a mensagem vai: <b>HTTP</b> (URL com template), <b>Address</b>, <b>WSDL</b>, <b>Default</b> (usa o “To” da mensagem) e os grupos <b>Failover</b>, <b>Load Balance</b> e <b>Recipient List</b>. Além do destino, ele carrega a <b>política de falha</b>: o que fazer quando o backend não responde.',
        en: 'An <b>endpoint</b> describes where the message goes: <b>HTTP</b> (URL template), <b>Address</b>, <b>WSDL</b>, <b>Default</b> (uses the message “To”) and the <b>Failover</b>, <b>Load Balance</b> and <b>Recipient List</b> groups. Besides the target, it carries the <b>failure policy</b>: what to do when the backend does not answer.',
      }),
      h('div.grid.g3',
        stateCard(ACTIVE, { pt: 'Tudo certo. Requisições passam.', en: 'All good. Requests go through.' }),
        stateCard(TIMEOUT, { pt: 'Falhou, mas ainda tenta. Após <code>retriesBeforeSuspension</code> falhas seguidas, suspende.', en: 'Failed but keeps trying. After <code>retriesBeforeSuspension</code> consecutive failures, it suspends.' }),
        stateCard(SUSPENDED, { pt: 'Rejeita na hora, sem chamar o backend, até o período acabar. Se falhar de novo, o período cresce (× <code>progressionFactor</code>, até <code>maximumDuration</code>).', en: 'Rejects immediately, without calling the backend, until the period ends. If it fails again, the period grows (× <code>progressionFactor</code>, up to <code>maximumDuration</code>).' }),
      ),
    );

    // ---------- simulador de um endpoint ----------
    const cfg = { retriesBeforeSuspension: 2, initialDuration: 4000, progressionFactor: 2, maximumDuration: 16000 };
    let st = initialState();
    let now = 0;
    let up = false;
    const badge = h('span.tag.state-badge'); // cor transiciona em 200ms (style.css)
    const clock = h('span.tag');
    const log = h('div.logbox', { style: { maxHeight: '200px' } });
    const timeline = h('svg', { viewBox: '0 0 600 40', width: '100%', height: 40, preserveAspectRatio: 'xMinYMid meet' });
    const marks = [];
    const upBtn = h('button.btn', { onclick: () => { up = !up; paint(); } });

    function slider(key, min, max, stepv, fmt) {
      const out = h('b');
      const inp = h('input', { type: 'range', min, max, step: stepv, value: cfg[key], oninput: (e) => { cfg[key] = +e.target.value; out.textContent = fmt(cfg[key]); reset(); } });
      out.textContent = fmt(cfg[key]);
      return h('label.ctl', h('span', h('code', key), ' = ', out), inp);
    }

    function paint() {
      badge.textContent = st.state + (st.state === SUSPENDED && now < st.suspendedUntil ? ` · ${(st.suspendedUntil - now) / 1000}s` : '');
      badge.style.color = COLORS[st.state];
      badge.style.borderColor = COLORS[st.state];
      clock.textContent = `t = ${now / 1000}s`;
      upBtn.textContent = up ? L({ pt: 'Backend: no ar ✓', en: 'Backend: up ✓' }) : L({ pt: 'Backend: fora do ar ✗', en: 'Backend: down ✗' });
      upBtn.style.borderColor = up ? 'var(--ok)' : 'var(--bad)';
      timeline.replaceChildren(h('line', { x1: 0, y1: 20, x2: 600, y2: 20, stroke: 'var(--line)' }),
        ...marks.slice(-40).map((m, i) => h('circle', { cx: 8 + i * 14.6, cy: 20, r: 6, fill: m === 'ok' ? 'var(--ok)' : m === 'error' ? 'var(--warn)' : 'var(--bad)' }, h('title', m))));
    }
    function send() {
      const r = request(st, cfg, now, up);
      st = r.state;
      marks.push(r.outcome);
      const msg = {
        ok: { pt: '200 OK', en: '200 OK' },
        recovered: { pt: '200 OK — endpoint voltou a ACTIVE', en: '200 OK — endpoint back to ACTIVE' },
        timeout: { pt: 'erro → estado TIMEOUT', en: 'error → TIMEOUT state' },
        'suspended-now': { pt: `erro → SUSPENSO por ${st.currentDuration / 1000}s`, en: `error → SUSPENDED for ${st.currentDuration / 1000}s` },
        resuspended: { pt: `nova tentativa falhou → SUSPENSO por ${st.currentDuration / 1000}s`, en: `retry failed → SUSPENDED for ${st.currentDuration / 1000}s` },
        suspended: { pt: 'rejeitada sem chamar o backend (endpoint suspenso)', en: 'rejected without calling the backend (endpoint suspended)' },
      }[r.note];
      log.prepend(h('div', h('span', { class: r.outcome === 'ok' ? 'lv-INFO' : r.outcome === 'error' ? 'lv-WARN' : 'lv-ERROR' }, `[t=${now / 1000}s] `), L(msg)));
      now += 1000;
      paint();
      // só a marca nova entra (de 0.9 + opacidade); as antigas ficam paradas
      const fresh = timeline.querySelector('circle:last-of-type');
      if (fresh) {
        fresh.style.transformBox = 'fill-box';
        fresh.style.transformOrigin = 'center';
        fresh.animate(reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: EASE_OUT });
      }
    }
    function wait(sec) { now += sec * 1000; paint(); }
    function reset() { st = initialState(); now = 0; marks.length = 0; log.replaceChildren(); paint(); }
    paint();

    root.append(lab({ pt: 'Simulador de suspensão', en: 'Suspension simulator' },
      h('div.grid.g2',
        slider('retriesBeforeSuspension', 0, 5, 1, (v) => v),
        slider('initialDuration', 1000, 10000, 1000, (v) => `${v} ms`),
        slider('progressionFactor', 1, 4, 0.5, (v) => v),
        slider('maximumDuration', 2000, 40000, 2000, (v) => `${v} ms`),
      ),
      h('div.row', { style: { margin: '12px 0' } }, upBtn,
        h('button.btn.primary', { onclick: send }, L({ pt: 'Enviar requisição (+1s)', en: 'Send request (+1s)' })),
        h('button.btn', { onclick: () => wait(5) }, L({ pt: 'Esperar 5s', en: 'Wait 5s' })),
        h('button.btn', { onclick: reset }, '↺'), h('span.spacer'), clock, badge),
      timeline, log,
      h('p.small.muted', L({ pt: 'Experimente: backend fora do ar, envie várias requisições, espere, envie de novo. Depois ligue o backend.', en: 'Try it: backend down, send several requests, wait, send again. Then bring the backend up.' })),
    ));

    root.append(h('pre', `<endpoint name="EstoqueEP">
  <http method="post" uri-template="http://estoque:8080/reservas">
    <timeout><duration>5000</duration><responseAction>fault</responseAction></timeout>
    <markForSuspension>
      <errorCodes>101504,101505</errorCodes>
      <retriesBeforeSuspension>${cfg.retriesBeforeSuspension}</retriesBeforeSuspension>
    </markForSuspension>
    <suspendOnFailure>
      <errorCodes>101503</errorCodes>
      <initialDuration>${cfg.initialDuration}</initialDuration>
      <progressionFactor>${cfg.progressionFactor}</progressionFactor>
      <maximumDuration>${cfg.maximumDuration}</maximumDuration>
    </suspendOnFailure>
  </http>
</endpoint>`));
    root.append(note({
      pt: 'O modelo acima simplifica: no MI real, cada <b>código de erro</b> decide se a falha leva ao TIMEOUT (<code>markForSuspension</code>) ou direto à suspensão (<code>suspendOnFailure</code>). Ex.: 101503 = falha de conexão, 101504 = timeout de conexão, 101505 = conexão fechada.',
      en: 'The model above simplifies: in real MI, each <b>error code</b> decides whether a failure leads to TIMEOUT (<code>markForSuspension</code>) or straight to suspension (<code>suspendOnFailure</code>). E.g. 101503 = connection failed, 101504 = connection timed out, 101505 = connection closed.',
    }));

    // ---------- failover ----------
    root.append(h('h2', L({ pt: 'Failover: o plano B automático', en: 'Failover: the automatic plan B' })),
      P({ pt: 'Um endpoint <b>Failover</b> tenta o primeiro membro; se falhar, passa para o próximo. Membros suspensos são pulados sem custo. Desligue servidores e envie pedidos:', en: 'A <b>Failover</b> endpoint tries the first member; if it fails, it moves to the next. Suspended members are skipped at no cost. Switch servers off and send requests:' }));
    const fcfg = { retriesBeforeSuspension: 0, initialDuration: 5000, progressionFactor: 1, maximumDuration: 5000 };
    let fs = [initialState(), initialState(), initialState()];
    const health = [true, true, true];
    let fnow = 0;
    const fsvg = h('svg', { viewBox: '0 0 600 190', width: '100%' });
    const flog = h('div.logbox', { style: { maxHeight: '140px' } });
    function fdraw(served = -1, tried = []) {
      fsvg.replaceChildren();
      const lines = [];
      fsvg.append(h('rect', { x: 20, y: 75, width: 110, height: 40, rx: 10, fill: 'var(--accent)' }), h('text', { x: 75, y: 100, 'text-anchor': 'middle', 'font-weight': 700, style: { fill: '#1a0f00' } }, 'Failover EP'));
      ['primário', 'secundário', 'contingência'].forEach((name, i) => {
        const y = 20 + i * 60;
        const s = fs[i];
        const susp = s.state === SUSPENDED && fnow < s.suspendedUntil;
        const t = tried.find((x) => x.index === i);
        lines[i] = h('line', { x1: 130, y1: 95, x2: 380, y2: y + 20, stroke: i === served ? 'var(--ok)' : t ? 'var(--bad)' : 'var(--line)', 'stroke-width': i === served ? 4 : 2, 'stroke-dasharray': susp ? '5 5' : null });
        fsvg.append(lines[i]);
        const g = h('g', { style: { cursor: 'pointer' }, onclick: () => { health[i] = !health[i]; fdraw(); } });
        g.append(h('rect', { x: 380, y, width: 190, height: 40, rx: 10, fill: 'var(--card)', stroke: health[i] ? 'var(--ok)' : 'var(--bad)', 'stroke-width': 2 }),
          h('text', { x: 475, y: y + 18, 'text-anchor': 'middle', 'font-size': 13 }, `${L({ pt: name, en: ['primary', 'secondary', 'contingency'][i] })} ${health[i] ? '✓' : '✗'}`),
          h('text', { x: 475, y: y + 33, 'text-anchor': 'middle', 'font-size': 10.5, class: 'muted' }, susp ? `SUSPENDED ${(s.suspendedUntil - fnow) / 1000}s` : s.state));
        fsvg.append(g);
      });
      return lines;
    }
    // Mostra o caminho da requisição: cada rota tentada se desenha na ordem das tentativas
    // (220ms cada, 60ms de intervalo); a que atendeu, em verde, vem por último.
    function drawRoutes(lines, tried) {
      tried.forEach(({ index }, k) => {
        const line = lines[index];
        if (!line) return;
        const timing = { duration: reduced() ? 200 : 220, delay: k * 280, easing: EASE_OUT, fill: 'backwards' };
        if (reduced()) { line.animate([{ opacity: 0 }, { opacity: 1 }], timing); return; }
        const len = line.getTotalLength();
        line.style.strokeDasharray = len;
        const anim = line.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], timing);
        anim.finished.then(() => { line.style.strokeDasharray = ''; }, () => {});
      });
    }
    function fsend() {
      const r = failover(fs, fcfg, fnow, health);
      fs = r.states;
      flog.prepend(h('div', h('span', { class: r.servedBy >= 0 ? 'lv-INFO' : 'lv-ERROR' }, `[t=${fnow / 1000}s] `),
        r.servedBy >= 0 ? L({ pt: `atendido pelo membro ${r.servedBy + 1} (tentativas: ${r.tried.length})`, en: `served by member ${r.servedBy + 1} (attempts: ${r.tried.length})` })
          : L({ pt: 'todos falharam → fault sequence', en: 'all failed → fault sequence' })));
      drawRoutes(fdraw(r.servedBy, r.tried), r.tried);
      fnow += 1000;
    }
    fdraw();
    root.append(lab({ pt: 'Failover com 3 membros', en: 'Failover with 3 members' },
      h('p.small.muted', L({ pt: 'Clique num servidor para ligar/desligar.', en: 'Click a server to switch it on/off.' })), fsvg,
      h('div.row', { style: { margin: '8px 0' } }, h('button.btn.primary', { onclick: fsend }, L({ pt: 'Enviar pedido (+1s)', en: 'Send request (+1s)' })),
        h('button.btn', { onclick: () => { fnow += 5000; fdraw(); } }, L({ pt: 'Esperar 5s', en: 'Wait 5s' }))),
      flog));

    root.append(examTip({
      pt: '<b>Failover</b> = ordem de prioridade (plano B). <b>Load Balance</b> = distribui a carga (round-robin por padrão, com opção de sessão). <b>Recipient List</b> = envia para <i>todos</i> os membros. Ao ver “o serviço principal cai e precisamos de contingência”, a resposta é failover.',
      en: '<b>Failover</b> = priority order (plan B). <b>Load Balance</b> = spreads the load (round-robin by default, with session affinity options). <b>Recipient List</b> = sends to <i>all</i> members. When you read “the main service goes down and we need a fallback”, the answer is failover.',
    }));
  },
};

function stateCard(s, text) {
  return h('div.card', { style: { borderTop: `3px solid ${COLORS[s]}` } }, h('h3', { style: { color: COLORS[s], margin: '0 0 4px' } }, s), h('p.small', { html: L(text) }));
}
