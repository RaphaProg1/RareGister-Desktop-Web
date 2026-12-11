// Typed Supabase client factory for RareGister.
//
// Reads the publishable (anon) key and project URL from the environment —
// never the service_role key. Desktop (Tauri) builds read .env via Vite
// (import.meta.env), Next.js webpack replaces process.env.NEXT_PUBLIC_*.
//
// CRITICAL: Never use variable-based access like importMeta['env'] or
// globalThis.process - always use direct property access.

import { createClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';
import type { Database } from '@raregister/shared/database';

export type SupabaseClient = ReturnType<typeof createClient<Database>>;
export type { Database, User };

// Node.js process object - available in server context and via Vite's browserEnv
declare const process: {
  env: {
    SUPABASE_URL?: string;
    SUPABASE_PUBLISHABLE_KEY?: string;
    NEXT_PUBLIC_SUPABASE_URL?: string;
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
    VITE_SUPABASE_URL?: string;
    VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  };
};

// Server-side client for Next.js route handlers / server components.
// Uses process.env which is statically replaced by webpack during build.
export function createSupabaseNodeClient(): SupabaseClient {
  const url =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error('Supabase credentials missing');
  }
  return createClient<Database>(url, key, {
    auth: {
      persistSession: false,
    },
  });
}

// Client-side client for browser (next.js web + tauri desktop).
// Web app uses process.env.NEXT_PUBLIC_*, desktop uses import.meta.env.VITE_*.
export function createSupabaseClient(options?: { persistSession?: boolean }): SupabaseClient {
  // Detect environment: check NEXT_PUBLIC_* first (Next.js web), then VITE_* (Tauri/desktop)
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL);
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY);

  if (!url || !key) {
    throw new Error('Supabase credentials missing');
  }
  return createClient<Database>(url, key, {
    auth: {
      persistSession: options?.persistSession ?? true,
    },
  });
}