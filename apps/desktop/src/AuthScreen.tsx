import { useState, type FormEvent } from "react";
import logo from "./assets/logo-png.png";
import { useAuth } from "./lib/auth";
import "./Auth.css";

type Mode = "signin" | "signup" | "reset";

function AuthScreen() {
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
    <div className="auth-screen">
      <aside className="auth-hero">
        <div className="auth-brand">
          <img src={logo} alt="RareGister" />
        </div>
        <h1>
          Mais que carros.<br />
          <span>Uma comunidade.</span>
        </h1>
        <p>
          Um espaço para quem vive o automobilismo e a cultura automotiva.
          Conecte-se para explorar o feed, publicar e conversar com a comunidade.
        </p>
        <div className="auth-tag">RAREGISTER · DESKTOP EDITION</div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">
          <span className="auth-eyebrow">
            <span /> {mode === "signin" ? "BEM-VINDO DE VOLTA" : mode === "signup" ? "CRIAR CONTA" : "REDEFINIR SENHA"}
          </span>

          {mode === "signin" && <h2>Entrar<span>.</span></h2>}
          {mode === "signup" && <h2>Começar<span>.</span></h2>}
          {mode === "reset" && <h2>Recuperar<span>.</span></h2>}

          {notice && <div className="auth-notice">{notice}</div>}
          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={onSubmit} className="auth-form">
            {mode === "signup" && (
              <>
                <label>
                  <span>Nome de exibição</span>
                  <input
                    value={form.displayName}
                    onChange={(e) => setField("displayName", e.target.value)}
                    placeholder="Como você quer ser chamado"
                    required
                  />
                </label>
                <label>
                  <span>Nome de usuário</span>
                  <input
                    value={form.username}
                    onChange={(e) => setField("username", e.target.value)}
                    placeholder="seu_usuario"
                    required
                    autoCapitalize="none"
                  />
                </label>
              </>
            )}

            <label>
              <span>E-mail</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="voce@email.com"
                required
                autoCapitalize="none"
              />
            </label>

            {mode !== "reset" && (
              <label>
                <span>Senha</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setField("password", e.target.value)}
                  placeholder="Sua senha"
                  required
                  minLength={6}
                />
              </label>
            )}

            <button type="submit" disabled={busy} className="auth-submit">
              {busy
                ? "..."
                : mode === "signin"
                  ? "Entrar"
                  : mode === "signup"
                    ? "Criar conta"
                    : "Enviar link de redefinição"}
            </button>
          </form>

          <div className="auth-switch">
            {mode === "signin" && (
              <>
                <button type="button" onClick={() => switchMode("signup")}>
                  Criar uma conta
                </button>
                <button type="button" onClick={() => switchMode("reset")}>
                  Esqueci minha senha
                </button>
              </>
            )}
            {mode !== "signin" && (
              <button type="button" onClick={() => switchMode("signin")}>
                Voltar para entrar
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AuthScreen;
