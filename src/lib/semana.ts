export type Semana = { semana: string; coletas: number };

export type VariacaoSemanal = {
  atual: Semana;
  anterior: Semana;
  diferenca: number;
  // Inteiro; null quando a semana anterior foi zero (não há base para a divisão).
  percentual: number | null;
  // Média de coletas das últimas 4 semanas (ou de todas, se forem menos).
  media4: number;
};

// A última semana contra a anterior, numa série em ordem cronológica. Sem duas
// semanas não há comparação.
export function variacaoSemanal(serie: Semana[]): VariacaoSemanal | null {
  if (serie.length < 2) return null;
  const atual = serie[serie.length - 1];
  const anterior = serie[serie.length - 2];
  const ultimas = serie.slice(-4);
  return {
    atual,
    anterior,
    diferenca: atual.coletas - anterior.coletas,
    percentual:
      anterior.coletas === 0
        ? null
        : Math.round(((atual.coletas - anterior.coletas) / anterior.coletas) * 100),
    media4: Math.round(ultimas.reduce((soma, s) => soma + s.coletas, 0) / ultimas.length),
  };
}
