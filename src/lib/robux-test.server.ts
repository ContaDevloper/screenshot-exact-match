import { z } from "zod";
import { matchesSharedSecret } from "./roblox-link";
import { ROBUX_TEST_GAME_PASS_ID, robuxTestConfirmationPayload } from "./robux-test";

const noStore = { "Cache-Control": "no-store" };
const respond = (status: number, message: string, success = false) => Response.json({ success, message }, { status, headers: noStore });

async function readLimitedBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("body");
  let bytes = 0;
  let body = "";
  const decoder = new TextDecoder();
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    bytes += part.value.byteLength;
    if (bytes > 2048) { await reader.cancel(); throw new Error("body"); }
    body += decoder.decode(part.value, { stream: true });
  }
  return JSON.parse(body + decoder.decode()) as unknown;
}

async function readPayload(request: Request): Promise<z.infer<typeof robuxTestConfirmationPayload> | Response> {
  const secret = process.env["ROBLOX_WEBHOOK_SECRET"];
  if (!secret) return respond(503, "Verificação ainda não configurada.");
  if (!await matchesSharedSecret(request.headers.get("x-api-secret"), secret)) return respond(401, "Acesso negado.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return respond(415, "Envie JSON.");
  try {
    const payload = robuxTestConfirmationPayload.parse(await readLimitedBody(request));
    if (payload.game_pass_id !== ROBUX_TEST_GAME_PASS_ID) return respond(400, "Game Pass inválido.");
    return payload;
  } catch {
    return respond(400, "Dados inválidos.");
  }
}

export async function checkRobuxTestOrder(request: Request) {
  const payload = await readPayload(request);
  if (payload instanceof Response) return payload;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("check_robux_test_order", {
      p_roblox_id: String(payload.roblox_user_id), p_game_pass_id: payload.game_pass_id,
    });
    if (error) return respond(503, "Tente novamente em instantes.");
    return Response.json({ success: true, pending: data === true }, { headers: noStore });
  } catch {
    return respond(502, "Consulta indisponível. Tente novamente.");
  }
}

export async function confirmRobuxTestOrder(request: Request) {
  const payload = await readPayload(request);
  if (payload instanceof Response) return payload;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("confirm_robux_test_purchase", {
      p_roblox_id: String(payload.roblox_user_id), p_game_pass_id: payload.game_pass_id,
    });
    if (error) return respond(503, "Não foi possível confirmar agora.");
    if (data !== true) return respond(404, "Nenhum pedido de teste aguardando confirmação.");
    return respond(200, "Compra confirmada e arquivo liberado!", true);
  } catch {
    return respond(502, "Confirmação indisponível. Tente novamente.");
  }
}
