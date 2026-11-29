import { pontosDoPedido } from "./coleta.ts";
import type { Material, MaterialId } from "./types.ts";

export const acrescimoPercentual = (multiplicador: number): number =>
  Math.round((multiplicador - 1) * 100);

export type LinhaDePontos = {
  material: Material;
  base: number;
  comDestaque: number;
  destacado: boolean;
};

// Pontos de 1 unidade de cada material com o destaque proposto: é o que o cidadão
// passa a ver. Só o material escolhido muda; o arredondamento é o mesmo da estimativa.
export function tabelaDePontos(
  materiais: Material[],
  materialId: MaterialId,
  multiplicador: number,
): LinhaDePontos[] {
  return materiais.map((material) => ({
    material,
    base: material.pontosBase,
    comDestaque: pontosDoPedido([{ materialId: material.id, quantidade: 1 }], materiais, {
      materialId,
      multiplicador,
    }),
    destacado: material.id === materialId,
  }));
}
