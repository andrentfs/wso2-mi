// Banco difícil: 200 questões de treino acima do nível da prova, com base na documentação oficial do MI 4.6.0.
import core from './core.js';
import mediating from './mediating.js';
import extension from './extension.js';
import other from './other.js';

export const HARD_QUESTIONS = [...core, ...mediating, ...extension, ...other].map((q) => ({ ...q, hard: true }));
