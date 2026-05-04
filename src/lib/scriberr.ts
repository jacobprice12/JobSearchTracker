export const SCRIBERR_BASE_URL =
  process.env.SCRIBERR_BASE_URL ?? "http://localhost:8080";

export const SCRIBERR_UI_URL =
  process.env.NEXT_PUBLIC_SCRIBERR_UI_URL ?? SCRIBERR_BASE_URL;

export const SCRIBERR_HEALTH_PATH =
  process.env.SCRIBERR_HEALTH_PATH ?? "/api/v1/health";

export const SCRIBERR_RECORDINGS_PATH =
  process.env.SCRIBERR_RECORDINGS_PATH ?? "/api/v1/transcription/list";

export const SCRIBERR_TRANSCRIPT_PATH_TEMPLATE =
  process.env.SCRIBERR_TRANSCRIPT_PATH_TEMPLATE ??
  "/api/v1/transcription/{id}/transcript";

const SCRIBERR_JWT = process.env.SCRIBERR_JWT ?? "";

export function buildScriberrUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const base = SCRIBERR_BASE_URL.replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

export async function scriberrFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (SCRIBERR_JWT) {
    headers.set("Authorization", `Bearer ${SCRIBERR_JWT}`);
    headers.set("x-api-key", SCRIBERR_JWT);
  }

  const url = buildScriberrUrl(path);
  return fetch(url, { ...init, headers, cache: "no-store" });
}

export function buildTranscriptPath(id: string): string {
  return SCRIBERR_TRANSCRIPT_PATH_TEMPLATE.replace("{id}", encodeURIComponent(id));
}
