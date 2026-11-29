// O item sai da peça e cai na sacola: um hexágono com o glifo do material faz um
// arco da origem até a sacola (650 ms) e some. Só decoração, nunca bloqueia o
// toque; com movimento reduzido não há voo (o contador da sacola já mostra o ganho).
const LARGURA = 40;
const ALTURA = 46;

export function voarParaSacola(glifo: Element | null, sacola: Element | null): void {
  if (!glifo || !sacola) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const svg = glifo.querySelector("svg");
  if (!svg) return;
  const de = glifo.getBoundingClientRect();
  const para = sacola.getBoundingClientRect();
  const x0 = de.left + de.width / 2 - LARGURA / 2;
  const y0 = de.top + de.height / 2 - ALTURA / 2;
  const x1 = para.left + para.width / 2 - LARGURA / 2;
  const y1 = para.top + para.height / 2 - ALTURA / 2;

  const voo = document.createElement("div");
  voo.className = "voo-sacola";
  voo.setAttribute("aria-hidden", "true");
  voo.append(svg.cloneNode(true));
  document.body.append(voo);

  const animacao = voo.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) scale(1.1)`, opacity: 1 },
      {
        transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 70}px) scale(0.95)`,
        opacity: 1,
        offset: 0.45,
      },
      { transform: `translate(${x1}px, ${y1}px) scale(0.35)`, opacity: 0.15 },
    ],
    { duration: 650, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "forwards" },
  );
  const limpar = () => voo.remove();
  animacao.addEventListener("finish", limpar);
  animacao.addEventListener("cancel", limpar);
}
