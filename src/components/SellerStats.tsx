import { useQuery } from "@tanstack/react-query";
import { sellerSalesQuery } from "@/lib/seller-sales";
import { commissionFor, formatRobux } from "@/lib/marketplace";

type Listing = { status: string; name: string };

export function sellerStats(
  sales: {
    product_id: string;
    price_robux: number;
    net_robux: number | null;
    settlement_status: string;
    created_at: string;
    products: { name: string } | null;
  }[],
  listings: Listing[],
) {
  const gross = sales.reduce((s, x) => s + x.price_robux, 0);
  const net = sales.reduce((s, x) => s + (x.net_robux ?? 0), 0);
  const commissionDue = sales
    .filter((x) => x.net_robux !== null && x.settlement_status !== "confirmed")
    .reduce((s, x) => s + commissionFor(x.net_robux ?? 0), 0);
  const commissionPaid = sales
    .filter((x) => x.net_robux !== null && x.settlement_status === "confirmed")
    .reduce((s, x) => s + commissionFor(x.net_robux ?? 0), 0);
  const since = Date.now() - 30 * 864e5;
  const last30 = sales.filter((x) => new Date(x.created_at).getTime() >= since).length;
  const byProduct = new Map<string, { name: string; count: number }>();
  for (const x of sales) {
    const e = byProduct.get(x.product_id) ?? { name: x.products?.name ?? "—", count: 0 };
    e.count++;
    byProduct.set(x.product_id, e);
  }
  const best = [...byProduct.values()].sort((a, b) => b.count - a.count)[0] ?? null;
  return {
    count: sales.length,
    gross,
    net,
    commissionDue,
    commissionPaid,
    last30,
    best,
    ticket: sales.length ? Math.round(gross / sales.length) : 0,
    published: listings.filter((l) => l.status === "approved").length,
    review: listings.filter((l) => l.status === "pending").length,
    drafts: listings.filter((l) => l.status === "draft").length,
  };
}

export function SellerStats({ listings }: { listings: Listing[] }) {
  const { data = [] } = useQuery(sellerSalesQuery);
  const s = sellerStats(data, listings);

  const primary = [
    { k: "Vendas confirmadas", v: String(s.count), hint: `${s.last30} nos últimos 30 dias` },
    { k: "Robux gerados", v: formatRobux(s.gross), hint: "valor bruto das vendas" },
    { k: "Receita após taxas", v: formatRobux(s.net), hint: "antes da comissão NRG" },
    { k: "Ticket médio", v: formatRobux(s.ticket), hint: "por venda" },
  ];

  return (
    <section>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {primary.map((c) => (
          <div key={c.k} className="rounded-xl border border-border bg-card p-4">
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{c.k}</p>
            <p className="mt-2 break-words font-display text-xl font-extrabold">{c.v}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="rounded-xl border border-primary/25 bg-primary/8 p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Comissão a repassar
          </p>
          <p className="mt-2 font-display text-xl font-extrabold text-primary">
            {formatRobux(s.commissionDue)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">10% sobre o líquido, ainda pendente</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Comissão já repassada
          </p>
          <p className="mt-2 font-display text-xl font-extrabold">
            {formatRobux(s.commissionPaid)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">repasses confirmados pela equipe</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Mais vendido
          </p>
          <p className="mt-2 break-words font-display text-base font-bold">
            {s.best ? s.best.name : "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {s.best ? `${s.best.count} venda(s)` : "sem vendas ainda"}
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        Produtos: {s.published} publicados · {s.review} em revisão · {s.drafts} rascunhos
      </p>
    </section>
  );
}
