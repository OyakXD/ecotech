"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Campo, focarPrimeiroErro } from "@/components/ui/campo";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { BAIRROS } from "@/data/seed";
import { BONUS_INDICACAO, solicitanteDoCodigo } from "@/lib/indicacao";
import { numero } from "@/lib/format";
import { novoId, obterEstado, useDispatch, useEstado } from "@/lib/store";

type Resultado = { ok: true; pontos: number } | { ok: false };

// Página pública do link de convite. O cadastro é simulado: não há conta nem
// login, só o registro de que alguém chegou pelo convite.
export function CadastroConvite({ codigo }: { codigo: string }) {
  const estado = useEstado();
  const dispatch = useDispatch();
  const uid = useId();
  const [nome, setNome] = useState("");
  const [bairro, setBairro] = useState("");
  const [erros, setErros] = useState<{ nome?: string; bairro?: string }>({});
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const resultadoRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (resultado) resultadoRef.current?.focus({ preventScroll: true });
  }, [resultado]);

  const dono = solicitanteDoCodigo(estado.solicitantes, codigo);
  if (!dono) {
    return (
      <Card>
        <EmptyState
          icone="pessoas"
          titulo="Este convite não vale mais"
          texto="Peça um novo link a quem convidou você."
          acao={<ButtonLink href="/" variante="secundario">Conhecer a EcoTech</ButtonLink>}
        />
      </Card>
    );
  }
  const quem = dono.tipo === "comerciante" ? dono.nome : dono.nome.split(" ")[0];

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const novos = {
      nome: nome.trim() ? undefined : "Informe seu nome",
      bairro: bairro ? undefined : "Escolha seu bairro",
    };
    setErros(novos);
    if (novos.nome || novos.bairro) {
      focarPrimeiroErro([novos.nome ? `${uid}-nome` : "", novos.bairro ? `${uid}-bairro` : ""].filter(Boolean));
      return;
    }
    const id = novoId("ind");
    dispatch({ type: "indicar", id, codigo, nome, bairro, em: new Date().toISOString() });
    // O reducer recusa cadastro repetido e a própria pessoa convidando a si mesma.
    const registrado = obterEstado().indicacoes.find((i) => i.id === id);
    setResultado(registrado ? { ok: true, pontos: registrado.pontos } : { ok: false });
  }

  if (resultado?.ok) {
    return (
      <Card className="flex flex-col gap-4">
        <p
          ref={resultadoRef}
          tabIndex={-1}
          className="flex items-start gap-2 rounded-lg bg-mint-wash p-4 text-base font-semibold text-primary-strong focus:outline-3 focus:outline-offset-2 focus:outline-tech-blue"
        >
          <Icon nome="check" className="mt-0.5 shrink-0" />
          {resultado.pontos > 0
            ? `Cadastro feito. ${quem} ganhou ${numero(resultado.pontos)} pts por convidar você (valor de exemplo).`
            : `Cadastro feito. ${quem} já chegou ao limite de pontos por convites.`}
        </p>
        <p className="text-base text-text-muted">
          Este é um protótipo: a conta é de exemplo e não há login.
        </p>
        <ButtonLink href="/" variante="primario" grande fullWidth>
          Conhecer a EcoTech
        </ButtonLink>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
        <div>
          <h1 className="text-2xl font-bold text-graphite">{quem} convidou você para a EcoTech</h1>
          <p className="mt-1 text-base text-text-muted">
            Recicle com a ajuda de quem coleta na sua cidade. Ao se cadastrar, {quem} ganha{" "}
            {numero(BONUS_INDICACAO)} pts (valor de exemplo).
          </p>
        </div>

        {resultado && !resultado.ok && (
          <p
            ref={resultadoRef}
            role="alert"
            tabIndex={-1}
            className="flex items-start gap-2 rounded-lg bg-danger/10 p-4 text-base font-semibold text-danger focus:outline-3 focus:outline-offset-2 focus:outline-tech-blue"
          >
            <Icon nome="x" className="mt-0.5 shrink-0" />
            Não foi possível registrar. Este cadastro já foi feito com este convite, ou o nome é o
            de quem convidou.
          </p>
        )}

        <Campo
          id={`${uid}-nome`}
          rotulo="Seu nome"
          valor={nome}
          onChange={setNome}
          erro={erros.nome}
          autoComplete="name"
        />

        <div className="flex flex-col gap-1">
          <label htmlFor={`${uid}-bairro`} className="text-sm font-semibold text-graphite">
            Seu bairro
          </label>
          <select
            id={`${uid}-bairro`}
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            aria-invalid={erros.bairro ? true : undefined}
            aria-describedby={erros.bairro ? `${uid}-bairro-erro` : undefined}
            className={`h-11 w-full rounded-md border-[1.5px] bg-white px-4 text-base text-graphite focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tech-blue ${
              erros.bairro ? "border-danger" : "border-border-soft"
            }`}
          >
            <option value="">Escolha um bairro</option>
            {BAIRROS.map((b) => (
              <option key={b.id} value={b.nome}>
                {b.nome}
              </option>
            ))}
          </select>
          {erros.bairro && (
            <p id={`${uid}-bairro-erro`} className="flex items-start gap-1 text-sm font-semibold text-danger">
              <Icon nome="x" tamanho="sm" className="mt-0.5" />
              {erros.bairro}
            </p>
          )}
        </div>

        <Button type="submit" variante="primario" grande fullWidth>
          Criar conta de exemplo
        </Button>
        <p className="text-sm text-text-muted">
          Protótipo: a conta é de exemplo, não há login nem senha.
        </p>
      </form>
    </Card>
  );
}
