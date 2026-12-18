-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Row Level Security is ON with no policies, so the browser (publishable key) can read or write nothing.
-- Only the server, using the secret key, touches these tables.

create table if not exists reports (
  id text primary key,
  created_at timestamptz not null default now(),
  lines jsonb not null,            -- the workload lines (no personal data)
  result jsonb not null,           -- computed on the server, never trusted from the browser
  monthly_savings numeric not null,
  annual_savings numeric not null
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  report_id text not null references reports(id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  wants_price_alerts boolean not null default false
);
create index if not exists leads_email_idx on leads (email);

create table if not exists rate_limits (
  key text not null,
  window_start timestamptz not null,
  count int not null default 0,
  primary key (key, window_start)
);

create table if not exists llm_usage (
  day date primary key,
  calls int not null default 0
);

alter table reports enable row level security;
alter table leads enable row level security;
alter table rate_limits enable row level security;
alter table llm_usage enable row level security;

-- Atomic fixed-window rate limiter. Returns true if the request is allowed.
create or replace function hit_rate_limit(p_key text, p_window_seconds int, p_limit int)
returns boolean language plpgsql security definer as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  c int;
begin
  insert into rate_limits (key, window_start, count) values (p_key, w, 1)
  on conflict (key, window_start) do update set count = rate_limits.count + 1
  returning count into c;
  return c <= p_limit;
end $$;

-- Hard daily cap on LLM calls (used by the plain-English intake). Returns true if still under the cap.
create or replace function bump_llm_usage(p_cap int)
returns boolean language plpgsql security definer as $$
declare c int;
begin
  insert into llm_usage (day, calls) values (current_date, 1)
  on conflict (day) do update set calls = llm_usage.calls + 1
  returning calls into c;
  return c <= p_cap;
end $$;

revoke execute on function hit_rate_limit(text, int, int) from public, anon, authenticated;
revoke execute on function bump_llm_usage(int) from public, anon, authenticated;
