import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, LogOut, Package, ShieldCheck, Wallet } from "lucide-react";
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
  head: () =>
    privatePageHead(
      "Minha conta — NRG LOJA",
      "Acompanhe suas compras e seus downloads protegidos na NRG LOJA.",
    ),
  component: Conta,
});

const label: Record<string, string> = { paid: "Pago", pending: "Aguardando", failed: "Expirado" };

function StatusChip({ status }: { status: string }) {
  const tone =
    status === "paid"
      ? "border-success/40 bg-success/10 text-success"
      : status === "pending"
        ? "border-primary/40 bg-primary/10 text-primary"
        : "border-border bg-secondary text-muted-foreground";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${tone}`}
    >
      {label[status] ?? status}
    </span>
  );
}

function Conta() {
  const navigate = useNavigate();
  const { run, busy } = useDownload();
  const robuxDownload = useServerFn(getRobuxDownload);
  const [robuxBusy, setRobuxBusy] = useState(false);
  const { data: robuxOrders = [], error: robuxError } = useQuery({
    queryKey: ["my-robux-orders"],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Entre novamente.");
      const result = await supabase
        .from("robux_sales")
        .select("*,products(name)")
        .eq("buyer_id", auth.user.id)
        .order("created_at", { ascending: false });
      if (result.error) throw result.error;
      return result.data;
    },
  });
  const downloadRobux = async (id: string) => {
    setRobuxBusy(true);
    try {
      const { url } = await robuxDownload({ data: { id } });
      window.location.href = url;
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setRobuxBusy(false);
    }
  };
  const { data = [] } = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Entre novamente.");
      const { data, error } = await supabase
        .from("orders")
        .select("*, products(name,slug)")
        .eq("user_id", u.user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const available =
    robuxOrders.filter((o) => o.status === "paid").length +
    data.filter((o) => o.status === "paid").length;
  const total = robuxOrders.length + data.length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Minha conta</p>
          <h1 className="mt-2 text-3xl font-extrabold">Suas compras e downloads</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tudo que você comprou na NRG fica aqui, com o arquivo liberado após a confirmação.
          </p>
        </div>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
            navigate({ to: "/" });
          }}
          className="btn-outline px-4 py-2 text-xs"
        >
          <LogOut className="h-3.5 w-3.5" /> Sair
        </button>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Package, k: "Compras", v: String(total) },
          { icon: Download, k: "Downloads liberados", v: String(available) },
          { icon: Wallet, k: "Pagamento", v: "Robux" },
        ].map(({ icon: Icon, k, v }) => (
          <div key={k} className="rounded-xl border border-border bg-card p-4">
            <Icon className="h-4 w-4 text-primary" />
            <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {k}
            </p>
            <p className="mt-1 font-display text-lg font-bold">{v}</p>
          </div>
        ))}
      </div>

      <RobloxLink />

      <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        Vendas em Robux aguardam a conexão com Roblox. Compras Pix anteriores continuam disponíveis.
      </p>
      {robuxError && (
        <p role="alert" className="mt-4 text-destructive">
          Não foi possível carregar suas compras em Robux.
        </p>
      )}

      {robuxOrders.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">Compras em Robux</h2>
          <div className="mt-4 space-y-3">
            {robuxOrders.map((o) => (
              <article
                key={o.id}
                className="card-neon flex flex-wrap items-center justify-between gap-4 p-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold">{o.products?.name}</h3>
                    <StatusChip status={o.status} />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {formatRobux(o.price_robux)} ·{" "}
                    {new Date(o.created_at).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                {o.status === "paid" && o.paid_at && (
                  <Button disabled={robuxBusy} onClick={() => downloadRobux(o.id)}>
                    <Download />
                    Baixar
                  </Button>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-bold">Histórico de compras</h2>
        {total === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-card/40 p-10 text-center">
            <p className="font-display text-lg font-bold">Nenhuma compra ainda</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Explore o catálogo e encontre o sistema do seu próximo jogo.
            </p>
            <Link to="/produtos" className="btn-energy mt-5 px-5 py-2.5 text-sm">
              Ver produtos
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {data.map((o) => (
              <div
                key={o.id}
                className="card-neon flex flex-wrap items-center justify-between gap-4 p-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">{o.products?.name}</p>
                    <StatusChip status={o.status} />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {new Date(o.created_at).toLocaleDateString("pt-BR")} ·{" "}
                    {formatPrice(o.amount_cents)}
                  </p>
                </div>
                {o.status === "paid" ? (
                  <button
                    onClick={() => run(o.id)}
                    disabled={busy}
                    className="btn-energy inline-flex items-center gap-2 px-4 py-2 text-sm"
                  >
                    <Download className="h-4 w-4" /> Baixar
                  </button>
                ) : o.status === "pending" ? (
                  <Link
                    to="/checkout/$id"
                    params={{ id: o.id }}
                    className="btn-outline px-4 py-2 text-sm"
                  >
                    Ver Pix
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
