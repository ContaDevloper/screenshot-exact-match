import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/catalog";

export const Route = createFileRoute("/produtos")({
  head: () => ({
    meta: [
      { title: "Produtos — NRG LOJA" },
      { name: "description", content: "Catálogo de jogos, scripts Luau, mapas e interfaces para Roblox." },
      { property: "og:title", content: "Produtos — NRG LOJA" },
      { property: "og:description", content: "Jogos, scripts, mapas e interfaces para Roblox." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Produtos,
});

function Produtos() {
  const { data = [], isLoading } = useQuery(productsQuery());
  const [cat, setCat] = useState<string | null>(null);
  const list = cat ? data.filter((p) => p.category === cat) : data;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-black">Produtos</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {[null, ...CATEGORIES].map((c) => (
          <button key={c ?? "all"} onClick={() => setCat(c)}
            className={`rounded-full border px-4 py-1.5 text-sm ${cat === c ? "border-primary bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
            {c ?? "Todos"}
          </button>
        ))}
      </div>
      {isLoading ? <p className="mt-10 text-muted-foreground">Carregando…</p> : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  );
}
