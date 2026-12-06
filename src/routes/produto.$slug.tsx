import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, QrCode } from "lucide-react";
import { toast } from "sonner";
import { productQuery } from "@/lib/queries";
import { coverOf, productPrice } from "@/lib/catalog";
import { startRobuxPurchase } from "@/lib/marketplace.functions";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { ROBUX_TEST_PRODUCT_SLUG } from "@/lib/robux-test";

export const Route = createFileRoute("/produto/$slug")({
  head: () => ({
    meta: [
      { title: "Produto — NRG LOJA" },
      { name: "description", content: "Detalhes, vídeo e produtos Roblox na NRG LOJA." },
      { property: "og:title", content: "Produto — NRG LOJA" },
      { property: "og:description", content: "Criações para Roblox com entrega protegida." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: p, isLoading } = useQuery(productQuery(slug));
  const { user } = useAuth();
  const navigate = useNavigate();
  const create = useServerFn(startRobuxPurchase);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(0);

  if (isLoading) return <p className="p-12 text-center text-muted-foreground">Carregando…</p>;
  if (!p) return <p className="p-12 text-center">Produto não encontrado. <Link to="/produtos" className="text-primary">Voltar</Link></p>;

  const images = [coverOf(p), ...p.gallery];
  const isFlyingWoodTest = slug === ROBUX_TEST_PRODUCT_SLUG;

  const buy = async () => {
    if (!user) { navigate({ to: "/entrar", search: { next: `/produto/${slug}` } }); return; }
    setBusy(true);
    try {
      const { orderId } = await create({ data: { productId: p.id } });
      navigate({ to: "/robux/$id", params: { id: orderId } });
    } catch (e) {
      toast.error((e as Error).message);
    } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <div className="overflow-hidden rounded-xl border border-border">
          <img src={images[active]} alt={p.name} className="aspect-video w-full object-cover" />
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2">
            {images.map((src, i) => (
              <button key={i} onClick={() => setActive(i)} className={`h-16 w-24 overflow-hidden rounded border-2 ${i === active ? "border-primary" : "border-transparent"}`}>
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
        {p.youtube_id && (
          <div className="mt-8">
            <h2 className="mb-3 text-xl font-bold">Vídeo demonstrativo</h2>
            <iframe className="aspect-video w-full rounded-xl border border-border" src={`https://www.youtube.com/embed/${p.youtube_id}`} title="Demonstração" allowFullScreen />
          </div>
        )}
        <div className="mt-8">
          <h2 className="mb-3 text-xl font-bold">Descrição</h2>
          <p className="whitespace-pre-line text-muted-foreground">{p.description}</p>
        </div>
      </div>

      <aside className="card-neon h-fit p-6 lg:sticky lg:top-24">
        <span className="text-xs font-semibold uppercase tracking-widest text-neon">{p.category}</span>
        <h1 className="mt-2 text-2xl font-black">{p.name}</h1>
        <p className="mt-2 text-muted-foreground">{p.short_description}</p>
        <ul className="mt-5 space-y-2">
          {p.features.map((f) => (
            <li key={f} className="flex gap-2 text-sm"><Check className="h-4 w-4 shrink-0 text-success" />{f}</li>
          ))}
        </ul>
        <p className="mt-6 font-display text-2xl font-black text-primary">{productPrice(p)}</p>
        <Button onClick={buy} disabled={busy} className="btn-energy mt-4 h-auto min-h-12 w-full whitespace-normal py-4">
          <QrCode className="h-5 w-5" /> {busy ? "VERIFICANDO…" : "COMPRAR COM ROBUX"}
        </Button>
        <p role="status" className="mt-3 text-center text-xs text-muted-foreground">Pagamento indisponível até conectar e validar o Roblox. Arquivo liberado somente após confirmação.</p>
      </aside>
    </div>
  );
}
