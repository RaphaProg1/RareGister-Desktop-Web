// Typed Supabase client factory for RareGister.
//
// Reads the publishable (anon) key and project URL from the environment —
// never the service_role key. Desktop (Tauri) builds read .env via Vite
// (import.meta.env), Next.js webpack replaces process.env.NEXT_PUBLIC_*.

import { createClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';
import type { Database } from '@raregister/shared/database';

export type SupabaseClient = ReturnType<typeof createClient<Database>>;
export type { Database, User };

function resolveCredentials() {
  // Access environment variables based on bundler type.
  // Next.js webpack replaces process.env at build time for both server and client.
  // Vite replaces import.meta.env at build time for Tauri desktop and web.

  // Try process.env first (Next.js server/client, Node.js)
  // Use globalThis for cross-platform compatibility
  const nodeEnv = (typeof globalThis !== 'undefined' && 'process' in globalThis && (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env) || {};

  // Then try import.meta.env (Vite/Tauri)
  // Vite provides type definitions for import.meta.env when using VITE_ prefixed vars
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env ?? {};

  // URL resolution: check all possible variable names
  const url =
    nodeEnv.SUPABASE_URL ||
    nodeEnv.NEXT_PUBLIC_SUPABASE_URL ||
    viteEnv.VITE_SUPABASE_URL;

  // Key resolution: same naming convention as URL
  const key =
    nodeEnv.SUPABASE_PUBLISHABLE_KEY ||
    nodeEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    viteEnv.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error('Supabase credentials missing: set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY');
  }
  return { url, key };
}

/**
 * Client-side client (Tauri desktop + browser). Safe to share one instance
 * per app.
 */
export function createSupabaseClient(options?: { persistSession?: boolean }): SupabaseClient {
  const { url, key } = resolveCredentials();
  return createClient<Database>(url, key, {
    auth: {
      persistSession: options?.persistSession ?? true,
    },
  });
}

/**
 * Server-side client for Next.js route handlers / server components.
 * Reads process.env only; no session persistence.
 */
export function createSupabaseNodeClient(): SupabaseClient {
  const { url, key } = resolveCredentials();
  return createClient<Database>(url, key, {
    auth: {
      persistSession: false,
    },
  });
}
