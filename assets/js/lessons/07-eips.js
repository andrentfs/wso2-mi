import { h, L, P, lab, examTip, sleep, reduced } from '../ui.js';

// Movimento na tela: ease-in-out forte em cada trecho (o pacote desacelera em cada parada).
const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';

// Leva o círculo pelos pontos com transform (Web Animations API, fora da thread principal)
// e, no fim, grava a posição final em cx/cy.
function along(el, pts, ms) {
  const p = pts.map(([x, y]) => [Number(x), Number(y)]);
  const end = p[p.length - 1];
  const settle = () => { el.style.transform = ''; el.setAttribute('cx', end[0]); el.setAttribute('cy', end[1]); };
  if (reduced() || p.length < 2) { settle(); return Promise.resolve(); }
  const [x0, y0] = p[0];
  el.setAttribute('cx', x0);
  el.setAttribute('cy', y0);
  const cum = [0];
  for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = cum[cum.length - 1] || 1;
  const frames = p.map(([x, y], i) => ({ transform: `translate(${x - x0}px, ${y - y0}px)`, offset: cum[i] / total, easing: EASE_IN_OUT }));
  const anim = el.animate(frames, { duration: ms, fill: 'forwards' });
  return anim.finished.catch(() => {}).then(() => { settle(); anim.cancel(); });
}
const box = (x, y, w, hh, label, fill = 'var(--card)', strong = false) => [
  h('rect', { x, y, width: w, height: hh, rx: 10, fill, stroke: strong ? 'var(--accent)' : 'var(--line)', 'stroke-width': 2 }),
  h('text', { x: x + w / 2, y: y + hh / 2 + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600 }, label),
];
const dot = (svg, color, r = 8) => { const c = h('circle', { r, cx: -20, cy: -20, fill: color }); svg.append(c); return c; };
const COLORS = ['#3ecf8e', '#ff5d6c', '#36c5f0', '#f5c451', '#b48cff'];

const PATTERNS = [
  {
    id: 'filter', name: 'Message Filter', mi: 'Filter + Drop',
    text: { pt: 'Deixa passar só o que satisfaz a condição; o resto é descartado. Ex.: só pedidos pagos seguem para o faturamento.', en: 'Lets through only what meets the condition; the rest is discarded. E.g. only paid orders move on to billing.' },
    draw(svg) { svg.append(...box(20, 70, 90, 40, L({ pt: 'Origem', en: 'Source' })), ...box(250, 70, 110, 40, 'Filter', 'var(--card)', true), ...box(480, 70, 100, 40, L({ pt: 'Destino', en: 'Target' })), h('text', { x: 305, y: 150, 'text-anchor': 'middle', 'font-size': 11, class: 'muted' }, '🗑 drop')); },
    async run(svg) {
      for (let i = 0; i < 5; i++) {
        const ok = i % 2 === 0; const c = dot(svg, ok ? COLORS[0] : COLORS[1]);
        await along(c, [[110, 90], [250, 90]], 500);
        await along(c, ok ? [[360, 90], [480, 90]] : [[305, 110], [305, 140]], 450);
        if (!ok) c.setAttribute('opacity', 0.25);
      }
    },
  },
  {
    id: 'cbr', name: 'Content-Based Router', mi: 'Switch / Filter',
    text: { pt: 'O conteúdo decide o destino. Ex.: pedidos “B2B” vão para o ERP, “B2C” para a loja, outros para análise manual.', en: 'Content decides the destination. E.g. “B2B” orders go to the ERP, “B2C” to the store, the rest to manual review.' },
    draw(svg) { svg.append(...box(20, 70, 90, 40, L({ pt: 'Origem', en: 'Source' })), ...box(230, 70, 110, 40, 'Switch', 'var(--card)', true), ...box(480, 10, 100, 36, 'ERP'), ...box(480, 72, 100, 36, L({ pt: 'Loja', en: 'Store' })), ...box(480, 134, 100, 36, 'default')); },
    async run(svg) {
      const ys = [28, 90, 152];
      for (let i = 0; i < 6; i++) { const k = i % 3; const c = dot(svg, COLORS[k + 2]); await along(c, [[110, 90], [230, 90], [340, 90], [480, ys[k]]], 800); }
    },
  },
  {
    id: 'split', name: 'Splitter + Aggregator', mi: 'Iterate / ForEach + Aggregate',
    text: { pt: 'Divide uma mensagem com N itens em N mensagens, processa cada uma e junta os resultados. O <b>Iterate</b> pode enviar cada parte a um serviço; o <b>ForEach</b> transforma partes no lugar e remonta a mensagem.', en: 'Splits a message with N items into N messages, processes each and merges the results. <b>Iterate</b> can send each part to a service; <b>ForEach</b> transforms parts in place and rebuilds the message.' },
    draw(svg) { svg.append(...box(20, 70, 80, 40, L({ pt: 'Pedido[3]', en: 'Order[3]' })), ...box(150, 70, 90, 40, 'Iterate', 'var(--card)', true), ...box(300, 10, 90, 34, L({ pt: 'Serviço', en: 'Service' })), ...box(300, 73, 90, 34, L({ pt: 'Serviço', en: 'Service' })), ...box(300, 136, 90, 34, L({ pt: 'Serviço', en: 'Service' })), ...box(450, 70, 100, 40, 'Aggregate', 'var(--card)', true)); },
    async run(svg) {
      const big = dot(svg, 'var(--accent)', 13); await along(big, [[100, 90], [150, 90]], 400); big.remove();
      const ys = [27, 90, 153];
      await Promise.all(ys.map((y, i) => along(dot(svg, COLORS[i + 2]), [[240, 90], [300, y], [390, y], [450, 90]], 1300)));
      const out = dot(svg, 'var(--accent)', 13); await along(out, [[550, 90], [578, 90]], 400);
    },
  },
  {
    id: 'scatter', name: 'Scatter-Gather', mi: 'Scatter Gather (4.4+) / Clone + Aggregate',
    text: { pt: 'Envia a <i>mesma</i> mensagem em paralelo a vários serviços e junta as respostas. Ex.: cotar frete em 3 transportadoras e escolher a mais barata.', en: 'Sends the <i>same</i> message in parallel to several services and gathers the responses. E.g. quote shipping with 3 carriers and pick the cheapest.' },
    draw(svg) { svg.append(...box(20, 70, 90, 40, L({ pt: 'Cotação', en: 'Quote' })), ...box(150, 70, 100, 40, 'Scatter', 'var(--card)', true), ...box(300, 10, 100, 34, 'Correios'), ...box(300, 73, 100, 34, 'Jadlog'), ...box(300, 136, 100, 34, 'Loggi'), ...box(450, 70, 110, 40, 'Gather', 'var(--card)', true)); },
    async run(svg) {
      const ys = [27, 90, 153];
      await along(dot(svg, COLORS[3]), [[110, 90], [150, 90]], 350);
      await Promise.all(ys.map((y, i) => along(dot(svg, COLORS[3]), [[250, 90], [300, y], [400, y], [450, 90]], 900 + i * 350)));
      await along(dot(svg, COLORS[0], 11), [[560, 90], [582, 90]], 350);
    },
  },
  {
    id: 'store', name: 'Guaranteed Delivery', mi: 'Message Store + Message Processor',
    text: { pt: 'Se o destino está fora, a mensagem não se perde: o <b>Store</b> mediator grava numa <b>Message Store</b> (JMS, RabbitMQ, JDBC, memória…) e um <b>Message Processor</b> (ex.: Scheduled Message Forwarding) reentrega depois. Após o máximo de tentativas, o processor pode ser desativado ou mandar a mensagem para outra store — um <i>dead letter channel</i>.', en: 'If the target is down, the message is not lost: the <b>Store</b> mediator writes it to a <b>Message Store</b> (JMS, RabbitMQ, JDBC, in-memory…) and a <b>Message Processor</b> (e.g. Scheduled Message Forwarding) redelivers later. After max delivery attempts, the processor can deactivate or route the message to another store — a <i>dead letter channel</i>.' },
    draw(svg) { svg.append(...box(20, 70, 90, 40, 'API'), ...box(160, 70, 110, 40, 'Store'), ...box(320, 70, 110, 40, 'Processor', 'var(--card)', true), ...box(480, 70, 100, 40, 'Backend'), h('text', { x: 215, y: 135, 'text-anchor': 'middle', 'font-size': 11, class: 'muted' }, L({ pt: 'fila durável', en: 'durable queue' }))); },
    async run(svg) {
      const cs = [];
      for (let i = 0; i < 3; i++) { const c = dot(svg, COLORS[i + 2]); cs.push(c); await along(c, [[110, 90], [190 + i * 25, 90]], 400); }
      await sleep(500);
      for (const c of cs) await along(c, [[c.getAttribute('cx'), 90], [320, 90], [430, 90], [480, 90]], 600);
    },
  },
];

export default {
  id: 'eips',
  domain: 'core',
  title: { pt: 'Padrões de integração (EIP)', en: 'Integration patterns (EIP)' },
  summary: { pt: 'Filter, Router, Splitter, Scatter-Gather e entrega garantida, animados.', en: 'Filter, Router, Splitter, Scatter-Gather and guaranteed delivery, animated.' },
  render(root) {
    root.append(P({
      pt: 'Os <b>Enterprise Integration Patterns</b> (Hohpe &amp; Woolf) são o vocabulário comum da integração. A prova cobra que você reconheça o padrão pela descrição e saiba qual mediator o implementa. Clique em ▶ em cada um:',
      en: 'The <b>Enterprise Integration Patterns</b> (Hohpe &amp; Woolf) are integration’s shared vocabulary. The exam expects you to recognize a pattern from its description and know which mediator implements it. Click ▶ on each:',
    }));
    for (const p of PATTERNS) {
      const svg = h('svg', { viewBox: '0 0 600 180', width: '100%' });
      const draw = () => { svg.replaceChildren(); p.draw(svg); };
      draw();
      let busy = false;
      const btn = h('button.btn.primary', { onclick: async () => { if (busy) return; busy = true; btn.disabled = true; draw(); await p.run(svg); busy = false; btn.disabled = false; } }, '▶');
      root.append(lab(p.name, h('div.row', h('span.tag', 'MI: ', p.mi), h('span.spacer'), btn), h('p.small', { html: L(p.text) }), svg));
    }
    root.append(examTip({
      pt: 'Associação rápida: verificar e descartar → <b>Message Filter</b>; decidir destino pelo conteúdo → <b>Content-Based Router</b>; quebrar lista → <b>Splitter</b> (Iterate/ForEach); juntar respostas → <b>Aggregator</b>; mesma mensagem para vários → <b>Scatter-Gather</b>/<b>Recipient List</b>; não perder mensagem → <b>Guaranteed Delivery</b> (Store + Processor).',
      en: 'Quick mapping: check and discard → <b>Message Filter</b>; pick destination by content → <b>Content-Based Router</b>; break a list apart → <b>Splitter</b> (Iterate/ForEach); merge responses → <b>Aggregator</b>; same message to many → <b>Scatter-Gather</b>/<b>Recipient List</b>; never lose a message → <b>Guaranteed Delivery</b> (Store + Processor).',
    }));
  },
};
