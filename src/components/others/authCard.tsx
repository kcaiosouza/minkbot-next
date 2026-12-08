import React from "react";

/** Cartão central das telas de conta (mesmo visual do login). */
export default function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#EAEBFF] p-4">
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#142F54_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
      <div className="w-full max-w-md relative z-10 bg-white border border-[#3B67A4]/25 rounded-3xl p-8 shadow-xl text-[#142F54]">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#142F54] shadow-md mb-3 flex items-center justify-center">
            <img src="/minkhead.png" alt="MinkBot" className="w-10 h-10 object-contain brightness-0 invert" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142F54]">{title}</h1>
          <p className="text-xs text-[#3B67A4] mt-1 font-medium">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
