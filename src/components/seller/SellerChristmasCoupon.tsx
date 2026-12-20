import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Gift, Snowflake } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { getChristmasCoupon, setChristmasCoupon } from "@/lib/marketplace.functions";
import { christmasCouponEnded, christmasDaysLeft } from "@/lib/christmas";

/** Cupom de Natal opcional do vendedor: 50% off em Robux nos produtos até 31/12. */
export function SellerChristmasCoupon() {
  const qc = useQueryClient();
  const load = useServerFn(getChristmasCoupon);
  const save = useServerFn(setChristmasCoupon);
  const [busy, setBusy] = useState(false);
  const { data, isPending, error } = useQuery({
    queryKey: ["christmas-coupon"],
    queryFn: () => load(),
  });

  const toggle = async (enabled: boolean) => {
    setBusy(true);
    try {
      await save({ data: { enabled } });
      await qc.invalidateQueries({ queryKey: ["christmas-coupon"] });
      await qc.invalidateQueries({ queryKey: ["products"] });
      toast.success(enabled ? "Cupom de Natal ativado." : "Cupom de Natal desativado.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const ended = christmasCouponEnded();
  const enabled = Boolean(data?.enabled);
  const published = data?.published ?? 0;

  const status = ended
    ? "A campanha terminou em 31/12. O cupom não aparece mais nos produtos."
    : error
      ? "Não foi possível carregar o cupom agora."
      : published === 0
        ? "Publique um produto para poder ativar o cupom."
        : enabled
          ? `Ativo em ${published} ${published === 1 ? "produto publicado" : "produtos publicados"} · termina em ${christmasDaysLeft()} ${christmasDaysLeft() === 1 ? "dia" : "dias"}.`
          : `Desligado. Se ativar, vale para os seus ${published} ${published === 1 ? "produto publicado" : "produtos publicados"}.`;

  return (
    <section className="card-holiday p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Gift className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold">
              Cupom de Natal
              <span className="chip-holiday">
                <Snowflake className="h-3 w-3 nrg-twinkle" aria-hidden="true" /> Opcional
              </span>
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              50% de desconto em Robux nos seus produtos até 31/12. Você decide se participa e pode
              desligar quando quiser.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {enabled ? "Ativo" : "Desligado"}
          </span>
          <Switch
            checked={enabled}
            disabled={busy || isPending || ended || published === 0}
            onCheckedChange={toggle}
            aria-label="Ativar cupom de Natal"
          />
        </div>
      </div>

      <p
        role="status"
        className="mt-4 rounded-lg border border-border bg-background/50 px-3 py-2 text-xs text-muted-foreground"
      >
        {isPending ? "Carregando o cupom…" : status}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        O desconto é aplicado nas vendas em Robux: crie o Game Pass com o preço com desconto para o
        comprador pagar o valor do cupom.
      </p>
    </section>
  );
}
