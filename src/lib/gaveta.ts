// Gaveta de pedidos e paradas que sobe sobre o mapa (app do catador): três
// encaixes e a conta de para qual deles ela vai quando o dedo solta.

export type Encaixe = "recolhida" | "media" | "alta";

const ORDEM: Encaixe[] = ["recolhida", "media", "alta"];
// Folga mínima entre encaixes vizinhos, em px, para a ordem nunca se inverter.
const FOLGA = 60;
// Quanto da velocidade do arremesso conta (em segundos) na hora de escolher o encaixe.
const PROJECAO_S = 0.18;

// Altura visível de cada encaixe, em px, a partir da altura do contêiner e do
// pedaço que fica à mostra com a gaveta recolhida (o "peek").
export function alturasVisiveis(contentor: number, peek: number): Record<Encaixe, number> {
  const media = Math.max(peek + FOLGA, Math.round(contentor * 0.5));
  const alta = Math.max(media + FOLGA, Math.round(contentor * 0.88));
  return { recolhida: peek, media, alta };
}

// `altura`: altura visível agora (px); `velocidade`: px/s, positiva quando a gaveta sobe.
export function escolherEncaixe(
  altura: number,
  velocidade: number,
  alturas: Record<Encaixe, number>,
): Encaixe {
  const projetada = altura + velocidade * PROJECAO_S;
  let melhor = ORDEM[0];
  for (const e of ORDEM) {
    if (Math.abs(alturas[e] - projetada) < Math.abs(alturas[melhor] - projetada)) melhor = e;
  }
  return melhor;
}

export function moverEncaixe(atual: Encaixe, direcao: "cima" | "baixo"): Encaixe {
  const i = ORDEM.indexOf(atual) + (direcao === "cima" ? 1 : -1);
  return ORDEM[Math.min(ORDEM.length - 1, Math.max(0, i))];
}

// Toque no puxador: recolhida, média, alta e volta à recolhida.
export function cicloDoEncaixe(atual: Encaixe): Encaixe {
  return ORDEM[(ORDEM.indexOf(atual) + 1) % ORDEM.length];
}
