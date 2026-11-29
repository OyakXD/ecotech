# Catador com autonomia, ajustes e robustez: design

Data: 2026-11-28. Pedido do responsável: estruturar melhor a parte do catador, com mais autonomia e personalização, mais robusta, e levantar as falhas que poderiam aparecer num ambiente de teste. Decisão dele: quando o catador não consegue coletar, o pedido **volta para a fila** (opção A), com o motivo registrado.

## Intenção

Hoje o catador só escolhe pedidos, aceita e toca "Coletado". Qualquer imprevisto vira um beco sem saída, e as regras que protegem o sistema ficam só na tela. Esta parte dá ao catador o controle do próprio dia (ajustes, ordem, recusa) e fecha, no reducer, as brechas que um teste com usuários exporia.

## Falhas levantadas e como cada uma é tratada

| # | Falha | Tratamento | Prova |
|---|---|---|---|
| F1 | Parada aceita sem saída (chuva, imprevisto): o pedido ficava "aceito" para sempre | Ação `devolver` com motivo: o pedido volta a "aguardando", sem catador, com a ocorrência registrada | teste do reducer; o cidadão vê o aviso |
| F2 | Só existia "Coletado": nenhum desfecho para "ninguém atendeu", "material diferente", "endereço não encontrado" | Os motivos de `devolver`: `ninguem-atendeu`, `material-diferente`, `endereco-nao-encontrado`, `nao-posso-ir` | teste do reducer |
| F3 | Pontos creditados sem conferência | `coletar` aceita as quantidades de fato coletadas (nunca acima do pedido, ao menos uma acima de zero); os pontos saem delas | teste do reducer |
| F4 | Um catador aceitava todos os pedidos | Limite de paradas por catador (`maxParadas`, de 1 a 8, padrão 5), conferido no reducer; a tela mostra as vagas | teste do reducer |
| F5 | `aceitar` aceitava qualquer `catadorId`, até inexistente, e não olhava disponibilidade | O catador precisa existir e estar disponível | teste do reducer |
| F6 | Ordem travada no vizinho mais próximo | `priorizar` ("Fazer esta agora"): a parada vai para a frente, o resto segue o vizinho mais próximo a partir dela | teste de `ordenarParadas` |
| F7 | A janela de retirada (Manhã, Tarde, Noite) não filtrava nada | Os ajustes do catador filtram a lista por janela, material e raio; o que ficou de fora é contado e explicado | teste de `filtrarParaCatador` |
| F8 | Só existia o catador João: impossível testar dois catadores disputando um pedido | Seletor de catador e botões de simulação no "modo de teste" | verificação manual dos cenários |
| F9 | Cidadão cancela com a parada já aceita: a rota do catador fica velha | Ação `cancelar-em-rota` (usada pelo modo de teste): a parada vira "cancelado" com ocorrência, e a Rota avisa o catador até ele dispensar | teste do reducer e do aviso |
| F10 | Dois catadores sobre o mesmo pedido (corrida) | `aceitar` só pega "aguardando": quem chega depois não leva nada e a tela avisa (já existia; agora há teste dos dois catadores) | teste do reducer |
| F11 | Estado salvo antigo, sem os campos novos | Todos os campos novos são opcionais, com padrão aplicado na leitura (`preferenciasDoCatador`); a versão do estado não muda | teste de `parseEstado` |
| F12 | Ajustes absurdos (raio negativo, 99 paradas, materiais que não existem) | `normalizarPreferencias` limita tudo; o reducer só guarda o normalizado | teste da lib |

## O que muda para o catador

- **Ajustes** (nova aba `/catador/ajustes`): disponível ou não; materiais que aceita; raio máximo (500 m, 1 km, 2 km ou sem limite); janelas em que trabalha; máximo de paradas. Salvam na hora, com aviso numa região viva. A lista de pedidos respeita tudo e diz quantos pedidos ficaram de fora e por quê, com link para os ajustes.
- **Pedidos:** mostra as vagas ("Você pode levar mais N paradas"); com as vagas cheias ou indisponível, o botão de aceitar explica.
- **Rota:** cada parada tem "Fazer esta agora" e "Não consegui coletar" (motivo, confirmação, volta para a fila). A parada da vez deixa conferir a quantidade coletada antes de "Coletado"; os pontos se recalculam ao vivo.
- **Modo de teste** (no fim dos Ajustes, rotulado como só do protótipo): entrar como outro catador; "outro catador pega um pedido da fila"; "o cidadão cancela uma parada da minha rota"; "criar pedido de teste".

## O que muda para os outros perfis

- **Cidadão:** o pedido que voltou para a fila mostra "O catador não conseguiu coletar (motivo). Seu pedido voltou para a fila."
- **Prefeitura:** o painel ganha "Coletas que não aconteceram", com os motivos mais recentes e o bairro.

## Regras de exemplo (valem como valores de exemplo, rotuladas; D-04 e D-21 seguem abertos)

- Voltar para a fila não tem custo e não gera pontos.
- A quantidade coletada nunca passa da pedida (evita inflar pontos); pedir menos é permitido.
- Limite padrão de 5 paradas por catador.
- O cidadão **não** ganha direito novo: cancelar um pedido já aceito continua só pelo modo de teste.

## Não metas

Login real, geolocalização real, regras finais de pontos e antifraude, moderação pela Prefeitura (opção C), histórico longo de ocorrências.

## Abordagem

Regras no reducer e funções puras em `src/lib/catador.ts` (padrões, normalização, filtro, vagas, ordem com prioridade), cobertas por testes. Telas finas por cima. O catador "da vez" deixa de ser a constante `DEMO.catador` e passa a vir de uma escolha guardada no navegador (padrão João), para o modo de teste.
