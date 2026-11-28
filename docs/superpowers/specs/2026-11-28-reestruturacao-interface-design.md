# Reestruturação da interface em partes: design

Data: 2026-11-28. Pedido do responsável do projeto: analisar a interface e reestruturá-la por partes, para parecer um app profissional e com a cara da EcoTech, sem componentes padrão de template, com informação mais natural e relevante e animações mais interessantes e impactantes. Escolha dele para o movimento: **opção B, biblioteca `motion`**.

Este documento tem duas camadas: a **direção geral** (valendo para as sete partes) e o **detalhe da Parte 1**, que é a única que será planejada e construída agora. Cada parte seguinte volta para uma conversa de design própria antes do seu plano.

## Intenção

Depois da rodada "identidade local e movimento" (2026-11-24), o app tem peças boas (mapa real de Quixadá, monólitos, contador, explosão de hexágonos), mas a estrutura das telas ainda é de template: casca igual em todo perfil, coluna de celular no meio do desktop, pilhas de cartões brancos iguais, números sem contexto e movimento tímido, limitado por regras que a rodada anterior escreveu em `DESIGN.md`. O responsável quer um produto que pareça desenhado para esta operação, e quer animação que se perceba.

**Tese (mantida):** o gesto pequeno vira rastro visível. A mudança é de escala: o rastro passa a ser o centro de cada tela (o saldo que se aproxima do próximo benefício, o pedido que anda no mapa, o dia do catador, a cidade comparada com ela mesma), em vez de um detalhe dentro de um cartão.

## O que a análise achou (capturas de 390px e 1440px, 12 telas)

- **Casca:** três faixas fixas em todo perfil (cabeçalho com logo, faixa "Protótipo com dados de exemplo", navegação inferior), cerca de 150px dos 844px no celular. Troca de perfil e "reiniciar" disputam o cabeçalho.
- **Desktop de cidadão, comerciante e catador:** coluna de 448px no centro de 1440px; ~70% da tela vazia.
- **Início do cidadão:** pilha de cartões brancos iguais (item da semana, metas, atividades). O cartão de saldo repete o logo e "Dados de exemplo"; Recompensas repete o mesmo cartão.
- **Recompensas:** cartões só de texto; não mostram quanto falta para o próximo resgate.
- **Prefeitura:** KPIs sem contexto ("0 cupons", "35,5 kg" sem comparação). Rodízio é um formulário largo com metade da tela vazia.
- **Entrada:** título à esquerda, metade direita vazia, perfis abaixo da dobra.
- **Fica:** mapa real, monólitos, glifos de materiais, gaveta do catador, contador de pontos, explosão de hexágonos, tokens e marca.

## Metas

1. Casca enxuta e com personalidade; telas de perfil que usam a largura do desktop.
2. Cada tela com uma composição própria e um elemento central que conta a história daquele perfil, não cartões iguais.
3. Informação com contexto, **só a partir de dados que já existem** (`seed.ts`, `historico.json`, estado): progresso até o próximo benefício, comparativo semana a semana, ganhos do dia.
4. Movimento com física e coreografia nos momentos de pico, e transições entre telas que expliquem de onde se veio e para onde se vai.
5. Cada parte entra sozinha, com lint, tipos, testes e build verdes e `DESIGN.md`/`components.md`/`screens.md` atualizados no mesmo commit.

## Não metas

- Mudar paleta, Inter, logotipo, hexágono ou monólitos.
- Backend, autenticação, novas regras de pontos, novos fluxos de negócio.
- Fotografia, vídeo, som, tema escuro.
- Novos números: nenhum fator de conversão ("equivale a X árvores"), nenhuma meta ou comparativo que não saia dos dados existentes.

## Antimetas (falha mesmo que "funcione")

- Animação que atrasa a tarefa ou bloqueia clique; efeito sem causa e consequência.
- Um segundo tema visual, degradê novo, gradiente em texto, vidro como enfeite.
- Perder acessibilidade: WCAG 2.2 AA, 360px sem rolagem horizontal, alvos de 44px, foco visível, `prefers-reduced-motion` com o estado final preservado.
- Peso de JavaScript que piore o celular de entrada: a biblioteca entra pelo carregamento mínimo (ver Parte 1).

## Restrições

As de sempre: `cacheComponents` (nada de `Date`/`Math.random` na renderização; telas escondidas continuam vivas, então efeitos precisam de limpeza e não podem repetir entrada ao voltar), `useId()`, tokens sem hex fora de arquivos de ilustração/estilo, reducer puro, testes em `src/lib` para lógica nova, textos em pt-BR sentence case, dados de exemplo sempre rotulados.

## Abordagens consideradas (movimento)

- **A. Sem dependência** (CSS, Web Animations API, `ViewTransition`), afrouxando as regras de duração. Mais leve, mas sem física, sem gestos reais e com muito código à mão para coreografia.
- **B. Biblioteca `motion`** (escolhida pelo responsável). Springs, `layoutId` para elementos que viajam entre estados, gestos (arrastar a gaveta, pressionar) e coreografia declarativa. Custo: uma dependência (~15 KB com carregamento mínimo, medir) e mais cuidado com movimento reduzido e com `cacheComponents`.
- **C. Mistura:** CSS para o que já existe, `motion` só nos momentos de pico. É o que a escolha B vira na prática: o que já funciona em CSS (`revelar`, `cresce-x`, pulso do catador) **não é reescrito** sem ganho claro.

## Direção geral: as sete partes

| # | Parte | Ideia central |
|---|---|---|
| 1 | **Casca e linguagem de movimento** | Barra única, navegação com indicador que viaja, rail no desktop, tokens e primitivos de movimento, regras novas no `DESIGN.md`. Detalhada abaixo. |
| 2 | Cidadão: início e carteira | Saldo no centro com "faltam X pts" para o próximo benefício; pedido ativo como mapa + linha do tempo; atividades com contexto. |
| 3 | Pedir coleta | Materiais como peças que reagem ao toque, prévia de pontos ao vivo, confirmação marcante. |
| 4 | Recompensas e cupons | Carteira de tickets, parceiros em hexágono, progresso por item. |
| 5 | Catador | Ganhos do dia, rota como painel de corrida, mapa mais livre, gaveta arrastável de verdade. |
| 6 | Prefeitura | Centro de comando com comparativo semana a semana; Rodízio com simulação do efeito ao vivo. |
| 7 | Entrada e momentos de assinatura | Abertura de Quixadá com os perfis na primeira dobra, 404 e vazios. |

Ordem proposta: 1 primeiro (todas dependem dela); depois 2, 3, 4 (jornada do cidadão, que é o público principal); 5; 6; 7. O responsável pode reordenar.

## Parte 1: casca e linguagem de movimento (detalhe)

### Dependência

- `motion` **14.14.0**, versão exata como o resto do `package.json` (publicada em 2026-11-13). Importação por `motion/react`.
- **Carregamento mínimo:** `LazyMotion` com `domAnimation` e componentes `m.*` (não `motion.*`). `domMax` só entra na Parte 5, se o arrastar da gaveta exigir.
- `MotionConfig reducedMotion="user"`: com movimento reduzido a biblioteca remove animações de transformação e de layout e mantém as de opacidade e cor, que preservam o feedback. Isso substitui, para o que passar a usar `motion`, o bloco global de CSS; o bloco continua valendo para o que fica em CSS.
- **Portão de viabilidade (primeiro passo do plano):** confirmar em `next dev` e em `next build` que `LazyMotion`/`m.*`/`layoutId` funcionam com `cacheComponents` e com o `ViewTransition` já usado em `app-shell.tsx`, e medir o peso adicionado ao JS da entrada. Se falhar sem solução simples, parar e voltar ao responsável (cai para a opção A).

### O que a Parte 1 entrega

1. **Fundação de movimento**
   - `src/lib/movimento.ts` (já existe, com `interpolar` e `rotuloDelta`) ganha as **molas e durações nomeadas** em um só lugar (por exemplo: toque, entrada, momento de pico). Valores concretos ficam com o construtor, dentro dos limites do `DESIGN.md` novo.
   - Um provedor client (`LazyMotion` + `MotionConfig`) no layout raiz.
   - Primitivos usados já na Parte 1: entrada em sequência de listas e feedback de pressão em botões e itens de navegação. Nada além disso (YAGNI); as partes seguintes acrescentam o que precisarem.
   - Os componentes `Contador`, `Explosao`, `Revelar` e as animações CSS existentes **permanecem**; migrá-los para `motion` só se, na Parte 1, houver ganho visível, e então com os mesmos testes de comportamento (sem animar na montagem, sem animar ao voltar a tela escondida, sem animar na hidratação).
2. **Casca (`app-shell`, `bottom-nav`, `side-nav`, `perfil-menu`, `aviso-exemplo`, `reiniciar-dados`)**
   - **Barra única no topo** (56px no celular) com o logo à esquerda, o seletor de perfil e uma etiqueta "Exemplo" que substitui a faixa inteira. "Reiniciar dados de exemplo" passa para dentro do menu de perfil (a ação continua acessível; o texto do aviso completo fica no menu e no leitor de tela).
   - **Navegação inferior** (celular) com **indicador ativo que viaja** entre itens (deslocamento por `animate`, não `layoutId`, que exigiria o pacote `domMax`), ícone que reage à pressão, sem a barra de 3px por item. Mantém `aria-current`, alvo de 44px+ e foco visível.
   - **Desktop (≥ lg) para os quatro perfis:** navegação lateral (o `SideNav` hoje exclusivo da Prefeitura passa a servir todos) e conteúdo com largura de até ~72rem. Dentro desse espaço, as telas **continuam em coluna única** até a sua própria parte; a Parte 1 só remove a coluna de celular e deixa a região de conteúdo pronta para composição em colunas.
   - Foco e "Pular para o conteúdo" intactos.
3. **Transição entre telas:** manter o `ViewTransition` do React se o portão de viabilidade mostrar que convive bem com `m.*`; ajustar a transição para uma entrada curta que reforce a direção (aprofundar vs. voltar). Se conflitar, decide-se um dos dois (o construtor registra qual e por quê).
4. **Documentos no mesmo commit:** `DESIGN.md` > Motion reescrita (regras novas abaixo) e Layout (casca); `docs/design/components.md` e `screens.md` (casca, navegação); `docs/process/decisions.md` (nova entrada: dependência `motion`, regras de movimento afrouxadas pelo responsável em 2026-11-28); `PRODUCT.md` Stack (menciona a dependência).

### Regras de movimento novas (substituem a seção Motion do `DESIGN.md`)

Combinadas com o responsável ao escolher a opção B; valores finos ficam para o construtor testar.

- **Respostas de toque** em ~150 a 250ms, com mola curta e sem sobra visível.
- **Entradas e trocas de estado** em 300 a 700ms, com mola amortecida.
- **Momento de pico** (pontos chegando, pedido confirmado, rota se desenhando, resgate): coreografia de **até ~2s** no total, com início imediato e nada bloqueando clique.
- **Bounce:** permitido, **leve e controlado** (sobra de no máximo uns 8% do deslocamento), nunca em texto corrido ou em elementos que o usuário precisa ler enquanto se movem.
- **Laços contínuos:** continuam proibidos, com a exceção que já existe (pulso do catador no mapa). Qualquer outra exceção volta ao responsável.
- **Movimento reduzido:** o estado final aparece na hora, com o feedback mantido por cor, ícone ou texto; `MotionConfig reducedMotion="user"` cuida do que usa `motion`.
- **Nada de animação sem causa e efeito:** cada movimento mostra algo que mudou.

### Como saber que está pronto

- `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build` verdes.
- Percorrer os quatro perfis em 360px, 390px e 1440px: sem rolagem horizontal, navegação por teclado completa, foco visível, indicador de navegação correto ao trocar de rota e ao voltar com o botão do navegador.
- Com movimento reduzido ligado no sistema: nenhuma animação de transformação, estado final correto.
- Peso do JS da entrada medido antes e depois e registrado em `decisions.md`.
- Uma rodada de capturas (celular e desktop) conferida contra a análise acima.

## O que fica com o construtor

Valores exatos de mola e duração; forma exata do indicador de navegação; onde fica "Reiniciar dados" dentro do menu; se o `Contador` migra para `motion`; se o `ViewTransition` continua. Tudo registrado no commit ou em `decisions.md`.

## Calls minhas (para você conferir)

- Desktop dos três perfis móveis passa a ter navegação lateral e conteúdo largo; a composição em duas colunas chega com cada parte, não na Parte 1.
- A faixa de aviso vira etiqueta "Exemplo" na barra; o texto longo vai para o menu e para leitores de tela. A regra de rotular dados de exemplo em todas as telas continua cumprida.
- Reordenar a Parte 1 como pré-requisito das outras, e tratar as partes 2 a 7 como projetos separados, cada um com seu design.
- `motion` fixado em versão exata e com carregamento mínimo, para o peso na entrada ficar sob controle.
- Comparativos (semana a semana, progresso até o benefício) só com dados que já existem; se um dado faltar para uma tela, a tela mostra estado vazio honesto, não número inventado.
