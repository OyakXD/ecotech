"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { reiniciar } from "@/lib/store";

const FOCO =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue";

// Vive dentro do painel do menu de perfil (que já fecha com Esc, clique ou foco
// fora): o botão abre uma confirmação no próprio painel. `aoReiniciar` deixa o
// menu fechar e devolver o foco depois que os dados voltam ao exemplo.
export function ReiniciarDados({ aoReiniciar }: { aoReiniciar: () => void }) {
  const uid = useId();
  const [confirmando, setConfirmando] = useState(false);
  const gatilho = useRef<HTMLButtonElement>(null);
  const cancelar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirmando) cancelar.current?.focus();
  }, [confirmando]);

  return (
    <div>
      <button
        ref={gatilho}
        type="button"
        aria-expanded={confirmando}
        aria-controls={confirmando ? `${uid}-confirmar-reinicio` : undefined}
        onClick={() => setConfirmando((v) => !v)}
        className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-graphite hover:bg-mint-wash ${FOCO}`}
      >
        <Icon nome="reiniciar" />
        Reiniciar dados de exemplo
      </button>
      {confirmando && (
        <div
          id={`${uid}-confirmar-reinicio`}
          role="group"
          aria-labelledby={`${uid}-confirmar-reinicio-titulo`}
          className="mt-1 rounded-md bg-mint-surface p-3"
        >
          <p id={`${uid}-confirmar-reinicio-titulo`} className="text-sm text-graphite">
            Apagar o que você fez no protótipo e voltar aos dados de exemplo?
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              ref={cancelar}
              variante="secundario"
              className="flex-1 px-3"
              onClick={() => {
                setConfirmando(false);
                gatilho.current?.focus();
              }}
            >
              Cancelar
            </Button>
            <Button
              variante="primario"
              className="flex-1 px-3"
              onClick={() => {
                reiniciar();
                setConfirmando(false);
                aoReiniciar();
              }}
            >
              Reiniciar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
