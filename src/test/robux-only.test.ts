import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { canDownloadRobux } from "@/lib/marketplace";

function runtimeSources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "test" || path === "src/integrations" ? [] : runtimeSources(path);
    }
    return /\.(ts|tsx)$/.test(path) && !path.endsWith("routeTree.gen.ts")
      ? [readFileSync(path, "utf8")]
      : [];
  });
}

describe("pagamentos somente em Robux", () => {
  it("não mantém chamadas, credenciais ou confirmação do provedor removido", () => {
    expect(existsSync("src/routes/api/public/mercadopago-webhook.ts")).toBe(false);
    expect(existsSync("src/lib/shop.functions.ts")).toBe(false);
    expect(existsSync("src/lib/mercadopago.server.ts")).toBe(false);
    expect(runtimeSources("src").join("\n")).not.toMatch(/mercadopago|payment_method_id:\s*["']pix["']/i);
  });

  it("encaminha links antigos para a conta sem criar ou consultar cobranças", () => {
    const source = readFileSync("src/routes/_authenticated/checkout.$id.tsx", "utf8");
    expect(source).toContain('redirect({ to: "/conta", statusCode: 301 })');
    expect(source).not.toMatch(/createOrder|getOrder|useServerFn|fetch\(/);
  });

  it("não libera arquivos por remover o outro meio de pagamento", () => {
    expect(canDownloadRobux({ buyer_id: "cliente", status: "pending", paid_at: null }, "cliente")).toBe(false);
    expect(canDownloadRobux({ buyer_id: "cliente", status: "paid", paid_at: "2026-12-19" }, "outra-conta")).toBe(false);
    expect(canDownloadRobux({ buyer_id: "cliente", status: "paid", paid_at: "2026-12-19" }, "cliente")).toBe(true);
  });
});