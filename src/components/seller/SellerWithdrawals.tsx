import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CheckCircle2, Clock3, MessageCircle, Wallet } from "lucide-react";
import { sellerSalesQuery } from "@/lib/seller-sales";
import { commissionFor, formatRobux } from "@/lib/marketplace";

const settlementLabel: Record<string, string> = {
  pending: "Repasse pendente",
  submitted: "Em conferência",
  confirmed: "Repasse confirmado",
};

export function SellerWithdrawals() {
  const { data = [] } = useQuery(sellerSalesQuery);
  const net = data.reduce((s, x) => s + (x.net_robux ?? 0), 0);
  const commissionDue = data
    .filter((x) => x.net_robux !== null && x.settlement_status !== "confirmed")
    .reduce((s, x) => s + commissionFor(x.net_robux ?? 0), 0);
  const commissionPaid = data
    .filter((x) => x.net_robux !== null && x.settlement_status === "confirmed")
    .reduce((s, x) => s + commissionFor(x.net_robux ?? 0), 0);
  const promoterShare = data
    .filter((x) => x.net_robux !== null && x.promoter_group_id)
    .reduce((s, x) => s + commissionFor(x.net_robux ?? 0), 0);
  const takeHome = net - commissionDue - commissionPaid - promoterShare;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
      <div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-primary/25 bg-primary/8 p-4">
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Seu líquido acumulado
            </p>
            <p className="mt-2 font-display text-xl font-extrabold text-primary">
              {formatRobux(takeHome)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">já recebido via Game Pass</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Comissão pendente
            </p>
            <p className="mt-2 font-display text-xl font-extrabold">{formatRobux(commissionDue)}</p>
            <p className="mt-1 text-xs text-muted-foreground">a repassar para a NRG</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Repasses confirmados
            </p>
            <p className="mt-2 font-display text-xl font-extrabold">
              {formatRobux(commissionPaid)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">conferidos pela equipe</p>
          </div>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          {promoterShare > 0
            ? `Vendas indicadas por divulgador descontam mais 10% do líquido: ${formatRobux(promoterShare)} no total.`
            : "Vendas indicadas por divulgador descontam mais 10% do líquido, além dos 10% da NRG."}
        </p>

        <h3 className="mt-8 text-lg font-bold">Movimentações de repasse</h3>
        {data.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-card/40 p-8 text-center">
            <p className="font-display font-bold">Nenhuma venda confirmada ainda</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Quando vender, cada repasse aparece aqui com o status.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {data.map((s) => (
              <article key={s.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words font-semibold">{s.products?.name ?? "Produto"}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(s.created_at).toLocaleDateString("pt-BR")} · venda{" "}
                      {formatRobux(s.price_robux)} · líquido{" "}
                      {s.net_robux === null ? "a comprovar" : formatRobux(s.net_robux)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      s.settlement_status === "confirmed"
                        ? "border-success/40 bg-success/10 text-success"
                        : s.settlement_status === "submitted"
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "border-border bg-secondary text-muted-foreground"
                    }`}
                  >
                    {s.settlement_status === "confirmed" ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock3 className="h-3 w-3" />
                    )}
                    {settlementLabel[s.settlement_status] ?? s.settlement_status}
                  </span>
                </div>
                <p className="mt-2 text-sm">
                  Comissão NRG:{" "}
                  <strong className="text-primary">
                    {s.net_robux === null ? "a calcular" : formatRobux(commissionFor(s.net_robux))}
                  </strong>
                </p>
                {s.promoter_group_id && (
                  <p className="mt-1 text-sm">
                    Divulgação (venda indicada):{" "}
                    <strong className="text-primary">
                      {s.net_robux === null
                        ? "a calcular"
                        : formatRobux(commissionFor(s.net_robux))}
                    </strong>
                  </p>
                )}
                {s.settlement_reference && (
                  <p className="mt-1 break-all text-xs text-muted-foreground">
                    Referência: {s.settlement_reference}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <aside className="h-fit rounded-xl border border-border bg-card p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/12 text-primary">
          <Wallet className="h-5 w-5" />
        </span>
        <h3 className="mt-4 text-lg font-bold">Como você recebe</h3>
        <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
          {[
            "O valor da venda cai direto na sua conta Roblox, pelo seu Game Pass.",
            "A NRG não retém o dinheiro da venda: não existe prazo de saque.",
            "Depois de cada venda, repasse os 10% e registre a referência.",
            "A equipe confere o repasse e atualiza o status no seu painel.",
          ].map((t) => (
            <li key={t} className="flex gap-2.5">
              <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-6 rounded-lg border border-border bg-background/60 p-4">
          <p className="text-sm font-semibold">Precisa de ajuda com um repasse?</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Fale com a equipe no Discord com o nome do produto e a data da venda.
          </p>
          <a
            href="https://discord.gg/98fm8eSQ8D"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-energy mt-4 w-full px-4 py-2.5 text-xs"
          >
            <MessageCircle className="h-4 w-4" /> Solicitar atendimento
          </a>
        </div>
      </aside>
    </div>
  );
}
