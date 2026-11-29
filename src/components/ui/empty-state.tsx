import type { ReactNode } from "react";
import { Monolitos } from "@/components/brand/monolitos";
import { Icon, type IconeNome } from "./icon";

type EmptyStateProps = {
  icone: IconeNome;
  titulo: string;
  texto: string;
  acao?: ReactNode;
};

// Estado vazio com a silhueta dos monólitos de Quixadá e o ícone do assunto
// pousado nela, no lugar do ícone solto em círculo.
export function EmptyState({ icone, titulo, texto, acao }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      <div className="relative h-28 w-48" aria-hidden="true">
        <div className="silhueta-suave absolute inset-0 overflow-hidden">
          <Monolitos subir className="absolute inset-x-0 bottom-0 h-20 text-primary-soft" />
        </div>
        <span className="revelar absolute left-1/2 top-0 -translate-x-1/2 drop-shadow-sm">
          <span className="grid size-14 place-items-center bg-mint-wash text-primary-strong [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]">
            <Icon nome={icone} tamanho="xl" />
          </span>
        </span>
      </div>
      <h2 className="text-xl font-semibold text-graphite">{titulo}</h2>
      <p className="max-w-prose text-base text-text-muted">{texto}</p>
      {acao ? <div className="mt-2">{acao}</div> : null}
    </div>
  );
}
