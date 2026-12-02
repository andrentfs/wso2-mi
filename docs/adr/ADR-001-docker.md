# ADR-001 — Desenvolvimento orientado a Docker

- **Status:** aceito
- **Data:** 2026-12-02

## Contexto

O projeto é um site estático (HTML + ES modules, sem build) publicado no GitHub Pages. Mesmo sem build, precisamos de um servidor local que se comporte como o Pages e de um jeito único de rodar os testes, na máquina de qualquer pessoa que contribua e no CI.

## Decisão

Tudo roda em containers, como no Kubernetes Visual:

- `docker compose up site` sobe um nginx em `http://localhost:8083` com o código montado como volume (F5 basta).
- `docker compose run --rm test` roda os testes com `node:22-alpine` e o runner nativo `node --test`, sem dependências npm.
- O CI (GitHub Actions) usa o mesmo comando de testes. A publicação é o GitHub Pages servindo a raiz da `main`, como no Kubernetes Visual.

A porta 8083 evita conflito com o Kubernetes Visual (8082).

## Consequências

- Ninguém precisa instalar Node ou um servidor web localmente; basta Docker.
- Zero dependências de runtime: o site é o que está no repositório.
- A lógica dos simuladores fica em módulos puros (`assets/js/sim/`), testáveis sem navegador.
