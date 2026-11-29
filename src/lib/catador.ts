import { distanciaM, ordenarRota } from "./route.ts";
import {
  JANELAS,
  type Catador,
  type Janela,
  type Material,
  type MaterialId,
  type MotivoOcorrencia,
  type Ocorrencia,
  type Pedido,
  type Ponto,
  type PreferenciasCatador,
} from "./types.ts";

// Regras do catador que não dependem da tela: ajustes, filtro da lista, vagas e
// ordem da rota com paradas puxadas para a frente.

export const RAIOS_M = [500, 1000, 2000] as const;
export const MAX_PARADAS = 8;

const TODOS_MATERIAIS: MaterialId[] = ["pet", "papelao", "latas", "vidro", "oleo", "eletronicos"];

export const PREFERENCIAS_PADRAO: PreferenciasCatador = {
  disponivel: true,
  materiais: TODOS_MATERIAIS,
  raioM: null,
  janelas: [...JANELAS],
  maxParadas: 5,
};

const unicos = <T,>(lista: T[]) => [...new Set(lista)];

// Limita tudo ao que o produto aceita: o reducer só guarda o que passa por aqui.
export function normalizarPreferencias(
  p: PreferenciasCatador,
  materiais?: Material[],
): PreferenciasCatador {
  const validos = new Set<string>(materiais ? materiais.map((m) => m.id) : TODOS_MATERIAIS);
  const max = Number.isFinite(p.maxParadas)
    ? Math.min(MAX_PARADAS, Math.max(1, Math.round(p.maxParadas)))
    : PREFERENCIAS_PADRAO.maxParadas;
  // Raio: sobe para o próximo limite permitido; acima do maior (ou inválido) = sem limite.
  const raio =
    typeof p.raioM === "number" && p.raioM > 0
      ? (RAIOS_M.find((r) => r >= (p.raioM as number)) ?? null)
      : null;
  return {
    disponivel: p.disponivel !== false,
    materiais: unicos(Array.isArray(p.materiais) ? p.materiais : []).filter((m) => validos.has(m)),
    raioM: raio,
    janelas: unicos(Array.isArray(p.janelas) ? p.janelas : []).filter((j): j is Janela =>
      (JANELAS as readonly string[]).includes(j),
    ),
    maxParadas: max,
  };
}

// Ajustes do catador, com o padrão quando faltam (estado salvo antigo) ou vierem malformados.
export function preferenciasDoCatador(c: Catador, materiais?: Material[]): PreferenciasCatador {
  const p = c.preferencias;
  if (typeof p !== "object" || p === null || Array.isArray(p)) return PREFERENCIAS_PADRAO;
  return normalizarPreferencias(p, materiais);
}

// Período da retirada: o escrito ("Manhã") ou o da primeira hora ("Hoje, 14h às 16h").
// null quando não dá para saber (o pedido continua visível).
export function periodoDaJanela(janela: string): Janela | null {
  const t = janela.toLowerCase();
  for (const j of JANELAS) {
    // "Amanhã" não é "manhã": a palavra precisa começar ali.
    if (new RegExp(`(^|[^\\p{L}])${j.toLowerCase()}($|[^\\p{L}])`, "u").test(t)) return j;
  }
  const hora = /(\d{1,2})\s*h/.exec(t);
  if (!hora) return null;
  const h = Number(hora[1]);
  if (h < 12) return "Manhã";
  if (h < 18) return "Tarde";
  return "Noite";
}

export type Ocultos = { materiais: number; janela: number; raio: number; total: number };

// Pedidos que cabem nos ajustes do catador e quantos ficaram de fora (cada um
// conta pelo primeiro motivo: material, janela, raio). Indisponível não esconde
// nada: a tela explica e trava o aceitar.
export function filtrarParaCatador(
  pedidos: Pedido[],
  catador: Catador,
  materiais?: Material[],
): { visiveis: Pedido[]; ocultos: Ocultos } {
  const prefs = preferenciasDoCatador(catador, materiais);
  const aceitos = new Set<string>(prefs.materiais);
  const ocultos: Ocultos = { materiais: 0, janela: 0, raio: 0, total: 0 };
  const visiveis: Pedido[] = [];
  for (const p of pedidos) {
    const periodo = periodoDaJanela(p.janela);
    let motivo: keyof Omit<Ocultos, "total"> | null = null;
    if (!p.itens.every((i) => aceitos.has(i.materialId))) motivo = "materiais";
    else if (periodo !== null && !prefs.janelas.includes(periodo)) motivo = "janela";
    else if (prefs.raioM !== null && distanciaM(catador.posicao, p.ponto) > prefs.raioM) {
      motivo = "raio";
    }
    if (motivo) {
      ocultos[motivo]++;
      ocultos.total++;
    } else {
      visiveis.push(p);
    }
  }
  return { visiveis, ocultos };
}

// Quantas paradas ainda cabem (as aceitas e ainda não coletadas contam).
export function vagasRestantes(pedidos: Pedido[], catador: Catador): number {
  const ativos = pedidos.filter((p) => p.status === "aceito" && p.catadorId === catador.id).length;
  return Math.max(0, preferenciasDoCatador(catador).maxParadas - ativos);
}

// Ordem da rota: as paradas puxadas para a frente primeiro, na ordem pedida
// (ignorando repetidas e as que saíram da rota); o resto segue o vizinho mais
// próximo a partir da última delas.
export function ordenarParadas(
  origem: Ponto,
  paradas: { id: string; ponto: Ponto }[],
  prioridade: string[],
): string[] {
  const porId = new Map(paradas.map((p) => [p.id, p]));
  const frente = unicos(prioridade).filter((id) => porId.has(id));
  const resto = paradas.filter((p) => !frente.includes(p.id));
  const ultima = frente.length > 0 ? (porId.get(frente[frente.length - 1])?.ponto ?? origem) : origem;
  return [...frente, ...ordenarRota(ultima, resto).ordem];
}

const ROTULOS: Record<MotivoOcorrencia, string> = {
  "ninguem-atendeu": "Ninguém atendeu",
  "material-diferente": "Material diferente do pedido",
  "endereco-nao-encontrado": "Endereço não encontrado",
  "nao-posso-ir": "O catador não pôde ir",
  "cancelado-pelo-solicitante": "Cancelado por quem pediu",
};

export const rotuloDoMotivo = (m: MotivoOcorrencia): string => ROTULOS[m];

export type OcorrenciaDoPedido = Ocorrencia & { pedido: Pedido };

// As ocorrências de todos os pedidos, da mais nova para a mais velha (datas ISO
// comparam como texto), até `limite`.
export function ocorrenciasRecentes(pedidos: Pedido[], limite: number): OcorrenciaDoPedido[] {
  return pedidos
    .flatMap((pedido) => (pedido.ocorrencias ?? []).map((o) => ({ ...o, pedido })))
    .sort((a, b) => (a.em < b.em ? 1 : a.em > b.em ? -1 : 0))
    .slice(0, limite);
}
