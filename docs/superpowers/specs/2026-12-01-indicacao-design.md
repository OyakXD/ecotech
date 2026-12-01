# Indicação: pontos para quem compartilha a EcoTech

Data: 2026-12-01. Pedido do responsável: "premiação para cada pessoa que compartilhar o sistema e assim ter mais pontos". Decisão: o ponto vem **no cadastro** do convidado (não na primeira coleta).

## Intenção

Quem divulga a EcoTech acumula pontos. Cidadão e comerciante têm um código e um link de convite; cada cadastro feito pelo link rende pontos a quem convidou.

## Metas, não metas

- Meta: link de convite, página pública de cadastro simulado, crédito no extrato, lista de convidados, indicador para a Prefeitura.
- Não meta: login real, validação de cadastro, antifraude real (dependem de D-02 e D-04). Bônus de boas-vindas ao convidado.
- Anti-meta: ponto infinito por cadastro falso. Por isso há teto por pessoa.

## Abordagens

- **A. Página `/convite/CODIGO` com formulário (escolhida):** o link compartilhado leva a uma página pública; o envio dispara a ação `indicar`. Funciona com duas abas (estado compartilhado, C-13).
- B. Botão "simular amigo" no modo de teste: mais simples, mas não exercita o link compartilhado.

## Desenho

- `Estado.versao` passa a 4; novo `indicacoes: Indicacao[]` (`{ id, porId, nome, bairro, em }`), vazio no seed.
- Ação `indicar` (reducer puro; id, horário e lançamento vêm prontos): credita `BONUS_INDICACAO` ao indicador, registra `Lancamento` "Indicação: {nome}". Ignora código inexistente e cadastro repetido (mesmo nome e bairro para o mesmo indicador). Acima de `TETO_INDICACOES` o cadastro é registrado, mas não pontua.
- **Valores de exemplo (D-04 aberto): 30 pontos por cadastro, teto de 10 que pontuam por pessoa.**
- O código do convite é derivado do id do solicitante (sem dado novo).
- UI: cartão "Convide amigos" no início de cidadão e comerciante (código, copiar/compartilhar com `navigator.share`, convidados e pontos ganhos); página pública `/convite/[codigo]`; indicador "Cadastros por indicação" no painel da Prefeitura.
- Registrar C-29 em `docs/process/decisions.md`.

## Fica para o construtor

Posição exata do cartão, textos, nome do componente, detalhes de movimento (seguindo `DESIGN.md`).
