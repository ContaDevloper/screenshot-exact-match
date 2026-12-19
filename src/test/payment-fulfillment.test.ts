import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("confirmação de pagamento Pix", () => {
  it("mantém a consulta do cliente sem qualquer confirmação ou alteração do pedido", () => {
    const source = readFileSync("src/lib/shop.functions.ts", "utf8");
    const getOrder = source.split("export const getOrder")[1]?.split("export const getDownloadUrl")[0];

    expect(getOrder).toBeDefined();
    expect(getOrder).not.toContain("syncPayment");
    expect(getOrder).not.toContain("syncVerifiedPayment");
    expect(getOrder).not.toContain(".update(");
    expect(getOrder).not.toContain("supabaseAdmin");
  });

  it("só chama a confirmação no webhook depois de validar a assinatura", () => {
    const source = readFileSync("src/routes/api/public/mercadopago-webhook.ts", "utf8");
    const signatureCheck = source.indexOf("if (!safeEqual(");
    const confirmation = source.indexOf("await syncVerifiedPayment(id)");

    expect(source).toContain('from "@/lib/mercadopago.server"');
    expect(signatureCheck).toBeGreaterThan(-1);
    expect(confirmation).toBeGreaterThan(signatureCheck);
  });
});
