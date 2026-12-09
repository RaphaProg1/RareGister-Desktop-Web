// Typed Supabase client factory for RareGister.
//
// Reads the publishable (anon) key and project URL from the environment —
// never the service_role key. Desktop (Tauri) builds read .env via Vite
// (import.meta.env), Node/Next server code reads process.env.

import { createClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';
import type { Database } from '@raregister/shared/database';

export type SupabaseClient = ReturnType<typeof createClient<Database>>;
export type { Database, User };

const DEFAULT_URL = 'https://ioaoecnutnaqzogmswen.supabase.co';
// Public publishable key from the deployed Netlify site config — safe for
// client-side use (it is the anon key, not service_role).
const DEFAULT_KEY = 'sb_publishable_bqedGAVoqrtbBb9SiPHm0g_kEpOTnAp';

interface ViteEnv {
  env?: Record<string, string | undefined>;
}

function resolveCredentials() {
  const viteEnv = ((import.meta as unknown) as ViteEnv).env ?? {};
  const nodeEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;

  const url =
    nodeEnv?.SUPABASE_URL ||
    viteEnv.VITE_SUPABASE_URL ||
    viteEnv.NEXT_PUBLIC_SUPABASE_URL ||
    DEFAULT_URL;

  const key =
    nodeEnv?.SUPABASE_PUBLISHABLE_KEY ||
    viteEnv.VITE_SUPABASE_PUBLISHABLE_KEY ||
    viteEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    DEFAULT_KEY;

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
