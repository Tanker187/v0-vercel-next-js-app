/**
 * @fileoverview Supabase Client Factory
 * @author Shannon Joy Fletcher
 *
 * I implemented this helper to safely initialize a public Supabase client from
 * standard Vercel-injected environment variables without exposing service credentials.
 */
import { createClient } from "@supabase/supabase-js";

export function getPublicSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    "";
  return {
    configured: Boolean(url && anonKey),
    url,
    anonKey
  };
}

export function createBrowserSupabaseClient() {
  const { configured, url, anonKey } = getPublicSupabaseConfig();
  if (!configured) return null;
  return createClient(url, anonKey);
}
