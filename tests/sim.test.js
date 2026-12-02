import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, interpolate, evalValue } from '../assets/js/sim/expr.js';
import { createEngine, newMessage, toXml } from '../assets/js/sim/engine.js';
import { initialState, request, failover, roundRobin, ACTIVE, TIMEOUT, SUSPENDED } from '../assets/js/sim/endpoint.js';
import { effectivePort, portTable } from '../assets/js/sim/ports.js';
import { matchUriTemplate, matchUrlMapping, dispatch } from '../assets/js/sim/uri.js';

const ctx = { payload: { order: { total: 150, items: [{ sku: 'A1' }] }, customer: 'Ana' }, vars: { tax: 0.1 }, headers: { 'X-Tenant': 'gyn' }, props: {}, params: {} };

test('expr: caminhos, aritmética e comparações', () => {
  assert.equal(evaluate('payload.order.total', ctx), 150);
  assert.equal(evaluate('payload.order.items[0].sku', ctx), 'A1');
  assert.equal(evaluate('headers["X-Tenant"]', ctx), 'gyn');
  assert.equal(evaluate('payload.order.total * (1 + vars.tax)', ctx), 165);
  assert.equal(evaluate('payload.order.total > 100 and payload.customer == "Ana"', ctx), true);
  assert.equal(evaluate('not (payload.order.total > 100)', ctx), false);
  assert.equal(evaluate('"Olá " + payload.customer', ctx), 'Olá Ana');
});

test('expr: interpolação e tipos', () => {
  assert.equal(interpolate('Pedido de ${payload.customer}: ${payload.order.total}', ctx), 'Pedido de Ana: 150');
  assert.equal(evalValue('${payload.order.total}', ctx), 150);
  assert.throws(() => evaluate('foo.bar', ctx));
  assert.throws(() => evaluate('payload.a +', ctx));
});

test('engine: filter, variable, payloadFactory, respond', () => {
  const engine = createEngine();
  const seq = [
    { type: 'variable', name: 'vip', expression: '${payload.order.total >= 100}' },
    { type: 'filter', condition: 'vars.vip', then: [{ type: 'log', message: 'VIP ${payload.customer}' }], else: [{ type: 'drop' }] },
    { type: 'payloadFactory', template: '{"cliente":"${payload.customer}","vip":${vars.vip}}' },
    { type: 'respond' },
  ];
  const { message, steps } = engine.run(seq, newMessage({ payload: ctx.payload }));
  assert.equal(message.status, 'responded');
  assert.deepEqual(message.payload, { cliente: 'Ana', vip: true });
  assert.equal(message.logs[0].text, 'VIP Ana');
  assert.equal(steps[1].branch, 'then');
});

test('engine: switch e drop interrompe o fluxo', () => {
  const engine = createEngine();
  const seq = [
    { type: 'switch', source: 'payload.type', cases: [{ regex: 'urgent|high', sequence: [{ type: 'log', message: 'fila rápida' }] }], default: [{ type: 'drop' }] },
    { type: 'log', message: 'não deveria rodar se dropou' },
  ];
  const a = engine.run(seq, newMessage({ payload: { type: 'high' } }));
  assert.equal(a.message.logs.length, 2);
  const b = engine.run(seq, newMessage({ payload: { type: 'low' } }));
  assert.equal(b.message.status, 'dropped');
  assert.equal(b.message.logs.length, 0);
});

test('engine: falha no call dispara a faultSequence', () => {
  const engine = createEngine({
    endpoints: { estoque: () => ({ error: { code: 101503, message: 'Connection refused' } }) },
    faultSequence: [
      { type: 'property', name: 'HTTP_SC', scope: 'axis2', value: '503' },
      { type: 'payloadFactory', template: '{"erro":"${props.default.ERROR_MESSAGE}"}' },
      { type: 'respond' },
    ],
  });
  const { message } = engine.run([{ type: 'call', endpoint: 'estoque' }, { type: 'respond' }], newMessage());
  assert.equal(message.status, 'responded');
  assert.equal(message.httpStatus, 503);
  assert.deepEqual(message.payload, { erro: 'Connection refused' });
});

test('engine: property transport vira cabeçalho HTTP', () => {
  const engine = createEngine();
  const { message } = engine.run([{ type: 'property', name: 'X-Trace', scope: 'transport', value: 'abc' }], newMessage());
  assert.equal(message.headers['X-Trace'], 'abc');
  assert.match(toXml([{ type: 'property', name: 'X-Trace', scope: 'transport', value: 'abc' }]), /scope="transport"/);
});

test('endpoint: ACTIVE → TIMEOUT → SUSPENDED → progressão → recuperação', () => {
  const cfg = { retriesBeforeSuspension: 2, initialDuration: 1000, progressionFactor: 2, maximumDuration: 3000 };
  let s = initialState();
  let r = request(s, cfg, 0, false); s = r.state; assert.equal(s.state, TIMEOUT);
  r = request(s, cfg, 10, false); s = r.state; assert.equal(s.state, TIMEOUT);
  r = request(s, cfg, 20, false); s = r.state; assert.equal(s.state, SUSPENDED); assert.equal(s.suspendedUntil, 1020);
  r = request(s, cfg, 500, true); assert.equal(r.outcome, 'rejected');
  r = request(s, cfg, 1100, false); s = r.state; assert.equal(s.currentDuration, 2000);
  r = request(s, cfg, 3200, false); s = r.state; assert.equal(s.currentDuration, 3000, 'respeita maximumDuration');
  r = request(s, cfg, 6300, true); assert.equal(r.state.state, ACTIVE);
});

test('endpoint: failover e round-robin pulam suspensos', () => {
  const cfg = { retriesBeforeSuspension: 0, initialDuration: 1000, progressionFactor: 1, maximumDuration: 1000 };
  const r = failover([initialState(), initialState()], cfg, 0, [false, true]);
  assert.equal(r.servedBy, 1);
  assert.equal(r.states[0].state, SUSPENDED);
  const rr = roundRobin(r.states, 0, 10);
  assert.equal(rr.index, 1);
});

test('portas: offset interno 10 e offset manual', () => {
  assert.equal(effectivePort(8290), 8290);
  assert.equal(effectivePort(8290, 3), 8283);
  assert.equal(effectivePort(9164, 3), 9157);
  assert.equal(portTable(13).find((p) => p.id === 'https').effective, 8256);
  assert.throws(() => effectivePort(8290, -1));
});

test('uri-template, url-mapping e dispatch', () => {
  assert.deepEqual(matchUriTemplate('/orders/{id}', '/orders/42').uri, { id: '42' });
  assert.equal(matchUriTemplate('/orders/{id}', '/orders/42/items'), null);
  assert.deepEqual(matchUriTemplate('/orders?status={s}', '/orders?status=open').query, { s: 'open' });
  assert.equal(matchUriTemplate('/orders?status={s}', '/orders'), null);
  assert.ok(matchUrlMapping('/files/*', '/files/a/b.txt'));
  assert.ok(matchUrlMapping('*.pdf', '/docs/x.pdf'));
  const res = [{ methods: ['GET'], uriTemplate: '/{id}' }, { methods: ['POST'], urlMapping: '/' }];
  assert.equal(dispatch('/pedidos', res, 'GET', '/pedidos/7').params.uri.id, '7');
  assert.equal(dispatch('/pedidos', res, 'DELETE', '/pedidos/7').error, 'resource');
  assert.equal(dispatch('/pedidos', res, 'GET', '/clientes/7').error, 'context');
});
