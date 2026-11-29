"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Monolitos } from "@/components/brand/monolitos";
import { IlustracaoBeneficio } from "@/components/recompensas/ilustracao-beneficio";
import { Contador } from "@/components/ui/contador";
import { Explosao } from "@/components/ui/explosao";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { DEMO } from "@/data/seed";
import { numero } from "@/lib/format";
import { useHidratado } from "@/lib/hidratacao";
import type { ProximoBeneficio } from "@/lib/beneficios";
import { MOLAS, rotuloDelta } from "@/lib/movimento";
import { useEstado } from "@/lib/store";
import type { Estado, Pedido, Solicitante } from "@/lib/types";

export type PerfilMovel = "cidadao" | "comerciante";

// Solicitante do perfil de demonstração; undefined se sumiu do estado.
export function useSolicitante(perfil: PerfilMovel): Solicitante | undefined {
  const estado = useEstado();
  return estado.solicitantes.find((s) => s.id === DEMO[perfil]);
}

export function SemSolicitante() {
  return (
    <EmptyState
      icone="pessoas"
      titulo="Não encontramos o cadastro de exemplo"
      texto="Use o botão de reiniciar dados de exemplo, no topo da tela, para voltar ao começo."
    />
  );
}

// "4 kg de PET, 3 kg de Latas". Material desconhecido não quebra a tela.
export function descreverItens(estado: Estado, pedido: Pedido): string {
  return pedido.itens
    .map((i) => {
      const m = estado.materiais.find((x) => x.id === i.materialId);
      return `${numero(i.quantidade)} ${m?.unidade ?? "un"} de ${m?.nome ?? "material"}`;
    })
    .join(", ");
}

// Nome de quem pediu a coleta; rótulo genérico se o cadastro sumiu do estado.
export function nomeDoSolicitante(estado: Estado, pedido: Pedido): string {
  return (
    estado.solicitantes.find((s) => s.id === pedido.solicitanteId)?.nome ??
    "Solicitante sem cadastro"
  );
}

// `proximo` ausente (undefined): só o saldo, como em Recompensas, onde cada cartão
// já mostra o seu progresso. Presente (inclusive null): o saldo vira a carteira,
// com o benefício mais próximo e quanto falta.
export function CartaoSaldo({
  saldo,
  comercio,
  proximo,
  alcancaveis = 0,
  hrefRecompensas,
}: {
  saldo: number;
  comercio: boolean;
  proximo?: ProximoBeneficio | null;
  alcancaveis?: number;
  hrefRecompensas?: string;
}) {
  const vazio = saldo <= 0;
  const [delta, setDelta] = useState<{ valor: number; id: number } | null>(null);
  const [disparo, setDisparo] = useState(0);
  const anterior = useRef(saldo);
  const sincronizado = useRef(false);
  const hidratado = useHidratado();
  const hidratadoAntes = useRef(false);

  // Ao esconder a tela, a volta só sincroniza o saldo: uma mudança que ninguém
  // viu não dispara delta nem explosão.
  useLayoutEffect(
    () => () => {
      sincronizado.current = false;
    },
    [],
  );

  // Quando o saldo muda diante do usuário: "+N pts" sobe e some; se foi ganho,
  // uma explosão de hexágonos acompanha. Nunca na primeira renderização.
  useEffect(() => {
    // A troca do seed pelo estado salvo (hidratação) não é um ganho de pontos.
    const real = hidratadoAntes.current && hidratado;
    hidratadoAntes.current = hidratado;
    if (!sincronizado.current || !real) {
      sincronizado.current = true;
      anterior.current = saldo;
      return;
    }
    const variacao = saldo - anterior.current;
    anterior.current = saldo;
    if (variacao === 0) return;
    setDelta((d) => ({ valor: variacao, id: (d?.id ?? 0) + 1 }));
    if (variacao > 0) setDisparo((n) => n + 1);
    const fim = setTimeout(() => setDelta(null), 1300);
    return () => clearTimeout(fim);
  }, [saldo, hidratado]);

  return (
    <section
      aria-label="Seu saldo de pontos"
      className="relative overflow-hidden rounded-xl bg-reward p-6 text-white shadow-raised"
    >
      <Monolitos className="absolute inset-x-0 bottom-0 h-24 text-primary-soft opacity-20" />
      <div className="relative flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-semibold text-white/85">Seu saldo</p>
          <span className="text-xs text-white/85">Dados de exemplo</span>
        </div>
        <p className="relative flex items-baseline gap-2">
          <Contador valor={saldo} className="text-6xl font-extrabold leading-none" />
          <span className="text-xl font-semibold text-primary-soft">pts</span>
          <span className="sr-only">de saldo</span>
          {delta && (
            <span
              key={delta.id}
              aria-hidden="true"
              className="delta-pontos absolute right-0 top-1/2 -mt-4 rounded-full bg-primary-soft px-2 py-0.5 text-sm font-bold text-graphite"
            >
              {rotuloDelta(delta.valor)}
            </span>
          )}
          <span className="absolute left-16 top-1/2">
            <Explosao disparo={disparo} />
          </span>
        </p>
        {proximo === undefined ? (
          vazio && (
            <p className="max-w-60 text-base text-white/85">
              {comercio
                ? "Você ainda não tem pontos. Peça a primeira coleta do seu comércio."
                : "Você ainda não tem pontos. Faça seu primeiro descarte."}
            </p>
          )
        ) : (
          <ProximoDoSaldo
            saldo={saldo}
            proximo={proximo}
            alcancaveis={alcancaveis}
            href={hrefRecompensas}
          />
        )}
      </div>
    </section>
  );
}

function ProximoDoSaldo({
  saldo,
  proximo,
  alcancaveis,
  href,
}: {
  saldo: number;
  proximo: ProximoBeneficio | null;
  alcancaveis: number;
  href?: string;
}) {
  // A largura não é transformação: com movimento reduzido a barra já nasce cheia.
  const reduzir = useReducedMotion();
  const chamada = proximo
    ? saldo <= 0
      ? `Seu primeiro benefício está a ${numero(proximo.beneficio.custo)} pts`
      : `Faltam ${numero(proximo.falta)} pts para`
    : "Seu saldo já alcança todos os benefícios";
  const conteudo = (
    <>
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-sm text-white/85">{chamada}</p>
          {proximo ? (
            <>
              <p className="text-base font-semibold leading-snug">{proximo.beneficio.titulo}</p>
              <p className="text-sm text-white/85">{proximo.beneficio.comercio}</p>
              <div
                role="progressbar"
                aria-label={`Seus pontos para ${proximo.beneficio.titulo}`}
                aria-valuemin={0}
                aria-valuemax={proximo.beneficio.custo}
                aria-valuenow={Math.min(saldo, proximo.beneficio.custo)}
                aria-valuetext={`${numero(Math.min(saldo, proximo.beneficio.custo))} de ${numero(proximo.beneficio.custo)} pontos`}
                className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/20"
              >
                <m.div
                  initial={reduzir ? false : { width: 0 }}
                  animate={{ width: `${Math.round(proximo.progresso * 100)}%` }}
                  transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
                  className="h-full rounded-full bg-primary-soft"
                />
              </div>
            </>
          ) : (
            <p className="text-base font-semibold">Escolha o seu em Recompensas</p>
          )}
        </div>
        <m.div
          key={proximo?.beneficio.id ?? "todos"}
          initial={{ scale: 0.6, rotate: -9, opacity: 0 }}
          animate={{ scale: 1, rotate: -3, opacity: 1 }}
          transition={MOLAS.pico}
          className="shrink-0"
        >
          <IlustracaoBeneficio
            categoria={proximo?.beneficio.categoria}
            className="h-20 w-auto sm:h-24"
          />
        </m.div>
      </div>
      {alcancaveis > 0 && (
        <p className="flex items-center gap-1.5 text-sm font-semibold text-primary-soft">
          <Icon nome="check" tamanho="sm" />
          {alcancaveis === 1
            ? "Já dá para resgatar 1 benefício"
            : `Já dá para resgatar ${numero(alcancaveis)} benefícios`}
        </p>
      )}
    </>
  );
  const classe =
    "flex flex-col gap-3 rounded-lg bg-white/10 p-3 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue";
  return href ? (
    <Link href={href} className={`${classe} transition-colors duration-200 hover:bg-white/15`}>
      {conteudo}
    </Link>
  ) : (
    <div className={classe}>{conteudo}</div>
  );
}
