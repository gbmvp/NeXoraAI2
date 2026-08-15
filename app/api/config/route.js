import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ai: Boolean(process.env.GEMINI_API_KEY),
    supabase: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ),
    payments: Boolean(
      process.env.STRIPE_SECRET_KEY &&
      process.env.STRIPE_PRICE_ID
    ),
    imageGeneration: Boolean(process.env.GEMINI_API_KEY),
    adminEmailConfigured: Boolean(process.env.ADMIN_EMAIL)
  });
}
