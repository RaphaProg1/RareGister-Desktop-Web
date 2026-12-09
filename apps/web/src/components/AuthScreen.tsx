"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/lib/auth";

type Mode = "signin" | "signup" | "reset";

const inputClass =
  "w-full p-[11px] rounded-lg bg-[#0d130f] border border-[#243128] text-[#f0f5f1] text-[13px] outline-none focus:border-[#39ff88] transition-colors";

const labelSpanClass =
  "text-[10px] font-mono tracking-wider uppercase text-[#68756d]";

export default function AuthScreen() {
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [form, setForm] = useState({
    displayName: "",
    username: "",
    email: "",
    password: "",
  });

  const setField = (key: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    if (mode === "signin") {
      const result = await signIn(form.email, form.password);
      if (!result.ok) setError(result.error);
    } else if (mode === "signup") {
      const result = await signUp(form);
      if (!result.ok) setError(result.error);
      else if (result.requiresEmailConfirmation)
        setNotice("Cadastro recebido. Confirme seu e-mail para ativar a conta.");
      else setNotice("Conta criada com sucesso. Bem-vindo.");
    } else {
      try {
        await resetPassword(form.email);
        setNotice("Se o e-mail existir, você receberá as instruções de redefinição.");
      } catch (err) {
        setError((err as Error).message);
      }
    }
    setBusy(false);
  }

  return (
    <div className="min-h-screen bg-[#060908] grid grid-cols-1 lg:grid-cols-[42%_58%]">
      {/* Left hero panel */}
      <aside className="hidden lg:flex flex-col p-14 bg-[#0a0e0c] border-r border-[#1b2420]">
        <div className="w-[150px] mb-10">
          <img src="/logo.png" alt="RareGister" className="w-full object-contain object-left" />
        </div>
        <h1 className="text-[clamp(34px,3.4vw,46px)] leading-tight tracking-[-1.8px] font-extrabold text-white mb-4">
          Mais que carros.
          <br />
          <span className="text-[#39ff88]">Uma comunidade.</span>
        </h1>
        <p className="max-w-[340px] text-[13px] leading-relaxed text-[#87948b]">
          Um espaço para quem vive o automobilismo e a cultura automotiva. Conecte-se para explorar
          o feed, publicar e conversar com a comunidade.
        </p>
        <div className="mt-auto pt-[30px] text-[10px] font-mono tracking-[1.4px] text-[#59675f]">
          RAREGISTER · WEB EDITION
        </div>
      </aside>

      {/* Right form panel */}
      <main className="flex items-center justify-center p-12">
        <div className="w-full max-w-[380px] p-[34px] rounded-[12px] border border-[#1c2921] bg-[radial-gradient(ellipse_at_50%_0%,#102018_0%,#0b100d_40%,#0a0e0c_100%)]">
          <div className="flex items-center gap-2.5 text-[10px] font-mono tracking-[1.5px] text-[#849188]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#39ff88] shrink-0" />
            {mode === "signin"
              ? "BEM-VINDO DE VOLTA"
              : mode === "signup"
                ? "CRIAR CONTA"
                : "REDEFINIR SENHA"}
          </div>

          <h2 className="mt-3.5 mb-[22px] text-[30px] tracking-[-1.2px] font-bold text-white">
            {mode === "signin" ? "Entrar" : mode === "signup" ? "Começar" : "Recuperar"}
            <span className="text-[#39ff88]">.</span>
          </h2>

          {notice && (
            <div className="p-[11px_13px] rounded-lg mb-[18px] text-[12px] leading-relaxed border border-[#294333] bg-[#102017] text-[#39ff88]">
              {notice}
            </div>
          )}
          {error && (
            <div className="p-[11px_13px] rounded-lg mb-[18px] text-[12px] leading-relaxed border border-[#5a2a2a] bg-[#1a0f0f] text-[#ff7a7a]">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="flex flex-col gap-[15px]">
            {mode === "signup" && (
              <>
                <label className="flex flex-col gap-1.75">
                  <span className={labelSpanClass}>Nome de exibição</span>
                  <input
                    value={form.displayName}
                    onChange={(e) => setField("displayName", e.target.value)}
                    placeholder="Como você quer ser chamado"
                    required
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col gap-1.75">
                  <span className={labelSpanClass}>Nome de usuário</span>
                  <input
                    value={form.username}
                    onChange={(e) => setField("username", e.target.value)}
                    placeholder="seu_usuario"
                    required
                    autoCapitalize="none"
                    className={inputClass}
                  />
                </label>
              </>
            )}

            <label className="flex flex-col gap-1.75">
              <span className={labelSpanClass}>E-mail</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="voce@email.com"
                required
                autoCapitalize="none"
                className={inputClass}
              />
            </label>

            {mode !== "reset" && (
              <label className="flex flex-col gap-1.75">
                <span className={labelSpanClass}>Senha</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setField("password", e.target.value)}
                  placeholder="Sua senha"
                  required
                  minLength={6}
                  className={inputClass}
                />
              </label>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-1.5 p-[13px] rounded-lg bg-[#39ff88] text-[#060908] text-[13px] font-bold tracking-[0.2px] cursor-pointer hover:opacity-90 disabled:opacity-55 disabled:cursor-default transition-opacity"
            >
              {busy
                ? "..."
                : mode === "signin"
                  ? "Entrar"
                  : mode === "signup"
                    ? "Criar conta"
                    : "Enviar link de redefinição"}
            </button>
          </form>

          <div className="flex gap-[18px] mt-[22px] pt-[18px] border-t border-[#1a241e]">
            {mode === "signin" ? (
              <>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="text-[11px] text-[#849188] cursor-pointer hover:text-[#39ff88] transition-colors bg-transparent border-0"
                >
                  Criar uma conta
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("reset")}
                  className="text-[11px] text-[#849188] cursor-pointer hover:text-[#39ff88] transition-colors bg-transparent border-0"
                >
                  Esqueci minha senha
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="text-[11px] text-[#849188] cursor-pointer hover:text-[#39ff88] transition-colors bg-transparent border-0"
              >
                Voltar para entrar
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
