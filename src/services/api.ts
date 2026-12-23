import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://api-minkbot.minklab.cloud",
});

if (typeof window !== "undefined") {
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("minkbot_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
}

let botOnlineRequest: Promise<boolean> | null = null;

/** Status do bot no WhatsApp, consultado uma vez por carregamento. Falha na API conta como instável. */
export function getBotOnline(): Promise<boolean> {
  botOnlineRequest ??= api
    .get("/status")
    .then((res) => res.data?.bot?.whatsapp === "ready")
    .catch(() => false);
  return botOnlineRequest;
}

export const FULL_PLAN_PRICE = 39.90;

export interface FeatureItem {
  slug: string;
  name: string;
  command: string;
  description: string;
  category: "STICKERS" | "AI" | "UTILITIES" | "MODERATION" | "GAMES" | "AUDIO";
  is_free_by_default: boolean;
  free_monthly_limit: number | null;
  addon_price: number;
  badge?: string;
}

export const CATALOG_FALLBACK: FeatureItem[] = [
  // Grátis (addon_price: 0)
  {
    slug: "adedonha",
    name: "Adedonha & Jogos",
    command: "-adedonha | -eununca | -cc",
    description: "Jogos clássicos de grupo, enquetes de Eu Nunca, Cara ou Coroa, Gaydômetro e Match.",
    category: "GAMES",
    is_free_by_default: true,
    free_monthly_limit: null,
    addon_price: 0,
  },
  {
    slug: "cep",
    name: "Busca CEP Instantânea",
    command: "-cep <número>",
    description: "Consulta logradouro, bairro, cidade e estado de qualquer CEP do Brasil.",
    category: "UTILITIES",
    is_free_by_default: true,
    free_monthly_limit: null,
    addon_price: 0,
  },
  {
    slug: "cotacao",
    name: "Cotações & Cripto",
    command: "-dolar | -euro | -bitcoin",
    description: "Cotação comercial e criptomoedas em tempo real com variação de 24h.",
    category: "UTILITIES",
    is_free_by_default: true,
    free_monthly_limit: null,
    addon_price: 0,
  },
  {
    slug: "feriados",
    name: "Calendário de Feriados",
    command: "-feriados <ano>",
    description: "Lista todos os feriados nacionais do ano.",
    category: "UTILITIES",
    is_free_by_default: true,
    free_monthly_limit: null,
    addon_price: 0,
  },
  {
    slug: "rachar",
    name: "Rachar Conta do Rolê",
    command: "-rachar <valor> <pessoas>",
    description: "Divide a conta do churrasco ou jantar entre a galera sem erro.",
    category: "UTILITIES",
    is_free_by_default: true,
    free_monthly_limit: null,
    addon_price: 0,
  },
  {
    slug: "boasvindas",
    name: "Boas-vindas Automáticas",
    command: "-boasvindas <texto>",
    description: "Recepciona novos membros automaticamente marcando quem entrou.",
    category: "MODERATION",
    is_free_by_default: true,
    free_monthly_limit: null,
    addon_price: 0,
  },

  // Figurinhas & Utilidades Intermediárias
  {
    slug: "figurinha",
    name: "Figurinha Instantânea",
    command: "-s | -sr | -tpf | -emojimix",
    description: "Cria figurinhas de fotos, vídeos, textos e emojis, ou transforma figurinha em imagem.",
    category: "STICKERS",
    is_free_by_default: false,
    free_monthly_limit: 10,
    addon_price: 4.90,
  },
  {
    slug: "figurinhasom",
    name: "Figurinha com Som",
    command: "-ss",
    description: "Transforma qualquer vídeo curto em uma figurinha animada que toca áudio no WhatsApp!",
    category: "STICKERS",
    is_free_by_default: false,
    free_monthly_limit: 3,
    addon_price: 7.90,
    badge: "NOVO",
  },
  {
    slug: "cnpj",
    name: "Consulta CNPJ Receita",
    command: "-cnpj <número>",
    description: "Razão social, situação cadastral, CNAE, endereço e quadro de sócios em segundos.",
    category: "UTILITIES",
    is_free_by_default: false,
    free_monthly_limit: 5,
    addon_price: 3.90,
    badge: "UTIL",
  },
  {
    slug: "fipe",
    name: "Tabela FIPE Veículos",
    command: "-fipe <marca modelo>",
    description: "Preço médio atualizado de carros na Tabela FIPE direto no grupo.",
    category: "UTILITIES",
    is_free_by_default: false,
    free_monthly_limit: 5,
    addon_price: 3.90,
  },
  {
    slug: "infoplaca",
    name: "Consulta Placa Veicular",
    command: "-infoplaca <placa>",
    description: "Retorna marca, modelo, ano, cor e município de veículos.",
    category: "UTILITIES",
    is_free_by_default: false,
    free_monthly_limit: 2,
    addon_price: 5.90,
  },
  {
    slug: "lembrete",
    name: "Lembretes Inteligentes",
    command: "-lembrete <tempo> <texto>",
    description: "Agenda alertas no grupo (ex: -lembrete 30m Reunião) e marca você na hora exata.",
    category: "UTILITIES",
    is_free_by_default: false,
    free_monthly_limit: 5,
    addon_price: 2.90,
  },
  {
    slug: "sorteio",
    name: "Sorteio no Grupo",
    command: "-sorteio <prêmio>",
    description: "Sorteia um membro aleatório do grupo ao vivo e marca o vencedor.",
    category: "MODERATION",
    is_free_by_default: false,
    free_monthly_limit: 3,
    addon_price: 2.90,
  },
  {
    slug: "marcartodos",
    name: "Marcar Todos",
    command: "-todos",
    description: "Chama a atenção de todos os membros do grupo em uma única mensagem.",
    category: "MODERATION",
    is_free_by_default: false,
    free_monthly_limit: 5,
    addon_price: 2.90,
  },
  {
    slug: "antilink",
    name: "Proteção Anti-Link",
    command: "-antilink on | off",
    description: "Apaga automaticamente links enviados por quem não é admin do grupo.",
    category: "MODERATION",
    is_free_by_default: false,
    free_monthly_limit: 0,
    addon_price: 4.90,
    badge: "ADMIN",
  },

  // IA & Processamento Pesado de Áudio/Imagem (Mais caros)
  {
    slug: "mink",
    name: "Mink AI",
    command: "-mink <pergunta>",
    description: "Assistente de IA com contexto das últimas mensagens do grupo.",
    category: "AI",
    is_free_by_default: false,
    free_monthly_limit: 2,
    addon_price: 12.90,
    badge: "IA",
  },
  {
    slug: "resumo",
    name: "Resumo Inteligente com IA",
    command: "-resumo",
    description: "Responda uma mensagem antiga com -resumo e a IA resume toda a fofoca e decisões do grupo até agora.",
    category: "AI",
    is_free_by_default: false,
    free_monthly_limit: 2,
    addon_price: 11.90,
    badge: "IA",
  },
  {
    slug: "imagine",
    name: "Gerador de Imagens IA",
    command: "-imagine <prompt>",
    description: "Cria imagens inéditas por inteligência artificial direto no chat.",
    category: "AI",
    is_free_by_default: false,
    free_monthly_limit: 2,
    addon_price: 9.90,
    badge: "IA",
  },
  {
    slug: "mehumilhe",
    name: "Roast / Stand-up IA",
    command: "-mehumilhe",
    description: "Analisa uma foto enviada no grupo e faz um stand-up comedy afiado.",
    category: "AI",
    is_free_by_default: false,
    free_monthly_limit: 2,
    addon_price: 8.90,
    badge: "IA",
  },
  {
    slug: "piorfinal",
    name: "Pior Final",
    command: "-piorfinal",
    description: "O bot conta o começo de uma história, cada um inventa o pior final e a IA dá as notas e zoa todo mundo.",
    category: "GAMES",
    is_free_by_default: false,
    free_monthly_limit: 2,
    addon_price: 7.90,
    badge: "NOVO",
  },
  {
    slug: "ytaudio",
    name: "YouTube, Voz & Memes",
    command: "-yta | -apt | -tpa | -removerbg",
    description: "Baixa áudio do YouTube, transcreve áudios longos em texto, converte texto em voz e remove fundo de fotos.",
    category: "AUDIO",
    is_free_by_default: false,
    free_monthly_limit: 2,
    addon_price: 8.90,
  },
];
