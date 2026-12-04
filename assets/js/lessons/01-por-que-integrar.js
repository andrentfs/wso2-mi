import { h, L, P, lab, examTip, note, reduced } from '../ui.js';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'; // = --ease-out

export default {
  id: 'por-que-integrar',
  domain: 'core',
  title: { pt: 'Por que integrar?', en: 'Why integrate?' },
  summary: { pt: 'O problema do “espaguete” de conexões e onde o MI entra.', en: 'The connection “spaghetti” problem and where MI fits.' },
  render(root) {
    root.append(
      P({
        pt: 'Toda empresa acumula sistemas: ERP, CRM, e-commerce, gateway de pagamento, planilhas, um banco legado. Cada um fala um “idioma” (REST, SOAP, arquivos, filas, SQL). Quando um sistema precisa conversar com outro, a solução mais rápida é ligar os dois diretamente. Funciona… até você ter muitos sistemas.',
        en: 'Every company piles up systems: ERP, CRM, e-commerce, payment gateway, spreadsheets, a legacy database. Each speaks a different “language” (REST, SOAP, files, queues, SQL). When one system needs to talk to another, the fastest fix is to wire them directly. It works… until you have many systems.',
      }),
    );

    let n = 6;
    let hub = false;
    const svg = h('svg', { viewBox: '0 0 520 340', width: '100%', role: 'img', 'aria-label': 'diagrama' });
    const count = h('div.row');
    const slider = h('input', { type: 'range', min: 2, max: 14, value: n, oninput: (e) => { n = +e.target.value; draw(); } });
    const toggle = h('button.btn.primary', { onclick: () => { hub = !hub; draw(true); } });

    // animate = true só no botão: o slider precisa acompanhar o arraste na hora, sem animação.
    function draw(animate = false) {
      svg.innerHTML = '';
      const cx = 260, cy = 170, r = 130;
      const pts = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      });
      const links = [];
      if (hub) pts.forEach((p) => links.push([p, [cx, cy]]));
      else for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) links.push([pts[i], pts[j]]);
      const lineOpacity = hub ? 0.9 : 0.7;
      const lines = links.map(([a, b], i) => h('line', {
        x1: a[0], y1: a[1], x2: b[0], y2: b[1],
        stroke: hub ? 'var(--accent)' : `hsl(${(i * 37) % 360} 70% 60%)`, 'stroke-width': hub ? 2.5 : 1.4, opacity: lineOpacity,
      }));
      svg.append(...lines);
      let hubBox = null;
      if (hub) {
        hubBox = h('g', { style: { transformBox: 'fill-box', transformOrigin: 'center' } },
          h('rect', { x: cx - 42, y: cy - 22, width: 84, height: 44, rx: 10, fill: 'var(--accent)' }),
          h('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', 'font-weight': 800, style: { fill: '#1a0f00' } }, 'MI'));
        svg.append(hubBox);
      }
      // Troca espaguete ↔ MI no meio: as linhas novas surgem em fade e o MI parte de 0.95.
      if (animate) {
        const t = { duration: 250, easing: EASE_OUT };
        lines.forEach((l) => l.animate([{ opacity: 0 }, { opacity: lineOpacity }], t));
        hubBox?.animate(reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(0.95)' }, { opacity: 1, transform: 'none' }], t);
      }
      const names = ['ERP', 'CRM', 'Loja', 'Pagto', 'SAP', 'Legado', 'Fila', 'SFTP', 'BI', 'App', 'SOAP', 'Email', 'IoT', 'RH'];
      pts.forEach(([x, y], i) => {
        svg.append(h('circle', { cx: x, cy: y, r: 20, fill: 'var(--card)', stroke: 'var(--accent2)', 'stroke-width': 2 }));
        svg.append(h('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 10.5 }, names[i]));
      });
      const p2p = (n * (n - 1)) / 2;
      count.replaceChildren(
        h('span.tag', L({ pt: 'Sistemas', en: 'Systems' }), `: ${n}`),
        h('span.tag', { class: hub ? 'tag' : 'tag bad' }, L({ pt: 'Ponto a ponto', en: 'Point-to-point' }), `: n(n−1)/2 = ${p2p}`),
        h('span.tag', { class: hub ? 'tag ok' : 'tag' }, L({ pt: 'Com integrador', en: 'With an integrator' }), `: n = ${n}`),
      );
      toggle.textContent = hub ? L({ pt: 'Voltar ao espaguete', en: 'Back to spaghetti' }) : L({ pt: 'Colocar o MI no meio', en: 'Put MI in the middle' });
    }
    draw();

    root.append(lab({ pt: 'Quantas conexões você precisa manter?', en: 'How many connections must you maintain?' },
      h('div.row', h('label.ctl', L({ pt: 'Número de sistemas', en: 'Number of systems' }), slider), h('span.spacer'), toggle),
      svg, count));

    root.append(
      P({
        pt: 'Com 14 sistemas ligados entre si são <b>91 integrações</b>, cada uma com seu código, seu formato e seu jeito de falhar. Um <b>integrador</b> no meio reduz isso a uma conexão por sistema: ele recebe a mensagem, transforma, decide a rota, chama o destino e trata o erro.',
        en: 'With 14 systems wired to each other you get <b>91 integrations</b>, each with its own code, format and way of failing. An <b>integrator</b> in the middle reduces that to one connection per system: it receives the message, transforms it, decides the route, calls the target and handles errors.',
      }),
      h('h2', L({ pt: 'O que é o WSO2 Integrator: MI', en: 'What WSO2 Integrator: MI is' })),
      P({
        pt: 'O <b>Micro Integrator (MI)</b> é um runtime de integração leve, <b>orientado a configuração</b> e nativo de nuvem, herdeiro da tradição ESB (Enterprise Service Bus) da WSO2. O motor por baixo é o <b>Apache Synapse</b>: você descreve a integração em XML (APIs, sequences, endpoints…) e o motor executa. Hoje ele faz parte da família <b>WSO2 Integrator</b>, ao lado do BI (low-code/pro-code em Ballerina) e do SI (streaming).',
        en: '<b>Micro Integrator (MI)</b> is a lightweight, <b>configuration-driven</b>, cloud-native integration runtime, heir to WSO2’s ESB (Enterprise Service Bus) tradition. The engine underneath is <b>Apache Synapse</b>: you describe the integration in XML (APIs, sequences, endpoints…) and the engine runs it. Today it is part of the <b>WSO2 Integrator</b> family, next to BI (low-code/pro-code on Ballerina) and SI (streaming).',
      }),
      h('div.grid.g3',
        card('🧩', { pt: 'Mediação', en: 'Mediation' }, { pt: 'Transformar, enriquecer, filtrar e rotear mensagens.', en: 'Transform, enrich, filter and route messages.' }),
        card('🔌', { pt: 'Conectividade', en: 'Connectivity' }, { pt: 'HTTP, SOAP, JMS, Kafka, arquivos (VFS), bancos, SaaS via connectors.', en: 'HTTP, SOAP, JMS, Kafka, files (VFS), databases, SaaS via connectors.' }),
        card('🗄️', { pt: 'Dados', en: 'Data' }, { pt: 'Data services expõem bancos e CSV como APIs REST/SOAP.', en: 'Data services expose databases and CSV as REST/SOAP APIs.' }),
        card('☁️', { pt: 'Nativo de nuvem', en: 'Cloud-native' }, { pt: 'Sobe rápido, roda em container e escala no Kubernetes.', en: 'Starts fast, runs in containers and scales on Kubernetes.' }),
      ),
      note({
        pt: '<b>Ferramenta de desenvolvimento:</b> desde o MI 4.3 o ambiente oficial é a extensão <b>WSO2 Integrator: MI para VS Code</b>, que substituiu o antigo Integration Studio (baseado em Eclipse). Você desenha no editor visual e ele gera o XML Synapse.',
        en: '<b>Development tooling:</b> since MI 4.3 the official environment is the <b>WSO2 Integrator: MI for VS Code</b> extension, which replaced the old Eclipse-based Integration Studio. You design in the visual editor and it generates the Synapse XML.',
      }),
      examTip({
        pt: 'A prova <b>WSO2 Certified MI Developer – V4</b> usa o <b>MI 4.6</b>: 50 questões de múltipla escolha em 150 minutos. <b>Conceitos centrais</b> (32%), <b>mediação</b> (20%) e <b>pontos de extensão</b> (20%) somam 72% da prova. Veja o <a href="#/guia">guia da prova</a>.',
        en: 'The <b>WSO2 Certified MI Developer – V4</b> exam uses <b>MI 4.6</b>: 50 multiple-choice questions in 150 minutes. <b>Core concepts</b> (32%), <b>mediation</b> (20%) and <b>extension points</b> (20%) add up to 72% of the exam. See the <a href="#/guia">exam guide</a>.',
      }),
    );
  },
};

function card(icon, title, text) {
  return h('div.card', h('div', { style: { fontSize: '26px' } }, icon), h('h3', L(title)), h('p.muted.small', L(text)));
}
