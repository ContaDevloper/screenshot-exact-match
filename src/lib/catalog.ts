import combate from "@/assets/p-combate.jpg";
import tycoon from "@/assets/p-tycoon.jpg";
import arena from "@/assets/p-arena.jpg";
import hero from "@/assets/hero.jpg";
import type { Database } from "@/integrations/supabase/types";
import { formatRobux } from "./marketplace";

export type Product = Database["public"]["Tables"]["products"]["Row"];

const local: Record<string, string> = {
  "sistema-de-combate-pro": combate,
  "tycoon-neon-city": tycoon,
  "mapa-cyber-arena": arena,
  "ui-kit-nrg": hero,
};

export function coverOf(p: Pick<Product, "slug" | "cover_url">) {
  return p.cover_url || local[p.slug] || hero;
}

export function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export const CATEGORIES = ["Jogo", "Script", "Mapa", "Interface"] as const;

export function productPrice(p: Pick<Product, "price_robux">) {
  return p.price_robux === null ? "Preço em Robux a definir" : formatRobux(p.price_robux);
}
