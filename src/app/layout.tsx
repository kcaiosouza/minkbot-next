import React from "react";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import OfflineBanner from "@/components/others/offlineBanner";
import InstabilityModal from "@/components/others/instabilityModal";
import { homeMetadata } from "@/lib/seo";
import "@/styles/globals.css";

export const metadata: Metadata = homeMetadata;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#EAEBFF] text-[#142F54] antialiased">
        <OfflineBanner />
        {children}
        <InstabilityModal />
        <Toaster position="top-center" />
        <Analytics />
      </body>
    </html>
  );
}
