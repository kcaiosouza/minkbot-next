"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AuthCard from "@/components/others/authCard";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmation) {
      toast.error("As senhas não são iguais.");
      return;
    }
    setLoading(true);
    try {
      const token = new URLSearchParams(window.location.search).get("token") ?? "";
      await api.post("/auth/reset-password", { token, password });
      toast.success("Senha alterada! Entre com a nova senha.");
      router.push("/login");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Não foi possível alterar a senha. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Criar nova senha" subtitle="Use pelo menos 6 caracteres">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input type="password" aria-label="Nova senha" placeholder="Nova senha" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required className="h-11" />
        <Input type="password" aria-label="Repita a nova senha" placeholder="Repita a nova senha" minLength={6} value={confirmation} onChange={(e) => setConfirmation(e.target.value)} required className="h-11" />
        <Button type="submit" disabled={loading} className="w-full bg-[#142F54] hover:bg-[#1b3963] text-white font-semibold">
          {loading ? "Salvando..." : "Salvar nova senha"}
        </Button>
      </form>
      <p className="mt-6 text-center text-xs">
        <Link href="/esqueci-senha" className="text-[#142F54] font-semibold hover:underline">Pedir um novo link</Link>
      </p>
    </AuthCard>
  );
}
