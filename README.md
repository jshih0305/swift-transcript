# Video Speed Reader

Upload long-form video and get a clean transcript in three minutes.

A static Vite + React single-page app with client-side routing (React Router), styled with Tailwind CSS, using Supabase for email/password auth.

## Development

You need Node.js (or Bun).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Environment variables

The app reads its Supabase settings from two Vite variables (see `.env.example`):

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable key (`sb_publishable_…`, browser-safe, RLS-gated) |

## Deploying to Vercel

- `npm run build` runs `vite build` and writes the static site to `dist/`.
- `vercel.json` rewrites every path to `/index.html`, so deep links like `/app` load the SPA and resolve client-side.
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel → Project → Settings → Environment Variables, then redeploy. Vite inlines them at build time.
- In Supabase → Authentication → URL Configuration, set the Site URL (and redirect URLs) to your Vercel domain so confirmation emails link back to it.
