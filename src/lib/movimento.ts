// Funções puras do movimento da interface (contador de pontos e variações).

// Valor entre `de` e `para` no tempo `t` (0 a 1), com começo e fim suaves.
export function interpolar(de: number, para: number, t: number): number {
  const x = Math.min(1, Math.max(0, t));
  const suave = x * x * (3 - 2 * x);
  return de + (para - de) * suave;
}

const inteiro = new Intl.NumberFormat("pt-BR");

// "+40 pts", "−120 pts" (sinal de menos de verdade) ou vazio quando não mudou.
export function rotuloDelta(delta: number): string {
  if (delta === 0) return "";
  const abs = Math.abs(delta);
  const unidade = abs === 1 ? "pt" : "pts";
  return `${delta > 0 ? "+" : "−"}${inteiro.format(abs)} ${unidade}`;
}

// Molas do app (formato aceito por `transition` do `motion`). Os limites de
// sobra e de assentamento ficam travados em movimento.test.ts e vêm do
// DESIGN.md > Motion: toque curto e sem sobra visível; entrada amortecida;
// pico com bounce leve (até ~8%).
export const MOLAS = {
  toque: { type: "spring", stiffness: 600, damping: 40, mass: 1 },
  entrada: { type: "spring", stiffness: 220, damping: 20, mass: 1 },
  pico: { type: "spring", stiffness: 120, damping: 14, mass: 1 },
} as const;

// Fração do deslocamento que passa do alvo antes de voltar: exp(−πζ/√(1−ζ²)),
// com ζ = amortecimento / (2·√(rigidez·massa)). Zero se ζ ≥ 1 (sem sobra).
export function sobraDaMola(rigidez: number, amortecimento: number, massa = 1): number {
  const zeta = amortecimento / (2 * Math.sqrt(rigidez * massa));
  if (zeta >= 1) return 0;
  return Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta));
}

// Tempo aproximado até a mola assentar (critério de 2%): 4/(ζ·ωn) = 8·massa/amortecimento.
export function assentamentoMs(rigidez: number, amortecimento: number, massa = 1): number {
  return ((8 * massa) / amortecimento) * 1000;
}
