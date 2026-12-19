/**
 * Representação tipográfica provisória: CTG (semibold) + Breathe (light).
 * Não é um logotipo institucional: nenhum ativo oficial da CTG existe no repositório (public/brand vazio). Quando houver, substituir aqui.
 * O texto visível é "CTG Breathe" (com espaço real), para que o nome acessível o contenha.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`text-[1.125rem] tracking-tight ${className}`}>
      <span className="font-semibold">CTG</span> <span className="font-light">Breathe</span>
    </span>
  );
}
