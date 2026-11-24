import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const issueRobloxPin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!process.env["ROBLOX_WEBHOOK_SECRET"]) throw new Error("A verificação ainda não foi configurada pelo administrador.");
    const { data, error } = await context.supabase.rpc("issue_roblox_pin");
    const row = data?.[0];
    if (error || !row) throw new Error(error?.message ?? "Não foi possível gerar o código.");
    return { id: row.id, pin_code: row.pin_code, expires_at: row.expires_at, created_at: row.created_at };
  });

export const robloxLinkQuery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profile, verification] = await Promise.all([
      context.supabase.from("profiles").select("roblox_user_id,roblox_username,roblox_avatar_url,roblox_verified").eq("id", context.userId).maybeSingle(),
      context.supabase.from("roblox_verifications").select("id,pin_code,expires_at,verified,invalidated,created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]);
    if (profile.error || verification.error) throw new Error("Não foi possível carregar a conta Roblox.");
    return { userId: context.userId, profile: profile.data, verification: verification.data, configured: Boolean(process.env["ROBLOX_WEBHOOK_SECRET"]) };
  });