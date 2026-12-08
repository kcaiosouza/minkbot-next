"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AuthCard from "@/components/others/authCard";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email: email.trim() });
      setMessage(data.message);
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Não foi possível enviar o e-mail. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Esqueci minha senha" subtitle="Enviamos um link para você criar uma nova">
      {message ? (
        <p className="text-sm text-center text-[#142F54]">{message} Confira também a caixa de spam.</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input type="email" aria-label="E-mail" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-11" />
          <Button type="submit" disabled={loading} className="w-full bg-[#142F54] hover:bg-[#1b3963] text-white font-semibold">
            {loading ? "Enviando..." : "Enviar link"}
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-xs">
        <Link href="/login" className="text-[#142F54] font-semibold hover:underline">Voltar ao login</Link>
      </p>
    </AuthCard>
  );
}
