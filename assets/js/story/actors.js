// Personagens e cenários em SVG, estilo livro infantil: formas redondas, contorno grosso, carinhas.
// Cada função devolve um texto SVG desenhado em volta da origem (0,0).

export const C = {
  ink: '#2b2d42', sky: '#dff3ff', grass: '#b8e994', orange: '#ff9f43', red: '#ee5253', blue: '#54a0ff',
  green: '#1dd1a1', yellow: '#feca57', purple: '#a29bfe', pink: '#ff9ff3', skin: '#ffd6a5', white: '#ffffff', brown: '#c58b5b', gray: '#c8d6e5',
};
const S = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** carinha: happy | sad | worried | sleep | wow | wink */
export function face(cx, cy, mood = 'happy', k = 1) {
  const e = 4 * k, dx = 8 * k;
  const eyes = mood === 'sleep'
    ? `<path d="M${cx - dx - e} ${cy - 3 * k} q${e} ${e} ${2 * e} 0 M${cx + dx - e} ${cy - 3 * k} q${e} ${e} ${2 * e} 0" fill="none" ${S}/>`
    : mood === 'wink'
      ? `<circle cx="${cx - dx}" cy="${cy - 3 * k}" r="${e * 0.8}" fill="${C.ink}"/><path d="M${cx + dx - e} ${cy - 3 * k} h${2 * e}" ${S}/>`
      : `<circle cx="${cx - dx}" cy="${cy - 3 * k}" r="${e * 0.8}" fill="${C.ink}"/><circle cx="${cx + dx}" cy="${cy - 3 * k}" r="${e * 0.8}" fill="${C.ink}"/>`;
  const m = {
    happy: `<path d="M${cx - 7 * k} ${cy + 4 * k} q${7 * k} ${8 * k} ${14 * k} 0" fill="none" ${S}/>`,
    wink: `<path d="M${cx - 7 * k} ${cy + 4 * k} q${7 * k} ${8 * k} ${14 * k} 0" fill="none" ${S}/>`,
    sad: `<path d="M${cx - 7 * k} ${cy + 9 * k} q${7 * k} ${-7 * k} ${14 * k} 0" fill="none" ${S}/>`,
    worried: `<path d="M${cx - 7 * k} ${cy + 6 * k} q${3.5 * k} ${-4 * k} ${7 * k} 0 q${3.5 * k} ${4 * k} ${7 * k} 0" fill="none" ${S}/>`,
    sleep: `<path d="M${cx - 5 * k} ${cy + 6 * k} h${10 * k}" ${S}/>`,
    wow: `<circle cx="${cx}" cy="${cy + 6 * k}" r="${4 * k}" fill="${C.ink}"/>`,
  }[mood];
  const cheeks = mood === 'happy' || mood === 'wink' ? `<circle cx="${cx - 13 * k}" cy="${cy + 3 * k}" r="${3 * k}" fill="${C.pink}" opacity=".7"/><circle cx="${cx + 13 * k}" cy="${cy + 3 * k}" r="${3 * k}" fill="${C.pink}" opacity=".7"/>` : '';
  return eyes + m + cheeks;
}

/** Carta (a mensagem) com carinha. */
export function letter(fill = C.white, mood = 'happy', label = '') {
  return `<rect x="-32" y="-22" width="64" height="44" rx="7" fill="${fill}" ${S}/>
  <path d="M-32 -20 L0 2 L32 -20" fill="none" ${S}/>${face(0, 10, mood, 0.55)}
  ${label ? `<text y="38" class="kid" font-size="13" text-anchor="middle" font-weight="700">${esc(label)}</text>` : ''}`;
}

/** Folha de papel com texto (payload, cartão, ficha). */
export function paper(lines = [], fill = C.white, w = 90, hh = 70) {
  return `<rect x="${-w / 2}" y="${-hh / 2}" width="${w}" height="${hh}" rx="6" fill="${fill}" ${S}/>` +
    lines.map((t, i) => `<text x="${-w / 2 + 8}" y="${-hh / 2 + 18 + i * 15}" class="kid mono" font-size="12">${esc(t)}</text>`).join('');
}

/** Pessoa: cor da roupa, chapéu (cap|helmet|bow|none), objeto (emoji) na mão, humor. */
export function person(color = C.blue, { hat = 'none', item = '', mood = 'happy', hair = '#6d4c41' } = {}) {
  const hats = {
    cap: `<path d="M-17 -52 q17 -18 34 0 z" fill="${color}" ${S}/><path d="M10 -52 h14" ${S}/>`,
    helmet: `<path d="M-18 -50 q18 -24 36 0 z" fill="${C.yellow}" ${S}/>`,
    bow: `<path d="M8 -60 l10 -6 v12 z M8 -60 l-10 -6 v12 z" fill="${C.pink}" ${S}/>`,
    detective: `<path d="M-20 -52 h40 M-14 -52 q14 -20 28 0" fill="${C.brown}" ${S}/>`,
    none: `<path d="M-16 -48 q16 -16 32 0" fill="${hair}" ${S}/>`,
  };
  return `<line x1="-8" y1="18" x2="-10" y2="40" ${S}/><line x1="8" y1="18" x2="10" y2="40" ${S}/>
  <rect x="-18" y="-24" width="36" height="44" rx="12" fill="${color}" ${S}/>
  <circle cx="0" cy="-40" r="17" fill="${C.skin}" ${S}/>${face(0, -38, mood, 0.7)}${hats[hat] || ''}
  ${item ? `<text x="26" y="-2" font-size="26" text-anchor="middle" dominant-baseline="central">${item}</text>` : ''}`;
}

/** Robô ajudante. */
export function robot(color = C.gray, item = '') {
  return `<line x1="0" y1="-58" x2="0" y2="-46" ${S}/><circle cx="0" cy="-60" r="5" fill="${C.red}" ${S}/>
  <rect x="-20" y="-46" width="40" height="30" rx="8" fill="${color}" ${S}/>
  <circle cx="-8" cy="-32" r="5" fill="${C.white}" ${S}/><circle cx="8" cy="-32" r="5" fill="${C.white}" ${S}/>
  <path d="M-7 -22 h14" ${S}/><rect x="-22" y="-14" width="44" height="40" rx="8" fill="${color}" ${S}/>
  <rect x="-10" y="-4" width="20" height="14" rx="3" fill="${C.yellow}" ${S}/>
  ${item ? `<text x="34" y="2" font-size="26" text-anchor="middle" dominant-baseline="central">${item}</text>` : ''}`;
}

/** Casinha (um sistema). */
export function house(color = C.yellow, label = '', icon = '', { closed = false, w = 96 } = {}) {
  const hh = 66;
  return `<rect x="${-w / 2}" y="${-hh / 2}" width="${w}" height="${hh}" rx="6" fill="${color}" ${S}/>
  <path d="M${-w / 2 - 8} ${-hh / 2} L0 ${-hh / 2 - 34} L${w / 2 + 8} ${-hh / 2} Z" fill="${C.red}" ${S}/>
  <rect x="-12" y="4" width="24" height="29" rx="4" fill="${closed ? C.ink : C.brown}" ${S}/>
  ${icon ? `<text x="0" y="-14" font-size="26" text-anchor="middle" dominant-baseline="central">${icon}</text>` : ''}
  ${label ? `<text y="${hh / 2 + 20}" class="kid" font-size="15" font-weight="700" text-anchor="middle">${esc(label)}</text>` : ''}`;
}

/** A Central dos Correios (o MI). */
export function central(label = 'MI', w = 170) {
  return `<rect x="${-w / 2}" y="-48" width="${w}" height="100" rx="8" fill="#fff4e0" ${S}/>
  <path d="M${-w / 2 - 12} -48 L0 -96 L${w / 2 + 12} -48 Z" fill="${C.orange}" ${S}/>
  <rect x="-34" y="-80" width="68" height="28" rx="6" fill="${C.white}" ${S}/>
  <text y="-60" class="kid" font-size="20" font-weight="900" text-anchor="middle">${esc(label)}</text>
  <rect x="${-w / 2 + 16}" y="-30" width="30" height="24" rx="4" fill="${C.sky}" ${S}/><rect x="${w / 2 - 46}" y="-30" width="30" height="24" rx="4" fill="${C.sky}" ${S}/>
  <rect x="-18" y="8" width="36" height="44" rx="5" fill="${C.brown}" ${S}/>
  <text x="0" y="-12" font-size="24" text-anchor="middle" dominant-baseline="central">📮</text>`;
}

/** Placa com texto. */
export function sign(text, fill = C.yellow, size = 15) {
  const w = Math.max(50, String(text).length * size * 0.62 + 20);
  return `<rect x="${-w / 2}" y="-16" width="${w}" height="32" rx="10" fill="${fill}" ${S}/>
  <text y="1" class="kid" font-size="${size}" font-weight="800" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`;
}

/** Emoji grande. */
export const emo = (e, size = 40) => `<text font-size="${size}" text-anchor="middle" dominant-baseline="central">${e}</text>`;

/** Esteira rolante. */
export function belt(w = 500) {
  const rollers = Array.from({ length: Math.floor(w / 40) + 1 }, (_, i) => `<circle cx="${-w / 2 + i * 40 + 10}" cy="10" r="7" fill="${C.gray}" ${S}/>`).join('');
  return `<rect x="${-w / 2}" y="-6" width="${w}" height="16" rx="8" fill="#8395a7" ${S}/>${rollers}`;
}

/** Linhas entre pares de pontos (para "estradas"). */
export function roads(pairs, color = null, width = 4) {
  const cols = [C.red, C.blue, C.green, C.purple, C.orange, C.pink];
  return pairs.map(([a, b], i) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color || cols[i % cols.length]}" stroke-width="${width}" stroke-linecap="round" ${color ? '' : 'stroke-dasharray="2 9"'}/>`).join('');
}

/** Estante com fichas (banco de dados). */
export function shelf(rows = 4) {
  let s = `<rect x="-80" y="-80" width="160" height="${rows * 38 + 10}" rx="6" fill="${C.brown}" ${S}/>`;
  for (let i = 0; i < rows; i++) {
    s += `<rect x="-70" y="${-72 + i * 38}" width="140" height="30" rx="4" fill="#f8efe0" ${S}/><circle cx="0" cy="${-57 + i * 38}" r="4" fill="${C.ink}"/>`;
  }
  return s;
}

/** Relógio com texto. */
export function clock(text = '') {
  return `<circle r="28" fill="${C.white}" ${S}/><path d="M0 0 V-16 M0 0 L11 7" ${S}/>
  ${text ? `<text y="48" class="kid" font-size="16" font-weight="800" text-anchor="middle">${esc(text)}</text>` : ''}`;
}

/** Post-it / etiqueta. */
export function note(text, fill = C.yellow, w = 96) {
  return `<rect x="${-w / 2}" y="-16" width="${w}" height="32" rx="3" fill="${fill}" ${S} transform="rotate(-4)"/>
  <text y="1" class="kid" font-size="13" font-weight="700" text-anchor="middle" dominant-baseline="central" transform="rotate(-4)">${esc(text)}</text>`;
}
