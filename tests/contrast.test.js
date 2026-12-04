// Garante a legibilidade para baixa visão: lê as cores do style.css e confere o contraste
// (fórmula da WCAG) nos dois temas. Texto: 7:1 (AAA). Bordas de controles: 3:1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../assets/css/style.css', import.meta.url), 'utf8');

function vars(selector) {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `bloco ${selector} não encontrado`);
  const body = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [m[1], m[2]]));
}

const dark = vars(':root');
const light = { ...dark, ...vars(':root[data-theme="light"]') };

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const TEXT = ['text', 'muted', 'accent-ink', 'accent2', 'ok', 'warn', 'bad', 'model'];
const SURFACES = ['bg', 'bg2', 'card'];

for (const [name, theme] of [['escuro', dark], ['claro', light]]) {
  test(`tema ${name}: todo texto com 7:1 ou mais`, () => {
    for (const t of TEXT) {
      for (const s of SURFACES) {
        assert.ok(theme[t] && theme[s], `cor ausente: --${t} ou --${s}`);
        const r = ratio(theme[t], theme[s]);
        assert.ok(r >= 7, `--${t} (${theme[t]}) sobre --${s} (${theme[s]}) = ${r.toFixed(2)}:1, precisa de 7:1`);
      }
    }
  });
  test(`tema ${name}: bordas de controles com 3:1 ou mais`, () => {
    for (const s of SURFACES) {
      const r = ratio(theme['line-strong'], theme[s]);
      assert.ok(r >= 3, `--line-strong sobre --${s} = ${r.toFixed(2)}:1, precisa de 3:1`);
    }
  });
}

test('botão principal: texto escuro sobre o laranja com 7:1 ou mais', () => {
  const m = /\.btn\.primary \{[^}]*color:\s*(#[0-9a-fA-F]{6})/.exec(css);
  assert.ok(m, 'regra .btn.primary não encontrada');
  assert.ok(ratio(m[1], dark.accent) >= 7);
});

test('campos de texto com fonte de 16px ou mais (evita zoom no iPhone)', () => {
  const m = /input\[type="text"\][^{]*\{[^}]*font:\s*([^;]+);/.exec(css);
  assert.ok(m, 'regra dos campos não encontrada');
  assert.match(m[1], /max\(16px|(^|\s)1(\.\d+)?rem|1[6-9]px/);
});
