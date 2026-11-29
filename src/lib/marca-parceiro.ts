// Marca de exemplo de um parceiro: não existem logos reais dos comércios do
// protótipo, então cada um ganha um monograma num hexágono, derivado só do nome.

export type VarianteMarca = "cheio" | "grafite" | "contorno";

export type MarcaParceiro = {
  iniciais: string;
  variante: VarianteMarca;
  // A Prefeitura usa a silhueta dos monólitos no lugar das iniciais.
  institucional: boolean;
};

const LIGACOES = new Set(["de", "da", "do", "das", "dos", "e", "a", "o", "para", "em", "com"]);
const VARIANTES: VarianteMarca[] = ["cheio", "grafite", "contorno"];

function iniciaisDe(nome: string): string {
  const palavras = nome.split(/\s+/).filter((p) => p && !LIGACOES.has(p.toLowerCase()));
  if (palavras.length === 0) return "";
  const letras =
    palavras.length === 1
      ? [...palavras[0]].slice(0, 2).join("")
      : [...palavras[0]][0] + [...palavras[1]][0];
  return letras.toUpperCase();
}

export function marcaDoParceiro(nome: string): MarcaParceiro {
  const limpo = nome.trim();
  let soma = 0;
  for (const c of limpo) soma += c.codePointAt(0) ?? 0;
  return {
    iniciais: iniciaisDe(limpo),
    variante: VARIANTES[soma % VARIANTES.length],
    institucional: /^prefeitura(\s|$)/i.test(limpo),
  };
}
