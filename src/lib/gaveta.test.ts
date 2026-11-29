import { test } from "node:test";
import assert from "node:assert/strict";
import { alturasVisiveis, cicloDoEncaixe, escolherEncaixe, moverEncaixe } from "./gaveta.ts";

test("alturasVisiveis: recolhida é o peek, média metade e alta 88% do contêiner", () => {
  const a = alturasVisiveis(800, 150);
  assert.equal(a.recolhida, 150);
  assert.equal(a.media, 400);
  assert.equal(a.alta, 704);
});

test("alturasVisiveis: contêiner baixo mantém a ordem crescente", () => {
  const a = alturasVisiveis(300, 150);
  assert.ok(a.recolhida < a.media && a.media < a.alta, JSON.stringify(a));
  assert.ok(a.alta <= 300);
});

test("escolherEncaixe: sem velocidade vai ao mais próximo", () => {
  const a = alturasVisiveis(800, 150);
  assert.equal(escolherEncaixe(190, 0, a), "recolhida");
  assert.equal(escolherEncaixe(380, 0, a), "media");
  assert.equal(escolherEncaixe(690, 0, a), "alta");
});

test("escolherEncaixe: um arremesso para cima ou para baixo passa do mais próximo", () => {
  const a = alturasVisiveis(800, 150);
  assert.equal(escolherEncaixe(300, 1500, a), "alta");
  assert.equal(escolherEncaixe(500, -1500, a), "recolhida");
});

test("escolherEncaixe: alturas fora do alcance ficam nos extremos", () => {
  const a = alturasVisiveis(800, 150);
  assert.equal(escolherEncaixe(-50, 0, a), "recolhida");
  assert.equal(escolherEncaixe(5000, 0, a), "alta");
});

test("moverEncaixe sobe e desce sem passar dos extremos", () => {
  assert.equal(moverEncaixe("recolhida", "cima"), "media");
  assert.equal(moverEncaixe("media", "cima"), "alta");
  assert.equal(moverEncaixe("alta", "cima"), "alta");
  assert.equal(moverEncaixe("alta", "baixo"), "media");
  assert.equal(moverEncaixe("recolhida", "baixo"), "recolhida");
});

test("cicloDoEncaixe: recolhida, média, alta e volta à recolhida", () => {
  assert.equal(cicloDoEncaixe("recolhida"), "media");
  assert.equal(cicloDoEncaixe("media"), "alta");
  assert.equal(cicloDoEncaixe("alta"), "recolhida");
});
