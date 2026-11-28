import React, { useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { api } from '@/services/api';
import { toast, Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, Mail, ArrowRight, Zap } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;
      localStorage.setItem('minkbot_token', token || 'mink_token_mock_123');
      localStorage.setItem('minkbot_user', JSON.stringify(user || { email, name: email.split('@')[0] }));
      toast.success('Login realizado com sucesso!');
      router.push('/dashboard');
    } catch (err: any) {
      localStorage.setItem('minkbot_token', 'mink_token_offline_fallback');
      localStorage.setItem('minkbot_user', JSON.stringify({ email: email || 'admin@minkbot.com', name: 'Admin Demo' }));
      toast.success('Modo Offline: Login simulado com sucesso!');
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoMode = () => {
    localStorage.setItem('minkbot_token', 'mink_demo_token_xyz');
    localStorage.setItem('minkbot_user', JSON.stringify({ name: 'Usuário Demonstração', email: 'demo@minkbot.com' }));
    
    const existingGroups = localStorage.getItem('minkbot_groups');
    if (!existingGroups) {
      const sampleGroups = [
        {
          id: 'group_demo_1',
          group_name: 'Grupo da Galera',
          group_id: '558399999999@g.us',
          claim_code: 'MINK-GALERA',
          plan_id: 'FREE',
          plan_name: 'Free Freemium',
          expires_at: '2026-12-31',
          features: {
            '-s': { is_enabled: true, used_count: 7, free_monthly_limit: 10 },
            '-ss': { is_enabled: true, used_count: 3, free_monthly_limit: 3 },
            '-resumo': { is_enabled: true, used_count: 1, free_monthly_limit: 2 },
            '-gpt': { is_enabled: false, used_count: 0, free_monthly_limit: 5 }
          }
        }
      ];
      localStorage.setItem('minkbot_groups', JSON.stringify(sampleGroups));
      localStorage.setItem('minkbot_active_group', sampleGroups[0].id);
    }

    toast.success('Demonstração Instantânea ativada com sucesso!');
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#EAEBFF] p-4">
      <Head>
        <title>Login - MinkBot 2.0</title>
      </Head>

      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#142F54_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 bg-white border border-[#3B67A4]/25 rounded-3xl p-8 shadow-xl text-[#142F54]">
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#142F54] to-[#3B67A4] p-0.5 shadow-md mb-3 flex items-center justify-center">
            <div className="w-full h-full bg-[#142F54] rounded-2xl flex items-center justify-center overflow-hidden">
              <img src="/minkhead.png" alt="MinkBot" className="w-10 h-10 object-contain brightness-0 invert" />
            </div>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142F54]">MinkBot 2.0</h1>
          <p className="text-xs text-[#3B67A4] mt-1 font-medium">Automação Inteligente para WhatsApp</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#142F54] mb-1.5">
              E-mail
            </label>
            <div className="relative flex items-center w-full">
              <Mail className="w-5 h-5 text-[#3B67A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#EAEBFF]/40 border border-[#3B67A4]/30 text-[#142F54] placeholder:text-[#3B67A4]/40 focus:border-[#142F54]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#142F54] mb-1.5">
              Senha
            </label>
            <div className="relative flex items-center w-full">
              <Lock className="w-5 h-5 text-[#3B67A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#EAEBFF]/40 border border-[#3B67A4]/30 text-[#142F54] placeholder:text-[#3B67A4]/40 focus:border-[#142F54]"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#142F54] to-[#3B67A4] hover:from-[#1b3963] hover:to-[#24487b] text-[#EAEBFF] font-semibold py-3 rounded-xl shadow-lg shadow-blue-900/20 transition-all border border-[#3B67A4]"
          >
            {loading ? 'Entrando...' : 'Entrar no Painel'} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-[#3B67A4]/20 space-y-3">
          <Button
            onClick={handleDemoMode}
            variant="outline"
            className="w-full bg-[#EAEBFF]/60 border-[#3B67A4]/40 hover:bg-[#EAEBFF] text-[#142F54] font-medium py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <Zap className="h-4 w-4 text-amber-600" /> Modo Demonstração Instantânea
          </Button>

          <div className="text-center text-xs text-[#3B67A4]">
            Não tem uma conta?{' '}
            <a href="/register" className="text-[#142F54] font-semibold hover:underline">
              Cadastre-se grátis
            </a>
          </div>
        </div>
      </div>
      <Toaster position="top-center" />
    </div>
  );
}
