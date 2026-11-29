import { test } from "node:test";
import assert from "node:assert/strict";
import { ESTADO_INICIAL } from "../data/seed.ts";
import { beneficiosAlcancaveis, proximoBeneficio } from "./beneficios.ts";
import type { Beneficio } from "./types.ts";

const b = (id: string, custo: number, extra: Partial<Beneficio> = {}): Beneficio => ({
  id,
  publico: "cidadao",
  comercio: "Comércio",
  titulo: id,
  custo,
  estoque: 5,
  ativo: true,
  ...extra,
});

test("o próximo é o benefício mais barato acima do saldo", () => {
  const lista = [b("a", 50), b("c", 300), b("b", 120), b("d", 200)];
  const p = proximoBeneficio(lista, "cidadao", 100);
  assert.equal(p?.beneficio.id, "b");
  assert.equal(p?.falta, 20);
  assert.equal(p?.progresso, 100 / 120);
});

test("custo igual ao saldo já é alcançável, não é o próximo", () => {
  const p = proximoBeneficio([b("a", 100), b("b", 150)], "cidadao", 100);
  assert.equal(p?.beneficio.id, "b");
});

test("ignora inativo, esgotado e benefício de outro público", () => {
  const lista = [
    b("inativo", 110, { ativo: false }),
    b("esgotado", 120, { estoque: 0 }),
    b("outro", 130, { publico: "comerciante" }),
    b("vale", 400),
  ];
  assert.equal(proximoBeneficio(lista, "cidadao", 100)?.beneficio.id, "vale");
});

test("saldo zero aponta o primeiro benefício com progresso 0", () => {
  const p = proximoBeneficio([b("a", 60), b("b", 80)], "cidadao", 0);
  assert.equal(p?.beneficio.id, "a");
  assert.equal(p?.falta, 60);
  assert.equal(p?.progresso, 0);
});

test("sem benefício acima do saldo, ou lista vazia, não há próximo", () => {
  assert.equal(proximoBeneficio([b("a", 50)], "cidadao", 500), null);
  assert.equal(proximoBeneficio([], "cidadao", 10), null);
});

test("beneficiosAlcancaveis conta ativos, com estoque, do público e dentro do saldo", () => {
  const lista = [
    b("a", 50),
    b("b", 100),
    b("c", 101),
    b("d", 10, { ativo: false }),
    b("e", 10, { estoque: 0 }),
    b("f", 10, { publico: "comerciante" }),
  ];
  assert.equal(beneficiosAlcancaveis(lista, "cidadao", 100), 2);
});

test("com o seed: Ana (140 pts) está a 10 pts da semana experimental", () => {
  const p = proximoBeneficio(ESTADO_INICIAL.beneficios, "cidadao", 140);
  assert.equal(p?.beneficio.id, "b-007");
  assert.equal(p?.falta, 10);
});
