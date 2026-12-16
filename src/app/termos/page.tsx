import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LegalPage, { LegalSection } from "@/components/others/legalPage";
import { LEGAL_PAGES_READY } from "@/lib/legal";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage({
  title: "Termos de Uso",
  description: "Termos de Uso do MinkBot, o bot de WhatsApp para grupos.",
  path: "/termos",
});

export default function TermsPage() {
  if (!LEGAL_PAGES_READY) notFound();

  return (
    <LegalPage title="Termos de Uso">
      <LegalSection title="1. O serviço">
        <p>O MinkBot é um robô para grupos de WhatsApp, com um painel neste site para configurar o grupo e contratar planos. Não temos vínculo com o WhatsApp nem com a Meta, e o serviço pode ser afetado por mudanças ou bloqueios feitos por eles.</p>
      </LegalSection>
      <LegalSection title="2. Sua conta e seu grupo">
        <p>Você é responsável pela sua senha e pelo que for feito na sua conta. Quem controla um grupo no painel é definido pelos administradores dele no WhatsApp, que podem trocar essa conta a qualquer momento com o comando <code>-recuperar</code>. O plano pago pertence ao grupo e continua nele.</p>
      </LegalSection>
      <LegalSection title="3. Planos e pagamento">
        <p>Há um plano gratuito com limites mensais, a compra de módulos avulsos e o plano Full. O pagamento é por Pix e libera 30 dias. Não há renovação nem cobrança automática: ao vencer, o grupo volta ao plano gratuito, a menos que você pague de novo.</p>
        <p>Você pode desistir da compra em até 7 dias após o pagamento, com devolução do valor, como prevê o Código de Defesa do Consumidor.</p>
      </LegalSection>
      <LegalSection title="4. Uso permitido">
        <p>Não use o MinkBot para praticar crimes, assediar ou expor pessoas, enviar spam, violar direitos autorais ou tentar burlar limites e pagamentos. Podemos suspender grupos e contas que façam isso.</p>
      </LegalSection>
      <LegalSection title="5. Conteúdo gerado e consultas">
        <p>Respostas de inteligência artificial podem estar erradas, e consultas (CNPJ, FIPE, placa, cotações e outras) vêm de fontes de terceiros. Confira antes de tomar decisões com base nelas.</p>
      </LegalSection>
      <LegalSection title="6. Mudanças">
        <p>Podemos atualizar estes termos e as funções do bot. A data da última versão fica no topo desta página. Veja também a <Link href="/privacidade" className="text-[#3B67A4] font-semibold hover:underline">Política de Privacidade</Link>.</p>
      </LegalSection>
    </LegalPage>
  );
}
