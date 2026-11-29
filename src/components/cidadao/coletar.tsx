"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { efeitoDoPedido } from "@/lib/beneficios";
import { hora } from "@/lib/format";
import { PERFIS } from "@/lib/nav";
import { pontosDoPedido } from "@/lib/coleta";
import { novoId, useDispatch, useEstado } from "@/lib/store";
import type { ItemPedido, MaterialId, Pedido } from "@/lib/types";
import { SemSolicitante, useSolicitante, type PerfilMovel } from "./compartilhado";
import { EfeitoNoSaldo } from "./efeito-no-saldo";
import { PecaMaterial } from "./peca-material";
import { PedidoEnviado } from "./pedido-enviado";
import { Sacola } from "./sacola";
import { voarParaSacola } from "./voo-para-sacola";

const JANELAS = ["Manhã", "Tarde", "Noite"] as const;
type Janela = (typeof JANELAS)[number];

export function Coletar({ perfil }: { perfil: PerfilMovel }) {
  const estado = useEstado();
  const uid = useId();
  const dispatch = useDispatch();
  const solicitante = useSolicitante(perfil);
  const raiz = PERFIS[perfil].raiz;
  const comercio = perfil === "comerciante";

  const [quantidades, setQuantidades] = useState<Partial<Record<MaterialId, number>>>({});
  const [janela, setJanela] = useState<Janela>("Manhã");
  const [enviado, setEnviado] = useState<{ pedido: Pedido; estimativa: number } | null>(null);
  const enviando = useRef(false);
  const sacola = useRef<HTMLSpanElement>(null);

  // Com cacheComponents o Next mantém esta tela viva (escondida) ao navegar;
  // a limpeza roda quando ela é escondida, então a volta mostra o formulário
  // limpo (sem a confirmação antiga nem foco puxado para ela).
  useLayoutEffect(
    () => () => {
      setEnviado(null);
      setQuantidades({});
      setJanela("Manhã");
      enviando.current = false;
    },
    [],
  );

  if (!solicitante) return <SemSolicitante />;

  const itens: ItemPedido[] = estado.materiais
    .filter((m) => (quantidades[m.id] ?? 0) > 0)
    .map((m) => ({ materialId: m.id, quantidade: quantidades[m.id] ?? 0 }));
  const estimativa = pontosDoPedido(itens, estado.materiais, estado.destaque);
  const vazio = itens.length === 0;
  const efeito = efeitoDoPedido(estado.beneficios, solicitante.tipo, solicitante.saldo, estimativa);

  function pedir() {
    if (!solicitante || vazio || enviando.current) return;
    enviando.current = true;
    const pedido: Pedido = {
      id: novoId("p"),
      solicitanteId: solicitante.id,
      itens,
      endereco: solicitante.endereco,
      bairro: solicitante.bairro,
      ponto: solicitante.ponto,
      janela,
      status: "aguardando",
      criadoEm: hora(new Date()),
    };
    dispatch({ type: "solicitar", pedido });
    setEnviado({ pedido, estimativa });
  }

  function novoPedido() {
    enviando.current = false;
    setQuantidades({});
    setEnviado(null);
  }

  if (enviado) {
    return (
      <PedidoEnviado
        pedido={enviado.pedido}
        estimativa={enviado.estimativa}
        raiz={raiz}
        onNovoPedido={novoPedido}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-24 lg:mx-auto lg:w-full lg:max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-graphite">Pedir coleta</h1>
        <p className="mt-1 text-base text-text-muted">
          {comercio
            ? "Toque nas peças do material do seu comércio e escolha quando o catador pode retirar."
            : "Toque nas peças do que você tem para reciclar e escolha quando o catador pode retirar."}
        </p>
      </div>

      <section aria-labelledby={`${uid}-materiais`} className="flex flex-col gap-3">
        <h2 id={`${uid}-materiais`} className="text-xl font-semibold text-graphite">
          O que você tem
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {estado.materiais.map((m) => (
            <li key={m.id}>
              <PecaMaterial
                material={m}
                quantidade={quantidades[m.id] ?? 0}
                destaque={m.id === estado.destaque.materialId}
                porUnidade={pontosDoPedido(
                  [{ materialId: m.id, quantidade: 1 }],
                  estado.materiais,
                  estado.destaque,
                )}
                onMudar={(valor, glifo) => {
                  const subiu = valor > (quantidades[m.id] ?? 0);
                  setQuantidades((atual) => ({ ...atual, [m.id]: Math.max(0, valor) }));
                  if (subiu) voarParaSacola(glifo, sacola.current);
                }}
              />
            </li>
          ))}
        </ul>
      </section>

      {!vazio && (
        <EfeitoNoSaldo
          key={efeito.alcanca?.id ?? "sem"}
          saldo={solicitante.saldo}
          efeito={efeito}
        />
      )}

      <Card as="section" aria-labelledby={`${uid}-retirada`} className="flex flex-col gap-4">
        <h2 id={`${uid}-retirada`} className="text-xl font-semibold text-graphite">
          Retirada
        </h2>
        <p className="flex items-start gap-2 text-base text-graphite">
          <Icon nome="pino" className="mt-0.5 text-primary-strong" />
          <span>
            {solicitante.endereco}
            <br />
            <span className="text-text-muted">{solicitante.bairro}, Quixadá</span>
            <br />
            <span className="text-sm text-text-muted">
              Endereço de exemplo, preenchido pelo protótipo.
            </span>
          </span>
        </p>
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-base font-semibold text-graphite">Janela de retirada</legend>
          <div className="grid grid-cols-3 gap-2">
            {JANELAS.map((j) => {
              const marcada = janela === j;
              return (
                <label
                  key={j}
                  className={`flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-md border-[1.5px] px-2 text-base font-semibold transition-colors duration-200 motion-reduce:transition-none has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tech-blue ${
                    marcada
                      ? "border-primary-strong bg-mint-wash text-primary-strong"
                      : "border-border-soft bg-white text-graphite"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${uid}-janela`}
                    value={j}
                    checked={marcada}
                    onChange={() => setJanela(j)}
                    className="sr-only"
                  />
                  {marcada && <Icon nome="check" tamanho="sm" />}
                  {j}
                </label>
              );
            })}
          </div>
        </fieldset>
      </Card>

      <p className="text-sm text-text-muted">
        Os pontos finais saem na coleta. Valores de exemplo.
      </p>
      <p id={`${uid}-motivo-pedir`} className="sr-only">
        Toque em pelo menos um material para pedir a coleta.
      </p>

      <Sacola
        tipos={itens.length}
        estimativa={estimativa}
        vazio={vazio}
        idMotivo={`${uid}-motivo-pedir`}
        sacolaRef={sacola}
        onPedir={pedir}
      />
    </div>
  );
}
