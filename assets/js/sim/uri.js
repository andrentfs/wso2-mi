// Casamento de recursos de uma API REST do MI: uri-template (com {variáveis}) e url-mapping
// (exato, prefixo "/*" ou extensão "*.ext"). MODELO didático da regra de despacho.

export function matchUriTemplate(template, path) {
  const [tPath, tQuery] = template.split('?');
  const [rPath, rQuery = ''] = path.split('?');
  const names = [];
  const re = new RegExp('^' + tPath.replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\{([^}]+)\}/g, (_, n) => { names.push(n); return '([^/]+)'; }) + '/?$');
  const m = re.exec(rPath);
  if (!m) return null;
  const params = { uri: {}, query: {} };
  names.forEach((n, i) => { params.uri[n] = decodeURIComponent(m[i + 1]); });
  const given = Object.fromEntries(new URLSearchParams(rQuery));
  if (tQuery) {
    for (const pair of tQuery.split('&')) {
      const [k, v] = pair.split('=');
      const name = (v || '').replace(/[{}]/g, '');
      if (!(k in given)) return null; // query declarada no template é obrigatória
      params.query[name || k] = given[k];
    }
  }
  return params;
}

export function matchUrlMapping(mapping, path) {
  const rPath = path.split('?')[0];
  if (mapping.endsWith('/*')) {
    const base = mapping.slice(0, -2);
    return rPath === base || rPath.startsWith(base + '/') ? {} : null;
  }
  if (mapping.startsWith('*.')) return rPath.endsWith(mapping.slice(1)) ? {} : null;
  return rPath === mapping ? {} : null;
}

/** resources: [{methods:['GET'], uriTemplate?|urlMapping?}] → {resource, params} | null */
export function dispatch(context, resources, method, fullPath) {
  if (!fullPath.startsWith(context)) return { error: 'context' };
  let rest = fullPath.slice(context.length);
  if (!rest || rest.startsWith('?')) rest = '/' + rest;
  if (!rest.startsWith('/')) return { error: 'context' }; // "/pedidosX" não pertence ao contexto "/pedidos"
  for (const r of resources) {
    if (!r.methods.includes(method)) continue;
    const p = r.uriTemplate ? matchUriTemplate(r.uriTemplate, rest) : r.urlMapping ? matchUrlMapping(r.urlMapping, rest) : {};
    if (p) return { resource: r, params: p };
  }
  return { error: 'resource' };
}
