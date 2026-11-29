import type { ReactNode } from "react";
import type { CategoriaBeneficio } from "@/lib/types";

// Ilustração do presente de cada benefício. Desenho próprio, no mesmo traço da
// marca: um palco hexagonal branco e o objeto em tons de verde (primary-strong,
// primary, primary-soft), grafite nos detalhes e branco nos recortes. Só classes
// de token, sem hex. Decorativa: o nome do benefício vem em texto ao lado.
// Grade 160 x 120; o objeto cabe em ~76 x 76 no centro.
const OBJETO: Record<CategoriaBeneficio, ReactNode> = {
  mercado: (
    <>
      <path d="M62 44V37a18 18 0 0 1 36 0v7" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-graphite" />
      <circle cx="64" cy="42" r="8" className="fill-primary" />
      <circle cx="96" cy="40" r="9" className="fill-primary-soft" />
      <path d="M48 46h64l-5 50a5 5 0 0 1-5 4H58a5 5 0 0 1-5-4Z" className="fill-primary-strong" />
      <path d="M80 62c-11 0-15 9-15 18 9 0 15-7 15-18Z" className="fill-primary-soft" />
      <path d="M80 62c11 0 15 9 15 18-9 0-15-7-15-18Z" className="fill-primary" />
    </>
  ),
  refeicao: (
    <>
      <circle cx="82" cy="62" r="34" className="fill-primary-soft" />
      <circle cx="82" cy="62" r="25" className="fill-white" />
      <path d="M82 70c-12 0-17-9-17-19 10 0 17 8 17 19Z" className="fill-primary" />
      <path d="M82 70c12 0 17-9 17-19-10 0-17 8-17 19Z" className="fill-primary-strong" />
      <path d="M40 40v16a5 5 0 0 0 10 0V40M45 56v30" fill="none" strokeWidth="3.5" strokeLinecap="round" className="stroke-graphite" />
      <path d="M122 40c-6 6-8 14-8 22h8v24" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-graphite" />
    </>
  ),
  roupa: (
    <>
      <path d="M80 34v-6a5 5 0 1 1 5 5" fill="none" strokeWidth="3.5" strokeLinecap="round" className="stroke-graphite" />
      <path d="M80 34 44 54h72Z" fill="none" strokeWidth="3.5" strokeLinejoin="round" className="stroke-graphite" />
      <path d="M58 52l14-8c2 6 7 9 8 9s6-3 8-9l14 8 9 14-10 6-6-6v36H62V66l-6 6-10-6Z" className="fill-primary-strong" />
      <path d="M72 44c2 6 7 9 8 9s6-3 8-9" fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-primary-soft" />
      <rect x="86" y="72" width="12" height="12" rx="2" className="fill-primary-soft" />
    </>
  ),
  papelaria: (
    <>
      <rect x="50" y="26" width="56" height="72" rx="6" className="fill-primary-strong" />
      {[38, 50, 62, 74, 86].map((y) => (
        <circle key={y} cx="50" cy={y} r="3.5" className="fill-white" />
      ))}
      <rect x="64" y="40" width="34" height="22" rx="3" className="fill-white" />
      <rect x="70" y="47" width="22" height="3" rx="1.5" className="fill-primary" />
      <rect x="70" y="53" width="14" height="3" rx="1.5" className="fill-primary-soft" />
      <rect x="64" y="72" width="30" height="3" rx="1.5" className="fill-primary-soft" />
      <rect x="64" y="80" width="22" height="3" rx="1.5" className="fill-primary-soft" />
      <g transform="rotate(24 112 74)">
        <rect x="107" y="40" width="10" height="46" rx="2" className="fill-primary" />
        <path d="M107 86h10l-5 12Z" className="fill-primary-soft" />
        <path d="M110 93h4l-2 5Z" className="fill-graphite" />
      </g>
    </>
  ),
  cinema: (
    <g transform="rotate(-8 80 62)">
      <path d="M38 40h84v15a6 6 0 0 0 0 12v15H38V67a6 6 0 0 0 0-12Z" className="fill-primary-strong" />
      <path d="M102 42v40" fill="none" strokeWidth="2.5" strokeDasharray="4 4" className="stroke-primary-soft" />
      <path d="M68 49l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8.1L68 67.4l-7.2 3.9 1.4-8.1-5.9-5.7 8.1-1.1Z" className="fill-primary-soft" />
      <rect x="84" y="52" width="12" height="3" rx="1.5" className="fill-white" />
      <rect x="84" y="60" width="9" height="3" rx="1.5" className="fill-primary-soft" />
      <rect x="108" y="50" width="5" height="22" rx="2" className="fill-white" />
    </g>
  ),
  transporte: (
    <>
      <rect x="42" y="34" width="76" height="52" rx="12" className="fill-primary-strong" />
      <rect x="50" y="42" width="18" height="16" rx="3" className="fill-white" />
      <rect x="71" y="42" width="18" height="16" rx="3" className="fill-white" />
      <rect x="92" y="42" width="18" height="16" rx="3" className="fill-white" />
      <rect x="42" y="64" width="76" height="7" className="fill-primary-soft" />
      <circle cx="53" cy="77" r="3" className="fill-primary-soft" />
      <circle cx="107" cy="77" r="3" className="fill-primary-soft" />
      <circle cx="60" cy="88" r="8" className="fill-graphite" />
      <circle cx="100" cy="88" r="8" className="fill-graphite" />
      <circle cx="60" cy="88" r="3" className="fill-white" />
      <circle cx="100" cy="88" r="3" className="fill-white" />
    </>
  ),
  academia: (
    <>
      <rect x="50" y="57" width="60" height="6" rx="3" className="fill-graphite" />
      <rect x="36" y="46" width="9" height="28" rx="3" className="fill-primary" />
      <rect x="44" y="36" width="13" height="48" rx="4" className="fill-primary-strong" />
      <rect x="103" y="36" width="13" height="48" rx="4" className="fill-primary-strong" />
      <rect x="115" y="46" width="9" height="28" rx="3" className="fill-primary" />
      <rect x="48" y="42" width="3" height="20" rx="1.5" className="fill-primary-soft" />
      <rect x="107" y="42" width="3" height="20" rx="1.5" className="fill-primary-soft" />
    </>
  ),
  plantas: (
    <>
      <path d="M80 72V46" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-graphite" />
      <path d="M80 56c-15 0-23-9-23-21 15 0 23 9 23 21Z" className="fill-primary" />
      <path d="M80 48c13 0 21-7 21-19-13 0-21 7-21 19Z" className="fill-primary-soft" />
      <path d="M80 36c-6-3-8-9-6-15 6 3 8 9 6 15Z" className="fill-primary-strong" />
      <path d="M52 72h56l-6 28a4 4 0 0 1-4 3H62a4 4 0 0 1-4-3Z" className="fill-primary-strong" />
      <rect x="49" y="68" width="62" height="9" rx="3" className="fill-primary" />
      <rect x="64" y="84" width="32" height="3" rx="1.5" className="fill-primary-soft" />
    </>
  ),
  vale: (
    <>
      <rect x="40" y="42" width="80" height="52" rx="8" className="fill-primary-strong" />
      <rect x="40" y="52" width="80" height="10" className="fill-primary-soft" />
      <path d="M58 71l7 4v8l-7 4-7-4v-8Z" className="fill-white" />
      <rect x="76" y="74" width="34" height="3" rx="1.5" className="fill-primary-soft" />
      <rect x="76" y="82" width="22" height="3" rx="1.5" className="fill-primary" />
      <path d="M80 42c-8-14-22-8-16 0Zm0 0c8-14 22-8 16 0Z" className="fill-primary" />
      <circle cx="80" cy="42" r="4" className="fill-primary-soft" />
    </>
  ),
  publicidade: (
    <>
      <path d="M44 54l44-22v58L44 68Z" className="fill-primary-strong" />
      <rect x="36" y="52" width="14" height="18" rx="4" className="fill-primary" />
      <rect x="52" y="70" width="12" height="24" rx="3" className="fill-graphite" />
      <path d="M88 32l6-3v66l-6-3Z" className="fill-primary-soft" />
      <path d="M104 48c8 6 8 18 0 24" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-primary-soft" />
      <path d="M114 38c14 10 14 34 0 44" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-primary" />
    </>
  ),
  certificado: (
    <>
      <rect x="40" y="34" width="80" height="54" rx="5" className="fill-white stroke-primary-strong" strokeWidth="3.5" />
      <rect x="52" y="46" width="36" height="4" rx="2" className="fill-primary-strong" />
      <rect x="52" y="56" width="52" height="3" rx="1.5" className="fill-primary-soft" />
      <rect x="52" y="64" width="44" height="3" rx="1.5" className="fill-primary-soft" />
      <path d="M96 90l-4 16 10-5 10 5-4-16Z" className="fill-primary" />
      <circle cx="102" cy="82" r="13" className="fill-primary-strong" />
      <path d="M102 74c-6 0-8 5-8 9 5 0 8-4 8-9Zm0 0c6 0 8 5 8 9-5 0-8-4-8-9Z" className="fill-primary-soft" />
    </>
  ),
  selo: (
    <>
      <path d="M62 80l-8 24 14-6 10 8 4-24Zm36 0 8 24-14-6-10 8-4-24Z" className="fill-primary" />
      <path d="M80 26l28 16v32L80 90 52 74V42Z" strokeWidth="8" strokeLinejoin="round" className="fill-primary-strong stroke-primary-strong" />
      <path d="M80 38l17 10v20L80 78 63 68V48Z" strokeWidth="4" strokeLinejoin="round" className="fill-primary-soft stroke-primary-soft" />
      <path d="M80 70c-11 0-16-9-16-19 10 0 16 8 16 19Z" className="fill-primary-strong" />
      <path d="M80 70c9 0 13-8 13-16-9 0-13 7-13 16Z" className="fill-primary" />
    </>
  ),
  cupons: (
    <>
      <rect x="38" y="40" width="84" height="48" rx="7" fill="none" strokeWidth="3.5" strokeDasharray="7 5" className="stroke-primary-strong" />
      <rect x="86" y="46" width="30" height="36" rx="3" className="fill-primary-soft" />
      <circle cx="58" cy="56" r="6" className="fill-primary-strong" />
      <circle cx="76" cy="72" r="6" className="fill-primary-strong" />
      <path d="M78 52 56 76" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-primary" />
      <rect x="92" y="56" width="18" height="3" rx="1.5" className="fill-primary-strong" />
      <rect x="92" y="64" width="12" height="3" rx="1.5" className="fill-primary" />
    </>
  ),
  ranking: (
    <>
      <path d="M80 18l4.5 9.3 10.2 1.4-7.4 7.2 1.8 10.2L80 41.2l-9.1 4.9 1.8-10.2-7.4-7.2 10.2-1.4Z" className="fill-primary" />
      <rect x="46" y="64" width="22" height="36" rx="3" className="fill-primary" />
      <rect x="69" y="50" width="22" height="50" rx="3" className="fill-primary-strong" />
      <rect x="92" y="74" width="22" height="26" rx="3" className="fill-primary-soft" />
      <rect x="53" y="74" width="8" height="3" rx="1.5" className="fill-white" />
      <rect x="76" y="60" width="8" height="3" rx="1.5" className="fill-white" />
      <rect x="99" y="84" width="8" height="3" rx="1.5" className="fill-primary-strong" />
    </>
  ),
  taxa: (
    <>
      <path d="M52 28h38l18 18v50a5 5 0 0 1-5 5H52a5 5 0 0 1-5-5V33a5 5 0 0 1 5-5Z" className="fill-primary-strong" />
      <path d="M90 28v14a4 4 0 0 0 4 4h14Z" className="fill-primary-soft" />
      <circle cx="64" cy="62" r="6" fill="none" strokeWidth="3.5" className="stroke-white" />
      <circle cx="90" cy="86" r="6" fill="none" strokeWidth="3.5" className="stroke-white" />
      <path d="M92 58 62 90" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-primary-soft" />
      <rect x="58" y="40" width="22" height="3" rx="1.5" className="fill-primary-soft" />
    </>
  ),
  presente: (
    <>
      <rect x="46" y="56" width="68" height="44" rx="4" className="fill-primary-strong" />
      <rect x="42" y="44" width="76" height="16" rx="4" className="fill-primary" />
      <rect x="75" y="44" width="10" height="56" className="fill-primary-soft" />
      <path d="M80 44c-4-16-24-14-22-6 2 6 14 6 22 6Zm0 0c4-16 24-14 22-6-2 6-14 6-22 6Z" className="fill-primary-soft" />
      <circle cx="80" cy="44" r="4" className="fill-primary" />
    </>
  ),
};

export function IlustracaoBeneficio({
  categoria = "presente",
  className = "",
}: {
  categoria?: CategoriaBeneficio;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 160 120"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M80 8l45 26v52L80 112 35 86V34Z"
        strokeWidth="8"
        strokeLinejoin="round"
        className="fill-white stroke-white"
      />
      {OBJETO[categoria]}
    </svg>
  );
}
