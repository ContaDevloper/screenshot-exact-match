import { Link } from "@tanstack/react-router";
import { Snowflake } from "lucide-react";
import { ChristmasCountdown } from "@/components/christmas/Countdown";

/** Faixa fixa do topo do site com a campanha de Natal. */
export function ChristmasBanner() {
  return (
    <div className="bg-holiday text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-[11px] font-semibold sm:text-xs">
        <Snowflake className="h-3.5 w-3.5 nrg-twinkle" aria-hidden="true" />
        <span className="uppercase tracking-[0.16em]">Especial de Natal</span>
        <span className="hidden h-3 w-px bg-primary-foreground/30 sm:block" aria-hidden="true" />
        <span>Cupom de Natal: 50% off em produtos participantes</span>
        <span className="hidden h-3 w-px bg-primary-foreground/30 sm:block" aria-hidden="true" />
        <ChristmasCountdown className="font-medium" />
        <Link
          to="/produtos"
          className="underline decoration-primary-foreground/50 underline-offset-2 hover:decoration-primary-foreground"
        >
          Ver produtos
        </Link>
      </div>
    </div>
  );
}
