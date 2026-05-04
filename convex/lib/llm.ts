import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import {
  DEFAULT_MODEL_ID,
  FALLBACK_CHAIN,
  getModelById,
  resolveModelId,
  type LLMModelId,
  type LLMProvider,
} from "../../src/lib/llm-models";

export type ContentPart =
  | { type: "text"; text: string }
  | { type: "pdf"; base64: string };

export interface GenerateOptions {
  /** Prefixed model id (e.g. "openai:gpt-4o"). Falls back to default if missing/invalid. */
  modelId?: string;
  /** Convenience: a single text prompt. Either this or `parts` must be provided. */
  prompt?: string;
  /** Multi-part input (text + inline PDF). Currently PDF parts are Gemini-only. */
  parts?: ContentPart[];
  /** Hint to request JSON output. The caller is still responsible for parsing. */
  json?: boolean;
  /** Enable Google Search grounding (Gemini only — silently ignored for OpenAI). */
  enableGoogleSearch?: boolean;
}

export interface GenerateResult {
  text: string;
  modelUsed: string;
  provider: LLMProvider;
}

const PER_CALL_TIMEOUT_MS = 60_000;
const RETRY_BASE_MS = 800;
const RETRIES_PER_MODEL = 2; // initial attempt + this many retries

function getGeminiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY environment variable is not set");
  return apiKey;
}

function getOpenAIKey(): string {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY environment variable is not set");
  return apiKey;
}

async function generateGemini(
  modelName: string,
  opts: GenerateOptions,
  signal: AbortSignal
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: getGeminiKey() });

  const contents =
    opts.parts && opts.parts.length > 0
      ? opts.parts.map((p) =>
          p.type === "text"
            ? { text: p.text }
            : { inlineData: { mimeType: "application/pdf", data: p.base64 } }
        )
      : opts.prompt ?? "";

  const response = await ai.models.generateContent({
    model: modelName,
    contents,
    config: {
      ...(opts.json ? { responseMimeType: "application/json" } : {}),
      ...(opts.enableGoogleSearch ? { tools: [{ googleSearch: {} }] } : {}),
      abortSignal: signal,
    },
  });

  return response.text ?? "";
}

async function generateOpenAI(
  modelName: string,
  opts: GenerateOptions,
  signal: AbortSignal
): Promise<string> {
  if (opts.parts && opts.parts.some((p) => p.type === "pdf")) {
    throw new Error(
      "OpenAI provider does not support PDF inputs in this app yet. Select a Gemini model for PDF extraction."
    );
  }

  const client = new OpenAI({ apiKey: getOpenAIKey() });

  const promptText =
    opts.prompt ??
    (opts.parts ?? [])
      .filter((p): p is { type: "text"; text: string } => p.type === "text")
      .map((p) => p.text)
      .join("\n\n");

  const completion = await client.chat.completions.create(
    {
      model: modelName,
      messages: [{ role: "user", content: promptText }],
      ...(opts.json ? { response_format: { type: "json_object" } } : {}),
    },
    { signal }
  );

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("OpenAI returned an empty response");
  return content;
}

/**
 * Heuristic: is this error likely to succeed on retry (same model) or on a
 * different model in the fallback chain? Covers Google's 503 "high demand"
 * errors, generic 5xx, rate limits, and transient network issues.
 */
function isTransientError(err: unknown): boolean {
  const msg = String((err as Error)?.message ?? err);
  if (/\b(429|500|502|503|504)\b/.test(msg)) return true;
  if (/high demand|overloaded|unavailable|service unavailable|model is overloaded/i.test(msg))
    return true;
  if (/ECONNRESET|ETIMEDOUT|ENETUNREACH|EAI_AGAIN|fetch failed|socket hang up/i.test(msg))
    return true;
  if (/timeout|timed out/i.test(msg)) return true;
  return false;
}

async function callWithTimeout(
  fn: (signal: AbortSignal) => Promise<string>,
  timeoutMs: number
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new Error(`LLM call timed out after ${timeoutMs}ms`)),
    timeoutMs
  );
  try {
    return await fn(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

async function withRetry(
  fn: () => Promise<string>,
  tries: number
): Promise<string> {
  let lastErr: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (!isTransientError(err) || i === tries - 1) throw err;
      const jitter = Math.random() * 400;
      const wait = RETRY_BASE_MS * 2 ** i + jitter; // 800, 1600, 3200ms (+jitter)
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw lastErr;
}

/**
 * Build the model chain for a single generateContent call. The user-requested
 * model is always tried first; the global FALLBACK_CHAIN is appended (deduped),
 * and OpenAI entries are skipped when the request includes PDF parts since
 * this app's OpenAI path doesn't accept PDFs.
 */
function buildChain(requested: LLMModelId, hasPdf: boolean): LLMModelId[] {
  const seen = new Set<LLMModelId>();
  const chain: LLMModelId[] = [];
  for (const id of [requested, ...FALLBACK_CHAIN]) {
    if (seen.has(id)) continue;
    const m = getModelById(id);
    if (!m) continue;
    if (hasPdf && m.provider !== "gemini") continue;
    seen.add(id);
    chain.push(id);
  }
  return chain;
}

export async function generateContent(
  opts: GenerateOptions
): Promise<GenerateResult> {
  const requested = resolveModelId(opts.modelId ?? DEFAULT_MODEL_ID);
  const hasPdf = !!opts.parts?.some((p) => p.type === "pdf");
  const chain = buildChain(requested, hasPdf);

  let lastErr: unknown;
  for (let i = 0; i < chain.length; i++) {
    const id = chain[i];
    const model = getModelById(id);
    if (!model) continue;

    try {
      const text = await withRetry(
        () =>
          callWithTimeout(
            (signal) =>
              model.provider === "gemini"
                ? generateGemini(model.modelName, opts, signal)
                : generateOpenAI(model.modelName, opts, signal),
            PER_CALL_TIMEOUT_MS
          ),
        RETRIES_PER_MODEL + 1
      );

      if (i > 0) {
        console.warn(
          `[llm] requested ${requested} failed; succeeded with fallback ${id} at chain position ${i}`
        );
      }
      return { text, modelUsed: model.modelName, provider: model.provider };
    } catch (err) {
      lastErr = err;
      if (!isTransientError(err)) throw err;
      console.warn(
        `[llm] ${id} failed transiently after ${RETRIES_PER_MODEL + 1} attempts; trying next in chain`,
        err
      );
    }
  }

  throw lastErr ?? new Error("All models in fallback chain failed");
}

// === JSON parsing helpers (shared by every action) ===

/** Strategy 1: extract a JSON code-block. */
function extractJsonFromCodeBlock(text: string): string | null {
  const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  return match ? match[1].trim() : null;
}

/** Strategy 2: find balanced braces. */
function extractBalancedJson(text: string): string | null {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") depth--;
    if (depth === 0) return text.slice(start, i + 1);
  }
  return null;
}

/** Strategy 3: greedy match. */
function extractGreedyJson(text: string): string | null {
  const match = text.match(/\{[\s\S]*\}/);
  return match ? match[0] : null;
}

/** Strategy 4: minor repairs (trailing commas, single quotes, unquoted keys). */
function repairJson(text: string): string {
  return text
    .replace(/,(\s*[}\]])/g, "$1")
    .replace(/(\{|,)\s*([a-zA-Z_]\w*)\s*:/g, '$1"$2":')
    .replace(/'([^'\\]*(\\.[^'\\]*)*)'/g, '"$1"');
}

/**
 * Robust JSON extraction shared across all LLM features. Handles:
 * - Plain JSON (e.g. OpenAI json_object mode, Gemini JSON mime)
 * - JSON wrapped in ```json fences
 * - JSON embedded inside prose
 * - Common formatting issues (trailing commas, single quotes)
 */
export function extractJson<T = unknown>(text: string): T {
  // Fast path: response is already valid JSON
  const trimmed = text.trim();
  if (trimmed.startsWith("{")) {
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      // fall through to recovery strategies
    }
  }

  const strategies = [extractJsonFromCodeBlock, extractBalancedJson, extractGreedyJson];
  for (const strategy of strategies) {
    const extracted = strategy(text);
    if (!extracted) continue;
    try {
      return JSON.parse(extracted) as T;
    } catch {
      try {
        return JSON.parse(repairJson(extracted)) as T;
      } catch {
        continue;
      }
    }
  }

  throw new Error("No valid JSON found in response");
}
