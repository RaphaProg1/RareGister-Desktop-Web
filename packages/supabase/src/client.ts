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

// Vite-specific import.meta.env access (works when bundled with Vite)
declare const importMeta: { env?: Record<string, string | undefined> } | undefined;

// Node.js process object (available in both Node.js and via Vite's browserEnv)
declare const process: {
  env: { [key: string]: string | undefined };
};

function resolveCredentials() {
  // Access environment variables based on bundler type.
  // Next.js webpack replaces process.env at build time for both server and client.
  // Vite replaces import.meta.env at build time for Tauri desktop and web.

  // Next.js: process.env.NEXT_PUBLIC_* gets statically replaced by webpack during build.
  // In Node.js server context, process.env.NEXT_PUBLIC_* is also available.
  // Vite: import.meta.env.VITE_* gets statically replaced during build.
  const url =
    // Next.js server context
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    // Vite context - access via declared importMeta
    importMeta?.env?.VITE_SUPABASE_URL;

  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    importMeta?.env?.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error('Supabase credentials missing');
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