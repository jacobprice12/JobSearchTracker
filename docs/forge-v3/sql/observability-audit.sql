-- Forge v3 observability and reliability audit queries
-- Run these after deploying control-plane changes.

-- 1) Identity consistency for escalations
select
  count(*) as total_escalations,
  count(*) filter (
    where exists (
      select 1
      from public.forge_session fs
      where fs.workspace_state->'workspace'->>'workspaceId' = fpe.session_id
    )
  ) as matched_workspace_id,
  count(*) filter (
    where exists (
      select 1
      from public.forge_session fs
      where fs.id::text = fpe.session_id
    )
  ) as matched_session_pk
from public.forge_pending_escalation fpe;

-- 2) Run event metadata integrity
with runs as (
  select metadata->>'sessionId' as session_id
  from public.ai_usage_events
  where endpoint = '/api/forge/run'
)
select
  count(*) as total_run_events,
  count(*) filter (
    where exists (
      select 1
      from public.forge_session fs
      where fs.workspace_state->'workspace'->>'workspaceId' = runs.session_id
    )
  ) as matched_workspace_id,
  count(*) filter (
    where not exists (
      select 1
      from public.forge_session fs
      where fs.workspace_state->'workspace'->>'workspaceId' = runs.session_id
    )
  ) as unmatched
from runs;

-- 3) Clarification durability
select
  status,
  payload->>'kind' as kind,
  count(*) as total,
  count(*) filter (where payload->'resolution' is not null) as with_resolution,
  count(*) filter (where payload->'resolution' is null) as without_resolution
from public.forge_pending_escalation
group by 1, 2
order by total desc;

-- 4) Validator dead-end prevalence
select
  count(*) as validator_abort_sessions
from public.forge_session
where workspace_state::text ilike '%Validator aborted after repeated failed attempts.%';

-- 5) Generating session staleness
select
  count(*) as generating_sessions,
  count(*) filter (
    where (workspace_state->'workspace'->'generationState'->>'startedAt')::timestamptz < now() - interval '30 minutes'
  ) as stale_over_30m,
  count(*) filter (
    where (workspace_state->'workspace'->'generationState'->>'startedAt')::timestamptz < now() - interval '24 hours'
  ) as stale_over_24h
from public.forge_session
where workspace_state->'workspace'->'generationState'->>'status' = 'generating';

-- 6) Error sessions with no assistant response
select
  count(*) as error_sessions,
  count(*) filter (
    where jsonb_array_length(coalesce(workspace_state->'workspace'->'chatThread'->'messages', '[]'::jsonb)) = 1
  ) as only_user_message
from public.forge_session
where workspace_state->'workspace'->'generationState'->>'status' = 'error';

