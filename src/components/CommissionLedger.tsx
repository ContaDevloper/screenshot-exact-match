import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { recordSettlement } from "@/lib/marketplace.functions";
import { commissionFor, formatRobux } from "@/lib/marketplace";

export function CommissionLedger({ admin = false }: { admin?: boolean }) {
  const qc = useQueryClient();
  const record = useServerFn(recordSettlement);
  const [references, setReferences] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const { data = [], error } = useQuery({ queryKey: ["commissions", admin], queryFn: async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("Entre novamente.");
    let query = supabase.from("robux_sales").select("*,products(name)").eq("status", "paid").order("created_at", { ascending: false });
    if (!admin) query = query.eq("seller_id", auth.user.id);
    const result = await query;
    if (result.error) throw result.error;
    return result.data;
  } });
  const pending = data.filter((s) => s.settlement_status !== "confirmed" && s.net_robux !== null).reduce((sum, s) => sum + commissionFor(s.net_robux ?? 0), 0);
  const settle = async (id: string, reference: string) => {
    setBusy(true);
    try { await record({ data: { id, reference, confirm: admin } }); await qc.invalidateQueries({ queryKey: ["commissions"] }); toast.success(admin ? "Repasse confirmado" : "Repasse enviado para conferência"); }
    catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };
  return <section className="mt-12 border-t border-border pt-8">
    <h2 className="text-xl font-bold">{admin ? "Comissões a receber" : "Vendas e repasses"}</h2>
    <p className="mt-3 text-primary">{formatRobux(pending)} {admin ? "a receber" : "de comissão pendente"}</p>
    <p className="mt-2 text-sm text-muted-foreground">Comissão da loja: 10% após as taxas do Roblox. O repasse é separado da compra.</p>
    {error && <p role="alert" className="mt-4 text-destructive">Não foi possível carregar as vendas.</p>}
    {!data.length && !error && <p className="mt-5 text-muted-foreground">Nenhuma venda confirmada.</p>}
    <div className="mt-5 space-y-4">{data.map((s) => <article key={s.id} className="rounded-lg border border-border p-4">
      <h3 className="font-bold">{s.products?.name}</h3>
      <p className="mt-2 text-sm text-muted-foreground">Venda: {formatRobux(s.price_robux)} · Receita após taxas: {s.net_robux === null ? "Aguardando comprovação" : formatRobux(s.net_robux)}</p>
      <p className="mt-2 text-sm">Comissão: {s.net_robux === null ? "A calcular" : formatRobux(commissionFor(s.net_robux))} · {s.settlement_status === "confirmed" ? "Repasse confirmado" : s.settlement_status === "submitted" ? "Em conferência" : "Repasse pendente"}</p>
      {s.promoter_group_id && <p className="mt-2 text-sm">Divulgação (10% do líquido, descontado do vendedor): {s.net_robux === null ? "A calcular" : formatRobux(commissionFor(s.net_robux))} · {s.promoter_settled_at ? "Repasse registrado" : "Repasse pendente"}</p>}
      {s.settlement_reference && <p className="mt-2 break-all text-sm text-muted-foreground">Referência: {s.settlement_reference}</p>}
      {s.net_robux !== null && s.settlement_status !== "confirmed" && (admin ? s.settlement_status === "submitted" : true) && <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); settle(s.id, references[s.id] ?? s.settlement_reference ?? ""); }}>
        <input aria-label="Referência do repasse" className="field min-w-0 flex-1" required minLength={3} maxLength={500} value={references[s.id] ?? s.settlement_reference ?? ""} placeholder="Referência do repasse no Roblox" onChange={(e) => setReferences({ ...references, [s.id]: e.target.value })} />
        <Button disabled={busy} type="submit">{admin ? "Confirmar recebimento" : "Informar repasse"}</Button>
      </form>}
    </article>)}</div>
  </section>;
}