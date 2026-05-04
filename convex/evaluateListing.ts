import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { generateContent, extractJson } from "./lib/llm";

// Settings type for the evaluation prompt
interface EvaluationSettings {
  salaryMin: number;
  salaryMax: number;
  locations: string[];
  seekingTraits: string[];
  values: string[];
  avoids: string[];
}

// Default settings used when user hasn't configured their profile
const DEFAULT_SETTINGS: EvaluationSettings = {
  salaryMin: 100000,
  salaryMax: 150000,
  locations: ["Remote"],
  seekingTraits: ["Autonomy", "Ownership"],
  values: ["Growth", "Impact"],
  avoids: ["Micromanagement"],
};

function buildEvaluationPrompt(settings: EvaluationSettings): string {
  const salaryMinK = Math.round(settings.salaryMin / 1000);
  const salaryMaxK = Math.round(settings.salaryMax / 1000);

  return `You are evaluating a job listing for a senior product/engineering professional. Evaluate the listing against the following criteria and return a JSON object with scores (1-10) and explanations for each category.

CANDIDATE PROFILE:
- Compensation goal: $${settings.salaryMin.toLocaleString()} target, ideally $${settings.salaryMax.toLocaleString()}+
- Preferred locations: ${settings.locations.join(", ") || "Remote"}
- Seeking: ${settings.seekingTraits.join(", ") || "High autonomy, ability to build and ship products end-to-end"}
- Values: ${settings.values.join(", ") || "Fast-paced environment, high-caliber team"}
- Avoids: ${settings.avoids.join(", ") || "Pure coordination roles, micromanagement"}

SCORING RUBRIC (1-10 scale):

1. roleTypeAndAutonomy - Role Type & Autonomy
   - 8-10: Clear builder/owner role with end-to-end responsibility ("own", "build", "ship", "lead development")
   - 5-7: Mixed responsibilities, some ownership but also coordination duties
   - 1-4: Primarily coordination, facilitation, "stakeholder management", heavy meeting load

2. workLocation - Work Location
   - 9-10: Fully remote with no location requirements
   - 7-8: Remote-first or hybrid with flexibility
   - 5-6: Hybrid with specific office days, or remote with occasional travel
   - 3-4: Primarily in-office with some flexibility
   - 1-2: Strict in-office requirement in undesirable location

3. compensation - Compensation
   - 9-10: Listed range at or above $${salaryMaxK}K, equity mentioned
   - 7-8: Range overlaps with $${salaryMinK}-${salaryMaxK}K target
   - 5: No compensation information available anywhere (not in listing or metadata)
   - 3-4: Range is below target but not disqualifying
   - 1-2: Range significantly below target or concerning signals
   NOTE: Compensation data may appear in the listing text OR in an "ADDITIONAL COMPENSATION DATA" section appended below. Use whichever source is available to score accurately. Only default to 5 if no compensation info exists in either source.

4. paceAndCulture - Pace & Culture
   - 8-10: Signals fast-paced, startup mindset, "move fast", "iterate quickly", small team
   - 5-7: Standard corporate language, unclear culture signals
   - 1-4: Enterprise bureaucracy signals, "process-oriented", "compliance-focused", large slow org

5. technicalNature - Technical Nature
   - 8-10: Deeply technical role, specific modern tech stack, architectural decisions expected
   - 5-7: Some technical requirements, product-engineering hybrid
   - 1-4: Minimal technical content, management-heavy, no stack mentioned

6. aiForwardSignals - AI-Forward Signals
   - 8-10: AI-native company, AI/ML in product or tooling, mentions modern AI tools
   - 5: No AI mention (neutral for most roles)
   - 1-4: Legacy-only tech, explicit resistance to modern tooling

7. scheduleAndTravel - Schedule & Travel
   - 9-10: Flexible schedule, async-friendly, no travel required
   - 7-8: Standard hours with flexibility, minimal travel
   - 5-6: Some travel requirements (quarterly, customer visits)
   - 1-4: Heavy travel (50%+), rigid hours, frequent on-call

8. redFlags - Red Flags (INVERTED: 10 = no red flags, 1 = many serious red flags)
   - 9-10: No concerning patterns, clear scope, reasonable requirements
   - 6-8: Minor concerns (vague requirements, unclear reporting structure)
   - 3-5: Moderate concerns (unrealistic expectations, "wear many hats" in bad context)
   - 1-2: Serious red flags (micromanagement language, toxic culture signals, unclear what job actually is)

OUTPUT FORMAT (return ONLY valid JSON, no markdown):
{
  "roleTypeAndAutonomy": { "score": <1-10>, "explanation": "<2-3 sentences>" },
  "workLocation": { "score": <1-10>, "explanation": "<2-3 sentences>" },
  "compensation": { "score": <1-10>, "explanation": "<2-3 sentences>" },
  "paceAndCulture": { "score": <1-10>, "explanation": "<2-3 sentences>" },
  "technicalNature": { "score": <1-10>, "explanation": "<2-3 sentences>" },
  "aiForwardSignals": { "score": <1-10>, "explanation": "<2-3 sentences>" },
  "scheduleAndTravel": { "score": <1-10>, "explanation": "<2-3 sentences>" },
  "redFlags": { "score": <1-10>, "explanation": "<2-3 sentences>" },
  "summary": "<3-4 sentence overall assessment of fit, highlighting the strongest positives and any key concerns>"
}

JOB LISTING TO EVALUATE:

`;
}

export const evaluateWithGemini = action({
  args: {
    jobId: v.id("jobs"),
    listingText: v.string(),
    listingUrl: v.optional(v.string()),
    modelId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Fetch user settings for personalized evaluation
    const settings = await ctx.runQuery(api.settings.get);
    const evalSettings: EvaluationSettings = settings
      ? {
          salaryMin: settings.salaryMin,
          salaryMax: settings.salaryMax,
          locations: settings.locations,
          seekingTraits: settings.seekingTraits,
          values: settings.values,
          avoids: settings.avoids,
        }
      : DEFAULT_SETTINGS;

    // Fetch the job record to get compensation metadata
    const job = await ctx.runQuery(api.jobs.get, { id: args.jobId });

    // Build compensation metadata supplement if available
    let compMetadata = "";
    if (job && (job.salaryMin || job.salaryMax || job.equityOffered || job.totalCompNotes)) {
      const parts: string[] = [];
      if (job.salaryMin || job.salaryMax) {
        const min = job.salaryMin ? `$${job.salaryMin.toLocaleString()}` : "unspecified";
        const max = job.salaryMax ? `$${job.salaryMax.toLocaleString()}` : "unspecified";
        const type = job.salaryType || "annual";
        parts.push(`Salary range: ${min} - ${max} (${type})`);
      }
      if (job.equityOffered) {
        parts.push(`Equity: offered${job.equityNotes ? ` (${job.equityNotes})` : ""}`);
      }
      if (job.totalCompNotes) {
        parts.push(`Comp notes: ${job.totalCompNotes}`);
      }
      compMetadata = `\n\nADDITIONAL COMPENSATION DATA (from job metadata, use this for scoring compensation):\n${parts.join("\n")}\n`;
    }

    const prompt = buildEvaluationPrompt(evalSettings) + args.listingText + compMetadata;

    const { text } = await generateContent({
      modelId: args.modelId,
      prompt,
      json: true,
    });

    type EvaluationCategory = { score?: number; explanation?: string };
    type RawEvaluation = {
      roleTypeAndAutonomy?: EvaluationCategory;
      workLocation?: EvaluationCategory;
      compensation?: EvaluationCategory;
      paceAndCulture?: EvaluationCategory;
      technicalNature?: EvaluationCategory;
      aiForwardSignals?: EvaluationCategory;
      scheduleAndTravel?: EvaluationCategory;
      redFlags?: EvaluationCategory;
      summary?: string;
    };
    let evaluation: RawEvaluation;
    try {
      evaluation = extractJson<RawEvaluation>(text);
    } catch (e) {
      console.error("Failed to parse evaluation response:", text);
      throw new Error(`Failed to parse evaluation response: ${e}`);
    }

    // Helper to clamp scores to 1-10 range
    const clampScore = (score: number): number => {
      return Math.max(1, Math.min(10, Math.round(score)));
    };

    // Helper to ensure category has valid structure
    const normalizeCategory = (
      category: { score?: number; explanation?: string } | undefined
    ): { score: number; explanation: string } => {
      return {
        score: clampScore(category?.score ?? 5),
        explanation: category?.explanation ?? "Unable to evaluate this category.",
      };
    };

    // Normalize the response to match our schema
    const normalizedCategories = {
      roleTypeAndAutonomy: normalizeCategory(evaluation.roleTypeAndAutonomy),
      workLocation: normalizeCategory(evaluation.workLocation),
      compensation: normalizeCategory(evaluation.compensation),
      paceAndCulture: normalizeCategory(evaluation.paceAndCulture),
      technicalNature: normalizeCategory(evaluation.technicalNature),
      aiForwardSignals: normalizeCategory(evaluation.aiForwardSignals),
      scheduleAndTravel: normalizeCategory(evaluation.scheduleAndTravel),
      redFlags: normalizeCategory(evaluation.redFlags),
    };

    // Compute overall score from category averages (average * 10 = 1-100 scale)
    const categoryScores = [
      normalizedCategories.roleTypeAndAutonomy.score,
      normalizedCategories.workLocation.score,
      normalizedCategories.compensation.score,
      normalizedCategories.paceAndCulture.score,
      normalizedCategories.technicalNature.score,
      normalizedCategories.aiForwardSignals.score,
      normalizedCategories.scheduleAndTravel.score,
      normalizedCategories.redFlags.score,
    ];
    const avgScore = categoryScores.reduce((a, b) => a + b, 0) / categoryScores.length;
    const overallScore = Math.round(avgScore * 10);

    const normalizedEvaluation = {
      ...normalizedCategories,
      summary: evaluation.summary ?? "No summary available.",
      evaluatedAt: Date.now(),
      overallScore,
    };

    // Update the job with the evaluation
    await ctx.runMutation(api.jobs.updateListingEvaluation, {
      id: args.jobId,
      listingText: args.listingText,
      listingUrl: args.listingUrl,
      listingEvaluation: normalizedEvaluation,
    });

    return normalizedEvaluation;
  },
});
