"use client";

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { cpf as cpfValidator } from "cpf-cnpj-validator";
import { QRCodeSVG } from 'qrcode.react';

import { api } from '@/services/api';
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

  const [selectedPlan, setSelectedPlan] = useState<string | null>('1');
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
      try {
        const { data } = await api.get<{ id: string; group_name?: string; plan_id: number }>(`/group/${slug}`);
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
      // O valor é calculado pela API (plano FULL); não enviamos amount.
      const response = await api.post('/payments/pix', {
        group_id: group.id,
        payer_name: kycForm.getValues('fullName'),
        payer_document: kycForm.getValues('cpf').replace(/\D/g, ''),
        plan_type: 'FULL',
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

  return (
    <div className="min-h-screen bg-[#EAEBFF] text-[#142F54] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white border border-[#3B67A4]/20 rounded-3xl p-8 shadow-xl space-y-6">
        <div className="flex items-center gap-4 border-b border-[#3B67A4]/20 pb-4">
          <div className="w-12 h-12 bg-[#142F54] rounded-2xl flex items-center justify-center">
            <img src="/minkhead.png" alt="MinkBot" className="w-7 h-7 object-contain brightness-0 invert" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#142F54]">Assinatura MinkBot Full</h1>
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
            <div className="p-4 bg-[#EAEBFF]/60 rounded-2xl border border-[#3B67A4]/20">
              <p className="text-xs font-bold text-[#142F54] uppercase tracking-wider">Plano Selecionado</p>
              <p className="text-lg font-black text-[#142F54] mt-1">MinkBot Full (Ilimitado)</p>
              <p className="text-sm font-bold text-emerald-600 mt-0.5">R$ 39,90 / mês</p>
            </div>

            <Button
              onClick={() => setFormKYCOpen(true)}
              className="w-full bg-[#142F54] hover:bg-[#1b3963] text-white font-bold py-3.5 rounded-2xl shadow-md"
            >
              Pagar com PIX (R$ 39,90)
            </Button>
          </div>
        )}

        <FormKYC
          isOpen={formKYCOpen}
          onOpenChange={setFormKYCOpen}
          title="Preencha o formulário"
          description="Informe seus dados para gerar o Pix."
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
        <PaymentVerified selectedPlan={selectedPlan} isOpen={paymentCheckedOpen} onOpenChange={setPaymentCheckedOpen} title="Pagamento aprovado!" />
        <Toaster position="top-center" />
      </div>
    </div>
  );
}
