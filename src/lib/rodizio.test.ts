import { test } from "node:test";
import assert from "node:assert/strict";
import { ESTADO_INICIAL } from "../data/seed.ts";
import { acrescimoPercentual, tabelaDePontos } from "./rodizio.ts";

const materiais = ESTADO_INICIAL.materiais;

test("acrescimoPercentual arredonda ao inteiro", () => {
  assert.equal(acrescimoPercentual(1), 0);
  assert.equal(acrescimoPercentual(1.25), 25);
  assert.equal(acrescimoPercentual(1.05), 5);
  assert.equal(acrescimoPercentual(1.5), 50);
});

test("a tabela traz um material por linha, só o escolhido muda", () => {
  const t = tabelaDePontos(materiais, "pet", 1.25);
  assert.equal(t.length, materiais.length);
  const pet = t.find((l) => l.material.id === "pet");
  assert.equal(pet?.base, 8);
  assert.equal(pet?.comDestaque, 10);
  assert.equal(pet?.destacado, true);
  for (const l of t.filter((x) => x.material.id !== "pet")) {
    assert.equal(l.comDestaque, l.base);
    assert.equal(l.destacado, false);
  }
});

test("sem acréscimo (×1,00) nada fica à frente da base", () => {
  const t = tabelaDePontos(materiais, "latas", 1);
  const latas = t.find((l) => l.material.id === "latas");
  assert.equal(latas?.comDestaque, latas?.base);
  assert.equal(latas?.destacado, true);
});

test("o arredondamento da estimativa vale: ×1,05 sobre 3 pts continua em 3", () => {
  const vidro = tabelaDePontos(materiais, "vidro", 1.05).find((l) => l.material.id === "vidro");
  assert.equal(vidro?.base, 3);
  assert.equal(vidro?.comDestaque, 3);
});

test("material desconhecido não destaca ninguém", () => {
  const t = tabelaDePontos(materiais, "inexistente" as never, 1.5);
  assert.ok(t.every((l) => !l.destacado && l.comDestaque === l.base));
});
