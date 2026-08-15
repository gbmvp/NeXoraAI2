import { NextResponse } from "next/server";
import Stripe from "stripe";
import { adminClient, hasSupabaseServer } from "../../../../lib/server-auth";

export const runtime = "nodejs";

async function setPlan(userId, plan, customerId = null) {
  if (!userId || !hasSupabaseServer()) return;

  const update = { plan, updated_at: new Date().toISOString() };
  if (customerId) update.stripe_customer_id = customerId;

  await adminClient().from("profiles").update(update).eq("id", userId);
}

export async function POST(request) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook não configurado." }, { status: 503 });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const signature = request.headers.get("stripe-signature");

  try {
    const raw = await request.text();
    const event = stripe.webhooks.constructEvent(
      raw,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      await setPlan(
        session.metadata?.user_id,
        "pro",
        typeof session.customer === "string" ? session.customer : null
      );
    }

    if (event.type === "customer.subscription.updated") {
      const sub = event.data.object;
      const active = ["active", "trialing"].includes(sub.status);
      await setPlan(sub.metadata?.user_id, active ? "pro" : "free");
    }

    if (event.type === "customer.subscription.deleted") {
      const sub = event.data.object;
      await setPlan(sub.metadata?.user_id, "free");
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook:", error);
    return NextResponse.json({ error: "Assinatura do webhook inválida." }, { status: 400 });
  }
}
