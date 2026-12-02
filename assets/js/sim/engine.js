// Motor didático de mediação: executa uma "sequence" (lista de mediators) sobre uma mensagem
// e devolve um rastro passo a passo para a animação. É um MODELO do comportamento do
// WSO2 Integrator: MI, não o runtime. Nomes e efeitos seguem a documentação oficial.

import { evaluate, evalValue, interpolate } from './expr.js';

const clone = (o) => JSON.parse(JSON.stringify(o));

export function newMessage({ payload = {}, headers = {}, params = {} } = {}) {
  return {
    payload: clone(payload),
    headers: { ...headers },
    params: { ...params },
    vars: {},
    props: { default: {}, axis2: {}, transport: {} },
    logs: [],
    status: 'flowing', // flowing | responded | dropped | faulted
    httpStatus: 200,
  };
}

function ctxOf(msg) {
  return { payload: msg.payload, vars: msg.vars, headers: msg.headers, props: msg.props, params: msg.params };
}

function setPath(obj, path, value) {
  const keys = path.split('.');
  let cur = obj;
  keys.slice(0, -1).forEach((k) => { if (typeof cur[k] !== 'object' || cur[k] === null) cur[k] = {}; cur = cur[k]; });
  cur[keys[keys.length - 1]] = value;
}

// Catálogo de mediators suportados pelo laboratório.
export const MEDIATORS = {
  log: {
    run(m, msg) {
      const text = m.message ? interpolate(m.message, ctxOf(msg)) : '';
      const line = m.level === 'full' ? `${text} ${JSON.stringify(msg.payload)}`.trim() : text;
      msg.logs.push({ level: m.category || 'INFO', text: line });
      return { note: `LOG ${m.category || 'INFO'}: ${line}` };
    },
  },
  variable: {
    run(m, msg) {
      const v = evalValue(m.expression ?? String(m.value ?? ''), ctxOf(msg));
      msg.vars[m.name] = m.varType === 'INTEGER' ? parseInt(v, 10) : m.varType === 'DOUBLE' ? parseFloat(v) : v;
      return { note: `vars.${m.name} = ${JSON.stringify(msg.vars[m.name])}` };
    },
  },
  property: {
    run(m, msg) {
      const scope = m.scope || 'default';
      if (m.action === 'remove') { delete msg.props[scope][m.name]; if (scope === 'transport') delete msg.headers[m.name]; return { note: `remove ${scope}:${m.name}` }; }
      const v = evalValue(m.expression ?? String(m.value ?? ''), ctxOf(msg));
      msg.props[scope][m.name] = v;
      if (scope === 'transport') msg.headers[m.name] = v; // escopo transport = cabeçalhos HTTP
      if (scope === 'axis2' && m.name === 'HTTP_SC') msg.httpStatus = Number(v);
      return { note: `${scope}:${m.name} = ${JSON.stringify(v)}` };
    },
  },
  header: {
    run(m, msg) {
      if (m.action === 'remove') { delete msg.headers[m.name]; return { note: `header ${m.name} removido/removed` }; }
      msg.headers[m.name] = interpolate(String(m.value), ctxOf(msg));
      return { note: `header ${m.name}: ${msg.headers[m.name]}` };
    },
  },
  payloadFactory: {
    run(m, msg) {
      const text = interpolate(m.template, ctxOf(msg));
      try { msg.payload = JSON.parse(text); } catch { msg.payload = text; }
      return { note: 'payload substituído / replaced' };
    },
  },
  filter: {
    run(m, msg, engine) {
      const ok = Boolean(evaluate(m.condition, ctxOf(msg)));
      const branch = ok ? m.then || [] : m.else || [];
      const children = engine.runList(branch, msg);
      return { note: `${m.condition} → ${ok}`, branch: ok ? 'then' : 'else', children };
    },
  },
  switch: {
    run(m, msg, engine) {
      const v = String(evaluate(m.source, ctxOf(msg)));
      const hit = (m.cases || []).find((c) => new RegExp(`^(?:${c.regex})$`).test(v));
      const children = engine.runList(hit ? hit.sequence : m.default || [], msg);
      return { note: `${m.source} = "${v}" → ${hit ? `case ${hit.regex}` : 'default'}`, branch: hit ? hit.regex : 'default', children };
    },
  },
  call: {
    run(m, msg, engine) {
      const ep = engine.endpoints[m.endpoint];
      if (!ep) throw new Error(`Endpoint "${m.endpoint}" não existe / not found`);
      const res = ep(clone(msg.payload), msg);
      if (res.error) {
        msg.status = 'faulted';
        msg.props.default.ERROR_CODE = res.error.code;
        msg.props.default.ERROR_MESSAGE = res.error.message;
        return { note: `CALL ${m.endpoint} ✗ ${res.error.code} ${res.error.message}` };
      }
      msg.payload = res.payload;
      msg.httpStatus = res.status ?? 200;
      return { note: `CALL ${m.endpoint} → HTTP ${msg.httpStatus}` };
    },
  },
  respond: {
    run(m, msg) { msg.status = 'responded'; return { note: `RESPOND HTTP ${msg.httpStatus}` }; },
  },
  drop: {
    run(m, msg) { msg.status = 'dropped'; return { note: 'DROP — mensagem descartada / message dropped' }; },
  },
};

export function createEngine({ endpoints = {}, faultSequence = null } = {}) {
  const engine = {
    endpoints,
    runList(list, msg) {
      const steps = [];
      for (const m of list) {
        if (msg.status !== 'flowing') break;
        const def = MEDIATORS[m.type];
        if (!def) throw new Error(`Mediator desconhecido / unknown: ${m.type}`);
        const before = snapshot(msg);
        let info;
        try {
          info = def.run(m, msg, engine);
        } catch (e) {
          msg.status = 'faulted';
          msg.props.default.ERROR_MESSAGE = e.message;
          info = { note: `✗ ${e.message}` };
        }
        steps.push({ mediator: m, before, after: snapshot(msg), ...info });
      }
      return steps;
    },
    run(sequence, msg) {
      const steps = engine.runList(sequence, msg);
      if (msg.status === 'faulted' && faultSequence) {
        msg.status = 'flowing';
        const faultSteps = engine.runList(faultSequence, msg);
        steps.push({ mediator: { type: 'fault' }, note: 'faultSequence', children: faultSteps, before: null, after: snapshot(msg) });
        if (msg.status === 'flowing') msg.status = 'faulted';
      }
      return { steps, message: msg };
    },
  };
  return engine;
}

function snapshot(msg) {
  return clone({ payload: msg.payload, headers: msg.headers, vars: msg.vars, props: msg.props, status: msg.status, httpStatus: msg.httpStatus });
}

// Gera um XML Synapse aproximado para mostrar ao lado do laboratório.
export function toXml(list, indent = '    ') {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const lines = [];
  const w = (s, d) => lines.push(indent.repeat(d) + s);
  const walk = (items, d) => {
    for (const m of items) {
      switch (m.type) {
        case 'log': w(`<log category="${m.category || 'INFO'}"${m.level === 'full' ? ' logFullPayload="true"' : ''}><message>${esc(m.message || '')}</message></log>`, d); break;
        case 'variable': w(`<variable name="${m.name}" type="${m.varType || 'STRING'}" expression="${esc(m.expression ?? m.value)}"/>`, d); break;
        case 'property': w(`<property name="${m.name}" scope="${m.scope || 'default'}"${m.action === 'remove' ? ' action="remove"' : ` expression="${esc(m.expression ?? m.value)}"`}/>`, d); break;
        case 'header': w(`<header name="${m.name}" scope="transport"${m.action === 'remove' ? ' action="remove"' : ` value="${esc(m.value)}"`}/>`, d); break;
        case 'payloadFactory': w('<payloadFactory media-type="json" template-type="default">', d); w(`<format>${esc(m.template)}</format>`, d + 1); w('</payloadFactory>', d); break;
        case 'filter': w(`<filter xpath="\${${esc(m.condition)}}">`, d); w('<then>', d + 1); walk(m.then || [], d + 2); w('</then>', d + 1); w('<else>', d + 1); walk(m.else || [], d + 2); w('</else>', d + 1); w('</filter>', d); break;
        case 'switch': w(`<switch source="\${${esc(m.source)}}">`, d); (m.cases || []).forEach((c) => { w(`<case regex="${esc(c.regex)}">`, d + 1); walk(c.sequence, d + 2); w('</case>', d + 1); }); w('<default>', d + 1); walk(m.default || [], d + 2); w('</default>', d + 1); w('</switch>', d); break;
        case 'call': w(`<call><endpoint key="${m.endpoint}"/></call>`, d); break;
        case 'respond': w('<respond/>', d); break;
        case 'drop': w('<drop/>', d); break;
        default: w(`<!-- ${m.type} -->`, d);
      }
    }
  };
  walk(list, 0);
  return lines.join('\n');
}
