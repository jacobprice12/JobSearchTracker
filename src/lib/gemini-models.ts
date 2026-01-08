export const GEMINI_MODELS = [
  { id: "gemini-3-pro-preview", name: "Gemini 3 Pro", description: "Most powerful (Preview)" },
  { id: "gemini-3-flash-preview", name: "Gemini 3 Flash", description: "Fast + capable (Preview)" },
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", description: "Best price-performance" },
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", description: "Advanced reasoning" },
  { id: "gemini-2.5-flash-lite", name: "Gemini 2.5 Flash Lite", description: "Fastest, budget-friendly" },
  { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash", description: "General purpose" },
] as const;

export type GeminiModelId = (typeof GEMINI_MODELS)[number]["id"];

export const DEFAULT_MODEL: GeminiModelId = "gemini-2.5-flash";
