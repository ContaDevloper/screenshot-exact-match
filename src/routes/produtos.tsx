import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Gift, Search, SlidersHorizontal, X } from "lucide-react";
import { z } from "zod";
import { productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/catalog";

export const Route = createFileRoute("/produtos")({
  validateSearch: z.object({ categoria: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Catálogo de produtos — NRG LOJA" },
      {
        name: "description",
        content:
          "Jogos, scripts Luau, mapas e interfaces para Roblox com entrega protegida e produtos revisados pela NRG.",
      },
      { property: "og:title", content: "Catálogo — NRG LOJA" },
      {
        property: "og:description",
        content: "Jogos, scripts, mapas e interfaces para Roblox revisados pela NRG.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Produtos,
});

function Produtos() {
  const { categoria } = Route.useSearch();
  const navigate = useNavigate();
  const { data = [], isLoading } = useQuery(productsQuery());
  const [q, setQ] = useState("");

  const cat = categoria && (CATEGORIES as readonly string[]).includes(categoria) ? categoria : null;
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return data.filter(
      (p) =>
        (!cat || p.category === cat) &&
        (!term || `${p.name} ${p.short_description} ${p.description}`.toLowerCase().includes(term)),
    );
  }, [data, cat, q]);

  const setCat = (next: string | null) =>
    navigate({ to: "/produtos", search: next ? { categoria: next } : {}, replace: true });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catálogo</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Produtos para Roblox</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Tudo revisado pela equipe NRG antes de ser publicado. Entrega liberada após a
            confirmação do pagamento.
          </p>
          <span className="chip-holiday mt-4">
            <Gift className="h-3.5 w-3.5" aria-hidden="true" />
            Cupom de Natal: 50% off até 31/12 nos produtos participantes
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          {isLoading
            ? "Carregando…"
            : `${list.length} ${list.length === 1 ? "produto" : "produtos"}`}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 rounded-xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {[null, ...CATEGORIES].map((c) => {
            const active = cat === c;
            const count = c ? data.filter((p) => p.category === c).length : data.length;
            return (
              <button
                key={c ?? "all"}
                onClick={() => setCat(c)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm transition-colors ${
                  active
                    ? "border-primary/60 bg-primary/12 text-primary"
                    : "border-border text-muted-foreground hover:border-border hover:text-foreground"
                }`}
              >
                {c ?? "Todos"}
                <span className="text-xs opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className="field pl-9"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar produto"
            aria-label="Buscar produto"
          />
          {q && (
            <button
              onClick={() => setQ("")}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-xl border border-border bg-card/60"
            />
          ))}
        </div>
      ) : list.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-card/40 p-12 text-center">
          <SlidersHorizontal className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-4 font-display text-lg font-bold">Nenhum produto com esse filtro</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Tente outra categoria ou limpe a busca.
          </p>
          <button
            onClick={() => {
              setQ("");
              setCat(null);
            }}
            className="btn-outline mt-5 px-5 py-2.5 text-sm"
          >
            Limpar filtros
          </button>
        </div>
      )}
    </div>
  );
}
