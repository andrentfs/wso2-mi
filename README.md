# WSO2 MI Visual

> 🇧🇷 Aprenda o **WSO2 Integrator: MI** (Micro Integrator) vendo as mensagens andarem.
> 🇺🇸 Learn **WSO2 Integrator: MI** (Micro Integrator) by watching messages move.

🌐 **https://andrentfs.github.io/wso2-mi/**

Curso interativo, gratuito e bilíngue (PT-BR / EN), alinhado aos domínios da certificação **WSO2 Certified Micro Integrator Developer – V4 (MI 4.6)**. Cada lição começa com um **desenho animado** (a Central dos Correios, a carta com carinha, o carteiro que tira sonecas…) que explica o funcionamento interno para quem nunca viu TI, e depois tem um laboratório: você manda mensagens, derruba backends, muda configurações e vê o que acontece.

Inspirado em [Designed to Scale](https://designed-to-scale.vercel.app/), [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/), [Spark to Wheels](https://spark-to-wheels.vercel.app/), [Aprenda Arduino](https://learn-arduino-red.vercel.app/pt/) e [Foldwise](https://github.com/atultiwari/foldwise) — deste último vem o princípio de **separar o que é medição do que é modelo**: toda simulação leva o selo ◇ *modelo didático*.

## Lições

| # | Lição | Laboratório | Domínio da prova |
|---|---|---|---|
| 01 | Por que integrar? | Espaguete ponto a ponto × integrador | Conceitos centrais |
| 02 | O MI por dentro | Caminho de uma requisição, passo a passo | Conceitos centrais |
| 03 | Gatilhos | Despachante de resources (uri-template / url-mapping) | Disparando mensagens |
| 04 | Laboratório de mediação | Sequences executadas mediator a mediator, com fault sequence | Mediação |
| 05 | Contexto e escopos | Jogo “qual escopo?” + JSON → XML interno | Mediação |
| 06 | Endpoints e resiliência | Simulador de suspensão + failover | Conceitos centrais |
| 07 | Padrões de integração | 5 EIPs animados | Conceitos centrais |
| 08 | Data Services | Data service com RDBMS/CSV, JSON/XML | Integração de dados |
| 09 | Pontos de extensão | Class mediator + “qual ferramenta usar?” | Pontos de extensão |
| 10 | Observabilidade | Console com wire logs e correlation logs | Observabilidade / Monitoramento |
| 11 | Deploy e segurança | Calculadora de portas com offset | Deploy / Segurança |
| 12 | Testes unitários | Test runner com mock e asserções | Testes unitários |

Mais: **guia da prova** (pesos dos domínios, plano de 6 semanas) e **simulado** com 250 questões originais: 50 de base e 200 difíceis, acima do nível da prova e conferidas na documentação oficial do 4.6. Tem modo treino, modo prova cronometrado, prova de 50 questões sorteada pelos pesos oficiais e nota por domínio.

### Como o curso ensina

- **Do concreto ao abstrato:** primeiro o desenho (a Central dos Correios), depois o termo técnico, depois o laboratório.
- **Adivinhe antes de ver:** nos momentos-chave o desenho pausa e pede um palpite; errar a previsão e ver o certo logo depois fixa muito mais.
- **Confira se ficou:** perguntas rápidas no fim de cada lição.
- **Revisão espaçada:** cada resposta entra num sistema de caixas (Leitner). Errou, volta em minutos; acertou, volta em 1, 3, 7, 14 e 30 dias. A página *Revisão do dia* mistura perguntas de lições diferentes. Tudo fica salvo no navegador, sem servidor.

## Rodar localmente (Docker)

```bash
docker compose up site            # http://localhost:8083
docker compose run --rm test      # testes unitários dos simuladores
```

Sem Docker: `python3 -m http.server 8083` e `npm test` (Node 22+). Não há build nem dependências.

## Estrutura

```
index.html, config.js          # entrada + config pública (GA, LinkedIn, repo)
assets/js/app.js               # rotas (#/licao/...), menu, idioma, progresso
assets/js/ui.js                # helpers de DOM e i18n
assets/js/sim/                 # lógica pura e testada: expressões, motor de mediação, endpoints, portas, URIs
assets/js/lessons/             # uma lição por arquivo, texto em {pt, en}
assets/js/exam/                # domínios, questões e simulado (hard/ = banco difícil)
assets/js/story/               # desenhos animados: motor de cenas, personagens SVG e as 12 historinhas
tests/                         # node --test
docs/adr/                      # decisões de arquitetura
```

## Publicar

Igual ao Kubernetes Visual: o GitHub Pages serve a raiz da branch `main` (Settings → Pages → *Deploy from a branch* → `main` / `(root)`), em https://andrentfs.github.io/wso2-mi/. O workflow `test.yml` só roda os testes; não publica nada. Para o Google Analytics, preencha `gaId` em `config.js`.

## Contribuir

Correções técnicas são muito bem-vindas: abra uma issue citando a página da documentação oficial. Ao adicionar uma lição, escreva os textos em PT e EN e, se houver simulação, coloque a lógica em `assets/js/sim/` com testes.

## Licenças

Código: [MIT](LICENSE). Conteúdo didático: [CC BY 4.0](LICENSE-CONTENT.md).
Projeto independente, sem vínculo com a WSO2. Criado por [André Luiz](https://www.linkedin.com/in/andrentfs).

---

### English

Free, bilingual interactive course aligned with the **WSO2 Certified Micro Integrator Developer – V4 (MI 4.6)** exam domains: 12 lessons with hands-on labs (mediation engine, endpoint suspension, EIP animations, data services, port offsets, unit tests), an exam guide and a practice exam with 250 original questions (50 base, 200 hard, checked against the official 4.6 docs; 50-question mode weighted like the real exam), guess-before-you-see prompts in the cartoons and browser-only spaced repetition (Leitner boxes). Run with `docker compose up site` (port 8083) and test with `docker compose run --rm test`. Code under MIT, content under CC BY 4.0. Not affiliated with WSO2.
