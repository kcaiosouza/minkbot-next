"use client";

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { cpf as cpfValidator } from "cpf-cnpj-validator";
import { QRCodeSVG } from 'qrcode.react';

import { api, CATALOG_FALLBACK, FULL_PLAN_PRICE } from '@/services/api';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import SelectPaymentMethod from '@/components/dialogs/selectPaymentMethod';
import FormKYC from '@/components/dialogs/formsKYC';
import PaymentPIX from '@/components/dialogs/paymentPIX';
import PaymentVerified from '@/components/dialogs/paymentVerified';

import { MdOutlinePix } from "react-icons/md";
import { IoCard } from "react-icons/io5";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import CPFInput from '@/components/ui/cpfInput';
import { Textarea } from '@/components/ui/textarea';
import ConfettiScreen from '@/components/others/confettiScreen';

type Group = {
  id: string;
  group_id: string;
  group_name: string;
  plan_id: number | string;
  created_at?: string;
  updated_at?: string;
}

type GroupProps = {
  group?: Group;
}

/** Módulo vendido avulso, ao lado do Full. */
type ModuleOffer = { slug: string; name: string; price: number; description?: string };

const DEFAULT_MODULE = 'figurinha';

const FULL_BENEFITS = [
  'Figurinhas com e sem som, sem limite mensal',
  'IA: perguntas, resumo do grupo e imagens',
  'Áudio do YouTube, transcrição e voz',
  'Consulta de CNPJ, FIPE e placa',
  'Anti-link, sorteio e marcar todos',
];

const formatBRL = (value: number) => `R$ ${value.toFixed(2).replace('.', ',')}`;

function moduleFromCatalog(slug: string): ModuleOffer | null {
  const item = CATALOG_FALLBACK.find((f) => f.slug === slug && f.addon_price > 0);
  return item ? { slug, name: item.name, price: item.addon_price, description: item.description } : null;
}

/** O preço vem da API, que é quem cobra; o catálogo do site só completa a descrição ou cobre uma falha. */
async function loadModule(slug: string): Promise<ModuleOffer | null> {
  const local = moduleFromCatalog(slug);
  try {
    const { data } = await api.get<{ features: { slug: string; name: string; addon_price: number }[] }>('/features');
    const found = data.features.find((f) => f.slug === slug && f.addon_price > 0);
    return found ? { slug, name: found.name, price: found.addon_price, description: local?.description } : null;
  } catch {
    return local;
  }
}

const FormSchema = z.object({
  cupom: z.string().nullable().optional(),
});

const KYCFormSchema = z.object({
  cpf: z
    .string()
    .nonempty("CPF é obrigatório.")
    .refine((val) => cpfValidator.isValid(val), {
      message: "CPF inválido.",
    }),
  fullName: z
    .string()
    .nonempty("Nome completo é obrigatório.")
    .refine((val) => val.trim().split(" ").length >= 2, {
      message: "Digite seu nome completo.",
    }),
});

export default function PaymentPage() {
  const params = useParams();
  const slug = (params?.slug as string) || 'demo-group';

  const [group, setGroup] = useState<Group>({
    id: slug,
    group_id: slug,
    group_name: 'Grupo WhatsApp',
    plan_id: 1,
    created_at: '',
    updated_at: ''
  });
  const [loading, setLoading] = useState<boolean>(true);

  const [moduleOffer, setModuleOffer] = useState<ModuleOffer | null>(null);
  const [plan, setPlan] = useState<'FULL' | 'CUSTOM'>('FULL');
  const [formKYCOpen, setFormKYCOpen] = useState<boolean>(false);
  const [paymentPIXOpen, setPaymentPIXOpen] = useState<boolean>(false);
  const [isVerifyPayment, setIsVerifyPayment] = useState<boolean>(false);
  const [paymentCheckedOpen, setPaymentCheckedOpen] = useState<boolean>(false);
  const [pixCopiaCola, setPixCopiaCola] = useState<string>('');
  const [responsePaymentData, setResponsePaymentData] = useState<any>(null);

  const [groupNotFound, setGroupNotFound] = useState<boolean>(false);
  // useRef: o setInterval precisa enxergar o id atual para conseguir parar.
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  useEffect(() => stopPolling, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado para a área de transferência!');
  };

  useEffect(() => {
    async function fetchGroup() {
      // ?modulo= vem da mensagem de limite do bot: abre já com o módulo que a pessoa tentou usar.
      const requested = new URLSearchParams(window.location.search).get('modulo');
      try {
        const [{ data }, requestedOffer] = await Promise.all([
          api.get<{ id: string; group_name?: string; plan_id: number }>(`/group/${slug}`),
          loadModule(requested || DEFAULT_MODULE),
        ]);
        const offer = requestedOffer ?? (requested ? await loadModule(DEFAULT_MODULE) : null);
        // Quem já tem o Full só renova: o módulo avulso não acrescenta nada.
        if (data.plan_id !== 2) {
          setModuleOffer(offer);
          if (requested && offer?.slug === requested) setPlan('CUSTOM');
        }
        setGroup({
          id: data.id,
          group_id: data.id,
          group_name: data.group_name || 'Grupo WhatsApp',
          plan_id: data.plan_id ?? 0,
        });
      } catch (err) {
        setGroupNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    fetchGroup();
  }, [slug]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });

  const kycForm = useForm<z.infer<typeof KYCFormSchema>>({
    resolver: zodResolver(KYCFormSchema),
    defaultValues: {
      cpf: '',
      fullName: '',
    }
  });

  function onSubmit(data: z.infer<typeof FormSchema>) {}

  function onKYCSubmit(data: z.infer<typeof KYCFormSchema>) {
    setFormKYCOpen(false);
    setPaymentPIXOpen(true);
    handlePaymentPIX();
  }

  async function handlePaymentPIX() {
    stopPolling();
    setPixCopiaCola('');
    try {
      // O valor é calculado pela API; não enviamos amount.
      const response = await api.post('/payments/pix', {
        group_id: group.id,
        payer_name: kycForm.getValues('fullName'),
        payer_document: kycForm.getValues('cpf').replace(/\D/g, ''),
        plan_type: plan,
        selected_features: plan === 'CUSTOM' && moduleOffer ? [moduleOffer.slug] : undefined,
      });

      const { pix_copy_paste: copyPaste, payment_id: paymentId } = response.data ?? {};
      if (!copyPaste || !paymentId) {
        setPaymentPIXOpen(false);
        toast.error("A cobrança Pix não retornou um código válido. Tente novamente.");
        return;
      }

      setResponsePaymentData(response.data);
      setPixCopiaCola(copyPaste);
      pollRef.current = setInterval(() => {
        checkPaymentStatus(paymentId);
      }, 5000);
    } catch (error: any) {
      setPaymentPIXOpen(false);
      toast.error(error.response?.data?.error || "Erro ao gerar pagamento PIX. Tente novamente.");
    }
  }

  async function checkPaymentStatus(paymentId: string) {
    try {
      const response = await api.get(`/payments/${paymentId}/status`);
      if (response.data.status === 'APPROVED') {
        stopPolling();
        setPaymentPIXOpen(false);
        setPaymentCheckedOpen(true);
      } else if (response.data.status === 'EXPIRED' || response.data.status === 'FAILED') {
        stopPolling();
        setPaymentPIXOpen(false);
        toast.error("Este Pix expirou. Gere um novo pagamento.");
      }
    } catch (error) {}
  }

  const isModule = plan === 'CUSTOM' && moduleOffer !== null;
  const price = isModule ? moduleOffer.price : FULL_PLAN_PRICE;
  const productName = isModule ? moduleOffer.name : 'MinkBot Full';

  const planCard = (selected: boolean) =>
    `w-full text-left p-4 rounded-2xl border-2 transition-colors cursor-pointer ${
      selected ? 'border-[#142F54] bg-[#EAEBFF]/60' : 'border-[#3B67A4]/20 bg-white hover:border-[#3B67A4]/50'
    }`;

  const fullCard = (
    <button key="full" type="button" role="radio" aria-checked={!isModule} onClick={() => setPlan('FULL')} className={planCard(!isModule)}>
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-black">MinkBot Full</span>
        <span className="font-bold text-emerald-700 whitespace-nowrap">{formatBRL(FULL_PLAN_PRICE)}/mês</span>
      </span>
      <ul className="mt-2 space-y-1 text-sm">
        {FULL_BENEFITS.map((benefit) => (
          <li key={benefit} className="flex gap-2"><span aria-hidden className="text-emerald-700">✓</span>{benefit}</li>
        ))}
      </ul>
      <span className="block mt-2 text-xs text-[#3B67A4]">Dividindo em 10 pessoas, dá {formatBRL(FULL_PLAN_PRICE / 10)} para cada.</span>
    </button>
  );

  const moduleCard = moduleOffer && (
    <button key="module" type="button" role="radio" aria-checked={isModule} onClick={() => setPlan('CUSTOM')} className={planCard(isModule)}>
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-black">Só {moduleOffer.name}</span>
        <span className="font-bold text-emerald-700 whitespace-nowrap">{formatBRL(moduleOffer.price)}/mês</span>
      </span>
      <span className="block mt-1 text-sm">{moduleOffer.description ?? 'Esse comando liberado para o grupo inteiro.'} Sem limite mensal.</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#EAEBFF] text-[#142F54] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white border border-[#3B67A4]/20 rounded-3xl p-8 shadow-xl space-y-6">
        <div className="flex items-center gap-4 border-b border-[#3B67A4]/20 pb-4">
          <div className="w-12 h-12 bg-[#142F54] rounded-2xl flex items-center justify-center">
            <img src="/minkhead.png" alt="MinkBot" className="w-7 h-7 object-contain brightness-0 invert" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#142F54]">Libere o MinkBot no grupo</h1>
            <p className="text-xs text-[#3B67A4]">Grupo: {group.group_name}</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : groupNotFound ? (
          <div className="p-4 bg-red-50 rounded-2xl border border-red-200 text-sm text-red-700">
            Não encontramos este grupo. Digite <strong>-comprar</strong> novamente no grupo do WhatsApp para receber um link atualizado.
          </div>
        ) : (
          <div className="space-y-4">
            <div role="radiogroup" aria-label="Escolha o plano" className="space-y-3">
              {moduleCard}
              {fullCard}
            </div>

            <Button
              onClick={() => setFormKYCOpen(true)}
              className="w-full bg-[#142F54] hover:bg-[#1b3963] text-white font-bold py-3.5 rounded-2xl shadow-md"
            >
              Liberar no grupo por {formatBRL(price)}
            </Button>
            <p className="text-xs text-center text-[#3B67A4]">
              Pix • Vale 30 dias para o grupo inteiro • Libera logo após o pagamento • Sem renovação automática
            </p>
          </div>
        )}

        <FormKYC
          isOpen={formKYCOpen}
          onOpenChange={setFormKYCOpen}
          title={`${productName}: ${formatBRL(price)}`}
          description="Informe o nome e o CPF de quem vai pagar para gerar o Pix."
        >
          <Form {...kycForm}>
            <form onSubmit={kycForm.handleSubmit(onKYCSubmit)} className="flex flex-col gap-4 w-full">
              <FormField
                control={kycForm.control}
                name="cpf"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CPF</FormLabel>
                    <FormControl>
                      <CPFInput {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={kycForm.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome completo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full bg-[#142F54] hover:bg-[#3B67A4] text-white cursor-pointer">
                Gerar Pix
              </Button>
            </form>
          </Form>
        </FormKYC>
        <PaymentPIX
          isOpen={paymentPIXOpen}
          onOpenChange={setPaymentPIXOpen}
          title="Realize o pagamento"
          description="Escaneie o QR Code ou copie o código para pagar."
        >
          <div className="flex flex-col items-center space-y-3">
            {pixCopiaCola ? (
              <>
                <QRCodeSVG value={pixCopiaCola} size={180} />
                <Button onClick={() => copyToClipboard(pixCopiaCola)} className="bg-[#142F54] text-white text-xs">
                  Copiar PIX Copia e Cola
                </Button>
              </>
            ) : (
              <>
                <Skeleton className="h-[180px] w-[180px]" />
                <p className="text-xs text-[#3B67A4]">Gerando Pix...</p>
              </>
            )}
          </div>
        </PaymentPIX>
        <PaymentVerified
          productName={productName}
          message={isModule ? 'Já pode usar sem limite mensal no grupo de WhatsApp. Obrigado!' : 'Todos os comandos já estão liberados no grupo de WhatsApp. Manda -comandos lá para ver a lista. Obrigado!'}
          isOpen={paymentCheckedOpen} onOpenChange={setPaymentCheckedOpen} title="Pagamento aprovado!" />
        <Toaster position="top-center" />
      </div>
    </div>
  );
}
