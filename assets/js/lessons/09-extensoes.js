import { h, L, P, lab, examTip, note } from '../ui.js';

const EXT = [
  { icon: '🔌', name: 'Connectors', text: { pt: 'Pacotes prontos para falar com sistemas (Salesforce, Kafka, e-mail, bancos, HTTP…). Cada um vem como um <code>.zip</code> independente do runtime, com operações que viram mediators no editor. Credenciais ficam numa <b>connection</b> reutilizável, separada das operações. Você também pode gerar um connector a partir de uma especificação OpenAPI.', en: 'Ready-made packages to talk to systems (Salesforce, Kafka, email, databases, HTTP…). Each ships as a <code>.zip</code> independent of the runtime, with operations that become mediators in the editor. Credentials live in a reusable <b>connection</b>, separate from the operations. You can also generate a connector from an OpenAPI spec.' } },
  { icon: '☕', name: 'Class Mediator', text: { pt: 'Sua lógica em Java: uma classe que estende <code>AbstractMediator</code> e implementa <code>mediate(MessageContext)</code>. Retornar <code>true</code> continua o fluxo; <code>false</code> interrompe. Pode usar qualquer biblioteca Java. Cuidado: o MI cria <b>uma</b> instância e chama os setters uma única vez, na inicialização; essa mesma instância atende todas as mensagens em paralelo, então não guarde dados de uma mensagem em campos da classe.', en: 'Your logic in Java: a class extending <code>AbstractMediator</code> and implementing <code>mediate(MessageContext)</code>. Returning <code>true</code> continues the flow; <code>false</code> stops it. Can use any Java library. Careful: MI creates <b>one</b> instance and calls the setters only once, at initialization; that same instance serves every message in parallel, so never keep per-message data in class fields.' } },
  { icon: '📜', name: 'Script Mediator', text: { pt: 'Lógica curta em JavaScript inline ou por arquivo no registry (ex.: <code>mc.getPayloadJSON()</code> / <code>mc.setPayloadJSON()</code>). Rápido de escrever; mais lento e limitado para lógica pesada.', en: 'Short JavaScript logic inline or from a registry file (e.g. <code>mc.getPayloadJSON()</code> / <code>mc.setPayloadJSON()</code>). Quick to write; slower and limited for heavy logic.' } },
  { icon: '🧩', name: 'Templates', text: { pt: 'Sequence templates (chamados com <code>call-template</code> e parâmetros) e endpoint templates evitam copiar e colar configuração. Os próprios connectors são construídos sobre templates.', en: 'Sequence templates (invoked with <code>call-template</code> and parameters) and endpoint templates avoid copy-pasting configuration. Connectors themselves are built on templates.' } },
  { icon: '📥', name: 'Custom Inbound / Task', text: { pt: 'Quando nenhum inbound endpoint pronto atende, você implementa um customizado (polling ou listening). Idem para tarefas agendadas customizadas.', en: 'When no built-in inbound endpoint fits, you implement a custom one (polling or listening). Same for custom scheduled tasks.' } },
  { icon: '🪝', name: 'Synapse Handlers', text: { pt: 'Ganchos executados em toda mensagem que entra/sai (request/response in/out), úteis para auditoria e métricas transversais.', en: 'Hooks run on every incoming/outgoing message (request/response in/out), useful for cross-cutting auditing and metrics.' } },
  { icon: '🧱', name: { pt: 'Outros pontos customizáveis', en: 'Other customizable points' }, text: { pt: 'Message store e message processor customizados, message builders e formatters próprios (para um <code>Content-Type</code> que o MI não conhece) e datasource customizado nos data services. Confira nos cursos Advanced quais deles a prova cobra.', en: 'Custom message stores and processors, your own message builders and formatters (for a <code>Content-Type</code> MI does not know) and a custom datasource in data services. Check in the Advanced courses which of these the exam covers.' } },
];

const CASES = [
  { q: { pt: 'Gravar um log customizado num banco de dados externo, com pool de conexões.', en: 'Write a custom log to an external database, with a connection pool.' }, a: 'class' },
  { q: { pt: 'Renomear um único campo do JSON antes de enviar.', en: 'Rename a single JSON field before sending.' }, a: 'builtin', why: { pt: 'Nem precisa de extensão: PayloadFactory/Enrich ou um Variable resolvem.', en: 'No extension needed: PayloadFactory/Enrich or a Variable do it.' } },
  { q: { pt: 'Calcular um dígito verificador com uma regra de 6 linhas, uma única vez.', en: 'Compute a check digit with a 6-line rule, used once.' }, a: 'script' },
  { q: { pt: 'Usar uma biblioteca Java de criptografia do fornecedor para assinar a mensagem.', en: 'Use a vendor Java crypto library to sign the message.' }, a: 'class' },
  { q: { pt: 'Integrar com o Salesforce (criar contas, consultar oportunidades).', en: 'Integrate with Salesforce (create accounts, query opportunities).' }, a: 'connector' },
  { q: { pt: 'Medir o tempo entre a chamada ao backend e a resposta, para todas as APIs.', en: 'Measure time between backend call and response, for all APIs.' }, a: 'class', why: { pt: 'Ou um Synapse handler, se for transversal a tudo. Script não é a escolha para isso.', en: 'Or a Synapse handler if it is cross-cutting. Script is not the choice for this.' } },
];

export default {
  id: 'extensoes',
  domain: 'extension',
  title: { pt: 'Pontos de extensão', en: 'Extension points' },
  summary: { pt: 'Connectors, Class e Script mediators, templates e mais.', en: 'Connectors, Class and Script mediators, templates and more.' },
  render(root) {
    root.append(
      P({
        pt: 'O MI cobre muito com configuração, mas sempre aparece algo que os mediators prontos não fazem. Os <b>pontos de extensão</b> são as portas oficiais para colocar seu código — e valem <b>20% da prova</b>.',
        en: 'MI covers a lot with configuration, but there is always something the built-in mediators cannot do. <b>Extension points</b> are the official doors for your own code — and they are worth <b>20% of the exam</b>.',
      }),
      h('div.grid.g2', EXT.map((e) => h('div.card', h('div.row', h('span', { style: { fontSize: '22px' } }, e.icon), h('h3', { style: { margin: 0 } }, e.name)), h('p.small', { html: L(e.text) })))),
      h('h2', L({ pt: 'Class mediator em 15 linhas', en: 'A Class mediator in 15 lines' })),
    );

    let ret = true;
    const code = h('pre');
    const flow = h('div.row', { style: { marginTop: '10px' } });
    const toggle = h('button.btn.primary', { onclick: () => { ret = !ret; draw(); } });
    function draw() {
      code.textContent = `package br.com.exemplo;

import org.apache.synapse.MessageContext;
import org.apache.synapse.mediators.AbstractMediator;

public class CpfValidator extends AbstractMediator {
    private String campo;              // <class><property name="campo" value="cpf"/></class>
    public void setCampo(String c) { this.campo = c; }

    @Override
    public boolean mediate(MessageContext mc) {
        String cpf = (String) mc.getProperty(campo);
        boolean valido = cpf != null && cpf.matches("\\\\d{11}");
        mc.setProperty("CPF_VALIDO", valido);
        return ${ret};   // true → segue a sequence | false → para aqui
    }
}`;
      toggle.textContent = `return ${!ret}`;
      const steps = ['Log', 'Class: CpfValidator', 'Call: CadastroEP', 'Respond'];
      flow.replaceChildren(...steps.map((s, i) => h('span.tag', { class: i <= 1 || ret ? 'tag ok' : 'tag', style: { opacity: i <= 1 || ret ? 1 : 0.35 } }, s)),
        h('span.small.muted', ret ? L({ pt: '→ fluxo continua', en: '→ flow continues' }) : L({ pt: '→ fluxo interrompido após o class mediator', en: '→ flow stops after the class mediator' })));
    }
    draw();
    root.append(lab({ pt: 'O valor de retorno manda no fluxo', en: 'The return value controls the flow' }, h('div.row', toggle), code, flow));
    root.append(note({
      pt: 'Propriedades declaradas no XML (<code>&lt;property name="campo" value="cpf"/&gt;</code>) são injetadas pelos <b>setters</b> da classe. O .jar vai junto na CApp (módulo de Class Mediator do projeto) ou em <code>&lt;MI_HOME&gt;/lib</code>.',
      en: 'Properties declared in the XML (<code>&lt;property name="field" value="cpf"/&gt;</code>) are injected through the class <b>setters</b>. The .jar ships inside the CApp (the project’s Class Mediator module) or in <code>&lt;MI_HOME&gt;/lib</code>.',
    }));

    const quiz = h('div');
    CASES.forEach((c) => {
      const fb = h('div.small', { style: { minHeight: '20px', marginTop: '4px' } });
      const opts = [['builtin', { pt: 'Mediator pronto', en: 'Built-in mediator' }], ['script', 'Script'], ['class', 'Class'], ['connector', 'Connector']];
      quiz.append(h('div.card', { style: { margin: '8px 0' } }, h('div', L(c.q)),
        h('div.row', { style: { marginTop: '8px' } }, opts.map(([v, lab2]) => h('button.btn.small', { onclick: (e) => {
          const ok = v === c.a;
          [...e.target.parentNode.children].forEach((b) => (b.style.borderColor = ''));
          e.target.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)';
          fb.innerHTML = (ok ? '✅ ' : `❌ ${L({ pt: 'Melhor', en: 'Better' })}: <b>${c.a}</b>. `) + (c.why ? L(c.why) : '');
        } }, L(lab2)))), fb));
    });
    root.append(lab({ pt: 'Qual ferramenta usar?', en: 'Which tool to use?' }, quiz));

    root.append(examTip({
      pt: 'Regra prática: <b>Script</b> para lógica pequena e pontual; <b>Class</b> para lógica complexa que precisa de bibliotecas Java, recursos externos (banco, pool) ou desempenho. A documentação recomenda o Class mediator para casos bem específicos, sem mediator pronto que resolva, porque é código Java que você mesmo mantém; <b>Connector</b> para conversar com um sistema de terceiros; e antes de tudo, veja se um <b>mediator pronto</b> já resolve.',
      en: 'Rule of thumb: <b>Script</b> for small, one-off logic; <b>Class</b> for complex logic that needs Java libraries, external resources (database, pool) or performance. The docs recommend the Class mediator for very specific cases with no built-in mediator, because it is Java code you maintain yourself; <b>Connector</b> to talk to a third-party system; and first of all, check whether a <b>built-in mediator</b> already does it.',
    }));
  },
};
