import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Gift, ShieldCheck } from "lucide-react";
import { coverOf, productPrice, type Product } from "@/lib/catalog";
import { formatRobux } from "@/lib/marketplace";
import { christmasCouponPrice, hasChristmasCoupon } from "@/lib/christmas";

export function ProductCard({ p }: { p: Product }) {
  const coupon = hasChristmasCoupon(p.features);
  return (
    <Link
      to="/produto/$slug"
      params={{ slug: p.slug }}
      className="card-neon group flex flex-col overflow-hidden hover:-translate-y-0.5"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <img
          src={coverOf(p)}
          alt={p.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-background/80 to-transparent p-3">
          <span className="chip">{p.category}</span>
          <div className="flex flex-wrap justify-end gap-1.5">
            {coupon && (
              <span className="chip-holiday">
                <Gift className="h-3 w-3" aria-hidden="true" /> Natal −50%
              </span>
            )}
            {p.featured && <span className="chip-solid">Destaque</span>}
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-bold">{p.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {p.short_description}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {coupon ? "Com o cupom de Natal" : "Pagamento em Robux"}
            </p>
            {coupon && p.price_robux !== null ? (
              <p className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-lg font-extrabold text-primary">
                  {formatRobux(christmasCouponPrice(p.price_robux))}
                </span>
                <span className="text-xs text-muted-foreground line-through">
                  {formatRobux(p.price_robux)}
                </span>
              </p>
            ) : (
              <p className="mt-1 font-display text-lg font-extrabold text-primary">
                {productPrice(p)}
              </p>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors group-hover:text-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> Ver
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
