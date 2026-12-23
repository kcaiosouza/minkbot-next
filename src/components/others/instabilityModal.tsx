"use client";

import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { BOT_OFFLINE } from "@/lib/botStatus";
import { getBotOnline } from "@/services/api";

/** Aviso em tela cheia quando o /status diz que o bot está instável. Reaparece a cada carregamento do site. */
export default function InstabilityModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Com BOT_OFFLINE ligado, a faixa do layout já dá o aviso.
    if (BOT_OFFLINE) return;
    getBotOnline().then((online) => setOpen(!online));
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        // Só fecha pelos botões (ou Esc), para ninguém dispensar o aviso com um clique fora sem querer.
        onInteractOutside={(e) => e.preventDefault()}
        className="bg-white border-[#3B67A4]/30 rounded-3xl text-[#142F54] text-center justify-items-center sm:max-w-md"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100">
          <TriangleAlert className="h-7 w-7 text-amber-600" aria-hidden="true" />
        </div>
        <DialogTitle className="text-2xl font-black leading-tight">O MinkBot está temporariamente instável</DialogTitle>
        <DialogDescription className="text-base text-[#142F54]/80">
          Identificamos uma instabilidade no nosso número do WhatsApp. Por isso, o bot pode demorar ou deixar de
          responder aos comandos nos grupos.
        </DialogDescription>
        <div className="w-full rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-bold">Previsão de retorno</p>
          <p className="text-sm text-[#142F54]/80">
            Já estamos trabalhando na solução, que pode levar algumas horas.
          </p>
        </div>
        <p className="text-sm text-[#142F54]/80">Pedimos desculpas pelo transtorno e agradecemos a paciência.</p>
        <DialogClose asChild>
          <Button className="w-full bg-[#3B67A4] hover:bg-[#3B67A4]/90 text-white font-bold">Entendi</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
