import { h, L, P, lab, examTip, note } from '../ui.js';
import { portTable } from '../sim/ports.js';

export default {
  id: 'deploy',
  domain: 'deployment',
  title: { pt: 'Deploy, configuração e segurança', en: 'Deployment, configuration and security' },
  summary: { pt: 'CApps, deployment.toml, portas, containers, Secure Vault e boas práticas.', en: 'CApps, deployment.toml, ports, containers, Secure Vault and best practices.' },
  render(root) {
    root.append(
      P({
        pt: 'Três ideias resumem o deploy do MI: <b>artefatos</b> viajam numa CApp (<code>.car</code>); a <b>configuração do servidor</b> mora num único arquivo, o <code>deployment.toml</code>; e tudo foi pensado para <b>containers</b>, com imagem imutável por versão.',
        en: 'Three ideas sum up MI deployment: <b>artifacts</b> travel in a CApp (<code>.car</code>); <b>server configuration</b> lives in a single file, <code>deployment.toml</code>; and everything is designed for <b>containers</b>, with one immutable image per version.',
      }),
      h('div.grid.g3',
        step('1', { pt: 'Build', en: 'Build' }, { pt: 'O projeto no VS Code (Maven) gera a CApp <code>.car</code>.', en: 'The VS Code project (Maven) produces the <code>.car</code> CApp.' }),
        step('2', { pt: 'Empacotar', en: 'Package' }, { pt: 'Copie a CApp para <code>repository/deployment/server/carbonapps</code> numa imagem baseada na oficial do MI.', en: 'Copy the CApp into <code>repository/deployment/server/carbonapps</code> on an image based on the official MI one.' }),
        step('3', { pt: 'Rodar', en: 'Run' }, { pt: 'Docker/Kubernetes, com config por variáveis de ambiente e probes de saúde.', en: 'Docker/Kubernetes, with config through environment variables and health probes.' }),
      ),
      h('pre', `# Dockerfile
FROM wso2/wso2mi:4.6.0
COPY target/PedidosCApp_1.0.0.car /home/wso2carbon/wso2mi-4.6.0/repository/deployment/server/carbonapps/
`),
      note({ pt: 'A tag <code>wso2/wso2mi:4.6.0</code> aparece na documentação oficial; confira o caminho interno da instalação na imagem antes de usar.', en: 'The <code>wso2/wso2mi:4.6.0</code> tag appears in the official docs; check the install path inside the image before using it.' }),
      h('h2', L({ pt: 'Calculadora de portas', en: 'Port calculator' })),
      P({
        pt: 'O MI já nasce com um <b>offset interno de 10</b> — por isso 8290 e não 8280. Ao rodar várias instâncias na mesma máquina, você define um offset (no <code>deployment.toml</code> em <code>[server] offset</code> ou com <code>-DportOffset</code>), e ele <b>substitui</b> o 10:',
        en: 'MI ships with an <b>internal offset of 10</b> — that is why 8290 and not 8280. When running several instances on one machine you set an offset (in <code>deployment.toml</code> under <code>[server] offset</code> or with <code>-DportOffset</code>), and it <b>replaces</b> the 10:',
      }),
    );

    const out = h('div');
    const val = h('b', '10');
    const slider = h('input', { type: 'range', min: 0, max: 30, value: 10, oninput: (e) => draw(+e.target.value) });
    function draw(off) {
      val.textContent = off;
      out.replaceChildren(h('table.t', h('thead', h('tr', h('th', L({ pt: 'Padrão', en: 'Default' })), h('th', 'offset ' + off), h('th', L({ pt: 'Uso', en: 'Use' })))),
        h('tbody', portTable(off).map((p) => h('tr', h('td.mono', p.port), h('td.mono', h('b', { style: { color: p.effective === p.port ? 'var(--text)' : 'var(--accent)' } }, p.effective)), h('td.small', L(p)))))),
      h('p.small.muted.mono', `${L({ pt: 'efetiva', en: 'effective' })} = ${L({ pt: 'padrão', en: 'default' })} − 10 + ${off}`));
    }
    draw(10);
    root.append(lab({ pt: 'Portas efetivas', en: 'Effective ports' }, h('label.ctl', h('span', 'offset = ', val), slider), out));

    root.append(
      h('h2', 'deployment.toml'),
      h('pre', `[server]
hostname = "mi.empresa.com.br"
offset = 10                       # padrão / default

[keystore.primary]
file_name = "empresa.jks"
password = "$secret{keystore_pass}"   # Secure Vault

[[datasource]]
id = "crmDB"
url = "jdbc:mysql://db:3306/crm"
username = "$env{DB_USER}"            # variável de ambiente
password = "$secret{db_pass}"

[secrets]
keystore_pass = "[minhaSenhaEmTextoPuro]"   # o cipher tool criptografa
db_pass = "[outraSenha]"`),
      P({
        pt: 'Pontos-chave: (1) <b>mudou o toml, reinicia</b>; (2) <code>$env{VAR}</code> lê variáveis de ambiente — essencial em containers; (3) senhas vão para <code>[secrets]</code> entre colchetes, e o <b>cipher tool</b> (<code>ciphertool.sh -Dconfigure</code>) as criptografa com o keystore; depois são referenciadas como <code>$secret{alias}</code>.',
        en: 'Key points: (1) <b>changed the toml, restart</b>; (2) <code>$env{VAR}</code> reads environment variables — essential in containers; (3) passwords go into <code>[secrets]</code> in brackets, and the <b>cipher tool</b> (<code>ciphertool.sh -Dconfigure</code>) encrypts them with the keystore; then they are referenced as <code>$secret{alias}</code>.',
      }),
      h('h2', L({ pt: 'Segredos dentro dos artefatos', en: 'Secrets inside artifacts' })),
      P({
        pt: 'Em sequences e connectors, segredos do vault são lidos por expressão (no MI 4.4+, com Synapse Expressions como <code>${wso2-vault(\'alias\')}</code>, ou <code>hashicorp-vault(...)</code> para o HashiCorp Vault; em versões anteriores, com a função XPath <code>wso2:vault-lookup(\'alias\')</code>). Valores que mudam por ambiente (URLs, filas) entram como <b>configurables</b> do projeto, preenchidos por arquivo ou variável de ambiente — a mesma CApp roda em dev, homologação e produção.',
        en: 'In sequences and connectors, vault secrets are read through an expression (in MI 4.4+, with Synapse Expressions such as <code>${wso2-vault(\'alias\')}</code>, or <code>hashicorp-vault(...)</code> for HashiCorp Vault; in earlier versions, with the <code>wso2:vault-lookup(\'alias\')</code> XPath function). Values that vary per environment (URLs, queues) become project <b>configurables</b>, filled from a file or environment variable — the same CApp runs in dev, staging and production.',
      }),
      note({
        pt: 'Novidades de segurança do 4.6 (página oficial “About this Release”): runtime com <b>criptografia pós-quântica</b>; suporte ao provedor criptográfico <b>Bouncy Castle FIPS</b>, para ambientes regulados; e um handler de autenticação <b>OAuth 2.0 (JWT)</b> para proteger APIs REST com token. Novidades da versão base costumam virar questão.',
        en: 'Security features new in 4.6 (official “About this Release” page): a <b>post-quantum</b>-ready runtime; support for the <b>Bouncy Castle FIPS</b> crypto provider, for regulated environments; and an <b>OAuth 2.0 (JWT)</b> authentication handler to protect REST APIs with tokens. New features of the base version often become questions.',
      }),
      h('h2', L({ pt: 'Checklist de produção', en: 'Production checklist' })),
      h('ul', [
        { pt: 'Troque os keystores padrão (<code>wso2carbon.jks</code>) e a senha padrão <code>admin/admin</code> da Management API.', en: 'Replace the default keystores (<code>wso2carbon.jks</code>) and the default <code>admin/admin</code> Management API password.' },
        { pt: 'Não exponha a Management API (9164) nem a porta interna (9201) para fora da rede.', en: 'Do not expose the Management API (9164) or the internal port (9201) outside the network.' },
        { pt: 'Nenhuma senha em texto puro: Secure Vault ou secrets do Kubernetes.', en: 'No plain-text passwords: Secure Vault or Kubernetes secrets.' },
        { pt: 'Wire logs e logs de payload completo desligados.', en: 'Wire logs and full-payload logs turned off.' },
        { pt: 'Alta disponibilidade pelo orquestrador (réplicas no Kubernetes) com probes de readiness/liveness; o MI é stateless por padrão — estado vai para message stores/bancos externos.', en: 'High availability through the orchestrator (Kubernetes replicas) with readiness/liveness probes; MI is stateless by default — state goes to external message stores/databases.' },
        { pt: 'Toda API/proxy com fault sequence que devolve erro limpo ao cliente.', en: 'Every API/proxy with a fault sequence that returns a clean error to the client.' },
        { pt: 'Prefira Call a Send, Variable a Property para dados próprios, e JSONPath/Synapse Expressions em payloads JSON.', en: 'Prefer Call over Send, Variable over Property for your own data, and JSONPath/Synapse Expressions on JSON payloads.' },
        { pt: 'Artefatos pequenos e reutilizáveis: sequences e templates compartilhados, endpoints nomeados (nada de URL repetida em vários lugares).', en: 'Small, reusable artifacts: shared sequences and templates, named endpoints (no URL repeated in several places).' },
        { pt: 'Use a versão de Java suportada: o MI 4.6 roda em <b>JDK 21 ou 25</b> (segundo as notas de versão).', en: 'Use a supported Java version: MI 4.6 runs on <b>JDK 21 or 25</b> (per the release notes).' },
      ].map((o) => h('li', { html: L(o) }))),
      examTip({
        pt: 'Deploy, monitoramento e segurança/boas práticas somam só ~8% da prova, mas são questões “baratas”: portas (8290/8253/9164), offset, onde fica a CApp, toml exige restart, Secure Vault.',
        en: 'Deployment, monitoring and security/best practices add up to only ~8% of the exam, but they are “cheap” questions: ports (8290/8253/9164), offset, where the CApp goes, toml needs a restart, Secure Vault.',
      }),
    );
  },
};

function step(n, title, text) {
  return h('div.card', h('div.eyebrow', `0${n}`), h('h3', L(title)), h('p.small', { html: L(text) }));
}
