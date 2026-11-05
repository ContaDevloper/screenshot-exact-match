import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { CheckCircle2, Copy, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getOrder, getDownloadUrl } from "@/lib/shop.functions";
import { formatPrice } from "@/lib/catalog";

export const Route = createFileRoute("/_authenticated/checkout/$id")({
  head: () => ({ meta: [{ title: "Pagamento Pix — NRG LOJA" }, { name: "robots", content: "noindex" }] }),
  component: Checkout,
});

export function useDownload() {
  const dl = useServerFn(getDownloadUrl);
  const [busy, setBusy] = useState(false);
  const run = async (orderId: string) => {
    setBusy(true);
    try {
      const { url } = await dl({ data: { orderId } });
      window.location.href = url;
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  return { run, busy };
}

function Checkout() {
  const { id } = Route.useParams();
  const fetchOrder = useServerFn(getOrder);
  const { data: o } = useQuery({
    queryKey: ["order", id],
    queryFn: () => fetchOrder({ data: { id } }),
    refetchInterval: (q) => (q.state.data?.status === "pending" ? 4000 : false),
  });
  const { run, busy } = useDownload();

  if (!o) return <p className="p-12 text-center text-muted-foreground">Carregando pedido…</p>;

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="card-neon p-8 text-center">
        <p className="text-sm text-muted-foreground">{o.products?.name}</p>
        <p className="mt-1 font-display text-3xl font-black text-primary">{formatPrice(o.amount_cents)}</p>

        {o.status === "paid" ? (
          <div className="mt-8">
            <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
            <h1 className="mt-4 text-2xl font-black">Pagamento aprovado!</h1>
            <button onClick={() => run(o.id)} disabled={busy} className="btn-energy mt-6 inline-flex items-center gap-2 px-8 py-4">
              <Download className="h-5 w-5" /> BAIXAR ARQUIVO
            </button>
            <p className="mt-4 text-sm text-muted-foreground">Você pode baixar de novo em <Link to="/conta" className="text-primary">Minha conta</Link>.</p>
          </div>
        ) : o.status === "failed" ? (
          <p className="mt-8 text-destructive">Este Pix expirou ou foi recusado. Volte ao produto e gere outro.</p>
        ) : (
          <div className="mt-6">
            <h1 className="text-xl font-bold">Escaneie o QR Code no app do seu banco</h1>
            {o.qr_code_base64 && (
              <img src={`data:image/png;base64,${o.qr_code_base64}`} alt="QR Code Pix" className="mx-auto mt-6 h-60 w-60 rounded-lg bg-foreground p-2" />
            )}
            {o.qr_code && (
              <div className="mt-6 text-left">
                <label className="text-xs text-muted-foreground">Pix Copia e Cola</label>
                <div className="mt-1 flex gap-2">
                  <input readOnly value={o.qr_code} className="field text-xs" />
                  <button onClick={() => { navigator.clipboard.writeText(o.qr_code!); toast.success("Código copiado!"); }} className="btn-energy px-3" aria-label="Copiar">
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
            <p className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Aguardando pagamento…
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
