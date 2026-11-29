"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Monolitos } from "@/components/brand/monolitos";
import { MapaAcompanhamento } from "@/components/mapa/mapa-acompanhamento";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Contador } from "@/components/ui/contador";
import { Explosao } from "@/components/ui/explosao";
import { Icon, ICONE_DO_MATERIAL } from "@/components/ui/icon";
import { numero } from "@/lib/format";
import { useEstado } from "@/lib/store";
import type { Pedido } from "@/lib/types";

// Depois de pedir: o gesto vira rastro. Os pontos estimados sobem de zero com a
// explosão de hexágonos, e o pedido aparece como pino no mapa, no endereço da pessoa.
export function PedidoEnviado({
  pedido,
  estimativa,
  raiz,
  onNovoPedido,
}: {
  pedido: Pedido;
  estimativa: number;
  raiz: string;
  onNovoPedido: () => void;
}) {
  const estado = useEstado();
  const uid = useId();
  const titulo = useRef<HTMLHeadingElement>(null);
  const [mostrado, setMostrado] = useState(0);
  const [disparo, setDisparo] = useState(0);

  useEffect(() => {
    titulo.current?.focus();
    const t = setTimeout(() => {
      setMostrado(estimativa);
      setDisparo(1);
    }, 450);
    return () => clearTimeout(t);
  }, [estimativa]);

  return (
    <div className="flex flex-col gap-6 lg:mx-auto lg:w-full lg:max-w-3xl">
      <section
        aria-labelledby={`${uid}-confirmacao`}
        className="relative overflow-hidden rounded-xl bg-reward p-6 text-white shadow-raised"
      >
        <Monolitos className="absolute inset-x-0 bottom-0 h-24 text-primary-soft opacity-20" />
        <div className="relative flex flex-col gap-3">
          <span className="pulso-selo inline-flex size-14 items-center justify-center rounded-full bg-primary-soft text-graphite">
            <svg
              viewBox="0 0 24 24"
              width="32"
              height="32"
              aria-hidden="true"
              focusable="false"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="visto-desenhado"
            >
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </span>
          <h1
            id={`${uid}-confirmacao`}
            ref={titulo}
            tabIndex={-1}
            className="text-2xl font-bold focus:outline-none"
          >
            Pedido enviado!
          </h1>
          <p className="max-w-md text-base text-white/85">
            Um catador associado vai ver o seu pedido e pode aceitar a coleta.
          </p>
          <p className="relative flex items-baseline gap-2 pt-2">
            <Contador
              valor={mostrado}
              formatar={(n) => `+${numero(n)}`}
              className="text-5xl font-extrabold leading-none"
            />
            <span className="text-lg font-semibold text-primary-soft">pts</span>
            <span className="sr-only">de estimativa</span>
            <span className="absolute left-14 top-1/2">
              <Explosao disparo={disparo} />
            </span>
          </p>
          <p className="text-sm text-white/85">
            Estimativa, confirmada na coleta. Valores de exemplo.
          </p>
        </div>
      </section>

      <Card as="section" aria-labelledby={`${uid}-mapa`} className="flex flex-col gap-3">
        <h2 id={`${uid}-mapa`} className="text-xl font-semibold text-graphite">
          Seu pedido no mapa
        </h2>
        <MapaAcompanhamento estado={estado} pedido={pedido} />
      </Card>

      <Card as="section" aria-labelledby={`${uid}-resumo`} className="flex flex-col gap-4">
        <h2 id={`${uid}-resumo`} className="text-xl font-semibold text-graphite">
          Resumo
        </h2>
        <ul className="flex flex-col gap-3">
          {pedido.itens.map((i) => {
            const m = estado.materiais.find((x) => x.id === i.materialId);
            return (
              <li key={i.materialId} className="flex items-center gap-3 text-base text-graphite">
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center bg-mint-wash text-primary-strong [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"
                >
                  <Icon nome={ICONE_DO_MATERIAL[i.materialId]} />
                </span>
                <span className="flex-1">{m?.nome ?? "Material"}</span>
                <span className="font-semibold tabular-nums">
                  {numero(i.quantidade)} {m?.unidade}
                </span>
              </li>
            );
          })}
        </ul>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-border-soft pt-4 text-base">
          <dt className="text-text-muted">Retirada</dt>
          <dd className="text-graphite">{pedido.janela}</dd>
          <dt className="text-text-muted">Endereço</dt>
          <dd className="text-graphite">
            {pedido.endereco}, {pedido.bairro}
          </dd>
        </dl>
      </Card>

      <div className="flex flex-col gap-3">
        <ButtonLink href={raiz} variante="primario" grande fullWidth>
          Acompanhar na tela inicial
        </ButtonLink>
        <Button variante="secundario" fullWidth onClick={onNovoPedido}>
          Fazer outro pedido
        </Button>
      </div>
    </div>
  );
}
