import { ViewTransition, type ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { EtiquetaExemplo } from "@/components/ui/etiqueta-exemplo";
import type { Perfil } from "@/lib/nav";
import { BottomNav } from "./bottom-nav";
import { PerfilMenu } from "./perfil-menu";
import { SideNav } from "./side-nav";

const FOCO =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue";

// Largura do conteúdo ao lado da navegação lateral (a partir de lg). Abaixo de
// lg os perfis móveis ficam numa coluna de celular. Cada parte da reestruturação
// amplia a largura do seu perfil aqui.
const LARGURA: Record<Perfil, string> = {
  cidadao: "mx-auto max-w-md lg:max-w-5xl",
  comerciante: "mx-auto max-w-md lg:max-w-5xl",
  catador: "mx-auto max-w-md lg:max-w-none",
  prefeitura: "",
};

// Troca de tela na área de conteúdo (a barra e a navegação ficam fora). O sentido
// vem do `transitionTypes` dos links da navegação (`tipoDeTransicao` em
// lib/nav.ts); sem tipo (botão voltar do navegador, troca de perfil) esmaece.
// Sem `key`: remontar o roteador do layout descartaria as telas preservadas
// (cacheComponents). As classes `nav-avancar` e `nav-voltar` estão em globals.css.
const POR_TIPO = {
  "nav-avancar": "nav-avancar",
  "nav-voltar": "nav-voltar",
  default: "auto",
} as const;

export function AppShell({
  perfil,
  children,
}: {
  perfil: Perfil;
  children: ReactNode;
}) {
  const coluna = LARGURA[perfil];
  return (
    <div className="flex min-h-dvh flex-1 flex-col lg:flex-row">
      <a
        href={`#conteudo-${perfil}`}
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary-strong focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white ${FOCO}`}
      >
        Pular para o conteúdo
      </a>
      <SideNav perfil={perfil} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          style={{ viewTransitionName: "barra-topo" }}
          className="sticky top-0 z-40 border-b border-border-soft bg-white/95 backdrop-blur"
        >
          <div
            className={`relative flex h-(--barra-topo) items-center justify-between gap-2 px-4 ${coluna}`}
          >
            <Link
              href="/"
              aria-label="EcoTech: página inicial"
              className={`flex min-h-11 min-w-0 items-center rounded-md lg:invisible ${FOCO}`}
            >
              <Logo variante="horizontal" altura={32} eager />
            </Link>
            <div className="flex items-center gap-2">
              <EtiquetaExemplo />
              <PerfilMenu perfil={perfil} />
            </div>
          </div>
        </header>
        <main
          id={`conteudo-${perfil}`}
          tabIndex={-1}
          className={`w-full flex-1 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 focus:outline-none lg:pb-10 ${coluna}`}
        >
          <ViewTransition update={POR_TIPO} default="none">{children}</ViewTransition>
        </main>
      </div>
      <BottomNav perfil={perfil} />
    </div>
  );
}
