"use client";

import AuthScreen from "@/components/AuthScreen";
import Shell from "@/components/Shell";
import { useAuth } from "@/lib/auth";

export default function Home() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#060908] grid place-items-center">
        <div className="p-[34px] rounded-[12px] border border-[#1c2921] bg-[#0a0e0c] flex items-center gap-3.5">
          <span className="w-[7px] h-[7px] rounded-full bg-[#39ff88] shadow-[0_0_10px_#39ff8870] animate-pulse" />
          <span className="text-[11px] font-mono tracking-[1.5px] text-[#849188]">
            CARREGANDO SESSÃO
          </span>
        </div>
      </div>
    );
  }

  if (user == null) return <AuthScreen />;

  return <Shell />;
}
