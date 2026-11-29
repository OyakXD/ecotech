import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Monolitos } from "@/components/brand/monolitos";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página não encontrada" };

// A rota se desenha e para antes de chegar ao pino: esse caminho não leva a lugar
// nenhum. Só CSS (ver .rota-quebrada e .pino-404 em globals.css).
function CaminhoQuebrado() {
  return (
    <svg viewBox="0 0 320 120" aria-hidden="true" focusable="false" className="h-auto w-full max-w-sm">
      <path
        d="M14 104C62 104 70 62 120 66S190 98 214 72"
        pathLength="1"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        className="rota-quebrada stroke-tech-blue"
      />
      <path
        d="M222 66 248 54"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="1 9"
        className="stroke-border-soft"
      />
      <circle cx="14" cy="104" r="6" className="fill-tech-blue" />
      <g className="pino-404">
        <path
          d="M268 26l20 11.5v23L268 72l-20-11.5v-23Z"
          strokeWidth="5"
          strokeLinejoin="round"
          className="fill-primary-strong stroke-white"
        />
        <path d="M268 62c-8 0-11-7-11-14 7 0 11 6 11 14Z" className="fill-primary-soft" />
        <path d="M268 62c7 0 10-6 10-12-7 0-10 5-10 12Z" className="fill-white" />
      </g>
    </svg>
  );
}

export default function NaoEncontrada() {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <Monolitos subir className="absolute inset-x-0 bottom-0 h-32 text-primary opacity-80 lg:h-48" />
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 px-4 pb-28 pt-10 text-center">
        <Link
          href="/"
          aria-label="EcoTech: página inicial"
          className="flex min-h-11 items-center rounded-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue"
        >
          <Logo variante="horizontal" altura={40} eager />
        </Link>
        <CaminhoQuebrado />
        <h1 className="text-3xl font-extrabold tracking-tight text-graphite">
          Página não encontrada
        </h1>
        <p className="text-base text-graphite">
          Esse caminho não leva a lugar nenhum: o endereço não existe no EcoTech ou a página
          mudou. Volte ao início e escolha um perfil para continuar.
        </p>
        <ButtonLink href="/" variante="primario" grande>
          Voltar ao início
        </ButtonLink>
      </main>
    </div>
  );
}
