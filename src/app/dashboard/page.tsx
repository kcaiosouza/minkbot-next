"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { api, CATALOG_FALLBACK, FULL_PLAN_PRICE } from '@/services/api';
import { BOT_OFFLINE } from '@/lib/botStatus';
import { toast, Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { QRCodeSVG } from 'qrcode.react';
import {
  Users, Plus, Link as LinkIcon, LogOut, AlertTriangle,
  CreditCard, Sparkles, Copy, Settings, BarChart3,
  Sticker, Search, Shield, Gamepad2, Volume2, Cpu, Wrench
} from 'lucide-react';

type PaymentRecord = {
  id: string;
  amount: number;
  status: 'APPROVED' | 'PENDING' | 'FAILED' | 'EXPIRED' | 'REFUNDED';
  created_at: string;
};

const PAYMENT_STATUS_LABEL: Record<PaymentRecord['status'], string> = {
  APPROVED: 'Aprovado com sucesso',
  PENDING: 'Aguardando pagamento',
  FAILED: 'Falhou',
  EXPIRED: 'Pix vencido, gere outro',
  REFUNDED: 'Devolvido',
};

const PAID_MODULES = CATALOG_FALLBACK.filter((f) => f.addon_price > 0);

const formatBRL = (value: number) => `R$ ${value.toFixed(2).replace('.', ',')}`;

type FeatureState = {
  is_enabled: boolean;
  /** Valor que está salvo na API; só o que difere dele é enviado ao salvar. */
  saved_enabled: boolean;
  used_count: number;
  free_monthly_limit: number;
  /** Sem cota: grupo no Full ou módulo avulso pago. */
  unlimited: boolean;
};

type Group = {
  id: string;
  group_name: string;
  group_id: string;
  claim_code?: string;
  plan_id: string;
  plan_name: string;
  expires_at: string;
  features: Record<string, FeatureState>;
  payments: PaymentRecord[];
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'modules' | 'limits' | 'subscription'>('modules');
  const [loadingGroups, setLoadingGroups] = useState(true);

  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [claimCodeInput, setClaimCodeInput] = useState('');

  const [showPixModal, setShowPixModal] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<'FULL' | 'CUSTOM'>('FULL');
  const [checkoutSlugs, setCheckoutSlugs] = useState<string[]>([]);
  const [payerName, setPayerName] = useState('');
  const [payerCpf, setPayerCpf] = useState('');
  const [pixData, setPixData] = useState<{ qr_code: string; copy_paste: string; payment_id: string } | null>(null);

  useEffect(() => {
    localStorage.removeItem('minkbot_groups');
    localStorage.removeItem('minkbot_active_group');

    const token = localStorage.getItem('minkbot_token');
    if (!token) {
      router.push('/login');
      return;
    }
    const storedUser = localStorage.getItem('minkbot_user');
    if (storedUser) {
      try { setUser(JSON.parse(storedUser)); } catch (e) { setUser({ name: 'Admin', email: 'admin@minkbot.com' }); }
    }

    loadGroups();
  }, [router]);

  // Enquanto o Pix estiver aberto, consulta o status até ser aprovado.
  useEffect(() => {
    const paymentId = pixData?.payment_id;
    if (!paymentId) return;

    let stopped = false;
    const timer = setInterval(async () => {
      try {
        const { data } = await api.get(`/payments/${paymentId}/status`);
        if (stopped) return;
        if (data?.status === 'APPROVED') {
          stopped = true;
          clearInterval(timer);
          toast.success('Pagamento aprovado! Plano liberado. 🎉');
          setShowPixModal(false);
          setPixData(null);
          loadGroups(activeGroupId ?? undefined);
        } else if (data?.status === 'EXPIRED' || data?.status === 'FAILED') {
          stopped = true;
          clearInterval(timer);
          toast.error('Esta cobrança Pix expirou ou falhou. Gere uma nova.');
          setPixData(null);
        }
      } catch {}
    }, 5000);

    return () => {
      stopped = true;
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pixData?.payment_id]);

  const loadGroups = async (preferredActiveId?: string) => {
    setLoadingGroups(true);
    try {
      const res = await api.get('/panel/groups');
      const rawGroups = Array.isArray(res.data?.groups) ? res.data.groups : (Array.isArray(res.data) ? res.data : []);
      
      const mappedGroups: Group[] = rawGroups.map((g: any) => {
        const usageMap: Record<string, number> = {};
        if (Array.isArray(g.usages)) {
          g.usages.forEach((u: any) => {
            if (u.feature_slug) usageMap[u.feature_slug] = u.used_count || 0;
          });
        }

        const featMap: Record<string, FeatureState> = {};
        const apiFeatures = Array.isArray(g.features) ? g.features : [];
        const isFull = g.plan_type === 'FULL' && (!g.plan_expires_at || new Date(g.plan_expires_at) > new Date());

        CATALOG_FALLBACK.forEach((cf: any) => {
          const found = apiFeatures.find((f: any) => (f.slug || f.feature_slug || f.feature?.slug) === cf.slug);
          // Mesma regra do /bot/authorize: o limite personalizado só vale para módulo pago.
          const isPaid = Boolean(found?.paid_until && new Date(found.paid_until) > new Date());
          const monthlyLimit = (isPaid ? found.custom_monthly_limit : null) ?? found?.feature?.free_monthly_limit ?? cf.free_monthly_limit ?? 10;
          // Sem registro na API o bot libera o módulo (dentro do plano), então aqui ele aparece ligado.
          const isEnabled = found ? Boolean(found.is_enabled) : true;
          const used = usageMap[cf.slug] ?? 0;

          featMap[cf.slug] = {
            is_enabled: isEnabled,
            saved_enabled: isEnabled,
            used_count: used,
            free_monthly_limit: monthlyLimit,
            unlimited: isFull || (isPaid && found.custom_monthly_limit == null)
          };
        });

        const paymentsMapped: PaymentRecord[] = Array.isArray(g.payments) ? g.payments.map((p: any) => ({
          id: p.id || ('pay_' + Math.random()),
          amount: Number(p.amount || 39.90),
          status: p.status || 'PENDING',
          created_at: p.created_at ? new Date(p.created_at).toLocaleString('pt-BR') : 'Agora'
        })) : [];

        let planName = 'Free Freemium';
        if (g.plan_type === 'FULL') planName = 'MinkBot Full Ilimitado';
        else if (g.plan_type === 'CUSTOM') planName = 'Plano Personalizado';

        let expiresStr = 'Sem expiração (Free)';
        if (g.plan_expires_at) {
          expiresStr = new Date(g.plan_expires_at).toLocaleDateString('pt-BR');
        }

        return {
          id: g.id || g.group_id || 'group_1',
          group_name: g.name || g.group_name || 'Grupo Sem Nome',
          group_id: g.group_wid || g.group_id || '558399999999@g.us',
          claim_code: g.claim_code || '',
          plan_id: g.plan_type || g.plan_id || 'FREE',
          plan_name: planName,
          expires_at: expiresStr,
          features: featMap,
          payments: paymentsMapped
        };
      });

      setGroups(mappedGroups);
      if (mappedGroups.length > 0) {
        const targetId = preferredActiveId || activeGroupId || mappedGroups[0].id;
        const exists = mappedGroups.some(g => g.id === targetId);
        setActiveGroupId(exists ? targetId : mappedGroups[0].id);
      } else {
        setActiveGroupId(null);
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        localStorage.removeItem('minkbot_token');
        localStorage.removeItem('minkbot_user');
        router.push('/login');
        return;
      }
      setGroups([]);
      setActiveGroupId(null);
      toast.error('Não foi possível carregar seus grupos.');
    } finally {
      setLoadingGroups(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('minkbot_token');
    localStorage.removeItem('minkbot_user');
    toast.success('Sessão encerrada com sucesso!');
    router.push('/login');
  };

  const activeGroup = groups.find(g => g.id === activeGroupId) || null;

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    let selectedFeatures: string[] = [];
    const preselected = localStorage.getItem('minkbot_preselected_features');
    if (preselected) {
      try {
        const parsed = JSON.parse(preselected);
        if (Array.isArray(parsed)) selectedFeatures = parsed;
      } catch (e) {}
    }

    try {
      const res = await api.post('/panel/groups', {
        name: newGroupName.trim(),
        selected_features: selectedFeatures.length > 0 ? selectedFeatures : undefined
      });

      localStorage.removeItem('minkbot_preselected_features');
      // O que a pessoa montou na home já vem marcado na hora de assinar.
      setCheckoutSlugs(PAID_MODULES.map((f) => f.slug).filter((slug) => selectedFeatures.includes(slug)));
      setNewGroupName('');
      setShowAddGroupModal(false);
      toast.success('Grupo criado com sucesso!');
      await loadGroups(res.data?.group?.id);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro ao criar grupo.');
    }
  };

  const handleClaimGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimCodeInput.trim()) return;

    try {
      const res = await api.post('/panel/groups/claim', {
        claim_code: claimCodeInput.trim().toUpperCase()
      });

      setClaimCodeInput('');
      setShowClaimModal(false);
      toast.success('Grupo vinculado com sucesso!');
      await loadGroups(res.data?.group?.id);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Código de vínculo inválido ou não encontrado.');
    }
  };

  const handleToggleFeature = (featureSlug: string) => {
    if (!activeGroup) return;
    const currentFeats = activeGroup.features || {};
    const targetFeat = currentFeats[featureSlug] || { is_enabled: true, saved_enabled: true, used_count: 0, free_monthly_limit: 10, unlimited: false };
    const currentVal = targetFeat.is_enabled;

    const updatedFeatures = {
      ...currentFeats,
      [featureSlug]: {
        ...targetFeat,
        is_enabled: !currentVal
      }
    };

    const updatedGroups = groups.map(g => g.id === activeGroup.id ? { ...g, features: updatedFeatures } : g);
    setGroups(updatedGroups);
  };

  const handleSaveModules = async () => {
    if (!activeGroup) return;
    const groupId = activeGroup.id;
    // Só o que o usuário mudou: mandar o catálogo inteiro gravaria módulos em que ele nem tocou.
    const changed = Object.entries(activeGroup.features)
      .filter(([, f]) => f.is_enabled !== f.saved_enabled)
      .map(([slug, f]) => ({ slug, is_enabled: f.is_enabled }));
    if (changed.length === 0) {
      toast.info('Nenhuma alteração para salvar.');
      return;
    }

    try {
      await api.put(`/panel/groups/${groupId}/features`, { features: changed });
      setGroups((prev) => prev.map((g) => {
        if (g.id !== groupId) return g;
        const features = { ...g.features };
        changed.forEach(({ slug, is_enabled }) => {
          features[slug] = { ...features[slug], saved_enabled: is_enabled };
        });
        return { ...g, features };
      }));
      toast.success('Módulos do grupo salvos com sucesso!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro ao salvar módulos.');
    }
  };

  const applyPreset = (presetType: 'free' | 'ai_utils' | 'all') => {
    if (!activeGroup) return;
    const newFeats = { ...(activeGroup.features || {}) };

    CATALOG_FALLBACK.forEach((feat: any) => {
      const slug = feat.slug;
      if (!newFeats[slug]) {
        newFeats[slug] = { is_enabled: true, saved_enabled: true, used_count: 0, free_monthly_limit: feat.free_monthly_limit ?? 10, unlimited: false };
      }

      if (presetType === 'free') {
        newFeats[slug].is_enabled = feat.addon_price === 0;
      } else if (presetType === 'ai_utils') {
        newFeats[slug].is_enabled = feat.category === 'AI' || feat.category === 'UTILITIES';
      } else if (presetType === 'all') {
        newFeats[slug].is_enabled = true;
      }
    });

    const updatedGroups = groups.map(g => g.id === activeGroup.id ? { ...g, features: newFeats } : g);
    setGroups(updatedGroups);
    toast.success('Preset aplicado com sucesso!');
  };

  const modulesTotal = PAID_MODULES.filter((f) => checkoutSlugs.includes(f.slug)).reduce((sum, f) => sum + f.addon_price, 0);
  // A partir do preço do Full, a API cobra o Full e libera tudo.
  const modulesReachFull = modulesTotal >= FULL_PLAN_PRICE;
  const checkoutPrice = checkoutPlan === 'FULL' ? FULL_PLAN_PRICE : Math.min(modulesTotal, FULL_PLAN_PRICE);

  const openCheckout = (plan: 'FULL' | 'CUSTOM') => {
    setCheckoutPlan(plan);
    setPixData(null);
    setShowPixModal(true);
  };

  const handleGeneratePix = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payerName || !payerCpf) {
      toast.error('Preencha o Nome e CPF para emitir o Pix.');
      return;
    }

    try {
      // O valor é calculado pela API; não enviamos amount.
      const res = await api.post('/payments/pix', {
        group_id: activeGroup?.id,
        payer_name: payerName,
        payer_document: payerCpf,
        plan_type: checkoutPlan,
        selected_features: checkoutPlan === 'CUSTOM' ? checkoutSlugs : undefined
      });
      const copyPasteStr: string | undefined = res.data?.pix_copy_paste;
      const paymentId: string | undefined = res.data?.payment_id;
      if (!copyPasteStr || !paymentId) {
        toast.error('A cobrança Pix não retornou um código válido. Tente novamente.');
        await loadGroups(activeGroup?.id);
        return;
      }
      setPixData({
        payment_id: paymentId,
        qr_code: '',
        copy_paste: copyPasteStr
      });
      toast.success('QR Code Pix gerado com sucesso!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro ao gerar cobrança Pix.');
      await loadGroups(activeGroup?.id);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado para a área de transferência!');
  };

  const getCategoryIcon = (category: string) => {
    switch ((category || '').toUpperCase()) {
      case 'STICKERS': return <Sticker className="w-4 h-4 text-[#142F54]" />;
      case 'AI': return <Cpu className="w-4 h-4 text-[#142F54]" />;
      case 'UTILITIES': return <Search className="w-4 h-4 text-[#142F54]" />;
      case 'MODERATION': return <Shield className="w-4 h-4 text-[#142F54]" />;
      case 'GAMES': return <Gamepad2 className="w-4 h-4 text-[#142F54]" />;
      case 'AUDIO': return <Volume2 className="w-4 h-4 text-[#142F54]" />;
      default: return <Wrench className="w-4 h-4 text-[#142F54]" />;
    }
  };

  const limitedFeaturesList = CATALOG_FALLBACK.filter((f: any) => (f.free_monthly_limit ?? 0) > 0);
  let reachedLimitCount = 0;
  if (activeGroup) {
    limitedFeaturesList.forEach((f: any) => {
      const st = activeGroup.features[f.slug];
      const used = st?.used_count ?? 0;
      const limit = st?.free_monthly_limit ?? f.free_monthly_limit ?? 10;
      if (!st?.unlimited && used >= limit) reachedLimitCount++;
    });
  }

  return (
    <div className="h-screen overflow-hidden flex flex-col md:flex-row bg-[#EAEBFF] text-[#142F54] font-sans">
      {/* Sidebar / Groups List (Fixed Scroll) */}
      <aside className="w-full md:w-72 md:h-screen shrink-0 overflow-y-auto bg-white border-r border-[#3B67A4]/20 p-5 flex flex-col gap-4 shadow-sm z-20">
        <div className="flex items-center gap-3 pb-3 border-b border-[#3B67A4]/20">
          <div className="w-10 h-10 rounded-xl bg-[#142F54] flex items-center justify-center shrink-0">
            <img src="/minkhead.png" alt="MinkBot" className="w-6 h-6 object-contain brightness-0 invert" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-[#142F54] leading-tight">MinkBot 2.0</h1>
            <p className="text-[11px] text-[#3B67A4]">Painel de Controle</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#3B67A4] flex items-center gap-2">
            <Users className="h-4 w-4 text-[#142F54]" /> Grupos de WhatsApp
          </h2>
        </div>

        {loadingGroups ? (
          <div className="text-xs text-[#3B67A4] py-4 text-center">Carregando grupos...</div>
        ) : groups.length === 0 ? (
          <div className="p-3 bg-[#EAEBFF]/60 rounded-xl border border-[#3B67A4]/20 text-xs text-[#3B67A4] text-center">
            Nenhum grupo vinculado à sua conta ainda.
          </div>
        ) : (
          <div className="space-y-2 flex-1 overflow-y-auto">
            {groups.map((g) => {
              const isActive = g.id === activeGroupId;
              return (
                <div
                  key={g.id}
                  onClick={() => setActiveGroupId(g.id)}
                  className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${
                    isActive
                      ? 'bg-gradient-to-r from-[#142F54] to-[#3B67A4] text-white border-[#142F54] shadow-md'
                      : 'bg-[#EAEBFF]/40 border-[#3B67A4]/20 hover:bg-[#EAEBFF] text-[#142F54]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-semibold text-sm truncate ${isActive ? 'text-white' : 'text-[#142F54]'}`}>{g.group_name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${isActive ? 'bg-white/20 text-white' : 'bg-[#3B67A4]/15 text-[#3B67A4]'}`}>
                      {g.plan_id || 'FREE'}
                    </span>
                  </div>
                  <p className={`text-xs font-mono truncate ${isActive ? 'text-blue-100/80' : 'text-[#3B67A4]'}`}>{g.group_id}</p>
                  {g.claim_code && (
                    <p className={`text-[10px] mt-1 font-mono ${isActive ? 'text-yellow-300' : 'text-amber-700'}`}>Código: {g.claim_code}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="space-y-2 pt-2 border-t border-[#3B67A4]/20">
          <Button
            onClick={() => setShowAddGroupModal(true)}
            className="w-full bg-[#142F54] hover:bg-[#1b3963] text-white text-xs font-semibold py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" /> Adicionar Novo Grupo
          </Button>

          <Button
            onClick={() => setShowClaimModal(true)}
            variant="outline"
            className="w-full bg-white border-[#3B67A4]/40 hover:bg-[#EAEBFF] text-[#142F54] text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2"
          >
            <LinkIcon className="h-4 w-4 text-[#3B67A4]" /> Vincular Grupo Existente
          </Button>
        </div>
      </aside>

      {/* Main Content Area (Fixed Scroll Container) */}
      <div className="flex-1 md:h-screen overflow-y-auto flex flex-col">
        {/* Top Header - Dark Blue Highlight */}
        <header className="bg-gradient-to-r from-[#142F54] to-[#3B67A4] text-white px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-md shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden">
              <img src="/minkhead.png" alt="MinkBot" className="w-5 h-5 object-contain brightness-0 invert" />
            </div>
            <div>
              <p className="text-xs text-blue-100/80">
                {BOT_OFFLINE ? (
                  <span className="text-white font-semibold">Bot OFFLINE • em desenvolvimento</span>
                ) : (
                  <>
                    Bot Number: <span className="text-white font-semibold">+55 83 9616-6265</span>
                    <button onClick={() => copyToClipboard('+558396166265')} className="ml-1.5 text-blue-200 hover:text-white inline-flex items-center">
                      <Copy className="h-3 w-3" />
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white">{user?.name || 'Administrador'}</p>
              <p className="text-xs text-blue-100/70">{user?.email || 'admin@minkbot.com'}</p>
            </div>
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="text-red-200 hover:text-white hover:bg-red-500/20 border border-red-500/30"
            >
              <LogOut className="h-4 w-4 mr-1.5" /> Sair
            </Button>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8">
          {activeGroup ? (
            <div className="max-w-5xl mx-auto space-y-6">
              {/* Active Group Header Card */}
              <div className="bg-white border border-[#3B67A4]/20 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider bg-amber-500/15 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                      Plano Atual: {activeGroup.plan_name}
                    </span>
                    <span className="text-xs text-[#3B67A4]">Expira em: {activeGroup.expires_at}</span>
                  </div>
                  <h2 className="text-2xl font-black text-[#142F54]">{activeGroup.group_name}</h2>
                  <p className="text-xs text-[#3B67A4] font-mono mt-1">ID: {activeGroup.group_id}{activeGroup.claim_code ? ` | Envie no grupo: -vincular ${activeGroup.claim_code}` : ''}</p>
                </div>

                <div className="flex items-center gap-2 bg-[#EAEBFF] p-1.5 rounded-2xl border border-[#3B67A4]/25">
                  <button
                    onClick={() => setActiveTab('modules')}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                      activeTab === 'modules' ? 'bg-[#142F54] text-white shadow-md' : 'text-[#3B67A4] hover:text-[#142F54]'
                    }`}
                  >
                    <Settings className="h-3.5 w-3.5" /> Módulos
                  </button>
                  <button
                    onClick={() => setActiveTab('limits')}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                      activeTab === 'limits' ? 'bg-[#142F54] text-white shadow-md' : 'text-[#3B67A4] hover:text-[#142F54]'
                    }`}
                  >
                    <BarChart3 className="h-3.5 w-3.5" /> Consumo & Limites
                  </button>
                  <button
                    onClick={() => setActiveTab('subscription')}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                      activeTab === 'subscription' ? 'bg-[#142F54] text-white shadow-md' : 'text-[#3B67A4] hover:text-[#142F54]'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" /> Assinatura & Pix
                  </button>
                </div>
              </div>

              {/* TAB 1: MODULES */}
              {activeTab === 'modules' && (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#3B67A4]/20 shadow-sm">
                    <div>
                      <h3 className="text-sm font-bold text-[#142F54]">Módulos do Grupo ("Monte seu Bot")</h3>
                      <p className="text-xs text-[#3B67A4]">Ative ou desative os comandos de inteligência e utilidades para este grupo.</p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <Button onClick={() => applyPreset('free')} variant="outline" size="sm" className="bg-[#EAEBFF] border-[#3B67A4]/30 text-xs h-8 text-[#142F54]">
                        Ativar Só Grátis
                      </Button>
                      <Button onClick={() => applyPreset('ai_utils')} variant="outline" size="sm" className="bg-[#EAEBFF] border-[#3B67A4]/30 text-xs h-8 text-[#142F54]">
                        Pacote Utilidades + IA
                      </Button>
                      <Button onClick={() => applyPreset('all')} variant="outline" size="sm" className="bg-[#EAEBFF] border-[#3B67A4]/30 text-xs h-8 text-[#142F54]">
                        Ativar Todos
                      </Button>
                      <Button onClick={handleSaveModules} className="bg-[#142F54] hover:bg-[#1b3963] text-xs font-semibold h-8 text-white">
                        Salvar Módulos
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {CATALOG_FALLBACK.map((feature: any) => {
                      const feats = activeGroup.features || {};
                      const featState = feats[feature.slug] ?? { is_enabled: true, used_count: 0, free_monthly_limit: feature.free_monthly_limit ?? 10 };
                      const isEnabled = featState.is_enabled;
                      const commandSlug = feature.command || ('-' + feature.slug);

                      return (
                        <div
                          key={feature.slug}
                          className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                            isEnabled
                              ? 'bg-white border-[#3B67A4]/30 shadow-sm'
                              : 'bg-white/60 border-[#3B67A4]/15 opacity-70'
                          }`}
                        >
                          <div className="flex items-start gap-3 flex-1 min-w-0 pr-4">
                            <div className="w-8 h-8 rounded-lg bg-[#EAEBFF] text-[#142F54] flex items-center justify-center shrink-0 border border-[#3B67A4]/20 mt-0.5">
                              {getCategoryIcon(feature.category)}
                            </div>
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#142F54] text-white font-semibold shrink-0">
                                  {commandSlug}
                                </span>
                                <h4 className="font-bold text-sm text-[#142F54] truncate">{feature.name}</h4>
                              </div>
                              <p className="text-xs text-[#3B67A4] line-clamp-2">{feature.description}</p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleFeature(feature.slug)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                              isEnabled ? 'bg-[#142F54]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                                isEnabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: LIMITS */}
              {activeTab === 'limits' && (
                <div className="space-y-6">
                  {activeGroup.plan_id === 'FREE' && reachedLimitCount > 0 && (
                    <div className="p-4 bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-red-500/15 border border-amber-500/40 rounded-2xl flex items-center gap-3">
                      <div className="p-2 bg-amber-500/20 rounded-xl text-amber-700">
                        <AlertTriangle className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-amber-900">
                          Cota gratuita atingida em 1 ou mais módulos. Desbloqueie uso ilimitado por R$ 39,90/mês.
                        </p>
                        <p className="text-xs text-amber-800/80">Atualize para o plano completo e nunca mais fique sem recursos no grupo.</p>
                      </div>
                      <Button
                        onClick={() => setActiveTab('subscription')}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm"
                      >
                        Desbloquear Ilimitado
                      </Button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {limitedFeaturesList.map((f: any) => {
                      const st = activeGroup.features[f.slug] || { used_count: 0, free_monthly_limit: f.free_monthly_limit ?? 10, unlimited: false };
                      const used = st.used_count;
                      const limit = st.free_monthly_limit;
                      const isAlert = !st.unlimited && used >= limit;
                      const pct = st.unlimited ? 100 : Math.min(100, Math.round((used / limit) * 100));

                      return (
                        <div key={f.slug} className="bg-white border border-[#3B67A4]/20 p-5 rounded-2xl shadow-sm space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-sm text-[#142F54]">{f.name}</h4>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isAlert ? 'bg-red-500/15 text-red-700 border border-red-500/30' : 'bg-[#EAEBFF] text-[#3B67A4]'}`}>
                              {st.unlimited ? 'Ilimitado' : `${used} / ${limit}`}
                            </span>
                          </div>

                          <div className="w-full bg-[#EAEBFF] h-2.5 rounded-full overflow-hidden border border-[#3B67A4]/20">
                            <div
                              className={`h-full rounded-full ${isAlert ? 'bg-red-500' : 'bg-gradient-to-r from-[#142F54] to-[#3B67A4]'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          <p className="text-[11px] text-[#3B67A4]">
                            {st.unlimited ? `${used} usados este mês` : `${used} de ${limit} usados este mês`} {isAlert ? '(Limite Atingido!)' : ''}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: SUBSCRIPTION & PAYMENTS */}
              {activeTab === 'subscription' && (
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-[#142F54] to-[#3B67A4] border border-[#142F54] p-6 rounded-3xl shadow-lg text-white flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider bg-white/20 text-white px-3 py-1 rounded-full border border-white/30">
                          {activeGroup.plan_name}
                        </span>
                      </div>
                      <h3 className="text-xl font-black text-white">Assinatura MinkBot Full</h3>
                      <p className="text-xs text-blue-100/80 max-w-lg">
                        Tenha todos os comandos liberados sem limites de cota mensal para o grupo <strong className="text-white">{activeGroup.group_name}</strong> por apenas R$ 39,90/mês.
                      </p>
                    </div>

                    <Button
                      onClick={() => openCheckout('FULL')}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-3 rounded-2xl shadow-md flex items-center gap-2 border border-emerald-400"
                    >
                      <Sparkles className="h-4 w-4" /> Fazer Upgrade / Gerar Pix (R$ 39,90)
                    </Button>
                  </div>

                  {/* Módulos avulsos (plano CUSTOM) */}
                  <div className="bg-white border border-[#3B67A4]/20 rounded-3xl p-6 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-[#3B67A4]">Ou pague só pelos módulos que usa</h3>
                      <p className="text-xs text-[#3B67A4] mt-1">Cada módulo escolhido fica ilimitado por 30 dias neste grupo.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {PAID_MODULES.map((feature) => (
                        <label key={feature.slug} className="flex items-center gap-3 p-3 rounded-xl border border-[#3B67A4]/20 text-xs cursor-pointer hover:bg-[#EAEBFF]/50">
                          <input
                            type="checkbox"
                            checked={checkoutSlugs.includes(feature.slug)}
                            onChange={(e) => setCheckoutSlugs((prev) => e.target.checked ? [...prev, feature.slug] : prev.filter((s) => s !== feature.slug))}
                            className="h-4 w-4 accent-[#142F54]"
                          />
                          <span className="flex-1 font-semibold text-[#142F54]">{feature.name}</span>
                          <span className="text-[#3B67A4]">{formatBRL(feature.addon_price)}</span>
                        </label>
                      ))}
                    </div>
                    {modulesReachFull && (
                      <p className="text-xs font-semibold text-emerald-700">Sua seleção já custa o mesmo que o Full: você paga {formatBRL(FULL_PLAN_PRICE)} e leva tudo liberado.</p>
                    )}
                    <Button
                      onClick={() => openCheckout('CUSTOM')}
                      disabled={checkoutSlugs.length === 0}
                      className="bg-[#142F54] hover:bg-[#1b3963] text-white font-bold px-6 py-3 rounded-2xl"
                    >
                      Assinar módulos ({formatBRL(Math.min(modulesTotal, FULL_PLAN_PRICE))})
                    </Button>
                  </div>

                  {/* Payment Audit Table */}
                  <div className="bg-white border border-[#3B67A4]/20 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-[#3B67A4]">Histórico & Auditoria de Pagamentos</h3>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#3B67A4]/20 text-[#3B67A4]">
                            <th className="pb-3 font-semibold">ID Pagamento</th>
                            <th className="pb-3 font-semibold">Valor</th>
                            <th className="pb-3 font-semibold">Status</th>
                            <th className="pb-3 font-semibold">Data</th>
                            <th className="pb-3 font-semibold">Detalhes / Erro</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3B67A4]/10">
                          {activeGroup.payments.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="py-6 text-center text-[#3B67A4]">
                                Nenhum pagamento registrado para este grupo ainda.
                              </td>
                            </tr>
                          ) : (
                            activeGroup.payments.map((pay) => (
                              <tr key={pay.id} className="hover:bg-[#EAEBFF]/50">
                                <td className="py-3 font-mono text-[#142F54]">{pay.id}</td>
                                <td className="py-3 font-semibold">R$ {pay.amount.toFixed(2)}</td>
                                <td className="py-3">
                                  <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                                    pay.status === 'APPROVED' ? 'bg-green-500/15 text-green-700 border border-green-500/30' :
                                    pay.status === 'PENDING' ? 'bg-amber-500/15 text-amber-700 border border-amber-500/30' :
                                    'bg-red-500/15 text-red-700 border border-red-500/30'
                                  }`}>
                                    {pay.status}
                                  </span>
                                </td>
                                <td className="py-3 text-[#3B67A4]">{pay.created_at}</td>
                                <td className="py-3 text-[#142F54]">
                                  <span className={pay.status === 'APPROVED' ? 'text-green-700 font-medium' : 'text-[#3B67A4]'}>{PAYMENT_STATUS_LABEL[pay.status] ?? pay.status}</span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-2xl mx-auto my-12 bg-white border border-[#3B67A4]/25 rounded-3xl p-8 shadow-xl text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#142F54] to-[#3B67A4] mx-auto flex items-center justify-center">
                <img src="/minkhead.png" alt="MinkBot" className="w-10 h-10 object-contain brightness-0 invert" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-[#142F54]">Bem-vindo ao seu Painel MinkBot!</h2>
                <p className="text-sm text-[#3B67A4] max-w-md mx-auto">
                  Sua conta está pronta. Agora vincule seu grupo de WhatsApp usando o comando <code className="bg-[#EAEBFF] px-2 py-0.5 rounded font-mono text-[#142F54] font-bold">-vincular</code> no grupo ou cadastre um novo grupo abaixo.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <Button
                  onClick={() => setShowClaimModal(true)}
                  className="bg-[#142F54] hover:bg-[#1b3963] text-white font-semibold py-3 px-6 rounded-2xl shadow-md"
                >
                  Vincular Grupo com Código (-vincular)
                </Button>
                <Button
                  onClick={() => setShowAddGroupModal(true)}
                  variant="outline"
                  className="bg-white border-[#3B67A4]/40 hover:bg-[#EAEBFF] text-[#142F54] font-semibold py-3 px-6 rounded-2xl"
                >
                  Criar Novo Grupo
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL: ADD GROUP */}
      {showAddGroupModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#3B67A4]/30 rounded-3xl p-6 w-full max-w-md shadow-xl space-y-4 text-[#142F54]">
            <h3 className="text-lg font-bold text-[#142F54]">Adicionar Novo Grupo</h3>
            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B67A4] mb-1">Nome do Grupo</label>
                <Input
                  placeholder="Ex: Galera da firma"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  required
                  className="bg-[#EAEBFF]/50 border-[#3B67A4]/35 text-[#142F54]"
                />
              </div>
              <p className="text-xs text-[#3B67A4]">
                Depois de criar, um admin precisa enviar <code className="font-mono font-bold">-vincular</code> seguido do código do grupo no WhatsApp.
              </p>
              <div className="flex gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowAddGroupModal(false)} className="w-1/2 border-[#3B67A4]/30 text-[#142F54]">
                  Cancelar
                </Button>
                <Button type="submit" className="w-1/2 bg-[#142F54] hover:bg-[#1b3963] text-white">
                  Criar Grupo
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CLAIM GROUP */}
      {showClaimModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#3B67A4]/30 rounded-3xl p-6 w-full max-w-md shadow-xl space-y-4 text-[#142F54]">
            <h3 className="text-lg font-bold text-[#142F54]">Vincular Grupo Existente</h3>
            <p className="text-xs text-[#3B67A4]">Um admin envia <code className="text-amber-700 font-mono font-bold">-vincular</code> no grupo e o bot manda o código no privado. Digite-o aqui.</p>
            <form onSubmit={handleClaimGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B67A4] mb-1">Código Mink (MINK-XXXXXXXX)</label>
                <Input
                  placeholder="Ex: MINK-A89F2B7C"
                  value={claimCodeInput}
                  onChange={(e) => setClaimCodeInput(e.target.value.toUpperCase())}
                  required
                  className="bg-[#EAEBFF]/50 border-[#3B67A4]/35 text-[#142F54] font-mono uppercase"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowClaimModal(false)} className="w-1/2 border-[#3B67A4]/30 text-[#142F54]">
                  Cancelar
                </Button>
                <Button type="submit" className="w-1/2 bg-[#142F54] hover:bg-[#1b3963] text-white">
                  Vincular
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PIX PAYMENT */}
      {showPixModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#3B67A4]/30 rounded-3xl p-6 w-full max-w-md shadow-xl space-y-4 text-[#142F54]">
            <h3 className="text-lg font-bold text-[#142F54]">Gerar Pagamento Pix ({formatBRL(checkoutPrice)})</h3>

            {!pixData ? (
              <form onSubmit={handleGeneratePix} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B67A4] mb-1">Nome Completo do Pagador</label>
                  <Input
                    placeholder="Seu Nome"
                    value={payerName}
                    onChange={(e) => setPayerName(e.target.value)}
                    required
                    className="bg-[#EAEBFF]/50 border-[#3B67A4]/35 text-[#142F54]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B67A4] mb-1">CPF do Pagador</label>
                  <Input
                    placeholder="000.000.000-00"
                    value={payerCpf}
                    onChange={(e) => setPayerCpf(e.target.value)}
                    required
                    className="bg-[#EAEBFF]/50 border-[#3B67A4]/35 text-[#142F54]"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowPixModal(false)} className="w-1/2 border-[#3B67A4]/30 text-[#142F54]">
                    Cancelar
                  </Button>
                  <Button type="submit" className="w-1/2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                    Gerar QR Code
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 flex flex-col items-center">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#3B67A4]/20">
                  <QRCodeSVG value={pixData.copy_paste} size={180} />
                </div>
                <p className="text-xs text-center text-[#3B67A4]">Escaneie o QR Code acima com o aplicativo do seu banco ou copie o código abaixo:</p>
                <div className="w-full bg-[#EAEBFF]/60 p-3 rounded-xl border border-[#3B67A4]/30 font-mono text-[10px] text-[#142F54] truncate">
                  {pixData.copy_paste}
                </div>
                <Button
                  onClick={() => copyToClipboard(pixData.copy_paste)}
                  className="w-full bg-[#142F54] hover:bg-[#1b3963] text-white text-xs font-semibold"
                >
                  <Copy className="h-4 w-4 mr-2" /> Copiar Pix Copia e Cola
                </Button>
                <Button
                  onClick={async () => {
                    await loadGroups(activeGroup?.id);
                    setShowPixModal(false);
                    setPixData(null);
                    toast.success('Status de pagamento atualizado.');
                  }}
                  variant="outline"
                  className="w-full border-[#142F54] text-[#142F54] hover:bg-[#EAEBFF] text-xs font-semibold"
                >
                  Já paguei / Atualizar Status
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <Toaster position="top-center" />
    </div>
  );
}
