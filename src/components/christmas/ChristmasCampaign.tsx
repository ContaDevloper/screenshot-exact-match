import { Link } from "@tanstack/react-router";
import { ArrowRight, Gift, Store } from "lucide-react";
import { ChristmasCountdown } from "@/components/christmas/Countdown";
import { CHRISTMAS_COUPON_END } from "@/lib/christmas";

const endLabel = CHRISTMAS_COUPON_END.toLocaleDateString("pt-BR", {
  day: "2-digit",
  month: "long",
  timeZone: "America/Bahia",
});

/** Bloco da campanha de Natal usado na home. */
export function ChristmasCampaign() {
  return (
    <section id="cupom-de-natal" className="border-b border-border bg-card/40">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Novidade de Natal</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Cupom de Natal: <span className="text-holiday">50% de desconto</span> em Robux
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              É opcional e fica a critério de cada vendedor. Quem entra na campanha libera metade do
              preço nas vendas em Robux dos seus produtos até {endLabel}.
            </p>
          </div>
          <span className="chip-holiday">
            <Gift className="h-3.5 w-3.5" aria-hidden="true" />
            <ChristmasCountdown />
          </span>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="card-holiday p-6 sm:p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Gift className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-xl font-bold">Para quem compra</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {[
                "Produtos com o selo Natal −50% saem pela metade do preço em Robux.",
                "O selo aparece na vitrine, no catálogo e no preço da página do produto.",
                "Vale só até 31/12 — depois o produto volta ao preço normal.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {t}
                </li>
              ))}
            </ul>
            <Link to="/produtos" className="btn-energy mt-6 px-5 py-2.5 text-sm">
              Ver produtos de Natal <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="card-holiday p-6 sm:p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-neon/15 text-neon">
              <Store className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-xl font-bold">Para quem vende</h3>
            <p className="mt-2 text-sm font-semibold text-primary">
              Participar é opcional — você decide.
            </p>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {[
                "Um botão no painel do vendedor ativa o cupom para todos os seus produtos publicados.",
                "O desconto vale para vendas em Robux até 31/12 e pode ser desligado quando quiser.",
                "Crie o Game Pass com o preço com desconto para o comprador pagar o valor do cupom.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neon" />
                  {t}
                </li>
              ))}
            </ul>
            <Link to="/vender" className="btn-outline mt-6 px-5 py-2.5 text-sm">
              Ativar no painel do vendedor
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
