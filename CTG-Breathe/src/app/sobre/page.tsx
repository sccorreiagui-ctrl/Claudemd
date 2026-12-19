import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { SafetyPanel } from "@/components/safety/SafetyPanel";
import { EMERGENCY } from "@/data/labels";
import { references } from "@/data/references";
import { EMERGENCY_TEXT, SUICIDE_RISK_TEXT } from "@/data/safety";

export const metadata: Metadata = {
  title: "Sobre e segurança",
  description: "Como o CTG Breathe funciona, seus limites, como protege sua privacidade e o que fazer em situações de desconforto.",
};

export default function AboutPage() {
  return (
    <>
      <AppHeader back={{ href: "/", label: "Voltar ao início" }} />
      <main id="conteudo" className="container-narrow flex flex-col gap-8 pb-6 pt-4">
        <header className="flex flex-col gap-3">
          <h1 className="type-page">Sobre e segurança</h1>
          <p className="type-body text-muted">
            O CTG Breathe oferece exercícios guiados de respiração como prática de bem-estar. É uma ferramenta de apoio, não um
            tratamento.
          </p>
        </header>

        <section className="panel flex flex-col gap-4" aria-labelledby="emergencia">
          <h2 id="emergencia" className="type-component">
            Em caso de emergência
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="inset flex flex-1 items-center gap-3" data-testid="samu">
              <Phone size={22} aria-hidden="true" />
              <div>
                <p className="type-component">SAMU {EMERGENCY.samu}</p>
                <p className="type-secondary">Urgências médicas, em todo o Brasil.</p>
              </div>
            </div>
            <div className="inset flex flex-1 items-center gap-3" data-testid="cvv">
              <Phone size={22} aria-hidden="true" />
              <div>
                <p className="type-component">CVV {EMERGENCY.cvv}</p>
                <p className="type-secondary">Apoio emocional, todos os dias, 24 horas.</p>
              </div>
            </div>
          </div>
          <p className="type-body">{EMERGENCY_TEXT}</p>
          <p className="type-body">{SUICIDE_RISK_TEXT}</p>
        </section>

        <section className="flex flex-col gap-4" aria-labelledby="seguranca">
          <h2 id="seguranca" className="type-component">
            Como a segurança funciona
          </h2>
          <p className="type-body">
            Durante qualquer exercício o botão &ldquo;Estou sentindo desconforto&rdquo; fica sempre visível. Ele interrompe a prática
            imediatamente, nunca reinicia sozinho e oferece alternativas simples. Em &ldquo;Medo e ansiedade intensa&rdquo; não há retenção
            de ar, nem respiração em duas etapas, nem respiração em caixa.
          </p>
          <SafetyPanel variant="reference" />
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="limites">
          <h2 id="limites" className="type-component">
            O que o CTG Breathe não é
          </h2>
          <ul className="type-body flex list-disc flex-col gap-2 pl-5">
            <li>Não é tratamento, diagnóstico nem substituto de acompanhamento psicológico, psiquiátrico ou médico.</li>
            <li>Não promete cura, redução garantida de sintomas nem resultados individuais.</li>
            <li>Não deve ser usado durante crises que exijam atendimento profissional.</li>
            <li>Os exercícios não foram avaliados individualmente em estudos clínicos.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="privacidade">
          <h2 id="privacidade" className="type-component">
            Privacidade
          </h2>
          <p className="type-body">
            Não há conta, anúncios, análise de uso nem rastreadores. Suas preferências e, se você ativar, o histórico ficam apenas
            neste navegador e podem ser apagados nas configurações. As páginas de cada exercício têm endereços descritivos; como em
            qualquer site, o provedor de hospedagem pode registrar os endereços acessados em seus registros técnicos. Não há
            identificação do usuário no aplicativo.
          </p>
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="evidencias">
          <h2 id="evidencias" className="type-component">
            Evidências e limitações
          </h2>
          <p className="type-body">
            A literatura sobre respiração e estresse é encorajadora, mas heterogênea, com muitos estudos pequenos e risco de viés. As
            referências abaixo sustentam apenas o uso geral de práticas respiratórias como apoio ao bem-estar, não cada exercício deste
            aplicativo.
          </p>
          <ul className="flex flex-col gap-3">
            {references.map((r) => (
              <li key={r.id} className="inset">
                <p className="type-body font-medium">{r.title}</p>
                <p className="type-secondary">
                  {r.authors ? `${r.authors}. ` : ""}
                  {r.journal ? `${r.journal}` : ""}
                  {r.year ? `, ${r.year}` : ""}.
                </p>
                {r.limitations ? <p className="type-secondary mt-1">Limitações: {r.limitations}</p> : null}
              </li>
            ))}
          </ul>
        </section>

        <p className="type-meta">CTG Breathe · versão 1.0 · Correia Technology Group</p>
      </main>
      <AppFooter />
    </>
  );
}
