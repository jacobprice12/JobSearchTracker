import { NextResponse } from "next/server";
import { SCRIBERR_HEALTH_PATH, scriberrFetch } from "@/lib/scriberr";

export async function GET() {
  try {
    const response = await scriberrFetch(SCRIBERR_HEALTH_PATH);
    // Any HTTP response (even 404) means Scriberr is reachable and running.
    // Only a network error (caught below) means it's truly offline.
    const text = await response.text();
    let payload: unknown = null;

    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = text || null;
    }

    return NextResponse.json({
      ok: true,
      status: response.status,
      payload,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        status: 0,
        error: error instanceof Error ? error.message : "Failed to reach Scriberr",
      },
      { status: 500 }
    );
  }
}
