// Mini-avaliador didático inspirado nas Synapse Expressions do MI 4.4+ (${payload.x}, ${vars.y}).
// MODELO, não o runtime real: cobre só um subconjunto (caminhos, literais, aritmética,
// comparações, and/or/not e parênteses). Sem eval(): parser recursivo próprio.

const OPS = ['==', '!=', '>=', '<=', '&&', '||', '>', '<', '+', '-', '*', '/', '(', ')', '!'];

export function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      out.push({ t: 'num', v: parseFloat(src.slice(i, j)) });
      i = j; continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < src.length && src[j] !== c) j++;
      if (j >= src.length) throw new Error('String sem fechamento / unterminated string');
      out.push({ t: 'str', v: src.slice(i + 1, j) });
      i = j + 1; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      // caminho: letras, dígitos, _, ., [n], ["chave"]
      while (j < src.length && /[A-Za-z0-9_.\[\]"'-]/.test(src[j])) {
        if (src[j] === '-' && !/[A-Za-z0-9]/.test(src[j + 1] || '')) break;
        j++;
      }
      const word = src.slice(i, j);
      if (word === 'true' || word === 'false') out.push({ t: 'bool', v: word === 'true' });
      else if (word === 'null') out.push({ t: 'null', v: null });
      else if (word === 'and') out.push({ t: 'op', v: '&&' });
      else if (word === 'or') out.push({ t: 'op', v: '||' });
      else if (word === 'not') out.push({ t: 'op', v: '!' });
      else out.push({ t: 'path', v: word });
      i = j; continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (op) { out.push({ t: 'op', v: op }); i += op.length; continue; }
    throw new Error(`Caractere inesperado / unexpected char: ${c}`);
  }
  return out;
}

export function splitPath(path) {
  const parts = [];
  const re = /([A-Za-z_][A-Za-z0-9_-]*)|\[(\d+)\]|\[["']([^"']+)["']\]/g;
  let m;
  while ((m = re.exec(path))) parts.push(m[1] ?? (m[2] !== undefined ? Number(m[2]) : m[3]));
  return parts;
}

export function resolvePath(path, ctx) {
  const [root, ...rest] = splitPath(path);
  const roots = {
    payload: ctx.payload,
    vars: ctx.vars,
    headers: ctx.headers,
    props: ctx.props,
    params: ctx.params,
  };
  if (!(root in roots)) throw new Error(`Raiz desconhecida / unknown root: ${root}`);
  let cur = roots[root];
  for (const k of rest) {
    if (cur === undefined || cur === null) return undefined;
    cur = cur[k];
  }
  return cur;
}

export function evaluate(src, ctx) {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const eat = (v) => {
    const t = toks[p];
    if (!t || t.v !== v) throw new Error(`Esperado / expected "${v}"`);
    p++;
  };
  const isOp = (...vs) => peek() && peek().t === 'op' && vs.includes(peek().v);

  function primary() {
    const t = toks[p++];
    if (!t) throw new Error('Expressão incompleta / incomplete expression');
    if (t.t === 'num' || t.t === 'str' || t.t === 'bool' || t.t === 'null') return t.v;
    if (t.t === 'path') return resolvePath(t.v, ctx);
    if (t.t === 'op' && t.v === '(') { const v = or(); eat(')'); return v; }
    if (t.t === 'op' && t.v === '!') return !primary();
    if (t.t === 'op' && t.v === '-') return -primary();
    throw new Error(`Token inesperado / unexpected token: ${t.v}`);
  }
  function mul() {
    let v = primary();
    while (isOp('*', '/')) { const o = toks[p++].v; const r = primary(); v = o === '*' ? v * r : v / r; }
    return v;
  }
  function add() {
    let v = mul();
    while (isOp('+', '-')) {
      const o = toks[p++].v; const r = mul();
      v = o === '+' ? (typeof v === 'string' || typeof r === 'string' ? `${v ?? ''}${r ?? ''}` : v + r) : v - r;
    }
    return v;
  }
  function cmp() {
    let v = add();
    while (isOp('==', '!=', '>', '<', '>=', '<=')) {
      const o = toks[p++].v; const r = add();
      // eslint-disable-next-line eqeqeq
      v = { '==': v == r, '!=': v != r, '>': v > r, '<': v < r, '>=': v >= r, '<=': v <= r }[o];
    }
    return v;
  }
  function and() { let v = cmp(); while (isOp('&&')) { p++; const r = cmp(); v = v && r; } return v; }
  function or() { let v = and(); while (isOp('||')) { p++; const r = and(); v = v || r; } return v; }

  const result = or();
  if (p < toks.length) throw new Error(`Sobrou / trailing: ${toks[p].v}`);
  return result;
}

// Troca cada ${...} dentro de um texto pelo valor avaliado.
export function interpolate(text, ctx) {
  return text.replace(/\$\{([^}]+)\}/g, (_, e) => {
    const v = evaluate(e, ctx);
    return typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v);
  });
}

// Avalia "${...}" puro mantendo o tipo (número, objeto...); senão interpola.
export function evalValue(text, ctx) {
  const m = /^\s*\$\{([^}]+)\}\s*$/.exec(text);
  if (m) return evaluate(m[1], ctx);
  return interpolate(text, ctx);
}
