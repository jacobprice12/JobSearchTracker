# Forge v3 Reliability Hardening Checklist

This plan preserves existing node roles (`intent`, `clarification`, `retrieval`, `generation`, `validation`) and replaces orchestration, contracts, and failure handling around them.

## Success Criteria

- Clarification-resolved sessions no longer fail due to missing/ambiguous field mapping.
- Validator retry exhaustion never returns a dead-end message.
- Every run is traceable by `run_id` with per-step attempts and reason codes.
- User replies to active escalations are always bound to the escalation context first.
- Regression fixtures from known failures pass end-to-end.

## Phase 1: Contract Canonicalization

## Scope
- Introduce one canonical constraint contract and normalize legacy keys before any node execution.
- Make resolved escalations machine-actionable via `resolvedPatch`.

## Tasks
- Add a normalizer that maps legacy keys to canonical keys:
  - `setSizeTarget`, `set_size_target`, `enum.setSizeTarget` -> `setSizeTarget`
  - `selectionRequired`, `selection_required`, `enum.selectionRequired` -> `selectionRequired`
- Require resolved escalation payload to include:
  - `resolvedPatch`
  - `parseConfidence`
  - `applied` (boolean)
- Persist normalization and apply outcomes in DB audit tables.

## Acceptance
- All resolved `MISSING_CONSTRAINT` events produce an applied canonical patch before generation starts.
- No run reaches generation with unresolved required fields.

## Phase 2: Deterministic Orchestrator

## Scope
- Introduce run state machine around existing nodes.

## Tasks
- Implement run lifecycle statuses:
  - `queued`, `running`, `awaiting_escalation`, `complete`, `failed_recoverable`, `failed_terminal`, `cancelled`
- Add per-step execution records with `attempt`, latency, hashes, and reason codes.
- Add retry budgets per reason code (not generic global retries).

## Acceptance
- Every `/api/forge/run` has 1 `forge_run` row and 1+ `forge_run_step` rows.
- Step attempt counts and failure reasons are queryable per run.

## Phase 3: Validator Failure Routing

## Scope
- Convert validator outcomes to typed reasons with deterministic fallback.

## Tasks
- Validator must emit one of:
  - `SCHEMA_INVALID`
  - `INSUFFICIENT_VERIFIABLE_ITEMS`
  - `CONSTRAINT_CONFLICT`
  - `SOURCE_QUALITY_LOW`
  - `UNKNOWN`
- Route each reason to an explicit next action:
  - Retry same step (bounded)
  - Re-run retrieval with tightened source policy
  - Open targeted clarification with required fields
  - Preserve best candidate draft and request confirmation

## Acceptance
- No terminal user message contains `Validator aborted after repeated failed attempts.`
- Exhausted retries always produce actionable escalation or recoverable outcome.

## Phase 4: Clarification UX and Binding

## Scope
- Prevent context loss after escalation resolution.

## Tasks
- Bind incoming user reply to active escalation before intent reclassification.
- Show `Applied constraints` echo after successful patch apply.
- If parse confidence is low, require one-turn confirmation before generation.

## Acceptance
- Responses like `Yes` resolve correctly when tied to active escalation options.
- Ambiguous replies trigger confirmation, not intent reset.

## Phase 5: Regression Harness

## Scope
- Build fixtures from real failure sessions.

## Seed sessions
- `28e22547-1c99-4312-9f12-f00419c0c10d`
- `1423315b-82c1-49de-870e-d0a4075da3d6`
- `61d9e74d-ca6d-4d58-b213-3a98353b0180`
- `f70d6f59-1b0d-4a2f-95eb-d9ce4af79d1f`
- `6b9aa05a-eb12-4b76-a640-93860ba8a201`

## Deterministic checks
- Clarification field extraction correctness.
- Canonical patch application correctness.
- Post-clarification step routing.
- Validator reason code routing behavior.

## Acceptance
- All seeded fixtures pass with stable run outcomes.

## Operational KPIs (first target)

- Clarification-resolved -> draft-ready conversion: >= 90%
- Validator terminal abort rate: < 1%
- Context-loss escalations (`UNKNOWN_NEEDS_CLARIFICATION` after resolved escalation): < 2%
- Median run latency for non-retrieval-heavy runs: <= baseline + 15%
