// Tipos do domínio de coleta. Só sintaxe apagável (sem enum).
// Todos os dados de seed são de exemplo.

// Coordenadas geográficas reais (graus decimais).
export type Ponto = { lng: number; lat: number };

export type MaterialId =
  | "pet"
  | "papelao"
  | "latas"
  | "vidro"
  | "oleo"
  | "eletronicos";

export type Material = {
  id: MaterialId;
  nome: string;
  unidade: "kg" | "L" | "un";
  pontosBase: number;
};

export type ItemPedido = { materialId: MaterialId; quantidade: number };

export type StatusPedido = "aguardando" | "aceito" | "coletado" | "cancelado";

export const JANELAS = ["Manhã", "Tarde", "Noite"] as const;
export type Janela = (typeof JANELAS)[number];

// Por que um pedido voltou para a fila (ou saiu da rota sem ser coletado).
export const MOTIVOS_FALHA = [
  "ninguem-atendeu",
  "material-diferente",
  "endereco-nao-encontrado",
  "nao-posso-ir",
] as const;
export type MotivoFalha = (typeof MOTIVOS_FALHA)[number];
export type MotivoOcorrencia = MotivoFalha | "cancelado-pelo-solicitante";

export type Ocorrencia = {
  motivo: MotivoOcorrencia;
  catadorId: string;
  em: string;
  // O catador já viu o aviso (só vale para cancelamento em rota).
  vista?: boolean;
};

export type Pedido = {
  id: string;
  solicitanteId: string;
  itens: ItemPedido[];
  endereco: string;
  bairro: string;
  ponto: Ponto;
  janela: string;
  status: StatusPedido;
  catadorId?: string;
  pontos?: number;
  // O que de fato foi coletado (quando difere do pedido: nunca acima dele).
  itensColetados?: ItemPedido[];
  ocorrencias?: Ocorrencia[];
  criadoEm: string;
};

export type Meta = {
  id: string;
  periodo: "diaria" | "mensal";
  titulo: string;
  alvo: number;
  bonus: number;
  progresso: number;
  concluida: boolean;
};

export type Solicitante = {
  id: string;
  nome: string;
  tipo: "cidadao" | "comerciante";
  bairro: string;
  endereco: string;
  ponto: Ponto;
  saldo: number;
  metas: Meta[];
};

export type Catador = {
  id: string;
  nome: string;
  associadoEm: string;
  coletas: number;
  origem: Ponto;
  // Onde o catador está agora: a origem até a primeira coleta, depois o ponto
  // da última parada coletada.
  posicao: Ponto;
  // Ajustes do próprio catador; ausente = padrão (ver lib/catador.ts).
  preferencias?: PreferenciasCatador;
  // Paradas que ele puxou para a frente, na ordem pedida.
  prioridade?: string[];
};

export type PreferenciasCatador = {
  disponivel: boolean;
  materiais: MaterialId[];
  // null = sem limite.
  raioM: number | null;
  janelas: Janela[];
  maxParadas: number;
};

// Quem pode resgatar: bate com Solicitante.tipo.
export type Publico = "cidadao" | "comerciante";

// Ilustração do presente na tela de recompensas. "presente" é o genérico, para
// benefícios criados sem categoria.
export const CATEGORIAS_BENEFICIO = [
  "mercado",
  "refeicao",
  "roupa",
  "papelaria",
  "cinema",
  "transporte",
  "academia",
  "plantas",
  "vale",
  "publicidade",
  "certificado",
  "selo",
  "cupons",
  "ranking",
  "taxa",
  "presente",
] as const;
export type CategoriaBeneficio = (typeof CATEGORIAS_BENEFICIO)[number];

export type Beneficio = {
  id: string;
  publico: Publico;
  categoria?: CategoriaBeneficio;
  comercio: string;
  titulo: string;
  custo: number;
  estoque: number;
  ativo: boolean;
};

// Cidadão: o cupom nasce "emitido". Comerciante: a solicitação nasce
// "solicitado" e a prefeitura a marca "concedido".
export type StatusResgate = "emitido" | "solicitado" | "concedido";

export type Resgate = {
  id: string;
  solicitanteId: string;
  beneficioId: string;
  codigo: string;
  em: string;
  status: StatusResgate;
};

// pontos é negativo no resgate.
export type Lancamento = {
  id: string;
  solicitanteId: string;
  descricao: string;
  pontos: number;
  em: string;
};

// Cadastro feito pelo link de convite de alguém. `pontos` é o que o cadastro
// rendeu a quem convidou (0 acima do teto).
export type Indicacao = {
  id: string;
  porId: string;
  nome: string;
  bairro: string;
  pontos: number;
  em: string;
};

export type Evento = {
  id: string;
  titulo: string;
  data: string;
  local: string;
  descricao: string;
};

export type Destaque = { materialId: MaterialId; multiplicador: number };

export type Estado = {
  versao: 4;
  destaque: Destaque;
  materiais: Material[];
  solicitantes: Solicitante[];
  catadores: Catador[];
  pedidos: Pedido[];
  beneficios: Beneficio[];
  resgates: Resgate[];
  extrato: Lancamento[];
  eventos: Evento[];
  indicacoes: Indicacao[];
};

// Ids, horários e códigos vêm prontos na ação: o reducer é puro.
export type Acao =
  | { type: "solicitar"; pedido: Pedido }
  | { type: "aceitar"; ids: string[]; catadorId: string }
  // O lançamento de bônus de meta usa o id `${lancamentoId}-${meta.id}`.
  | {
      type: "coletar";
      id: string;
      catadorId: string;
      lancamentoId: string;
      em: string;
      // Quantidades de fato coletadas; ausente = o pedido inteiro.
      itensColetados?: ItemPedido[];
    }
  | { type: "cancelar"; id: string }
  | {
      type: "resgatar";
      id: string;
      solicitanteId: string;
      beneficioId: string;
      codigo: string;
      em: string;
    }
  | { type: "definir-destaque"; materialId: MaterialId; multiplicador: number }
  | { type: "criar-beneficio"; beneficio: Beneficio }
  | { type: "alternar-beneficio"; id: string }
  | { type: "criar-evento"; evento: Evento }
  | { type: "conceder-resgate"; id: string }
  // Volta para a fila: o pedido fica "aguardando", sem catador, com a ocorrência.
  | { type: "devolver"; id: string; catadorId: string; motivo: MotivoFalha; em: string }
  // "Fazer esta agora": a parada vai para a frente da rota do catador.
  | { type: "priorizar"; id: string; catadorId: string }
  | { type: "ajustar-preferencias"; catadorId: string; preferencias: PreferenciasCatador }
  // O solicitante desistiu com a parada já aceita (usado pelo modo de teste).
  | { type: "cancelar-em-rota"; id: string; em: string }
  | { type: "dispensar-ocorrencias"; id: string }
  // Cadastro de um convidado pelo link de convite (`codigo` identifica quem convidou).
  | { type: "indicar"; id: string; codigo: string; nome: string; bairro: string; em: string };

// Trechos de rota pelas ruas, pré-calculados (scripts/geo/build-rotas.mjs).
// `pontos` liga o id de cada ponto de exemplo às suas coordenadas; `trechos` é
// indexado por "idA>idB" com distância em metros, duração a pé em segundos e a
// geometria como lista de [lng, lat].
export type Trecho = { d: number; s: number; g: [number, number][] };
export type Rotas = {
  pontos: Record<string, Ponto>;
  trechos: Record<string, Trecho>;
};
