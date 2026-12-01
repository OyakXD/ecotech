import {
  BONUS_INDICACAO,
  TETO_INDICACOES,
  chaveDeCadastro,
  resumoDeIndicacoes,
  solicitanteDoCodigo,
} from "./indicacao.ts";
import { normalizarPreferencias, preferenciasDoCatador, vagasRestantes } from "./catador.ts";
import {
  MOTIVOS_FALHA,
  type Acao,
  type Catador,
  type Destaque,
  type Estado,
  type ItemPedido,
  type Lancamento,
  type Material,
  type Meta,
  type Pedido,
} from "./types.ts";

export const MULTIPLICADOR_MAX = 1.5;

export function pontosDoPedido(
  itens: ItemPedido[],
  materiais: Material[],
  destaque: Destaque,
): number {
  let total = 0;
  for (const item of itens) {
    const material = materiais.find((m) => m.id === item.materialId);
    if (!material || !(item.quantidade > 0)) continue;
    const fator =
      item.materialId === destaque.materialId ? destaque.multiplicador : 1;
    total += item.quantidade * material.pontosBase * fator;
  }
  return Math.round(total);
}

// Tira a parada da lista de prioridade do catador (se ela estiver lá).
function tirarDaPrioridade(c: Catador, pedidoId: string): Catador {
  return c.prioridade?.includes(pedidoId)
    ? { ...c, prioridade: c.prioridade.filter((id) => id !== pedidoId) }
    : c;
}

// Quantidades coletadas válidas: cada material do pedido no máximo uma vez, entre 0 e o
// pedido, e ao menos uma acima de zero. Devolve só as acima de zero; null se inválido.
function validarColetados(pedidos: ItemPedido[], coletados: ItemPedido[]): ItemPedido[] | null {
  const vistos = new Set<string>();
  const saida: ItemPedido[] = [];
  for (const c of coletados) {
    const pedido = pedidos.find((i) => i.materialId === c.materialId);
    if (!pedido || vistos.has(c.materialId)) return null;
    vistos.add(c.materialId);
    if (!Number.isFinite(c.quantidade) || c.quantidade < 0 || c.quantidade > pedido.quantidade) {
      return null;
    }
    if (c.quantidade > 0) saida.push({ materialId: c.materialId, quantidade: c.quantidade });
  }
  return saida.length > 0 ? saida : null;
}

// Reducer puro: devolve o mesmo objeto quando a ação não muda nada.
export function reduzir(estado: Estado, acao: Acao): Estado {
  switch (acao.type) {
    case "solicitar": {
      const { pedido } = acao;
      if (
        pedido.itens.length === 0 ||
        pedido.itens.some((i) => !(i.quantidade > 0)) ||
        estado.pedidos.some((p) => p.id === pedido.id)
      ) {
        return estado;
      }
      // Pedido novo nasce aguardando, sem catador nem pontos.
      const novo: Pedido = { ...pedido, status: "aguardando" };
      delete novo.catadorId;
      delete novo.pontos;
      return { ...estado, pedidos: [...estado.pedidos, novo] };
    }

    case "aceitar": {
      // O catador precisa existir e estar disponível, e as vagas (limite de
      // paradas) valem para o pedido todo: tudo ou nada.
      const catador = estado.catadores.find((c) => c.id === acao.catadorId);
      if (!catador || !preferenciasDoCatador(catador, estado.materiais).disponivel) return estado;
      const alvos = estado.pedidos.filter(
        (p) => p.status === "aguardando" && acao.ids.includes(p.id),
      );
      if (alvos.length === 0 || alvos.length > vagasRestantes(estado.pedidos, catador)) {
        return estado;
      }
      const escolhidos = new Set(alvos.map((p) => p.id));
      return {
        ...estado,
        pedidos: estado.pedidos.map((p) =>
          escolhidos.has(p.id)
            ? { ...p, status: "aceito" as const, catadorId: acao.catadorId }
            : p,
        ),
      };
    }

    case "coletar": {
      const pedido = estado.pedidos.find((p) => p.id === acao.id);
      if (
        !pedido ||
        pedido.status !== "aceito" ||
        pedido.catadorId !== acao.catadorId ||
        !estado.solicitantes.some((s) => s.id === pedido.solicitanteId)
      ) {
        return estado;
      }
      // Quantidades de fato coletadas: nunca acima do pedido e ao menos uma.
      let coletados: ItemPedido[] | undefined;
      if (acao.itensColetados !== undefined) {
        const validos = validarColetados(pedido.itens, acao.itensColetados);
        if (!validos) return estado;
        coletados = validos;
      }
      const pontos = pontosDoPedido(
        coletados ?? pedido.itens,
        estado.materiais,
        estado.destaque,
      );
      const novosLancamentos: Lancamento[] = [
        {
          id: acao.lancamentoId,
          solicitanteId: pedido.solicitanteId,
          descricao: "Coleta concluída",
          pontos,
          em: acao.em,
        },
      ];
      const solicitantes = estado.solicitantes.map((s) => {
        if (s.id !== pedido.solicitanteId) return s;
        let saldo = s.saldo + pontos;
        const metas = s.metas.map((meta): Meta => {
          if (meta.concluida) return meta;
          const progresso = meta.progresso + 1;
          if (progresso < meta.alvo) return { ...meta, progresso };
          saldo += meta.bonus;
          novosLancamentos.push({
            id: `${acao.lancamentoId}-${meta.id}`,
            solicitanteId: s.id,
            descricao: `Bônus da meta: ${meta.titulo}`,
            pontos: meta.bonus,
            em: acao.em,
          });
          return { ...meta, progresso, concluida: true };
        });
        return { ...s, saldo, metas };
      });
      return {
        ...estado,
        pedidos: estado.pedidos.map((p) =>
          p.id === pedido.id
            ? { ...p, status: "coletado", pontos, ...(coletados ? { itensColetados: coletados } : {}) }
            : p,
        ),
        solicitantes,
        catadores: estado.catadores.map((c) =>
          c.id === acao.catadorId
            ? tirarDaPrioridade({ ...c, coletas: c.coletas + 1, posicao: pedido.ponto }, pedido.id)
            : c,
        ),
        extrato: [...estado.extrato, ...novosLancamentos],
      };
    }

    case "cancelar": {
      const pedido = estado.pedidos.find((p) => p.id === acao.id);
      if (!pedido || pedido.status !== "aguardando") return estado;
      return {
        ...estado,
        pedidos: estado.pedidos.map((p) =>
          p.id === acao.id ? { ...p, status: "cancelado" } : p,
        ),
      };
    }

    case "resgatar": {
      const solicitante = estado.solicitantes.find(
        (s) => s.id === acao.solicitanteId,
      );
      const beneficio = estado.beneficios.find((b) => b.id === acao.beneficioId);
      if (
        !solicitante ||
        !beneficio ||
        !beneficio.ativo ||
        solicitante.tipo !== beneficio.publico ||
        beneficio.estoque <= 0 ||
        solicitante.saldo < beneficio.custo ||
        estado.resgates.some((r) => r.id === acao.id)
      ) {
        return estado;
      }
      return {
        ...estado,
        solicitantes: estado.solicitantes.map((s) =>
          s.id === solicitante.id ? { ...s, saldo: s.saldo - beneficio.custo } : s,
        ),
        beneficios: estado.beneficios.map((b) =>
          b.id === beneficio.id ? { ...b, estoque: b.estoque - 1 } : b,
        ),
        resgates: [
          ...estado.resgates,
          {
            id: acao.id,
            solicitanteId: acao.solicitanteId,
            beneficioId: acao.beneficioId,
            codigo: acao.codigo,
            em: acao.em,
            status: beneficio.publico === "cidadao" ? "emitido" : "solicitado",
          },
        ],
        extrato: [
          ...estado.extrato,
          {
            id: acao.id,
            solicitanteId: acao.solicitanteId,
            descricao:
              beneficio.publico === "cidadao"
                ? `Resgate: ${beneficio.titulo} (${beneficio.comercio})`
                : `Solicitação: ${beneficio.titulo}`,
            pontos: -beneficio.custo,
            em: acao.em,
          },
        ],
      };
    }

    case "definir-destaque": {
      if (
        !estado.materiais.some((m) => m.id === acao.materialId) ||
        !Number.isFinite(acao.multiplicador)
      ) {
        return estado;
      }
      const limitado = Math.min(Math.max(acao.multiplicador, 1), MULTIPLICADOR_MAX);
      const multiplicador = Math.round(limitado * 100) / 100;
      if (
        estado.destaque.materialId === acao.materialId &&
        estado.destaque.multiplicador === multiplicador
      ) {
        return estado;
      }
      return {
        ...estado,
        destaque: { materialId: acao.materialId, multiplicador },
      };
    }

    case "criar-beneficio": {
      if (estado.beneficios.some((b) => b.id === acao.beneficio.id)) return estado;
      return { ...estado, beneficios: [...estado.beneficios, acao.beneficio] };
    }

    case "alternar-beneficio": {
      if (!estado.beneficios.some((b) => b.id === acao.id)) return estado;
      return {
        ...estado,
        beneficios: estado.beneficios.map((b) =>
          b.id === acao.id ? { ...b, ativo: !b.ativo } : b,
        ),
      };
    }

    case "criar-evento": {
      if (estado.eventos.some((e) => e.id === acao.evento.id)) return estado;
      return { ...estado, eventos: [...estado.eventos, acao.evento] };
    }

    case "conceder-resgate": {
      const resgate = estado.resgates.find((r) => r.id === acao.id);
      if (!resgate || resgate.status !== "solicitado") return estado;
      return {
        ...estado,
        resgates: estado.resgates.map((r) =>
          r.id === acao.id ? { ...r, status: "concedido" } : r,
        ),
      };
    }

    case "devolver": {
      const pedido = estado.pedidos.find((p) => p.id === acao.id);
      if (
        !pedido ||
        pedido.status !== "aceito" ||
        pedido.catadorId !== acao.catadorId ||
        !(MOTIVOS_FALHA as readonly string[]).includes(acao.motivo)
      ) {
        return estado;
      }
      const volta: Pedido = {
        ...pedido,
        status: "aguardando",
        ocorrencias: [
          ...(pedido.ocorrencias ?? []),
          { motivo: acao.motivo, catadorId: acao.catadorId, em: acao.em },
        ],
      };
      delete volta.catadorId;
      return {
        ...estado,
        pedidos: estado.pedidos.map((p) => (p.id === pedido.id ? volta : p)),
        catadores: estado.catadores.map((c) => tirarDaPrioridade(c, pedido.id)),
      };
    }

    case "priorizar": {
      const pedido = estado.pedidos.find((p) => p.id === acao.id);
      const catador = estado.catadores.find((c) => c.id === acao.catadorId);
      if (!pedido || !catador || pedido.status !== "aceito" || pedido.catadorId !== catador.id) {
        return estado;
      }
      const atual = catador.prioridade ?? [];
      if (atual[0] === acao.id) return estado;
      const prioridade = [acao.id, ...atual.filter((id) => id !== acao.id)];
      return {
        ...estado,
        catadores: estado.catadores.map((c) => (c.id === catador.id ? { ...c, prioridade } : c)),
      };
    }

    case "ajustar-preferencias": {
      const catador = estado.catadores.find((c) => c.id === acao.catadorId);
      if (!catador) return estado;
      const preferencias = normalizarPreferencias(acao.preferencias, estado.materiais);
      if (JSON.stringify(preferencias) === JSON.stringify(catador.preferencias)) return estado;
      return {
        ...estado,
        catadores: estado.catadores.map((c) => (c.id === catador.id ? { ...c, preferencias } : c)),
      };
    }

    case "cancelar-em-rota": {
      const pedido = estado.pedidos.find((p) => p.id === acao.id);
      if (!pedido || pedido.status !== "aceito" || !pedido.catadorId) return estado;
      const catadorId = pedido.catadorId;
      return {
        ...estado,
        pedidos: estado.pedidos.map((p) =>
          p.id === pedido.id
            ? {
                ...p,
                status: "cancelado" as const,
                ocorrencias: [
                  ...(p.ocorrencias ?? []),
                  { motivo: "cancelado-pelo-solicitante" as const, catadorId, em: acao.em, vista: false },
                ],
              }
            : p,
        ),
        catadores: estado.catadores.map((c) => tirarDaPrioridade(c, pedido.id)),
      };
    }

    case "indicar": {
      const dono = solicitanteDoCodigo(estado.solicitantes, acao.codigo);
      const nome = acao.nome.trim();
      const bairro = acao.bairro.trim();
      if (!dono || !nome || !bairro || estado.indicacoes.some((i) => i.id === acao.id)) {
        return estado;
      }
      const chave = chaveDeCadastro(nome, bairro);
      if (
        chaveDeCadastro(nome, "") === chaveDeCadastro(dono.nome, "") ||
        estado.indicacoes.some(
          (i) => i.porId === dono.id && chaveDeCadastro(i.nome, i.bairro) === chave,
        )
      ) {
        return estado;
      }
      const pontua =
        resumoDeIndicacoes(estado.indicacoes, dono.id).pontuaram < TETO_INDICACOES;
      const pontos = pontua ? BONUS_INDICACAO : 0;
      return {
        ...estado,
        indicacoes: [
          ...estado.indicacoes,
          { id: acao.id, porId: dono.id, nome, bairro, pontos, em: acao.em },
        ],
        solicitantes: pontua
          ? estado.solicitantes.map((s) => (s.id === dono.id ? { ...s, saldo: s.saldo + pontos } : s))
          : estado.solicitantes,
        extrato: pontua
          ? [
              ...estado.extrato,
              {
                id: acao.id,
                solicitanteId: dono.id,
                descricao: `Indicação: ${nome}`,
                pontos,
                em: acao.em,
              },
            ]
          : estado.extrato,
      };
    }

    case "dispensar-ocorrencias": {
      const pedido = estado.pedidos.find((p) => p.id === acao.id);
      if (!pedido?.ocorrencias?.some((o) => o.vista !== true)) return estado;
      return {
        ...estado,
        pedidos: estado.pedidos.map((p) =>
          p.id === pedido.id
            ? { ...p, ocorrencias: p.ocorrencias?.map((o) => ({ ...o, vista: true })) }
            : p,
        ),
      };
    }
  }
}

const COLECOES = [
  "materiais",
  "solicitantes",
  "catadores",
  "pedidos",
  "beneficios",
  "resgates",
  "extrato",
  "eventos",
  "indicacoes",
] as const;

// Validação rasa: versão, destaque (tipos dos dois campos), presença das
// coleções como arrays e, nos itens que mudaram de formato nas últimas versões,
// só o campo novo: público e status dos benefícios e resgates (versão 2),
// coordenadas dos catadores (versão 3). Não valida o resto do formato de cada
// item; chaves extras são ignoradas e uma mudança de modelo sobe a versão.
const ehPonto = (p: unknown) =>
  typeof p === "object" &&
  p !== null &&
  Number.isFinite((p as Record<string, unknown>).lng) &&
  Number.isFinite((p as Record<string, unknown>).lat);

export function parseEstado(raw: string | null): Estado | null {
  if (!raw) return null;
  let dados: unknown;
  try {
    dados = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
    return null;
  }
  const obj = dados as Record<string, unknown>;
  if (obj.versao !== 4) return null;
  const destaque = obj.destaque as Record<string, unknown> | null;
  if (typeof destaque !== "object" || destaque === null) return null;
  if (
    typeof destaque.materialId !== "string" ||
    typeof destaque.multiplicador !== "number" ||
    !Number.isFinite(destaque.multiplicador)
  ) {
    return null;
  }
  if (!COLECOES.every((chave) => Array.isArray(obj[chave]))) return null;
  const publicoValido = (b: unknown) =>
    typeof b === "object" &&
    b !== null &&
    ((b as Record<string, unknown>).publico === "cidadao" ||
      (b as Record<string, unknown>).publico === "comerciante");
  const statusValido = (r: unknown) =>
    typeof r === "object" &&
    r !== null &&
    ["emitido", "solicitado", "concedido"].includes(
      (r as Record<string, unknown>).status as string,
    );
  if (!(obj.beneficios as unknown[]).every(publicoValido)) return null;
  if (!(obj.resgates as unknown[]).every(statusValido)) return null;
  const catadorValido = (c: unknown) =>
    typeof c === "object" &&
    c !== null &&
    ehPonto((c as Record<string, unknown>).origem) &&
    ehPonto((c as Record<string, unknown>).posicao);
  if (!(obj.catadores as unknown[]).every(catadorValido)) return null;
  return obj as unknown as Estado;
}
