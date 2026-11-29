import { test } from "node:test";
import assert from "node:assert/strict";
import {
  filtrarParaCatador,
  ocorrenciasRecentes,
  rotuloDoMotivo,
  normalizarPreferencias,
  ordenarParadas,
  PREFERENCIAS_PADRAO,
  periodoDaJanela,
  preferenciasDoCatador,
  vagasRestantes,
} from "./catador.ts";
import type { Catador, Material, Pedido } from "./types.ts";

const materiais: Material[] = [
  { id: "pet", nome: "PET", unidade: "kg", pontosBase: 8 },
  { id: "vidro", nome: "Vidro", unidade: "kg", pontosBase: 3 },
  { id: "latas", nome: "Latas", unidade: "kg", pontosBase: 12 },
];
const catador = (over: Partial<Catador> = {}): Catador => ({
  id: "c1",
  nome: "C",
  associadoEm: "2025-01-01",
  coletas: 0,
  origem: { lng: -39.01, lat: -4.96 },
  posicao: { lng: -39.01, lat: -4.96 },
  ...over,
});
const pedido = (id: string, over: Partial<Pedido> = {}): Pedido => ({
  id,
  solicitanteId: "s1",
  itens: [{ materialId: "pet", quantidade: 1 }],
  endereco: "Rua",
  bairro: "Centro",
  ponto: { lng: -39.01, lat: -4.96 },
  janela: "Manhã",
  status: "aguardando",
  criadoEm: "2026-01-01T10:00:00",
  ...over,
});

test("periodoDaJanela lê o período escrito ou pela primeira hora", () => {
  assert.equal(periodoDaJanela("Manhã"), "Manhã");
  assert.equal(periodoDaJanela("tarde"), "Tarde");
  assert.equal(periodoDaJanela("Hoje, 9h às 11h"), "Manhã");
  assert.equal(periodoDaJanela("Hoje, 14h às 16h"), "Tarde");
  assert.equal(periodoDaJanela("Amanhã, 18h às 20h"), "Noite");
  assert.equal(periodoDaJanela("Amanhã"), null);
  assert.equal(periodoDaJanela("quando puder"), null);
});

test("preferenciasDoCatador usa o padrão quando falta ou está malformado", () => {
  assert.deepEqual(preferenciasDoCatador(catador()), PREFERENCIAS_PADRAO);
  assert.deepEqual(
    preferenciasDoCatador(catador({ preferencias: "lixo" as never })),
    PREFERENCIAS_PADRAO,
  );
});

test("normalizarPreferencias limita paradas e raio e tira valores inválidos", () => {
  const n = normalizarPreferencias(
    {
      disponivel: true,
      materiais: ["pet", "pet", "inexistente" as never, "vidro"],
      raioM: -5,
      janelas: ["Noite", "Madrugada" as never, "Noite"],
      maxParadas: 99,
    },
    materiais,
  );
  assert.deepEqual(n.materiais, ["pet", "vidro"]);
  assert.equal(n.raioM, null);
  assert.deepEqual(n.janelas, ["Noite"]);
  assert.equal(n.maxParadas, 8);
  assert.equal(normalizarPreferencias({ ...PREFERENCIAS_PADRAO, maxParadas: 0 }, materiais).maxParadas, 1);
  assert.equal(normalizarPreferencias({ ...PREFERENCIAS_PADRAO, maxParadas: 3.7 }, materiais).maxParadas, 4);
  assert.equal(normalizarPreferencias({ ...PREFERENCIAS_PADRAO, raioM: 1000 }, materiais).raioM, 1000);
  assert.equal(normalizarPreferencias({ ...PREFERENCIAS_PADRAO, raioM: 777 }, materiais).raioM, 1000);
  assert.equal(normalizarPreferencias({ ...PREFERENCIAS_PADRAO, raioM: 5000 }, materiais).raioM, null);
});

test("filtrarParaCatador: o padrão mostra tudo", () => {
  const r = filtrarParaCatador([pedido("a"), pedido("b")], catador(), materiais);
  assert.equal(r.visiveis.length, 2);
  assert.equal(r.ocultos.total, 0);
});

test("filtrarParaCatador esconde por material, janela e raio, contando cada motivo", () => {
  const c = catador({
    preferencias: {
      ...PREFERENCIAS_PADRAO,
      materiais: ["pet"],
      janelas: ["Manhã"],
      raioM: 500,
    },
  });
  const longe = { lng: -39.0, lat: -4.96 }; // ~1,1 km
  const r = filtrarParaCatador(
    [
      pedido("ok"),
      pedido("vidro", { itens: [{ materialId: "vidro", quantidade: 1 }] }),
      pedido("misto", {
        itens: [
          { materialId: "pet", quantidade: 1 },
          { materialId: "vidro", quantidade: 1 },
        ],
      }),
      pedido("noite", { janela: "Noite" }),
      pedido("longe", { ponto: longe }),
      pedido("sem-periodo", { janela: "quando puder" }),
    ],
    c,
    materiais,
  );
  assert.deepEqual(r.visiveis.map((p) => p.id), ["ok", "sem-periodo"]);
  assert.deepEqual(r.ocultos, { materiais: 2, janela: 1, raio: 1, total: 4 });
});

test("filtrarParaCatador: indisponível não esconde, só sinaliza (a tela explica)", () => {
  const c = catador({ preferencias: { ...PREFERENCIAS_PADRAO, disponivel: false } });
  assert.equal(filtrarParaCatador([pedido("a")], c, materiais).visiveis.length, 1);
});

test("vagasRestantes conta só os aceitos deste catador", () => {
  const c = catador({ preferencias: { ...PREFERENCIAS_PADRAO, maxParadas: 3 } });
  const pedidos = [
    pedido("a", { status: "aceito", catadorId: "c1" }),
    pedido("b", { status: "aceito", catadorId: "outro" }),
    pedido("c", { status: "coletado", catadorId: "c1" }),
    pedido("d"),
  ];
  assert.equal(vagasRestantes(pedidos, c), 2);
  assert.equal(vagasRestantes([], catador({ preferencias: { ...PREFERENCIAS_PADRAO, maxParadas: 1 } })), 1);
});

test("vagasRestantes nunca fica negativa", () => {
  const c = catador({ preferencias: { ...PREFERENCIAS_PADRAO, maxParadas: 1 } });
  const pedidos = [
    pedido("a", { status: "aceito", catadorId: "c1" }),
    pedido("b", { status: "aceito", catadorId: "c1" }),
  ];
  assert.equal(vagasRestantes(pedidos, c), 0);
});

test("ordenarParadas: sem prioridade é o vizinho mais próximo", () => {
  const origem = { lng: -39.0, lat: -4.96 };
  const paradas = [
    { id: "longe", ponto: { lng: -39.05, lat: -4.96 } },
    { id: "perto", ponto: { lng: -39.001, lat: -4.96 } },
  ];
  assert.deepEqual(ordenarParadas(origem, paradas, []), ["perto", "longe"]);
});

test("ordenarParadas: a prioridade vai na frente, na ordem pedida; o resto segue dela", () => {
  const origem = { lng: -39.0, lat: -4.96 };
  const paradas = [
    { id: "a", ponto: { lng: -39.001, lat: -4.96 } },
    { id: "b", ponto: { lng: -39.05, lat: -4.96 } },
    { id: "c", ponto: { lng: -39.049, lat: -4.96 } },
  ];
  assert.deepEqual(ordenarParadas(origem, paradas, ["b"]), ["b", "c", "a"]);
  assert.deepEqual(ordenarParadas(origem, paradas, ["c", "b"]), ["c", "b", "a"]);
});

test("ordenarParadas ignora prioridade de parada que não está mais na rota", () => {
  const origem = { lng: -39.0, lat: -4.96 };
  const paradas = [{ id: "a", ponto: { lng: -39.001, lat: -4.96 } }];
  assert.deepEqual(ordenarParadas(origem, paradas, ["fantasma", "a", "a"]), ["a"]);
});

test("rotuloDoMotivo escreve cada motivo em português simples", () => {
  assert.equal(rotuloDoMotivo("ninguem-atendeu"), "Ninguém atendeu");
  assert.equal(rotuloDoMotivo("material-diferente"), "Material diferente do pedido");
  assert.equal(rotuloDoMotivo("endereco-nao-encontrado"), "Endereço não encontrado");
  assert.equal(rotuloDoMotivo("nao-posso-ir"), "O catador não pôde ir");
  assert.equal(rotuloDoMotivo("cancelado-pelo-solicitante"), "Cancelado por quem pediu");
});

test("ocorrenciasRecentes junta as de todos os pedidos, da mais nova para a mais velha, com limite", () => {
  const pedidos = [
    pedido("a", { ocorrencias: [{ motivo: "ninguem-atendeu", catadorId: "c1", em: "2026-01-02T10:00:00" }] }),
    pedido("b", {
      bairro: "Combate",
      ocorrencias: [
        { motivo: "nao-posso-ir", catadorId: "c2", em: "2026-01-03T09:00:00" },
        { motivo: "material-diferente", catadorId: "c1", em: "2026-01-01T08:00:00" },
      ],
    }),
    pedido("c"),
  ];
  const r = ocorrenciasRecentes(pedidos, 2);
  assert.deepEqual(r.map((o) => [o.pedido.id, o.motivo]), [["b", "nao-posso-ir"], ["a", "ninguem-atendeu"]]);
  assert.equal(ocorrenciasRecentes(pedidos, 10).length, 3);
  assert.deepEqual(ocorrenciasRecentes([pedido("c")], 5), []);
});
