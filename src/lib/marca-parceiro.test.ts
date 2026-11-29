import { test } from "node:test";
import assert from "node:assert/strict";
import { marcaDoParceiro } from "./marca-parceiro.ts";

test("iniciais: primeiras letras das duas primeiras palavras, sem ligações", () => {
  assert.equal(marcaDoParceiro("Mercado Bom Preço").iniciais, "MB");
  assert.equal(marcaDoParceiro("Passe Vai e Volta").iniciais, "PV");
  assert.equal(marcaDoParceiro("Cine Praça Central").iniciais, "CP");
  assert.equal(marcaDoParceiro("Casa do Café").iniciais, "CC");
});

test("iniciais: uma palavra só usa as duas primeiras letras; acento e caixa são normalizados", () => {
  assert.equal(marcaDoParceiro("Viveiro").iniciais, "VI");
  assert.equal(marcaDoParceiro("ágata  café").iniciais, "ÁC");
});

test("iniciais: nome vazio ou só espaços não quebra", () => {
  assert.equal(marcaDoParceiro("").iniciais, "");
  assert.equal(marcaDoParceiro("   ").iniciais, "");
});

test("institucional é só a Prefeitura", () => {
  assert.equal(marcaDoParceiro("Prefeitura de Quixadá").institucional, true);
  assert.equal(marcaDoParceiro("prefeitura municipal").institucional, true);
  assert.equal(marcaDoParceiro("Prefeituras Unidas Ltda").institucional, false);
  assert.equal(marcaDoParceiro("Mercado Bom Preço").institucional, false);
});

test("a variante é estável para o mesmo nome e varia entre parceiros", () => {
  const nomes = [
    "Mercado Bom Preço",
    "Restaurante Sabor do Sertão",
    "Boutique Linha Fina",
    "Papelaria Rabisco",
    "Cine Praça Central",
    "Passe Vai e Volta",
    "Academia Corpo em Movimento",
    "Viveiro Folha Nova",
    "Galeria Centro Vivo",
  ];
  for (const n of nomes) assert.equal(marcaDoParceiro(n).variante, marcaDoParceiro(n).variante);
  const usadas = new Set(nomes.map((n) => marcaDoParceiro(n).variante));
  assert.ok(usadas.size >= 2, `só ${[...usadas].join(", ")}`);
});
