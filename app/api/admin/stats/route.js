import { NextResponse } from "next/server";
import { adminClient, userFromRequest } from "../../../../lib/server-auth";

export async function GET(request) {
  const user = await userFromRequest(request);
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!user || !adminEmail || user.email?.toLowerCase() !== adminEmail) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const admin = adminClient();

  const [
    { count: users },
    { count: proUsers },
    { data: usage }
  ] = await Promise.all([
    admin.from("profiles").select("*", { count: "exact", head: true }),
    admin.from("profiles").select("*", { count: "exact", head: true }).eq("plan", "pro"),
    admin.from("usage_daily").select("chat_count,image_count,usage_date").order("usage_date", { ascending: false }).limit(100)
  ]);

  const chatTotal = (usage || []).reduce((a, b) => a + Number(b.chat_count || 0), 0);
  const imageTotal = (usage || []).reduce((a, b) => a + Number(b.image_count || 0), 0);

  return NextResponse.json({
    users: users || 0,
    proUsers: proUsers || 0,
    freeUsers: Math.max(0, (users || 0) - (proUsers || 0)),
    recentChatUsage: chatTotal,
    recentImageUsage: imageTotal
  });
}
