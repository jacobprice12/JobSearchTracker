import { NextRequest, NextResponse } from "next/server";
import { buildTranscriptPath, scriberrFetch } from "@/lib/scriberr";

type TranscriptSegment = {
  speaker?: unknown;
  speaker_label?: unknown;
  speakerLabel?: unknown;
  text?: unknown;
  content?: unknown;
  transcript?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function buildContentFromSegments(segments: unknown[]): string {
  return segments
    .map((raw) => {
      if (!isRecord(raw)) return "";
      const segment = raw as TranscriptSegment;
      const speaker = segment.speaker ?? segment.speaker_label ?? segment.speakerLabel;
      const text = segment.text ?? segment.content ?? segment.transcript ?? "";
      const textStr = typeof text === "string" ? text : "";
      if (typeof speaker === "string" && speaker) {
        return `${speaker}: ${textStr}`;
      }
      return textStr;
    })
    .filter(Boolean)
    .join("\n");
}

function extractTranscriptContent(payload: unknown): string | null {
  if (!payload) return null;
  if (typeof payload === "string") return payload;
  if (Array.isArray(payload)) return buildContentFromSegments(payload);

  if (isRecord(payload)) {
    const direct =
      payload.transcript ||
      payload.text ||
      payload.content ||
      payload.transcription ||
      null;

    if (typeof direct === "string") return direct;
    if (isRecord(direct)) {
      const nested =
        direct.transcript ||
        direct.text ||
        direct.content ||
        direct.transcription ||
        null;
      if (typeof nested === "string") return nested;
      if (Array.isArray(direct.segments)) {
        return buildContentFromSegments(direct.segments);
      }
    }

    if (Array.isArray(payload.segments)) {
      return buildContentFromSegments(payload.segments);
    }
  }

  return null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const response = await scriberrFetch(buildTranscriptPath(id));
    const text = await response.text();
    let payload: unknown = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = text || null;
    }

    let content = extractTranscriptContent(payload);
    const root = isRecord(payload) ? payload : null;
    const data = root && isRecord(root.data) ? root.data : null;

    if (!content && data) {
      content = extractTranscriptContent(data);
    }

    const speakersFromRoot = root && Array.isArray(root.speakers) ? root.speakers.length : null;
    const speakersFromData = data && Array.isArray(data.speakers) ? data.speakers.length : null;
    const speakerCount =
      asNumber(root?.speakerCount) ??
      speakersFromRoot ??
      asNumber(data?.speakerCount) ??
      speakersFromData;

    const diarizationRaw =
      root?.diarizationUsed ??
      root?.diarization ??
      data?.diarizationUsed ??
      data?.diarization ??
      null;

    const title =
      (typeof root?.title === "string" && root.title) ||
      (typeof root?.name === "string" && root.name) ||
      (typeof data?.title === "string" && data.title) ||
      (typeof data?.name === "string" && data.name) ||
      null;

    return NextResponse.json({
      ok: response.ok,
      status: response.status,
      transcript: {
        content,
        title,
        speakerCount,
        diarizationUsed: diarizationRaw === null ? null : Boolean(diarizationRaw),
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        status: 0,
        error: error instanceof Error ? error.message : "Failed to reach Scriberr",
        transcript: null,
      },
      { status: 500 }
    );
  }
}
