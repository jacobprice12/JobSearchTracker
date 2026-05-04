-- Verification script for 20260206_forge_control_plane.sql

select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in (
    'forge_run',
    'forge_run_step',
    'forge_run_error',
    'forge_clarification_event',
    'forge_constraint_patch_audit'
  )
order by table_name;

select column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'forge_pending_escalation'
  and column_name in (
    'resolved_patch',
    'normalized_patch',
    'parse_confidence',
    'applied_at',
    'apply_error_code',
    'apply_error_detail'
  )
order by column_name;

select indexname, indexdef
from pg_indexes
where schemaname = 'public'
  and tablename in (
    'forge_run',
    'forge_run_step',
    'forge_run_error',
    'forge_clarification_event',
    'forge_constraint_patch_audit',
    'forge_pending_escalation'
  )
order by tablename, indexname;

select event_type, count(*)
from public.forge_clarification_event
group by event_type
order by event_type;
