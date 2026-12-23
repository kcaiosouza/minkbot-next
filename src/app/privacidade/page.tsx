import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LegalPage, { LegalSection } from "@/components/others/legalPage";
import { LEGAL_PAGES_READY } from "@/lib/legal";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage({
  title: "Política de Privacidade",
  description: "Política de Privacidade do MinkBot, o bot de WhatsApp para grupos.",
  path: "/privacidade",
});

export default function PrivacyPage() {
  if (!LEGAL_PAGES_READY) notFound();

  return (
    <LegalPage title="Política de Privacidade">
      <LegalSection title="1. O que guardamos">
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Conta no site:</strong> nome, e-mail, telefone (opcional) e senha criptografada.</li>
          <li><strong>Pagamento:</strong> nome e CPF do pagador, valor e situação do Pix. Outros usuários do painel não veem seu nome nem seu CPF.</li>
          <li><strong>Grupo:</strong> identificador e nome do grupo, configurações e quantas vezes cada função foi usada no mês.</li>
          <li><strong>Lembretes:</strong> o texto e quem pediu, até o lembrete ser enviado.</li>
          <li><strong>Pior Final:</strong> quem está jogando e as respostas, até a rodada acabar.</li>
        </ul>
      </LegalSection>
      <LegalSection title="2. Mensagens do grupo">
        <p>O bot recebe as mensagens do grupo para reconhecer comandos e, se os admins ativarem o anti-link, apagar links. Não guardamos o histórico das conversas no nosso banco de dados.</p>
      </LegalSection>
      <LegalSection title="3. Com quem compartilhamos">
        <p>Quando alguém usa certos comandos, o conteúdo necessário é enviado a outros serviços:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>OpenAI:</strong> <code>-mink</code> envia a pergunta e as últimas 10 mensagens do grupo; <code>-resumo</code>, até 100 mensagens com o nome de quem escreveu; <code>-mehumilhe</code>, a imagem; <code>-piorfinal</code>, as respostas dos jogadores, sem o nome de quem escreveu.</li>
          <li><strong>Google:</strong> <code>-apt</code> envia o áudio a ser transcrito; <code>-emojimix</code>, os dois emojis escolhidos.</li>
          <li><strong>Microsoft:</strong> <code>-tpa</code> envia o texto a ser falado.</li>
          <li><strong>Pollinations:</strong> <code>-imagine</code> envia a descrição da imagem.</li>
          <li><strong>Fontes de consulta:</strong> CEP, CNPJ, placa, FIPE, cotações, feriados, filmes e YouTube recebem apenas o que foi pesquisado.</li>
        </ul>
        <p>O Pix é processado pela <strong>Efí</strong> e o site é hospedado na <strong>Vercel</strong>. Alguns desses serviços ficam fora do Brasil. Não vendemos seus dados.</p>
      </LegalSection>
      <LegalSection title="4. Por que e por quanto tempo">
        <p>Usamos os dados para prestar o serviço que você pediu, processar pagamentos, evitar fraudes e cumprir a lei. Guardamos enquanto sua conta existir; dados de pagamento podem ser mantidos pelo prazo exigido em lei.</p>
      </LegalSection>
      <LegalSection title="5. Seus direitos">
        <p>Pela LGPD, você pode pedir acesso, correção ou exclusão dos seus dados, e informações sobre como eles são usados. Também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>
      </LegalSection>
      <LegalSection title="6. No seu navegador">
        <p>Guardamos no seu navegador apenas o que mantém você conectado ao painel e a sua seleção de módulos. Não usamos cookies de publicidade.</p>
      </LegalSection>
    </LegalPage>
  );
}
