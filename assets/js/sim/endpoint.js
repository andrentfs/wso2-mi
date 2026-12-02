// Modelo didático dos estados de um endpoint no MI: ACTIVE → TIMEOUT → SUSPENDED.
// Baseado em markForSuspension (retriesBeforeSuspension) e suspendOnFailure
// (initialDuration, progressionFactor, maximumDuration) da documentação oficial.
// MODELO simplificado: ignora retryDelay, códigos de erro específicos e concorrência.

export const ACTIVE = 'ACTIVE';
export const TIMEOUT = 'TIMEOUT';
export const SUSPENDED = 'SUSPENDED';

export function initialState() {
  return { state: ACTIVE, failuresInTimeout: 0, suspendedUntil: 0, currentDuration: 0 };
}

/**
 * Processa uma requisição no instante `now` (ms).
 * cfg: { retriesBeforeSuspension, initialDuration, progressionFactor, maximumDuration }
 * backendOk: o backend responderia com sucesso?
 * Retorna { state: novoEstado, outcome: 'ok'|'error'|'rejected', note }
 */
export function request(prev, cfg, now, backendOk) {
  const s = { ...prev };

  if (s.state === SUSPENDED) {
    if (now < s.suspendedUntil) {
      return { state: s, outcome: 'rejected', note: 'suspended' };
    }
    // período terminou: o endpoint tenta de novo ("meio aberto").
    if (backendOk) {
      return { state: { ...initialState() }, outcome: 'ok', note: 'recovered' };
    }
    s.currentDuration = Math.min(s.currentDuration * cfg.progressionFactor, cfg.maximumDuration);
    s.suspendedUntil = now + s.currentDuration;
    return { state: s, outcome: 'error', note: 'resuspended' };
  }

  if (backendOk) {
    return { state: { ...initialState() }, outcome: 'ok', note: s.state === TIMEOUT ? 'recovered' : 'ok' };
  }

  // falha
  if (s.state === ACTIVE) {
    if (cfg.retriesBeforeSuspension > 0) {
      s.state = TIMEOUT;
      s.failuresInTimeout = 0;
      return { state: s, outcome: 'error', note: 'timeout' };
    }
    return suspend(s, cfg, now);
  }

  // estado TIMEOUT
  s.failuresInTimeout += 1;
  if (s.failuresInTimeout >= cfg.retriesBeforeSuspension) return suspend(s, cfg, now);
  return { state: s, outcome: 'error', note: 'timeout' };
}

function suspend(s, cfg, now) {
  const next = { ...s, state: SUSPENDED, failuresInTimeout: 0 };
  next.currentDuration = Math.min(cfg.initialDuration, cfg.maximumDuration);
  next.suspendedUntil = now + next.currentDuration;
  return { state: next, outcome: 'error', note: 'suspended-now' };
}

// Failover: tenta os endpoints em ordem, pulando os suspensos.
export function failover(states, cfg, now, health) {
  const tried = [];
  const nextStates = [...states];
  for (let i = 0; i < states.length; i++) {
    const r = request(nextStates[i], cfg, now, health[i]);
    nextStates[i] = r.state;
    tried.push({ index: i, outcome: r.outcome });
    if (r.outcome === 'ok') return { states: nextStates, servedBy: i, tried };
  }
  return { states: nextStates, servedBy: -1, tried };
}

// Load balance round-robin: escolhe o próximo endpoint que não está suspenso.
export function roundRobin(states, pointer, now) {
  for (let k = 0; k < states.length; k++) {
    const i = (pointer + k) % states.length;
    const st = states[i];
    if (!(st.state === SUSPENDED && now < st.suspendedUntil)) return { index: i, nextPointer: (i + 1) % states.length };
  }
  return { index: -1, nextPointer: pointer };
}
