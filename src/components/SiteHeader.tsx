import { Link } from "@tanstack/react-router";
import { Zap } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function SiteHeader() {
  const { user, isAdmin } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-black tracking-wider">
          <Zap className="h-5 w-5 text-primary" /> <span className="text-energy">NRG</span> LOJA
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-muted-foreground">
          <Link to="/produtos" className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>Produtos</Link>
          <Link to="/vender" className="hover:text-foreground">Vender</Link>
          {isAdmin && <Link to="/admin" className="hover:text-foreground">Admin</Link>}
          {user ? (
            <Link to="/conta" className="hover:text-foreground">Minha conta</Link>
          ) : (
            <Link to="/entrar" className="btn-energy px-4 py-2 text-xs">Entrar</Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border py-8 text-center text-sm text-muted-foreground">
      © {new Date().getFullYear()} NRG LOJA — Criações para Roblox · <a href="https://discord.gg/98fm8eSQ8D" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Suporte no Discord</a>
    </footer>
  );
}
