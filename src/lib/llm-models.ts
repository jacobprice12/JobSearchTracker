export type LLMProvider = "gemini" | "openai";

export interface LLMModel {
  /** Internal id, prefixed by provider (e.g. "openai:gpt-4o"). */
  id: string;
  /** Underlying model name passed to the provider SDK. */
  modelName: string;
  /** Display label shown in the UI (no provider prefix). */
  label: string;
  /** Short marketing-style description. */
  description: string;
  provider: LLMProvider;
  /** True if this model supports a JSON-output mode. All listed models do today. */
  supportsJson: boolean;
}

export const LLM_MODELS = [
  // Gemini — current generation (3.x)
  {
    id: "gemini:gemini-3.1-pro-preview",
    modelName: "gemini-3.1-pro-preview",
    label: "Gemini 3.1 Pro",
    description: "Most powerful (Preview — frequent 503s)",
    provider: "gemini",
    supportsJson: true,
  },
  {
    // Note: API identifier still carries the `-preview` suffix even though
    // Google has promoted Gemini 3 Flash to GA. Display label drops it.
    id: "gemini:gemini-3-flash",
    modelName: "gemini-3-flash-preview",
    label: "Gemini 3 Flash",
    description: "Fast + capable (GA, recommended default)",
    provider: "gemini",
    supportsJson: true,
  },
  {
    id: "gemini:gemini-3.1-flash-lite-preview",
    modelName: "gemini-3.1-flash-lite-preview",
    label: "Gemini 3.1 Flash Lite",
    description: "Fast + efficient (Preview)",
    provider: "gemini",
    supportsJson: true,
  },
  // Gemini — 2.5 family (deprecating June/July 2026)
  {
    id: "gemini:gemini-2.5-pro",
    modelName: "gemini-2.5-pro",
    label: "Gemini 2.5 Pro",
    description: "Advanced reasoning (deprecates 2026-06-17)",
    provider: "gemini",
    supportsJson: true,
  },
  {
    id: "gemini:gemini-2.5-flash",
    modelName: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    description: "Best price-performance (deprecates 2026-06-17)",
    provider: "gemini",
    supportsJson: true,
  },
  {
    id: "gemini:gemini-2.5-flash-lite",
    modelName: "gemini-2.5-flash-lite",
    label: "Gemini 2.5 Flash Lite",
    description: "Fastest, budget-friendly (deprecates 2026-07-22)",
    provider: "gemini",
    supportsJson: true,
  },
  // OpenAI
  {
    id: "openai:gpt-5",
    modelName: "gpt-5",
    label: "GPT-5",
    description: "Most capable",
    provider: "openai",
    supportsJson: true,
  },
  {
    id: "openai:gpt-5-mini",
    modelName: "gpt-5-mini",
    label: "GPT-5 Mini",
    description: "Fast + capable",
    provider: "openai",
    supportsJson: true,
  },
  {
    id: "openai:gpt-4.1",
    modelName: "gpt-4.1",
    label: "GPT-4.1",
    description: "Strong reasoning",
    provider: "openai",
    supportsJson: true,
  },
  {
    id: "openai:gpt-4.1-mini",
    modelName: "gpt-4.1-mini",
    label: "GPT-4.1 Mini",
    description: "Balanced cost/quality",
    provider: "openai",
    supportsJson: true,
  },
  {
    id: "openai:gpt-4o",
    modelName: "gpt-4o",
    label: "GPT-4o",
    description: "Multimodal flagship",
    provider: "openai",
    supportsJson: true,
  },
  {
    id: "openai:gpt-4o-mini",
    modelName: "gpt-4o-mini",
    label: "GPT-4o Mini",
    description: "Cheap and fast",
    provider: "openai",
    supportsJson: true,
  },
] as const satisfies readonly LLMModel[];

export type LLMModelId = (typeof LLM_MODELS)[number]["id"];

export const DEFAULT_MODEL_ID: LLMModelId = "gemini:gemini-3-flash";

/**
 * Ordered chain used as automatic fallbacks when the requested model returns a
 * transient error (503, 429, network). Mixes providers so a Gemini-wide outage
 * doesn't take the app down. Ordering rationale:
 *   1. Gemini 3 Flash — GA, current-gen capacity pool
 *   2. GPT-4.1 Mini   — cross-provider safety net
 *   3. Gemini 2.5 Flash Lite — last-resort Gemini option until 2026-07-22 shutdown
 */
export const FALLBACK_CHAIN: readonly LLMModelId[] = [
  "gemini:gemini-3-flash",
  "openai:gpt-4.1-mini",
  "gemini:gemini-2.5-flash-lite",
] as const;

export const PROVIDER_LABELS: Record<LLMProvider, string> = {
  gemini: "Gemini",
  openai: "OpenAI",
};

export function getModelById(id: string): LLMModel | undefined {
  return LLM_MODELS.find((m) => m.id === id);
}

export function getProviderFromId(id: string): LLMProvider | null {
  const colon = id.indexOf(":");
  if (colon === -1) return null;
  const prefix = id.slice(0, colon);
  if (prefix === "gemini" || prefix === "openai") return prefix;
  return null;
}

export function getModelsByProvider(): Record<LLMProvider, LLMModel[]> {
  return {
    gemini: LLM_MODELS.filter((m) => m.provider === "gemini"),
    openai: LLM_MODELS.filter((m) => m.provider === "openai"),
  };
}

/**
 * Resolve any stored value to a valid model id. Accepts:
 * - new prefixed ids ("gemini:gemini-3-flash")
 * - legacy bare model names ("gemini-3-flash") for back-compat with localStorage
 * - retired model names (e.g. "gemini-3-flash-preview") which now map to their GA replacement
 * Falls back to DEFAULT_MODEL_ID if unrecognized.
 */
const LEGACY_ID_REMAP: Record<string, LLMModelId> = {
  // gemini-3-flash-preview was promoted to GA as gemini-3-flash
  "gemini:gemini-3-flash-preview": "gemini:gemini-3-flash",
  "gemini-3-flash-preview": "gemini:gemini-3-flash",
};

export function resolveModelId(value: string | null | undefined): LLMModelId {
  if (!value) return DEFAULT_MODEL_ID;
  const remapped = LEGACY_ID_REMAP[value];
  if (remapped) return remapped;
  const direct = LLM_MODELS.find((m) => m.id === value);
  if (direct) return direct.id;
  const byModelName = LLM_MODELS.find((m) => m.modelName === value);
  if (byModelName) return byModelName.id;
  return DEFAULT_MODEL_ID;
}
