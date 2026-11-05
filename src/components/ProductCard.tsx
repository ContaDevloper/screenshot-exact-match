import { Link } from "@tanstack/react-router";
import { coverOf, formatPrice, type Product } from "@/lib/catalog";

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link to="/produto/$slug" params={{ slug: p.slug }} className="card-neon group overflow-hidden">
      <div className="aspect-[4/3] overflow-hidden">
        <img src={coverOf(p)} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="p-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-neon">{p.category}</span>
        <h3 className="mt-1 text-base font-bold">{p.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.short_description}</p>
        <p className="mt-3 font-display text-lg font-bold text-primary">{formatPrice(p.price_cents)}</p>
      </div>
    </Link>
  );
}
