import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { BadgeCheck, Lock, ShieldCheck, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/entrar")({
  validateSearch: z.object({ next: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Entrar ou criar conta — NRG LOJA" },
      {
        name: "description",
        content: "Crie sua conta na NRG e vincule o Roblox depois para comprar, baixar e vender.",
      },
      { property: "og:title", content: "Entrar — NRG LOJA" },
      { property: "og:description", content: "Acesse sua conta NRG LOJA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Entrar,
});

const safe = (n?: string) => {
  if (!n || !n.startsWith("/") || n.startsWith("//") || /[\\\s]/.test(n)) return "/conta";
  try {
    const url = new URL(n, window.location.origin);
    return url.origin === window.location.origin ? url.pathname + url.search + url.hash : "/conta";
  } catch {
    return "/conta";
  }
};

const steps = [
  {
    icon: UserPlus,
    t: "Crie sua conta na NRG",
    d: "E-mail e senha, ou entre com o Google. Leva menos de um minuto.",
  },
  {
    icon: ShieldCheck,
    t: "Vincule o Roblox depois",
    d: "Dentro da conta, gere um código e confirme no jogo de verificação.",
  },
  {
    icon: Lock,
    t: "Compre e baixe com segurança",
    d: "Suas compras, downloads e dados ficam protegidos na sua conta.",
  },
];

function Entrar() {
  const { next } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (next) sessionStorage.setItem("nrg-next", next);
    const go = () =>
      navigate({ href: safe(next ?? sessionStorage.getItem("nrg-next") ?? undefined) });
    supabase.auth.getUser().then(({ data }) => data.user && go());
    const { data } = supabase.auth.onAuthStateChange((e) => e === "SIGNED_IN" && go());
    return () => data.subscription.unsubscribe();
  }, [next, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: window.location.origin + "/entrar" },
          });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (mode === "up") toast.success("Confira seu e-mail para confirmar a conta.");
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/entrar",
    });
    if (r.error) toast.error("Não foi possível entrar com Google.");
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 lg:grid-cols-[1fr_0.85fr] lg:items-center lg:py-20">
      <div>
        <p className="eyebrow">Sua conta NRG</p>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
          Crie sua conta primeiro.
          <br />
          <span className="text-energy">Vincule o Roblox depois.</span>
        </h1>
        <p className="mt-5 max-w-lg text-muted-foreground">
          A conta NRG é o centro de tudo: suas compras, downloads, produtos e repasses. A conta
          Roblox entra só na hora de comprar ou vender — e a vinculação é verificada dentro do jogo.
        </p>
        <ol className="mt-8 space-y-5">
          {steps.map(({ icon: Icon, t, d }, i) => (
            <li key={t} className="flex gap-4">
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
                <Icon className="h-5 w-5" />
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary font-display text-[10px] font-bold text-primary-foreground">
                  {i + 1}
                </span>
              </span>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
          <BadgeCheck className="h-4 w-4 text-primary" /> A NRG nunca pede sua senha ou código do
          Roblox.
        </p>
      </div>

      <div className="card-neon p-6 sm:p-8">
        <div className="flex rounded-lg border border-border bg-secondary p-1 text-sm font-medium">
          {(["in", "up"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`flex-1 rounded-md px-3 py-2 transition-colors ${
                mode === m
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m === "in" ? "Entrar" : "Criar conta"}
            </button>
          ))}
        </div>

        <h2 className="mt-6 text-xl font-extrabold">
          {mode === "in" ? "Bem-vindo de volta" : "Comece agora"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "in"
            ? "Acesse suas compras e seu painel."
            : "Depois você vincula o Roblox e já pode comprar."}
        </p>

        <button
          onClick={google}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-border bg-secondary py-3 text-sm font-medium transition-colors hover:bg-accent"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          Continuar com Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> ou com e-mail{" "}
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={submit} className="space-y-3">
          <label className="block text-sm">
            E-mail
            <input
              className="field mt-1"
              type="email"
              required
              placeholder="voce@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Senha
            <input
              className="field mt-1"
              type="password"
              required
              minLength={6}
              placeholder="Mínimo de 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button disabled={busy} className="btn-energy w-full py-3">
            {busy ? "AGUARDE…" : mode === "in" ? "ENTRAR" : "CRIAR CONTA"}
          </button>
        </form>

        <button
          onClick={() => setMode(mode === "in" ? "up" : "in")}
          className="mt-4 w-full text-center text-sm text-primary hover:underline"
        >
          {mode === "in" ? "Não tem conta? Criar agora" : "Já tem conta? Entrar"}
        </button>
      </div>
    </div>
  );
}
