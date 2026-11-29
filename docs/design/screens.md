# Telas

Especificação das telas do board e das previstas. **Fonte:** [`identity-board.png`](../brand/identity-board.png). Componentes: [`components.md`](./components.md). Tokens: [`/DESIGN.md`](../../DESIGN.md).

Legenda: **[BOARD]** aparece no board; **[PROPOSTA]** não está no board, é sugestão coerente com a marca e deve ser validada pela equipe (escopo funcional ainda **[ABERTO]**, ver [`decisions.md`](../process/decisions.md)). Todos os números e nomes nos exemplos são ilustrativos.

## 1. Cabeçalho da plataforma + banner de abertura [BOARD]

```
┌──────────────────────────────────────────────────────────────┐
│ [logo]                        Início  Mapa  Recompensas  (👤) │  navbar branca, 64px
├──────────────────────────────────────────────────────────────┤
│ ░░ foto: cidade com árvores, overlay grafite à esquerda ░░░░ │
│   Juntos por                                       ╱ curva   │
│   uma cidade                                      ╱  de      │
│   mais verde  ← "mais verde" em primary-soft     ╱   folha   │
│   [Encontrar ponto de coleta]  ← botão sobre escuro          │
└──────────────────────────────────────────────────────────────┘
```

- Título Display; um único CTA primário acima da dobra.
- Mobile: foto vira fundo com overlay mais forte; navegação em menu.
- Acessibilidade: contraste do texto sobre foto garantido pelo overlay; `alt` na foto.

## 2. Login [BOARD]

```
        ┌────────────────────────┐
        │        [símbolo]       │  logo vertical, ~96px de largura
        │        EcoTech         │
        │                        │
        │   Bem-vindo de volta!  │  Headline
        │  E-mail   [__________] │
        │  Senha    [__________] │
        │  [        Entrar     ] │  botão primário, largura total
        │      Criar conta       │  link terciário
        └────────────────────────┘   cartão branco, xl, sombra Card, max 400px
```

- Fundo `mint-surface` com curva de folha discreta no canto.
- Erros por campo (texto + ícone), erro geral em `role="alert"`. "Esqueci minha senha" como link. Sem login social até decisão (D-02).
- Estados: padrão, carregando ("Entrando..."), erro de credencial ("E-mail ou senha incorretos. Tente de novo."), conta criada.

## 3. Painel administrativo [BOARD]

```
┌────────────┬─────────────────────────────────────────────────┐
│ [logo]     │  Dashboard                                      │
│ ▣ Dashboard│ ┌──────────────┐ ┌──────────┐ ┌──────────┐      │
│ ◎ Mapa     │ │ ♻ 12.480     │ │ KPI 2    │ │ KPI 3    │      │
│ ☺ Usuários │ │ Pontos       │ │          │ │          │      │
│ ★ Recomp.  │ │ coletados ╱╲╱│ └──────────┘ └──────────┘      │
│ ▤ Relatór. │ └──────────────┘                                │
│            │  [ gráfico de tendência ]  [ tabela recentes ]  │
└────────────┴─────────────────────────────────────────────────┘
```

- Operate: legibilidade, consistência e densidade média acima de expressão. Marca só nos detalhes (logo, verdes, ícones).
- KPI com tendência; gráficos com alternativa em tabela; filtros de período como controle segmentado.
- Itens da navegação: Dashboard, Mapa, Usuários, Recompensas, Relatórios. Conteúdo de cada um além do Dashboard é **[PROPOSTA]**.
- Toda tabela: cabeçalhos com `scope`, ordenação por teclado, estado vazio, paginação, versão empilhada no mobile.

## 4. Cartão de recompensas [BOARD]

Ver "Cartão de recompensa" em `components.md`. Aparece no perfil do cidadão e, em miniatura, no cabeçalho do app (saldo). Também serve de modelo para o cartão impresso/digital institucional.

## 5. Material institucional [BOARD]

Peça de apoio (folheto, slide, post): fundo branco ou `mint-wash`, logo vertical centralizado no topo, mensagem curta ("Uma cidade mais sustentável começa com você."), silhueta de cidade verde em `primary` a ~15% na base. Margens generosas, um só ponto focal. Rodapé de assinatura (ver §8).

## 6. Ícone do app e favicon [BOARD]

`public/brand/icon-app.svg` e `favicon.svg`. Ver guia de marca §3 e §4.

## 7. Mapa de pontos de coleta [PROPOSTA]

> **Substituído pelo MVP de coleta (C-07, C-12).** O modelo de produto deixou de ser "achar um ponto de coleta" e virou "pedir que um catador venha buscar". O mapa existe agora como mapa esquemático de **pedidos** e **rota** (ver "MVP de coleta" abaixo). O texto desta seção fica como referência de uma eventual busca de pontos fixos, que não está no escopo.

Página principal do cidadão. Mapa em tela cheia no desktop com lista lateral; no mobile, mapa com gaveta inferior de lista. Pinos hexagonais. Busca por endereço/CEP, filtros por tipo de material (chips), cartão do ponto (nome, distância, "Aberto agora", materiais aceitos, botão "Como chegar"). Obrigatório: lista como alternativa acessível, estado sem resultados, permissão de localização pedida **com explicação** e opcional (LGPD, D-14).

## 8. Rodapé de assinatura [BOARD]

Faixa grafite/verde escuro com logo horizontal `on-dark`, assinatura "Pequenas atitudes. **Grandes transformações.**" (segunda frase em `primary`) e quatro pilares em linha com ícone: Reciclagem inteligente · Conexão com a cidade · Recompensas sustentáveis · Um futuro mais verde. Em mobile, pilares em grade 2×2.

## 9. Recompensas, Perfil, Parceiros [PROPOSTA]

- **Recompensas:** cartão de saldo no topo; grade de benefícios (ilustração do presente, marca do parceiro, descrição, custo em pontos, progresso até o custo, "Resgatar"); estado "pontos insuficientes" mostra quanto falta, sem culpa.
- **Perfil do cidadão:** avatar, nível/selo hexagonal (se houver gamificação, D-04), histórico de descartes.
- **Área do parceiro:** validação de entregas e extrato. Fluxo **[ABERTO]**.

## 10. MVP de coleta [IMPLEMENTADO]

Protótipo navegável com quatro perfis, sem login. Todo dado é de exemplo (`src/data/seed.ts`), a cidade é Quixadá (CE) e o estado fica no navegador. Toda tela do app mostra a etiqueta "Exemplo" na barra do topo (a entrada `/` mantém a faixa) e o reinício dos dados fica dentro do menu de perfil. Fonte dos fluxos: `docs/superpowers/specs/2026-11-24-mvp-coleta-design.md`.

Estrutura comum (`AppShell`): barra única de 56px com logo, etiqueta "Exemplo" e `PerfilMenu` (com o reinício dentro); `<main id="conteudo-<perfil>">` com link "Pular para o conteúdo"; navegação inferior (com indicador que viaja) no celular e navegação lateral a partir de `lg` nos quatro perfis; troca de tela com deslize no sentido da navegação. Cidadão, comerciante e catador ficam numa coluna de celular (`max-w-md`) e, a partir de `lg`, numa coluna de até `max-w-2xl` ao lado do rail, até cada tela ganhar sua composição; a Prefeitura usa o painel largo. O perfil ativo vem da **URL**, não de `localStorage` (C-13).

### Entrada `/`

Abertura de Quixadá numa tela só: logo horizontal, a assinatura (as palavras sobem uma a uma) e a frase do produto à esquerda; à direita, os quatro painéis de perfil (Cidadão alto à esquerda, Catador e Comerciante empilhados, Prefeitura embaixo, a largura toda), cada um um link para a raiz do perfil com uma prévia viva dos dados de exemplo. A silhueta dos monólitos sobe atrás de tudo (o chão primeiro, depois as cúpulas). No celular os painéis vêm logo abaixo do texto, com o do cidadão inteiro na primeira dobra. A faixa "Protótipo com dados de exemplo" fica no topo, já que a entrada não tem a casca do app.

### Cidadão (`/cidadao`)

Navegação inferior: Início · Reciclar · Recompensas · Eventos. Usuária de exemplo: Ana Beatriz Lima.

| Rota | O que mostra | Estados |
|---|---|---|
| `/cidadao` | Saudação com a situação das coletas; **carteira** (`CartaoSaldo` com `proximo`): saldo grande, o benefício mais próximo (ilustração, quanto falta e barra de progresso) e quantos já dá para resgatar; "Suas coletas" (logo abaixo da carteira quando há pedido ativo; cada pedido traz um mapa com o pino do endereço e, quando um catador aceitou, o catador, o caminho pelas ruas e "Chega em ~N min", estimativa, mais a linha do tempo) e o botão grande "Tenho material para ser reciclado"; um painel único com "Item da semana" (glifo do material, +% e a explicação), "Suas metas" e "Últimas atividades" (ícone por ganho ou resgate). A partir de `lg` são duas colunas (carteira, coletas e botão à esquerda; painel à direita). | Coletas: vazia ("Nenhuma coleta em andamento") ou uma lista com **todos** os pedidos ativos (o mais recente primeiro), cada um com suas etapas (aguardando catador, aceito pelo catador); pedido coletado sai da lista e aparece em "Últimas atividades". "Cancelar pedido" em cada pedido, só enquanto aguarda, com aviso numa região viva (foco vai para o aviso). Extrato vazio. Cadastro de exemplo não encontrado (após limpar dados) com orientação de reiniciar |
| `/cidadao/coletar` | Peças de material em grade (2 colunas no celular, 3 a partir de `sm`): glifo em hexágono, quantidade grande, "cerca de N pts por kg, L ou un", selo "Em destaque" e botões de menos e mais; tocar na parte de cima também soma um. "O que este pedido muda no seu saldo" (de quanto para quanto, e o benefício que passa a caber ou quanto falta para o próximo). "Retirada": endereço de exemplo e janela (Manhã, Tarde, Noite). Barra fixa da sacola com a estimativa ao vivo e "Pedir coleta" | Sacola vazia e botão desabilitado e explicado (`aria-describedby`) enquanto nada foi marcado. Após enviar: "Pedido enviado!" num cartão de destaque com os pontos estimados subindo de zero e a explosão de hexágonos, o pedido como pino no mapa, resumo, "Acompanhar na tela inicial" e "Fazer outro pedido" |
| `/cidadao/recompensas` | Cartão de saldo, lista de benefícios ativos do público cidadão com custo e "Resgatar", cupons resgatados com código | Saldo insuficiente ("Faltam N pts. Cada coleta aproxima você.") ou esgotado (chip "Esgotado"): botão desabilitado com o motivo ligado por `aria-describedby`; resgate com confirmação numa região viva e trava curta contra duplo toque; sem benefícios; sem cupons |
| `/cidadao/eventos` | "Agenda da cidade" (componente `Agenda`, somente leitura): eventos da cidade (título, data, local, descrição), por data do evento (o mais próximo primeiro), com o texto "A Prefeitura divulga cada evento no próprio local. O app só mostra a agenda." | Sem eventos ("Nenhum evento marcado por enquanto"); um evento criado na Prefeitura aparece sozinho. Sem botões de ação |

### Comerciante (`/comerciante`)

Navegação inferior: Início · Reciclar · Benefícios · Eventos. Comércio de exemplo: Mercadinho Bom Preço (saldo de exemplo vindo de três coletas no histórico). `/comerciante`, `/comerciante/coletar` e `/comerciante/beneficios` reutilizam as telas do cidadão com textos de comércio (sem metas). A frase do perfil na entrada ("Marque o material do comércio e conquiste benefícios da Prefeitura") foi escrita pela implementação e aguarda confirmação do responsável do projeto.

| Rota | O que mostra | Estados |
|---|---|---|
| `/comerciante/beneficios` | Cartão de saldo, "Benefícios disponíveis" (só itens institucionais ativos, com custo, vagas e "Solicitar") e "Minhas solicitações" com protocolo e status | Mesmos estados do cidadão com o vocabulário do comércio (Sem vagas, "Faltam N pts"); solicitação confirmada numa região viva com o protocolo; status Solicitado (relógio) e Concedido (check), sempre texto + ícone, que muda sozinho quando a Prefeitura concede; sem benefícios; sem solicitações |
| `/comerciante/eventos` | A mesma "Agenda da cidade" do cidadão (`Agenda`), somente leitura | Sem eventos ("Nenhum evento marcado por enquanto"); um evento criado na Prefeitura aparece sozinho |

### Catador (`/catador`)

Navegação inferior: Pedidos · Rota · Ajustes. Catador de exemplo: João Batista (associado, C-10; não há cadastro nem login no app).

| Rota | O que mostra | Estados |
|---|---|---|
| `/catador` | **Mapa em tela cheia** (`MapaQuixada` com `altura="tela"`, offline) com pinos hexagonais dos pedidos aguardando (que "caem" ao aparecer), o marcador do catador e a rota pelas ruas das paradas escolhidas (que se desenha), chips sobre o mapa (coletas feitas e pedidos por perto) e a **gaveta** "Aguardando coleta" por cima: lista ordenada por distância e **respeitando os ajustes do catador** (material, janela e distância; "N pedidos ficaram de fora" com link para os ajustes), vagas na rota ("Você tem N vagas"; marcar além delas explica), seleção por caixa de marcação (lista e pino) e rodapé fixo com o resumo da rota (paradas, distância, tempo estimados) e "Aceitar e ver rota". A partir de `lg` a gaveta vira um painel de 26 rem ao lado do mapa | Sem pedidos por perto, ou escondidos pelos ajustes (cartão, sem mapa); indisponível (dá para ver, não para aceitar); sem vagas; nada selecionado (botão desabilitado e explicado); pedido tirado da seleção por outra aba (aviso e confirmação antes de aceitar); aceitar leva a `/catador/rota` |
| `/catador/rota` | Mapa em tela cheia com a rota pelas ruas numerada e o marcador do catador, que desliza até a próxima parada depois de cada coleta; chips "Parada N de M" e "N pts distribuídos" (contador, com a explosão a cada coleta); gaveta "Paradas" com o resumo (distância e tempo, estimativa) e a lista em ordem (as paradas que o catador puxou com "Fazer esta agora" primeiro, o resto pelo vizinho mais próximo; rotulada como estimativa); na parada da vez, "Quanto você coletou?" (de zero até o pedido; os pontos se recalculam e a coleta fica marcada como parcial); em toda parada, "Não consegui coletar" com o motivo, que devolve o pedido à fila sem pontos; **rodapé fixo estilo corrida** com a próxima parada (distância e tempo até ela, estimativa) e o botão "Coletado" sempre à mão | Sem rota ativa; parada cancelada por quem pediu (aviso no rodapé até "Entendi"); rota concluída (com contagem); feedback da coleta no rodapé, numa região viva ("+N pts para <solicitante>"); parada que sumiu da rota |
| `/catador/ajustes` | Disponibilidade (interruptor); materiais que o catador leva; distância máxima (500 m, 1 km, 2 km, sem limite); janelas (Manhã, Tarde, Noite); máximo de paradas (1 a 8, padrão 5); resumo vivo ("você vê N de M pedidos e tem K vagas"); **modo de teste** (só do protótipo): entrar como outro catador, "outro catador pega um pedido da fila", "quem pediu cancela uma parada da minha rota" e "criar um pedido de teste" | Tudo salva na hora, com aviso numa região viva; os ajustes absurdos são limitados; estado salvo antigo, sem ajustes, usa o padrão |

### Prefeitura (`/prefeitura`)

Painel largo; navegação lateral (`lg`) ou inferior (menor), como nos outros perfis. Itens: Painel · Mapa · Rodízio · Benefícios · Eventos.

| Rota | O que mostra | Estados |
|---|---|---|
| `/prefeitura` | "Painel da Prefeitura": cinco indicadores calculados do estado, cada um com o contexto que sai dos mesmos dados (coletas concluídas "de N pedidos, sem os cancelados", material coletado por unidade, pontos distribuídos com a média por coleta, cupons resgatados, aguardando coleta "em N bairros"), "Mapa da cidade" (todos os pedidos por situação: hexágono cheio aguardando, com caminhão aceito, ponto menor com marca coletado, mais a contagem por bairro em texto), gráfico "Coletas por semana (exemplo)" com o **comparativo semana a semana** (a última semana contra a anterior, em número e percentual, e a média das últimas 4; a barra da semana atual em `primary-strong`) e tabela alternativa, catadores associados (tabela com nota de que só associados entram) e pedidos recentes | Sem catadores; sem pedidos. Gráfico é série fixa de exemplo, fora do estado (por isso o comparativo não se mistura com os indicadores do app); anterior zerada não mostra percentual |
| `/prefeitura/mapa` | **Mapa de calor**: de onde vêm os recicláveis da cidade. Filtros por material (Todos ou um dos seis, com o glifo de cada) e "só o que já foi coletado"; mapa com a concentração por quadra (~250 m, dados agregados) em verdes da marca até o grafite, com legenda "menos → mais"; "Pontos mais quentes" (os 5 maiores, com a rua de referência, o bairro, o volume e a distância ao catador mais perto, marcando "longe" acima de 1,2 km); "O que isto mostra" (bairro que mais concentra, parte dos comércios, cobertura do ponto mais quente); doações por bairro e mistura de materiais com barras e números. Fonte: histórico de exemplo (`src/data/historico.json`) somado aos pedidos do app, então um pedido novo esquenta o mapa na hora | Sem doações no filtro (estado vazio); sem WebGL (aviso e a lista de pontos quentes segue sendo a alternativa); "todos" conta doações (materiais têm unidades diferentes e não se somam) e um material soma a quantidade dele |
| `/prefeitura/rodizio` | Duas colunas a partir de `lg`: à esquerda, escolha do material (rádio) e multiplicador de ×1,00 a ×1,50 em passos de 0,05; à direita, a **simulação ao vivo** "O que os cidadãos vão ver" (selo "Rascunho" ou "Publicado", o item da semana com o acréscimo em % e a tabela de pontos por unidade de todos os materiais, com os números que contam até o novo valor), "Publicar item da semana" (botão grande) e o calendário sugerido de exemplo | Limite do multiplicador avisado; confirmação numa região viva; a publicação muda a estimativa na tela de pedir coleta e no item da semana dos demais perfis |
| `/prefeitura/beneficios` | Tabela de benefícios com coluna Público (ativar e desativar), seção "Solicitações dos comerciantes" (protocolo, comerciante, benefício, data, chip Solicitado/Concedido e "Marcar como concedido", pendentes primeiro) e formulário "Novo benefício" com público (Cidadão ou Comerciante; Comerciante esconde "Comércio", usa "Prefeitura de Quixadá" e troca Estoque por Vagas) | Todos os campos obrigatórios, erros por campo com foco no primeiro; sem benefícios; sem solicitações; concessão única (o botão some) com foco e região viva no aviso; confirmação numa região viva |
| `/prefeitura/eventos` | Lista de eventos da cidade e formulário "Novo evento" (título, data, local, descrição), com o subtítulo "Cadastre os eventos da cidade. Eles formam a agenda pública. Dados de exemplo." Lista por data do evento (o mais próximo primeiro) | Erros por campo com foco no primeiro; sem eventos; confirmação numa região viva |

### Página não encontrada (`src/app/not-found.tsx`)

Qualquer endereço sem rota mostra: logo (link para `/`), cartão com ícone de pino, título "Página não encontrada", uma frase sem culpa e o botão "Voltar ao início". Título da aba: "Página não encontrada | EcoTech".

Limitações conhecidas do protótipo estão em [`decisions.md`](../process/decisions.md) (seção "Limitações conhecidas do protótipo").

## Checklist antes de dar uma tela como pronta

Ver [`workflow.md`](../process/workflow.md) §6 (definição de pronto de UI).

## 11. Identidade e movimento (frente C)

- **Abertura `/`**: apresentação com a assinatura em destaque e a silhueta dos monólitos de borda a borda; os quatro perfis como painéis com **prévia viva** dos dados de exemplo (saldo da Ana com contador, pedidos aguardando e distância do mais perto, benefícios do programa, coletas concluídas e item em destaque), cada um com a sua composição e entrada em sequência.
- **Cidadão**: saldo vivo (contador, "+N pts" e explosão ao creditar), "Suas coletas" com mapa de acompanhamento e linha do tempo, peças de material com glifo, confirmação com o visto que se desenha, cupom como ticket.
- **Catador**: mapa de borda a borda e lista como gaveta; pedidos com glifos dos materiais e seleção com resposta tátil; paradas da rota como linha do tempo com a próxima em destaque.
- **Prefeitura**: faixa de indicadores, mapa da cidade com ranking de pedidos por bairro, gráfico com barras que crescem, rodízio com glifos, multiplicador grande e calendário como linha do tempo.
- **Vazios**: a silhueta dos monólitos sobe sob um hexágono com o ícone do assunto, que entra com um leve deslize.
- **404**: sem cartão; a rota azul se desenha e para antes de chegar ao pino, e o pino cai ("esse caminho não leva a lugar nenhum"); os monólitos sobem na base da tela.
- **Cabeçalho**: a faixa "Protótipo com dados de exemplo" ficou fina (uma linha, `text-xs`) e continua em todas as telas.
