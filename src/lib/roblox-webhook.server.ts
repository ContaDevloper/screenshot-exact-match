import { matchesSharedSecret, robloxPinPayload } from "./roblox-link";
import { z } from "zod";

const respond = (status: number, message: string, success = false) => Response.json({ success, message }, { status, headers: { "Cache-Control": "no-store" } });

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

export async function verifyRobloxPin(request: Request) {
  const secret = process.env["ROBLOX_WEBHOOK_SECRET"];
  if (!secret) return respond(503, "Verificação ainda não configurada.");
  if (!await matchesSharedSecret(request.headers.get("x-api-secret"), secret)) return respond(401, "Acesso negado.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return respond(415, "Envie JSON.");
  let payload: z.infer<typeof robloxPinPayload>;
  try { payload = robloxPinPayload.parse(await readLimitedBody(request)); }
  catch { return respond(400, "Dados inválidos."); }
  const id = String(payload.roblox_user_id);
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const check = await supabaseAdmin.rpc("check_roblox_pin", { p_pin: payload.pin_code, p_roblox_id: id });
    if (check.error) return respond(503, "Tente novamente em instantes.");
    if (!check.data) return respond(400, "Código inválido, expirado ou limite de tentativas atingido.");
    const [userResponse, avatarResponse] = await Promise.all([
      fetch(`https://users.roblox.com/v1/users/${id}`, { signal: AbortSignal.timeout(8000) }),
      fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${id}&size=150x150&format=Png&isCircular=false`, { signal: AbortSignal.timeout(8000) }),
    ]);
    if (!userResponse.ok) return respond(502, "Não foi possível consultar o Roblox.");
    const user = z.object({ id: z.number().int(), name: z.string().regex(/^[A-Za-z0-9_]{3,20}$/) }).parse(await userResponse.json());
    if (user.id !== payload.roblox_user_id) return respond(400, "Jogador inválido.");
    let avatar: string | null = null;
    if (avatarResponse.ok) {
      const parsed = z.object({ data: z.array(z.object({ targetId: z.number(), state: z.string(), imageUrl: z.string().nullable() })) }).safeParse(await avatarResponse.json());
      const image = parsed.success ? parsed.data.data.find((entry) => entry.targetId === user.id && entry.state === "Completed")?.imageUrl : null;
      if (image) {
        const url = new URL(image);
        if (url.protocol === "https:" && (url.hostname === "rbxcdn.com" || url.hostname.endsWith(".rbxcdn.com"))) avatar = url.href;
      }
    }
    const result = await supabaseAdmin.rpc("complete_roblox_pin", { p_pin: payload.pin_code, p_roblox_id: id, p_username: user.name, p_avatar: avatar ?? "" });
    if (result.error) return respond(503, "Não foi possível concluir a vinculação.");
    if (!result.data) return respond(409, "Código indisponível ou conta já vinculada.");
    return respond(200, "Conta vinculada com sucesso!", true);
  } catch { return respond(502, "Verificação indisponível. Tente novamente."); }
}