# Indicação (pontos por compartilhar) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Quem convida pelo link da EcoTech ganha pontos quando o convidado se cadastra, com teto por pessoa.

**Architecture:** Regra e tipos em `src/lib` (reducer puro, ação `indicar`, helpers em `src/lib/indicacao.ts`). Tela pública `/convite/[codigo]` com cadastro simulado que despacha `indicar`. Cartão "Convide amigos" no início do cidadão e do comerciante (mesmo componente `Inicio`) e um indicador no painel da Prefeitura.

**Tech Stack:** Next 16 (`cacheComponents`), React 19, Tailwind 4, `node --test` em `src/lib`.

**Spec:** `docs/superpowers/specs/2026-12-01-indicacao-design.md`

## Global Constraints

- Antes de escrever código de rota, ler em `node_modules/next/dist/docs/01-app/` o guia de rota dinâmica e `generate-static-params.md` (Next 16 com `cacheComponents`; `PageProps<"/convite/[codigo]">` é helper global).
- Tokens do Tailwind, nunca hex solto; botão com texto branco usa `primary-strong`; sentence case; português do Brasil; WCAG 2.2 AA e 360 px (`DESIGN.md`).
- Valores de exemplo, sempre rotulados como tal na tela: **30 pontos por cadastro** (`BONUS_INDICACAO`), **teto de 10 cadastros que pontuam por pessoa** (`TETO_INDICACOES`). D-04 segue aberto.
- Reducer puro: id, horário e lançamento chegam prontos na ação. Devolve o mesmo objeto quando a ação não muda nada.
- `Estado.versao` passa de 3 para 4; estado salvo antigo é descartado (comportamento existente de `parseEstado`).
- Sem dependência nova. Nenhuma chamada de rede.
- Antes de "pronto": `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`.

## Review Focus

- Código de convite inexistente (ou com outra caixa, ex. `ana`): nada é creditado e a tela avisa que o convite não vale.
- Nome vazio ou só espaços, ou bairro vazio: nada é creditado, o formulário mostra o erro.
- Mesmo nome e bairro duas vezes para o mesmo código (inclusive com caixa e espaços diferentes): só a primeira pontua.
- A própria pessoa convidando a si mesma (nome igual ao do dono do código): não pontua.
- Passou do teto: o cadastro é registrado, mas rende 0 pontos, e a tela diz isso.

---

### Task 1: Regra de indicação no reducer

**Files:**
- Create: `src/lib/indicacao.ts`, `src/lib/indicacao.test.ts`
- Modify: `src/lib/types.ts`, `src/lib/coleta.ts`, `src/lib/coleta.test.ts` (função `base()`), `src/data/seed.ts`, `src/lib/seed.test.ts`

**Interfaces:**
- Produces (em `src/lib/indicacao.ts`):
  - `export const BONUS_INDICACAO = 30; export const TETO_INDICACOES = 10;`
  - `codigoDeConvite(solicitante: Pick<Solicitante, "id">): string` — id sem o prefixo `s-`, em maiúsculas (`s-ana` → `ANA`).
  - `solicitanteDoCodigo(solicitantes: Solicitante[], codigo: string): Solicitante | undefined` — compara sem diferenciar caixa nem espaços nas pontas.
  - `chaveDeCadastro(nome: string, bairro: string): string` — nome e bairro com trim, minúsculas e espaços internos colapsados, juntos por `|`.
  - `resumoDeIndicacoes(indicacoes: Indicacao[], porId: string): { cadastros: number; pontuaram: number; pontos: number }`.
- Produces (em `src/lib/types.ts`): `Indicacao = { id: string; porId: string; nome: string; bairro: string; pontos: number; em: string }`; `Estado.versao: 4`; `Estado.indicacoes: Indicacao[]`; nova variante de `Acao`: `{ type: "indicar"; id: string; codigo: string; nome: string; bairro: string; em: string }`.

- [ ] **Step 1: Escrever `src/lib/indicacao.test.ts` (falha)** com `base()` próprio mínimo ou reutilizado do padrão de `coleta.test.ts`. Testes, com as asserções:
  - `codigoDeConvite({ id: "s-ana" })` é `"ANA"`; `solicitanteDoCodigo(solicitantes, " ana ")` acha a Ana; `"zzz"` devolve `undefined`.
  - `indicar` válido: saldo do dono sobe 30, `indicacoes` ganha `{ porId, nome, bairro, pontos: 30, em }`, `extrato` ganha lançamento `{ id: acao.id, solicitanteId: dono, descricao: "Indicação: Maria", pontos: 30, em }`. Saldo de outros solicitantes não muda.
  - Código inexistente, nome só com espaços, bairro vazio → `reduzir` devolve o mesmo objeto (`assert.equal(depois, antes)`).
  - Repetição: mesma pessoa com `" MARIA "`/`"centro"` após `"Maria"`/`"Centro"` → mesmo objeto; mesmo `acao.id` repetido → mesmo objeto.
  - Autoindicação: nome igual ao do dono (sem diferenciar caixa) → mesmo objeto.
  - Teto: com 10 indicações do dono já em `indicacoes` com `pontos: 30`, a 11ª entra em `indicacoes` com `pontos: 0`, o saldo e o extrato não mudam.
  - `resumoDeIndicacoes` devolve `{ cadastros: 11, pontuaram: 10, pontos: 300 }` nesse cenário.
  - `parseEstado(JSON.stringify(estadoV4))` devolve o estado; um estado `versao: 3` devolve `null`; `indicacoes` ausente devolve `null`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test -- src/lib/indicacao.test.ts` (se o script não aceitar caminho, `node --test src/lib/indicacao.test.ts`)
Expected: FAIL (módulo `indicacao.ts` não existe).

- [ ] **Step 3: Implementar.**
  - `src/lib/indicacao.ts` com as quatro funções e as duas constantes acima (importar tipos com `./types.ts`, extensão `.ts` como os outros arquivos de `src/lib`).
  - `types.ts`: `Indicacao`, `Estado.versao: 4`, `Estado.indicacoes`, variante `indicar` de `Acao`.
  - `coleta.ts`: caso `"indicar"` em `reduzir`, nesta ordem de recusa: `acao.id` já usado em `indicacoes`; dono via `solicitanteDoCodigo`; `nome`/`bairro` vazios após trim; nome igual ao do dono (comparado com `chaveDeCadastro`-style, sem caixa); `chaveDeCadastro` já presente para o mesmo `porId`. Pontua `BONUS_INDICACAO` se `resumoDeIndicacoes(...).pontuaram < TETO_INDICACOES`, senão 0 (sem lançamento no extrato). Guardar `nome` e `bairro` com trim. `parseEstado`: aceitar `versao === 4` e acrescentar `"indicacoes"` a `COLECOES`.
  - `seed.ts`: `versao: 4` e `indicacoes: []`; atualizar o comentário do modelo.
  - `coleta.test.ts` `base()`: `versao: 4` e `indicacoes: []`. `seed.test.ts`: título e asserções da versão 4 e `"indicacoes"` na lista de chaves ordenada.

- [ ] **Step 4: Rodar e ver passar**

Run: `npm test && npx tsc --noEmit`
Expected: todos os testes passam; tipos sem erro (o `tsc` aponta qualquer `Estado` literal que ficou sem `indicacoes`).

- [ ] **Step 5: Commit**

```bash
git add src/lib src/data/seed.ts docs/superpowers/specs/2026-12-01-indicacao-design.md docs/superpowers/plans/2026-12-01-indicacao.md
git commit -m "feat(indicacao): ação indicar com bônus de exemplo, teto por pessoa e estado versão 4"
```

---

### Task 2: Página pública de convite e cadastro simulado

**Files:**
- Create: `src/app/convite/[codigo]/page.tsx` (servidor), `src/components/convite/cadastro-convite.tsx` (cliente)
- Modify: nenhum

**Interfaces:**
- Consumes: `solicitanteDoCodigo`, `codigoDeConvite`, `BONUS_INDICACAO`, `TETO_INDICACOES`, `resumoDeIndicacoes` (Task 1); `useEstado`, `useDispatch`, `obterEstado`, `novoId` (`src/lib/store.ts`); `BAIRROS` (`src/data/seed.ts`); `Campo`, `focarPrimeiroErro` (`src/components/ui/campo.tsx`); `Button`, `ButtonLink`, `Logo`, `AvisoExemplo`, `Monolitos`.
- Produces: rota `/convite/[codigo]`; `CadastroConvite({ codigo }: { codigo: string })`.

- [ ] **Step 1: Página servidor.** `generateStaticParams` devolve `codigoDeConvite` de cada solicitante de `ESTADO_INICIAL`. `generateMetadata`/`metadata` com título "Convite". A página renderiza `<CadastroConvite codigo={...} />`. Seguir o guia do Next 16 para ler `params` com `cacheComponents` (Suspense onde o guia exigir). Código fora da lista estática continua válido: quem decide é o cliente, pelo estado.

- [ ] **Step 2: `CadastroConvite`.** Cliente; lê o estado com `useEstado`. Três situações:
  - Dono do código não existe → `EmptyState` (`src/components/ui/empty-state.tsx`): "Este convite não vale mais", com `ButtonLink` para `/`.
  - Formulário: texto "{primeiro nome do dono} convidou você para a EcoTech", campos `Campo` "Seu nome" e `<select>` "Seu bairro" com os `BAIRROS` (rótulo visível, mesmo estilo do `Campo`), botão primário "Criar conta de exemplo", aviso "Protótipo: a conta é de exemplo, não há login nem senha." Erros por campo ("Informe seu nome", "Escolha seu bairro") com `focarPrimeiroErro`.
  - Sucesso: depois de `dispatch({ type: "indicar", id: novoId("ind"), codigo, nome, bairro, em: new Date().toISOString() })` (chamar só no handler), conferir o resultado com `obterEstado().indicacoes` pelo id. Se registrou: mensagem "Cadastro feito. {dono} ganhou {pontos} pts por te convidar (valor de exemplo)" quando `pontos > 0`, ou "Cadastro feito. {dono} já chegou ao limite de pontos por convites." quando 0; `ButtonLink` "Conhecer a EcoTech" para `/`. Se o reducer recusou (cadastro repetido ou nome igual ao do dono): aviso `role="alert"` "Este cadastro já foi feito com este convite." / "Você não pode usar o próprio convite."; para distinguir, comparar `chaveDeCadastro` antes de despachar.
  - Região viva `role="status"` sempre montada, como em `Inicio`; foco no aviso de sucesso.
  - Layout: `AvisoExemplo`, `Logo` (`variante="horizontal"`), cartão centralizado `max-w-md`, `Monolitos` ao fundo seguindo `src/app/page.tsx`. Sem animação nova além do que `DESIGN.md` permite.

- [ ] **Step 3: Verificar no navegador.** `npm run dev`; abrir `/convite/ANA` e `/convite/zzz`; cadastrar "Maria" / Centro e ver o saldo da Ana em outra aba em `/cidadao` subir 30. Repetir o cadastro (deve recusar) e em 360 px conferir sem rolagem horizontal.

- [ ] **Step 4: Lint e tipos**

Run: `npm run lint && npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add src/app/convite src/components/convite
git commit -m "feat(indicacao): página pública de convite com cadastro simulado"
```

---

### Task 3: Cartão "Convide amigos" no início

**Files:**
- Create: `src/components/cidadao/convite-amigos.tsx`
- Modify: `src/components/cidadao/inicio.tsx`

**Interfaces:**
- Consumes: `codigoDeConvite`, `resumoDeIndicacoes`, `BONUS_INDICACAO`, `TETO_INDICACOES` (Task 1); rota `/convite/[codigo]` (Task 2); `Estado`, `Solicitante`.
- Produces: `ConviteAmigos({ solicitante, indicacoes }: { solicitante: Solicitante; indicacoes: Indicacao[] })`.

- [ ] **Step 1: Implementar `ConviteAmigos`.** Cliente. Mostra: título "Convide amigos"; texto "Ganhe {BONUS_INDICACAO} pts por cada amigo que se cadastrar pelo seu link (até {TETO_INDICACOES} amigos). Valores de exemplo."; o código em destaque e o link completo `${window.location.origin}/convite/${codigo}` (montado só no clique, não na renderização, por causa da hidratação); botão "Compartilhar" que usa `navigator.share({ title: "EcoTech", text, url })` quando existir e, no erro que não seja `AbortError` ou na ausência de `share`, copia com `navigator.clipboard.writeText` e mostra "Link copiado" na região viva; contador "{pontuaram} de {TETO_INDICACOES} amigos com pontos · {pontos} pts ganhos"; lista dos 3 últimos convidados (nome, bairro, "+30 pts" ou "sem pontos: limite atingido"). Sem convidados: "Quando um amigo se cadastrar, ele aparece aqui." Tratar falha de clipboard com mensagem ("Copie o link: …" mostrando o link em campo somente leitura).

- [ ] **Step 2: Encaixar em `Inicio`.** Em `src/components/cidadao/inicio.tsx`, adicionar `<ConviteAmigos solicitante={solicitante} indicacoes={estado.indicacoes} />` como nova seção dentro do painel único (`divide-y`), depois de "Últimas atividades"; vale para cidadão e comerciante.

- [ ] **Step 3: Verificar no navegador.** `/cidadao` e `/comerciante`: o cartão aparece, o contador atualiza depois de um cadastro feito em `/convite/ANA` (e `/convite/MERCADINHO`) em outra aba; o botão copia o link (testar com HTTP em IP de rede, onde `clipboard` pode faltar); 360 px sem rolagem horizontal; foco visível.

- [ ] **Step 4: Lint e tipos**

Run: `npm run lint && npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add src/components/cidadao
git commit -m "feat(indicacao): cartão Convide amigos no início do cidadão e do comerciante"
```

---

### Task 4: Indicador da Prefeitura, documentação e verificação final

**Files:**
- Modify: `src/components/prefeitura/painel.tsx`, `docs/process/decisions.md`

**Interfaces:**
- Consumes: `Estado.indicacoes` (Task 1).

- [ ] **Step 1: Indicador.** Em `indicadores(estado)` somar `cadastros: estado.indicacoes.length` e `pontosIndicacao: soma de indicacoes[].pontos`. Em `Painel`, trocar a faixa de 5 para 6 células (`lg:grid-cols-6`; manter o `col-span-2` apenas onde a grade de 2 colunas deixar célula órfã) com `Indicador rotulo="Cadastros por indicação"`, `valor={k.cadastros}`, `detalhe` = `${numero(k.pontosIndicacao)} pts distribuídos em convites` (ou "Nenhum cadastro por indicação ainda" quando 0).

- [ ] **Step 2: `decisions.md`.** Adicionar a linha **C-29** (indicação: pontos no cadastro, link `/convite/CODIGO`, valores de exemplo de 30 pts e teto de 10, reducer `indicar`, estado `versao: 4`, cadastro simulado sem login e sem antifraude real, D-02 e D-04 seguem abertos, design em `docs/superpowers/specs/2026-12-01-indicacao-design.md`) e atualizar, em "Limitações conhecidas", a linha "Estado salvo antigo" para `versao: 4` e a linha "Pontos" mencionando o bônus de indicação como valor de exemplo.

- [ ] **Step 3: Verificação completa.**

Run: `npm run lint && npx tsc --noEmit && npm test && npm run build`
Expected: tudo passa; o build lista `/convite/[codigo]` sem erro de `cacheComponents`.

- [ ] **Step 4: Percorrer a checklist de `docs/process/workflow.md` §6** (contraste, foco, 360 px, textos) nas telas `/convite/ANA`, `/cidadao`, `/comerciante` e `/prefeitura`.

- [ ] **Step 5: Commit**

```bash
git add src/components/prefeitura docs/process/decisions.md
git commit -m "feat(indicacao): indicador de cadastros por indicação na Prefeitura e decisão C-29"
```
