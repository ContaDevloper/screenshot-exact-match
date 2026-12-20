import { describe, expect, it } from "vitest";
import {
  CHRISTMAS_COUPON_FEATURE,
  christmasCouponEnded,
  christmasCouponPrice,
  christmasDaysLeft,
  hasChristmasCoupon,
  withChristmasCoupon,
} from "@/lib/christmas";

const during = new Date("2026-12-20T12:00:00-03:00");
const after = new Date("2027-01-01T00:00:01-03:00");

describe("cupom de Natal", () => {
  it("só vale com o selo do cupom e antes de 31/12", () => {
    expect(hasChristmasCoupon([CHRISTMAS_COUPON_FEATURE], during)).toBe(true);
    expect(hasChristmasCoupon(["Outra característica"], during)).toBe(false);
    expect(hasChristmasCoupon([CHRISTMAS_COUPON_FEATURE], after)).toBe(false);
    expect(hasChristmasCoupon(null, during)).toBe(false);
  });

  it("aplica 50% de desconto em Robux inteiros", () => {
    expect(christmasCouponPrice(1000)).toBe(500);
    expect(christmasCouponPrice(701)).toBe(351);
    expect(christmasCouponPrice(1)).toBe(1);
    expect(() => christmasCouponPrice(0)).toThrow();
  });

  it("liga e desliga o selo sem duplicar", () => {
    const on = withChristmasCoupon(["A", "B"], true);
    expect(on).toEqual(["A", "B", CHRISTMAS_COUPON_FEATURE]);
    expect(withChristmasCoupon(on, true)).toEqual(on);
    expect(withChristmasCoupon(on, false)).toEqual(["A", "B"]);
    expect(withChristmasCoupon(null, false)).toEqual([]);
  });

  it("conta os dias restantes da campanha", () => {
    expect(christmasCouponEnded(during)).toBe(false);
    expect(christmasCouponEnded(after)).toBe(true);
    expect(christmasDaysLeft(during)).toBe(12);
  });
});
