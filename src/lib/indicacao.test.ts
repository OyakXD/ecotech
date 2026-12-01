import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEstado, reduzir } from "./coleta.ts";
import {
  BONUS_INDICACAO,
  TETO_INDICACOES,
  chaveDeCadastro,
  codigoDeConvite,
  resumoDeIndicacoes,
  solicitanteDoCodigo,
} from "./indicacao.ts";
import type { Acao, Estado, Indicacao } from "./types.ts";

function base(): Estado {
  const ponto = { lng: -39.01, lat: -4.96 };
  return {
    versao: 4,
    destaque: { materialId: "pet", multiplicador: 1.25 },
    materiais: [{ id: "pet", nome: "PET", unidade: "kg", pontosBase: 8 }],
    solicitantes: [
      {
        id: "s-ana",
        nome: "Ana Beatriz Lima",
        tipo: "cidadao",
        bairro: "Centro",
        endereco: "Rua de exemplo, 10",
        ponto,
        saldo: 100,
        metas: [],
      },
      {
        id: "s-loja",
        nome: "Loja de exemplo",
        tipo: "comerciante",
        bairro: "Centro",
        endereco: "Rua de exemplo, 20",
        ponto,
        saldo: 50,
        metas: [],
      },
    ],
    catadores: [],
    pedidos: [],
    beneficios: [],
    resgates: [],
    extrato: [],
    eventos: [],
    indicacoes: [],
  };
}

function indicar(over: Partial<Extract<Acao, { type: "indicar" }>> = {}): Acao {
  return {
    type: "indicar",
    id: "ind-1",
    codigo: "ANA",
    nome: "Maria",
    bairro: "Centro",
    em: "2026-12-01T10:00:00",
    ...over,
  };
}

function indicacao(n: number, pontos: number): Indicacao {
  return {
    id: `ind-antiga-${n}`,
    porId: "s-ana",
    nome: `Convidado ${n}`,
    bairro: "Centro",
    pontos,
    em: "2026-11-30T10:00:00",
  };
}

test("valores de exemplo da indicação: 30 pontos e teto de 10", () => {
  assert.equal(BONUS_INDICACAO, 30);
  assert.equal(TETO_INDICACOES, 10);
});

test("codigoDeConvite tira o prefixo s- e põe em maiúsculas", () => {
  assert.equal(codigoDeConvite({ id: "s-ana" }), "ANA");
});

test("solicitanteDoCodigo ignora caixa e espaços; código desconhecido dá undefined", () => {
  const { solicitantes } = base();
  assert.equal(solicitanteDoCodigo(solicitantes, " ana ")?.id, "s-ana");
  assert.equal(solicitanteDoCodigo(solicitantes, "zzz"), undefined);
});

test("chaveDeCadastro ignora caixa, espaços nas pontas e espaços repetidos", () => {
  assert.equal(chaveDeCadastro("  Maria   da Silva ", "CENTRO"), chaveDeCadastro("maria da silva", "centro"));
});

test("indicar credita o bônus a quem convidou e registra no extrato", () => {
  const antes = base();
  const depois = reduzir(antes, indicar());
  assert.equal(depois.solicitantes[0].saldo, 130);
  assert.equal(depois.solicitantes[1].saldo, 50);
  assert.deepEqual(depois.indicacoes, [
    {
      id: "ind-1",
      porId: "s-ana",
      nome: "Maria",
      bairro: "Centro",
      pontos: 30,
      em: "2026-12-01T10:00:00",
    },
  ]);
  assert.deepEqual(depois.extrato, [
    {
      id: "ind-1",
      solicitanteId: "s-ana",
      descricao: "Indicação: Maria",
      pontos: 30,
      em: "2026-12-01T10:00:00",
    },
  ]);
});

test("indicar com código em outra caixa credita o dono certo", () => {
  const depois = reduzir(base(), indicar({ codigo: " ana " }));
  assert.equal(depois.solicitantes[0].saldo, 130);
});

test("indicar não muda nada com código inexistente, nome ou bairro vazios", () => {
  const antes = base();
  assert.equal(reduzir(antes, indicar({ codigo: "ZZZ" })), antes);
  assert.equal(reduzir(antes, indicar({ nome: "   " })), antes);
  assert.equal(reduzir(antes, indicar({ bairro: "" })), antes);
});

test("indicar não pontua duas vezes a mesma pessoa, mesmo com outra caixa e espaços", () => {
  const uma = reduzir(base(), indicar());
  const repetida = reduzir(uma, indicar({ id: "ind-2", nome: " MARIA ", bairro: "centro" }));
  assert.equal(repetida, uma);
});

test("indicar não aceita o mesmo id de ação duas vezes", () => {
  const uma = reduzir(base(), indicar());
  assert.equal(reduzir(uma, indicar({ nome: "João" })), uma);
});

test("indicar não pontua a própria pessoa convidando a si mesma", () => {
  const antes = base();
  assert.equal(reduzir(antes, indicar({ nome: "ana beatriz lima" })), antes);
});

test("a mesma pessoa pode se cadastrar com o convite de outro dono", () => {
  const uma = reduzir(base(), indicar());
  const outra = reduzir(uma, indicar({ id: "ind-2", codigo: "LOJA" }));
  assert.equal(outra.solicitantes[1].saldo, 80);
  assert.equal(outra.indicacoes.length, 2);
});

test("acima do teto o cadastro é registrado, mas rende 0 pontos", () => {
  const cheio: Estado = {
    ...base(),
    indicacoes: Array.from({ length: TETO_INDICACOES }, (_, n) => indicacao(n, BONUS_INDICACAO)),
  };
  const depois = reduzir(cheio, indicar());
  assert.equal(depois.solicitantes[0].saldo, 100);
  assert.deepEqual(depois.extrato, []);
  assert.equal(depois.indicacoes.length, TETO_INDICACOES + 1);
  assert.equal(depois.indicacoes[TETO_INDICACOES].pontos, 0);
  assert.deepEqual(resumoDeIndicacoes(depois.indicacoes, "s-ana"), {
    cadastros: 11,
    pontuaram: 10,
    pontos: 300,
  });
});

test("resumoDeIndicacoes conta só as indicações do próprio dono", () => {
  const e: Estado = {
    ...base(),
    indicacoes: [indicacao(1, 30), { ...indicacao(2, 30), porId: "s-loja" }],
  };
  assert.deepEqual(resumoDeIndicacoes(e.indicacoes, "s-loja"), {
    cadastros: 1,
    pontuaram: 1,
    pontos: 30,
  });
});

test("parseEstado aceita a versão 4 e recusa a 3 e a ausência de indicacoes", () => {
  const e = base();
  assert.deepEqual(parseEstado(JSON.stringify(e)), e);
  assert.equal(parseEstado(JSON.stringify({ ...e, versao: 3 })), null);
  const semIndicacoes: Partial<Estado> = { ...e };
  delete semIndicacoes.indicacoes;
  assert.equal(parseEstado(JSON.stringify(semIndicacoes)), null);
});
