const MP = "https://api.mercadopago.com/v1/payments";

// Chamado somente pelo webhook depois da validação da assinatura. Mesmo assim,
// o status e o pedido são conferidos diretamente no Mercado Pago.
export async function syncVerifiedPayment(paymentId: string): Promise<string | null> {
  const token = process.env["MERCADOPAGO_ACCESS_TOKEN"];
  if (!token) return null;
  const res = await fetch(`${MP}/${encodeURIComponent(paymentId)}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) return null;
  const pay = await res.json();
  const map: Record<string, string> = { approved: "paid", rejected: "failed", cancelled: "failed", expired: "failed" };
  const status = map[pay.status];
  if (!status || !pay.external_reference) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("orders")
    .update({ status, paid_at: status === "paid" ? new Date().toISOString() : null })
    .eq("id", pay.external_reference).eq("mp_payment_id", String(pay.id)).eq("status", "pending");
  return status;
}
