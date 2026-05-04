import { NextRequest, NextResponse } from "next/server";
import { buildScriberrUrl } from "@/lib/scriberr";

const SCRIBERR_JWT = process.env.SCRIBERR_JWT ?? "";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio");
    const title = formData.get("title");

    if (!audio || !(audio instanceof Blob)) {
      return NextResponse.json(
        { ok: false, error: "Missing audio file" },
        { status: 400 }
      );
    }

    const upstream = new FormData();
    upstream.append("audio", audio);
    if (typeof title === "string") {
      upstream.append("title", title);
    }

    const headers: Record<string, string> = {};
    if (SCRIBERR_JWT) {
      headers["Authorization"] = `Bearer ${SCRIBERR_JWT}`;
      headers["x-api-key"] = SCRIBERR_JWT;
    }

    const url = buildScriberrUrl("/api/v1/transcription/upload");
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: upstream,
      cache: "no-store",
    });

    const payload = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, error: payload.error ?? "Upload failed" },
        { status: response.status }
      );
    }

    return NextResponse.json({
      ok: true,
      jobId: payload.id,
      status: payload.status,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to upload to Scriberr",
      },
      { status: 500 }
    );
  }
}
