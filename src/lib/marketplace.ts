export function commissionFor(netRobux: number) {
  if (!Number.isSafeInteger(netRobux) || netRobux < 0) throw new Error("Receita líquida inválida");
  return netRobux / 10;
}

export function sellerTakeHomeFor(netRobux: number, promoted = false) {
  const nrg = commissionFor(netRobux);
  return netRobux - nrg - (promoted ? nrg : 0);
}

export function canDownloadRobux(sale: { buyer_id: string; status: string; paid_at: string | null } | null, userId: string) {
  return sale !== null && sale.buyer_id === userId && sale.status === "paid" && sale.paid_at !== null;
}

export function formatRobux(value: number) {
  return `${value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} Robux`;
}

export function requirePurchaseConnection(): never {
  throw new Error("Pagamento em Robux indisponível: a conexão com Roblox ainda precisa ser configurada e validada.");
}