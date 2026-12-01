import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { Monolitos } from "@/components/brand/monolitos";
import { CadastroConvite } from "@/components/convite/cadastro-convite";
import { AvisoExemplo } from "@/components/ui/aviso-exemplo";
import { ESTADO_INICIAL } from "@/data/seed";
import { codigoDeConvite } from "@/lib/indicacao";

export const metadata: Metadata = { title: "Convite" };

// Os convites do protótipo são os dos solicitantes de exemplo. Um código fora
// da lista continua abrindo a página: quem decide se vale é o estado, no cliente.
export function generateStaticParams() {
  return ESTADO_INICIAL.solicitantes.map((s) => ({ codigo: codigoDeConvite(s) }));
}

export default async function Page({ params }: PageProps<"/convite/[codigo]">) {
  const { codigo } = await params;
  return (
    <>
      <AvisoExemplo />
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <Monolitos
          subir
          className="absolute inset-x-0 bottom-0 h-44 text-primary opacity-80 lg:h-72"
        />
        <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pb-24 pt-8">
          <Logo variante="horizontal" altura={40} eager />
          <CadastroConvite codigo={decodeURIComponent(codigo)} />
        </main>
      </div>
    </>
  );
}
