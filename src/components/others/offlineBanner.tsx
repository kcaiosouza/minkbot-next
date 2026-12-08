import { BOT_OFFLINE } from "@/lib/botStatus";

export default function OfflineBanner() {
  if (!BOT_OFFLINE) return null;

  return (
    <div
      role="status"
      className="bg-red-600 text-white px-4 py-3 text-center text-sm sm:text-base font-semibold"
    >
      <span className="inline-block bg-white text-red-700 font-black text-xs px-2 py-0.5 rounded mr-2 align-middle">
        BOT OFFLINE
      </span>
      O MinkBot ainda está em desenvolvimento e não está funcionando no momento. Por favor, não mande mensagem para o número do bot.
    </div>
  );
}
