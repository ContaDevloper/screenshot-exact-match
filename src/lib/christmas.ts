// Campanha de Natal da NRG: cupom opcional do vendedor, 50% em vendas de Robux até 31/12.
export const CHRISTMAS_COUPON_END = new Date("2026-12-31T23:59:59-03:00");
export const CHRISTMAS_COUPON_DISCOUNT = 0.5;
export const CHRISTMAS_COUPON_FEATURE = "Cupom de Natal: 50% off até 31/12";

export function christmasCouponEnded(now: Date = new Date()) {
  return now.getTime() > CHRISTMAS_COUPON_END.getTime();
}

/** O vendedor aderiu ao cupom e a campanha ainda não terminou. */
export function hasChristmasCoupon(
  features: readonly string[] | null | undefined,
  now: Date = new Date(),
) {
  if (!features || christmasCouponEnded(now)) return false;
  return features.includes(CHRISTMAS_COUPON_FEATURE);
}

/** Preço final em Robux com 50% de desconto (sempre inteiro e nunca menor que 1). */
export function christmasCouponPrice(priceRobux: number) {
  if (!Number.isSafeInteger(priceRobux) || priceRobux < 1) throw new Error("Preço inválido");
  return Math.max(1, Math.ceil(priceRobux * (1 - CHRISTMAS_COUPON_DISCOUNT)));
}

/** Lista de características do produto com o selo do cupom adicionado ou removido. */
export function withChristmasCoupon(
  features: readonly string[] | null | undefined,
  enabled: boolean,
) {
  const rest = (features ?? []).filter((f) => f !== CHRISTMAS_COUPON_FEATURE);
  return enabled ? [...rest, CHRISTMAS_COUPON_FEATURE] : rest;
}

export function christmasDaysLeft(now: Date = new Date()) {
  const ms = CHRISTMAS_COUPON_END.getTime() - now.getTime();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}
