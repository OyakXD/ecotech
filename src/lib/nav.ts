import type { IconeNome } from "@/components/ui/icon";

export type Perfil = "cidadao" | "comerciante" | "catador" | "prefeitura";

export type ItemNav = { href: string; rotulo: string; icone: IconeNome };

export const PERFIS_ORDEM: Perfil[] = [
  "cidadao",
  "comerciante",
  "catador",
  "prefeitura",
];

export const PERFIS: Record<
  Perfil,
  { rotulo: string; frase: string; icone: IconeNome; raiz: string }
> = {
  cidadao: {
    rotulo: "Cidadão",
    frase: "Marque material para coleta e junte pontos",
    icone: "folha",
    raiz: "/cidadao",
  },
  comerciante: {
    rotulo: "Comerciante",
    frase: "Marque o material do comércio e conquiste benefícios da Prefeitura",
    icone: "casa",
    raiz: "/comerciante",
  },
  catador: {
    rotulo: "Catador",
    frase: "Faça a coleta pela melhor rota",
    icone: "caminhao",
    raiz: "/catador",
  },
  prefeitura: {
    rotulo: "Prefeitura",
    frase: "Veja onde a cidade mais recicla e guie o rodízio",
    icone: "grafico",
    raiz: "/prefeitura",
  },
};

export const NAV: Record<Perfil, ItemNav[]> = {
  cidadao: [
    { href: "/cidadao", rotulo: "Início", icone: "casa" },
    { href: "/cidadao/coletar", rotulo: "Reciclar", icone: "folha" },
    { href: "/cidadao/recompensas", rotulo: "Recompensas", icone: "presente" },
    { href: "/cidadao/eventos", rotulo: "Eventos", icone: "calendario" },
  ],
  comerciante: [
    { href: "/comerciante", rotulo: "Início", icone: "casa" },
    { href: "/comerciante/coletar", rotulo: "Reciclar", icone: "folha" },
    { href: "/comerciante/beneficios", rotulo: "Benefícios", icone: "presente" },
    { href: "/comerciante/eventos", rotulo: "Eventos", icone: "calendario" },
  ],
  catador: [
    { href: "/catador", rotulo: "Pedidos", icone: "pino" },
    { href: "/catador/rota", rotulo: "Rota", icone: "rota" },
    { href: "/catador/ajustes", rotulo: "Ajustes", icone: "ajustes" },
  ],
  prefeitura: [
    { href: "/prefeitura", rotulo: "Painel", icone: "grafico" },
    { href: "/prefeitura/mapa", rotulo: "Mapa", icone: "pino" },
    { href: "/prefeitura/rodizio", rotulo: "Rodízio", icone: "relogio" },
    { href: "/prefeitura/beneficios", rotulo: "Benefícios", icone: "presente" },
    { href: "/prefeitura/eventos", rotulo: "Eventos", icone: "calendario" },
  ],
};

// A raiz do perfil só fica ativa na rota exata; as demais também em subrotas.
export function itemAtivo(pathname: string, href: string, raiz: string): boolean {
  if (href === raiz) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export type TipoTransicao = "nav-avancar" | "nav-voltar";

// Sentido da troca de tela pela posição na navegação do perfil: ir para um item
// depois do ativo avança; para um antes, volta. Sem item ativo (rota fora da
// navegação) ou no mesmo item, avança.
export function tipoDeTransicao(pathname: string, href: string, perfil: Perfil): TipoTransicao {
  const { raiz } = PERFIS[perfil];
  const itens = NAV[perfil];
  const ativo = itens.findIndex((i) => itemAtivo(pathname, i.href, raiz));
  const destino = itens.findIndex((i) => i.href === href);
  return ativo >= 0 && destino < ativo ? "nav-voltar" : "nav-avancar";
}
