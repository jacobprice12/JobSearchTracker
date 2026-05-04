import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { generateContent, extractJson } from "./lib/llm";

export const summarizeTranscript = action({
  args: {
    transcriptId: v.id("interviewTranscripts"),
    modelId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const transcript = await ctx.runQuery(api.transcripts.get, {
      id: args.transcriptId,
    });

    if (!transcript || !transcript.content) {
      throw new Error("Transcript content not found.");
    }

    const content = transcript.content.slice(0, 60000);
    const prompt = `Summarize the following interview transcript for the candidate.

Return ONLY valid JSON with this exact shape:
{
  "summary": "<concise summary paragraph>",
  "actionItems": ["<action item 1>", "<action item 2>"]
}

Guidelines:
- Use ONLY information explicitly stated in the transcript. Do not infer or invent.
- Keep summary to 2-4 sentences (1-2 if the transcript is very short).
- Action items must be explicitly requested or agreed upon in the transcript.
- If there are no clear action items, return an empty array [].
- Avoid fluff and avoid repeating the summary.

Transcript:
${content}
`;

    const { text } = await generateContent({
      modelId: args.modelId,
      prompt,
      json: true,
    });

    let parsed: { summary?: unknown; actionItems?: unknown };
    try {
      parsed = extractJson<{ summary?: unknown; actionItems?: unknown }>(text);
    } catch (error) {
      console.error("Failed to parse summarize response:", text);
      throw new Error(`Failed to parse summarize response: ${error}`);
    }

    const summary = typeof parsed.summary === "string"
      ? parsed.summary.trim()
      : "Summary unavailable.";
    const actionItems = Array.isArray(parsed.actionItems)
      ? parsed.actionItems.map((item: string) => String(item).trim()).filter(Boolean)
      : [];

    await ctx.runMutation(api.transcripts.updateSummary, {
      id: args.transcriptId,
      summary,
      actionItems,
    });

    return { summary, actionItems };
  },
});
