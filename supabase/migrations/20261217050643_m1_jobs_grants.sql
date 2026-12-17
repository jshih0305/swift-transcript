-- This project does not auto-grant table privileges to the API roles, so grant them explicitly.
-- service_role (sb_secret_* key): used by /api/jobs and the EC2 worker; bypasses RLS.
grant select, insert, update, delete on public.jobs, public.job_sessions to service_role;
-- authenticated: the /upload page reads the user's own rows; RLS policies still apply.
grant select on public.jobs, public.job_sessions to authenticated;
