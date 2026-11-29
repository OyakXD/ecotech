"use client";

import { useEffect, useRef, useState } from "react";
import { MapaQuixada } from "@/components/mapa/mapa-quixada";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { ICONE_DO_MATERIAL, Icon } from "@/components/ui/icon";
import { Revelar } from "@/components/ui/revelar";
import { pontosDoPedido } from "@/lib/coleta";
import { hora, numero } from "@/lib/format";
import { ROTAS } from "@/data/rotas";
import { ordenarRota } from "@/lib/route";
import { minutosDoTrajeto, trajeto } from "@/lib/trajeto";
import { novoId, obterEstado, useDispatch, useEstado } from "@/lib/store";
import type { Pedido } from "@/lib/types";
import { descreverItens, nomeDoSolicitante } from "@/components/cidadao/compartilhado";
import { Contador } from "@/components/ui/contador";
import { Explosao } from "@/components/ui/explosao";
import { GavetaSobreMapa } from "./gaveta-sobre-mapa";
import { resumoDaRota, SemCatador, useCatador } from "./compartilhado";

type Feedback = { ok: boolean; texto: string };

export function Rota() {
  const estado = useEstado();
  const dispatch = useDispatch();
  const catador = useCatador();
  // Paradas concluídas nesta visita. A posição do catador vem do estado: a
  // rota das paradas restantes parte da última parada coletada, então a ordem
  // não muda depois de cada "Coletado", nem ao recarregar.
  const [concluidas, setConcluidas] = useState<{ id: string; pontos: number }[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const confirmacao = useRef<HTMLParagraphElement>(null);

  // Com cacheComponents o Next mantém esta tela viva (escondida) ao navegar
  // para outra rota; a limpeza do efeito roda quando ela é escondida, então a
  // visita seguinte começa do zero (sem "Rota concluída" ou aviso antigos).
  useEffect(
    () => () => {
      setConcluidas([]);
      setFeedback(null);
    },
    [],
  );

  // A parada coletada some da lista e leva o foco junto: leva o foco à
  // confirmação (que também é anunciada pela região viva abaixo).
  useEffect(() => {
    if (!feedback) return;
    const el = confirmacao.current;
    if (!el) return;
    // O aviso mora no rodapé, que está sempre à vista: só leva o foco, sem rolar a tela.
    el.focus({ preventScroll: true });
  }, [feedback]);

  if (!catador) return <SemCatador />;

  const aceitos = estado.pedidos.filter((p) => p.status === "aceito" && p.catadorId === catador.id);
  const origem = catador.posicao;
  const rota = ordenarRota(
    origem,
    aceitos.map((p) => ({ id: p.id, ponto: p.ponto })),
  );
  const paradas = rota.ordem
    .map((id) => aceitos.find((p) => p.id === id))
    .filter((p): p is Pedido => Boolean(p));
  const percurso = trajeto([origem, ...paradas.map((p) => p.ponto)], ROTAS);
  const minutos = minutosDoTrajeto(percurso.segundos, paradas.length);

  function coletar(pedido: Pedido) {
    if (!catador) return;
    // Estado fresco: evita duplo envio e confere o que outra aba mudou.
    const antes = obterEstado().pedidos.find((p) => p.id === pedido.id);
    if (!antes || antes.status === "coletado") return;
    if (antes.status !== "aceito" || antes.catadorId !== catador.id) {
      setFeedback({ ok: false, texto: "Esta parada não está mais na sua rota." });
      return;
    }
    dispatch({
      type: "coletar",
      id: pedido.id,
      catadorId: catador.id,
      lancamentoId: novoId("l"),
      em: hora(new Date()),
    });
    // O reducer recusa, por exemplo, se o cadastro de quem pediu sumiu.
    const depois = obterEstado();
    const coletado = depois.pedidos.find((p) => p.id === pedido.id);
    if (coletado?.status !== "coletado") {
      setFeedback({
        ok: false,
        texto:
          "Não foi possível concluir esta parada: não encontramos o cadastro de quem pediu a coleta.",
      });
      return;
    }
    const pts = coletado.pontos ?? 0;
    setConcluidas((atual) => [...atual, { id: pedido.id, pontos: pts }]);
    setFeedback({
      ok: true,
      texto: `+${numero(pts)} pts para ${nomeDoSolicitante(depois, coletado)}`,
    });
  }

  const totalPontos = concluidas.reduce((soma, c) => soma + c.pontos, 0);

  if (paradas.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold text-graphite">Sua rota</h1>
          <p className="mt-1 text-base text-text-muted">
            {concluidas.length > 0
              ? "Todas as paradas desta rota foram coletadas."
              : "As paradas que você aceitar aparecem aqui, na melhor ordem."}
          </p>
        </div>
        <Card>
          {concluidas.length > 0 ? (
            <EmptyState
              icone="check"
              titulo="Rota concluída"
              texto={`${numero(concluidas.length)} ${
                concluidas.length === 1 ? "parada coletada" : "paradas coletadas"
              } e ${numero(totalPontos)} pts distribuídos (pontos de exemplo). Obrigado por fazer a cidade mais limpa.`}
              acao={
                <ButtonLink href="/catador" variante="primario">
                  Ver pedidos próximos
                </ButtonLink>
              }
            />
          ) : (
            <EmptyState
              icone="rota"
              titulo="Nenhuma rota ativa"
              texto="Escolha pedidos na lista e aceite para montar sua rota."
              acao={
                <ButtonLink href="/catador" variante="primario">
                  Ver pedidos próximos
                </ButtonLink>
              }
            />
          )}
        </Card>
      </div>
    );
  }

  const proximaParada = paradas[0];
  const total = concluidas.length + paradas.length;
  const perna = trajeto([origem, proximaParada.ponto], ROTAS);
  const metrosPerna = Math.round(perna.distanciaM / 10) * 10;
  const minutosPerna = Math.max(1, Math.round(perna.segundos / 60));

  return (
    <>
      <h1 className="sr-only">Sua rota</h1>
      <GavetaSobreMapa
        mapa={(reserva) => (
          <MapaQuixada
            pedidos={paradas}
            rota={{ origem, ordem: rota.ordem }}
            posicaoCatador={catador.posicao}
            altura="tela"
            reservaInferior={reserva}
            rotulo={`Mapa da rota com ${paradas.length} ${
              paradas.length === 1 ? "parada" : "paradas"
            } numeradas`}
          />
        )}
        sobreOMapa={
          <>
            <Chip tom="neutro" icone="rota">
              Parada {concluidas.length + 1} de {total}
            </Chip>
            <span className="relative inline-flex">
              <Chip tom="ok" icone="trofeu">
                <Contador valor={totalPontos} formatar={(n) => `${numero(n)} pts distribuídos`} />
              </Chip>
              <span className="absolute left-6 top-1/2">
                <Explosao disparo={concluidas.length} />
              </span>
            </span>
          </>
        }
        titulo="Paradas"
        resumo={
          <p className="text-base font-semibold text-graphite">
            {resumoDaRota(paradas.length, percurso.distanciaM, minutos)}
          </p>
        }
        rodape={
          <div className="flex flex-col gap-3 px-4 py-3">
            {/* Região viva sempre montada: leitores de tela só anunciam texto que
                entra depois de montada. */}
            <div role="status" className="sr-only">
              {feedback?.texto}
            </div>
            {feedback && (
              <p
                ref={confirmacao}
                tabIndex={-1}
                className={`flex items-center gap-2 rounded-lg p-3 text-base font-semibold focus:outline-3 focus:outline-offset-2 focus:outline-tech-blue ${
                  feedback.ok ? "bg-mint-wash text-primary-strong" : "bg-danger/10 text-danger"
                }`}
              >
                <Icon nome={feedback.ok ? "check" : "x"} />
                {feedback.texto}
              </p>
            )}
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-text-muted">
                  Próxima parada · ~{numero(metrosPerna)} m, ~{numero(minutosPerna)} min
                </p>
                <p className="truncate text-base font-semibold text-graphite">
                  {proximaParada.endereco}
                </p>
              </div>
              <Button
                variante="primario"
                className="shrink-0"
                aria-label={`Coletado: parada ${concluidas.length + 1}, ${proximaParada.endereco}`}
                onClick={() => coletar(proximaParada)}
              >
                <Icon nome="check" />
                Coletado
              </Button>
            </div>
          </div>
        }
      >
        <ol className="flex flex-col">
          {paradas.map((pedido, i) => {
            const pts = pontosDoPedido(pedido.itens, estado.materiais, estado.destaque);
            const proxima = i === 0;
            const ultima = i === paradas.length - 1;
            return (
              <Revelar as="li" key={pedido.id} indice={i} className="relative flex gap-3 pb-4">
                {!ultima && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-4 top-9 w-0.5 -translate-x-1/2 rounded-full bg-border-soft"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`relative inline-flex size-8 shrink-0 items-center justify-center rounded-full text-base font-bold text-white ${
                    proxima ? "pulso-selo bg-tech-blue" : "bg-tech-blue/80"
                  }`}
                >
                  {i + 1}
                </span>
                <div
                  className={`flex min-w-0 flex-1 flex-col gap-2 rounded-lg ${
                    proxima ? "border border-border-soft bg-white p-4 shadow-card" : "pt-1"
                  }`}
                >
                  <h3 className="text-lg font-semibold text-graphite">
                    <span className="sr-only">Parada {i + 1}: </span>
                    {pedido.endereco}
                  </h3>
                  <p className="text-sm text-text-muted">
                    {pedido.bairro}. {nomeDoSolicitante(estado, pedido)}
                  </p>
                  <p className="flex items-center gap-2 text-base text-graphite">
                    <span aria-hidden="true" className="flex gap-1 text-primary-strong">
                      {pedido.itens.map((it) => (
                        <Icon
                          key={it.materialId}
                          nome={ICONE_DO_MATERIAL[it.materialId]}
                          tamanho="sm"
                        />
                      ))}
                    </span>
                    {descreverItens(estado, pedido)}
                  </p>
                  <p className="text-sm text-text-muted">Retirada: {pedido.janela}</p>
                  <p className="flex flex-wrap gap-2">
                    <Chip tom="ok" icone="trofeu">
                      cerca de {numero(pts)} pts
                    </Chip>
                    {proxima && (
                      <Chip tom="ok" icone="caminhao">
                        Próxima parada
                      </Chip>
                    )}
                  </p>
                  {!proxima && (
                    <p className="text-sm font-medium text-text-muted">Depois da parada {i}</p>
                  )}
                </div>
              </Revelar>
            );
          })}
        </ol>
      </GavetaSobreMapa>
    </>
  );
}
