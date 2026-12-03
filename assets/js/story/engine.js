// Motor de "historinhas": cenas com personagens que andam, balões de fala e narração simples.
// Definição:
//   { title, bg: 'town'|'indoor'|'plain', actors: { id: svgString }, legend: [[emoji, {pt,en}, termo]],
//     scenes: [{ say: {pt,en}, set: { id: {x,y,s,r,o,anim} }, then: [{ at: ms, set: {...} }], bubbles: [{x,y,text}], ms }] }
// Atores que não aparecem no estado ficam escondidos. O estado é cumulativo, então dá para voltar cenas.

import { h, L, reduced } from '../ui.js';

const W = 800, H = 420;

const BACKGROUNDS = {
  town: `<rect width="${W}" height="${H}" fill="#dff3ff"/><circle cx="720" cy="60" r="34" fill="#feca57" stroke="#2b2d42" stroke-width="3"/>
    <g fill="#fff" stroke="#2b2d42" stroke-width="3"><path d="M230 45 q15 -22 35 -8 q20 -12 30 8 q12 20 -12 20 h-45 q-22 0 -8 -20z"/><path d="M520 40 q15 -22 35 -8 q20 -12 30 8 q12 20 -12 20 h-45 q-22 0 -8 -20z"/></g>
    <rect y="${H - 60}" width="${W}" height="60" fill="#b8e994" stroke="#2b2d42" stroke-width="3"/>`,
  indoor: `<rect width="${W}" height="${H}" fill="#fff4e0"/><rect y="${H - 70}" width="${W}" height="70" fill="#e8c39e" stroke="#2b2d42" stroke-width="3"/>
    <g stroke="#e0c9a6" stroke-width="2">${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="${H - 70}"/>`).join('')}</g>`,
  plain: `<rect width="${W}" height="${H}" fill="#f1f7ff"/>`,
};

function computeState(scenes, i) {
  const st = {};
  const merge = (set) => { for (const [k, v] of Object.entries(set || {})) st[k] = { ...(st[k] || {}), ...v }; };
  for (let k = 0; k < i; k++) { merge(scenes[k].set); (scenes[k].then || []).forEach((t) => merge(t.set)); }
  merge(scenes[i].set);
  return st;
}

export function story(def) {
  const svg = h('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', class: 'story-svg', role: 'img', 'aria-label': L(def.title) });
  svg.innerHTML = BACKGROUNDS[def.bg || 'plain'];
  const els = {};
  for (const [id, art] of Object.entries(def.actors)) {
    const outer = h('g', { class: 'actor' });
    const inner = h('g');
    inner.innerHTML = art;
    outer.append(inner);
    outer.style.opacity = 0;
    svg.append(outer);
    els[id] = { outer, inner, visible: false };
  }

  const bubbles = h('div.story-bubbles');
  const stage = h('div.story-stage', svg, bubbles);
  const caption = h('div.story-caption', { 'aria-live': 'polite' });
  const dots = h('div.story-dots');
  const counter = h('span.story-count');
  let idx = 0;
  let timers = [];
  let playing = false;
  let playTimer = null;

  function place(id, s) {
    const e = els[id];
    if (!e) return;
    const vis = (s.o ?? 1) > 0;
    const tf = `translate(${s.x ?? 0}px, ${s.y ?? 0}px) scale(${s.s ?? 1}) rotate(${s.r ?? 0}deg)`;
    if (vis && !e.visible) {
      // aparece direto no lugar (sem voar do canto) e cresce
      e.outer.style.transition = 'none';
      e.outer.style.transform = `translate(${s.x ?? 0}px, ${s.y ?? 0}px) scale(${(s.s ?? 1) * 0.4}) rotate(${s.r ?? 0}deg)`;
      e.outer.getBoundingClientRect();
      e.outer.style.transition = '';
    }
    e.outer.style.transform = tf;
    e.outer.style.opacity = vis ? (s.o ?? 1) : 0;
    e.inner.setAttribute('class', s.anim ? `anim-${s.anim}` : '');
    e.visible = vis;
  }

  function apply(state) {
    for (const id of Object.keys(els)) place(id, state[id] || { o: 0 });
  }

  function drawBubbles(list) {
    bubbles.replaceChildren(...(list || []).map((b) => h('div', {
      class: `story-bubble${b.think ? ' think' : ''}${b.side === 'left' ? ' left' : ''}`,
      style: { left: `${(b.x / W) * 100}%`, top: `${(b.y / H) * 100}%` },
      html: L(b.text),
    })));
  }

  function go(i) {
    timers.forEach(clearTimeout);
    timers = [];
    idx = Math.max(0, Math.min(def.scenes.length - 1, i));
    const sc = def.scenes[idx];
    apply(computeState(def.scenes, idx));
    drawBubbles(sc.bubbles);
    (sc.then || []).forEach((t) => {
      timers.push(setTimeout(() => {
        for (const [k, v] of Object.entries(t.set)) {
          const cur = computeStateAfter(idx, t);
          place(k, cur[k] || v);
        }
        if (t.bubbles) drawBubbles(t.bubbles);
      }, reduced() ? 0 : t.at));
    });
    caption.innerHTML = `<span class="story-num">${idx + 1}</span>${L(sc.say)}`;
    counter.textContent = `${idx + 1}/${def.scenes.length}`;
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === idx));
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === def.scenes.length - 1;
  }

  // estado depois de aplicar os "then" até t (inclusive) da cena atual
  function computeStateAfter(i, upto) {
    const st = computeState(def.scenes, i);
    for (const t of def.scenes[i].then || []) {
      for (const [k, v] of Object.entries(t.set)) st[k] = { ...(st[k] || {}), ...v };
      if (t === upto) break;
    }
    return st;
  }

  function sceneLength(i) {
    const sc = def.scenes[i];
    const lastThen = Math.max(0, ...(sc.then || []).map((t) => t.at));
    return sc.ms || Math.max(4200, lastThen + 2600);
  }

  function stop() { playing = false; clearTimeout(playTimer); playBtn.textContent = L({ pt: '▶ Assistir', en: '▶ Play' }); }
  function play() {
    playing = true;
    playBtn.textContent = L({ pt: '⏸ Pausar', en: '⏸ Pause' });
    const tick = () => {
      if (!playing) return;
      if (idx >= def.scenes.length - 1) { stop(); return; }
      go(idx + 1);
      playTimer = setTimeout(tick, sceneLength(idx));
    };
    playTimer = setTimeout(tick, sceneLength(idx));
  }

  const prevBtn = h('button.btn', { onclick: () => { stop(); go(idx - 1); } }, L({ pt: '◀ Voltar', en: '◀ Back' }));
  const nextBtn = h('button.btn.primary', { onclick: () => { stop(); go(idx + 1); } }, L({ pt: 'Próxima ▶', en: 'Next ▶' }));
  const playBtn = h('button.btn', { onclick: () => (playing ? stop() : play()) });
  const replay = h('button.btn', { onclick: () => { stop(); go(0); play(); } }, '↺');
  def.scenes.forEach((_, k) => dots.append(h('button', { 'aria-label': `${k + 1}`, onclick: () => { stop(); go(k); } })));
  stop();

  const legend = def.legend
    ? h('details.story-legend', h('summary', L({ pt: '🧩 Quem é quem no desenho', en: '🧩 Who is who in the drawing' })),
      h('div.story-legend-grid', def.legend.map(([e, what, term]) => h('div', h('span.story-legend-emoji', e), h('span', L(what)), h('b', '→ ' + L(term))))))
    : null;

  const root = h('section.story',
    h('div.story-head', h('span.story-tag', L({ pt: '🖍️ Desenho animado', en: '🖍️ Cartoon' })), h('strong', L(def.title))),
    stage, caption,
    h('div.story-controls', prevBtn, playBtn, nextBtn, replay, h('span.spacer'), dots, counter),
    legend);
  go(0);
  return root;
}
