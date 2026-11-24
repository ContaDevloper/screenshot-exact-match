import { useEffect, useRef, useState } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Copy, ExternalLink, Link2, RefreshCw, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { robloxAccountOptions } from "@/lib/roblox-link.queries";
import { issueRobloxPin } from "@/lib/roblox-link.functions";
import { ROBLOX_PLACE_ID, secondsRemaining } from "@/lib/roblox-link";

export function RobloxLink() {
  const qc = useQueryClient();
  const { data } = useSuspenseQuery(robloxAccountOptions());
  const issue = useServerFn(issueRobloxPin);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [generated, setGenerated] = useState<Awaited<ReturnType<typeof issueRobloxPin>> | null>(null);
  const generating = useRef(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["roblox-link"] });
  const latest = generated && (!data.verification || Date.parse(generated.created_at) > Date.parse(data.verification.created_at)) ? generated : data.verification;
  const valid = latest && !("invalidated" in latest && latest.invalidated) && !("verified" in latest && latest.verified);
  const remaining = valid ? secondsRemaining(latest.expires_at, now) : 0;
  const cooldown = latest ? Math.max(0, Math.ceil((Date.parse(latest.created_at) + 30000 - now) / 1000)) : 0;

  useEffect(() => {
    let subscribed = false;
    let debounce: ReturnType<typeof setTimeout> | undefined;
    const invalidate = () => {
      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(() => { void qc.invalidateQueries({ queryKey: ["roblox-link"] }); }, 100);
    };
    const channel = supabase.channel(`roblox-link:${data.userId}`, { config: { private: true } })
      .on("broadcast", { event: "verified" }, invalidate)
      .subscribe((status) => {
        if (status !== "SUBSCRIBED") return;
        const cached = qc.getQueryState(["roblox-link"]);
        if (subscribed || (cached?.fetchStatus !== "fetching" && Date.now() - (cached?.dataUpdatedAt ?? 0) > 10000)) invalidate();
        subscribed = true;
      });
    window.addEventListener("focus", invalidate);
    return () => {
      if (debounce) clearTimeout(debounce);
      window.removeEventListener("focus", invalidate);
      void supabase.removeChannel(channel);
    };
  }, [data.userId, qc]);

  useEffect(() => {
    if (!open) return;
    const ticker = setInterval(() => setNow(Date.now()), 1000);
    const fallback = setInterval(() => { void qc.invalidateQueries({ queryKey: ["roblox-link"] }); }, 10000);
    return () => { clearInterval(ticker); clearInterval(fallback); };
  }, [open, qc]);

  useEffect(() => {
    if (open && data.profile?.roblox_verified) {
      setOpen(false);
      setGenerated(null);
      toast.success("Conta vinculada com sucesso!");
    }
  }, [open, data.profile?.roblox_verified]);

  const generate = async () => {
    if (generating.current) return;
    generating.current = true; setBusy(true); setError(null);
    try { setGenerated(await issue()); setNow(Date.now()); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Não foi possível gerar o código."); }
    finally { generating.current = false; setBusy(false); }
  };
  const show = () => {
    setNow(Date.now()); setOpen(true); setError(null);
    if ((!valid || secondsRemaining(latest.expires_at) === 0) && data.configured) void generate();
  };
  const linked = data.profile?.roblox_verified;
  const profile = data.profile;

  return (
    <section aria-label="Conta Roblox" className="mt-8 border-y border-border py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary">
            {profile?.roblox_avatar_url && !avatarFailed ? <img src={profile.roblox_avatar_url} alt="Avatar Roblox" width={150} height={150} className="h-full w-full object-cover" onError={() => setAvatarFailed(true)} /> : <UserRound className="h-8 w-8 text-muted-foreground" />}
          </div>
          <div className="min-w-0">
            <h2 className="font-bold">Conta Roblox</h2>
            <p className="mt-1 break-all text-sm text-muted-foreground">{linked ? `@${profile?.roblox_username || profile?.roblox_user_id}` : "Nenhuma conta vinculada"}</p>
            {linked && <span className="mt-1 inline-flex items-center gap-1 text-xs text-success"><CheckCircle2 className="h-3 w-3" />Verificada</span>}
          </div>
        </div>
        {!linked && <Button variant="outline" onClick={show}><Link2 />Vincular Conta Roblox</Button>}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg">
          <DialogHeader>
            <DialogTitle>Vincular Conta Roblox</DialogTitle>
            <DialogDescription>Verificação In-Game</DialogDescription>
          </DialogHeader>
          {!data.configured && <p role="status" className="text-sm text-muted-foreground">A verificação aguarda configuração do administrador.</p>}
          {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
          <div className="flex min-h-28 flex-col items-center justify-center gap-3 bg-secondary py-5">
            <span className="text-xs text-muted-foreground">Código de vinculação</span>
            <div className="flex items-center gap-3">
              <output aria-label="PIN de verificação" className="font-mono text-4xl font-bold tabular-nums">{busy ? "••••••" : remaining > 0 ? latest?.pin_code : "------"}</output>
              <Button size="icon" variant="ghost" title="Copiar código" aria-label="Copiar código" disabled={busy || remaining === 0} onClick={async () => {
                if (!latest) return;
                try { await navigator.clipboard.writeText(latest.pin_code); toast.success("Código copiado!"); }
                catch { toast.error("Não foi possível copiar o código."); }
              }}><Copy /></Button>
            </div>
            <p aria-live="off" className="text-sm tabular-nums text-muted-foreground">{remaining > 0 ? `Expira em ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}` : busy ? "Gerando código…" : "Código indisponível ou expirado"}</p>
          </div>
          <Button variant="outline" onClick={generate} disabled={busy || cooldown > 0 || !data.configured}><RefreshCw />{cooldown > 0 ? `Novo código em ${cooldown}s` : "Gerar Código"}</Button>
          {ROBLOX_PLACE_ID ? <Button asChild disabled={remaining === 0}><a href={`https://www.roblox.com/games/${ROBLOX_PLACE_ID}`} target="_blank" rel="noopener noreferrer"><ExternalLink />Abrir Jogo de Verificação</a></Button> : <Button disabled><ExternalLink />Abrir Jogo de Verificação</Button>}
          {!ROBLOX_PLACE_ID && <p className="text-center text-xs text-muted-foreground">Jogo de verificação ainda não definido.</p>}
          {remaining > 0 && <p role="status" className="text-center text-xs text-muted-foreground">Aguardando confirmação no jogo…</p>}
        </DialogContent>
      </Dialog>
    </section>
  );
}