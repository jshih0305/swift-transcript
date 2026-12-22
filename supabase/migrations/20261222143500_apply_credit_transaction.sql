-- Record a credit change and apply it to the balance as one atomic step.
-- Before this, callers inserted the ledger row and then read and wrote the balance
-- separately: a failure in between lost the credits, and concurrent changes could
-- overwrite each other.
create or replace function public.apply_credit_transaction(
  p_user_id uuid,
  p_amount numeric,
  p_type text,
  p_description text,
  p_job_id uuid default null,
  p_payment_intent_id text default null
)
returns numeric
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_balance numeric;
begin
  -- A repeated payment_intent raises unique_violation (23505) here, before the balance moves.
  insert into public.credit_transactions
    (user_id, amount, type, description, job_id, stripe_payment_intent_id)
  values
    (p_user_id, p_amount, p_type, p_description, p_job_id, p_payment_intent_id);

  update public.profiles
    set credits_balance = credits_balance + p_amount
    where id = p_user_id
    returning credits_balance into v_balance;

  -- Raising rolls the ledger row back too, so the caller can safely retry.
  if not found then
    raise exception 'no profile for user %', p_user_id;
  end if;

  return v_balance;
end;
$$;

-- Server-side callers only (webhook and worker).
revoke execute on function public.apply_credit_transaction(uuid, numeric, text, text, uuid, text)
  from public, anon, authenticated;
grant execute on function public.apply_credit_transaction(uuid, numeric, text, text, uuid, text)
  to service_role;
