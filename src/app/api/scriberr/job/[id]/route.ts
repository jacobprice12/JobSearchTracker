import { NextRequest, NextResponse } from "next/server";
import { scriberrFetch } from "@/lib/scriberr";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const response = await scriberrFetch(
      `/api/v1/transcription/${encodeURIComponent(id)}`
    );
    const payload = await response.json();

    return NextResponse.json({
      ok: response.ok,
      status: payload.status ?? null,
      errorMessage: payload.error_message ?? null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to reach Scriberr",
      },
      { status: 500 }
    );
  }
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const response = await scriberrFetch(
      `/api/v1/transcription/${encodeURIComponent(id)}/start`,
      { method: "POST" }
    );
    const payload = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, error: payload.error ?? "Failed to start transcription" },
        { status: response.status }
      );
    }

    return NextResponse.json({
      ok: true,
      status: payload.status ?? null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to reach Scriberr",
      },
      { status: 500 }
    );
  }
}
