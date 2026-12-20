import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  Gift,
  Lock,
  MessageCircle,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { productQuery } from "@/lib/queries";
import { coverOf, productPrice } from "@/lib/catalog";
import { formatRobux } from "@/lib/marketplace";
import {
  CHRISTMAS_COUPON_FEATURE,
  christmasCouponPrice,
  hasChristmasCoupon,
} from "@/lib/christmas";
import { startRobuxPurchase } from "@/lib/marketplace.functions";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { ROBUX_TEST_PRODUCT_SLUG } from "@/lib/robux-test";

export const Route = createFileRoute("/produto/$slug")({
  head: () => ({
    meta: [
      { title: "Produto — NRG LOJA" },
      {
        name: "description",
        content: "Detalhes, vídeo e garantias do produto para Roblox na NRG LOJA.",
      },
      { property: "og:title", content: "Produto — NRG LOJA" },
      { property: "og:description", content: "Criações para Roblox com entrega protegida." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

const delivery = [
  {
    icon: QrCode,
    t: "Pagamento pelo Game Pass",
    d: "Você paga em Robux na sua própria conta Roblox.",
  },
  {
    icon: ShieldCheck,
    t: "Confirmação automática",
    d: "O pedido é validado antes de liberar o arquivo.",
  },
  { icon: Lock, t: "Download privado", d: "Link assinado e temporário, só para a sua conta." },
];

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: p, isLoading } = useQuery(productQuery(slug));
  const { user } = useAuth();
  const navigate = useNavigate();
  const create = useServerFn(startRobuxPurchase);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(0);

  if (isLoading) return <p className="p-12 text-center text-muted-foreground">Carregando…</p>;
  if (!p)
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold">Produto não encontrado</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ele pode ter sido removido do catálogo.
        </p>
        <Link to="/produtos" className="btn-energy mt-6 px-5 py-2.5 text-sm">
          Voltar ao catálogo
        </Link>
      </div>
    );

  const images = [coverOf(p), ...p.gallery];
  const isFlyingWoodTest = slug === ROBUX_TEST_PRODUCT_SLUG;
  const coupon = hasChristmasCoupon(p.features);
  const features = p.features.filter((f) => f !== CHRISTMAS_COUPON_FEATURE);

  const buy = async () => {
    if (!user) {
      navigate({ to: "/entrar", search: { next: `/produto/${slug}` } });
      return;
    }
    setBusy(true);
    try {
      const { orderId } = await create({ data: { productId: p.id } });
      navigate({ to: "/robux/$id", params: { id: orderId } });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav
        aria-label="Você está aqui"
        className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link to="/" className="hover:text-foreground">
          Início
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/produtos" className="hover:text-foreground">
          Produtos
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground">{p.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.45fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <img src={images[active]} alt={p.name} className="aspect-video w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  aria-label={`Imagem ${i + 1}`}
                  className={`h-16 w-24 overflow-hidden rounded-lg border-2 transition-colors ${
                    i === active ? "border-primary" : "border-transparent hover:border-border"
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {p.youtube_id && (
            <div className="mt-8">
              <h2 className="mb-3 text-xl font-bold">Vídeo demonstrativo</h2>
              <iframe
                className="aspect-video w-full rounded-2xl border border-border"
                src={`https://www.youtube.com/embed/${p.youtube_id}`}
                title="Demonstração"
                allowFullScreen
              />
            </div>
          )}

          <div className="mt-10">
            <h2 className="text-xl font-bold">Descrição</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">
              {p.description}
            </p>
          </div>

          {features.length > 0 && (
            <div className="mt-8 rounded-xl border border-border bg-card p-5">
              <h2 className="text-base font-bold">O que está incluso</h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8">
            <h2 className="text-xl font-bold">Como você recebe</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {delivery.map(({ icon: Icon, t, d }) => (
                <div key={t} className="rounded-xl border border-border bg-card p-4">
                  <Icon className="h-5 w-5 text-primary" />
                  <p className="mt-3 text-sm font-semibold">{t}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="card-neon h-fit p-6 lg:sticky lg:top-28">
          <div className="flex items-center justify-between gap-3">
            <span className="chip">{p.category}</span>
            {p.featured && <span className="chip-solid">Destaque</span>}
          </div>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight">{p.name}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {p.short_description}
          </p>

          <div
            className={`mt-6 rounded-xl border p-4 ${
              coupon ? "border-primary/45 bg-primary/8" : "border-border bg-background/60"
            }`}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {coupon ? "Preço com o cupom de Natal" : "Pagamento em Robux"}
            </p>
            {coupon && p.price_robux !== null ? (
              <>
                <p className="mt-1 flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold text-primary">
                    {formatRobux(christmasCouponPrice(p.price_robux))}
                  </span>
                  <span className="text-sm text-muted-foreground line-through">
                    {formatRobux(p.price_robux)}
                  </span>
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                  Cupom de Natal: 50% off até 31/12
                </p>
              </>
            ) : (
              <p className="mt-1 font-display text-3xl font-extrabold text-primary">
                {productPrice(p)}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              Cobrança feita pelo Game Pass do produto.
            </p>
          </div>

          <Button
            onClick={buy}
            disabled={busy}
            className="btn-energy mt-4 h-auto min-h-12 w-full whitespace-normal py-4"
          >
            <QrCode className="h-5 w-5" /> {busy ? "VERIFICANDO…" : "COMPRAR COM ROBUX"}
          </Button>
          <p
            role="status"
            className="mt-3 text-center text-xs leading-relaxed text-muted-foreground"
          >
            Pagamento indisponível até conectar e validar o Roblox. Arquivo liberado somente após
            confirmação.
          </p>

          <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-xs text-muted-foreground">
            {[
              { icon: ShieldCheck, t: "Produto revisado pela equipe NRG" },
              { icon: Clock, t: "Entrega assim que o pagamento é confirmado" },
              { icon: Lock, t: "Seus dados de Roblox nunca são pedidos aqui" },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="flex gap-2">
                <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                {t}
              </li>
            ))}
          </ul>

          <a
            href="https://discord.gg/98fm8eSQ8D"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Dúvida antes de comprar? Fale com a equipe
          </a>
        </aside>
      </div>

      {!isFlyingWoodTest && (
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-start gap-3">
            <BadgeCheck className="mt-0.5 h-5 w-5 text-primary" />
            <div>
              <p className="font-semibold">Tem garantias dos dois lados</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Veja como funciona a compra, a entrega e a comissão de 10% dos vendedores.
              </p>
            </div>
          </div>
          <Link to="/como-funciona" className="btn-outline px-5 py-2.5 text-sm">
            Como funciona <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
