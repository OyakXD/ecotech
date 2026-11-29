"use client";

import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as PointerReact,
  type ReactNode,
} from "react";
import { Icon } from "@/components/ui/icon";
import {
  alturasVisiveis,
  cicloDoEncaixe,
  escolherEncaixe,
  moverEncaixe,
  type Encaixe,
} from "@/lib/gaveta";

const ROTULO_PUXADOR: Record<Encaixe, string> = {
  recolhida: "Mostrar mais da lista",
  media: "Abrir a lista inteira",
  alta: "Recolher a lista",
};

// Tela do catador: o mapa ocupa tudo e a lista sobe sobre ele como uma gaveta que
// se arrasta (três encaixes). A partir de lg vira um painel ao lado do mapa. O
// puxador também é um botão (toque cicla os encaixes; setas sobem e descem), e
// focar um item da lista abre a gaveta, para o foco nunca ficar escondido.
//
// Conta em px com a gaveta sempre da altura do encaixe "alta" e deslocada para
// baixo; o arrasto mexe direto no estilo (sem render por movimento) e, ao soltar,
// a transição de CSS leva ao encaixe escolhido por `escolherEncaixe`.
export function GavetaSobreMapa({
  mapa,
  sobreOMapa,
  titulo,
  resumo,
  rodape,
  children,
}: {
  // Recebe os px do rodapé cobertos pela gaveta aberta no meio, para o enquadramento.
  mapa: (reservaInferior: number) => ReactNode;
  sobreOMapa?: ReactNode;
  titulo: ReactNode;
  resumo?: ReactNode;
  rodape?: ReactNode;
  children: ReactNode;
}) {
  const uid = useId();
  const contentor = useRef<HTMLDivElement>(null);
  const gaveta = useRef<HTMLElement>(null);
  const cabecalho = useRef<HTMLDivElement>(null);
  const pe = useRef<HTMLDivElement>(null);
  const [encaixe, setEncaixe] = useState<Encaixe>("media");
  const [alturas, setAlturas] = useState<Record<Encaixe, number> | null>(null);
  const arrasto = useRef<{
    inicio: number;
    visivelInicial: number;
    ultimoY: number;
    ultimoT: number;
    velocidade: number;
    moveu: boolean;
  } | null>(null);

  const [alturaRodape, setAlturaRodape] = useState(0);
  const medir = useCallback(() => {
    const c = contentor.current;
    if (!c) return;
    const rodapeH = pe.current?.offsetHeight ?? 0;
    setAlturaRodape(rodapeH);
    setAlturas(alturasVisiveis(c.clientHeight, (cabecalho.current?.offsetHeight ?? 0) + rodapeH));
  }, []);

  useLayoutEffect(() => {
    medir();
    const c = contentor.current;
    if (!c) return;
    const obs = new ResizeObserver(medir);
    obs.observe(c);
    if (pe.current) obs.observe(pe.current);
    if (cabecalho.current) obs.observe(cabecalho.current);
    return () => obs.disconnect();
  }, [medir]);

  // Deslocamento (px) para baixo da gaveta para mostrar `visivel` px dela.
  const deslocamento = (visivel: number) => (alturas ? alturas.alta - visivel : 0);
  const estilo: CSSProperties = alturas
    ? ({
        height: alturas.alta,
        "--gaveta-y": `${deslocamento(alturas[encaixe])}px`,
      } as CSSProperties)
    : ({ height: "88%", "--gaveta-y": "43%" } as CSSProperties);

  function aoPressionar(e: PointerReact<HTMLDivElement>) {
    if (!alturas || (e.target as HTMLElement).closest("[data-nao-arrastar]")) return;
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    arrasto.current = {
      inicio: e.clientY,
      visivelInicial: alturas[encaixe],
      ultimoY: e.clientY,
      ultimoT: e.timeStamp,
      velocidade: 0,
      moveu: false,
    };
    gaveta.current?.style.setProperty("transition", "none");
  }

  function aoMover(e: PointerReact<HTMLDivElement>) {
    const a = arrasto.current;
    if (!a || !alturas) return;
    const dy = a.inicio - e.clientY;
    if (Math.abs(dy) > 6) a.moveu = true;
    const dt = Math.max(1, e.timeStamp - a.ultimoT);
    a.velocidade = ((a.ultimoY - e.clientY) / dt) * 1000;
    a.ultimoY = e.clientY;
    a.ultimoT = e.timeStamp;
    const visivel = Math.min(alturas.alta, Math.max(alturas.recolhida, a.visivelInicial + dy));
    gaveta.current?.style.setProperty("--gaveta-y", `${deslocamento(visivel)}px`);
  }

  function aoSoltar(e: PointerReact<HTMLDivElement>) {
    const a = arrasto.current;
    arrasto.current = null;
    if (!a || !alturas) return;
    gaveta.current?.style.removeProperty("transition");
    if (!a.moveu) return;
    const visivel = Math.min(
      alturas.alta,
      Math.max(alturas.recolhida, a.visivelInicial + (a.inicio - e.clientY)),
    );
    const destino = escolherEncaixe(visivel, a.velocidade, alturas);
    gaveta.current?.style.setProperty("--gaveta-y", `${deslocamento(alturas[destino])}px`);
    setEncaixe(destino);
  }

  function aoTeclar(e: React.KeyboardEvent) {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setEncaixe((a) => moverEncaixe(a, "cima"));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setEncaixe((a) => moverEncaixe(a, "baixo"));
    }
  }

  return (
    <div
      ref={contentor}
      className="relative -mx-4 -mt-6 -mb-[calc(6rem+env(safe-area-inset-bottom))] h-[calc(100dvh-var(--barra-topo)-1px-var(--nav-inferior)-env(safe-area-inset-bottom))] overflow-hidden lg:-mb-10 lg:flex lg:h-[calc(100dvh-var(--barra-topo)-1px)]"
    >
      <div className="absolute inset-0 lg:relative lg:min-w-0 lg:flex-1">
        {mapa(alturas ? alturas.media : 0)}
        {sobreOMapa && (
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex max-w-[calc(100%-4.5rem)] flex-wrap gap-2">
            {sobreOMapa}
          </div>
        )}
      </div>

      <section
        ref={gaveta}
        aria-labelledby={`${uid}-titulo`}
        style={estilo}
        className="absolute inset-x-0 bottom-0 z-20 flex translate-y-(--gaveta-y) flex-col rounded-t-2xl bg-mint-surface shadow-[0_-10px_28px_rgb(32_43_40/0.14)] transition-transform duration-[380ms] ease-(--ease-eco) motion-reduce:transition-none lg:static lg:h-auto! lg:w-[26rem] lg:shrink-0 lg:translate-y-0 lg:rounded-none lg:border-l lg:border-border-soft lg:shadow-none"
      >
        <div
          ref={cabecalho}
          onPointerDown={aoPressionar}
          onPointerMove={aoMover}
          onPointerUp={aoSoltar}
          onPointerCancel={aoSoltar}
          className="flex shrink-0 touch-none flex-col gap-2 px-4 pb-3 pt-2 lg:touch-auto lg:pt-4"
        >
          <button
            type="button"
            data-nao-arrastar
            aria-label={ROTULO_PUXADOR[encaixe]}
            aria-expanded={encaixe !== "recolhida"}
            aria-controls={`${uid}-conteudo`}
            onKeyDown={aoTeclar}
            onClick={() => setEncaixe(cicloDoEncaixe)}
            className="mx-auto -mb-1 flex min-h-11 w-24 touch-none items-center justify-center rounded-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue lg:hidden"
          >
            <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-border-soft" />
            <Icon
              nome="chevron"
              tamanho="sm"
              className={`ml-1 text-text-muted transition-transform duration-200 motion-reduce:transition-none ${
                encaixe === "alta" ? "" : "rotate-180"
              }`}
            />
          </button>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 id={`${uid}-titulo`} className="text-xl font-semibold text-graphite">
              {titulo}
            </h2>
            {resumo}
          </div>
        </div>
        <div
          id={`${uid}-conteudo`}
          onFocusCapture={() => {
            // Foco na lista (não no puxador) abre a gaveta: o foco nunca fica escondido.
            if (!window.matchMedia("(min-width: 1024px)").matches) setEncaixe("alta");
          }}
          style={{ paddingBottom: alturaRodape + 16 }}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4"
        >
          {children}
        </div>
      </section>

      {rodape && (
        <div
          ref={pe}
          className="absolute inset-x-0 bottom-0 z-30 border-t border-border-soft bg-white shadow-raised lg:left-auto lg:w-[26rem] lg:shadow-none"
        >
          {rodape}
        </div>
      )}
    </div>
  );
}
