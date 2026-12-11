// Ambient declarations for Vite environment variables.
// The web app (apps/web/env.d.ts) extends these for Next.js compatibility.

declare global {
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }

  interface ImportMetaEnv {
    VITE_SUPABASE_URL: string;
    VITE_SUPABASE_PUBLISHABLE_KEY: string;
  }
}

export {};