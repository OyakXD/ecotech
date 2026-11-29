import { test } from "node:test";
import assert from "node:assert/strict";
import { COLETAS_POR_SEMANA } from "../data/seed.ts";
import { variacaoSemanal } from "./semana.ts";

const serie = (...v: number[]) => v.map((coletas, i) => ({ semana: `s${i}`, coletas }));

test("compara a última semana com a anterior", () => {
  const v = variacaoSemanal(serie(10, 20, 25));
  assert.equal(v?.atual.coletas, 25);
  assert.equal(v?.anterior.coletas, 20);
  assert.equal(v?.diferenca, 5);
  assert.equal(v?.percentual, 25);
});

test("queda dá diferença e percentual negativos", () => {
  const v = variacaoSemanal(serie(30, 24));
  assert.equal(v?.diferenca, -6);
  assert.equal(v?.percentual, -20);
});

test("percentual é arredondado ao inteiro", () => {
  assert.equal(variacaoSemanal(serie(3, 4))?.percentual, 33);
});

test("anterior zerada não calcula percentual (evita divisão por zero)", () => {
  const v = variacaoSemanal(serie(0, 7));
  assert.equal(v?.diferenca, 7);
  assert.equal(v?.percentual, null);
});

test("a média usa até as 4 últimas semanas", () => {
  assert.equal(variacaoSemanal(serie(1, 100, 10, 20, 30, 40))?.media4, 25);
  assert.equal(variacaoSemanal(serie(10, 20))?.media4, 15);
});

test("menos de duas semanas não tem comparação", () => {
  assert.equal(variacaoSemanal([]), null);
  assert.equal(variacaoSemanal(serie(5)), null);
});

test("com a série de exemplo: 31 contra 27 na semana anterior, +4 (+15%)", () => {
  const v = variacaoSemanal(COLETAS_POR_SEMANA);
  assert.equal(v?.atual.semana, "23/11");
  assert.equal(v?.diferenca, 4);
  assert.equal(v?.percentual, 15);
  assert.equal(v?.media4, 25);
});
