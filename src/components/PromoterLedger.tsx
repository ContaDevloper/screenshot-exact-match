import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatRobux } from "@/lib/marketplace";
import { PROMOTER_GROUP_URL } from "@/lib/promoters";
import { getPromoterSales, managePromoterSale } from "@/lib/promoters.functions";

export function PromoterLedger() {
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [settling, setSettling] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const read = useServerFn(getPromoterSales);
  const manage = useServerFn(managePromoterSale);
  const qc = useQueryClient();
  const { data, error, isPending } = useQuery({ queryKey: ["promoter-sales", page], queryFn: () => read({ data: { page } }) });
  const run = async (id: string, action: "assign" | "remove" | "settle") => {
    setBusy(true);
    try {
      await manage({ data: action === "settle" ? { id, action, reference, confirmed: true } : { id, action } });
      setSettling(null); setReference(""); setConfirmed(false);
      await qc.invalidateQueries({ queryKey: ["promoter-sales"] });
      toast.success(action === "settle" ? "Repasse manual registrado. Nenhum Robux foi transferido pelo site." : "Indicação atualizada.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível salvar."); }
    finally { setBusy(false); }
  };

  return <section className="mx-auto max-w-6xl border-t border-border px-4 py-8" aria-labelledby="promoter-title">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h2 id="promoter-title" className="text-xl font-bold">Divulgação · Loja da capivara</h2>
        <p className="mt-2 text-sm text-muted-foreground">10% do líquido após taxas do Roblox, além dos 10% da NRG. Somente vendas indicadas por esse grupo.</p>
        <p className="mt-1 text-sm text-muted-foreground">O dono da NRG faz o repasse manual ao grupo, fora do site. Salvar o registro ou abrir o link do grupo não transfere Robux.</p>
        <p className="mt-1 text-sm text-muted-foreground">Na venda padrão de Game Pass, o Roblox fica com 30%. Exemplo: 1.000 pagos → 700 líquidos → 70 para o grupo e 70 para a NRG. O cálculo usa o líquido confirmado; as regras do Roblox podem mudar.</p>
      </div>
      <Button asChild variant="outline"><a href={PROMOTER_GROUP_URL} target="_blank" rel="noopener noreferrer"><ExternalLink />Abrir grupo</a></Button>
    </div>
    {isPending && <p className="mt-6 text-muted-foreground">Carregando vendas…</p>}
    {error && <div role="alert" className="mt-6"><p className="text-destructive">Não foi possível carregar as vendas.</p><Button variant="outline" className="mt-2" onClick={() => qc.invalidateQueries({ queryKey: ["promoter-sales"] })}>Tentar novamente</Button></div>}
    {data && data.count === 0 && <p className="mt-6 text-muted-foreground">Nenhuma venda com pagamento e líquido confirmados ainda. Nenhum repasse devido ao grupo.</p>}
    {data && data.count > 0 && <>
      <p className="mt-5 text-sm text-muted-foreground">{data.count} vendas confirmadas · página {page + 1}</p>
      <div className="mt-4 divide-y divide-border">{data.sales.map((sale) => <article key={sale.id} className="py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="break-words font-semibold">{sale.products?.name ?? "Produto"}</h3>
            <p className="mt-1 break-all text-xs text-muted-foreground">Pedido {sale.id} · {new Date(sale.created_at).toLocaleDateString("pt-BR")}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
              <div><dt className="text-muted-foreground">Venda</dt><dd>{formatRobux(sale.price_robux)}</dd></div>
              <div><dt className="text-muted-foreground">Líquido</dt><dd>{formatRobux(sale.net_robux ?? 0)}</dd></div>
              <div><dt className="text-muted-foreground">NRG</dt><dd>{formatRobux(sale.commission_robux ?? 0)}</dd></div>
              <div><dt className="text-muted-foreground">Grupo</dt><dd className="font-semibold text-primary">{sale.promoter_group_id ? formatRobux(sale.promoter_commission_robux ?? 0) : "Sem indicação"}</dd></div>
            </dl>
          </div>
          {!sale.promoter_settled_at && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sale.promoter_group_id !== null} disabled={busy} onChange={(e) => run(sale.id, e.target.checked ? "assign" : "remove")} />Veio da divulgação do grupo</label>}
        </div>
        {sale.promoter_settled_at ? <p className="mt-4 break-words text-sm text-success">Repasse registrado em {new Date(sale.promoter_settled_at).toLocaleDateString("pt-BR")} · {sale.promoter_settlement_reference}</p> : sale.promoter_group_id && <div className="mt-4">
          {settling === sale.id ? <form className="max-w-lg space-y-3" onSubmit={(e) => { e.preventDefault(); if (confirmed) void run(sale.id, "settle"); }}>
            <label className="block text-sm">Referência do repasse<input className="field mt-1" value={reference} required minLength={3} maxLength={500} onChange={(e) => setReference(e.target.value)} /></label>
            <label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" required checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />Conferi no Roblox o repasse ao grupo. Salvar apenas registra o acerto, não faz a transferência.</label>
            <div className="flex flex-wrap gap-2"><Button type="submit" disabled={busy || !confirmed || reference.trim().length < 3}>Registrar repasse conferido</Button><Button type="button" variant="outline" disabled={busy} onClick={() => setSettling(null)}>Cancelar</Button></div>
          </form> : <Button variant="outline" disabled={busy} onClick={() => { setSettling(sale.id); setReference(""); setConfirmed(false); }}>Registrar repasse manual</Button>}
        </div>}
      </article>)}</div>
      <div className="mt-4 flex items-center gap-3"><Button variant="outline" size="icon" aria-label="Página anterior" disabled={busy || page === 0} onClick={() => setPage(page - 1)}><ChevronLeft /></Button><span className="text-sm">{page + 1} / {Math.ceil(data.count / 25)}</span><Button variant="outline" size="icon" aria-label="Próxima página" disabled={busy || (page + 1) * 25 >= data.count} onClick={() => setPage(page + 1)}><ChevronRight /></Button></div>
    </>}
  </section>;
}