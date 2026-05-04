-- Forge v3 control-plane + observability migration
-- Non-destructive additions only.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.forge_run (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  organization_id uuid,
  user_id uuid,
  trigger_source text not null default 'chat',
  requested_intent text,
  resolved_intent text,
  status text not null check (
    status in (
      'queued',
      'running',
      'awaiting_escalation',
      'complete',
      'failed_recoverable',
      'failed_terminal',
      'cancelled'
    )
  ),
  failure_code text,
  failure_detail jsonb not null default '{}'::jsonb,
  retry_budget jsonb not null default '{}'::jsonb,
  source_policy jsonb not null default '{}'::jsonb,
  context_snapshot jsonb not null default '{}'::jsonb,
  orchestrator_version text not null default 'v3.1',
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_forge_run_session_id on public.forge_run (session_id);
create index if not exists idx_forge_run_status_created_at on public.forge_run (status, created_at desc);
create index if not exists idx_forge_run_org_user on public.forge_run (organization_id, user_id, created_at desc);

create table if not exists public.forge_run_step (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.forge_run(id) on delete cascade,
  step_name text not null check (
    step_name in ('intent', 'clarification', 'retrieval', 'generation', 'validation', 'commit')
  ),
  attempt integer not null check (attempt > 0),
  status text not null check (status in ('queued', 'running', 'succeeded', 'failed', 'skipped')),
  reason_code text,
  input_hash text,
  output_hash text,
  latency_ms integer,
  tokens_in integer,
  tokens_out integer,
  source_count integer,
  source_quality numeric(5,2),
  step_input jsonb not null default '{}'::jsonb,
  step_output jsonb not null default '{}'::jsonb,
  error_payload jsonb not null default '{}'::jsonb,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_forge_run_step_run_step_attempt
  on public.forge_run_step (run_id, step_name, attempt);
create index if not exists idx_forge_run_step_run_id on public.forge_run_step (run_id, created_at desc);
create index if not exists idx_forge_run_step_step_status on public.forge_run_step (step_name, status, created_at desc);

create table if not exists public.forge_run_error (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.forge_run(id) on delete cascade,
  step_id uuid references public.forge_run_step(id) on delete set null,
  error_code text not null,
  severity text not null default 'error' check (severity in ('info', 'warn', 'error', 'fatal')),
  is_retryable boolean not null default false,
  error_message text,
  error_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_forge_run_error_run_id on public.forge_run_error (run_id, created_at desc);
create index if not exists idx_forge_run_error_code on public.forge_run_error (error_code, created_at desc);

create table if not exists public.forge_clarification_event (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  run_id uuid references public.forge_run(id) on delete set null,
  escalation_id text not null,
  event_type text not null check (
    event_type in ('created', 'presented', 'resolved', 'applied', 'expired', 'cancelled', 'failed_to_apply')
  ),
  kind text not null,
  prompt_message text,
  required_fields jsonb not null default '[]'::jsonb,
  expected_response jsonb not null default '{}'::jsonb,
  user_response text,
  normalized_patch jsonb not null default '{}'::jsonb,
  parse_confidence numeric(5,2),
  consumed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_forge_clarification_session_id
  on public.forge_clarification_event (session_id, created_at desc);
create index if not exists idx_forge_clarification_escalation_id
  on public.forge_clarification_event (escalation_id, created_at desc);
create index if not exists idx_forge_clarification_event_type
  on public.forge_clarification_event (event_type, created_at desc);

create table if not exists public.forge_constraint_patch_audit (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  run_id uuid references public.forge_run(id) on delete set null,
  source text not null check (source in ('escalation', 'inference', 'manual', 'fallback')),
  patch jsonb not null default '{}'::jsonb,
  normalized_patch jsonb not null default '{}'::jsonb,
  parse_confidence numeric(5,2),
  applied boolean not null default false,
  apply_error_code text,
  apply_error_detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_forge_patch_audit_session_id
  on public.forge_constraint_patch_audit (session_id, created_at desc);
create index if not exists idx_forge_patch_audit_run_id
  on public.forge_constraint_patch_audit (run_id, created_at desc);

alter table public.forge_pending_escalation
  add column if not exists resolved_patch jsonb,
  add column if not exists normalized_patch jsonb,
  add column if not exists parse_confidence numeric(5,2),
  add column if not exists applied_at timestamptz,
  add column if not exists apply_error_code text,
  add column if not exists apply_error_detail jsonb;

create index if not exists idx_forge_pending_escalation_session_status
  on public.forge_pending_escalation (session_id, status, created_at desc);

insert into public.forge_clarification_event (
  session_id,
  escalation_id,
  event_type,
  kind,
  prompt_message,
  required_fields,
  expected_response,
  normalized_patch,
  parse_confidence,
  consumed,
  created_at,
  updated_at
)
select
  fpe.session_id,
  fpe.escalation_id,
  'created' as event_type,
  coalesce(fpe.payload->>'kind', 'UNKNOWN') as kind,
  fpe.payload->'prompt'->>'message' as prompt_message,
  coalesce(fpe.payload->'prompt'->'requiredFields', '[]'::jsonb) as required_fields,
  coalesce(fpe.payload->'expectedResponse', '{}'::jsonb) as expected_response,
  coalesce(fpe.normalized_patch, '{}'::jsonb) as normalized_patch,
  fpe.parse_confidence,
  false as consumed,
  fpe.created_at,
  fpe.updated_at
from public.forge_pending_escalation fpe
where not exists (
  select 1
  from public.forge_clarification_event fce
  where fce.escalation_id = fpe.escalation_id
    and fce.event_type = 'created'
);

insert into public.forge_clarification_event (
  session_id,
  escalation_id,
  event_type,
  kind,
  prompt_message,
  required_fields,
  expected_response,
  normalized_patch,
  parse_confidence,
  consumed,
  created_at,
  updated_at
)
select
  fpe.session_id,
  fpe.escalation_id,
  case when fpe.status = 'RESOLVED' then 'resolved' else 'presented' end as event_type,
  coalesce(fpe.payload->>'kind', 'UNKNOWN') as kind,
  fpe.payload->'prompt'->>'message' as prompt_message,
  coalesce(fpe.payload->'prompt'->'requiredFields', '[]'::jsonb) as required_fields,
  coalesce(fpe.payload->'expectedResponse', '{}'::jsonb) as expected_response,
  coalesce(fpe.resolved_patch, fpe.normalized_patch, '{}'::jsonb) as normalized_patch,
  fpe.parse_confidence,
  (fpe.status = 'RESOLVED') as consumed,
  fpe.updated_at,
  fpe.updated_at
from public.forge_pending_escalation fpe
where not exists (
  select 1
  from public.forge_clarification_event fce
  where fce.escalation_id = fpe.escalation_id
    and fce.event_type = case when fpe.status = 'RESOLVED' then 'resolved' else 'presented' end
);

drop trigger if exists trg_forge_run_updated_at on public.forge_run;
create trigger trg_forge_run_updated_at
before update on public.forge_run
for each row execute function public.set_updated_at();

drop trigger if exists trg_forge_clarification_event_updated_at on public.forge_clarification_event;
create trigger trg_forge_clarification_event_updated_at
before update on public.forge_clarification_event
for each row execute function public.set_updated_at();
