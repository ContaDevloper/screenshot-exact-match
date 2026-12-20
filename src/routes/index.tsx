import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  Code2,
  Gamepad2,
  Headphones,
  LayoutTemplate,
  Lock,
  Map as MapIcon,
  Percent,
  ShieldCheck,
  Snowflake,
  Wallet,
} from "lucide-react";
import hero from "@/assets/hero.jpg";
import { productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";
import { BUYER_STEPS, StepGrid } from "@/components/HowItWorks";
import { CATEGORIES } from "@/lib/catalog";
import { ChristmasCampaign } from "@/components/christmas/ChristmasCampaign";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NRG LOJA — Marketplace de scripts e jogos para Roblox" },
      {
        name: "description",
        content:
          "Compre e venda scripts Luau, jogos completos, mapas e interfaces para Roblox. Produtos revisados, entrega protegida após confirmação e comissão transparente de 10%.",
      },
      { property: "og:title", content: "NRG LOJA — Marketplace de scripts e jogos para Roblox" },
      {
        property: "og:description",
        content: "Produtos revisados, entrega protegida e comissão transparente para criadores.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const trust = [
  { icon: ShieldCheck, t: "Entrega protegida", d: "Arquivo liberado só após confirmação" },
  { icon: BadgeCheck, t: "Produtos revisados", d: "Cada item passa pela equipe NRG" },
  { icon: Lock, t: "Arquivos privados", d: "Links assinados, só para quem pagou" },
  { icon: Headphones, t: "Suporte humano", d: "Atendimento direto no Discord" },
];

const categoryIcon = {
  Jogo: Gamepad2,
  Script: Code2,
  Mapa: MapIcon,
  Interface: LayoutTemplate,
} as const;

function Home() {
  const { data = [] } = useQuery(productsQuery());
  const featured = data.filter((p) => p.featured).slice(0, 3);
  const showcase = featured.length ? featured : data.slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 grid-lines opacity-50" aria-hidden="true" />
        <div
          className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <Snowflake className="h-3.5 w-3.5 nrg-twinkle" aria-hidden="true" />
              Especial de Natal · até 31/12
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              Sistemas prontos para o seu próximo jogo{" "}
              <span className="text-holiday">neste Natal</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Scripts em Luau, jogos completos, mapas e interfaces criados por desenvolvedores
              verificados. Neste fim de ano, os vendedores que aderiram ao{" "}
              <strong className="font-semibold text-foreground">Cupom de Natal</strong> liberaram
              50% de desconto em Robux até 31/12.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/produtos" className="btn-energy px-6 py-3.5 text-sm">
                Explorar catálogo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/vender" className="btn-outline px-6 py-3.5 text-sm">
                Vender na NRG
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-6">
              {[
                { k: "10%", v: "comissão única" },
                { k: "0", v: "taxa para publicar" },
                { k: "100%", v: "revisado pela NRG" },
              ].map((s) => (
                <div key={s.v}>
                  <dt className="font-display text-2xl font-extrabold text-primary">{s.k}</dt>
                  <dd className="mt-1 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {s.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div
              className="absolute -inset-3 rounded-3xl border border-primary/25"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
              <img
                src={hero}
                alt="Cena de jogo criada para Roblox"
                width={1600}
                height={912}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/90 p-4 backdrop-blur">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Compra protegida</p>
                    <p className="text-xs text-muted-foreground">
                      Pagamento confirmado, arquivo liberado
                    </p>
                  </div>
                </div>
                <span className="chip-solid">Roblox</span>
              </div>
            </div>
            <div className="absolute -right-2 -top-4 hidden rounded-xl border border-border bg-card px-4 py-3 shadow-glow sm:block">
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Revisão de produto
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                <BadgeCheck className="h-4 w-4 text-primary" /> Aprovado pela NRG
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card/40">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {trust.map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{t}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ChristmasCampaign />

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Categorias</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Encontre pelo que você precisa no jogo
            </h2>
          </div>
          <Link to="/produtos" className="text-sm font-medium text-primary hover:underline">
            Ver catálogo completo →
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => {
            const Icon = categoryIcon[c];
            const count = data.filter((p) => p.category === c).length;
            return (
              <Link
                key={c}
                to="/produtos"
                search={{ categoria: c }}
                className="card-neon group flex items-center justify-between gap-3 p-5"
              >
                <div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/12 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold">{c}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {count} {count === 1 ? "produto" : "produtos"}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Presentes escolhidos pela equipe</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Em destaque</h2>
          </div>
          <Link to="/produtos" className="text-sm font-medium text-primary hover:underline">
            Ver tudo →
          </Link>
        </div>
        {showcase.length ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {showcase.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-border bg-card/40 p-10 text-center">
            <p className="font-display text-lg font-bold">Os primeiros produtos estão em revisão</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Enquanto isso, veja como funciona a compra ou publique o seu produto na NRG.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link to="/como-funciona" className="btn-outline px-5 py-2.5 text-sm">
                Como funciona
              </Link>
              <Link to="/vender" className="btn-energy px-5 py-2.5 text-sm">
                Publicar produto
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Compra protegida</p>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Da escolha ao download em quatro passos
              </h2>
            </div>
            <Link to="/como-funciona" className="text-sm font-medium text-primary hover:underline">
              Ver detalhes e garantias →
            </Link>
          </div>
          <StepGrid steps={BUYER_STEPS} className="mt-8" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <h2 className="mt-5 text-xl font-bold">Para quem compra</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {[
                "Arquivo entregue somente depois do pagamento confirmado.",
                "Download vinculado à sua conta NRG e ao Roblox verificado.",
                "Produto revisado pela equipe antes de entrar no catálogo.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-neon/12 text-neon">
              <Wallet className="h-6 w-6" />
            </span>
            <h2 className="mt-5 text-xl font-bold">Para quem vende</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {[
                "Você recebe pelo seu próprio Game Pass, direto na sua conta Roblox.",
                "Publicação gratuita — comissão única de 10% só quando vende.",
                "Vendas, histórico e repasses registrados no painel do vendedor.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-neon" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl border border-primary/30 bg-primary/8 p-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Percent className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold">Venda na NRG com comissão transparente</h2>
              <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
                Publique seu sistema, passe pela revisão e receba pelo Game Pass. A comissão de 10%
                incide só sobre o que sobra após as taxas do Roblox.
              </p>
            </div>
          </div>
          <Link to="/vender" className="btn-energy shrink-0 px-6 py-3 text-sm">
            Abrir painel do vendedor <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
