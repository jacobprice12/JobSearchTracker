# Forge v3 Regression Fixtures

Purpose: convert known production failures into deterministic, replayable regression cases.

## Fixture Format

Each fixture should include:

- `fixtureId`
- `workspaceId`
- `initialUserMessage`
- `existingDraft` (if any)
- `pendingEscalation` (if any)
- `userFollowUp`
- `expectedTransitions` (ordered)
- `expectedUserFacingOutcome`
- `assertions`

## Seed Fixtures

## F-001 Clarification Resolved But Validator Dead-End

- `workspaceId`: `28e22547-1c99-4312-9f12-f00419c0c10d`
- `initialUserMessage`: list question on longest-running TV shows by episode count.
- `userFollowUp`: `Name 3 of the top 10 longest running TV shows by episode count`
- `expectedTransitions`:
  - `running -> awaiting_escalation -> running -> complete`
- `expectedUserFacingOutcome`:
  - non-empty draft output OR targeted actionable clarification.
  - must not emit `Validator aborted after repeated failed attempts.`
- `assertions`:
  - resolved clarification has persisted canonical patch.
  - `selectionRequired <= setSizeTarget`.

## F-002 Repeated MISSING_CONSTRAINT Loop

- `workspaceId`: `05542a6a-5a2f-43a9-bf90-509fff68e0f4`
- `expectedTransitions`:
  - no more than 2 consecutive `MISSING_CONSTRAINT` escalations without narrowing prompt scope.
- `expectedUserFacingOutcome`:
  - second clarification must include explicit constrained options.

## F-003 Source Request Chaining

- `workspaceId`: `f6327343-9191-4792-a640-ea7f831e3bb0`
- `expectedTransitions`:
  - repeated `SOURCE_REQUEST` must converge or exit with a recoverable state.
- `assertions`:
  - max 2 sequential `SOURCE_REQUEST` escalations before fallback option.

## F-004 Pending Clarification Durability

- `workspaceId`: `61d9e74d-ca6d-4d58-b213-3a98353b0180`
- `expectedTransitions`:
  - `awaiting_escalation` remains stable across reload.
- `assertions`:
  - pending escalation id in workspace state matches DB row.

## F-005 Intent Disambiguation Followed by Pending Loop

- `workspaceId`: `f70d6f59-1b0d-4a2f-95eb-d9ce4af79d1f`
- `expectedTransitions`:
  - `DISAMBIGUATE_INTENT` resolution should reduce ambiguity entropy (no identical repeated prompts).
- `assertions`:
  - next clarification prompt differs in required fields or option set.

## CI Gate Conditions

A fixture run fails CI if any of the following occur:

- terminal dead-end message appears
- run ends with unresolved required canonical constraints
- stale status remains `generating` past TTL
- no assistant response is emitted for a recoverable error

