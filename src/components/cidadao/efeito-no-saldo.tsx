import { IlustracaoBeneficio } from "@/components/recompensas/ilustracao-beneficio";
import { numero } from "@/lib/format";
import type { EfeitoDoPedido } from "@/lib/beneficios";

// O que o pedido muda no saldo: para onde ele iria e o que passa a caber nele (ou
// quanto falta para o próximo benefício). Só números que saem do estado.
export function EfeitoNoSaldo({ saldo, efeito }: { saldo: number; efeito: EfeitoDoPedido }) {
  const foco = efeito.alcanca ?? efeito.proximo?.beneficio ?? null;
  const frase = efeito.alcanca
    ? `Você passa a alcançar ${efeito.alcanca.titulo} (${efeito.alcanca.comercio}).`
    : efeito.proximo
      ? `Faltariam ${numero(efeito.proximo.falta)} pts para ${efeito.proximo.beneficio.titulo}.`
      : "Seu saldo já cobriria todos os benefícios.";
  return (
    <section
      aria-label="O que este pedido muda no seu saldo"
      className="revelar flex items-center gap-3 rounded-xl border border-border-soft bg-white p-4 shadow-card"
    >
      <IlustracaoBeneficio categoria={foco?.categoria} className="h-16 w-auto shrink-0" />
      <div className="min-w-0">
        <p className="text-base font-semibold text-graphite">
          Seu saldo iria de {numero(saldo)} para {numero(efeito.saldoDepois)} pts
        </p>
        <p className="text-sm text-text-muted">{frase}</p>
      </div>
    </section>
  );
}
