import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { coverOf, productPrice, type Product } from "@/lib/catalog";

export function ProductCard({ p }: { p: Product }) {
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
          {p.featured && <span className="chip-solid">Destaque</span>}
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
              Pagamento em Robux
            </p>
            <p className="mt-1 font-display text-lg font-extrabold text-primary">
              {productPrice(p)}
            </p>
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
