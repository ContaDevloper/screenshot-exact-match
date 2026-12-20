import { Link } from "@tanstack/react-router";
import { LayoutDashboard, MessageCircle, ShieldCheck, Snowflake } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { BrandLogo } from "@/components/BrandMark";

const navLink = "rounded-md px-2.5 py-1.5 transition-colors hover:text-foreground";

export function SiteHeader() {
  const { user, isAdmin } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="hidden border-b border-border/70 bg-card/60 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-1.5 text-[11px] text-muted-foreground">
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            Especial de Natal: cupom de 50% até 31/12 · arquivo liberado só após confirmação do
            pagamento
          </p>
          <a
            href="https://discord.gg/98fm8eSQ8D"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Suporte no Discord
          </a>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <BrandLogo />
          <span className="chip-holiday hidden sm:inline-flex">
            <Snowflake className="h-3 w-3 nrg-twinkle" aria-hidden="true" /> Natal
          </span>
        </div>
        <nav className="flex flex-wrap items-center gap-1 text-sm font-medium text-muted-foreground">
          <Link to="/produtos" className={navLink} activeProps={{ className: "text-foreground" }}>
            Produtos
          </Link>
          <Link
            to="/como-funciona"
            className={navLink}
            activeProps={{ className: "text-foreground" }}
          >
            Como funciona
          </Link>
          <Link to="/vender" className={navLink} activeProps={{ className: "text-foreground" }}>
            Vender
          </Link>
          {isAdmin && (
            <Link to="/admin" className={navLink} activeProps={{ className: "text-foreground" }}>
              Admin
            </Link>
          )}
          <span className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
          {user ? (
            <Link to="/conta" className="btn-outline px-3.5 py-2 text-xs">
              <LayoutDashboard className="h-3.5 w-3.5" /> Minha conta
            </Link>
          ) : (
            <Link to="/entrar" className="btn-energy px-4 py-2 text-xs">
              Entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
