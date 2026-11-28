import { test } from "node:test";
import assert from "node:assert/strict";
import { tipoDeTransicao } from "./nav.ts";

test("ir para um item depois do ativo avança", () => {
  assert.equal(tipoDeTransicao("/cidadao", "/cidadao/coletar", "cidadao"), "nav-avancar");
});

test("ir para um item antes do ativo volta", () => {
  assert.equal(
    tipoDeTransicao("/cidadao/eventos", "/cidadao/recompensas", "cidadao"),
    "nav-voltar",
  );
});

test("subrota conta como o item pai", () => {
  assert.equal(tipoDeTransicao("/cidadao/coletar/qualquer", "/cidadao", "cidadao"), "nav-voltar");
});

test("pathname fora do perfil avança", () => {
  assert.equal(tipoDeTransicao("/", "/catador/rota", "catador"), "nav-avancar");
});

test("mesmo item avança", () => {
  assert.equal(tipoDeTransicao("/prefeitura/mapa", "/prefeitura/mapa", "prefeitura"), "nav-avancar");
});
