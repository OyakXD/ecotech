import type { Beneficio, Publico } from "./types.ts";

// Benefício que a pessoa pode resgatar de verdade: ativo, com estoque e do público dela.
const disponivel = (b: Beneficio, publico: Publico) =>
  b.ativo && b.estoque > 0 && b.publico === publico;

export type ProximoBeneficio = {
  beneficio: Beneficio;
  falta: number;
  // 0 a 1: quanto do custo o saldo já cobre.
  progresso: number;
};

// O benefício disponível mais barato que o saldo ainda não alcança; null quando o
// saldo já cobre todos (ou não há nenhum). Custo igual ao saldo já é alcançável.
export function proximoBeneficio(
  beneficios: Beneficio[],
  publico: Publico,
  saldo: number,
): ProximoBeneficio | null {
  let alvo: Beneficio | null = null;
  for (const b of beneficios) {
    if (!disponivel(b, publico) || b.custo <= saldo) continue;
    if (!alvo || b.custo < alvo.custo) alvo = b;
  }
  if (!alvo) return null;
  return {
    beneficio: alvo,
    falta: alvo.custo - saldo,
    progresso: Math.max(0, Math.min(1, saldo / alvo.custo)),
  };
}

// Quantos benefícios o saldo já alcança.
export function beneficiosAlcancaveis(
  beneficios: Beneficio[],
  publico: Publico,
  saldo: number,
): number {
  return beneficios.filter((b) => disponivel(b, publico) && b.custo <= saldo).length;
}

export type EfeitoDoPedido = {
  saldoDepois: number;
  // O benefício mais caro que o saldo ainda não alcançava e passa a alcançar.
  alcanca: Beneficio | null;
  // O próximo benefício depois do pedido (null se o saldo cobre todos).
  proximo: ProximoBeneficio | null;
};

// O que uma estimativa de pontos muda: saldo, o que passa a caber nele e o que vem a seguir.
export function efeitoDoPedido(
  beneficios: Beneficio[],
  publico: Publico,
  saldo: number,
  estimativa: number,
): EfeitoDoPedido {
  const saldoDepois = saldo + Math.max(0, estimativa);
  let alcanca: Beneficio | null = null;
  for (const b of beneficios) {
    if (!disponivel(b, publico) || b.custo <= saldo || b.custo > saldoDepois) continue;
    if (!alcanca || b.custo > alcanca.custo) alcanca = b;
  }
  return { saldoDepois, alcanca, proximo: proximoBeneficio(beneficios, publico, saldoDepois) };
}
