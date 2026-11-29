"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { MapaQuixada } from "@/components/mapa/mapa-quixada";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { ICONE_DO_MATERIAL, Icon } from "@/components/ui/icon";
import { Revelar } from "@/components/ui/revelar";
import { pontosDoPedido } from "@/lib/coleta";
import { formatarEm, numero } from "@/lib/format";
import { ROTAS } from "@/data/rotas";
import { distanciaM, ordenarRota } from "@/lib/route";
import { minutosDoTrajeto, trajeto } from "@/lib/trajeto";
import { obterEstado, useDispatch, useEstado } from "@/lib/store";
import { descreverItens, nomeDoSolicitante } from "@/components/cidadao/compartilhado";
import { GavetaSobreMapa } from "./gaveta-sobre-mapa";
import { filtrarParaCatador, preferenciasDoCatador, vagasRestantes } from "@/lib/catador";
import { resumoDaRota, SemCatador, useCatador } from "./compartilhado";

const AVISO_INDISPONIVEL = "Alguns pedidos não estão mais disponíveis. Eles saíram da sua seleção.";
const AVISO_FORA =
  "Você está indisponível. Volte a ficar disponível em Ajustes para aceitar pedidos.";
const AVISO_SEM_VAGAS = (vagas: number) =>
  vagas > 0
    ? `Você só tem ${vagas} ${vagas === 1 ? "vaga" : "vagas"} na rota. Desmarque uma parada ou aumente o máximo em Ajustes.`
    : "Sua rota está cheia. Conclua ou devolva uma parada, ou aumente o máximo em Ajustes.";

export function PedidosProximos() {
  const estado = useEstado();
  const uid = useId();
  const dispatch = useDispatch();
  const router = useRouter();
  const catador = useCatador();
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);

  // Com cacheComponents o Next mantém esta tela viva (escondida) ao navegar
  // para a rota; a limpeza do efeito roda quando ela é escondida, então o aviso
  // antigo não reaparece na volta.
  useEffect(() => () => setAviso(null), []);

  // Fila inteira e o que cabe nos ajustes do catador (material, janela e distância).
  const fila = estado.pedidos.filter((p) => p.status === "aguardando");
  const { visiveis: disponiveis, ocultos } = catador
    ? filtrarParaCatador(fila, catador, estado.materiais)
    : { visiveis: fila, ocultos: { materiais: 0, janela: 0, raio: 0, total: 0 } };

  // Outra aba pode ter aceitado ou cancelado pedidos que estão selecionados
  // aqui. O store avisa pelo evento `storage`; ao notar, tira da seleção e
  // avisa. (Ajuste de estado durante a renderização, permitido pelo React.)
  const idsDisponiveis = new Set(disponiveis.map((p) => p.id));
  const validos = selecionados.filter((id) => idsDisponiveis.has(id));
  if (validos.length !== selecionados.length) {
    setSelecionados(validos);
    setAviso(AVISO_INDISPONIVEL);
  }

  if (!catador) return <SemCatador />;

  const origem = catador.posicao;
  const porDistancia = disponiveis
    .map((pedido) => ({ pedido, dist: distanciaM(origem, pedido.ponto) }))
    .sort((a, b) => a.dist - b.dist);
  const escolhidos = disponiveis.filter((p) => validos.includes(p.id));
  const rota = ordenarRota(
    origem,
    escolhidos.map((p) => ({ id: p.id, ponto: p.ponto })),
  );
  const percurso = trajeto(
    [origem, ...rota.ordem.flatMap((id) => escolhidos.find((p) => p.id === id)?.ponto ?? [])],
    ROTAS,
  );
  const minutos = minutosDoTrajeto(percurso.segundos, escolhidos.length);
  const temSelecao = escolhidos.length > 0;
  const disponivel = preferenciasDoCatador(catador, estado.materiais).disponivel;
  const vagas = vagasRestantes(estado.pedidos, catador);

  function alternar(id: string) {
    // Marcar além das vagas: explica em vez de deixar a pessoa descobrir no aceitar.
    if (!selecionados.includes(id) && selecionados.length >= vagas) {
      setAviso(AVISO_SEM_VAGAS(vagas));
      return;
    }
    setAviso(null);
    setSelecionados((atual) =>
      atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id],
    );
  }

  function aceitar() {
    if (!catador || selecionados.length === 0) return;
    // Relê o estado do armazenamento: outra aba pode ter mudado algo desde a
    // última renderização. Se algum pedido sumiu, não aceita nada ainda:
    // mostra o aviso com a seleção já corrigida e deixa a pessoa confirmar.
    const livres = new Set(
      obterEstado()
        .pedidos.filter((p) => p.status === "aguardando")
        .map((p) => p.id),
    );
    const ids = selecionados.filter((id) => livres.has(id));
    if (ids.length === 0 || ids.length < selecionados.length) {
      setSelecionados(ids);
      setAviso(AVISO_INDISPONIVEL);
      return;
    }
    dispatch({ type: "aceitar", ids, catadorId: catador.id });
    const aceitos = obterEstado().pedidos.filter(
      (p) => ids.includes(p.id) && p.status === "aceito" && p.catadorId === catador.id,
    );
    setSelecionados([]);
    if (aceitos.length === 0) {
      // O reducer recusa tudo ou nada: sem vaga, indisponível ou pedido que saiu da fila.
      const agora = obterEstado();
      const eu = agora.catadores.find((c) => c.id === catador.id);
      setAviso(
        eu && !preferenciasDoCatador(eu, agora.materiais).disponivel
          ? AVISO_FORA
          : eu && ids.length > vagasRestantes(agora.pedidos, eu)
            ? AVISO_SEM_VAGAS(vagasRestantes(agora.pedidos, eu))
            : AVISO_INDISPONIVEL,
      );
      return;
    }
    setAviso(null);
    router.push("/catador/rota");
  }

  if (porDistancia.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-graphite">Pedidos perto de você</h1>
        <Card>
          <EmptyState
            icone="pino"
            titulo={
              ocultos.total > 0
                ? "Seus ajustes escondem os pedidos"
                : "Nenhum pedido por perto agora"
            }
            texto={
              ocultos.total > 0
                ? `${numero(ocultos.total)} ${ocultos.total === 1 ? "pedido está" : "pedidos estão"} fora do que você escolheu levar (material, janela ou distância).`
                : "Quando alguém pedir coleta, o pedido aparece aqui sem precisar recarregar a tela."
            }
            acao={
              ocultos.total > 0 ? (
                <ButtonLink href="/catador/ajustes" variante="secundario">
                  Mudar ajustes
                </ButtonLink>
              ) : undefined
            }
          />
        </Card>
      </div>
    );
  }

  return (
    <>
      <h1 className="sr-only">Pedidos perto de você</h1>
      <GavetaSobreMapa
        mapa={(reserva) => (
          <MapaQuixada
            pedidos={disponiveis}
            selecionados={validos}
            rota={temSelecao ? { origem, ordem: rota.ordem } : undefined}
            posicaoCatador={catador.posicao}
            altura="tela"
            reservaInferior={reserva}
            onSelecionar={alternar}
            rotulo={`Mapa com ${disponiveis.length} ${
              disponiveis.length === 1 ? "pedido aguardando" : "pedidos aguardando"
            } coleta`}
          />
        )}
        sobreOMapa={
          <>
            <Chip tom="neutro" icone="caminhao">
              {numero(catador.coletas)} coletas feitas
            </Chip>
            <Chip tom="ok" icone="pino">
              {numero(disponiveis.length)} {disponiveis.length === 1 ? "pedido" : "pedidos"} por
              perto
            </Chip>
          </>
        }
        titulo={<>Aguardando coleta ({numero(disponiveis.length)})</>}
        resumo={
          <p className="text-sm text-text-muted">
            Marque os que cabem no seu percurso. Você tem {numero(vagas)}{" "}
            {vagas === 1 ? "vaga" : "vagas"}. Pedidos e distâncias de exemplo.
          </p>
        }
        rodape={
          <div className="flex flex-col gap-2 px-4 py-3">
            {/* Região viva sempre montada: leitores de tela só anunciam texto que
                entra depois de montada. */}
            <div role="status">
              {aviso && (
                <p className="flex items-start gap-2 rounded-lg border border-warning bg-white p-3 text-sm font-semibold text-graphite">
                  <Icon nome="megafone" className="mt-0.5 text-warning" />
                  {aviso}
                </p>
              )}
            </div>
            <p
              id={`${uid}-resumo-rota`}
              aria-live="polite"
              className="text-base font-semibold text-graphite"
            >
              {!disponivel
                ? "Você está indisponível"
                : temSelecao
                  ? resumoDaRota(escolhidos.length, percurso.distanciaM, minutos)
                  : "Selecione pedidos para montar a rota"}
            </p>
            <Button
              variante="primario"
              fullWidth
              disabled={!temSelecao || !disponivel}
              aria-describedby={`${uid}-resumo-rota`}
              onClick={aceitar}
            >
              Aceitar e ver rota
              <Icon nome="seta" />
            </Button>
          </div>
        }
      >
        {ocultos.total > 0 && (
          <p className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-muted">
            {numero(ocultos.total)} {ocultos.total === 1 ? "pedido ficou" : "pedidos ficaram"} de
            fora dos seus ajustes.
            <ButtonLink href="/catador/ajustes" variante="terciario">
              Mudar ajustes
            </ButtonLink>
          </p>
        )}
        {!disponivel && (
          <p className="mb-3 flex items-start gap-2 rounded-lg border border-warning bg-white p-3 text-sm font-semibold text-graphite">
            <Icon nome="megafone" className="mt-0.5 text-warning" />
            Você está indisponível: dá para ver os pedidos, mas não aceitar.
            <ButtonLink href="/catador/ajustes" variante="terciario">
              Ajustes
            </ButtonLink>
          </p>
        )}
        <ul className="flex flex-col gap-3">
          {porDistancia.map(({ pedido, dist }, indice) => {
            const marcado = validos.includes(pedido.id);
            const pts = pontosDoPedido(pedido.itens, estado.materiais, estado.destaque);
            const metros = Math.round(dist / 10) * 10;
            return (
              <Revelar as="li" key={pedido.id} indice={indice}>
                <label
                  className={`relative flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border-[1.5px] p-4 shadow-card has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tech-blue ${
                    marcado
                      ? "border-primary-strong bg-white ring-4 ring-primary-soft/60"
                      : "border-border-soft bg-white"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={marcado}
                    onChange={() => alternar(pedido.id)}
                    aria-labelledby={`${uid}-end-${pedido.id} ${uid}-bai-${pedido.id}`}
                    aria-describedby={`${uid}-det-${pedido.id}`}
                    className="absolute inset-0 size-full cursor-pointer opacity-0 scroll-mb-48"
                  />
                  <span
                    key={String(marcado)}
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-md border-[1.5px] border-primary-strong ${
                      marcado ? "pulso-selo bg-primary-strong text-white" : "bg-white"
                    }`}
                  >
                    {marcado && <Icon nome="check" tamanho="sm" />}
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span id={`${uid}-bai-${pedido.id}`} className="text-sm text-text-muted">
                      {pedido.bairro}
                    </span>
                    <span
                      id={`${uid}-end-${pedido.id}`}
                      className="text-base font-semibold text-graphite"
                    >
                      {pedido.endereco}
                    </span>
                    <span id={`${uid}-det-${pedido.id}`} className="flex flex-col gap-1">
                      <span className="flex items-center gap-2 text-base text-graphite">
                        <span aria-hidden="true" className="flex gap-1 text-primary-strong">
                          {pedido.itens.map((i) => (
                            <Icon
                              key={i.materialId}
                              nome={ICONE_DO_MATERIAL[i.materialId]}
                              tamanho="sm"
                            />
                          ))}
                        </span>
                        {descreverItens(estado, pedido)}
                      </span>
                      <span className="text-sm text-text-muted">
                        Retirada: {pedido.janela}. {nomeDoSolicitante(estado, pedido)}, pedido de{" "}
                        {formatarEm(pedido.criadoEm)}.
                      </span>
                      <span className="mt-1 flex flex-wrap gap-2">
                        <Chip tom="ok" icone="trofeu">
                          cerca de {numero(pts)} pts
                        </Chip>
                        <Chip tom="neutro" icone="pino">
                          ~{numero(metros)} m de você
                        </Chip>
                      </span>
                    </span>
                  </span>
                </label>
              </Revelar>
            );
          })}
        </ul>
      </GavetaSobreMapa>
    </>
  );
}
