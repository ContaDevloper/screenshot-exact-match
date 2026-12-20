import { Link } from "@tanstack/react-router";
import { MessageCircle, Snowflake } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const columns = [
  {
    title: "Comprar",
    links: [
      { label: "Catálogo", to: "/produtos" as const },
      { label: "Como funciona", to: "/como-funciona" as const },
      { label: "Minha conta", to: "/conta" as const },
    ],
  },
  {
    title: "Vender",
    links: [
      { label: "Painel do vendedor", to: "/vender" as const },
      { label: "Comissão de 10%", to: "/como-funciona" as const },
      { label: "Criar conta", to: "/entrar" as const },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-card/40">
      <div className="h-1 holiday-stripe" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-8 w-8" />
            <span className="font-display text-lg font-extrabold tracking-tight">NRG LOJA</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Marketplace de scripts, jogos, mapas e interfaces para Roblox — com produtos revisados,
            entrega protegida e comissão transparente para quem vende.
          </p>
          <a
            href="https://discord.gg/98fm8eSQ8D"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline mt-5 px-4 py-2 text-xs"
          >
            <MessageCircle className="h-4 w-4" /> Suporte no Discord
          </a>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="eyebrow">{col.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="transition-colors hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="eyebrow">Confiança</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>Arquivos privados com links assinados</li>
            <li>Revisão de todo produto publicado</li>
            <li>Pagamento pela sua conta Roblox</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted-foreground">
          <p className="flex flex-wrap items-center gap-2">
            <Snowflake className="h-3.5 w-3.5 text-primary nrg-twinkle" aria-hidden="true" />
            Especial de Natal: cupom de 50% em vendas de Robux até 31/12 — participação opcional
            dos vendedores.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} NRG LOJA — Criações para Roblox.</p>
            <p>
              Não afiliada à Roblox Corporation. Robux e Roblox são marcas de seus respectivos
              donos.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
