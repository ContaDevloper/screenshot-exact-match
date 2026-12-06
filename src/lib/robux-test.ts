import { z } from "zod";

export const ROBUX_TEST_PRODUCT_SLUG = "teste-flying-wood";
export const ROBUX_TEST_GAME_PASS_ID = "1793239396";
export const ROBUX_TEST_PLACE_ID = "81126320748316";
export const ROBUX_TEST_PRICE = 15;

export function isRobuxTestProduct(product: {
  slug: string;
  game_pass_id: string | null;
  price_robux: number | null;
  file_path: string | null;
  active: boolean;
}) {
  return product.slug === ROBUX_TEST_PRODUCT_SLUG
    && product.game_pass_id === ROBUX_TEST_GAME_PASS_ID
    && product.price_robux === ROBUX_TEST_PRICE
    && product.file_path !== null
    && product.active === false;
}

export const robuxTestConfirmationPayload = z.object({
  roblox_user_id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  game_pass_id: z.string().regex(/^[1-9][0-9]{0,19}$/),
}).strict();
