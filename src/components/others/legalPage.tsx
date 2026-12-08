import React from "react";
import Link from "next/link";
import { CONTACT_EMAIL, LEGAL_UPDATED_AT } from "@/lib/legal";

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-[#142F54]">{title}</h2>
      <div className="space-y-2 text-sm leading-relaxed text-[#142F54]/85">{children}</div>
    </section>
  );
}

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#EAEBFF] px-4 py-12">
      <article className="max-w-3xl mx-auto bg-white border border-[#3B67A4]/20 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
        <header className="space-y-1">
          <Link href="/" className="text-xs font-semibold text-[#3B67A4] hover:underline">← Voltar ao início</Link>
          <h1 className="text-3xl font-black text-[#142F54]">{title}</h1>
          <p className="text-xs text-[#3B67A4]">Atualizado em {LEGAL_UPDATED_AT}</p>
        </header>
        {children}
        {CONTACT_EMAIL && (
          <LegalSection title="Contato">
            <p>
              Fale com a gente em <a className="text-[#3B67A4] font-semibold hover:underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </LegalSection>
        )}
      </article>
    </main>
  );
}
