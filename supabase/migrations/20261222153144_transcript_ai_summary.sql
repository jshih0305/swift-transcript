-- AI summary of the transcript, generated on first request by /api/jobs/[id]/summary and
-- reused afterwards. Shape: { "overview": string, "key_points": string[] }.
-- The table's existing grants and RLS policies cover the new column.
alter table public.job_sessions add column if not exists ai_summary jsonb;
