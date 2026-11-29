"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as m from "motion/react-m";
import { Icon } from "@/components/ui/icon";
import { MOLAS } from "@/lib/movimento";
import { itemAtivo, NAV, PERFIS, tipoDeTransicao, type Perfil } from "@/lib/nav";

// Navegação do celular. O fundo do item ativo é um indicador único que viaja
// entre os itens; a posição vem da rota (nunca de estado local), então voltar
// pelo navegador ou entrar por URL já o coloca no lugar certo. `initial={false}`
// evita que ele deslize desde o começo na primeira renderização.
export function BottomNav({ perfil }: { perfil: Perfil }) {
  const pathname = usePathname();
  const itens = NAV[perfil];
  const raiz = PERFIS[perfil].raiz;
  const indice = itens.findIndex((item) => itemAtivo(pathname, item.href, raiz));
  return (
    <nav
      aria-label="Principal"
      style={{ viewTransitionName: "nav-inferior" }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-soft bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="relative mx-auto max-w-md">
        <m.span
          aria-hidden="true"
          initial={false}
          animate={{ x: `${Math.max(indice, 0) * 100}%`, opacity: indice < 0 ? 0 : 1 }}
          transition={MOLAS.entrada}
          style={{ width: `${100 / itens.length}%` }}
          className="absolute inset-y-0 left-0 border-t-[3px] border-primary-strong bg-mint-wash"
        />
        <ul className="relative flex">
          {itens.map((item) => {
            const ativo = itemAtivo(pathname, item.href, raiz);
            return (
              <li key={item.href} className="min-w-0 flex-1">
                <Link
                  href={item.href}
                  aria-current={ativo ? "page" : undefined}
                  transitionTypes={[tipoDeTransicao(pathname, item.href, perfil)]}
                  className={`block text-center text-xs leading-tight focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-tech-blue ${
                    ativo
                      ? "font-semibold text-primary-strong"
                      : "font-medium text-text-muted hover:bg-mint-wash"
                  }`}
                >
                  {/* `whileTap` faria o `motion` tornar este span focável (tabindex 0),
                      duplicando a parada de Tab do link; -1 evita isso. */}
                  <m.span
                    tabIndex={-1}
                    whileTap={{ scale: 0.92 }}
                    transition={MOLAS.toque}
                    className="flex min-h-16 flex-col items-center justify-center gap-1 px-0.5"
                  >
                    <Icon nome={item.icone} />
                    <span className="max-w-full">{item.rotulo}</span>
                  </m.span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
