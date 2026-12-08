import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { commissionFor, formatRobux } from "@/lib/marketplace";

type Listing = { status: string; name: string };

export function sellerStats(sales: { product_id: string; price_robux: number; net_robux: number | null; settlement_status: string; created_at: string; products: { name: string } | null }[], listings: Listing[]) {
  const gross = sales.reduce((s, x) => s + x.price_robux, 0);
  const net = sales.reduce((s, x) => s + (x.net_robux ?? 0), 0);
  const commissionDue = sales.filter((x) => x.net_robux !== null && x.settlement_status !== "confirmed").reduce((s, x) => s + commissionFor(x.net_robux ?? 0), 0);
  const commissionPaid = sales.filter((x) => x.net_robux !== null && x.settlement_status === "confirmed").reduce((s, x) => s + commissionFor(x.net_robux ?? 0), 0);
  const since = Date.now() - 30 * 864e5;
  const last30 = sales.filter((x) => new Date(x.created_at).getTime() >= since).length;
  const byProduct = new Map<string, { name: string; count: number }>();
  for (const x of sales) { const e = byProduct.get(x.product_id) ?? { name: x.products?.name ?? "—", count: 0 }; e.count++; byProduct.set(x.product_id, e); }
  const best = [...byProduct.values()].sort((a, b) => b.count - a.count)[0] ?? null;
  return {
    count: sales.length, gross, net, commissionDue, commissionPaid, last30, best,
    ticket: sales.length ? Math.round(gross / sales.length) : 0,
    published: listings.filter((l) => l.status === "approved").length,
    review: listings.filter((l) => l.status === "pending").length,
    drafts: listings.filter((l) => l.status === "draft").length,
  };
}

export function SellerStats({ listings }: { listings: Listing[] }) {
  const { data = [] } = useQuery({ queryKey: ["seller-sales"], queryFn: async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return [];
    const r = await supabase.from("robux_sales").select("product_id,price_robux,net_robux,settlement_status,created_at,products(name)").eq("seller_id", auth.user.id).eq("status", "paid");
    if (r.error) throw r.error;
    return r.data;
  } });
  const s = sellerStats(data, listings);
  const cards = [
    ["Vendas confirmadas", String(s.count)],
    ["Vendas (30 dias)", String(s.last30)],
    ["Robux gerados (bruto)", formatRobux(s.gross)],
    ["Receita após taxas", formatRobux(s.net)],
    ["Ticket médio", formatRobux(s.ticket)],
    ["Comissão a repassar", formatRobux(s.commissionDue)],
    ["Comissão já repassada", formatRobux(s.commissionPaid)],
    ["Mais vendido", s.best ? `${s.best.name} (${s.best.count})` : "—"],
  ];
  return <section className="mt-8">
    <h2 className="text-xl font-bold">Painel</h2>
    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{cards.map(([k, v]) => <div key={k} className="rounded-lg border border-border bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{k}</p>
      <p className="mt-2 break-words text-lg font-bold">{v}</p>
    </div>)}</div>
    <p className="mt-3 text-sm text-muted-foreground">Produtos: {s.published} publicados · {s.review} em revisão · {s.drafts} rascunhos</p>
  </section>;
}
