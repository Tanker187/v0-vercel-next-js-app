/**
 * @fileoverview Studio Infrastructure Health Route
 * @author Shannon Joy Fletcher
 *
 * I implemented this endpoint to report Replicate, Supabase, and Postgres
 * configuration readiness without exposing secret keys.
 */
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    runtime: "Next.js 15 App Router",
    integrations: {
      replicateConfigured: Boolean(process.env.REPLICATE_API_TOKEN),
      supabaseConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL),
      postgresConfigured: Boolean(process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL)
    },
    checkedAt: new Date().toISOString()
  });
}
