## Application architecture

- Backend is the project's own Supabase project (`wgpaizannociudwtuipi`). Use Supabase email/password Auth with the built-in `auth.users` only for v1; no application tables are needed for the landing page and placeholder dashboard.
- `src/integrations/supabase/client.ts` creates the single Supabase client from `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never hardcode the URL or key in code.
- The app is a plain Vite + React SPA (no SSR) deployed as static files on Vercel. Routes live in `src/routes.tsx` (React Router); page components live in `src/pages/`.
- Wrap protected pages in the `RequireAuth` route and public auth screens in `GuestOnly` so the session gate runs before protected UI renders. Set per-page titles and meta with `PageMeta`.
- `vercel.json` rewrites every path to `/index.html` so deep links like `/app` resolve client-side; keep it when adding routes.
- `SessionProvider` owns the single auth-state listener; other components read its context instead of adding competing subscriptions.
- Name React component files `PascalCase.tsx` and non-component utilities/hooks in camelCase to keep the growing project easy to navigate.
