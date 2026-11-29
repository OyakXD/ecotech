"use client";

import * as m from "motion/react-m";
import { useId, useRef } from "react";
import { Chip } from "@/components/ui/chip";
import { Icon, ICONE_DO_MATERIAL } from "@/components/ui/icon";
import { pontos } from "@/lib/format";
import { MOLAS } from "@/lib/movimento";
import type { Material } from "@/lib/types";

const HEXAGONO = "[clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]";
const BOTAO =
  "inline-flex min-h-11 items-center justify-center rounded-md border-[1.5px] border-primary-strong bg-white text-primary-strong transition-[transform,background-color,color] duration-200 hover:bg-mint-wash active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue aria-disabled:cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-mint-wash aria-disabled:text-text-muted";

// Uma peça de material: o glifo em hexágono, a quantidade grande e os botões de
// menos e mais. Tocar na parte de cima também soma um (atalho para quem usa o
// dedo; quem usa teclado tem os botões). `onMudar` recebe o novo valor e o
// glifo, de onde sai o voo até a sacola.
export function PecaMaterial({
  material,
  quantidade,
  destaque,
  porUnidade,
  onMudar,
}: {
  material: Material;
  quantidade: number;
  destaque: boolean;
  porUnidade: number;
  onMudar: (valor: number, glifo: Element | null) => void;
}) {
  const id = useId();
  const glifo = useRef<HTMLSpanElement>(null);
  const marcada = quantidade > 0;
  return (
    <div
      role="group"
      aria-labelledby={id}
      className={`flex h-full flex-col gap-3 rounded-xl border-[1.5px] p-3 transition-colors duration-200 motion-reduce:transition-none ${
        marcada ? "border-primary-strong bg-mint-wash" : "border-border-soft bg-white"
      }`}
    >
      <div
        className="flex cursor-pointer items-start justify-between gap-2 select-none active:scale-[0.98] motion-reduce:active:scale-100"
        onClick={() => onMudar(quantidade + 1, glifo.current)}
      >
        <span
          ref={glifo}
          aria-hidden="true"
          className={`grid size-14 shrink-0 place-items-center transition-colors duration-200 motion-reduce:transition-none ${HEXAGONO} ${
            marcada ? "bg-primary-strong text-white" : "bg-mint-wash text-primary-strong"
          }`}
        >
          <Icon nome={ICONE_DO_MATERIAL[material.id]} tamanho="xl" />
        </span>
        <p aria-live="polite" className="text-right">
          <m.span
            key={quantidade}
            initial={marcada ? { scale: 1.35 } : false}
            animate={{ scale: 1 }}
            transition={MOLAS.pico}
            className="block origin-right text-3xl font-extrabold leading-none tabular-nums text-graphite"
          >
            {quantidade}
          </m.span>
          <span className="text-sm text-text-muted">{material.unidade}</span>
        </p>
      </div>
      <div className="flex flex-1 flex-col items-start gap-1">
        <p id={id} className="text-base font-semibold leading-snug text-graphite">
          {material.nome}
        </p>
        <p className="text-sm text-text-muted">
          cerca de {pontos(porUnidade)} por {material.unidade}
        </p>
        {destaque && (
          <Chip tom="ok" icone="trofeu">
            Em destaque
          </Chip>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className={BOTAO}
          aria-label={`Diminuir ${material.nome}`}
          aria-disabled={!marcada || undefined}
          onClick={() => {
            if (marcada) onMudar(quantidade - 1, null);
          }}
        >
          <Icon nome="menos" />
        </button>
        <button
          type="button"
          className={BOTAO}
          aria-label={`Aumentar ${material.nome}`}
          onClick={() => onMudar(quantidade + 1, glifo.current)}
        >
          <Icon nome="mais" />
        </button>
      </div>
    </div>
  );
}
