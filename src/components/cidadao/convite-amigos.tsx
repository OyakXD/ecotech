"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { numero } from "@/lib/format";
import {
  BONUS_INDICACAO,
  TETO_INDICACOES,
  codigoDeConvite,
  resumoDeIndicacoes,
} from "@/lib/indicacao";
import type { Indicacao, Solicitante } from "@/lib/types";

// Seção do início: o convite de quem usa o app. O link só é montado no clique
// (window.location não existe na renderização do servidor).
export function ConviteAmigos({
  solicitante,
  indicacoes,
}: {
  solicitante: Solicitante;
  indicacoes: Indicacao[];
}) {
  const uid = useId();
  const [aviso, setAviso] = useState("");
  const [linkManual, setLinkManual] = useState("");
  const codigo = codigoDeConvite(solicitante);
  const resumo = resumoDeIndicacoes(indicacoes, solicitante.id);
  const recentes = indicacoes.filter((i) => i.porId === solicitante.id).slice(-3).reverse();

  async function compartilhar() {
    const url = `${window.location.origin}/convite/${codigo}`;
    setLinkManual("");
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title: "EcoTech",
          text: "Pequenas atitudes. Grandes transformações. Entre na EcoTech:",
          url,
        });
        return;
      }
    } catch (erro) {
      // Fechar a janela de compartilhar não é falha.
      if (erro instanceof DOMException && erro.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setAviso("Link copiado.");
    } catch {
      setAviso("Não foi possível copiar sozinho. Copie o link abaixo.");
      setLinkManual(url);
    }
  }

  return (
    <section aria-labelledby={`${uid}-convite`} className="flex flex-col gap-3 p-6">
      <h2 id={`${uid}-convite`} className="text-xl font-semibold text-graphite">
        Convide amigos
      </h2>
      <p className="text-base text-text-muted">
        Ganhe {numero(BONUS_INDICACAO)} pts por cada amigo que se cadastrar pelo seu link, até{" "}
        {numero(TETO_INDICACOES)} amigos. Valores de exemplo.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-base text-graphite">
          Seu código: <span className="font-bold tracking-wide text-primary-strong">{codigo}</span>
        </p>
        <Button variante="secundario" onClick={compartilhar}>
          <Icon nome="megafone" />
          Compartilhar
        </Button>
      </div>
      <div role="status" className="text-sm font-semibold text-primary-strong">
        {aviso}
      </div>
      {linkManual && (
        <input
          readOnly
          aria-label="Link do convite"
          value={linkManual}
          onFocus={(e) => e.currentTarget.select()}
          className="h-11 w-full rounded-md border-[1.5px] border-border-soft bg-white px-4 text-base text-graphite focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue"
        />
      )}
      <p className="text-base text-graphite">
        {numero(resumo.pontuaram)} de {numero(TETO_INDICACOES)} amigos com pontos ·{" "}
        <span className="font-semibold tabular-nums">{numero(resumo.pontos)} pts ganhos</span>
      </p>
      {recentes.length === 0 ? (
        <p className="text-base text-text-muted">Quando um amigo se cadastrar, ele aparece aqui.</p>
      ) : (
        <ul className="divide-y divide-border-soft">
          {recentes.map((i) => (
            <li key={i.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <Icon nome="pessoas" className="mt-0.5 shrink-0 text-primary-strong" />
              <div className="min-w-0 flex-1">
                <p className="text-base text-graphite">{i.nome}</p>
                <p className="text-sm text-text-muted">{i.bairro}</p>
              </div>
              <p className="shrink-0 text-base font-semibold tabular-nums text-primary-strong">
                {i.pontos > 0 ? `+${numero(i.pontos)} pts` : "sem pontos"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
