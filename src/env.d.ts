// Environment variables the app reads. NEXT_PUBLIC_* values are inlined into the browser bundle;
// SUPABASE_SECRET_KEY and the STRIPE_* secrets are server-only and must never be read from client code.
declare namespace NodeJS {
  interface ProcessEnv {
    NEXT_PUBLIC_SUPABASE_URL?: string;
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
    SUPABASE_SECRET_KEY?: string;
    STRIPE_SECRET_KEY?: string;
    STRIPE_WEBHOOK_SECRET?: string;
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?: string;
    NEXT_PUBLIC_SITE_URL?: string;
  }
}
