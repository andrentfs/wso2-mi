// Historinhas das lições 1 a 4. Analogia geral: o MI é a "Central dos Correios" da cidade.
import { C, letter, person, house, central, sign, emo, belt, roads, note } from './actors.js';

export const A = (x, y, more = {}) => ({ x, y, o: 1, ...more });
export const HIDE = { o: 0 };

// ---------------- 1. Por que integrar ----------------
const SHOPS = [[120, 130], [400, 85], [680, 130], [120, 310], [400, 335], [680, 310]];
const SHOP_ART = [
  [C.yellow, { pt: 'Padaria', en: 'Bakery' }, '🥖'], [C.blue, { pt: 'Banco', en: 'Bank' }, '🏦'], [C.green, { pt: 'Escola', en: 'School' }, '🏫'],
  [C.pink, { pt: 'Clínica', en: 'Clinic' }, '🏥'], [C.purple, { pt: 'Loja', en: 'Store' }, '🛒'], [C.gray, { pt: 'Fábrica', en: 'Factory' }, '🏭'],
];
const pairs = [];
for (let i = 0; i < SHOPS.length; i++) for (let j = i + 1; j < SHOPS.length; j++) pairs.push([SHOPS[i], SHOPS[j]]);
const MID = [400, 215];

export const s01 = (L) => ({
  title: { pt: 'A cidade das lojas que não se entendiam', en: 'The town where shops could not understand each other' },
  bg: 'town',
  actors: {
    spaghetti: roads(pairs, null, 5),
    star: roads(SHOPS.map((p) => [p, MID]), C.orange, 7),
    ...Object.fromEntries(SHOP_ART.map(([c, name, ic], i) => [`shop${i}`, house(c, L(name), ic)])),
    dizzy: SHOPS.map(([x, y]) => `<g transform="translate(${x + 46},${y - 58})">${emo('😵‍💫', 28)}</g>`).join(''),
    central: central('MI'),
    msg: letter(C.white, 'happy'),
  },
  scenes: [
    { say: { pt: 'Imagine uma cidade com várias lojas. Cada loja é um <b>sistema</b> de uma empresa: o caixa, o estoque, o site, o banco…', en: 'Picture a town with many shops. Each shop is one of a company’s <b>systems</b>: the till, the stock room, the website, the bank…' },
      set: Object.fromEntries(SHOPS.map(([x, y], i) => [`shop${i}`, A(x, y)])) },
    { say: { pt: 'Todo mundo precisa mandar recados para todo mundo. Se cada loja abrir uma estrada até cada outra loja… olha a bagunça! Com 6 lojas já são <b>15 estradas</b>.', en: 'Everyone needs to send notes to everyone. If each shop builds a road to every other shop… what a mess! With 6 shops that is already <b>15 roads</b>.' },
      set: { spaghetti: A(0, 0) } },
    { say: { pt: 'E pior: cada loja fala uma <b>língua diferente</b>. Ninguém se entende!', en: 'Even worse: each shop speaks a <b>different language</b>. Nobody understands anybody!' },
      set: { dizzy: A(0, 0, { anim: 'shake' }) },
      bubbles: [{ x: 120, y: 75, text: { pt: 'Eu falo JSON!', en: 'I speak JSON!' } }, { x: 400, y: 30, text: { pt: 'Eu só entendo XML!', en: 'I only get XML!' } }, { x: 680, y: 255, text: { pt: 'E eu só leio arquivos!', en: 'I only read files!' } }] },
    { predict: {"q": {"pt": "Como resolver essa bagunça de estradas e línguas?", "en": "How do we fix this mess of roads and languages?"}, "options": [{"pt": "Construir ainda mais estradas", "en": "Build even more roads"}, {"pt": "Colocar uma central no meio que traduz e entrega", "en": "Put a central in the middle that translates and delivers"}, {"pt": "Proibir as lojas de conversar", "en": "Forbid the shops from talking"}], "a": 1},
      say: { pt: 'Então a cidade constrói uma <b>Central dos Correios</b> bem no meio. Essa Central é o <b>MI</b> (Micro Integrator).', en: 'So the town builds a <b>Post Office Central</b> right in the middle. That Central is <b>MI</b> (Micro Integrator).' },
      set: { spaghetti: HIDE, dizzy: HIDE, star: A(0, 0), central: A(400, 215, { s: 0.85, anim: 'pulse' }) } },
    { say: { pt: 'Agora a padaria entrega a carta na Central. A Central <b>traduz</b>, decide <b>para onde vai</b> e <b>entrega</b> no banco.', en: 'Now the bakery drops its letter at the Central. The Central <b>translates</b> it, decides <b>where it goes</b> and <b>delivers</b> it to the bank.' },
      set: { central: { anim: '' }, msg: A(170, 150, { anim: 'bob' }) },
      then: [{ at: 300, set: { msg: A(400, 215, { anim: 'bob' }) } }, { at: 1900, set: { msg: A(400, 120, { anim: 'bob' }) } }],
      ms: 5200 },
    { say: { pt: 'Cada loja só precisa de <b>UMA estrada</b>: até a Central. Menos bagunça, menos erro, e dá para trocar uma loja sem mexer nas outras. 🎉', en: 'Each shop only needs <b>ONE road</b>: to the Central. Less mess, fewer mistakes, and you can swap a shop without touching the others. 🎉' },
      set: { msg: HIDE },
      bubbles: [{ x: 120, y: 75, text: '😄' }, { x: 680, y: 75, text: '😄' }, { x: 120, y: 255, text: '😄' }, { x: 680, y: 255, text: '😄' }] },
  ],
  legend: [
    ['🏠', { pt: 'Loja', en: 'Shop' }, { pt: 'Sistema (ERP, CRM, banco, site)', en: 'System (ERP, CRM, bank, website)' }],
    ['✉️', { pt: 'Carta', en: 'Letter' }, { pt: 'Mensagem', en: 'Message' }],
    ['🏤', { pt: 'Central dos Correios', en: 'Post Office Central' }, 'WSO2 Integrator: MI'],
    ['🛣️', { pt: 'Estrada', en: 'Road' }, { pt: 'Integração/conexão', en: 'Integration/connection' }],
  ],
});

// ---------------- 2. O MI por dentro ----------------
export const s02 = (L) => ({
  title: { pt: 'A viagem da carta da Ana', en: 'Ana’s letter goes on a trip' },
  bg: 'indoor',
  actors: {
    belt: belt(250),
    door: `<rect x="-34" y="-80" width="68" height="120" rx="8" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/><circle cx="20" cy="-20" r="5" fill="${C.yellow}"/>`,
    doorSign: sign(L({ pt: 'Porta 8290', en: 'Door 8290' }), C.yellow, 14),
    ana: person(C.pink, { hat: 'bow' }),
    recep: person(C.purple, { item: '📋' }),
    recepSign: sign('/pedidos', C.white, 14),
    w1: person(C.green, { hat: 'helmet', item: '📝' }),
    w2: person(C.blue, { hat: 'helmet', item: '🎨' }),
    mail: person(C.blue, { hat: 'cap', item: '👜' }),
    stock: house(C.green, L({ pt: 'Estoque', en: 'Stock' }), '📦'),
    msg: letter(C.white, 'happy'),
    reply: letter('#c8f7dc', 'happy'),
  },
  scenes: [
    { say: { pt: 'A Ana quer fazer um pedido. Ela escreve uma carta (a <b>mensagem</b>) e leva até a Central.', en: 'Ana wants to place an order. She writes a letter (the <b>message</b>) and brings it to the Central.' },
      set: { ana: A(60, 300), msg: A(100, 290, { anim: 'bob' }), door: A(160, 290), doorSign: A(160, 175), belt: A(470, 335), recep: A(270, 295), recepSign: A(270, 210), w1: A(400, 290), w2: A(520, 290), mail: A(640, 295), stock: A(745, 300) },
      bubbles: [{ x: 60, y: 235, text: { pt: 'Quero 2 cafés!', en: 'Two coffees, please!' } }] },
    { say: { pt: 'A carta entra pela <b>porta número 8290</b>. Essa porta é o <b>transporte HTTP</b>: o porteiro só recebe a carta e passa adiante, sem abrir à toa. Por isso o MI é rápido!', en: 'The letter comes in through <b>door number 8290</b>. That door is the <b>HTTP transport</b>: it just takes the letter and passes it on without opening it for no reason. That is why MI is fast!' },
      set: { msg: A(160, 285, { anim: 'bob' }), doorSign: { anim: 'pulse' } } },
    { predict: {"q": {"pt": "Como a recepção sabe para qual sala mandar a carta?", "en": "How does the front desk know which room gets the letter?"}, "options": [{"pt": "Lê o endereço por fora (método + caminho)", "en": "Reads the address outside (method + path)"}, {"pt": "Abre e lê a carta inteira", "en": "Opens and reads the whole letter"}, {"pt": "Sorteia uma sala", "en": "Picks a room at random"}], "a": 0, "why": {"pt": "Ler só o endereço é rápido; o MI escolhe o resource pelo método e pelo caminho.", "en": "Reading just the address is fast; MI picks the resource by method and path."}},
      say: { pt: 'A recepcionista lê o endereço escrito por fora: <b>POST /pedidos</b>. Ela sabe qual sala cuida disso. Essa recepção é a <b>API</b>, e cada sala é um <b>resource</b>.', en: 'The receptionist reads the address on the outside: <b>POST /pedidos</b>. She knows which room handles it. That front desk is the <b>API</b>, and each room is a <b>resource</b>.' },
      set: { doorSign: { anim: '' }, msg: A(300, 250, { anim: 'bob' }), recepSign: { anim: 'pulse' } },
      bubbles: [{ x: 270, y: 150, text: { pt: 'Pedido? Sala /pedidos!', en: 'An order? Room /pedidos!' } }] },
    { say: { pt: 'Na sala tem uma <b>esteira</b> com ajudantes. Cada ajudante faz UMA tarefa: um anota, outro reescreve. A esteira é a <b>sequence</b> e cada ajudante é um <b>mediator</b>.', en: 'In the room there is a <b>conveyor belt</b> with helpers. Each helper does ONE job: one writes notes, another rewrites. The belt is the <b>sequence</b> and each helper is a <b>mediator</b>.' },
      set: { recepSign: { anim: '' }, msg: A(380, 310), w1: { anim: 'bob' } },
      then: [{ at: 1500, set: { msg: A(510, 310), w1: { anim: '' }, w2: { anim: 'bob' } } }] },
    { predict: {"q": {"pt": "A carta precisa de uma informação do estoque, que fica fora da Central. Quem leva?", "en": "The letter needs info from the stock room, outside the Central. Who takes it?"}, "options": [{"pt": "A recepcionista", "en": "The receptionist"}, {"pt": "O carteiro, que sabe o endereço do estoque", "en": "The mail carrier, who knows the stock room’s address"}, {"pt": "A própria Ana", "en": "Ana herself"}], "a": 1},
      say: { pt: 'Precisa perguntar ao estoque? O carteiro (o <b>endpoint</b>) sabe o endereço do estoque e leva a carta até lá.', en: 'Need to ask the stock room? The mail carrier (the <b>endpoint</b>) knows the stock room’s address and takes the letter there.' },
      set: { w2: { anim: '' }, msg: A(640, 270, { anim: 'bob' }), mail: { anim: 'bob' } },
      then: [{ at: 1300, set: { msg: A(710, 250, { anim: 'bob' }), mail: A(690, 295, { anim: 'bob' }) } }] },
    { say: { pt: 'O estoque responde (carta verde!). A resposta volta pela esteira, alguém ajeita, e o <b>Respond</b> entrega de volta para a Ana. 🎉', en: 'The stock room answers (green letter!). The reply rides back along the belt, someone tidies it up, and <b>Respond</b> hands it back to Ana. 🎉' },
      set: { msg: HIDE, mail: A(640, 295), reply: A(720, 250, { anim: 'bob' }) },
      then: [{ at: 300, set: { reply: A(470, 310, { anim: 'bob' }) } }, { at: 1600, set: { reply: A(110, 260, { anim: 'bob' }), ana: { anim: 'bob' } } }],
      ms: 5600 },
  ],
  legend: [
    ['🚪', { pt: 'Porta 8290', en: 'Door 8290' }, { pt: 'Transporte HTTP (Passthrough)', en: 'HTTP transport (Passthrough)' }],
    ['🧑‍💼', { pt: 'Recepção', en: 'Front desk' }, { pt: 'API + resource', en: 'API + resource' }],
    ['🛤️', { pt: 'Esteira', en: 'Conveyor belt' }, 'Sequence'],
    ['👷', { pt: 'Ajudantes', en: 'Helpers' }, 'Mediators'],
    ['📬', { pt: 'Carteiro', en: 'Mail carrier' }, 'Endpoint'],
    ['📦', { pt: 'Estoque', en: 'Stock room' }, { pt: 'Backend (outro sistema)', en: 'Backend (another system)' }],
  ],
});

// ---------------- 3. Gatilhos ----------------
export const s03 = (L) => ({
  title: { pt: 'Os 4 jeitos de uma carta entrar', en: 'The 4 ways a letter gets in' },
  bg: 'town',
  actors: {
    central: central('MI'),
    kid: person(C.pink, { hat: 'bow' }),
    apiSign: sign('1 · API', C.yellow),
    old: house(C.gray, L({ pt: 'Sistema antigo', en: 'Old system' }), '🦕'),
    mask: emo('🎭', 46),
    proxySign: sign('2 · Proxy', C.yellow),
    box: emo('📫', 58),
    queue: [0, 1, 2].map((i) => `<g transform="translate(${i * 26 - 26},0)"><rect x="-11" y="-8" width="22" height="16" rx="3" fill="#fff" stroke="${C.ink}" stroke-width="2"/></g>`).join(''),
    helper: person(C.green, { hat: 'helmet' }),
    inSign: sign('3 · Inbound', C.yellow),
    alarm: emo('⏰', 58),
    taskSign: sign('4 · Task', C.yellow),
    m1: letter(C.white, 'happy'),
    m2: letter('#e5dbff', 'happy'),
    m3: letter('#fff3bf', 'happy'),
    m4: letter('#c8f7dc', 'happy'),
    addr: sign('/pedidos/42', C.white, 15),
    tag: note('id = 42', C.yellow, 84),
  },
  scenes: [
    { say: { pt: 'A Central não faz nada sozinha: ela fica esperando uma carta <b>CHEGAR</b>. Existem 4 jeitos de uma carta entrar. Esses jeitos se chamam <b>gatilhos</b>.', en: 'The Central does nothing on its own: it waits for a letter to <b>ARRIVE</b>. There are 4 ways for a letter to get in. They are called <b>triggers</b>.' },
      set: { central: A(400, 230) } },
    { say: { pt: '1️⃣ <b>API</b>: alguém vem até o balcão e entrega a carta na hora, pela internet (HTTP). É o jeito mais comum.', en: '1️⃣ <b>API</b>: someone walks up to the counter and hands over the letter right away, over the internet (HTTP). The most common way.' },
      set: { kid: A(110, 300), apiSign: A(110, 205), m1: A(150, 280, { anim: 'bob' }) },
      then: [{ at: 400, set: { m1: A(330, 250, { anim: 'bob' }) } }] },
    { say: { pt: '2️⃣ <b>Proxy Service</b>: um “disfarce” na frente de um sistema antigo. Quem chama acha que fala com o sistema, mas a carta passa pela Central antes.', en: '2️⃣ <b>Proxy Service</b>: a “disguise” in front of an old system. Callers think they talk to that system, but the letter goes through the Central first.' },
      set: { m1: HIDE, old: A(110, 120), mask: A(185, 120, { anim: 'shake' }), proxySign: A(110, 40), m2: A(190, 160, { anim: 'bob' }) },
      then: [{ at: 500, set: { m2: A(330, 210, { anim: 'bob' }) } }] },
    { say: { pt: '3️⃣ <b>Inbound Endpoint</b>: um ajudante fica de olho numa caixa de correio (uma fila como Kafka ou RabbitMQ, ou uma pasta de arquivos) e traz cada carta que aparece.', en: '3️⃣ <b>Inbound Endpoint</b>: a helper keeps an eye on a mailbox (a queue such as Kafka or RabbitMQ, or a folder of files) and brings in every letter that shows up.' },
      set: { m2: HIDE, box: A(690, 300), queue: A(690, 245), inSign: A(690, 190), helper: A(560, 305, { anim: 'bob' }) },
      then: [{ at: 300, set: { helper: A(640, 305, { anim: 'bob' }) } }, { at: 1500, set: { m3: A(640, 260, { anim: 'bob' }), queue: { x: 703 } } }, { at: 2600, set: { helper: A(520, 305, { anim: 'bob' }), m3: A(480, 260, { anim: 'bob' }) } }],
      ms: 5600 },
    { predict: {"q": {"pt": "Ninguém mandou carta, mas a cada 5 minutos alguém precisa conferir o estoque. Qual gatilho usar?", "en": "Nobody sent a letter, but every 5 minutes someone must check the stock. Which trigger?"}, "options": ["API", "Inbound Endpoint", "Scheduled Task"], "a": 2},
      say: { pt: '4️⃣ <b>Scheduled Task</b>: um despertador! De tempos em tempos (ex.: a cada 5 minutos) ele cria uma carta sozinho: “hora de conferir o estoque!”.', en: '4️⃣ <b>Scheduled Task</b>: an alarm clock! Every so often (say, every 5 minutes) it creates a letter by itself: “time to check the stock!”.' },
      set: { m3: HIDE, helper: { anim: '' }, alarm: A(690, 110, { anim: 'shake' }), taskSign: A(690, 40), m4: A(690, 110) },
      then: [{ at: 500, set: { m4: A(480, 180, { anim: 'bob' }) } }],
      bubbles: [{ x: 690, y: 75, text: 'Trimmm! ⏰' }] },
    { say: { pt: 'Quando a carta chega pela API, a recepção lê o endereço (<b>/pedidos/42</b>) e escolhe a sala certa. O número <b>42</b> vira um bilhetinho que a sala pode usar.', en: 'When a letter comes through the API, the front desk reads the address (<b>/pedidos/42</b>) and picks the right room. The number <b>42</b> becomes a sticky note the room can use.' },
      set: { m4: HIDE, alarm: { anim: '' }, m1: A(400, 330, { s: 1.4 }), addr: A(400, 285, { anim: 'pulse' }) },
      then: [{ at: 1500, set: { tag: A(470, 345, { anim: 'bob' }), addr: { anim: '' } } }] },
  ],
  legend: [
    ['🧒', { pt: 'Balcão', en: 'Counter' }, 'REST API'],
    ['🎭', { pt: 'Disfarce', en: 'Disguise' }, 'Proxy Service'],
    ['📫', { pt: 'Caixa vigiada', en: 'Watched mailbox' }, 'Inbound Endpoint (Kafka, JMS, arquivo…)'],
    ['⏰', { pt: 'Despertador', en: 'Alarm clock' }, 'Scheduled Task'],
    ['🟨', { pt: 'Bilhete com o 42', en: 'Note with 42' }, { pt: 'Variável de caminho (uri.var.id)', en: 'Path variable (uri.var.id)' }],
  ],
});

// ---------------- 4. Laboratório de mediação ----------------
const STATIONS = [130, 245, 360, 475, 590, 705];
export const s04 = (L) => ({
  title: { pt: 'A esteira dos ajudantes', en: 'The helpers’ conveyor belt' },
  bg: 'indoor',
  actors: {
    belt: belt(720),
    w0: person(C.gray, { hat: 'helmet', item: '📝' }),
    w1: person(C.purple, { hat: 'helmet', item: '🏷️' }),
    w2: person(C.orange, { hat: 'helmet', item: '🚦' }),
    w3: person(C.yellow, { hat: 'helmet', item: '🎨' }),
    w4: person(C.green, { hat: 'helmet', item: '📞' }),
    w5: person(C.blue, { hat: 'helmet', item: '📮' }),
    labels: STATIONS.map((x, i) => `<g transform="translate(${x},392)"><text class="kid" font-size="14" font-weight="800" text-anchor="middle">${['Log', 'Variable', 'Filter', 'PayloadFactory', 'Call', 'Respond'][i]}</text></g>`).join(''),
    msg: letter(C.white, 'happy'),
    msg2: letter('#ffe8a3', 'wink'),
    tag: note('VIP ✓', C.yellow, 64),
    trash: emo('🗑️', 40),
    ambulance: emo('🚑', 44),
  },
  scenes: [
    { say: { pt: 'Dentro da sala, a carta anda numa esteira. Vamos conhecer os ajudantes: cada um é um <b>mediator</b>!', en: 'Inside the room, the letter rides a conveyor belt. Let’s meet the helpers: each one is a <b>mediator</b>!' },
      set: { belt: A(400, 340), labels: A(0, 0), ...Object.fromEntries(STATIONS.map((x, i) => [`w${i}`, A(x, 262, { s: 1.25 })])), msg: A(40, 318) } },
    { say: { pt: '📝 <b>Log</b>: o escrivão anota no caderno que a carta passou. Se der problema depois, a gente lê o caderno e descobre o que aconteceu.', en: '📝 <b>Log</b>: the clerk writes in a notebook that the letter went by. If something goes wrong later, we read the notebook to find out what happened.' },
      set: { msg: A(STATIONS[0], 318), w0: { anim: 'bob' } },
      bubbles: [{ x: STATIONS[0], y: 165, text: { pt: 'Anotado!', en: 'Noted!' } }] },
    { say: { pt: '🏷️ <b>Variable</b>: cola uma etiqueta com uma informação para usar depois. Ex.: “VIP = sim”.', en: '🏷️ <b>Variable</b>: sticks on a label with something to use later. E.g. “VIP = yes”.' },
      set: { w0: { anim: '' }, msg: A(STATIONS[1], 318), w1: { anim: 'bob' }, tag: A(STATIONS[1] + 4, 290) } },
    { predict: {"q": {"pt": "O pedido é de R$ 150. O guarda pergunta: “mais de R$ 100?”. O que acontece com a carta?", "en": "The order is $150. The guard asks: “over $100?”. What happens to the letter?"}, "options": [{"pt": "Segue em frente", "en": "It goes on"}, {"pt": "Vai para o lixo", "en": "It goes in the bin"}, {"pt": "Volta para a Ana", "en": "It goes back to Ana"}], "a": 0},
      say: { pt: '🚦 <b>Filter</b>: o guarda faz uma pergunta. Se a resposta for SIM, a carta segue; se for NÃO, ela pode ir para o lixo com o <b>Drop</b> 🗑️.', en: '🚦 <b>Filter</b>: the guard asks a question. If the answer is YES, the letter goes on; if NO, it can go in the bin with <b>Drop</b> 🗑️.' },
      set: { w1: { anim: '' }, msg: A(STATIONS[2], 318), tag: A(STATIONS[2] + 4, 290), w2: { anim: 'bob' }, trash: A(STATIONS[2] + 56, 372) },
      bubbles: [{ x: STATIONS[2], y: 165, text: { pt: 'Mais de R$100? Pode passar! ✅', en: 'Over $100? Go ahead! ✅' } }] },
    { say: { pt: '🎨 <b>PayloadFactory</b>: reescreve a carta num modelo novo, trocando só os pedaços que mudam, como preencher um formulário.', en: '🎨 <b>PayloadFactory</b>: rewrites the letter from a template, swapping only the parts that change, like filling in a form.' },
      set: { w2: { anim: '' }, trash: HIDE, msg: A(STATIONS[3], 318), tag: A(STATIONS[3] + 4, 290), w3: { anim: 'shake' } },
      then: [{ at: 1300, set: { msg: HIDE, msg2: A(STATIONS[3], 318) } }] },
    { predict: {"q": {"pt": "O ajudante liga para o estoque. Quando a resposta chega, para onde ela vai?", "en": "The helper phones the stock room. When the answer comes back, where does it go?"}, "options": [{"pt": "Para o próximo ajudante da mesma esteira", "en": "To the next helper on the same belt"}, {"pt": "Direto para a Ana", "en": "Straight to Ana"}, {"pt": "Para o lixo", "en": "Into the bin"}], "a": 0, "why": {"pt": "Com o Call, a resposta continua na mesma sequence.", "en": "With Call, the response continues in the same sequence."}},
      say: { pt: '📞 <b>Call</b>: liga para outro sistema e <b>espera</b> a resposta. A resposta continua na mesma esteira.', en: '📞 <b>Call</b>: phones another system and <b>waits</b> for the answer. The answer carries on along the same belt.' },
      set: { w3: { anim: '' }, msg: HIDE, msg2: A(STATIONS[4], 318), tag: A(STATIONS[4] + 4, 290), w4: { anim: 'bob' } },
      bubbles: [{ x: STATIONS[4], y: 165, text: { pt: 'Alô, estoque? Tem café?', en: 'Hello, stock? Any coffee?' } }] },
    { say: { pt: '📮 <b>Respond</b>: devolve a carta para quem pediu. Fim da viagem! Se algo quebrar no meio, a carta vai para a <b>sala de emergência</b> 🚑 (a <b>fault sequence</b>).', en: '📮 <b>Respond</b>: sends the letter back to whoever asked. End of the trip! If something breaks along the way, the letter goes to the <b>emergency room</b> 🚑 (the <b>fault sequence</b>).' },
      set: { w4: { anim: '' }, msg2: A(STATIONS[5], 318), tag: A(STATIONS[5] + 4, 290), w5: { anim: 'bob' }, ambulance: A(740, 150, { anim: 'bob' }) },
      then: [{ at: 1500, set: { msg2: A(800, 250), tag: A(805, 222) } }] },
  ],
  legend: [
    ['📝', { pt: 'Escrivão', en: 'Clerk' }, 'Log'], ['🏷️', { pt: 'Etiqueta', en: 'Label' }, 'Variable / Property'],
    ['🚦', { pt: 'Guarda', en: 'Guard' }, 'Filter / Switch'], ['🗑️', { pt: 'Lixo', en: 'Bin' }, 'Drop'],
    ['🎨', { pt: 'Reescrever', en: 'Rewrite' }, 'PayloadFactory'], ['📞', { pt: 'Telefone', en: 'Phone' }, 'Call'],
    ['📮', { pt: 'Devolver', en: 'Send back' }, 'Respond'], ['🚑', { pt: 'Emergência', en: 'Emergency' }, 'Fault sequence'],
  ],
});
