import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Download, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getRobuxDownload, getRobuxOrder } from "@/lib/marketplace.functions";
import { formatRobux } from "@/lib/marketplace";
import { ROBUX_TEST_PLACE_ID } from "@/lib/robux-test";
import { privatePageHead } from "@/lib/page-head";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/robux/$id")({
  head: () => privatePageHead("Teste de compra Robux — NRG LOJA", "Acompanhe o teste administrativo do Game Pass Flying Wood e a entrega protegida."),
  component: RobuxTestCheckout,
});

function RobuxTestCheckout() {
  const { id } = Route.useParams();
  const fetchOrder = useServerFn(getRobuxOrder);
  const download = useServerFn(getRobuxDownload);
  const [busy, setBusy] = useState(false);
  const { data: order, error } = useQuery({
    queryKey: ["robux-test-order", id],
    queryFn: () => fetchOrder({ data: { id } }),
    refetchInterval: (query) => query.state.data?.status === "pending" ? 3000 : false,
  });

  const runDownload = async () => {
    setBusy(true);
    try {
      const { url } = await download({ data: { id } });
      window.location.href = url;
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível baixar.");
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p role="alert" className="p-12 text-center text-destructive">Pedido não encontrado ou acesso negado.</p>;
  if (!order) return <p className="p-12 text-center text-muted-foreground">Carregando pedido…</p>;

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="card-neon p-6 text-center sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-neon">Teste exclusivo do administrador</p>
        <h1 className="mt-3 text-2xl font-black">{order.products?.name ?? "Teste Flying Wood"}</h1>
        <p className="mt-2 font-display text-3xl font-black text-primary">{formatRobux(order.price_robux)}</p>

        {order.status === "paid" && order.paid_at ? (
          <div className="mt-8">
            <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
            <h2 className="mt-4 text-xl font-black">Compra confirmada pelo jogo!</h2>
            <p className="mt-2 text-sm text-muted-foreground">O arquivo de teste foi liberado somente para esta conta.</p>
            <Button className="btn-energy mt-6 px-8 py-6" disabled={busy} onClick={runDownload}>
              <Download />{busy ? "PREPARANDO…" : "BAIXAR ARQUIVO DE TESTE"}
            </Button>
          </div>
        ) : order.status === "failed" ? (
          <p role="alert" className="mt-8 text-destructive">Este pedido não pode mais ser confirmado.</p>
        ) : (
          <div className="mt-8 space-y-5">
            <p role="alert" className="rounded-lg border border-border bg-secondary p-3 text-sm">Atenção: a próxima etapa pode cobrar <strong>15 Robux de verdade</strong> na conta Roblox verificada.</p>
            <ol className="space-y-2 text-left text-sm text-muted-foreground">
              <li>1. Instale o script do teste no Tree Incremental e publique o jogo.</li>
              <li>2. Entre no jogo com <strong>@dandestrutio</strong>, sem já possuir Flying Wood.</li>
              <li>3. Confirme a compra no Roblox e aguarde esta página atualizar.</li>
            </ol>
            <Button asChild className="btn-energy w-full py-6">
              <a href={`https://www.roblox.com/games/${ROBUX_TEST_PLACE_ID}/Tree-Incremental`} target="_blank" rel="noopener noreferrer">
                <ExternalLink />ABRIR TREE INCREMENTAL
              </a>
            </Button>
            <p role="status" className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="animate-spin" />Aguardando a confirmação do servidor do jogo…
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
