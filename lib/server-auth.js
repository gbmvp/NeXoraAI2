import { createClient } from "@supabase/supabase-js";

export function hasSupabaseServer() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
    process.env.SUPABASE_SECRET_KEY
  );
}

export function adminClient() {
  if (!hasSupabaseServer()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY,
    {
      auth: { persistSession: false, autoRefreshToken: false }
    }
  );
}

export async function userFromRequest(request) {
  if (!hasSupabaseServer()) return null;

  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;

  const publicClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const { data, error } = await publicClient.auth.getUser(token);
  if (error || !data?.user) return null;

  const admin = adminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id,email,display_name,plan,stripe_customer_id")
    .eq("id", data.user.id)
    .maybeSingle();

  return {
    ...data.user,
    profile: profile || {
      id: data.user.id,
      email: data.user.email,
      display_name: data.user.user_metadata?.display_name || "",
      plan: "free"
    }
  };
}

export async function consumeQuota(userId, kind, plan = "free") {
  if (!userId || !hasSupabaseServer()) return { allowed: true, used: null, limit: null };

  const limits = {
    free: { chat: 20, image: 2 },
    pro: { chat: 300, image: 30 }
  };

  const limit = (limits[plan] || limits.free)[kind] || 10;
  const admin = adminClient();

  const { data, error } = await admin.rpc("consume_daily_quota", {
    p_user_id: userId,
    p_kind: kind,
    p_limit: limit
  });

  if (error) {
    console.error("Quota error:", error);
    return { allowed: true, used: null, limit };
  }

  const result = Array.isArray(data) ? data[0] : data;
  return {
    allowed: Boolean(result?.allowed),
    used: Number(result?.used_count ?? 0),
    limit
  };
}
