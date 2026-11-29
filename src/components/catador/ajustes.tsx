"use client";

import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { ICONE_DO_MATERIAL, Icon } from "@/components/ui/icon";
import {
  filtrarParaCatador,
  MAX_PARADAS,
  preferenciasDoCatador,
  RAIOS_M,
  vagasRestantes,
} from "@/lib/catador";
import { definirCatadorAtivo, useCatadorAtivoId } from "@/lib/catador-ativo";
import { hora, numero } from "@/lib/format";
import { novoId, obterEstado, useDispatch, useEstado } from "@/lib/store";
import { JANELAS, type Janela, type MaterialId, type PreferenciasCatador } from "@/lib/types";
import { SemCatador, useCatador } from "./compartilhado";

const FOCO =
  "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tech-blue";

function Secao({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3 p-6">
      <h2 id={id} className="text-xl font-semibold text-graphite">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

const rotuloRaio = (r: number | null) =>
  r === null ? "Sem limite" : r < 1000 ? `${numero(r)} m` : `${numero(r / 1000)} km`;

export function Ajustes() {
  const estado = useEstado();
  const uid = useId();
  const dispatch = useDispatch();
  const catador = useCatador();
  const ativoId = useCatadorAtivoId();
  const [aviso, setAviso] = useState<string | null>(null);
  const [teste, setTeste] = useState<string | null>(null);

  if (!catador) return <SemCatador />;

  const prefs = preferenciasDoCatador(catador, estado.materiais);
  const aguardando = estado.pedidos.filter((p) => p.status === "aguardando");
  const { visiveis, ocultos } = filtrarParaCatador(aguardando, catador, estado.materiais);
  const vagas = vagasRestantes(estado.pedidos, catador);

  function salvar(mudanca: Partial<PreferenciasCatador>, mensagem: string) {
    if (!catador) return;
    dispatch({
      type: "ajustar-preferencias",
      catadorId: catador.id,
      preferencias: { ...prefs, ...mudanca },
    });
    setAviso(mensagem);
  }

  function alternarMaterial(id: MaterialId) {
    const materiais = prefs.materiais.includes(id)
      ? prefs.materiais.filter((m) => m !== id)
      : [...prefs.materiais, id];
    salvar({ materiais }, "Materiais salvos.");
  }

  function alternarJanela(j: Janela) {
    const janelas = prefs.janelas.includes(j)
      ? prefs.janelas.filter((x) => x !== j)
      : [...prefs.janelas, j];
    salvar({ janelas }, "Janelas salvas.");
  }

  // ---- Modo de teste: situações que um teste com pessoas pode provocar ----
  function outroPegaPedido() {
    const atual = obterEstado();
    const outro = atual.catadores.find(
      (c) => c.id !== ativoId && vagasRestantes(atual.pedidos, c) > 0,
    );
    // Prefere um pedido que o catador atual vê, para o sumiço ser notado.
    const livres = atual.pedidos.filter((p) => p.status === "aguardando");
    const alvo = livres.find((p) => visiveis.some((v) => v.id === p.id)) ?? livres[0];
    if (!outro || !alvo) {
      setTeste("Não há outro catador com vaga ou nenhum pedido aguardando para pegar.");
      return;
    }
    dispatch({ type: "aceitar", ids: [alvo.id], catadorId: outro.id });
    const feito = obterEstado().pedidos.find((p) => p.id === alvo.id)?.catadorId === outro.id;
    setTeste(
      feito
        ? `${outro.nome} aceitou o pedido em ${alvo.endereco}. Volte a Pedidos: ele sumiu da lista.`
        : `${outro.nome} não conseguiu aceitar (disponibilidade ou limite de paradas).`,
    );
  }

  function solicitanteCancela() {
    const atual = obterEstado();
    const parada = atual.pedidos.find((p) => p.status === "aceito" && p.catadorId === ativoId);
    if (!parada) {
      setTeste("Você não tem parada aceita para cancelar. Aceite um pedido em Pedidos primeiro.");
      return;
    }
    dispatch({ type: "cancelar-em-rota", id: parada.id, em: hora(new Date()) });
    setTeste(`Quem pediu cancelou a parada em ${parada.endereco}. Veja o aviso em Rota.`);
  }

  function criarPedidoDeTeste() {
    const atual = obterEstado();
    const quem = atual.solicitantes.find((s) => s.tipo === "cidadao");
    if (!quem) {
      setTeste("Não há cidadão de exemplo para fazer o pedido.");
      return;
    }
    dispatch({
      type: "solicitar",
      pedido: {
        id: novoId("p"),
        solicitanteId: quem.id,
        itens: [{ materialId: "pet", quantidade: 2 }],
        endereco: quem.endereco,
        bairro: quem.bairro,
        ponto: quem.ponto,
        janela: "Manhã",
        status: "aguardando",
        criadoEm: hora(new Date()),
      },
    });
    setTeste(`Pedido de teste criado para ${quem.nome} (2 kg de PET, manhã).`);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 lg:pt-2">
      <div>
        <h1 className="text-2xl font-bold text-graphite">Ajustes</h1>
        <p className="mt-1 text-base text-text-muted">
          Escolha como você trabalha. A lista de pedidos respeita tudo isto. Valores de exemplo.
        </p>
      </div>

      <p
        aria-live="polite"
        className="flex items-start gap-2 rounded-lg bg-mint-wash p-4 text-base text-graphite"
      >
        <Icon nome="pino" className="mt-0.5 shrink-0 text-primary-strong" />
        {prefs.disponivel
          ? `Com estes ajustes você vê ${numero(visiveis.length)} de ${numero(aguardando.length)} ${
              aguardando.length === 1 ? "pedido aguardando" : "pedidos aguardando"
            } e ainda tem ${numero(vagas)} ${vagas === 1 ? "vaga" : "vagas"} na rota.`
          : "Você está indisponível: não consegue aceitar pedidos até voltar."}
      </p>

      <div className="divide-y divide-border-soft rounded-lg border border-border-soft bg-white shadow-card">
        <Secao id={`${uid}-disp`} titulo="Disponibilidade">
          <button
            type="button"
            role="switch"
            aria-checked={prefs.disponivel}
            aria-labelledby={`${uid}-disp-rotulo`}
            onClick={() =>
              salvar(
                { disponivel: !prefs.disponivel },
                prefs.disponivel ? "Você ficou indisponível." : "Você está disponível.",
              )
            }
            className="flex min-h-11 items-center justify-between gap-4 rounded-md text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue"
          >
            <span id={`${uid}-disp-rotulo`} className="text-base text-graphite">
              {prefs.disponivel ? "Disponível para aceitar pedidos" : "Indisponível agora"}
            </span>
            <span
              aria-hidden="true"
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none ${
                prefs.disponivel ? "bg-primary-strong" : "bg-border-soft"
              }`}
            >
              <span
                className={`absolute top-0.5 size-6 rounded-full bg-white shadow-card transition-[left] duration-200 motion-reduce:transition-none ${
                  prefs.disponivel ? "left-[22px]" : "left-0.5"
                }`}
              />
            </span>
          </button>
        </Secao>

        <Secao id={`${uid}-mat`} titulo="Materiais que você leva">
          <p className="-mt-1 text-sm text-text-muted">
            Um pedido só aparece se todos os materiais dele estiverem marcados.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {estado.materiais.map((m) => (
              <li key={m.id}>
                <label
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] px-3 ${FOCO} ${
                    prefs.materiais.includes(m.id)
                      ? "border-primary-strong bg-mint-wash"
                      : "border-border-soft bg-white"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={prefs.materiais.includes(m.id)}
                    onChange={() => alternarMaterial(m.id)}
                    className="size-5 accent-primary-strong"
                  />
                  <span aria-hidden="true" className="text-primary-strong">
                    <Icon nome={ICONE_DO_MATERIAL[m.id]} />
                  </span>
                  <span className="text-base font-semibold text-graphite">{m.nome}</span>
                </label>
              </li>
            ))}
          </ul>
        </Secao>

        <Secao id={`${uid}-raio`} titulo="Distância máxima">
          <p className="-mt-1 text-sm text-text-muted">A partir de onde você está agora.</p>
          <div
            role="radiogroup"
            aria-labelledby={`${uid}-raio`}
            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {[...RAIOS_M, null].map((r) => {
              const marcado = prefs.raioM === r;
              return (
                <label
                  key={String(r)}
                  className={`flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-md border-[1.5px] px-2 text-base font-semibold ${FOCO} ${
                    marcado
                      ? "border-primary-strong bg-mint-wash text-primary-strong"
                      : "border-border-soft bg-white text-graphite"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${uid}-raio`}
                    checked={marcado}
                    onChange={() => salvar({ raioM: r }, "Distância salva.")}
                    className="sr-only"
                  />
                  {marcado && <Icon nome="check" tamanho="sm" />}
                  {rotuloRaio(r)}
                </label>
              );
            })}
          </div>
        </Secao>

        <Secao id={`${uid}-jan`} titulo="Janelas em que você trabalha">
          <div className="grid grid-cols-3 gap-2">
            {JANELAS.map((j) => {
              const marcado = prefs.janelas.includes(j);
              return (
                <label
                  key={j}
                  className={`flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-md border-[1.5px] px-2 text-base font-semibold ${FOCO} ${
                    marcado
                      ? "border-primary-strong bg-mint-wash text-primary-strong"
                      : "border-border-soft bg-white text-graphite"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={marcado}
                    onChange={() => alternarJanela(j)}
                    className="sr-only"
                  />
                  {marcado && <Icon nome="check" tamanho="sm" />}
                  {j}
                </label>
              );
            })}
          </div>
        </Secao>

        <Secao id={`${uid}-par`} titulo="Máximo de paradas na rota">
          <div role="group" aria-labelledby={`${uid}-par`} className="flex items-center gap-3">
            <Button
              variante="secundario"
              aria-label="Diminuir máximo de paradas"
              aria-disabled={prefs.maxParadas <= 1 || undefined}
              onClick={() =>
                prefs.maxParadas > 1 &&
                salvar({ maxParadas: prefs.maxParadas - 1 }, "Máximo de paradas salvo.")
              }
              className="size-11 px-0"
            >
              <Icon nome="menos" />
            </Button>
            <span
              aria-live="polite"
              className="min-w-16 text-center text-3xl font-extrabold tabular-nums text-graphite"
            >
              {prefs.maxParadas}
            </span>
            <Button
              variante="secundario"
              aria-label="Aumentar máximo de paradas"
              aria-disabled={prefs.maxParadas >= MAX_PARADAS || undefined}
              onClick={() =>
                prefs.maxParadas < MAX_PARADAS &&
                salvar({ maxParadas: prefs.maxParadas + 1 }, "Máximo de paradas salvo.")
              }
              className="size-11 px-0"
            >
              <Icon nome="mais" />
            </Button>
          </div>
          <p className="text-sm text-text-muted">
            De 1 a {MAX_PARADAS}. Você tem {numero(vagas)} {vagas === 1 ? "vaga" : "vagas"} agora.
          </p>
        </Secao>
      </div>

      {ocultos.total > 0 && (
        <p className="text-sm text-text-muted">
          Ficam de fora: {numero(ocultos.materiais)} por material, {numero(ocultos.janela)} por
          janela e {numero(ocultos.raio)} por distância.
        </p>
      )}

      {/* Região viva sempre montada: leitores de tela só anunciam texto que
          entra depois de montada. */}
      <div role="status" className="sr-only">
        {aviso}
      </div>
      {aviso && (
        <Chip tom="ok" icone="check">
          {aviso}
        </Chip>
      )}

      <details className="rounded-lg border border-border-soft bg-white shadow-card">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-6 py-3 text-base font-semibold text-graphite focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue">
          <Icon nome="megafone" className="text-primary-strong" />
          Modo de teste (só do protótipo)
        </summary>
        <div className="flex flex-col gap-5 border-t border-border-soft p-6">
          <p className="text-sm text-text-muted">
            Situações que um teste com pessoas costuma provocar. Servem para ver como o app se
            comporta; nada disto existe no produto final.
          </p>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-base font-semibold text-graphite">Entrar como</legend>
            {estado.catadores.map((c) => (
              <label
                key={c.id}
                className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] px-3 ${FOCO} ${
                  ativoId === c.id
                    ? "border-primary-strong bg-mint-wash"
                    : "border-border-soft bg-white"
                }`}
              >
                <input
                  type="radio"
                  name={`${uid}-catador`}
                  checked={ativoId === c.id}
                  onChange={() => {
                    definirCatadorAtivo(c.id);
                    setTeste(`Agora você usa o app como ${c.nome}.`);
                  }}
                  className="size-5 accent-primary-strong"
                />
                <span className="flex-1 text-base text-graphite">{c.nome}</span>
                <span className="text-sm text-text-muted">{numero(c.coletas)} coletas</span>
              </label>
            ))}
          </fieldset>
          <div className="flex flex-col gap-2">
            <Button variante="secundario" fullWidth onClick={outroPegaPedido}>
              Outro catador pega um pedido da fila
            </Button>
            <Button variante="secundario" fullWidth onClick={solicitanteCancela}>
              Quem pediu cancela uma parada da minha rota
            </Button>
            <Button variante="secundario" fullWidth onClick={criarPedidoDeTeste}>
              Criar um pedido de teste
            </Button>
          </div>
          <div role="status" className="text-base text-graphite">
            {teste}
          </div>
        </div>
      </details>
    </div>
  );
}
