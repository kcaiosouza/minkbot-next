import React from "react";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import OfflineBanner from "@/components/others/offlineBanner";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.minkbot.com.br"),
  title: "MinkBot 2.0 | O Bot de WhatsApp Modular com IA",
  description:
    "Transforme seu grupo de WhatsApp com Figurinhas com Som (-ss), Resumo de Grupo por IA, Consultas CNPJ/FIPE e Jogos.",
  openGraph: {
    title: "MinkBot 2.0",
    description: "O Bot de WhatsApp que você monta do jeito do seu grupo.",
    url: "https://www.minkbot.com.br",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#EAEBFF] text-[#142F54] antialiased">
        <OfflineBanner />
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
