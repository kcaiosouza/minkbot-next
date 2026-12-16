import type { ReactNode } from "react";
import { publicPage } from "@/lib/seo";

export const metadata = publicPage({
  title: "Comandos do Bot de WhatsApp – Figurinhas, IA, CNPJ e FIPE",
  description:
    "Lista completa de comandos do MinkBot: como criar figurinha no WhatsApp (com e sem som), resumo do grupo com IA, consulta de CNPJ, CEP e FIPE, jogos e mais.",
  path: "/comandos",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
