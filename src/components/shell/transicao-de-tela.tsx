"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";

// Troca de tela na área de conteúdo (a barra e a navegação ficam fora). A chave
// é a rota: ao mudar, o conteúdo velho sai e o novo entra, com o sentido dado
// pelo `transitionTypes` do link (ver `tipoDeTransicao` em lib/nav.ts). Sem tipo
// (botão voltar do navegador, troca de perfil) esmaece, como antes. As classes
// `nav-avancar` e `nav-voltar` estão em globals.css.
const POR_TIPO = {
  "nav-avancar": "nav-avancar",
  "nav-voltar": "nav-voltar",
  default: "auto",
} as const;

export function TransicaoDeTela({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter={POR_TIPO} exit={POR_TIPO} default="none">
      {children}
    </ViewTransition>
  );
}
