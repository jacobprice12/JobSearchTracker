/*
  Canonical interfaces for Forge v3 orchestration while preserving existing node roles.
  Nodes remain: intent, clarification, retrieval, generation, validation.
*/

export type NodeName =
  | "intent"
  | "clarification"
  | "retrieval"
  | "generation"
  | "validation"
  | "commit";

export type RunStatus =
  | "queued"
  | "running"
  | "awaiting_escalation"
  | "complete"
  | "failed_recoverable"
  | "failed_terminal"
  | "cancelled";

export type StepStatus = "queued" | "running" | "succeeded" | "failed" | "skipped";

export type ValidatorReasonCode =
  | "SCHEMA_INVALID"
  | "INSUFFICIENT_VERIFIABLE_ITEMS"
  | "CONSTRAINT_CONFLICT"
  | "SOURCE_QUALITY_LOW"
  | "UNKNOWN";

export interface CanonicalEnumerationConstraint {
  setSizeTarget?: number;
  selectionRequired?: number;
  scopeRegion?: string;
  scopeGenre?: string;
  timeframe?: string;
}

export interface ClarificationRequiredField {
  fieldId: string;
  expectedType: "NUMBER" | "TEXT" | "BOOLEAN";
  description: string;
  canonicalKey?: keyof CanonicalEnumerationConstraint | string;
}

export interface ClarificationPrompt {
  escalationId: string;
  kind: "MISSING_CONSTRAINT" | "DISAMBIGUATE_INTENT" | "SOURCE_REQUEST";
  message: string;
  requiredFields: ClarificationRequiredField[];
  options?: Array<{
    optionId: string;
    label: string;
    value: string;
    mapsToIntent?: string;
  }>;
  allowFreeText: boolean;
}

export interface ClarificationResolution {
  escalationId: string;
  userResponseRaw: string;
  resolvedPatch: Partial<CanonicalEnumerationConstraint>;
  parseConfidence: number; // 0.00 - 1.00
  unresolvedFields: string[];
  applied: boolean;
  applyErrorCode?: string;
  applyErrorDetail?: Record<string, unknown>;
}

export interface RetryBudget {
  intent: number;
  clarification: number;
  retrieval: number;
  generation: number;
  validation: number;
  byReason: Partial<Record<ValidatorReasonCode, number>>;
}

export interface RunContext {
  runId: string;
  sessionId: string;
  organizationId?: string;
  userId?: string;
  requestedIntent: string;
  resolvedIntent?: string;
  constraints: CanonicalEnumerationConstraint;
  activeEscalationId?: string;
  retryBudget: RetryBudget;
  sourcePolicy: {
    minSourceQuality?: number;
    minDistinctSources?: number;
    allowUserProvidedSourcesOnly?: boolean;
  };
  previousFailures: Array<{
    step: NodeName;
    reasonCode: string;
    at: string;
  }>;
}

export interface StepResultBase {
  step: NodeName;
  status: StepStatus;
  attempt: number;
  latencyMs?: number;
  inputHash?: string;
  outputHash?: string;
}

export interface IntentStepResult extends StepResultBase {
  step: "intent";
  resolvedIntent?: string;
}

export interface ClarificationStepResult extends StepResultBase {
  step: "clarification";
  prompt?: ClarificationPrompt;
  resolution?: ClarificationResolution;
}

export interface RetrievalStepResult extends StepResultBase {
  step: "retrieval";
  sourceCount?: number;
  sourceQuality?: number;
}

export interface GenerationStepResult extends StepResultBase {
  step: "generation";
  candidateArtifact?: Record<string, unknown>;
}

export interface ValidationStepResult extends StepResultBase {
  step: "validation";
  valid?: boolean;
  reasonCode?: ValidatorReasonCode;
  reasonDetail?: string;
}

export type StepResult =
  | IntentStepResult
  | ClarificationStepResult
  | RetrievalStepResult
  | GenerationStepResult
  | ValidationStepResult;

export interface RunRecord {
  id: string;
  sessionId: string;
  organizationId?: string;
  userId?: string;
  requestedIntent: string;
  resolvedIntent?: string;
  status: RunStatus;
  failureCode?: string;
  failureDetail?: Record<string, unknown>;
  contextSnapshot: RunContext;
  startedAt?: string;
  endedAt?: string;
  createdAt: string;
  updatedAt: string;
}
