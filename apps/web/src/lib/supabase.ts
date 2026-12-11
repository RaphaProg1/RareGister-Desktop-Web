// Lazy-initialized Supabase client for the web app.
// Uses import.meta.env.VITE_* which are statically replaced by Vite during build.
// Guard ensures this only runs in the browser, not during SSR.

import { createSupabaseClient, type SupabaseClient } from "@raregister/supabase/client";

// Only initialize in browser environment
const isClient = typeof window !== "undefined";

let _supabase: SupabaseClient | null = null;

export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(target, prop) {
    if (_supabase === null && isClient) {
      _supabase = createSupabaseClient();
    }
    if (_supabase === null) {
      throw new Error("Supabase client not initialized - this may happen during SSR");
    }
    return _supabase[prop as keyof SupabaseClient];
  },
});