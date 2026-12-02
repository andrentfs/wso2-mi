// Portas padrão do WSO2 Integrator: MI (documentação "Default Product Ports").
// O MI já vem com offset interno 10. Um offset manual SUBSTITUI esse 10:
// porta efetiva = (porta padrão - 10) + offset.  Ex.: offset 3 → 8290 vira 8283.

export const DEFAULT_PORTS = [
  { port: 8290, id: 'http', pt: 'Transporte HTTP Passthrough (APIs e proxies)', en: 'HTTP Passthrough transport (APIs and proxies)' },
  { port: 8253, id: 'https', pt: 'Transporte HTTPS Passthrough (APIs e proxies)', en: 'HTTPS Passthrough transport (APIs and proxies)' },
  { port: 9164, id: 'mgmt', pt: 'Management API (HTTPS) — usada pela ICP e pelo CLI', en: 'Management API (HTTPS) — used by ICP and the CLI' },
  { port: 9201, id: 'internal', pt: 'Porta HTTP interna (ex.: health checks)', en: 'Internal HTTP port (e.g. health checks)' },
];

export const INTERNAL_OFFSET = 10;

export function effectivePort(defaultPort, offset = INTERNAL_OFFSET) {
  if (!Number.isInteger(offset) || offset < 0) throw new Error('offset inválido / invalid offset');
  return defaultPort - INTERNAL_OFFSET + offset;
}

export function portTable(offset) {
  return DEFAULT_PORTS.map((p) => ({ ...p, effective: effectivePort(p.port, offset) }));
}
