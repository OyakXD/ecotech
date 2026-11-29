"use client";

import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import { Contador } from "@/components/ui/contador";
import { Icon } from "@/components/ui/icon";
import { pontos } from "@/lib/format";

// Barra fixa com o que está na sacola: a estimativa de pontos (que sobe a cada
// peça) e o botão de pedir. Fica logo acima da navegação inferior; no desktop,
// ao lado da navegação lateral. O hexágono da sacola é o destino do voo das peças.
export function Sacola({
  tipos,
  estimativa,
  vazio,
  idMotivo,
  sacolaRef,
  onPedir,
}: {
  tipos: number;
  estimativa: number;
  vazio: boolean;
  idMotivo: string;
  sacolaRef: Ref<HTMLSpanElement>;
  onPedir: () => void;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav-inferior)+env(safe-area-inset-bottom))] z-30 mx-auto max-w-md px-3 pb-2 lg:bottom-4 lg:left-(--largura-rail) lg:max-w-3xl lg:px-4 lg:pb-0">
      <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-border-soft bg-white p-3 shadow-raised">
        <span
          ref={sacolaRef}
          aria-hidden="true"
          className={`relative grid size-12 shrink-0 place-items-center transition-colors duration-200 [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)] motion-reduce:transition-none ${
            vazio ? "bg-mint-wash text-primary-strong" : "bg-primary-strong text-white"
          }`}
        >
          <Icon nome="sacola" tamanho="lg" />
        </span>
        <p aria-live="polite" className="min-w-0 flex-1 text-sm text-text-muted">
          {vazio ? (
            <>Sua sacola está vazia</>
          ) : (
            <>
              Estimativa · {tipos} {tipos === 1 ? "material" : "materiais"}
              <strong className="block text-xl font-extrabold leading-tight text-graphite">
                <Contador valor={estimativa} formatar={pontos} />
              </strong>
            </>
          )}
        </p>
        <Button
          variante="primario"
          disabled={vazio}
          aria-describedby={vazio ? idMotivo : undefined}
          onClick={onPedir}
          className="shrink-0"
        >
          Pedir coleta
        </Button>
      </div>
    </div>
  );
}
