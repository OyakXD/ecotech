import { Icon } from "./icon";

// Rótulo de transparência na barra do app: tudo no protótipo é dado de exemplo.
// Em telas muito estreitas fica só o ícone; o texto completo continua para
// leitores de tela e no menu de perfil.
export function EtiquetaExemplo() {
  return (
    <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-mint-wash px-2.5 text-xs font-semibold text-primary-strong">
      <Icon nome="megafone" tamanho="sm" />
      <span className="max-[379px]:sr-only">Exemplo</span>
      <span className="sr-only"> (protótipo com dados de exemplo)</span>
    </span>
  );
}
