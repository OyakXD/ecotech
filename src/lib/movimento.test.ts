import { test } from "node:test";
import assert from "node:assert/strict";
import { assentamentoMs, interpolar, MOLAS, rotuloDelta, sobraDaMola } from "./movimento.ts";

test("interpolar vai do valor inicial ao final e limita o tempo a 0–1", () => {
  assert.equal(interpolar(100, 140, 0), 100);
  assert.equal(interpolar(100, 140, 1), 140);
  assert.equal(interpolar(100, 140, -3), 100);
  assert.equal(interpolar(100, 140, 9), 140);
  assert.equal(interpolar(140, 100, 1), 100);
});

test("interpolar é monótona e suave (começa e termina devagar)", () => {
  let anterior = 100;
  for (let t = 0.05; t <= 1.0001; t += 0.05) {
    const v = interpolar(100, 140, t);
    assert.ok(v >= anterior, `t=${t}`);
    anterior = v;
  }
  // No meio exato passa pela metade; no começo anda menos que o linear.
  assert.equal(interpolar(0, 100, 0.5), 50);
  assert.ok(interpolar(0, 100, 0.1) < 10);
  assert.ok(interpolar(0, 100, 0.9) > 90);
});

test("interpolar devolve o valor final inteiro quando de e para são iguais", () => {
  assert.equal(interpolar(7, 7, 0.4), 7);
});

test("rotuloDelta escreve a variação de pontos", () => {
  assert.equal(rotuloDelta(40), "+40 pts");
  assert.equal(rotuloDelta(1), "+1 pt");
  assert.equal(rotuloDelta(-120), "−120 pts");
  assert.equal(rotuloDelta(-1), "−1 pt");
  assert.equal(rotuloDelta(0), "");
  assert.equal(rotuloDelta(1234), "+1.234 pts");
});

const sobraDe = (m: { stiffness: number; damping: number; mass: number }) =>
  sobraDaMola(m.stiffness, m.damping, m.mass);
const assentaEm = (m: { stiffness: number; damping: number; mass: number }) =>
  assentamentoMs(m.stiffness, m.damping, m.mass);

test("sobraDaMola é zero quando criticamente amortecida", () => {
  assert.equal(sobraDaMola(100, 20), 0);
});

test("sobraDaMola de zeta 0,5 passa dos 16%", () => {
  assert.ok(Math.abs(sobraDaMola(100, 10) - 0.163) < 0.001);
});

test("assentamentoMs usa 8 * massa / amortecimento", () => {
  assert.equal(assentamentoMs(100, 20), 400);
});

test("a mola de toque é curta e sem sobra visível", () => {
  assert.ok(assentaEm(MOLAS.toque) <= 250);
  assert.ok(sobraDe(MOLAS.toque) <= 0.02);
});

test("a mola de entrada assenta entre 300 e 700 ms com sobra de até 8%", () => {
  assert.ok(assentaEm(MOLAS.entrada) >= 300 && assentaEm(MOLAS.entrada) <= 700);
  assert.ok(sobraDe(MOLAS.entrada) <= 0.08);
});

test("a mola de pico assenta em até 2000 ms com sobra de até 8%", () => {
  assert.ok(assentaEm(MOLAS.pico) <= 2000);
  assert.ok(sobraDe(MOLAS.pico) <= 0.08);
});
