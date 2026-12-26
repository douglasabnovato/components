# Plano de ação

Plano por ciclo. O estado dos critérios fica só no [`MVP.md`](MVP.md).

## Ciclo de 16/11/2026

> Branch `feature/2026-11-16`, criada da `developer/sprint-2026-11-19` (nova, a partir da `main` depois do merge do #35 em 16/11/2026). PR para a sprint; a `main` fica com o responsável.

**Produto**

- **Problema e público:** quem avalia o portfólio abre o hub e quer ver 8 projetos React funcionando num só lugar. Desde 16/11 o site publicado já tem o topo pré-renderizado (#36), mas o servidor do Render (`/api` e `/formularios/`) segue fora do ar (#28).
- **Hipótese (sem mudança):** se o hub mostrar os projetos funcionando num lugar só, quem avalia abre ao menos 2 deles na mesma visita.
- **Meta do ciclo:** medir o LCP no site publicado (critério 7), ter o axe completo no navegador dentro do CI (critério 8) e baixar as vulnerabilidades de desenvolvimento (#40).
- **O que a pesquisa trouxe:**
  - O guia do Playwright recomenda o `@axe-core/playwright` com `withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])` para cobrir as regras A e AA da WCAG, e lembra que o teste automático não pega tudo ([Playwright, Accessibility testing](https://playwright.dev/docs/accessibility-testing)). Até hoje o critério 8 se apoiava só na regra `color-contrast`.
  - O `requestIdleCallback` aceita um `timeout`: o pedido roda no tempo ocioso e, se o navegador não ficar ocioso, roda no fim do prazo ([MDN, requestIdleCallback](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestIdleCallback)). Serve à #34 sem atrasar demais as seções.
  - O TBT soma o que passa de 50 ms em cada tarefa longa entre o FCP e o TTI ([web.dev, Total Blocking Time](https://web.dev/articles/tbt)); por isso a #42 olha a hidratação e a montagem das seções, não o topo.
- **Backlog (impacto × esforço):** 1) LCP no site (alto, baixo); 2) axe completo no CI (alto, médio); 3) vulnerabilidades de desenvolvimento (médio, baixo); 4) #34, pré-carga no tempo ocioso (baixo, baixo); 5) #42, TBT (médio, alto, fica para depois).
- **Fora do escopo:** servidor no Render (#28), conta do GoatCounter (#27), alertas do Dependabot (#41): todos do responsável.

**Engenharia**

- **Arquitetura (sem mudança):** monorepo pnpm; hub e 7 filhos estáticos na Vercel; API e Formulários num processo Node no Render (`render.yaml`), com a Vercel repassando `/api` e `/formularios`.
- **Riscos:** o axe completo pode achar violações em filhos nunca medidos; o `pnpm update --depth Infinity` reescreve o `pnpm-workspace.yaml` inteiro (editar o catálogo à mão); a CPU dividida com outros agentes distorce o Lighthouse (aceitar só execuções com FCP observado abaixo de ~2 s).
- **Qualidade:** `pnpm verificar`, `test:navegacao` (com o axe novo) e `test:e2e` no CI; Lighthouse móvel no site, 3 execuções válidas, mediana, TBT e elemento do LCP.
- **Tema:** os projetos não seguem o tema do sistema (não há `prefers-color-scheme`); cada um tem tema fixo pelos tokens de `@components/ui`. Por isso não há teste de "modo escuro" à parte.
- **Pronto:** CI verde no PR; `MVP.md` com evidência de comando, data e resultado em cada "Atende".

**Plano de ação**

- **Executa:** #40 (vulnerabilidades de desenvolvimento), Lighthouse no site (#23), axe completo no Playwright (critério 8), #34, `docs/DEPLOY.md`, `MVP.md` e README.
- **Vira issue:** o que sobrar do axe, o `minimatch` que só sai com versão maior e as tarefas do responsável.

## Ciclo de 09/11/2026

### Segunda rodada (`feature/2026-11-09-2`)

> Executada em 09/11/2026. Branch `feature/2026-11-09-2`, criada a partir da `developer/sprint-2026-11-12` atualizada, com PR para a sprint. A `main` fica com o responsável (PR #35). Escopo: o que o código resolve nos critérios 3, 7 e 9.

**Produto**

- **Problema:** no celular, o título do topo só aparecia depois de baixar e rodar o JavaScript (LCP local de 3,68 a 3,91 s). No site, quem clica em "Abrir Formulários no Servidor" com o servidor fora do ar cai numa página de erro sem explicação.
- **Meta:** LCP local de até 2,5 s (mediana de 3 execuções válidas); aviso de servidor fora do ar na seção 04; `pnpm audit --prod` sem vulnerabilidades.
- **O que a pesquisa trouxe:**
  - O Lantern, simulador do Lighthouse, conta no LCP os pedidos de alta prioridade que terminam antes da pintura, mesmo os que não bloqueiam a renderização; por isso o LCP de texto ficava bem acima do FCP. O Lighthouse 13.6 passou a igualar LCP e FCP quando os dois saem na mesma pintura e o elemento é texto ([Framer, Lighthouse 13.6](https://www.framer.com/blog/lighthouse-13-6/); [Chrome, pedidos que bloqueiam a renderização](https://developer.chrome.com/docs/performance/insights/render-blocking)).
  - O React recomenda `hydrateRoot` sobre HTML gerado no servidor ou no build; `renderToString` continua válido quando não há dados a esperar ([react.dev, renderToString](https://react.dev/reference/react-dom/server/renderToString)).
- **Fora do escopo:** servidor no Render (#28), fontes, TBT (vira #42).

**Engenharia**

- **Diagnóstico (fases no JSON do Lighthouse):** TTFB ~460 ms e atraso de renderização ~3,2 s. O LCP observado já era ~1 s; o simulado subia porque o `index-*.js` (77 KB com gzip) e o módulo das seções (134 KB) eram pedidos antes da primeira pintura e entravam no grafo do Lantern. Só adiar o módulo das seções (variante testada) não bastou: 3,64 a 3,72 s, porque o próprio React ainda pintava o título.
- **Mudança:** `apps/hub/scripts/pre-renderizar.mjs` roda depois do `vite build`: coloca no `#raiz` o HTML do `App` (`src/pre-renderizar.tsx`, `renderToString`) e troca o `<script type="module">` do head por um carregador no fim do body que pede o JavaScript depois da entrada `first-contentful-paint` (com espera de 3 s para aba em segundo plano). O `main.tsx` usa `hydrateRoot` quando o `#raiz` vem preenchido. O `App` só monta as seções depois da primeira pintura, o que também mantém o primeiro render igual ao HTML.
- **Conferência no navegador (Playwright, build local, 09/11/2026):** com e sem `prefers-reduced-motion`, sem erro nem aviso de hidratação no console, menu "Projetos" abre, âncora `/#filho-3` rola até a seção.
- **Seção 04 (#37):** `useServidorNoAr` consulta `/api/saude` só no build de produção, com `PRAZO_API_MS`; sem resposta, com 502/503/504 ou corpo inesperado, mostra o aviso numa região `role="status"` abaixo do link.
- **Dependências (critério 9):** `zod` 4.6.7, `hono` 4.13.17, `@hono/node-server` 2.1.6 no catálogo; `body-parser` 2.4.0 e `qs` 6.17.1 no lock. `pnpm audit --prod`: 5 → 0. As 5 de desenvolvimento viram #40; Dependabot e varredura de segredos desligados viram #41 (responsável).
- **Riscos:** sem JavaScript, o topo aparece mas não reage; o HTML pré-renderizado precisa bater com o primeiro render do cliente (estado inicial das seções em `false`; preferências do sistema por `useSyncExternalStore`).

**Medição (Lighthouse 12.8.2 móvel local, build servido com gzip em portas próprias, `timeout 150`, alternando antes e depois)**

| Versão                       | LCP das execuções válidas (s) | Mediana | TBT (ms)                 | Atraso de renderização |
| ---------------------------- | ----------------------------- | ------- | ------------------------ | ---------------------- |
| Sprint (antes)               | 3,91 · 3,68 · 3,43            | 3,68 s  | 2012 · 833 · 1355        | ~2,9 a 3,4 s           |
| Esta rodada (depois)         | 1,84 · 1,81 · 1,82 · 1,82     | 1,82 s  | 891 · 1313 · 3740* · 701 | ~1,37 s                |
| Build final (após a revisão) | 1,81 · 1,81 · 1,81            | 1,81 s  | 463 · 582 · 331          | ~1,36 s                |

Execuções descartadas: FCP observado acima de ~2 s ou `NO_FCP` (CPU da máquina em 100% com outros agentes). *TBT de uma execução válida no limite (FCP observado 1,9 s).

**Plano de ação**

- **Executa:** #36 (LCP local 3,68 → 1,82 s), #37 (aviso da seção 04), vulnerabilidades de produção; `MVP.md` e README.
- **Vira issue:** #40 (vulnerabilidades de desenvolvimento), #41 (Dependabot e varredura de segredos, responsável), #42 (TBT). #23 passa a `depende-do-responsavel`: medir no site depois do merge na `main`.

### Primeira rodada (`feature/2026-11-09`)

> Executado em 09/11/2026. Branch `feature/2026-11-09`, criada a partir da `developer/sprint-2026-11-12`, com PR para a sprint. A `main` fica com o responsável (PR #35). Nível: Produto (N3). Escopo: só os critérios que o código resolve (6, 7, 8); o servidor no Render (#28) é do responsável.

### Produto

- **Problema e público:** quem avalia o portfólio abre o site sem o servidor no ar. Hoje Cadastro (origem API) e Tarefas ficam em "Carregando…" sem fim, e o texto de falha manda rodar `pnpm dev:api`, que não serve para quem está no site.
- **Hipótese e meta:** se a falha aparecer em até 15 s com uma explicação do site, quem avalia entende que é a demonstração fora do ar, não um defeito do código. Meta: falha visível e testada nas duas demos que usam a API; acessibilidade sem alertas no Lighthouse; os 8 aplicativos percorridos por teclado com teste.
- **O que a pesquisa trouxe:**
  - O `fetchBaseQuery` do RTK Query aceita `timeout`; quando o prazo estoura, o erro vem com status `TIMEOUT_ERROR`, separado de `FETCH_ERROR` ([Redux Toolkit, fetchBaseQuery](https://redux-toolkit.js.org/rtk-query/api/fetchBaseQuery)). Uma página de erro em HTML (502/504 do encaminhamento) chega como `PARSING_ERROR`, com o status real em `originalStatus` (conferido no teste).
  - Slides de carrossel que não estão em destaque não devem receber foco; o atributo `inert` tira o conteúdo do foco e da árvore de acessibilidade de uma vez, o que `tabindex="-1"` no contêiner não faz ([WebKit, inert](https://webkit.org/blog/12578/non-interactive-elements-with-the-inert-attribute/); [WebAIM, carrosséis](https://webaim.org/techniques/carousels/)).
  - O atraso de renderização do LCP vem de JavaScript ou tarefas longas antes da pintura, inclusive hidratação; o Lighthouse simula a rede e a CPU, então serve para comparar versões, não para prever o campo ([web.dev, otimizar o LCP](https://web.dev/articles/optimize-lcp); [DebugBear, atraso de renderização](https://www.debugbear.com/blog/lcp-render-delay)).
- **Backlog (impacto × esforço):**
  1. Prazo e 502/503/504 como "API fora do ar", com texto do site (alto × baixo). Este ciclo.
  2. Contraste dos cartões de vídeo (#24) (médio × baixo). Este ciclo.
  3. Teste de teclado nos 8 aplicativos (#25) (médio × médio). Este ciclo.
  4. LCP local de 3,88 s: atraso de renderização do topo (alto × alto). Experimento feito, vira #36.
  5. Aviso no hub quando o Formulários está fora do ar (médio × baixo). Vira #37.
- **Fora do escopo:** servidor no Render, hospedagem, fontes.

### Engenharia

- **Arquitetura:** `packages/ui/src/utilitarios/api.ts` reúne o prazo (`PRAZO_API_MS`, 15 s), os status de servidor fora do ar (502, 503, 504) e o texto da falha (desenvolvimento ou site). O Cadastro aplica o prazo no `criarRepositorioHttp` (cancela o pedido com `AbortController`); as Tarefas usam o `timeout` do `fetchBaseQuery` e `apiForaDoAr` para escolher o estado de falha.
- **Contraste:** a coluna `.categorias` da seção Flix ganhou `min-width: 0`; antes, no celular, o trilho alargava a coluna e a seção cortava cartões e a lista de tecnologias fora da tela. Os cartões têm fundo próprio. No carrossel "espiar", os vizinhos esmaecidos ficam `inert`.
- **Teclado:** `packages/testes-e2e/testes/navegacao/teclado.spec.ts` varre as 25 primeiras paradas de Tab de cada filho (nome, foco visível no elemento ou no contêiner, sem foco preso) e conclui o fluxo principal só com teclado.
- **Teclado por aplicativo (ensaio de produção local, 09/11/2026, 2 de 2 testes em cada):** Flix (abrir vídeo), Cadastro (cadastrar cliente), Portal de Heróis (abrir ficha), Formulários (ir ao contato), Tarefas (criar tarefa), Lista da Pelada (abrir jogo), Laboratório (abrir lição) e Trilha React (abrir aprendizado). Em todos, 25 paradas de Tab com nome e foco visível, sem foco preso.
- **LCP:** a pré-renderização do `App` (`renderToString` no `dist/index.html` + `hydrateRoot`) foi testada e descartada: LCP simulado de 3,62 a 4,40 s, igual ao de antes. Registro em #36.
- **Riscos:** prazo de 15 s pode cortar um servidor que acorda devagar; o botão "Tentar de novo" cobre esse caso.
- **Definição de pronto:** CI do GitHub verde, PR para a sprint aberto ou mesclado, comentário no PR #35.

### Plano de ação

- **Executa:** critérios 6 e 8; medição local do 7 com fases e elemento do LCP; `MVP.md` com a tabela do ciclo; README.
- **Vira issue:** #36 (atraso de renderização do topo), #37 (aviso do Formulários no hub). Seguem: #23 (LCP no site), #26, #27, #28 (responsável).

## Ciclo de 07/11/2026

> Executado em 09/11/2026. Branch `feature/2026-11-07` → `developer/sprint-2026-11-12` → `main` (o merge na `main` fica com o responsável). Nível: Produto (N3), 12 critérios.

### Produto

- **Problema e público:** quem avalia o portfólio precisa ver as 8 aplicações rodando sem esperar. Hoje o topo do hub leva 3,41 s (mediana de 06/11) para aparecer no celular.
- **Hipótese e meta:** se o topo aparecer em até 2,5 s, quem chega rola até pelo menos uma demo. Meta técnica: LCP móvel de até 2,5 s (#23).
- **O que a pesquisa trouxe:**
  - O Chrome não conta como candidato a LCP um elemento com opacidade 0; o LCP só é marcado quando ele fica visível. Uma entrada animada com `opacity: 0` feita por JavaScript atrasa o LCP até o script rodar ([web.dev, LCP](https://web.dev/lcp/); [Shopify, não esconder o LCP atrás de animações](https://shopify.dev/docs/storefronts/themes/best-practices/performance/dont-hide-lcp-image-behind-animations)).
  - `React.lazy` com `Suspense` e `import()` dinâmico faz o Vite gerar um arquivo separado, baixado só quando o componente aparece ([web.dev, divisão de código com React.lazy e Suspense](https://web.dev/articles/code-splitting-suspense)).
- **Backlog (impacto × esforço):**
  1. Tirar as seções de projeto do pacote inicial (alto × baixo). Este ciclo.
  2. Topo visível no primeiro quadro, sem `opacity: 0` (alto × baixo). Este ciclo.
  3. Contraste dos cartões de vídeo (#24) e teclado nos aplicativos internos (#25) (médio × médio). Issues.
  4. Servidor no Render (#28) e medição de uso (#27) (alto, dependem do responsável).
- **Fora do escopo:** trocar fontes, remover demos, mexer na hospedagem (Vercel e Render).

### Engenharia

- **Arquitetura:** o `App` carrega eagerly só `Cabecalho`, `Topo` e `Rodape`. As 9 seções (8 projetos e arquitetura) ficam em `apps/hub/src/secoes/SecoesProjetos.tsx`, carregado com `React.lazy`, junto com o `MotionConfig`; a entrada do texto do topo passou a ser uma animação CSS só de deslocamento, então o Motion saiu do pacote inicial. Quando as seções montam, o `App` passa a observar todos os ids em `useSecaoAtiva` e rola até a âncora do endereço, se houver.
- **Riscos:** âncora aberta direto (`/#filho-3`) antes do carregamento, coberta por teste; acento da seção ativa, que dependia dos ids já existirem.
- **Qualidade:** testes do hub esperam as seções carregarem; teste novo da âncora; axe sem violações; `pnpm verificar`, `test:navegacao` e `test:e2e` no CI.
- **Definição de pronto:** pacote inicial do hub abaixo de 300 KB no `vite build`, CI verde, PR para a sprint mesclado e PR para a `main` aberto com `revisao-responsavel`.

### Plano de ação

- **Executa:** divisão do pacote inicial (de 685 KB para 241 KB no `vite build` de 09/11/2026); topo sem `opacity: 0`; `MVP.md` com uma tabela só; README com o estado de 07/11.
- **Vira issue:** LCP medido no site publicado depois do merge (#23 segue aberta até a medição), contraste (#24), teclado (#25), servidor (#28), medição de uso (#27), proteção da `main` (#26).

## Ciclo de 03/11/2026

> Executado em 06/11/2026. Branch `feature/2026-11-06` → `developer/sprint-2026-11-12` → `main`. Nível: Produto (N3), 12 critérios.

### Produto

**Problema e público.** Quem avalia um dev front-end (recrutador, pessoa técnica) quer ver, numa visita, várias abordagens de React funcionando e o código por trás delas.

**Hipótese e meta.** Se o hub mostrar 8 aplicações React em um só lugar, quem avalia abre ao menos 2 delas na mesma visita. Meta proposta; a conta responde desde 25/12; falta conferir visitas no painel (#27).

**O que a pesquisa trouxe.**

| Ideia                                                                      | O que levamos para o projeto                                                                                  | Fonte                                                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cada projeto do portfólio com demo e código lado a lado                    | Cada seção ganhou o link "Ver o código de …", que abre a pasta do projeto no GitHub, ao lado do botão "Abrir" | [Codecademy: dicas de portfólio](https://www.codecademy.com/resources/blog/software-developer-portfolio-tips), [8seneca: guia de portfólio](https://www.8seneca.com/blog/technology/software-engineer-portfolio-guide-what-to-include-and-what-to-avoid) |
| Dividir o JavaScript por rota ou seção, sem atrasar o que aparece primeiro | O topo fica no pacote inicial; as seções dos projetos podem carregar sob demanda. Virou a #23                 | [Steve Kinney: code splitting](https://stevekinney.com/courses/react-performance/code-splitting-and-lazy-loading), [Dynatrace: lazy loading](https://developer.dynatrace.com/develop/guides/code-optimization/lazy-loading/)                             |

**Backlog priorizado (impacto × esforço).**

| Prioridade | Item                                   | Impacto | Esforço | Destino           |
| ---------- | -------------------------------------- | ------- | ------- | ----------------- |
| 1          | Link para o código em cada seção       | Médio   | Baixo   | Este ciclo        |
| 2          | Detalhar cada "Parcial" do `MVP.md`    | Alto    | Baixo   | Este ciclo        |
| 3          | Dividir o JavaScript da primeira carga | Alto    | Médio   | Issue (#23)       |
| 4          | Contraste dos cartões de vídeo         | Médio   | Baixo   | Issue (#24)       |
| 5          | Teclado nos aplicativos internos       | Médio   | Médio   | Issue (#25)       |
| 6          | Servidor no Render fora do ar          | Alto    | Baixo   | Responsável (#28) |
| 7          | Proteger a `main`                      | Alto    | Baixo   | Responsável (#26) |
| 8          | Medição de uso                         | Médio   | Baixo   | Responsável (#27) |

**Fora do escopo.** Novas aplicações, conta única entre aplicações, publicação do pacote de interface.

### Engenharia

**Arquitetura.** Monorepo pnpm com o hub (React 19 + Vite), 8 filhos, uma API (Hono, Drizzle) e um servidor Node de produção. A Vercel serve as partes estáticas e repassa `/api` e `/formularios` para o Render. Os dados do hub saem de `apps/hub/src/dados/projetos.ts`.

**Riscos.**

- O servidor no Render não respondeu em 60 s em 06/11/2026 (#28). As demos que usam a API ficam sem servidor no site.
- Um só arquivo JavaScript de 685 KB na primeira carga (#23).
- Sem proteção na `main`, um push direto publica sem CI (#26).

**Qualidade.**

- Testes: Vitest no hub e nos filhos, Playwright para navegação e Formulários. Novo teste: cada seção liga para a pasta certa do código.
- Acessibilidade: axe no teste do hub; o link novo tem foco visível próprio.
- Desempenho: LCP 3,32 s (02/11/2026), sem nova medida neste ciclo, porque o código da primeira carga não mudou.
- Segurança: nenhum dado pessoal novo; links só para o próprio repositório.

**Definição de pronto.** `pnpm verificar`, `pnpm test:navegacao` e `pnpm test:e2e` verdes no CI; `MVP.md` e README atualizados.

### Plano de ação

**Este ciclo executa.**

1. Link "Ver o código de …" em cada seção, com teste.
2. `MVP.md` com cada "Parcial" explicado, linha de nível e "Finalizado".
3. README com a seção de estado e próximos passos.

**Vira issue.** #23, #24, #25 (agente); #26, #27, #28 (responsável).
