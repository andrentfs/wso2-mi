// Uma historinha por lição (id da lição → função que monta a definição no idioma atual).
import { s01, s02, s03, s04 } from './stories-a.js';
import { s05, s06, s07, s08 } from './stories-b.js';
import { s09, s10, s11, s12 } from './stories-c.js';

export const STORIES = {
  'por-que-integrar': s01,
  arquitetura: s02,
  gatilhos: s03,
  laboratorio: s04,
  contexto: s05,
  endpoints: s06,
  eips: s07,
  'data-services': s08,
  extensoes: s09,
  observabilidade: s10,
  deploy: s11,
  testes: s12,
};
