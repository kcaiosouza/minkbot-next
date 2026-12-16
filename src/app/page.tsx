"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { homeJsonLd } from "@/lib/seo";
import { api, CATALOG_FALLBACK, FULL_PLAN_PRICE, FeatureItem } from "../services/api";
import { BOT_OFFLINE } from "../lib/botStatus";
import { LEGAL_PAGES_READY } from "../lib/legal";

export default function LandingPage() {
  const router = useRouter();

  // Status & Live check
  const [statusText, setStatusText] = useState("Verificando status do bot...");
  const [botOnline, setBotOnline] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("TODOS");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(
    CATALOG_FALLBACK.filter((f) => f.addon_price === 0).map((f) => f.slug)
  );

  // Simulator state
  const [simCommand, setSimCommand] = useState("-ss");
  const [simOutput, setSimOutput] = useState("⚡ Vídeo convertido em Figurinha com Áudio com sucesso!");
  const [simLoading, setSimLoading] = useState(false);

  useEffect(() => {
    api
      .get("/status")
      .then((res) => {
        const online = res.data?.bot?.whatsapp === "ready";
        setBotOnline(online);
        setStatusText(online ? "MinkBot online" : "MinkBot instável no momento");
      })
      .catch(() => setStatusText("MinkBot instável no momento"));
  }, []);

  const toggleFeature = (slug: string) => {
    if (selectedSlugs.includes(slug)) {
      setSelectedSlugs(selectedSlugs.filter((s) => s !== slug));
    } else {
      setSelectedSlugs([...selectedSlugs, slug]);
    }
  };

  const selectAll = () => {
    setSelectedSlugs(CATALOG_FALLBACK.map((f) => f.slug));
  };

  const selectOnlyFree = () => {
    setSelectedSlugs(CATALOG_FALLBACK.filter((f) => f.addon_price === 0).map((f) => f.slug));
  };

  const clearAll = () => {
    setSelectedSlugs([]);
  };

  const handleSaveConfig = () => {
    localStorage.setItem("minkbot_preselected_features", JSON.stringify(selectedSlugs));
    router.push("/register");
  };

  const runSimulation = (cmd: string) => {
    setSimCommand(cmd);
    setSimLoading(true);
    setTimeout(() => {
      setSimLoading(false);
      if (cmd === "-ss") {
        setSimOutput("🎵 Áudio extraído! Figurinha sonora enviada no grupo.");
      } else if (cmd === "-resumo") {
        setSimOutput("🤖 Resumo da IA: O grupo discutiu o churrasco de sábado, definiram que cada um leva 2kg de carne e o horário oficial é às 13h.");
      } else if (cmd.startsWith("-cnpj")) {
        setSimOutput("🏢 CNPJ 00.000.000/0001-91: BANCO DO BRASIL S.A. • Ativa • Capital Social: R$ 90.000.000.000,00");
      } else if (cmd.startsWith("-fipe")) {
        setSimOutput("🚗 Honda Civic Touring 2023/2024 • Preço Médio FIPE: R$ 168.450,00");
      } else if (cmd === "-dolar") {
        setSimOutput("💵 Dólar Comercial: R$ 5,84 (+0.42%) • Euro: R$ 6,12 • Bitcoin: R$ 512.300,00");
      } else if (cmd.startsWith("-sorteio")) {
        setSimOutput("🎉 Sorteio realizado! O membro sorteado foi @Carlos_Silva 🎉 Parabéns!");
      } else {
        setSimOutput(`✅ Comando ${cmd} executado com sucesso pelo MinkBot 2.0!`);
      }
    }, 400);
  };

  const filteredCatalog =
    activeTab === "TODOS"
      ? CATALOG_FALLBACK
      : CATALOG_FALLBACK.filter((f) => f.category === activeTab);

  // Price calculations for receipt
  const selectedItems = CATALOG_FALLBACK.filter((f) => selectedSlugs.includes(f.slug));
  const subtotal = selectedItems.reduce((acc, item) => acc + item.addon_price, 0);
  const finalPrice = Math.min(subtotal, FULL_PLAN_PRICE);

  return (
    <div className="min-h-screen bg-[#EAEBFF] text-[#142F54] font-sans selection:bg-[#3B67A4] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd).replace(/</g, "\\u003c") }}
      />
      {/* Top Live Status & Telemetry Bar (escondida enquanto o bot está offline: o aviso fica no layout) */}
      {!BOT_OFFLINE && (
      <div className="bg-gradient-to-r from-[#142F54] to-[#3B67A4] border-b border-[#3B67A4]/30 px-4 py-2.5 text-xs sm:text-sm text-white flex flex-wrap items-center justify-center gap-3 text-center shadow-md">
        <span className="flex items-center gap-2">
          <span className={`inline-flex h-2.5 w-2.5 rounded-full ${botOnline ? "bg-emerald-500" : "bg-amber-400"}`}></span>
          <span className="font-medium">{statusText}</span>
        </span>
        <span className="hidden md:inline text-white/40">•</span>
        <span className="bg-white/15 border border-white/20 rounded-full px-3 py-0.5 text-xs text-white font-semibold">
          NOVO: Figurinhas com Som (-ss) e Resumo de Grupo por IA disponíveis
        </span>
      </div>
      )}

      {/* Modern Light Glass Navbar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#EAEBFF]/85 border-b border-[#3B67A4]/20 px-4 lg:px-12 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <img src="/minkhead.png" alt="MinkBot" className="w-9 h-9 object-contain" />
          <span className="text-xl font-black tracking-tight text-[#142F54]">
            MinkBot <span className="text-[#3B67A4] font-light">2.0</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#142F54]/80">
          <a href="#modulos" className="hover:text-[#3B67A4] transition-colors">
            Módulos
          </a>
          <Link href="/comandos" className="hover:text-[#3B67A4] transition-colors">
            Comandos
          </Link>
          <a href="#como-funciona" className="hover:text-[#3B67A4] transition-colors">
            Como Adicionar
          </a>
          <a href="#planos" className="hover:text-[#3B67A4] transition-colors">
            Planos
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden sm:inline-block px-4 py-2 text-sm font-semibold text-[#142F54] hover:text-[#3B67A4] transition-colors"
          >
            Acessar Painel
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 rounded-xl bg-[#3B67A4] hover:bg-[#3B67A4]/90 text-white font-bold text-sm shadow-lg shadow-[#3B67A4]/20 transition-all transform hover:-translate-y-0.5"
          >
            Criar Conta Grátis
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32 px-4 lg:px-12 bg-[#EAEBFF]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#3B67A4]/15 border border-[#3B67A4]/30 text-xs sm:text-sm font-semibold text-[#142F54]">
              <img src="/minkhead.png" alt="Mink" className="w-4 h-4 object-contain" />
              <span>Arquitetura Modular 2.0 • IA + Utilidades + Diversão no WhatsApp</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#142F54] leading-[1.1]">
              O Bot de WhatsApp que você monta <span className="text-[#3B67A4]">do jeito do seu grupo.</span>
            </h1>

            <p className="text-lg sm:text-xl text-[#142F54]/80 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Comece <strong className="text-[#142F54]">100% grátis</strong> com módulos essenciais ilimitados e franquias mensais, ou desbloqueie o poder total com o Plano Full Ultimate por R$ 39,90/mês.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <Link
                href="/register"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#3B67A4] hover:bg-[#3B67A4]/90 text-white font-extrabold text-base shadow-xl shadow-[#3B67A4]/30 transition-all transform hover:-translate-y-1 text-center"
              >
                Montar Meu Bot Grátis →
              </Link>
              {BOT_OFFLINE ? (
                <span className="w-full sm:w-auto px-6 py-4 rounded-xl bg-red-50 border border-red-300 text-red-700 font-bold text-base text-center">
                  Bot OFFLINE • Em desenvolvimento
                </span>
              ) : (
              <a
                href="https://wa.me/558396166265?text=Ol%C3%A1%2C%20quero%20conhecer%20o%20MinkBot%202.0!"
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white border border-[#3B67A4]/30 hover:bg-[#3B67A4]/10 text-[#142F54] font-bold text-base transition-all text-center flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Adicionar no WhatsApp (+55 83 9616-6265)</span>
              </a>
              )}
            </div>

            <div className="pt-4 flex items-center justify-center lg:justify-start gap-6 text-xs text-[#142F54]/70">
              <span className="flex items-center gap-1.5">Sem cartão de crédito para testar</span>
            </div>
          </div>

          {/* Interactive WhatsApp Terminal / Live Chat Simulator in Hero */}
          <div className="lg:col-span-5" id="simulador">
            <div className="bg-[#142F54] border border-[#3B67A4]/40 rounded-2xl shadow-2xl overflow-hidden">
              <div className="bg-[#0D203A] px-4 py-3 border-b border-[#3B67A4]/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  <span className="ml-2 text-xs font-semibold text-[#EAEBFF] flex items-center gap-1.5">
                    MinkBot 2.0 • Grupo VIP
                  </span>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                    BOT_OFFLINE
                      ? "bg-red-500/20 text-red-300 border-red-500/40"
                      : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                  }`}
                >
                  {BOT_OFFLINE ? "OFFLINE • DEMONSTRAÇÃO" : "ONLINE"}
                </span>
              </div>

              <div className="p-4 bg-[#0a192f] space-y-3 min-h-[220px] flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-end gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#3B67A4] flex items-center justify-center text-xs font-bold text-white shrink-0">
                      M
                    </div>
                    <div className="bg-[#142F54] border border-[#3B67A4]/30 rounded-2xl rounded-bl-sm p-3 text-xs text-[#EAEBFF] max-w-[85%] shadow">
                      <p className="font-semibold text-white mb-1">MinkBot 2.0</p>
                      <p>{BOT_OFFLINE ? "Clique em um comando abaixo para ver um exemplo de resposta:" : "Clique em um comando abaixo para testar instantaneamente a resposta no WhatsApp:"}</p>
                    </div>
                  </div>

                  {/* Simulated Bubble Response */}
                  <div className="flex items-end gap-2 justify-end">
                    <div className="bg-[#3B67A4] rounded-2xl rounded-br-sm p-3 text-xs text-white max-w-[85%] shadow font-mono">
                      {simCommand}
                    </div>
                  </div>

                  <div className="flex items-end gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#3B67A4] flex items-center justify-center text-xs font-bold text-white shrink-0">
                      M
                    </div>
                    <div className="bg-[#142F54] border border-[#3B67A4]/30 rounded-2xl rounded-bl-sm p-3 text-xs text-[#EAEBFF] max-w-[85%] shadow">
                      {simLoading ? (
                        <span className="text-emerald-400 font-medium">Processando comando...</span>
                      ) : (
                        <p className="text-white leading-relaxed">{simOutput}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Command Pills */}
                <div className="pt-3 border-t border-[#3B67A4]/20 flex flex-wrap gap-1.5">
                  {[
                    { cmd: "-ss", label: "-ss (Som)" },
                    { cmd: "-resumo", label: "-resumo" },
                    { cmd: "-cnpj 00000000000191", label: "-cnpj" },
                    { cmd: "-fipe honda civic", label: "-fipe" },
                    { cmd: "-dolar", label: "-dolar" },
                    { cmd: "-sorteio Pix R$ 50", label: "-sorteio" },
                  ].map((item) => (
                    <button
                      key={item.cmd}
                      onClick={() => runSimulation(item.cmd)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        simCommand === item.cmd
                          ? "bg-[#3B67A4] text-white font-bold shadow"
                          : "bg-[#142F54] hover:bg-[#3B67A4]/30 text-[#EAEBFF] border border-[#3B67A4]/30"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive "Monte seu Bot" Builder Section */}
      <section id="modulos" className="py-20 px-4 lg:px-12 bg-[#EAEBFF] border-t border-b border-[#3B67A4]/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3B67A4]/15 border border-[#3B67A4]/30 text-xs font-semibold text-[#142F54]">
              Monte seu Bot
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#142F54]">
              Escolha os módulos ideais para o seu grupo
            </h2>
            <p className="text-[#142F54]/80 text-base">
              Ative ou desative funcionalidades. Módulos básicos são grátis, enquanto recursos avançados de IA e mídia possuem preços avulsos ou são ilimitados no Plano Full.
            </p>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              {[
                { key: "TODOS", label: "Todos" },
                { key: "STICKERS", label: "Figurinhas" },
                { key: "AI", label: "IA & Resumo" },
                { key: "UTILITIES", label: "Consultas & Úteis" },
                { key: "MODERATION", label: "Moderação" },
                { key: "GAMES", label: "Jogos" },
                { key: "AUDIO", label: "Áudio & Mídia" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeTab === tab.key
                      ? "bg-[#3B67A4] text-white shadow-lg shadow-[#3B67A4]/30"
                      : "bg-white text-[#142F54] hover:bg-[#3B67A4]/10 border border-[#3B67A4]/20"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cards Grid */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredCatalog.map((item) => {
                const isSelected = selectedSlugs.includes(item.slug);
                return (
                  <div
                    key={item.slug}
                    onClick={() => toggleFeature(item.slug)}
                    className={`cursor-pointer rounded-2xl p-5 border transition-all flex flex-col justify-between relative overflow-hidden ${
                      isSelected
                        ? "bg-white border-2 border-[#3B67A4] shadow-xl shadow-[#3B67A4]/15 ring-2 ring-[#3B67A4]/20"
                        : "bg-white/80 border-[#3B67A4]/20 hover:border-[#3B67A4]/50 shadow-sm"
                    }`}
                  >
                    {item.badge && (
                      <span className="absolute top-3 right-3 text-[10px] px-2.5 py-0.5 rounded-full bg-[#3B67A4]/15 border border-[#3B67A4]/30 text-[#142F54] font-bold">
                        {item.badge}
                      </span>
                    )}

                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${
                            isSelected ? "bg-[#3B67A4] text-white" : "bg-[#EAEBFF] text-[#142F54] border border-[#3B67A4]/30"
                          }`}
                        >
                          {isSelected ? "✓" : "+"}
                        </div>
                        <h3 className="text-base font-bold text-[#142F54] pr-12">{item.name}</h3>
                      </div>

                      <p className="text-xs font-mono text-[#3B67A4] font-semibold mb-2">{item.command}</p>
                      <p className="text-xs text-[#142F54]/75 line-clamp-2 leading-relaxed mb-4">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#3B67A4]/15 flex items-center justify-between text-xs">
                      <div>
                        {item.addon_price === 0 ? (
                          <span className="font-bold text-emerald-700">Grátis (Ilimitado)</span>
                        ) : (
                          <div>
                            <span className="font-bold text-[#142F54]">
                              R$ {item.addon_price.toFixed(2).replace(".", ",")}/mês
                            </span>
                            {item.free_monthly_limit !== null && item.free_monthly_limit > 0 && (
                              <p className="text-[10px] text-[#142F54]/60">
                                ou {item.free_monthly_limit}x grátis/mês no Free
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          isSelected ? "bg-emerald-500/15 text-emerald-700 font-bold" : "bg-[#EAEBFF] text-[#142F54]/70"
                        }`}
                      >
                        {isSelected ? "Ativo" : "Desativado"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sticky Summary Card (Nota Fiscal Simples Style) */}
            <div className="lg:col-span-4 sticky top-24">
              <div className="bg-gradient-to-br from-[#142F54] to-[#3B67A4] border border-[#3B67A4] rounded-2xl p-6 shadow-2xl space-y-6 text-white">
                <div className="flex items-center justify-between border-b border-white/20 pb-4">
                  <div className="flex items-center gap-2.5">
                    <img src="/minkhead.png" alt="MinkBot" className="w-7 h-7 object-contain brightness-0 invert" />
                    <h3 className="text-lg font-black text-white">Resumo do Seu Bot</h3>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={selectAll}
                      className="text-[11px] text-[#EAEBFF] hover:underline font-bold"
                    >
                      Todos
                    </button>
                    <span className="text-white/40">•</span>
                    <button
                      onClick={selectOnlyFree}
                      className="text-[11px] text-[#EAEBFF] hover:underline font-bold"
                    >
                      Só Grátis
                    </button>
                    <span className="text-white/40">•</span>
                    <button
                      onClick={clearAll}
                      className="text-[11px] text-white/70 hover:underline font-bold"
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/80">Módulos Selecionados:</span>
                    <span className="font-bold text-white">{selectedSlugs.length} / 20</span>
                  </div>

                  <div className="bg-[#0D203A] rounded-xl p-3 border border-white/25 max-h-48 overflow-y-auto space-y-2">
                    {selectedSlugs.length === 0 ? (
                      <p className="text-xs text-white/50 italic text-center py-2">
                        Nenhum módulo selecionado
                      </p>
                    ) : (
                      selectedSlugs.map((slug) => {
                        const item = CATALOG_FALLBACK.find((f) => f.slug === slug);
                        if (!item) return null;
                        return (
                          <div key={slug} className="flex items-center justify-between text-xs text-white border-b border-white/10 pb-1.5 last:border-0 last:pb-0">
                            <span className="truncate pr-2">{item.name}</span>
                            <span className="font-mono shrink-0">
                              {item.addon_price === 0 ? (
                                <span className="text-emerald-400">R$ 0,00</span>
                              ) : (
                                <span className="text-emerald-300">+ R$ {item.addon_price.toFixed(2).replace(".", ",")}</span>
                              )}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Nota Fiscal Totals */}
                <div className="bg-[#0D203A]/90 rounded-xl p-4 border border-white/20 space-y-2 text-xs">
                  <div className="flex justify-between text-white/80">
                    <span>Soma dos módulos:</span>
                    <span className="font-mono font-bold">R$ {subtotal.toFixed(2).replace(".", ",")} /mês</span>
                  </div>

                  {subtotal > FULL_PLAN_PRICE && (
                    <div className="flex justify-between text-emerald-400 font-semibold">
                      <span>Desconto Teto Full Ultimate:</span>
                      <span className="font-mono">- R$ {(subtotal - FULL_PLAN_PRICE).toFixed(2).replace(".", ",")}</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-white/15 flex items-center justify-between text-sm font-black">
                    <span className="text-white">Valor Final:</span>
                    <span className="text-emerald-400 text-lg font-mono">
                      R$ {finalPrice.toFixed(2).replace(".", ",")} /mês
                    </span>
                  </div>

                  {finalPrice === 0 && (
                    <p className="text-[10px] text-emerald-300 text-center font-bold">
                      Grátis para sempre
                    </p>
                  )}

                  {subtotal > FULL_PLAN_PRICE && (
                    <div className="mt-2 bg-white/10 p-2 rounded text-center text-[11px] text-emerald-300 font-bold border border-white/15">
                      Mais econômico: Teto do Plano Full aplicado!
                    </div>
                  )}
                </div>

                <button
                  onClick={handleSaveConfig}
                  className="w-full py-3.5 rounded-xl bg-white hover:bg-[#EAEBFF] text-[#142F54] font-extrabold text-sm shadow-xl transition-all text-center block"
                >
                  Salvar Configuração no Painel →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mid-Page Highlight Band */}
      <section className="py-12 bg-gradient-to-r from-[#142F54] to-[#3B67A4] text-white px-4 text-center shadow-inner">
        <div className="max-w-5xl mx-auto space-y-3">
          <h3 className="text-2xl sm:text-3xl font-black">Seu grupo de WhatsApp com superpoderes</h3>
          <p className="text-white/80 text-sm max-w-2xl mx-auto">
            Automatize figurinhas com som, resumos inteligentes de fofocas e consultas em segundos sem sair do chat.
          </p>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="como-funciona" className="py-20 px-4 lg:px-12 bg-[#EAEBFF]">
        <div className="max-w-7xl mx-auto text-center space-y-12">
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3B67A4]/15 border border-[#3B67A4]/30 text-xs font-semibold text-[#142F54]">
              Simples e Rápido
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#142F54]">
              Como colocar o MinkBot no seu grupo em 3 passos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-white border border-[#3B67A4]/20 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#3B67A4] flex items-center justify-center font-black text-white text-lg shadow-md">
                1
              </div>
              <h3 className="text-xl font-bold text-[#142F54]">Monte ou Escolha o Plano</h3>
              <p className="text-sm text-[#142F54]/75 leading-relaxed">
                Selecione os recursos desejados no construtor acima ou escolha o plano Full Ultimate para acesso completo.
              </p>
            </div>

            <div className="bg-white border border-[#3B67A4]/20 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#3B67A4] flex items-center justify-center font-black text-white text-lg shadow-md">
                2
              </div>
              <h3 className="text-xl font-bold text-[#142F54]">Conecte seu WhatsApp</h3>
              <p className="text-sm text-[#142F54]/75 leading-relaxed">
                Adicione o número do MinkBot ao grupo e, sendo admin, envie <code className="text-[#3B67A4] font-mono font-semibold">-vincular</code> para controlar tudo pelo painel.
              </p>
            </div>

            <div className="bg-white border border-[#3B67A4]/20 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#3B67A4] flex items-center justify-center font-black text-white text-lg shadow-md">
                3
              </div>
              <h3 className="text-xl font-bold text-[#142F54]">Curta com a Galera</h3>
              <p className="text-sm text-[#142F54]/75 leading-relaxed">
                Use comandos como <code className="text-[#3B67A4] font-mono font-semibold">-ss</code>, <code className="text-[#3B67A4] font-mono font-semibold">-resumo</code> e divirta-se sem limites.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="planos" className="py-20 px-4 lg:px-12 bg-[#EAEBFF] border-t border-[#3B67A4]/20">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3B67A4]/15 border border-[#3B67A4]/30 text-xs font-semibold text-[#142F54]">
              Planos Transparentes
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#142F54]">
              Investimento inteligente para o seu grupo
            </h2>
            <p className="text-[#142F54]/80 text-base">
              Escolha entre o plano gratuito com franquias mensais, o customizado por módulos ou o Full Ilimitado por R$ 39,90/mês.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {/* Tier 1: Freemium */}
            <div className="bg-white border border-[#3B67A4]/20 rounded-3xl p-8 flex flex-col justify-between shadow-lg">
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold text-[#142F54]/60 uppercase tracking-widest">Iniciante</span>
                  <h3 className="text-2xl font-black text-[#142F54] mt-1">Plano Freemium</h3>
                  <p className="text-xs text-[#142F54]/70 mt-1">Para grupos que querem diversão básica sem gastar nada.</p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl sm:text-5xl font-black text-[#142F54]">R$ 0</span>
                  <span className="text-sm text-[#142F54]/60">/mês</span>
                </div>

                <ul className="space-y-3 text-sm text-[#142F54]/80">
                  <li className="flex items-center gap-2.5">Jogos ilimitados (Adedonha, Eu Nunca)</li>
                  <li className="flex items-center gap-2.5">Franquias mensais em recursos avançados</li>
                  <li className="flex items-center gap-2.5">Consultas CEP e Cotações ilimitadas</li>
                  <li className="flex items-center gap-2.5 text-[#142F54]/40">Sem IA ilimitada</li>
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  href="/register"
                  className="w-full py-3.5 rounded-xl bg-[#EAEBFF] border border-[#3B67A4]/30 hover:bg-[#3B67A4]/10 text-[#142F54] font-bold text-sm transition-all text-center block"
                >
                  Começar Grátis
                </Link>
              </div>
            </div>

            {/* Tier 2: Modular Custom */}
            <div className="bg-white border border-[#3B67A4]/35 rounded-3xl p-8 flex flex-col justify-between shadow-lg relative">
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold text-[#3B67A4] uppercase tracking-widest">Flexível</span>
                  <h3 className="text-2xl font-black text-[#142F54] mt-1">Modular Custom</h3>
                  <p className="text-xs text-[#142F54]/70 mt-1">Pague apenas pelos recursos específicos que adicionar.</p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-xs font-semibold text-[#142F54]/60">A partir de</span>
                  <span className="text-4xl sm:text-5xl font-black text-[#142F54]">R$ 2,90</span>
                  <span className="text-sm text-[#142F54]/60">/mês</span>
                </div>

                <ul className="space-y-3 text-sm text-[#142F54]/80">
                  <li className="flex items-center gap-2.5">Monte sua própria combinação</li>
                  <li className="flex items-center gap-2.5">Adicione IA ou Anti-link avulsos</li>
                  <li className="flex items-center gap-2.5">Teto garantido no valor do Full</li>
                  <li className="flex items-center gap-2.5">Altere os módulos a qualquer momento</li>
                </ul>
              </div>

              <div className="pt-8">
                <a
                  href="#modulos"
                  className="w-full py-3.5 rounded-xl bg-[#3B67A4]/15 border border-[#3B67A4]/40 hover:bg-[#3B67A4]/25 text-[#142F54] font-bold text-sm transition-all text-center block"
                >
                  Montar no Construtor
                </a>
              </div>
            </div>

            {/* Tier 3: Full Ultimate */}
            <div className="bg-gradient-to-br from-[#142F54] to-[#3B67A4] border-2 border-[#3B67A4] rounded-3xl p-8 flex flex-col justify-between shadow-2xl relative transform lg:-translate-y-3 text-white">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#3B67A4] text-white font-extrabold text-xs px-4 py-1.5 rounded-full shadow-lg border border-white/30 tracking-wide uppercase">
                Mais completo
              </div>

              <div className="space-y-6 pt-2">
                <div>
                  <span className="text-xs font-bold text-emerald-300 uppercase tracking-widest">Ilimitado & Premium</span>
                  <h3 className="text-2xl font-black text-white mt-1">Full Ultimate</h3>
                  <p className="text-xs text-white/80 mt-1">Acesso completo a absolutamente todas as ferramentas sem travas.</p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl sm:text-5xl font-black text-white">R$ 39,90</span>
                  <span className="text-sm text-white/70">/mês</span>
                </div>

                <ul className="space-y-3 text-sm text-white">
                  <li className="flex items-center gap-2.5"><strong className="text-white">TODAS as funcionalidades</strong> ilimitadas</li>
                  <li className="flex items-center gap-2.5"><strong className="text-white">IA & Resumo de Grupo</strong> ilimitados</li>
                  <li className="flex items-center gap-2.5"><strong className="text-white">Figurinhas com Som (-ss)</strong> ilimitadas</li>
                  <li className="flex items-center gap-2.5">Proteção Anti-link e Moderação avançada</li>
                  <li className="flex items-center gap-2.5">Suporte prioritário via WhatsApp VIP</li>
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  href="/register?plan=full"
                  className="w-full py-4 rounded-xl bg-white hover:bg-[#EAEBFF] text-[#142F54] font-black text-base shadow-xl transition-all text-center block"
                >
                  Assinar Full Ultimate →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#142F54] border-t border-[#3B67A4]/30 py-12 px-4 lg:px-12 text-center text-xs text-white/70 space-y-4">
        <div className="flex items-center justify-center gap-2 font-black text-white text-base">
          <img src="/minkhead.png" alt="MinkBot" className="w-7 h-7 object-contain brightness-0 invert" />
          MinkBot <span className="text-[#3B67A4] font-light">2.0</span>
        </div>
        <p>WhatsApp é uma marca registrada da Meta Platforms Inc. O MinkBot não possui vínculo oficial com o WhatsApp.</p>
        {LEGAL_PAGES_READY && (
          <p className="flex items-center justify-center gap-4">
            <Link href="/termos" className="hover:text-white hover:underline">Termos de Uso</Link>
            <Link href="/privacidade" className="hover:text-white hover:underline">Política de Privacidade</Link>
          </p>
        )}
        <p>© 2026 MinkBot 2.0. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
