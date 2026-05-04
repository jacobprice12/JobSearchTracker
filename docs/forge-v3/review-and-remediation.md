# Forge v3 Architecture Review and Remediation Plan

Date: 2026-02-06
Scope: Review against `$agentic-pipelines` guidance while preserving existing node roles (`intent`, `clarification`, `retrieval`, `generation`, `validation`).

## 1. Executive Summary

Forge v3 is functionally close but structurally fragile in four places:

1. Identity contracts are inconsistent across control-plane tables and telemetry.
2. Clarification resolution is not persisted as machine-actionable state.
3. Validator failures terminate UX instead of routing to recovery paths.
4. Long-running/stuck sessions have no watchdog or graceful timeout behavior.

These are architecture issues around orchestration and state contracts, not node-role issues. The existing node roles can stay unchanged.

## 2. Evidence Snapshot (From Production Data)

All figures below come from current `public.forge_session`, `public.forge_pending_escalation`, and `public.ai_usage_events`:

- `forge_pending_escalation` rows: 20.
- Escalations joinable to `forge_session.id`: 0/20.
- Escalations joinable to `forge_session.workspace_state.workspace.workspaceId`: 20/20.
- `/api/forge/run` events in `ai_usage_events`: 59.
- Run events with `metadata.sessionId` matching a known workspace ID: 35/59.
- Run events with unmatched `metadata.sessionId`: 24/59.
- Unmatched `metadata.sessionId` value is one UUID used 24 times, indicating instrumentation drift.
- Sessions ending with `"Validator aborted after repeated failed attempts."`: 4.
- Resolved escalations (`status='RESOLVED'`): 13.
- Resolved escalations with non-null `payload.resolution`: 0/13.
- Sessions currently `generationState.status='generating'`: 5.
- Generating sessions older than 24 hours: 5/5.
- Sessions currently `generationState.status='error'`: 6.
- Error sessions with only one user message and no assistant response: 4/6.

### Case Study: Thread `28e22547-1c99-4312-9f12-f00419c0c10d`

Timeline on 2026-02-05 (UTC):

- 23:41:19 user asks for list question.
- 23:41:28 escalation `99984c93-...` created (`MISSING_CONSTRAINT`).
- 23:42:03 user replies with option text.
- 23:42:04 escalation marked `RESOLVED`.
- 23:44:04 assistant emits terminal message: `Validator aborted after repeated failed attempts.`

Observed anomaly in escalation payload:

- `expectedType = NUMBER`
- option `value` fields are non-numeric text strings
- required fields are numeric (`enum.setSizeTarget`, `enum.selectionRequired`)
- `payload.resolution` is null despite `status='RESOLVED'`

This is a concrete contract mismatch between clarification UX output and downstream patch-apply expectations.

## 3. Findings (Ranked)

### F1 (P0): Identity/Context Contract Drift

Symptoms:

- `session_id` in `forge_pending_escalation` is actually workspace ID, not `forge_session.id`.
- `ai_usage_events.metadata.sessionId` is inconsistent (workspace ID in 35 events; incorrect ID in 24 events).

Impact:

- Broken joins and observability.
- Hard to trace causality by run.
- Increased risk that follow-up messages bind to wrong context in edge cases.

### F2 (P0): Clarification Resolution Is Not Durable State

Symptoms:

- All resolved escalations have null `payload.resolution`.
- No canonical persisted `resolvedPatch` + parse confidence + apply status.

Impact:

- Recovery depends on implicit transient behavior.
- Downstream validator/generation can run without guaranteed canonical constraints.

### F3 (P0): Validator Terminal Dead-End

Symptoms:

- At least 4 sessions end with dead-end validator message.
- No fallback artifact or actionable escalation when retries exhaust.

Impact:

- Immediate UX failure.
- User trust drop after successful clarification.

### F4 (P1): Missing Watchdog for Stuck Runs

Symptoms:

- 5 sessions stuck in `generating` for >24h.
- No timeout transition to `failed_recoverable` and no user-visible recovery guidance.

Impact:

- Silent hangs.
- Unbounded operational uncertainty.

### F5 (P1): Error UX Is Inconsistent

Symptoms:

- 4 of 6 error sessions have only user message and no assistant response.

Impact:

- Perceived system outage.
- No path for user self-recovery.

## 4. Target Architecture (Roles Preserved)

Keep node roles exactly as-is. Add a deterministic control-plane wrapper around them.

## 4.1 Orchestration Envelope

- Add `run_id` per `/api/forge/run` request.
- Persist explicit run lifecycle:
  - `queued`
  - `running`
  - `awaiting_escalation`
  - `complete`
  - `failed_recoverable`
  - `failed_terminal`
  - `cancelled`
- Persist per-step attempts (`forge_run_step`) with reason codes and hashes.

See: `docs/forge-v3/contracts.ts`, `docs/forge-v3/migrations/20260206_forge_control_plane.sql`.

## 4.2 Clarification Binding Contract

Before intent classification on any user follow-up:

1. Check for active escalation bound to workspace.
2. Attempt deterministic option match first (`optionId` or exact option `value`).
3. Only then attempt free-text parse.
4. Produce required persisted fields:
   - `resolved_patch`
   - `normalized_patch`
   - `parse_confidence`
   - `applied_at` or `apply_error_code`
5. Show user confirmation echo: `Applied constraints: ...`.

## 4.3 Canonical Constraint Layer

Normalize any legacy keys before generation:

- `enum.setSizeTarget`, `set_size_target`, etc. -> `setSizeTarget`
- `enum.selectionRequired`, `selection_required`, etc. -> `selectionRequired`

Reject progression to generation when required canonical fields are missing.

## 4.4 Validator Routing (No Dead Ends)

Replace generic terminal behavior with typed routes:

- `SCHEMA_INVALID` -> bounded regeneration with stricter schema repair prompt.
- `INSUFFICIENT_VERIFIABLE_ITEMS` -> targeted clarification lowering set size or tightening scope.
- `CONSTRAINT_CONFLICT` -> clarification to reconcile explicit conflict.
- `SOURCE_QUALITY_LOW` -> retrieval rerun with source policy tightening.
- `UNKNOWN` -> one controlled retry, then escalation.

Hard rule: exhausted retries must return actionable next step, never terminal dead-end text.

## 4.5 Run Watchdog

- If step exceeds TTL (e.g., 120s non-retrieval, 240s retrieval-heavy):
  - mark step failed with reason `TIMEOUT`
  - transition run to `failed_recoverable`
  - send assistant message with next action
- Periodic sweeper marks stale `generating` sessions as recoverable failures and injects user guidance.

## 5. UX Remediation Spec

## 5.1 Clarification UX

- Always ask one compact question with explicit options and free-text fallback.
- Never request two numeric fields without a templated combined option.
- When parse confidence < threshold (e.g., 0.75), ask one-turn confirmation.

Success response:

- `Applied constraints: Top 10 list, player must name 3. Continuing.`

## 5.2 Failure UX

Disallow opaque messages like:

- `Validator aborted after repeated failed attempts.`

Replace with reason-aware prompts:

- `I couldn’t verify enough reliable items for top 10. I can proceed with top 5 or narrow to US-only. Which do you want?`

## 5.3 Stuck-Run UX

When watchdog fires:

- `This run took longer than expected and was safely stopped. I can retry with stricter source filters or ask one quick clarification.`

## 6. Deterministic Test and Eval Plan

Seed regressions from known IDs:

- `28e22547-1c99-4312-9f12-f00419c0c10d`
- `1423315b-82c1-49de-870e-d0a4075da3d6`
- `61d9e74d-ca6d-4d58-b213-3a98353b0180`
- `f70d6f59-1b0d-4a2f-95eb-d9ce4af79d1f`
- `6b9aa05a-eb12-4b76-a640-93860ba8a201`

Required deterministic assertions:

- Clarification resolution always writes `resolved_patch` + `parse_confidence`.
- Any resolved escalation maps to canonical constraints before generation.
- Retry exhaustion never emits dead-end terminal text.
- Stale `generating` sessions are auto-demoted to recoverable state.
- Identity fields (`workspace_id`, `forge_session_id`, `run_id`) are all present and consistent.

## 7. Implementation Sequence

### Phase A (Immediate)

- Apply control-plane migration.
- Add constraint normalizer + clarification binder.
- Introduce validator reason codes + routing table.

### Phase B (Hardening)

- Add watchdog sweeper for stale generating sessions.
- Add assistant fallback copy for recoverable failures.
- Enforce run/step trace writes for every request.

### Phase C (Quality)

- Add seeded fixture regression harness.
- Publish operational dashboard queries and alert thresholds.

## 8. KPI Targets

- Clarification-resolved -> draft-ready >= 90%.
- Validator terminal dead-end rate < 1%.
- Context-loss after resolved escalation < 2%.
- Stale generating sessions older than 30m = 0.
- Assistant silence on error sessions = 0.

## 9. What Is Already Prepared in This Repo

- Contract spec: `docs/forge-v3/contracts.ts`
- Migration draft: `docs/forge-v3/migrations/20260206_forge_control_plane.sql`
- Migration verification queries: `docs/forge-v3/migrations/verify_20260206_forge_control_plane.sql`
- Delivery checklist: `docs/forge-v3/implementation-checklist.md`

