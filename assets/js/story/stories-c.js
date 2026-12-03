// Historinhas das lições 9 a 12.
import { C, letter, person, house, central, sign, emo, paper, note, robot, belt } from './actors.js';
import { A, HIDE } from './stories-a.js';

const hideAll = (...ids) => Object.fromEntries(ids.map((i) => [i, HIDE]));

// ---------------- 9. Pontos de extensão ----------------
export const s09 = (L) => ({
  title: { pt: 'Quando os ajudantes não sabem fazer', en: 'When the helpers don’t know how' },
  bg: 'indoor',
  actors: {
    w1: person(C.gray, { hat: 'helmet', item: '📝' }),
    w2: person(C.orange, { hat: 'helmet', item: '🚦' }),
    w3: person(C.yellow, { hat: 'helmet', item: '🎨' }),
    weird: letter('#e5dbff', 'worried', '???'),
    sf: house(C.blue, 'Salesforce', '☁️'),
    plug: emo('🔌', 56),
    cable: `<path d="M0 0 C 40 -40, 80 40, 120 0" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`,
    scroll: paper(['📜 script.js', 'total = total * 1.1'], '#fff3bf', 170, 48),
    shop: `${emo('🛠️', 52)}<text y="44" class="kid" font-size="14" font-weight="800" text-anchor="middle">Java ☕</text>`,
    bot: robot(C.green),
    stamp: `<rect x="-10" y="-60" width="20" height="40" rx="6" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/><rect x="-36" y="-22" width="72" height="22" rx="5" fill="${C.red}" stroke="${C.ink}" stroke-width="3"/>`,
    t1: note(L({ pt: 'Olá, Ana!', en: 'Hi, Ana!' }), '#ffd6d6', 100),
    t2: note(L({ pt: 'Olá, Bia!', en: 'Hi, Bia!' }), '#ffd6d6', 100),
    t3: note(L({ pt: 'Olá, Caio!', en: 'Hi, Caio!' }), '#ffd6d6', 100),
  },
  scenes: [
    { say: { pt: 'A Central tem muitos ajudantes prontos. Mas um dia chega um trabalho que <b>nenhum deles sabe fazer</b>…', en: 'The Central has lots of ready-made helpers. But one day a job arrives that <b>none of them know how to do</b>…' },
      set: { w1: A(110, 290), w2: A(210, 290), w3: A(310, 290), weird: A(470, 270, { anim: 'shake' }) },
      bubbles: [{ x: 110, y: 220, text: { pt: 'Hã?', en: 'Huh?' } }, { x: 310, y: 220, text: { pt: 'Nunca vi isso!', en: 'Never seen that!' } }] },
    { say: { pt: '🔌 <b>Connector</b>: um adaptador de tomada pronto para conversar com um sistema famoso (Salesforce, Kafka, e-mail…). Encaixou, funcionou!', en: '🔌 <b>Connector</b>: a ready-made plug adapter for talking to a well-known system (Salesforce, Kafka, email…). Plug it in and it works!' },
      set: { weird: { anim: '' }, plug: A(560, 260, { anim: 'pulse' }), cable: A(570, 260), sf: A(700, 290) },
      then: [{ at: 1400, set: { weird: A(690, 240, { s: 0.7, anim: 'bob' }), plug: { anim: '' } } }] },
    { say: { pt: '📜 <b>Script mediator</b>: um bilhete com uma instrução curtinha em JavaScript. Bom para tarefas pequenas e rápidas.', en: '📜 <b>Script mediator</b>: a note with a short JavaScript instruction. Good for small, quick jobs.' },
      set: { ...hideAll('weird', 'plug', 'cable', 'sf'), scroll: A(260, 160, { anim: 'bob' }), w2: { anim: 'bob' } } },
    { say: { pt: '🤖 <b>Class mediator</b>: quando o trabalho é grande ou especial, você constrói um robô ajudante na oficina Java. No fim ele diz: “pode seguir” (<b>true</b>) ou “pare aqui” (<b>false</b>).', en: '🤖 <b>Class mediator</b>: when the job is big or special, you build a robot helper in the Java workshop. At the end it says “go on” (<b>true</b>) or “stop here” (<b>false</b>).' },
      set: { scroll: HIDE, w2: { anim: '' }, shop: A(690, 130), bot: A(690, 130, { s: 0.3 }) },
      then: [{ at: 500, set: { bot: A(520, 290, { s: 1.1, anim: 'bob' }) } }],
      bubbles: [{ x: 520, y: 200, text: { pt: 'return true → pode seguir!', en: 'return true → go on!' } }] },
    { say: { pt: '🧩 <b>Template</b>: um carimbo! Você faz o desenho uma vez e carimba em vários lugares, mudando só o nome ou o número.', en: '🧩 <b>Template</b>: a rubber stamp! You make the design once and stamp it in many places, changing only the name or number.' },
      set: { ...hideAll('shop', 'bot'), stamp: A(200, 160, { anim: 'bob' }) },
      then: [{ at: 500, set: { stamp: A(460, 170) } }, { at: 1000, set: { t1: A(460, 200) } },
        { at: 1500, set: { stamp: A(590, 170) } }, { at: 2000, set: { t2: A(590, 200) } },
        { at: 2500, set: { stamp: A(720, 170) } }, { at: 3000, set: { t3: A(720, 200) } }],
      ms: 6000 },
  ],
  legend: [
    ['🔌', { pt: 'Adaptador de tomada', en: 'Plug adapter' }, 'Connector'],
    ['📜', { pt: 'Bilhete de instrução', en: 'Instruction note' }, 'Script mediator'],
    ['🤖', { pt: 'Robô da oficina Java', en: 'Java workshop robot' }, 'Class mediator'],
    ['🧩', { pt: 'Carimbo', en: 'Rubber stamp' }, { pt: 'Sequence/endpoint template', en: 'Sequence/endpoint template' }],
  ],
});

// ---------------- 10. Observabilidade ----------------
export const s10 = (L) => ({
  title: { pt: 'O detetive da Central', en: 'The Central’s detective' },
  bg: 'indoor',
  actors: {
    door: `<rect x="-34" y="-80" width="68" height="120" rx="8" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/><circle cx="20" cy="-20" r="5" fill="${C.yellow}"/>`,
    cam: emo('📹', 46),
    rec: `<rect x="-36" y="-14" width="72" height="28" rx="8" fill="${C.white}" stroke="${C.ink}" stroke-width="3"/><circle cx="-18" cy="0" r="7" fill="${C.red}"/><text x="10" y="1" class="kid" font-size="14" font-weight="800" text-anchor="middle" dominant-baseline="central">REC</text>`,
    msg: letter(C.white, 'happy'),
    badge: note('#123', C.yellow, 60),
    watch: emo('⏱️', 40),
    stock: house(C.gray, L({ pt: 'Estoque lento', en: 'Slow stock' }), '🐢'),
    book: paper(['INFO   Pedido recebido', 'WARN   Estoque lento', 'ERROR  Não respondeu!', 'DEBUG  vip = sim'], C.white, 230, 78),
    panel: `<rect x="-120" y="-70" width="240" height="140" rx="12" fill="#34495e" stroke="${C.ink}" stroke-width="3"/>
      <text y="-42" class="kid" font-size="18" font-weight="900" text-anchor="middle" style="fill:#fff">ICP</text>
      ${[[-70, C.green], [-23, C.green], [23, C.green], [70, C.red]].map(([x, c]) => `<circle cx="${x}" cy="0" r="14" fill="${c}" stroke="${C.ink}" stroke-width="3"/>`).join('')}
      <rect x="-90" y="30" width="180" height="16" rx="8" fill="#95a5a6" stroke="${C.ink}" stroke-width="2"/><circle cx="-20" cy="38" r="11" fill="${C.yellow}" stroke="${C.ink}" stroke-width="3"/>`,
    det: person(C.brown, { hat: 'detective', item: '🔍' }),
  },
  scenes: [
    { say: { pt: '📹 <b>Wire logs</b>: uma câmera na porta grava TUDO que entra (<b>&gt;&gt;</b>) e sai (<b>&lt;&lt;</b>), letra por letra. Ótimo para investigar, mas gasta muito: desligue quando acabar!', en: '📹 <b>Wire logs</b>: a camera at the door records EVERYTHING coming in (<b>&gt;&gt;</b>) and going out (<b>&lt;&lt;</b>), byte by byte. Great for investigating, but costly: switch it off when done!' },
      set: { door: A(130, 290), cam: A(130, 150, { anim: 'shake' }), rec: A(220, 110, { anim: 'blink' }), msg: A(40, 300) },
      then: [{ at: 500, set: { msg: A(250, 300, { anim: 'bob' }) } }],
      bubbles: [{ x: 300, y: 230, text: '>> POST /pedidos' }] },
    { say: { pt: '🎫 <b>Correlation logs</b>: cada carta ganha um crachá com número e um cronômetro. Assim a gente sabe quanto tempo ela ficou em cada lugar.', en: '🎫 <b>Correlation logs</b>: every letter gets a badge with a number and a stopwatch. That way we know how long it spent at each place.' },
      set: { cam: { anim: '' }, badge: A(250, 265), watch: A(320, 250, { anim: 'pulse' }), stock: A(680, 290) },
      then: [{ at: 500, set: { msg: A(560, 300, { anim: 'bob' }), badge: A(560, 265), watch: A(630, 250, { anim: 'pulse' }) } }],
      bubbles: [{ x: 640, y: 180, text: '⏱️ 30 s!' }] },
    { say: { pt: '📒 <b>Logs</b>: o caderno de anotações da Central. Dá para escolher quanto anotar: só erros (ERROR), avisos (WARN), informações (INFO) ou tudo (DEBUG).', en: '📒 <b>Logs</b>: the Central’s notebook. You choose how much to write: only errors (ERROR), warnings (WARN), info (INFO) or everything (DEBUG).' },
      set: { ...hideAll('door', 'cam', 'rec', 'msg', 'badge', 'watch'), stock: HIDE, book: A(400, 200, { anim: 'pulse' }) } },
    { say: { pt: '🖥️ <b>ICP</b>: a sala de controle. De lá dá para ver todas as Centrais, ligar e desligar coisas e mudar o quanto o caderno anota, <b>sem desligar a Central</b>.', en: '🖥️ <b>ICP</b>: the control room. From there you see every Central, switch things on and off and change how much the notebook records, <b>without turning the Central off</b>.' },
      set: { book: HIDE, panel: A(400, 210, { anim: '' }) } },
    { say: { pt: '🕵️ Com tudo isso, o detetive descobre rapidinho: “A carta #123 esperou 30 segundos no estoque. O problema está lá!”', en: '🕵️ With all this, the detective finds it fast: “Letter #123 waited 30 seconds at the stock house. That’s where the problem is!”' },
      set: { panel: HIDE, stock: A(660, 290), msg: A(540, 300), badge: A(540, 265), det: A(300, 290, { anim: 'bob' }) },
      then: [{ at: 600, set: { det: A(440, 290, { anim: 'bob' }) } }],
      bubbles: [{ x: 440, y: 205, text: { pt: 'Achei! 🐢', en: 'Found it! 🐢' } }] },
  ],
  legend: [
    ['📹', { pt: 'Câmera da porta', en: 'Door camera' }, 'Wire logs'],
    ['🎫', { pt: 'Crachá + cronômetro', en: 'Badge + stopwatch' }, 'Correlation logs'],
    ['📒', { pt: 'Caderno', en: 'Notebook' }, { pt: 'Logs (log4j2) e níveis', en: 'Logs (log4j2) and levels' }],
    ['🖥️', { pt: 'Sala de controle', en: 'Control room' }, 'ICP (Integration Control Plane)'],
  ],
});

// ---------------- 11. Deploy ----------------
export const s11 = (L) => ({
  title: { pt: 'Mudando a Central de lugar', en: 'Moving the Central' },
  bg: 'town',
  actors: {
    p1: paper(['API'], C.white, 70, 30), p2: paper(['Sequence'], C.white, 90, 30), p3: paper(['Endpoint'], C.white, 90, 30),
    box: `${emo('📦', 70)}<text y="50" class="kid" font-size="16" font-weight="900" text-anchor="middle">.car</text>`,
    truck: emo('🚚', 80),
    whale: `${emo('🐳', 54)}<text y="42" class="kid" font-size="14" font-weight="800" text-anchor="middle">Docker</text>`,
    c1: central('MI'), c2: central('MI'), c3: central('MI'),
    k8s: sign('☸️ Kubernetes', C.blue, 16),
    d1: sign(L({ pt: 'Porta 8290', en: 'Door 8290' }), C.yellow, 14),
    d2: sign(L({ pt: 'Porta 8290', en: 'Door 8290' }), C.yellow, 14),
    d2b: sign(L({ pt: 'Porta 8293', en: 'Door 8293' }), C.green, 14),
    bang: emo('❗', 46),
    off: sign('offset = 3', C.white, 14),
    pass: paper([L({ pt: 'senha: ••••', en: 'password: ••••' })], '#ffb3b3', 130, 30),
    safe: `${emo('🔐', 70)}<text y="52" class="kid" font-size="15" font-weight="800" text-anchor="middle">Secure Vault</text>`,
  },
  scenes: [
    { say: { pt: 'Tudo o que a Central sabe fazer (APIs, esteiras, carteiros) é guardado numa caixa: a <b>CApp</b>, um arquivo <b>.car</b>.', en: 'Everything the Central knows how to do (APIs, belts, carriers) is packed in a box: the <b>CApp</b>, a <b>.car</b> file.' },
      set: { p1: A(120, 120), p2: A(240, 100), p3: A(360, 120), box: A(260, 280) },
      then: [{ at: 700, set: { p1: A(255, 270, { s: 0.3 }), p2: A(260, 270, { s: 0.3 }), p3: A(265, 270, { s: 0.3 }) } }, { at: 1800, set: { ...hideAll('p1', 'p2', 'p3'), box: { anim: 'pulse' } } }] },
    { say: { pt: 'Um caminhão leva a caixa para uma Central novinha, montada sempre igualzinha a partir de uma planta: a <b>imagem Docker</b> 🐳.', en: 'A truck takes the box to a brand-new Central, always built exactly the same from a blueprint: the <b>Docker image</b> 🐳.' },
      set: { box: A(120, 290, { s: 0.6, anim: '' }), truck: A(110, 320), whale: A(640, 110, { anim: 'bob' }), c1: A(640, 280, { s: 0.8 }) },
      then: [{ at: 400, set: { truck: A(500, 320), box: A(510, 290, { s: 0.6 }) } }, { at: 1800, set: { box: A(640, 300, { s: 0.3 }) } }] },
    { say: { pt: 'Precisa de mais força? Monte <b>várias Centrais iguais</b> lado a lado. Se uma cair, as outras continuam trabalhando (réplicas no <b>Kubernetes</b>).', en: 'Need more power? Build <b>several identical Centrals</b> side by side. If one falls over, the others keep working (replicas on <b>Kubernetes</b>).' },
      set: { ...hideAll('box', 'truck', 'whale'), c1: A(170, 260, { s: 0.75 }), c2: A(400, 260, { s: 0.75 }), c3: A(630, 260, { s: 0.75 }), k8s: A(400, 70, { anim: 'pulse' }) } },
    { say: { pt: 'Duas Centrais na <b>mesma rua</b> (mesma máquina) não podem ter o mesmo número de porta. O <b>offset</b> soma um valor em todos os números: a porta 8290 vira 8293.', en: 'Two Centrals on the <b>same street</b> (same machine) can’t share a door number. The <b>offset</b> adds a value to every number: door 8290 becomes 8293.' },
      set: { c3: HIDE, k8s: HIDE, c1: A(230, 250, { s: 0.75 }), c2: A(570, 250, { s: 0.75 }), d1: A(230, 345), d2: A(570, 345), bang: A(400, 200, { anim: 'shake' }) },
      then: [{ at: 1800, set: { bang: HIDE, d2: HIDE, d2b: A(570, 345, { anim: 'pulse' }), off: A(570, 120) } }] },
    { say: { pt: '🔐 Senhas não ficam escritas na parede! Elas vão para um cofre, o <b>Secure Vault</b>, e a Central só pega a chave na hora que precisa.', en: '🔐 Passwords are never written on the wall! They go into a safe, the <b>Secure Vault</b>, and the Central only takes the key when it needs it.' },
      set: { ...hideAll('c2', 'd1', 'd2b', 'off'), c1: A(170, 250, { s: 0.75 }), pass: A(380, 160), safe: A(600, 250) },
      then: [{ at: 700, set: { pass: A(600, 240, { s: 0.3 }) } }, { at: 1700, set: { pass: HIDE, safe: { anim: 'pulse' } } }] },
  ],
  legend: [
    ['📦', { pt: 'Caixa', en: 'Box' }, 'CApp (.car)'],
    ['🐳', { pt: 'Planta da Central', en: 'Central blueprint' }, { pt: 'Imagem Docker', en: 'Docker image' }],
    ['🏤🏤', { pt: 'Centrais iguais', en: 'Identical Centrals' }, { pt: 'Réplicas no Kubernetes', en: 'Kubernetes replicas' }],
    ['🔢', { pt: 'Número da porta', en: 'Door number' }, { pt: 'Porta + offset', en: 'Port + offset' }],
    ['🔐', { pt: 'Cofre', en: 'Safe' }, 'Secure Vault'],
  ],
});

// ---------------- 12. Testes ----------------
export const s12 = (L) => ({
  title: { pt: 'O ensaio antes da estreia', en: 'The rehearsal before opening night' },
  bg: 'indoor',
  actors: {
    banner: sign(L({ pt: 'Ensaio geral 🎬', en: 'Dress rehearsal 🎬' }), C.yellow, 20),
    belt: belt(320),
    w: person(C.green, { hat: 'helmet', item: '🎨' }),
    real: house(C.green, L({ pt: 'Estoque de verdade', en: 'Real stock' }), '📦'),
    mock: house('#f5deb3', L({ pt: 'Boneco (mock)', en: 'Dummy (mock)' }), '🧸'),
    msg: letter('#e5dbff', 'happy', L({ pt: 'teste', en: 'test' })),
    reply: letter('#c8f7dc', 'happy'),
    insp: person(C.purple, { item: '📋' }),
    ok1: emo('✅', 34), ok2: emo('✅', 34), bad: emo('❌', 40),
  },
  scenes: [
    { say: { pt: 'Antes de abrir a Central para clientes de verdade, fazemos um <b>ensaio</b>. Ninguém quer descobrir um erro com o cliente esperando!', en: 'Before opening the Central to real customers we hold a <b>rehearsal</b>. Nobody wants to find a bug with a customer waiting!' },
      set: { banner: A(400, 70, { anim: 'pulse' }), belt: A(330, 330), w: A(330, 270), real: A(660, 290) } },
    { say: { pt: '🧸 Em vez do estoque de verdade, colocamos um <b>boneco</b> que finge ser o estoque e sempre responde a mesma coisa. Esse boneco é o <b>mock service</b>.', en: '🧸 Instead of the real stock room we put in a <b>dummy</b> that pretends to be it and always answers the same thing. That dummy is the <b>mock service</b>.' },
      set: { banner: { anim: '' }, real: HIDE, mock: A(660, 290, { anim: 'bob' }) } },
    { say: { pt: '✉️ Mandamos uma <b>carta de teste</b> (o <b>test case</b>) e deixamos a esteira trabalhar como se fosse de verdade.', en: '✉️ We send a <b>test letter</b> (the <b>test case</b>) and let the belt work as if it were real.' },
      set: { mock: { anim: '' }, msg: A(80, 300, { anim: 'bob' }) },
      then: [{ at: 300, set: { msg: A(330, 310, { anim: 'bob' }), w: { anim: 'bob' } } }, { at: 1500, set: { msg: A(600, 270, { anim: 'bob' }), w: { anim: '' } } },
        { at: 2600, set: { msg: HIDE, reply: A(600, 270) } }, { at: 3200, set: { reply: A(130, 300, { anim: 'bob' }) } }],
      ms: 6000 },
    { say: { pt: '📋 O inspetor confere a resposta: “Diz VIP = sim? ✅ O prazo está certo? ✅”. Cada conferência é uma <b>assertion</b>.', en: '📋 The inspector checks the reply: “Does it say VIP = yes? ✅ Is the delivery time right? ✅”. Each check is an <b>assertion</b>.' },
      set: { insp: A(200, 290, { anim: 'bob' }), ok1: A(120, 120), ok2: A(170, 105) } },
    { say: { pt: 'Se alguma conferência der ❌, a gente descobre o erro no ensaio, e não com um cliente de verdade! E dá para rodar o ensaio automático toda vez que alguém muda algo (no CI).', en: 'If any check gives ❌, we catch the bug in rehearsal, not with a real customer! And the rehearsal can run automatically every time someone changes something (in CI).' },
      set: { insp: { anim: 'shake' }, bad: A(225, 95, { anim: 'pulse' }) },
      bubbles: [{ x: 200, y: 215, text: { pt: 'Opa! Achei um erro!', en: 'Oops! Found a bug!' } }] },
  ],
  legend: [
    ['🎬', { pt: 'Ensaio', en: 'Rehearsal' }, { pt: 'Teste unitário Synapse', en: 'Synapse unit test' }],
    ['🧸', { pt: 'Boneco', en: 'Dummy' }, 'Mock service'],
    ['✉️', { pt: 'Carta de teste', en: 'Test letter' }, 'Test case (input)'],
    ['📋', { pt: 'Conferências', en: 'Checks' }, 'Assertions (assertEquals, assertNotNull)'],
  ],
});
