import { NextRequest, NextResponse } from "next/server";
import { SCRIBERR_RECORDINGS_PATH, scriberrFetch } from "@/lib/scriberr";

type NormalizedRecording = {
  id: string;
  title: string | null;
  status: string | null;
  createdAt: number | null;
  transcript?: string | null;
  raw: unknown;
};

function asArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const jobs = (payload as { jobs?: unknown }).jobs;
    const data = (payload as { data?: unknown }).data;
    const recordings = (payload as { recordings?: unknown }).recordings;
    const results = (payload as { results?: unknown }).results;
    if (Array.isArray(jobs)) return jobs;
    if (Array.isArray(data)) return data;
    if (Array.isArray(recordings)) return recordings;
    if (Array.isArray(results)) return results;
  }
  return [];
}

function normalizeRecording(input: unknown): NormalizedRecording | null {
  if (!input || typeof input !== "object") return null;
  const item = input as Record<string, unknown>;

  const id =
    item.id ||
    item._id ||
    item.recordingId ||
    item.recording_id ||
    item.transcriptionId ||
    item.transcription_id ||
    item.uuid;
  if (!id) return null;

  const title =
    item.title ||
    item.name ||
    item.recording_name ||
    item.recordingTitle ||
    null;

  const status = item.status || item.state || item.processingStatus || null;
  const createdAtRaw =
    item.createdAt ||
    item.created_at ||
    item.timestamp ||
    item.created ||
    null;
  let createdAt: number | null = null;
  if (typeof createdAtRaw === "number") {
    createdAt = createdAtRaw;
  } else if (typeof createdAtRaw === "string") {
    const parsed = Date.parse(createdAtRaw);
    if (!Number.isNaN(parsed)) {
      createdAt = parsed;
    }
  }
  const transcript =
    item.transcript || item.text || item.content || item.transcription || null;

  return {
    id: String(id),
    title: title ? String(title) : null,
    status: status ? String(status) : null,
    createdAt: createdAt ? Number(createdAt) : null,
    transcript: transcript ? String(transcript) : null,
    raw: item,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const titleCode = searchParams.get("titleCode")?.trim() ?? "";

  try {
    const response = await scriberrFetch(SCRIBERR_RECORDINGS_PATH);
    const text = await response.text();
    let payload: unknown = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = text || null;
    }

    const items = asArray(payload);
    const normalized = items
      .map(normalizeRecording)
      .filter((item): item is NormalizedRecording => item !== null);

    const filtered = titleCode
      ? normalized.filter((item) => (item.title ?? "").includes(titleCode))
      : normalized;

    return NextResponse.json({
      ok: response.ok,
      status: response.status,
      recordings: filtered,
      total: normalized.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        status: 0,
        error: error instanceof Error ? error.message : "Failed to reach Scriberr",
        recordings: [],
      },
      { status: 500 }
    );
  }
}
