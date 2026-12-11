// Ambient declaration for environment variables in Next.js
// Extends ImportMetaEnv to include VITE_* variables for the supabase package

/// <reference types="next" />

declare global {
  interface ImportMetaEnv {
    VITE_SUPABASE_URL: string;
    VITE_SUPABASE_PUBLISHABLE_KEY: string;
  }
}

export {};