import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { generateContent, extractJson } from "./lib/llm";

const QUICK_EXTRACT_PROMPT = `Extract the company name and job title/role from this job research report. Return ONLY a JSON object with this exact structure:
{"companyName": "the company name", "roleTitle": "the job title or role"}

If you cannot determine one of the fields, use null for that field. Return ONLY the JSON, no other text.

Report:
`;

// Use a fast Gemini model for quick extraction (cost-optimized, not user-selectable)
const FAST_MODEL_ID = "gemini:gemini-2.5-flash-lite";

export const extractJobInfo = action({
  args: {
    rawReport: v.string(),
  },
  handler: async (_ctx, args) => {
    const truncatedReport = args.rawReport.slice(0, 2000);
    const prompt = QUICK_EXTRACT_PROMPT + truncatedReport;

    const { text } = await generateContent({
      modelId: FAST_MODEL_ID,
      prompt,
      json: true,
    });

    try {
      const parsed = extractJson<{ companyName?: string | null; roleTitle?: string | null }>(text);
      return {
        companyName: parsed.companyName ?? null,
        roleTitle: parsed.roleTitle ?? null,
      };
    } catch {
      console.error("Failed to parse quick extraction response:", text);
      return { companyName: null, roleTitle: null };
    }
  },
});

const EXTRACTION_PROMPT = `You are parsing a job research report about a company. Extract the following information and return it as valid JSON only (no markdown code blocks, just raw JSON).

The JSON structure must exactly match this schema:
{
  "financialHealth": {
    "fundingHistory": "string or null - funding rounds, amounts, valuations, investors",
    "runwayOrProfitability": "string or null - current runway or profitability status",
    "revenueModel": "string or null - how the company makes money and growth trajectory",
    "recentLayoffs": "string or null - any layoffs or restructuring in past 18 months",
    "customerConcentration": "string or null - dependency on large customers"
  },
  "leadershipCulture": {
    "executiveStability": "string or null - executive team stability, notable departures",
    "founderInvolvement": "string or null - founder role if applicable",
    "glassdoorSummary": "string or null - review synthesis, management quality, work-life balance",
    "remoteWorkCulture": "string or null - remote work quality signals"
  },
  "marketPosition": {
    "industry": "string or null - industry and growth/decline status",
    "competitiveLandscape": "string or null - competition and company's position",
    "recentNews": "string or null - recent news, product launches, partnerships"
  },
  "publicCompanyData": {
    "stockPerformance": "string or null - stock performance over 12 months",
    "earningsHighlights": "string or null - recent earnings highlights or concerns",
    "analystSentiment": "string or null - analyst opinions"
  },
  "redFlags": ["array of strings - specific red flags or concerns identified"],
  "summary": "string - 2-3 sentence executive summary of key findings",
  "concerns": ["array of strings - things a job seeker should investigate further"],
  "categoryScores": {
    "financialStability": <1-10 integer>,
    "leadershipQuality": <1-10 integer>,
    "marketStrength": <1-10 integer>,
    "riskLevel": <1-10 integer>
  }
}

SCORING RUBRIC (1-10 scale):

1. financialStability - Financial Health Score
   - 9-10: Well-funded with clear runway, profitable, or strong revenue growth
   - 7-8: Good funding/revenue but some uncertainty (early stage, pre-profit)
   - 5-6: Mixed signals, unclear runway, or limited information
   - 3-4: Concerns about funding, recent layoffs, revenue decline
   - 1-2: Serious financial red flags, imminent risk

2. leadershipQuality - Leadership & Culture Score
   - 9-10: Stable executive team, positive Glassdoor (4+), strong culture signals
   - 7-8: Generally positive with minor concerns
   - 5-6: Mixed reviews, some turnover, or limited information
   - 3-4: Notable executive departures, concerning Glassdoor ratings (2.5-3.5)
   - 1-2: High turnover, poor reviews (<2.5), toxic culture signals

3. marketStrength - Market Position Score
   - 9-10: Market leader or strong challenger, growing industry, positive momentum
   - 7-8: Solid position, reasonable competition, stable market
   - 5-6: Mid-tier player, competitive pressures, or limited information
   - 3-4: Struggling position, declining market, or losing to competitors
   - 1-2: Dying industry, severe competitive disadvantage

4. riskLevel - Risk Assessment (INVERTED: 10 = minimal risk, 1 = high risk)
   - 9-10: No red flags, stable company, clear positive trajectory
   - 7-8: Minor concerns but nothing disqualifying
   - 5-6: Some yellow flags worth investigating
   - 3-4: Notable red flags that could affect job security
   - 1-2: Serious concerns that suggest avoiding this company

Important:
- If the company is private, set publicCompanyData to null
- For any field where information is not available, use null
- Keep each field value concise (2-4 sentences max)
- The redFlags and concerns arrays should contain specific, actionable items
- Be honest in scoring - if information is limited, lean toward middle scores (5-6)
- Return ONLY the JSON object, no other text

Here is the report to parse:

`;

export const parseWithGemini = action({
  args: {
    jobId: v.id("jobs"),
    rawReport: v.string(),
    modelId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const prompt = EXTRACTION_PROMPT + args.rawReport;

    const { text } = await generateContent({
      modelId: args.modelId,
      prompt,
      json: true,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let parsedReport: any;
    try {
      parsedReport = extractJson(text);
    } catch (e) {
      console.error("Failed to parse research report:", text.slice(0, 500));
      throw new Error(`Failed to parse research report: ${e}`);
    }

    // Helper to convert null to undefined (Convex validators don't accept null)
    const nullToUndefined = (value: unknown): string | undefined =>
      typeof value === "string" && value.trim() ? value : undefined;

    // Helper to clamp scores to 1-10 range
    const clampScore = (score: number | undefined): number => {
      if (score === undefined || typeof score !== "number") return 5;
      return Math.max(1, Math.min(10, Math.round(score)));
    };

    // Parse and normalize category scores
    const categoryScores = parsedReport.categoryScores
      ? {
          financialStability: clampScore(parsedReport.categoryScores.financialStability),
          leadershipQuality: clampScore(parsedReport.categoryScores.leadershipQuality),
          marketStrength: clampScore(parsedReport.categoryScores.marketStrength),
          riskLevel: clampScore(parsedReport.categoryScores.riskLevel),
        }
      : undefined;

    // Compute overall score from category averages (average * 10 = 1-100 scale)
    const overallScore = categoryScores
      ? Math.round(
          ((categoryScores.financialStability +
            categoryScores.leadershipQuality +
            categoryScores.marketStrength +
            categoryScores.riskLevel) /
            4) *
            10
        )
      : undefined;

    // Ensure the structure matches our schema
    const normalizedReport = {
      financialHealth: {
        fundingHistory: nullToUndefined(parsedReport.financialHealth?.fundingHistory),
        runwayOrProfitability: nullToUndefined(parsedReport.financialHealth?.runwayOrProfitability),
        revenueModel: nullToUndefined(parsedReport.financialHealth?.revenueModel),
        recentLayoffs: nullToUndefined(parsedReport.financialHealth?.recentLayoffs),
        customerConcentration: nullToUndefined(parsedReport.financialHealth?.customerConcentration),
      },
      leadershipCulture: {
        executiveStability: nullToUndefined(parsedReport.leadershipCulture?.executiveStability),
        founderInvolvement: nullToUndefined(parsedReport.leadershipCulture?.founderInvolvement),
        glassdoorSummary: nullToUndefined(parsedReport.leadershipCulture?.glassdoorSummary),
        remoteWorkCulture: nullToUndefined(parsedReport.leadershipCulture?.remoteWorkCulture),
      },
      marketPosition: {
        industry: nullToUndefined(parsedReport.marketPosition?.industry),
        competitiveLandscape: nullToUndefined(parsedReport.marketPosition?.competitiveLandscape),
        recentNews: nullToUndefined(parsedReport.marketPosition?.recentNews),
      },
      publicCompanyData: parsedReport.publicCompanyData
        ? {
            stockPerformance: nullToUndefined(parsedReport.publicCompanyData?.stockPerformance),
            earningsHighlights: nullToUndefined(parsedReport.publicCompanyData?.earningsHighlights),
            analystSentiment: nullToUndefined(parsedReport.publicCompanyData?.analystSentiment),
          }
        : undefined,
      redFlags: Array.isArray(parsedReport.redFlags)
        ? parsedReport.redFlags.filter((f: unknown) => typeof f === "string")
        : [],
      summary: parsedReport.summary ?? "No summary available",
      concerns: Array.isArray(parsedReport.concerns)
        ? parsedReport.concerns.filter((c: unknown) => typeof c === "string")
        : [],
      categoryScores,
      overallScore,
      parsedAt: Date.now(),
    };

    // Update the job with the parsed report
    await ctx.runMutation(api.jobs.updateParsedReport, {
      id: args.jobId,
      parsedReport: normalizedReport,
    });

    return normalizedReport;
  },
});
