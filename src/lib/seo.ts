import type { Metadata } from "next";
import { FULL_PLAN_PRICE } from "@/services/api";

export const SITE_URL = "https://www.minkbot.com.br";
export const SITE_NAME = "MinkBot";
const OG_IMAGE = "/og-image.png";

export const HOME_TITLE = "Bot de WhatsApp para Grupos | Figurinhas com Som, IA e Jogos – MinkBot";
export const HOME_DESCRIPTION =
  "Bot de WhatsApp grátis para grupos: crie figurinhas no WhatsApp (até figurinha com som), resuma o grupo com IA, consulte CNPJ, CEP e FIPE, e jogue com a galera. Adicione no grupo em 1 minuto.";

export const KEYWORDS = [
  "bot whatsapp",
  "bot de whatsapp",
  "bot para grupo de whatsapp",
  "bot whatsapp grátis",
  "figurinhas whatsapp",
  "criar figurinha whatsapp",
  "crie sua figurinha",
  "figurinha com som",
  "figurinha animada whatsapp",
  "bot de figurinha",
  "resumo de grupo whatsapp",
  "inteligência artificial whatsapp",
  "consulta cnpj whatsapp",
  "tabela fipe whatsapp",
  "jogos para grupo de whatsapp",
];

/** OpenGraph e Twitter não herdam campo a campo no Next: cada página precisa mandar o conjunto inteiro. */
function social(title: string, description: string, path: string) {
  return {
    openGraph: {
      type: "website" as const,
      locale: "pt_BR",
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      images: [{ url: OG_IMAGE, alt: "MinkBot – Bot de WhatsApp para grupos" }],
    },
    twitter: { card: "summary_large_image" as const, title, description, images: [OG_IMAGE] },
  };
}

/** Página pública que deve aparecer no Google. `title` recebe " | MinkBot" pelo template do layout. */
export function publicPage({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    ...social(`${title} | ${SITE_NAME}`, description, path),
  };
}

/** Página de conta, painel ou pagamento: não deve aparecer no Google. */
export function privatePage({ title }: { title: string }): Metadata {
  return {
    title,
    // Sem canônica própria, herdaria a "/" do layout raiz.
    alternates: { canonical: null },
    robots: { index: false, follow: false },
  };
}

export const homeMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s | ${SITE_NAME}` },
  description: HOME_DESCRIPTION,
  keywords: KEYWORDS,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  ...social(HOME_TITLE, HOME_DESCRIPTION, "/"),
};

/** Dado estruturado da página inicial: diz ao Google que é um app, quanto custa e o que faz. */
export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "pt-BR",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      description: HOME_DESCRIPTION,
      applicationCategory: "CommunicationApplication",
      operatingSystem: "WhatsApp",
      inLanguage: "pt-BR",
      image: `${SITE_URL}${OG_IMAGE}`,
      featureList: [
        "Criar figurinhas no WhatsApp a partir de fotos e vídeos",
        "Figurinhas com som",
        "Resumo do grupo com inteligência artificial",
        "Consulta de CNPJ, CEP e tabela FIPE",
        "Jogos e brincadeiras para grupos",
      ],
      offers: [
        { "@type": "Offer", name: "Plano Grátis", price: "0", priceCurrency: "BRL" },
        {
          "@type": "Offer",
          name: "Plano Full Ultimate",
          price: FULL_PLAN_PRICE.toFixed(2),
          priceCurrency: "BRL",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: FULL_PLAN_PRICE.toFixed(2),
            priceCurrency: "BRL",
            billingDuration: "P1M",
          },
        },
      ],
    },
  ],
};
