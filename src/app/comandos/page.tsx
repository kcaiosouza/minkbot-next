"use client";

import React, { useState } from "react";
import Link from "next/link";

interface CommandItem {
  command: string;
  name: string;
  category: "STICKERS" | "AI & PRODUTIVIDADE" | "CONSULTAS & UTILIDADES" | "ÁUDIO & VÍDEO" | "IMAGENS & MEMES" | "JOGOS & DIVERSÃO" | "MODERAÇÃO";
  description: string;
  syntax: string;
}

const ALL_COMMANDS: CommandItem[] = [
  // Stickers
  { command: "-s", name: "Figurinha Instantânea", category: "STICKERS", description: "Cria figurinhas estáticas ou animadas a partir de fotos, GIFs e vídeos.", syntax: "-s (enviado com foto ou vídeo)" },
  { command: "-ss", name: "Figurinha com Som", category: "STICKERS", description: "Transforma qualquer vídeo curto em uma figurinha animada que toca áudio no WhatsApp!", syntax: "-ss (enviado com vídeo curto)" },
  { command: "-sr", name: "Figurinha para Imagem", category: "STICKERS", description: "Devolve a figurinha como foto. Se ela for animada, volta como vídeo.", syntax: "-sr (respondendo a uma figurinha)" },
  { command: "-tpf", name: "Texto para Figurinha", category: "STICKERS", description: "Escreve o seu texto (até 200 letras) em uma figurinha.", syntax: "-tpf bom dia, grupo" },
  { command: "-emojimix", name: "Mistura de Emojis", category: "STICKERS", description: "Junta dois emojis em uma figurinha só. Nem todo par combina.", syntax: "-emojimix 😂 🔥" },

  // AI & Produtividade
  { command: "-mink", name: "Mink AI", category: "AI & PRODUTIVIDADE", description: "Assistente de IA com contexto das últimas mensagens do grupo.", syntax: "-mink <sua pergunta>" },
  { command: "-resumo", name: "Resumo de Fofocas por IA", category: "AI & PRODUTIVIDADE", description: "Resume a conversa do grupo. Responda a uma mensagem antiga para resumir a partir dela.", syntax: "-resumo" },
  { command: "-lembrete", name: "Lembretes Inteligentes", category: "AI & PRODUTIVIDADE", description: "Agenda alertas no grupo e marca você na hora exata.", syntax: "-lembrete 30m Reunião" },

  // Consultas & Utilidades
  { command: "-cnpj", name: "Consulta CNPJ Receita", category: "CONSULTAS & UTILIDADES", description: "Razão social, situação cadastral, atividade, endereço e sócios em segundos.", syntax: "-cnpj 00000000000191" },
  { command: "-cep", name: "Busca CEP Instantânea", category: "CONSULTAS & UTILIDADES", description: "Consulta logradouro, bairro, cidade e estado de qualquer CEP.", syntax: "-cep 01001000" },
  { command: "-fipe", name: "Tabela FIPE Veículos", category: "CONSULTAS & UTILIDADES", description: "Preço médio atualizado de carros na Tabela FIPE.", syntax: "-fipe honda civic" },
  { command: "-dolar", name: "Cotação Dólar", category: "CONSULTAS & UTILIDADES", description: "Cotação comercial do dólar em tempo real.", syntax: "-dolar" },
  { command: "-euro", name: "Cotação Euro", category: "CONSULTAS & UTILIDADES", description: "Cotação comercial do euro em tempo real.", syntax: "-euro" },
  { command: "-bitcoin", name: "Cotação Bitcoin", category: "CONSULTAS & UTILIDADES", description: "Cotação do Bitcoin e criptomoedas com variação de 24h.", syntax: "-bitcoin" },
  { command: "-ethereum", name: "Cotação Ethereum", category: "CONSULTAS & UTILIDADES", description: "Cotação do Ethereum em tempo real.", syntax: "-ethereum" },
  { command: "-feriados", name: "Calendário Feriados", category: "CONSULTAS & UTILIDADES", description: "Lista todos os feriados nacionais do ano.", syntax: "-feriados 2026" },
  { command: "-infoplaca", name: "Consulta Placa Veicular", category: "CONSULTAS & UTILIDADES", description: "Retorna marca, modelo, ano, cor e município de veículos.", syntax: "-infoplaca ABC1D23" },
  { command: "-infouser", name: "Info de Usuário", category: "CONSULTAS & UTILIDADES", description: "Exibe informações públicas do contato mencionado.", syntax: "-infouser @membro" },
  { command: "-gcpf", name: "Gerador de CPF", category: "CONSULTAS & UTILIDADES", description: "Gera um CPF de mentirinha, com números válidos, para usar em testes.", syntax: "-gcpf" },
  { command: "-vcpf", name: "Validador de CPF", category: "CONSULTAS & UTILIDADES", description: "Verifica se um número de CPF é válido.", syntax: "-vcpf 000.000.000-00" },
  { command: "-rachar", name: "Rachar Conta", category: "CONSULTAS & UTILIDADES", description: "Divide a conta do churrasco ou jantar entre as pessoas.", syntax: "-rachar 150 4" },

  // Áudio & Vídeo
  { command: "-yta", name: "Baixar Áudio YouTube", category: "ÁUDIO & VÍDEO", description: "Baixa o áudio de um vídeo do YouTube direto no chat.", syntax: "-yta <link do youtube>" },
  { command: "-apt", name: "Áudio para Texto", category: "ÁUDIO & VÍDEO", description: "Transcreve áudios longos enviados no grupo em texto legível.", syntax: "-apt (respondendo a um áudio)" },
  { command: "-tpa", name: "Texto para Áudio", category: "ÁUDIO & VÍDEO", description: "Converte qualquer texto em uma mensagem de voz realista.", syntax: "-tpa Olá galera do grupo" },
  { command: "-estourar", name: "Estourar Áudio", category: "ÁUDIO & VÍDEO", description: "Aumenta o volume e distorce um áudio enviado para efeito cômico.", syntax: "-estourar (respondendo a um áudio)" },
  { command: "-vozfina", name: "Voz Fina / Esquilo", category: "ÁUDIO & VÍDEO", description: "Deixa a voz do áudio fininha, igual à de um esquilo.", syntax: "-vozfina (respondendo a um áudio)" },

  // Imagens & Memes
  { command: "-imagine", name: "Gerador de Imagens IA", category: "IMAGENS & MEMES", description: "Cria imagens inéditas por inteligência artificial.", syntax: "-imagine gato astronauta cyberpunk" },
  { command: "-mehumilhe", name: "Roast / Stand-up IA", category: "IMAGENS & MEMES", description: "Analisa uma foto enviada e faz um stand-up comedy afiado.", syntax: "-mehumilhe (enviado com foto)" },
  { command: "-removerbg", name: "Remover Fundo de Foto", category: "IMAGENS & MEMES", description: "Remove o fundo de imagens instantaneamente.", syntax: "-removerbg (enviado com foto)" },
  { command: "-bolsonaro", name: "Montagem Bolsonaro", category: "IMAGENS & MEMES", description: "Faz uma montagem com a sua foto e o Bolsonaro.", syntax: "-bolsonaro (enviado com foto)" },
  { command: "-lula", name: "Montagem Lula", category: "IMAGENS & MEMES", description: "Faz uma montagem com a sua foto e o Lula.", syntax: "-lula (enviado com foto)" },

  // Jogos & Diversão
  { command: "-piorfinal", name: "Pior Final", category: "JOGOS & DIVERSÃO", description: "O bot conta o começo de uma história e cada jogador inventa o pior final. A IA dá as notas e monta o ranking. Depois que votarem na enquete, mande -piorfinal iniciar.", syntax: "-piorfinal" },
  { command: "-adedonha", name: "Adedonha / Stop", category: "JOGOS & DIVERSÃO", description: "Sorteia um tema e uma letra para a galera jogar.", syntax: "-adedonha" },
  { command: "-eununca", name: "Eu Nunca", category: "JOGOS & DIVERSÃO", description: "Gera perguntas picantes ou divertidas de Eu Nunca.", syntax: "-eununca" },
  { command: "-cc", name: "Cara ou Coroa", category: "JOGOS & DIVERSÃO", description: "Joga uma moeda para decidir no grupo.", syntax: "-cc" },
  { command: "-ww", name: "O Que Assistir", category: "JOGOS & DIVERSÃO", description: "Sugere um filme para quem não sabe o que assistir.", syntax: "-ww" },
  { command: "-depressao", name: "Frases Desmotivacionais", category: "JOGOS & DIVERSÃO", description: "Manda aquela frase pessimista para descontrair.", syntax: "-depressao" },
  { command: "-gaydometro", name: "Gaydômetro", category: "JOGOS & DIVERSÃO", description: "Mede o nível de zoeira do membro mencionado.", syntax: "-gaydometro @membro" },
  { command: "-match", name: "Calculadora de Match", category: "JOGOS & DIVERSÃO", description: "Calcula a compatibilidade entre dois membros.", syntax: "-match @pessoa1 @pessoa2" },
  { command: "-tnc", name: "Tomar no C*", category: "JOGOS & DIVERSÃO", description: "Respostas zoadas automáticas.", syntax: "-tnc @membro" },
  { command: "-roletarussa", name: "Roleta Russa", category: "JOGOS & DIVERSÃO", description: "Sorteia um membro e REMOVE ele do grupo. Só admins, e o bot precisa ser admin.", syntax: "-roletarussa" },
  { command: "-jooj", name: "Efeito Jooj", category: "IMAGENS & MEMES", description: "Espelha metade da foto, com resultados engraçados.", syntax: "-jooj (enviado com foto)" },

  // Moderação
  { command: "-ban", name: "Remover do Grupo", category: "MODERAÇÃO", description: "Tira do grupo a pessoa marcada ou a dona da mensagem respondida. Só admins, e o bot precisa ser admin.", syntax: "-ban @membro" },
  { command: "-promover", name: "Promover a Admin", category: "MODERAÇÃO", description: "Transforma a pessoa em admin do grupo. Só admins, e o bot precisa ser admin.", syntax: "-promover @membro" },
  { command: "-rebaixar", name: "Rebaixar Admin", category: "MODERAÇÃO", description: "Faz a pessoa deixar de ser admin do grupo. Só admins, e o bot precisa ser admin.", syntax: "-rebaixar @admin" },
  { command: "-fechar", name: "Fechar Grupo", category: "MODERAÇÃO", description: "Deixa só os admins mandarem mensagem. Só admins, e o bot precisa ser admin.", syntax: "-fechar" },
  { command: "-abrir", name: "Abrir Grupo", category: "MODERAÇÃO", description: "Libera o grupo para todo mundo falar de novo. Só admins, e o bot precisa ser admin.", syntax: "-abrir" },
  { command: "-todos", name: "Marcar Todos", category: "MODERAÇÃO", description: "Marca todos os membros do grupo. Só admins.", syntax: "-todos" },
  { command: "-boasvindas", name: "Boas-vindas Automáticas", category: "MODERAÇÃO", description: "Configura a mensagem de recepção para novos membros. Só admins.", syntax: "-boasvindas Olá seja bem-vindo!" },
  { command: "-antilink", name: "Proteção Anti-Link", category: "MODERAÇÃO", description: "Apaga automaticamente links de quem não é admin. Só admins ativam.", syntax: "-antilink on | off" },
  { command: "-sorteio", name: "Sorteio ao Vivo", category: "MODERAÇÃO", description: "Sorteia um membro aleatório do grupo.", syntax: "-sorteio Pix de R$ 50" },

  // Sistema
  { command: "-vincular", name: "Vincular ao Painel", category: "MODERAÇÃO", description: "Manda no privado do admin o código para controlar o grupo pelo site. Só admins.", syntax: "-vincular" },
  { command: "-recuperar", name: "Recuperar Grupo", category: "MODERAÇÃO", description: "Troca a conta que controla o grupo no site, mantendo o plano. Um admin pede e o criador ou outro admin confirma.", syntax: "-recuperar" },
  { command: "-comprar", name: "Assinar um Plano", category: "MODERAÇÃO", description: "Manda o link para assinar ou renovar o plano do grupo.", syntax: "-comprar" },
  { command: "-ajuda", name: "Central de Ajuda", category: "MODERAÇÃO", description: "Mostra o plano do grupo e como começar.", syntax: "-ajuda" },
  { command: "-comandos", name: "Lista de Comandos", category: "MODERAÇÃO", description: "Envia o link com todos os comandos disponíveis.", syntax: "-comandos" },
];

export default function ComandosPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("TODOS");
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const categories = [
    "TODOS",
    "STICKERS",
    "AI & PRODUTIVIDADE",
    "CONSULTAS & UTILIDADES",
    "ÁUDIO & VÍDEO",
    "IMAGENS & MEMES",
    "JOGOS & DIVERSÃO",
    "MODERAÇÃO",
  ];

  const filteredCommands = ALL_COMMANDS.filter((item) => {
    const matchesCategory = selectedCategory === "TODOS" || item.category === selectedCategory;
    const matchesSearch =
      item.command.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopy = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#EAEBFF] text-[#142F54] font-sans selection:bg-[#3B67A4] selection:text-white">
      {/* Navbar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#EAEBFF]/85 border-b border-[#3B67A4]/20 px-4 lg:px-12 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <img src="/minkhead.png" alt="MinkBot" className="w-9 h-9 object-contain" />
            <span className="text-xl font-black tracking-tight text-[#142F54]">
              MinkBot <span className="text-[#3B67A4] font-light">2.0</span>
            </span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#142F54]/80">
          <Link href="/#modulos" className="hover:text-[#3B67A4] transition-colors">
            Módulos
          </Link>
          <Link href="/comandos" className="text-[#3B67A4] font-bold">
            Comandos
          </Link>
          <Link href="/#como-funciona" className="hover:text-[#3B67A4] transition-colors">
            Como Adicionar
          </Link>
          <Link href="/#planos" className="hover:text-[#3B67A4] transition-colors">
            Planos
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/register"
            className="px-5 py-2.5 rounded-xl bg-[#3B67A4] hover:bg-[#3B67A4]/90 text-white font-bold text-sm shadow-lg shadow-[#3B67A4]/20 transition-all"
          >
            Criar Conta Grátis
          </Link>
        </div>
      </header>

      {/* Hero Header */}
      <section className="py-12 px-4 text-center max-w-4xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3B67A4]/15 border border-[#3B67A4]/30 text-xs font-semibold text-[#142F54]">
          Guia de Referência Oficial
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-[#142F54]">
          Todos os Comandos do MinkBot 2.0
        </h1>
        <p className="text-[#142F54]/80 text-base max-w-2xl mx-auto">
          Consulte a sintaxe de cada comando para utilizar diretamente no seu grupo de WhatsApp. Digite <code className="bg-white px-2 py-0.5 rounded font-mono text-[#3B67A4]">-comandos</code> no chat a qualquer momento.
        </p>

        {/* Search input */}
        <div className="pt-4 max-w-xl mx-auto">
          <input
            type="text"
            placeholder="Buscar comando... ex: -ss, figurinha, cnpj, resumo"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-5 py-3.5 rounded-2xl bg-white border border-[#3B67A4]/30 text-[#142F54] placeholder-[#142F54]/40 shadow-md focus:outline-none focus:ring-2 focus:ring-[#3B67A4]"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? "bg-[#3B67A4] text-white shadow"
                  : "bg-white text-[#142F54] hover:bg-[#3B67A4]/10 border border-[#3B67A4]/20"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Commands Grid */}
      <section className="py-12 px-4 lg:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCommands.length === 0 ? (
            <div className="col-span-full text-center py-16 text-[#142F54]/60">
              Nenhum comando encontrado para sua busca.
            </div>
          ) : (
            filteredCommands.map((item) => (
              <div
                key={item.command}
                className="bg-white border border-[#3B67A4]/20 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#3B67A4]/15 text-[#142F54]">
                      {item.category}
                    </span>
                    <button
                      onClick={() => handleCopy(item.syntax)}
                      className="text-xs font-bold text-[#3B67A4] hover:underline"
                    >
                      {copiedCmd === item.syntax ? "Copiado!" : "Copiar"}
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-[#142F54]">{item.name}</h3>

                  <div className="bg-[#0D203A] text-emerald-300 font-mono text-xs px-3 py-2 rounded-xl border border-[#3B67A4]/30 select-all">
                    {item.syntax}
                  </div>

                  <p className="text-xs text-[#142F54]/75 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#142F54] border-t border-[#3B67A4]/30 py-12 px-4 lg:px-12 text-center text-xs text-white/70 space-y-4 mt-20">
        <div className="flex items-center justify-center gap-2 font-black text-white text-base">
          <img src="/minkhead.png" alt="MinkBot" className="w-7 h-7 object-contain brightness-0 invert" />
          MinkBot <span className="text-[#3B67A4] font-light">2.0</span>
        </div>
        <p>WhatsApp é uma marca registrada da Meta Platforms Inc. O MinkBot não possui vínculo oficial com o WhatsApp.</p>
        <p>© 2026 MinkBot 2.0. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
