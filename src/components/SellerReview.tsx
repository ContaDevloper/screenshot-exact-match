import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { reviewSellerListing } from "@/lib/marketplace.functions";
import { formatRobux } from "@/lib/marketplace";
import { CommissionLedger } from "./CommissionLedger";

export function SellerReview() {
  const qc = useQueryClient();
  const review = useServerFn(reviewSellerListing);
  const [busy, setBusy] = useState(false);
  const { data = [], error } = useQuery({ queryKey: ["seller-reviews"], queryFn: async () => {
    const result = await supabase.from("seller_listings").select("*").eq("status", "pending").order("created_at");
    if (result.error) throw result.error;
    return result.data;
  } });
  const run = async (id: string, approve: boolean) => {
    setBusy(true);
    try { await review({ data: { id, approve } }); await qc.invalidateQueries(); toast.success(approve ? "Produto publicado" : "Produto recusado"); }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  return <div className="mx-auto max-w-6xl px-4 pb-12">
    <section className="border-t border-border pt-8">
      <h2 className="text-xl font-bold">Produtos de vendedores para revisão</h2>
      {error && <p role="alert" className="mt-4 text-destructive">Não foi possível carregar os produtos.</p>}
      {!data.length && !error && <p className="mt-4 text-muted-foreground">Nenhum produto aguardando revisão.</p>}
      <div className="mt-5 grid gap-4 md:grid-cols-2">{data.map((p) => <article key={p.id} className="rounded-lg border border-border p-4">
        {p.cover_url && <img src={p.cover_url} alt={p.name} className="mb-4 aspect-video w-full rounded-md object-cover" />}
        <h3 className="font-bold">{p.name}</h3>
        <p className="mt-2 text-primary">{formatRobux(p.price_robux)}</p>
        <p className="mt-3 whitespace-pre-line break-words text-sm text-muted-foreground">{p.description}</p>
        <a className="mt-3 inline-block text-sm text-primary" href={`https://www.roblox.com/game-pass/${p.game_pass_id}`} target="_blank" rel="noopener noreferrer">Conferir Game Pass ↗</a>
        <p className="mt-2 break-all text-xs text-muted-foreground">Vendedor: {p.seller_id} · Arquivo: {p.file_path?.split("/").pop()}</p>
        <div className="mt-4 flex gap-2"><Button disabled={busy} onClick={() => run(p.id, true)}>Aprovar produto</Button><Button variant="outline" disabled={busy} onClick={() => run(p.id, false)}>Recusar</Button></div>
      </article>)}</div>
    </section>
    <CommissionLedger admin />
  </div>;
}