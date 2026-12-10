import { useQuery } from "@tanstack/react-query";
import { Receipt } from "lucide-react";
import { sellerSalesQuery } from "@/lib/seller-sales";
import { commissionFor, formatRobux } from "@/lib/marketplace";

export function SellerRecentSales() {
  const { data = [] } = useQuery(sellerSalesQuery);
  const recent = data.slice(0, 5);

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Receipt className="h-4 w-4 text-primary" /> Vendas recentes
        </h2>
        <span className="text-xs text-muted-foreground">{data.length} confirmadas</span>
      </div>
      {recent.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground">
          Nenhuma venda confirmada ainda. Publique um produto para começar.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {recent.map((s) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{s.products?.name ?? "Produto"}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {new Date(s.created_at).toLocaleDateString("pt-BR")} · comissão{" "}
                  {s.net_robux === null ? "a calcular" : formatRobux(commissionFor(s.net_robux))}
                  {s.promoter_group_id ? " · venda indicada (10% do divulgador)" : ""}
                </p>
              </div>
              <p className="font-display text-sm font-bold text-primary">
                {formatRobux(s.price_robux)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
