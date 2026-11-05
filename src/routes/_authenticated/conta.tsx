import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/catalog";
import { useDownload } from "@/hooks/useDownload";

export const Route = createFileRoute("/_authenticated/conta")({
  head: () => ({ meta: [{ title: "Minha conta — NRG LOJA" }, { name: "robots", content: "noindex" }] }),
  component: Conta,
});

const label: Record<string, string> = { paid: "Pago", pending: "Aguardando", failed: "Expirado" };

function Conta() {
  const navigate = useNavigate();
  const { run, busy } = useDownload();
  const { data = [] } = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const { data, error } = await supabase.from("orders").select("*, products(name,slug)")
        .eq("user_id", u.user!.id).order("created_at", { ascending: false });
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
      {data.length === 0 ? (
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
