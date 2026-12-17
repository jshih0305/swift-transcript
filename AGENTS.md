## Application architecture

- Backend is the project's own Supabase project (`wgpaizannociudwtuipi`). Schema changes go only through files in `supabase/migrations/`.
- The web app is Next.js 16 (App Router) on Vercel. Route files live in `app/` and stay thin: they set `metadata`, check auth on the server, and render a page component from `src/views/`. Keep Tailwind classes inside `src/` (the stylesheet `app/globals.css` only scans `src/`).
- Supabase clients: `src/lib/supabase/client.ts` (browser) and `src/lib/supabase/server.ts` (Server Components and Route Handlers; it must `await cookies()`). Both read `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. `middleware.ts` refreshes the session cookie on every request. Never hardcode the URL or keys in code.
- `SUPABASE_SECRET_KEY` is server-only: read it only in route handlers under `app/api/`, never with a `NEXT_PUBLIC_` prefix, and always re-apply the per-user filter on reads with it because it bypasses RLS.
- Protect pages on the server: call `supabase.auth.getUser()` in the route file and `redirect("/sign-in")` when signed out. Auth screens redirect signed-in visitors to `/app`.
- `SessionProvider` owns the single client-side auth-state listener; other components read its context instead of adding competing subscriptions.
- The transcription worker lives in `worker/` and runs on the `m1-worker` EC2 (deployed with `git pull` over SSM, run by systemd). Vercel ignores it.
- Name React component files `PascalCase.tsx` and non-component utilities/hooks in camelCase to keep the growing project easy to navigate.
