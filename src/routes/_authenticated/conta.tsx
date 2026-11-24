import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/catalog";
import { useDownload } from "@/hooks/useDownload";
import { privatePageHead } from "@/lib/page-head";
import { useServerFn } from "@tanstack/react-start";
import { getRobuxDownload } from "@/lib/marketplace.functions";
import { formatRobux } from "@/lib/marketplace";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { RobloxLink } from "@/components/RobloxLink";
import { robloxAccountOptions } from "@/lib/roblox-link.queries";

export const Route = createFileRoute("/_authenticated/conta")({
  loader: ({ context }) => context.queryClient.ensureQueryData(robloxAccountOptions()),
  head: () => privatePageHead("Minha conta — NRG LOJA", "Acompanhe suas compras e seus downloads protegidos na NRG LOJA."),
  component: Conta,
});

const label: Record<string, string> = { paid: "Pago", pending: "Aguardando", failed: "Expirado" };

function Conta() {
  const navigate = useNavigate();
  const { run, busy } = useDownload();
  const robuxDownload = useServerFn(getRobuxDownload);
  const [robuxBusy, setRobuxBusy] = useState(false);
  const { data: robuxOrders = [], error: robuxError } = useQuery({ queryKey: ["my-robux-orders"], queryFn: async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("Entre novamente.");
    const result = await supabase.from("robux_sales").select("*,products(name)").eq("buyer_id", auth.user.id).order("created_at", { ascending: false });
    if (result.error) throw result.error;
    return result.data;
  } });
  const downloadRobux = async (id: string) => {
    setRobuxBusy(true);
    try { const { url } = await robuxDownload({ data: { id } }); window.location.href = url; }
    catch (e) { toast.error((e as Error).message); } finally { setRobuxBusy(false); }
  };
  const { data = [] } = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Entre novamente.");
      const { data, error } = await supabase.from("orders").select("*, products(name,slug)")
        .eq("user_id", u.user.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black">Minhas compras</h1>
        <button onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/" }); }} className="text-sm text-muted-foreground hover:text-foreground">Sair</button>
      </div>
      <RobloxLink />
      <p className="mt-4 text-sm text-muted-foreground">Vendas em Robux aguardam a conexão com Roblox. Compras Pix anteriores continuam disponíveis.</p>
      {robuxError && <p role="alert" className="mt-4 text-destructive">Não foi possível carregar suas compras em Robux.</p>}
      <div className="mt-6 space-y-3">{robuxOrders.map((o) => <article key={o.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border p-4">
        <div><h2 className="font-bold">{o.products?.name}</h2><p className="mt-2 text-sm text-muted-foreground">{formatRobux(o.price_robux)} · {label[o.status]}</p></div>
        {o.status === "paid" && o.paid_at && <Button disabled={robuxBusy} onClick={() => downloadRobux(o.id)}><Download />Baixar</Button>}
      </article>)}</div>
      {data.length === 0 && robuxOrders.length === 0 ? (
        <p className="mt-10 text-muted-foreground">Nenhuma compra ainda. <Link to="/produtos" className="text-primary">Ver produtos</Link></p>
      ) : (
        <div className="mt-8 space-y-3">
          {data.map((o) => (
            <div key={o.id} className="card-neon flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-bold">{o.products?.name}</p>
                <p className="text-sm text-muted-foreground">{new Date(o.created_at).toLocaleDateString("pt-BR")} · {formatPrice(o.amount_cents)} · {label[o.status] ?? o.status}</p>
              </div>
              {o.status === "paid" ? (
                <button onClick={() => run(o.id)} disabled={busy} className="btn-energy inline-flex items-center gap-2 px-4 py-2 text-sm"><Download className="h-4 w-4" /> Baixar</button>
              ) : o.status === "pending" ? (
                <Link to="/checkout/$id" params={{ id: o.id }} className="text-sm text-primary">Ver Pix</Link>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
