import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Headphones, Zap, Code2 } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NRG LOJA — Scripts e Jogos Completos para Roblox" },
      { name: "description", content: "Scripts avançados em Luau, jogos completos, mapas e interfaces para Roblox com entrega protegida." },
      { property: "og:title", content: "NRG LOJA — Scripts e Jogos para Roblox" },
      { property: "og:description", content: "Criações para Roblox com arquivos protegidos." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const perks = [
  { icon: Headphones, t: "Suporte rápido", d: "Ajuda direta com quem criou o produto." },
  { icon: Zap, t: "Entrega protegida", d: "Arquivo liberado apenas após confirmar o pagamento." },
  { icon: Code2, t: "Códigos limpos", d: "Luau organizado, comentado e otimizado." },
];

function Home() {
  const { data = [] } = useQuery(productsQuery(true));
  return (
    <>
      <section className="relative overflow-hidden">
        <img src={hero} alt="" width={1600} height={912} className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 md:py-32">
          <p className="font-display text-sm tracking-[0.3em] text-primary">ROBLOX DEV STORE</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight md:text-6xl">
            Scripts Avançados e Jogos Completos para Roblox
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">Sistemas em Luau, mapas e interfaces prontos para colocar no seu jogo hoje.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to="/produtos" className="rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground hover:opacity-90">Ver produtos</Link><Link to="/vender" className="rounded-md border border-border px-6 py-3 font-semibold hover:bg-secondary">Vender na loja</Link><a href="https://discord.gg/98fm8eSQ8D" target="_blank" rel="noopener noreferrer" className="rounded-md px-6 py-3 font-semibold text-muted-foreground hover:text-foreground">Discord de suporte</a></div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 md:grid-cols-3">
        {perks.map(({ icon: I, t, d }) => (
          <div key={t} className="rounded-lg border border-border bg-card p-6">
            <I className="h-8 w-8 text-primary" />
            <h3 className="mt-4 text-lg font-bold">{t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto mt-20 max-w-6xl px-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">Em destaque</h2>
          <Link to="/produtos" className="text-sm text-primary hover:underline">Ver tudo →</Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.length ? data.map((p) => <ProductCard key={p.id} p={p} />) : <p className="text-muted-foreground">Novos produtos em breve.</p>}
        </div>
      </section>
    </>
  );
}
