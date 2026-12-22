# Video Speed Reader

Upload long-form video and get a clean transcript in three minutes.

A Next.js 16 (App Router) app styled with Tailwind CSS, using Supabase for email/password auth and data. A small Python worker on EC2 (`worker/`) transcribes videos with OpenAI Whisper.

## Development

You need Bun (or Node.js).

```sh
git clone <this-repository-url>
cd <repository-name>
bun install
bun run dev   # http://localhost:3000
```

## Environment variables

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (committed in `.env`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable key (`sb_publishable_…`, browser-safe, RLS-gated; committed in `.env`) |
| `SUPABASE_SECRET_KEY` | Supabase secret key (`sb_secret_…`). Server-only. Set it in Vercel (Production + Preview) and in an uncommitted `.env.local`. Never commit it. |
| `OPENAI_API_KEY` | OpenAI API key used for AI summaries (`/api/jobs/[id]/summary`). Server-only; same handling as the Supabase secret key. |

## Deploying to Vercel

- Vercel auto-deploys `main`. `vercel.json` pins the framework preset to Next.js.
- After adding or changing an env var in Vercel, redeploy: builds snapshot env vars.
- In Supabase → Authentication → URL Configuration, set the Site URL (and redirect URLs) to your Vercel domain so confirmation emails link back to it.
