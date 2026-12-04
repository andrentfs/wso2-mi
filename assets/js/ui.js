// Utilitários de DOM e idioma, sem dependências.
export const state = { lang: 'pt' };

/** Escolhe o texto no idioma atual: L({pt:'...', en:'...'}) */
export const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[state.lang] ?? o.pt);

/** h('div.card#id', {onclick}, ...filhos) */
export function h(sel, attrs, ...kids) {
  if (attrs == null || typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs)) { kids.unshift(attrs); attrs = {}; }
  const [, tag = 'div', rest = ''] = /^([a-z0-9]+)?(.*)$/i.exec(sel);
  const el = document.createElementNS(SVG_TAGS.has(tag) ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml', tag);
  rest.replace(/([.#])([\w-]+)/g, (_, k, v) => (k === '.' ? el.classList.add(v) : (el.id = v)));
  for (const [k, v] of Object.entries(attrs)) {
    // aria-* precisa do texto "true"/"false" (aria-pressed="" não conta como marcado)
    if (k.startsWith('aria-') && typeof v === 'boolean') { el.setAttribute(k, String(v)); continue; }
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, kids);
  return el;
}
function append(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false) continue;
    el.append(k instanceof Node ? k : document.createTextNode(typeof k === 'object' ? L(k) : String(k)));
  }
}
const SVG_TAGS = new Set(['svg', 'g', 'rect', 'circle', 'line', 'path', 'text', 'polyline', 'polygon', 'defs', 'marker', 'tspan', 'title']);

/** Parágrafo com HTML simples (negrito/código) a partir de {pt,en}. Conteúdo é nosso, não do usuário. */
export const P = (o, cls = '') => h(`p${cls}`, { html: L(o) });

export const modelBadge = () =>
  h('span.model-badge', { title: L({ pt: 'Simulação didática: segue as regras da documentação, mas não é o runtime real do MI.', en: 'Teaching simulation: follows the documented rules, but it is not the real MI runtime.' }) },
    '◇ ', L({ pt: 'modelo didático', en: 'teaching model' }));

export const examTip = (o) => h('div.callout.exam', { 'data-label': L({ pt: 'Dica de prova', en: 'Exam tip' }), html: L(o) });
export const note = (o) => h('div.callout', { html: L(o) });

export function lab(title, ...body) {
  return h('section.lab', h('div.lab-head', h('strong', L(title)), h('span.spacer'), modelBadge()), ...body);
}

export const pretty = (v) => (typeof v === 'string' ? v : JSON.stringify(v, null, 2));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function store(key, val) {
  try {
    if (val === undefined) return JSON.parse(localStorage.getItem('miv:' + key));
    localStorage.setItem('miv:' + key, JSON.stringify(val));
  } catch { return undefined; }
  return val;
}
