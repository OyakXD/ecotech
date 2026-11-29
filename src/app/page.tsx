import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { Monolitos } from "@/components/brand/monolitos";
import { Apresentacao } from "@/components/inicio/apresentacao";
import { AvisoExemplo } from "@/components/ui/aviso-exemplo";

export const metadata: Metadata = { title: { absolute: "EcoTech" } };

const PALAVRAS = [
  ["Pequenas", "atitudes."],
  ["Grandes", "transformações."],
] as const;

export default function Home() {
  let i = 0;
  return (
    <>
      <AvisoExemplo />
      {/* A silhueta sobe atrás de tudo; o texto e os perfis ficam por cima dela. */}
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <Monolitos
          subir
          className="absolute inset-x-0 bottom-0 h-44 text-primary opacity-80 lg:h-72"
        />
        <div className="relative z-10 mx-auto grid w-full max-w-md flex-1 content-start gap-8 px-4 pb-24 pt-8 lg:max-w-6xl lg:grid-cols-[1fr_1.1fr] lg:content-center lg:items-center lg:gap-12 lg:pb-32 lg:pt-8">
          <header>
            <Logo variante="horizontal" altura={40} eager />
            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-graphite lg:mt-8 lg:text-5xl xl:text-6xl">
              {PALAVRAS.map((linha, l) => (
                <span key={l} className={`block ${l === 1 ? "text-primary-strong" : ""}`}>
                  {linha.map((palavra) => (
                    <span key={palavra} className="palavra-sobe mr-[0.25em]" style={{ "--i": i++ } as React.CSSProperties}>
                      {palavra}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p className="mt-4 max-w-md text-lg text-graphite lg:mt-6">
              Coleta de recicláveis sob demanda em Quixadá: o morador avisa, o catador vem buscar
              pela melhor rota e a cidade ganha.
            </p>
          </header>
          <main className="flex flex-col gap-4">
            <h2 id="escolha-perfil" className="text-xl font-bold text-graphite">
              Entre por um perfil
            </h2>
            <section aria-labelledby="escolha-perfil">
              <Apresentacao />
            </section>
          </main>
        </div>
      </div>
    </>
  );
}
