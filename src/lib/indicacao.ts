import type { Indicacao, Solicitante } from "./types.ts";

// Valores de exemplo (D-04 segue aberto).
export const BONUS_INDICACAO = 30;
export const TETO_INDICACOES = 10;

// "s-ana" vira "ANA": o código do link de convite, sem dado novo no estado.
export function codigoDeConvite(solicitante: Pick<Solicitante, "id">): string {
  return solicitante.id.replace(/^s-/, "").toUpperCase();
}

export function solicitanteDoCodigo(
  solicitantes: Solicitante[],
  codigo: string,
): Solicitante | undefined {
  const alvo = codigo.trim().toUpperCase();
  return solicitantes.find((s) => codigoDeConvite(s) === alvo);
}

const limpar = (texto: string) => texto.trim().toLowerCase().replace(/\s+/g, " ");

// Identifica a mesma pessoa mesmo com caixa e espaços diferentes.
export function chaveDeCadastro(nome: string, bairro: string): string {
  return `${limpar(nome)}|${limpar(bairro)}`;
}

export function resumoDeIndicacoes(
  indicacoes: Indicacao[],
  porId: string,
): { cadastros: number; pontuaram: number; pontos: number } {
  const dele = indicacoes.filter((i) => i.porId === porId);
  return {
    cadastros: dele.length,
    pontuaram: dele.filter((i) => i.pontos > 0).length,
    pontos: dele.reduce((soma, i) => soma + i.pontos, 0),
  };
}
