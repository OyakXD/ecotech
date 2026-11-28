"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

// Recursos de animação (`domAnimation`: sem layout nem arrastar) carregados
// depois da hidratação, para não pesar no JS inicial. `strict` obriga o uso de
// `m.*` em vez de `motion.*`. Com "reduzir movimento" no sistema a biblioteca
// tira as animações de transformação e mantém as de opacidade e cor.
const carregarRecursos = () => import("./recursos").then((r) => r.default);

export function ProvedorMovimento({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={carregarRecursos} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
