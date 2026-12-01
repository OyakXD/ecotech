"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { MapaAcompanhamento } from "@/components/mapa/mapa-acompanhamento";
import { Icon, ICONE_DO_MATERIAL } from "@/components/ui/icon";
import { beneficiosAlcancaveis, proximoBeneficio } from "@/lib/beneficios";
import { rotuloDoMotivo } from "@/lib/catador";
import { formatarEm, numero } from "@/lib/format";
import { PERFIS } from "@/lib/nav";
import { obterEstado, useDispatch, useEstado } from "@/lib/store";
import type { Estado, Material, Meta, Pedido } from "@/lib/types";
import { ConviteAmigos } from "./convite-amigos";
import {
  CartaoSaldo,
  descreverItens,
  SemSolicitante,
  useSolicitante,
  type PerfilMovel,
} from "./compartilhado";

// Pedidos ativos (aguardando ou aceitos) de quem pediu, o mais recente primeiro
// (o último do array é o mais novo).
function pedidosAtivos(estado: Estado, solicitanteId: string): Pedido[] {
  return estado.pedidos
    .filter(
      (p) =>
        p.solicitanteId === solicitanteId && (p.status === "aguardando" || p.status === "aceito"),
    )
    .reverse();
}

function nomeNaFrase(m: Material | undefined): string {
  if (!m) return "um material";
  return m.id === "pet" ? "garrafa PET" : m.nome.toLowerCase();
}

const ETAPAS = [
  { chave: "aguardando", rotulo: "Aguardando catador" },
  { chave: "aceito", rotulo: "Aceito pelo catador" },
] as const;

type Aviso = { ok: boolean; texto: string };

export function Inicio({ perfil }: { perfil: PerfilMovel }) {
  const estado = useEstado();
  const uid = useId();
  const dispatch = useDispatch();
  const solicitante = useSolicitante(perfil);
  const raiz = PERFIS[perfil].raiz;
  const comercio = perfil === "comerciante";
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const avisoRef = useRef<HTMLParagraphElement>(null);

  // Com cacheComponents o Next mantém esta tela viva (escondida) ao navegar; a
  // limpeza roda quando ela é escondida, então a volta não traz o aviso antigo.
  useLayoutEffect(
    () => () => {
      setAviso(null);
    },
    [],
  );

  // O pedido cancelado some da lista e leva o foco junto: leva o foco ao aviso
  // (que também é anunciado pela região viva abaixo).
  useEffect(() => {
    if (!aviso) return;
    const el = avisoRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "center" });
  }, [aviso]);

  if (!solicitante) return <SemSolicitante />;

  const saudacao = comercio ? `Olá, ${solicitante.nome}` : `Olá, ${solicitante.nome.split(" ")[0]}`;
  const materialDestaque = estado.materiais.find((m) => m.id === estado.destaque.materialId);
  const acrescimo = Math.round((estado.destaque.multiplicador - 1) * 100);
  const ativos = pedidosAtivos(estado, solicitante.id);
  const atividades = estado.extrato
    .filter((l) => l.solicitanteId === solicitante.id)
    .slice(-5)
    .reverse();

  function cancelar(pedido: Pedido) {
    dispatch({ type: "cancelar", id: pedido.id });
    // O reducer recusa se o catador aceitou antes (por exemplo, em outra aba).
    const depois = obterEstado().pedidos.find((p) => p.id === pedido.id);
    setAviso(
      depois?.status === "cancelado"
        ? { ok: true, texto: "Pedido cancelado. Você pode marcar material de novo quando quiser." }
        : {
            ok: false,
            texto: "Não foi possível cancelar: o pedido já foi aceito por um catador.",
          },
    );
  }

  const proximo = proximoBeneficio(estado.beneficios, solicitante.tipo, solicitante.saldo);
  const alcancaveis = beneficiosAlcancaveis(estado.beneficios, solicitante.tipo, solicitante.saldo);
  const situacao =
    ativos.length === 0
      ? "Nenhuma coleta em andamento."
      : ativos.length === 1
        ? "1 coleta em andamento."
        : `${ativos.length} coletas em andamento.`;

  const temAtivos = ativos.length > 0;
  const cta = (
    <ButtonLink href={`${raiz}/coletar`} variante="primario" grande fullWidth>
      <Icon nome="folha" />
      Tenho material para ser reciclado
    </ButtonLink>
  );
  const coletas = (
    <section aria-labelledby={`${uid}-coletas`} className="flex flex-col gap-4">
      <h2 id={`${uid}-coletas`} className="text-xl font-semibold text-graphite">
        Suas coletas
      </h2>
      <ul className="flex flex-col gap-4">
        {ativos.map((ativo) => {
          const catador = ativo.catadorId
            ? estado.catadores.find((c) => c.id === ativo.catadorId)
            : undefined;
          const atual = ETAPAS.findIndex((e) => e.chave === ativo.status);
          const rotuloPedido = `Pedido de ${formatarEm(ativo.criadoEm)}`;
          return (
            <li key={ativo.id}>
              <Card className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <h3
                    id={`${uid}-pedido-${ativo.id}`}
                    className="text-lg font-semibold text-graphite"
                  >
                    {rotuloPedido}
                  </h3>
                  {ativo.status === "aguardando" ? (
                    <Chip tom="aviso" icone="relogio">
                      Aguardando
                    </Chip>
                  ) : (
                    <Chip tom="ok" icone="caminhao">
                      Aceito pelo catador
                    </Chip>
                  )}
                </div>
                <MapaAcompanhamento estado={estado} pedido={ativo} />
                <ol className="flex flex-col" aria-labelledby={`${uid}-pedido-${ativo.id}`}>
                  {ETAPAS.map((etapa, i) => {
                    const estadoEtapa = i < atual ? "feita" : i === atual ? "atual" : "proxima";
                    const ultima = i === ETAPAS.length - 1;
                    return (
                      <li
                        key={etapa.chave}
                        aria-current={estadoEtapa === "atual" ? "step" : undefined}
                        className={`relative flex items-start gap-3 text-base ${ultima ? "" : "pb-5"} ${
                          estadoEtapa === "proxima"
                            ? "text-text-muted"
                            : "font-semibold text-graphite"
                        }`}
                      >
                        {!ultima && (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 left-3 top-7 w-0.5 -translate-x-1/2 overflow-hidden rounded-full bg-border-soft"
                          >
                            <span
                              className="linha-tempo__fio block h-full w-full bg-primary-strong"
                              style={{ transform: `scaleY(${estadoEtapa === "feita" ? 1 : 0})` }}
                            />
                          </span>
                        )}
                        <span
                          key={estadoEtapa}
                          className={`relative inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300 motion-reduce:transition-none ${
                            estadoEtapa === "atual" ? "pulso-selo" : ""
                          } ${
                            estadoEtapa === "proxima"
                              ? "border border-border-soft bg-white text-text-muted"
                              : "bg-primary-strong text-white"
                          }`}
                        >
                          {estadoEtapa === "feita" ? <Icon nome="check" tamanho="sm" /> : i + 1}
                        </span>
                        <span className="flex flex-wrap items-baseline gap-x-1">
                          {etapa.rotulo}
                          {estadoEtapa === "atual" && (
                            <span className="text-sm font-normal text-text-muted">(agora)</span>
                          )}
                          {etapa.chave === "aceito" && catador && estadoEtapa !== "proxima" && (
                            <span className="text-sm font-normal text-text-muted">
                              : {catador.nome}
                            </span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <p className="text-sm text-text-muted">
                  {descreverItens(estado, ativo)}. Retirada: {ativo.janela}.
                </p>
                {ativo.status === "aguardando" &&
                  ativo.ocorrencias &&
                  ativo.ocorrencias.length > 0 && (
                    <p className="flex items-start gap-2 rounded-lg bg-mint-wash p-3 text-sm font-semibold text-graphite">
                      <Icon nome="megafone" className="mt-0.5 shrink-0 text-primary-strong" />O
                      catador não conseguiu coletar (
                      {rotuloDoMotivo(
                        ativo.ocorrencias[ativo.ocorrencias.length - 1].motivo,
                      ).toLowerCase()}
                      ). Seu pedido voltou para a fila.
                    </p>
                  )}
                {ativo.status === "aguardando" && (
                  <Button
                    variante="secundario"
                    aria-label={`Cancelar ${rotuloPedido.toLowerCase()}`}
                    onClick={() => cancelar(ativo)}
                  >
                    Cancelar pedido
                  </Button>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-graphite">{saudacao}</h1>
        <p className="mt-1 text-base text-text-muted">{situacao}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <CartaoSaldo
            saldo={solicitante.saldo}
            comercio={comercio}
            proximo={proximo}
            alcancaveis={alcancaveis}
            hrefRecompensas={comercio ? `${raiz}/beneficios` : `${raiz}/recompensas`}
          />

          {!temAtivos && cta}

          {/* Região viva sempre montada: leitores de tela só anunciam texto que
              entra depois de montada. */}
          <div role="status" className="sr-only">
            {aviso?.texto}
          </div>
          {aviso && (
            <p
              ref={avisoRef}
              tabIndex={-1}
              className={`flex scroll-mt-20 items-center gap-2 rounded-lg p-4 text-base font-semibold focus:outline-3 focus:outline-offset-2 focus:outline-tech-blue ${
                aviso.ok ? "bg-mint-wash text-primary-strong" : "bg-danger/10 text-danger"
              }`}
            >
              <Icon nome={aviso.ok ? "check" : "x"} />
              {aviso.texto}
            </p>
          )}

          {temAtivos && coletas}
          {temAtivos && cta}
        </div>

        <div className="divide-y divide-border-soft rounded-lg border border-border-soft bg-white shadow-card">
          <section aria-labelledby={`${uid}-item-semana`} className="flex flex-col gap-3 p-6">
            <h2 id={`${uid}-item-semana`} className="text-xl font-semibold text-graphite">
              Item da semana
            </h2>
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid size-14 shrink-0 place-items-center bg-mint-wash text-primary-strong [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"
              >
                <Icon nome={ICONE_DO_MATERIAL[estado.destaque.materialId]} tamanho="lg" />
              </span>
              <div className="flex min-w-0 flex-col items-start gap-1">
                <p className="text-base font-semibold text-graphite">
                  {nomeNaFrase(materialDestaque)}
                </p>
                {acrescimo > 0 ? (
                  <Chip tom="ok" icone="trofeu">
                    +{numero(acrescimo)}% de pontos
                  </Chip>
                ) : (
                  <span className="text-sm text-text-muted">Sem acréscimo agora</span>
                )}
              </div>
            </div>
            <p className="text-sm text-text-muted">
              A Prefeitura valoriza um pouco mais este material esta semana. A diferença é pequena
              de propósito: o importante é reciclar, não consumir mais. Valores de exemplo.
            </p>
          </section>

          {solicitante.metas.length > 0 && (
            <section aria-labelledby={`${uid}-metas`} className="flex flex-col gap-4 p-6">
              <h2 id={`${uid}-metas`} className="text-xl font-semibold text-graphite">
                Suas metas
              </h2>
              <ul className="flex flex-col gap-4">
                {solicitante.metas.map((meta) => (
                  <li key={meta.id}>
                    <MetaLinha meta={meta} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby={`${uid}-atividades`} className="flex flex-col gap-3 p-6">
            <h2 id={`${uid}-atividades`} className="text-xl font-semibold text-graphite">
              Últimas atividades
            </h2>
            {atividades.length === 0 ? (
              <p className="text-base text-text-muted">
                Suas coletas e resgates vão aparecer aqui.
              </p>
            ) : (
              <ul className="divide-y divide-border-soft">
                {atividades.map((l) => (
                  <li key={l.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <Icon
                      nome={l.pontos >= 0 ? "folha" : "presente"}
                      className="mt-0.5 shrink-0 text-primary-strong"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-base text-graphite">{l.descricao}</p>
                      <p className="text-sm text-text-muted">{formatarEm(l.em)}</p>
                    </div>
                    <p
                      className={`shrink-0 text-base font-semibold tabular-nums ${
                        l.pontos >= 0 ? "text-primary-strong" : "text-graphite"
                      }`}
                    >
                      {l.pontos >= 0 ? "+" : "−"}
                      {numero(Math.abs(l.pontos))} pts
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <ButtonLink
              href={comercio ? `${raiz}/beneficios` : `${raiz}/recompensas`}
              variante="terciario"
              className="self-start"
            >
              {comercio ? "Ver benefícios" : "Ver recompensas"}
              <Icon nome="seta" />
            </ButtonLink>
          </section>

          <ConviteAmigos solicitante={solicitante} indicacoes={estado.indicacoes} />
        </div>
      </div>
    </div>
  );
}

function MetaLinha({ meta }: { meta: Meta }) {
  const feito = Math.min(meta.progresso, meta.alvo);
  const pct = meta.alvo > 0 ? Math.round((feito / meta.alvo) * 100) : 0;
  const rotulo = meta.periodo === "diaria" ? "Meta do dia" : "Meta do mês";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-base font-medium text-graphite">
          {rotulo}: {meta.titulo}
        </p>
        <p className="shrink-0 text-base font-semibold tabular-nums text-graphite">
          {numero(feito)} de {numero(meta.alvo)}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label={`${rotulo}: ${meta.titulo}`}
        aria-valuemin={0}
        aria-valuemax={meta.alvo}
        aria-valuenow={feito}
        aria-valuetext={`${feito} de ${meta.alvo}`}
        className="h-2.5 overflow-hidden rounded-full bg-mint-wash"
      >
        <div className="barra-cresce h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-sm text-text-muted">
        {meta.concluida ? (
          <span className="inline-flex items-center gap-1 font-semibold text-primary-strong">
            <Icon nome="check" tamanho="sm" />
            Concluída: bônus de {numero(meta.bonus)} pts recebido
          </span>
        ) : (
          `Bônus de ${numero(meta.bonus)} pts ao concluir (valor de exemplo)`
        )}
      </p>
    </div>
  );
}
