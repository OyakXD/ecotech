# Casca e linguagem de movimento (Parte 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a casca genérica (três faixas fixas, coluna de celular no desktop) por uma barra única, navegação com indicador que viaja e rail lateral nos quatro perfis, e instalar a base de movimento (`motion`, molas nomeadas, regras novas no `DESIGN.md`).

**Architecture:** Um provedor client (`LazyMotion` + `MotionConfig`) no layout raiz; molas e funções puras de movimento em `src/lib/movimento.ts`; o que já funciona em CSS (`Revelar`, `Contador`, `Explosao`, animações do `globals.css`) não é reescrito. A casca continua em `src/components/shell/`; alturas e larguras da casca viram variáveis CSS para que telas que dependem delas (catador) fiquem em sincronia. A transição entre telas usa o `ViewTransition` do React com `transitionTypes` do `next/link`, sem `motion`.

**Tech Stack:** Next 16.4.6 (`cacheComponents`, `partialPrefetching`), React 19.3, Tailwind 4.3.3, `motion` 14.14.0 (novo), `node --test` em `src/lib`.

**Spec:** `docs/superpowers/specs/2026-11-28-reestruturacao-interface-design.md` (seção "Parte 1"). Ler também `DESIGN.md` e `docs/process/workflow.md` §6 (definição de pronto). Antes de escrever código de rota ou de transição, ler `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md` (AGENTS.md: este não é o Next que você conhece).

## Global Constraints

- `motion` na versão exata **14.14.0** (sem `^`), importado de `motion/react`; carregamento mínimo com `LazyMotion` e componentes `m.*`, nunca `motion.*`.
- `MotionConfig reducedMotion="user"`; com movimento reduzido o estado final aparece na hora e o feedback fica por cor, ícone ou texto.
- Respostas de toque ~150 a 250 ms; entradas e trocas 300 a 700 ms; momento de pico até ~2 s no total, nada bloqueia clique; bounce leve (sobra de no máximo ~8%), nunca em texto; laços contínuos continuam proibidos (única exceção: pulso do catador).
- `cacheComponents`: nada de `Date`/`Math.random` na renderização; telas escondidas continuam vivas, então efeitos têm limpeza e não repetem entrada ao voltar.
- Tokens, nunca hex solto em componente; sem `#000`. Texto verde pequeno e botão com texto branco usam `primary-strong`.
- Textos em pt-BR, sentence case. Dados de exemplo continuam rotulados em toda tela.
- Acessibilidade WCAG 2.2 AA: 360px sem rolagem horizontal, alvos de 44px, foco visível (`outline-3 outline-tech-blue`), `aria-current` na navegação.
- Sem backend, sem regra nova de pontos, sem mudar paleta/Inter/logotipo/hexágono/monólitos.
- Marca: logotipo só pelos arquivos de `public/brand/` via `src/components/brand/logo.tsx`.
- Definição de pronto: `npm run lint`, `npx tsc --noEmit`, `npm test` e `npm run build` verdes; docs (`DESIGN.md`, `components.md`, `screens.md`, `decisions.md`, `PRODUCT.md`) atualizados no mesmo commit da mudança que os afeta.
- Mensagens de commit terminam com a linha `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

Entradas e condições que o spec implica e que nenhum teste unitário cobre; cada uma tem uma verificação manual na tarefa dona.

1. **Voltar/avançar do navegador com a casca viva (`cacheComponents`):** o indicador da navegação inferior tem que seguir a URL (não um estado local) e ficar no item certo após voltar. Tarefa 5.
2. **Movimento reduzido ligado no sistema:** indicador salta sem deslizar, transição entre telas sem animação, nenhuma tela perde informação. Tarefas 5 e 6.
3. **360px de largura:** logo + etiqueta "Exemplo" + menu de perfil cabem na barra sem rolagem horizontal; o texto "Exemplo" pode virar só ícone, mas o aviso continua acessível. Tarefa 4.
4. **Menu de perfil com "Reiniciar dados" dentro:** Esc fecha, o foco volta ao gatilho, a confirmação é alcançável por teclado e "Reiniciar" realmente volta ao seed e fecha o menu. Tarefa 4.
5. **Catador com a barra em 56px e o rail no desktop:** o mapa sticky e a barra "Aceitar e ver rota" não deixam folga nem sobreposição em 390px e em 1440px. Tarefa 5.

---

### Task 1: Dependência, provedor e portão de viabilidade

**Files:**
- Modify: `package.json`, `package-lock.json`
- Create: `src/components/motion/provedor.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Produces: `ProvedorMovimento({ children }: { children: ReactNode })` (client), que envolve o app em `LazyMotion` (`features={domAnimation}`, `strict`) e `MotionConfig reducedMotion="user"`. As tarefas 5 usam `m` de `motion/react` dentro dele.

- [ ] **Step 1: Medir o peso de base.** Com a árvore limpa: `npm run build`, depois `find .next/static/chunks -name '*.js' -print0 | xargs -0 cat | gzip -9 | wc -c`. Anotar o número (é um proxy do JS total; o Next 16 com Turbopack não imprime First Load por rota).
- [ ] **Step 2: Instalar.** `npm install --save-exact motion@14.14.0`. Conferir que `package.json` tem `"motion": "14.14.0"` sem `^`.
- [ ] **Step 3: Criar `ProvedorMovimento`** em `src/components/motion/provedor.tsx` (`"use client"`), com `LazyMotion features={domAnimation} strict` dentro de `MotionConfig reducedMotion="user"`. Não usar `layoutId`/`layout`/`drag`: exigem `domMax` (mais peso) e só entram na Parte 5.
- [ ] **Step 4: Envolver `{children}`** do `<body>` em `src/app/layout.tsx` com `<ProvedorMovimento>`.
- [ ] **Step 5: Portão de viabilidade.** Temporariamente (sem commitar) trocar um `<div>` de `src/components/shell/app-shell.tsx` por `<m.div animate={{ opacity: 1 }} initial={{ opacity: 0 }}>` e verificar, em `npm run dev` e em `npm run build && npm run start`, abrindo `/cidadao`, `/catador` e `/prefeitura` num navegador (o Playwright de `/home/silas/Documentos/pedeaki/node_modules/playwright` serve; script fora do repositório): zero erros de hidratação e de console, a navegação entre telas continua com `ViewTransition`. Reverter o `m.div`.
  - Passou: seguir.
  - Falhou sem solução simples (erro com `cacheComponents` ou com `ViewTransition`): **parar e voltar ao responsável**; a alternativa é a opção A do spec (sem biblioteca).
- [ ] **Step 6: Medir de novo** (Step 1). Se o ganho de peso passar de **30 KB gzip**, parar e reportar ao responsável (o spec estimava ~15 KB). Anotar os dois números para a Tarefa 8.
- [ ] **Step 7: Verificar:** `npm run lint`, `npx tsc --noEmit`, `npm run build` sem erro.
- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json src/components/motion/provedor.tsx src/app/layout.tsx
git commit -m "feat(movimento): adiciona motion com carregamento mínimo e provedor"
```

---

### Task 2: Molas e funções puras de movimento

**Files:**
- Modify: `src/lib/movimento.ts`
- Test: `src/lib/movimento.test.ts`

**Interfaces:**
- Produces (em `src/lib/movimento.ts`):
  - `sobraDaMola(rigidez: number, amortecimento: number, massa?: number): number`: fração do deslocamento que passa do alvo (`0` se criticamente amortecida ou superamortecida; `massa` padrão 1).
  - `assentamentoMs(rigidez: number, amortecimento: number, massa?: number): number`: tempo aproximado até assentar (critério de 2%: `8 * massa / amortecimento * 1000`).
  - `MOLAS: { toque; entrada; pico }`, cada uma `{ type: "spring"; stiffness: number; damping: number; mass: number }` (formato aceito por `transition` do `motion`). Valores iniciais: toque `600/40/1`, entrada `220/20/1`, pico `120/14/1`. Podem ser ajustados desde que os testes abaixo continuem passando.

- [ ] **Step 1: Escrever os testes** em `src/lib/movimento.test.ts` (importar de `./movimento.ts`, estilo dos testes existentes), com estes nomes e asserções:
  - `sobraDaMola é zero quando criticamente amortecida`: `sobraDaMola(100, 20) === 0`.
  - `sobraDaMola de zeta 0,5 passa dos 16%`: `Math.abs(sobraDaMola(100, 10) - 0.163) < 0.001`.
  - `assentamentoMs usa 8 * massa / amortecimento`: `assentamentoMs(100, 20) === 400`.
  - `a mola de toque é curta e sem sobra visível`: `assentamentoMs(...MOLAS.toque) <= 250` e `sobraDaMola(...) <= 0.02` (passar `rigidez`, `amortecimento`, `massa` de `MOLAS.toque`).
  - `a mola de entrada assenta entre 300 e 700 ms com sobra de até 8%`.
  - `a mola de pico assenta em até 2000 ms com sobra de até 8%`.
- [ ] **Step 2: Rodar e ver falhar:** `npm test` (falha: exports não existem).
- [ ] **Step 3: Implementar** as duas funções e `MOLAS` em `src/lib/movimento.ts`. Sobra de mola subamortecida: `exp(-π·ζ/√(1−ζ²))` com `ζ = amortecimento / (2·√(rigidez·massa))`; `ζ ≥ 1` devolve `0`.
- [ ] **Step 4: Rodar:** `npm test`. Esperado: todos passam (os testes existentes de `interpolar` e `rotuloDelta` incluídos).
- [ ] **Step 5: Commit**

```bash
git add src/lib/movimento.ts src/lib/movimento.test.ts
git commit -m "feat(movimento): molas nomeadas e limites de sobra e assentamento"
```

---

### Task 3: Tipo de transição pela posição na navegação

**Files:**
- Modify: `src/lib/nav.ts`
- Test: `src/lib/nav.test.ts` (novo)

**Interfaces:**
- Produces (em `src/lib/nav.ts`): `type TipoTransicao = "nav-avancar" | "nav-voltar"` e `tipoDeTransicao(pathname: string, href: string, perfil: Perfil): TipoTransicao`. Compara a posição do item ativo (por `itemAtivo`) com a do item de destino em `NAV[perfil]`; destino depois do ativo = `"nav-avancar"`; antes = `"nav-voltar"`; sem item ativo (pathname fora da navegação) ou mesma posição = `"nav-avancar"`.

- [ ] **Step 1: Escrever os testes** em `src/lib/nav.test.ts`:
  - `tipoDeTransicao('/cidadao', '/cidadao/coletar', 'cidadao')` é `"nav-avancar"`.
  - `tipoDeTransicao('/cidadao/eventos', '/cidadao/recompensas', 'cidadao')` é `"nav-voltar"`.
  - `tipoDeTransicao('/cidadao/coletar/qualquer', '/cidadao', 'cidadao')` é `"nav-voltar"` (subrota conta como o item pai).
  - `tipoDeTransicao('/', '/catador/rota', 'catador')` é `"nav-avancar"` (pathname fora do perfil).
  - `tipoDeTransicao('/prefeitura/mapa', '/prefeitura/mapa', 'prefeitura')` é `"nav-avancar"`.
- [ ] **Step 2: Rodar e ver falhar:** `npm test`.
- [ ] **Step 3: Implementar** `TipoTransicao` e `tipoDeTransicao` em `src/lib/nav.ts`, reaproveitando `itemAtivo` e `PERFIS[perfil].raiz`.
- [ ] **Step 4: Rodar:** `npm test`. Esperado: passam.
- [ ] **Step 5: Commit**

```bash
git add src/lib/nav.ts src/lib/nav.test.ts
git commit -m "feat(nav): tipo de transição avançar/voltar pela posição do item"
```

---

### Task 4: Barra única, etiqueta "Exemplo" e menu de perfil com reinício

**Files:**
- Modify: `src/components/shell/app-shell.tsx`, `src/components/shell/perfil-menu.tsx`, `src/components/shell/reiniciar-dados.tsx`, `src/app/globals.css`
- Delete: `src/components/ui/aviso-exemplo.tsx` (substituído por `EtiquetaExemplo`)
- Create: `src/components/ui/etiqueta-exemplo.tsx`

Nota: a barra de 56px desalinha o catador (`sticky top-16`); isso é corrigido na Tarefa 5. Entre as Tarefas 4 e 5 o catador fica com uma folga de 8px, aceitável porque as duas vão juntas na mesma entrega.

**Interfaces:**
- Produces: variáveis em `:root` de `globals.css`: `--barra-topo: 3.5rem`, `--nav-inferior: 4.0625rem`, `--largura-rail: 15rem`. `EtiquetaExemplo()` (server): chip `mint-wash` com ícone `megafone` e o texto visível "Exemplo", seguido de `<span className="sr-only"> (protótipo com dados de exemplo)</span>`; abaixo de `sm` pode mostrar só o ícone (o `sr-only` mantém o aviso).
- `ReiniciarDados()` (client) sem props: botão "Reiniciar dados de exemplo" **dentro** do painel do `PerfilMenu`, que abre a confirmação no próprio painel.

- [ ] **Step 1: Variáveis e altura.** Em `globals.css` (`:root`) declarar as três variáveis acima. Em `app-shell.tsx`, o cabeçalho passa de `h-16` para `h-(--barra-topo)`; remover `<AvisoExemplo />` e colocar `<EtiquetaExemplo />` na barra, ao lado do `PerfilMenu`. Criar `etiqueta-exemplo.tsx` e remover `aviso-exemplo.tsx`.
- [ ] **Step 2: Mover o reinício para o menu.** `PerfilMenu` ganha, no fim do painel (após a lista de perfis e um divisor `border-t border-border-soft`), uma linha com o texto "Protótipo com dados de exemplo" e o `ReiniciarDados`. Reescrever `reiniciar-dados.tsx`: sem painel absoluto próprio nem listeners de clique fora (o `<details>` já cuida); botão abre/fecha uma confirmação `role="group"` no próprio painel, texto "Apagar o que você fez no protótipo e voltar aos dados de exemplo?", botões Cancelar e Reiniciar. Manter: foco em "Cancelar" ao abrir; foco volta ao gatilho ao cancelar ou reiniciar; `reiniciar()` de `@/lib/store`; Reiniciar também fecha o menu de perfil (fechar o `<details>`: expor via prop `aoConcluir` ou fechar pelo próprio `PerfilMenu` ao receber o callback; escolha do implementador, uma só).
- [ ] **Step 3: Verificar lint e tipos:** `npm run lint`, `npx tsc --noEmit`.
- [ ] **Step 4: Verificação manual** em `npm run dev`, 360px e 1440px, nos quatro perfis: (a) barra com logo + "Exemplo" + menu cabe em 360px sem rolagem horizontal; (b) abrir menu → Reiniciar → Cancelar devolve o foco ao botão; Esc fecha o menu e foca o gatilho; (c) Reiniciar volta ao seed (ex.: criar um pedido em `/cidadao/coletar`, reiniciar, saldo e lista de volta ao exemplo) e fecha o menu; (d) leitor de tela/árvore de acessibilidade lê "protótipo com dados de exemplo".
- [ ] **Step 5: Commit**

```bash
git add -A src/components/shell src/components/ui src/app/globals.css
git commit -m "feat(shell): barra única com etiqueta Exemplo e reinício dentro do menu de perfil"
```

---

### Task 5: Navegação (indicador que viaja, rail nos quatro perfis) e catador em sincronia

**Files:**
- Modify: `src/components/shell/bottom-nav.tsx`, `src/components/shell/side-nav.tsx`, `src/components/shell/app-shell.tsx`
- Modify: `src/components/catador/pedidos-proximos.tsx` (`sticky top-16` ~linha 130; barra fixa ~linha 232), `src/components/catador/rota.tsx` (`sticky top-16` ~linha 175)
- Modify: `src/components/ui/button.tsx` (pressão em CSS)

**Interfaces:**
- Consumes: `MOLAS` (Tarefa 2), `tipoDeTransicao` (Tarefa 3), `ProvedorMovimento` (Tarefa 1), variáveis de `globals.css` (Tarefa 4).
- Produces: `app-shell.tsx` com `const LARGURA: Record<Perfil, string>` (largura do conteúdo no desktop: `prefeitura` sem limite como hoje; `cidadao`, `comerciante`, `catador` `lg:max-w-2xl`, centralizado na área ao lado do rail; abaixo de `lg` os perfis móveis continuam em coluna `max-w-md`). As Partes 2 a 6 ampliam a largura do respectivo perfil nesse mapa.

- [ ] **Step 1: Rail nos quatro perfis.** `app-shell.tsx`: renderizar `<SideNav perfil={perfil} />` sempre (remover a condição `painel`), logo do cabeçalho `lg:invisible` para todos, `BottomNav` com `lg:hidden` para todos (remover o condicional de `prefeitura`). Em `side-nav.tsx` o `aria-label` passa a `"Principal"` e o comentário deixa de dizer "só a Prefeitura". Largura do rail por `w-(--largura-rail)`.
- [ ] **Step 2: Indicador que viaja na navegação inferior.** `bottom-nav.tsx`: dentro do `<ul>` (agora `relative`), um `m.span` absoluto de largura `${100 / itens.length}%` com o fundo `mint-wash` e a barra superior `primary-strong` de 3px, animado por `animate={{ x: \`${indice * 100}%\`, opacity: indice < 0 ? 0 : 1 }}`, `initial={false}` e `transition={MOLAS.entrada}`; `indice` vem de `usePathname()` + `itemAtivo` (nunca de estado local). Os itens perdem o fundo e a borda próprios (só cor de texto muda). Cada `Link` ganha `transitionTypes={[tipoDeTransicao(pathname, item.href, perfil)]}`. O conteúdo de cada item é um `m.span` que ocupa a área toda do link (`min-h-16`) com `whileTap={{ scale: 0.92 }}` e `transition={MOLAS.toque}`. `aria-current="page"` e foco visível ficam como estão. **Não usar `layoutId`** (exige `domMax`).
- [ ] **Step 3: Rail com os mesmos tipos de transição.** `side-nav.tsx`: cada `Link` ganha `transitionTypes` igual ao do passo 2; o realce do item ativo continua em CSS (transição de cor de 200 ms, `motion-reduce:transition-none`).
- [ ] **Step 4: Pressão nos botões em CSS.** `button.tsx` (`BASE`): `active:scale-[0.97] transition-[transform,background-color,color] motion-reduce:active:scale-100`, mantendo `transition-colors` coberto pela nova lista.
- [ ] **Step 5: Catador em sincronia.** Localizar todo uso das medidas antigas: `grep -rn "top-16\|4.0625rem\|h-16\|pb-\[calc(6rem" src`. Trocar `sticky top-16` por `sticky top-(--barra-topo)` (duas ocorrências em `catador/`); na barra fixa de `pedidos-proximos.tsx` trocar `bottom-[calc(4.0625rem+env(safe-area-inset-bottom))]` por `bottom-[calc(var(--nav-inferior)+env(safe-area-inset-bottom))]` e acrescentar `lg:bottom-4 lg:left-(--largura-rail)` (no desktop não há nav inferior e a barra deve centralizar na área ao lado do rail). Qualquer outra ocorrência achada no `grep` recebe o mesmo tratamento.
- [ ] **Step 6: Largura do conteúdo.** `app-shell.tsx`: substituir `coluna` por `LARGURA[perfil]` (abaixo de `lg`, `mx-auto max-w-md` nos perfis móveis, como hoje).
- [ ] **Step 7: Verificar:** `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- [ ] **Step 8: Verificação manual** (`npm run dev`), cobrindo o Review Focus 1, 2 e 5: (a) trocar de aba em `/cidadao` desliza o indicador; ir direto por URL ou voltar com o botão do navegador deixa o indicador no item certo; (b) com "reduzir movimento" ligado no sistema (ou emulado no DevTools) o indicador salta sem deslizar; (c) em 390px, `/catador`: mapa sticky encostado na barra de 56px sem folga, barra "Aceitar e ver rota" logo acima da nav inferior, sem sobreposição; `/catador/rota` idem; (d) em 1440px, os quatro perfis têm rail à esquerda, sem nav inferior, conteúdo centralizado na área ao lado do rail e a barra do catador alinhada a ele; (e) Tab percorre a navegação com foco azul visível; (f) pressão em "Tenho material para ser reciclado" reduz a escala por um instante e volta.
- [ ] **Step 9: Commit**

```bash
git add -A src
git commit -m "feat(shell): indicador de navegação que viaja, rail nos quatro perfis e catador na nova casca"
```

---

### Task 6: Transição direcional entre telas

**Files:**
- Modify: `src/components/shell/app-shell.tsx` (o `<ViewTransition>` em torno de `{children}`), `src/app/globals.css`

**Interfaces:**
- Consumes: os `transitionTypes` `"nav-avancar"` e `"nav-voltar"` definidos na Tarefa 5. Ler a seção de navegação direcional de `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md` antes de implementar.

- [ ] **Step 1: Mapear tipos no `ViewTransition`.** O `<ViewTransition>` existente passa a usar `enter` e `exit` como mapas por tipo: `nav-avancar` → classes de entrada pela direita e saída pela esquerda; `nav-voltar` → o inverso; `default: "auto"` (navegações sem tipo, como o botão voltar do navegador ou a troca de perfil, mantêm o comportamento atual de esmaecer). A barra de topo e as navegações ficam **fora** do `ViewTransition`.
- [ ] **Step 2: CSS das classes** em `globals.css`: deslocamento horizontal de 24px com opacidade, 300 ms, curva `--ease-eco`, via `::view-transition-old(.classe)` / `::view-transition-new(.classe)` e keyframes. Acrescentar, no mesmo arquivo, o bloco `@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }` (o bloco global existente não alcança esses pseudo-elementos).
- [ ] **Step 3: Se o direcional não funcionar** com `cacheComponents` depois de uma tentativa razoável, manter o `<ViewTransition>` anterior (esmaecer), deixar o `transitionTypes` inofensivo e anotar o motivo para a Tarefa 7 (linha C-20 de `decisions.md`).
- [ ] **Step 4: Verificar:** `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- [ ] **Step 5: Verificação manual** (Chromium): ir de Início para Eventos em `/cidadao` desliza para a esquerda; de Eventos para Início desliza para a direita; botão voltar do navegador esmaece; com "reduzir movimento" nada anima e a tela troca na hora; durante a transição um clique no item seguinte da nav funciona (nada bloqueia).
- [ ] **Step 6: Commit**

```bash
git add src/components/shell/app-shell.tsx src/app/globals.css
git commit -m "feat(shell): transição direcional entre telas pela posição na navegação"
```

---

### Task 7: Documentos

**Files:**
- Modify: `DESIGN.md` (seção Motion; seção Layout, parágrafo do shell), `docs/design/components.md` (linhas ~11 e ~153, sobre movimento; seção da navegação), `docs/design/screens.md` (casca e navegação), `docs/process/decisions.md` (nova linha C-20), `PRODUCT.md` (Stack)

**Interfaces:**
- Consumes: as regras de movimento do spec (seção "Regras de movimento novas") e os números da Tarefa 1.

- [ ] **Step 1: `DESIGN.md` > Motion.** Reescrever com as regras do spec, verbatim nos valores: resposta de toque ~150 a 250 ms com mola curta e sem sobra visível; entradas e trocas 300 a 700 ms com mola amortecida; momento de pico até ~2 s no total, início imediato, nada bloqueia clique; bounce leve (sobra de no máximo ~8%), nunca em texto corrido; laços contínuos proibidos (exceção: pulso do catador); movimento reduzido mostra o estado final com feedback por cor, ícone ou texto; cada movimento mostra uma causa e um efeito. Citar `MOLAS` em `src/lib/movimento.ts` como fonte dos valores. Em Layout: barra única de 56px, rail nos quatro perfis a partir de `lg`, navegação inferior com indicador.
- [ ] **Step 2: `components.md` e `screens.md`.** Trocar "Movimento ≤ 250ms" pela regra nova; descrever barra única, etiqueta "Exemplo", menu de perfil com reinício, navegação inferior com indicador, rail e as variáveis `--barra-topo`, `--nav-inferior`, `--largura-rail`.
- [ ] **Step 3: `decisions.md`.** Nova linha **C-20** no formato da C-19: reestruturação da interface em sete partes; dependência `motion` 14.14.0 com carregamento mínimo; regras de movimento afrouxadas pelo responsável em 2026-11-28 (opção B); peso medido antes e depois (números da Tarefa 1, dizendo que é o total gzip de `.next/static/chunks`); resultado da convivência `ViewTransition` + `motion`; referência ao spec e a este plano.
- [ ] **Step 4: `PRODUCT.md` > Stack.** Acrescentar `motion` 14.14.0 à lista do que existe no repositório.
- [ ] **Step 5: Commit**

```bash
git add DESIGN.md PRODUCT.md docs
git commit -m "docs: regras de movimento, casca nova e decisão C-20"
```

---

### Task 8: Verificação final da Parte 1

**Files:** nenhum arquivo novo (só ajustes que a verificação pedir).

- [ ] **Step 1: Comandos:** `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`, todos sem erro. Percorrer a checklist de `docs/process/workflow.md` §6.
- [ ] **Step 2: Rodada única de capturas** (celular 390px e 360px, desktop 1440px) dos quatro perfis, via script Playwright fora do repositório (`/home/silas/Documentos/pedeaki/node_modules/playwright`; o script usado na análise ficou no scratchpad da sessão, em `.../scratchpad/shot.mjs`, e serve de modelo). Conferir contra a análise do spec: uma barra no topo, "Exemplo" visível, nav inferior com indicador, rail no desktop, sem coluna de celular vazia ao redor no desktop, sem rolagem horizontal.
- [ ] **Step 3: Corrigir tudo o que a rodada mostrar num só lote**; no máximo uma segunda rodada para confirmar. Depois parar de polir.
- [ ] **Step 4: Navegação por teclado e movimento reduzido** nos quatro perfis (Review Focus 2 e 4 já verificados nas tarefas; aqui só confirmar que nada regrediu).
- [ ] **Step 5: Registrar o peso final** em `decisions.md` (C-20) se mudou desde a Tarefa 1; commit de qualquer ajuste.

```bash
git add -A
git commit -m "fix(shell): ajustes da verificação final da Parte 1"
```

(Só se houver ajustes; sem alterações, não há commit.)
