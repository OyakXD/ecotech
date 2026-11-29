import { marcaDoParceiro } from "@/lib/marca-parceiro";

// Marca de exemplo do parceiro: monograma num hexágono (o motivo da marca para
// avatares de parceiro). A Prefeitura leva a silhueta dos monólitos no lugar das
// iniciais. Decorativa: o nome do parceiro vem em texto ao lado.
const HEXAGONO = "M50 5 90 27.5v45L50 95 10 72.5v-45Z";

const FUNDO = {
  cheio: "fill-primary-strong stroke-primary-strong",
  grafite: "fill-graphite stroke-graphite",
  contorno: "fill-mint-wash stroke-primary-strong",
} as const;
const TEXTO = {
  cheio: "fill-white",
  grafite: "fill-primary-soft",
  contorno: "fill-primary-strong",
} as const;

export function MarcaParceiro({
  nome,
  className = "size-11",
}: {
  nome: string;
  className?: string;
}) {
  const marca = marcaDoParceiro(nome);
  const variante = marca.institucional ? "cheio" : marca.variante;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className}>
      <path
        d={HEXAGONO}
        strokeWidth="6"
        strokeLinejoin="round"
        paintOrder="stroke"
        className={FUNDO[variante]}
      />
      {marca.institucional ? (
        <g className="fill-primary-soft">
          <path opacity="0.55" d="M24 70C24 54 32 40 45 40S60 54 58 70Z" />
          <path d="M44 70c0-12 7-24 17-24s16 10 15 24Z" />
          <path d="M24 70h52v4H24Z" />
        </g>
      ) : (
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="34"
          fontWeight="800"
          letterSpacing="-1"
          className={TEXTO[variante]}
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {marca.iniciais}
        </text>
      )}
    </svg>
  );
}
