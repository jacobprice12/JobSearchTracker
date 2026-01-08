import { v } from "convex/values";
import { action } from "./_generated/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { api } from "./_generated/api";
import { DEFAULT_MODEL } from "../src/lib/gemini-models";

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
  "concerns": ["array of strings - things a job seeker should investigate further"]
}

Important:
- If the company is private, set publicCompanyData to null
- For any field where information is not available, use null
- Keep each field value concise (2-4 sentences max)
- The redFlags and concerns arrays should contain specific, actionable items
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
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set");
    }

    const selectedModel = args.modelId || DEFAULT_MODEL;
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: selectedModel });

    const prompt = EXTRACTION_PROMPT + args.rawReport;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Parse the JSON response
    let parsedReport;
    try {
      // Try to extract JSON from the response (in case it has markdown code blocks)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedReport = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (e) {
      console.error("Failed to parse Gemini response:", text);
      throw new Error(`Failed to parse Gemini response: ${e}`);
    }

    // Ensure the structure matches our schema
    const normalizedReport = {
      financialHealth: {
        fundingHistory: parsedReport.financialHealth?.fundingHistory ?? null,
        runwayOrProfitability:
          parsedReport.financialHealth?.runwayOrProfitability ?? null,
        revenueModel: parsedReport.financialHealth?.revenueModel ?? null,
        recentLayoffs: parsedReport.financialHealth?.recentLayoffs ?? null,
        customerConcentration:
          parsedReport.financialHealth?.customerConcentration ?? null,
      },
      leadershipCulture: {
        executiveStability:
          parsedReport.leadershipCulture?.executiveStability ?? null,
        founderInvolvement:
          parsedReport.leadershipCulture?.founderInvolvement ?? null,
        glassdoorSummary:
          parsedReport.leadershipCulture?.glassdoorSummary ?? null,
        remoteWorkCulture:
          parsedReport.leadershipCulture?.remoteWorkCulture ?? null,
      },
      marketPosition: {
        industry: parsedReport.marketPosition?.industry ?? null,
        competitiveLandscape:
          parsedReport.marketPosition?.competitiveLandscape ?? null,
        recentNews: parsedReport.marketPosition?.recentNews ?? null,
      },
      publicCompanyData: parsedReport.publicCompanyData
        ? {
            stockPerformance:
              parsedReport.publicCompanyData?.stockPerformance ?? null,
            earningsHighlights:
              parsedReport.publicCompanyData?.earningsHighlights ?? null,
            analystSentiment:
              parsedReport.publicCompanyData?.analystSentiment ?? null,
          }
        : undefined,
      redFlags: Array.isArray(parsedReport.redFlags)
        ? parsedReport.redFlags
        : [],
      summary: parsedReport.summary ?? "No summary available",
      concerns: Array.isArray(parsedReport.concerns)
        ? parsedReport.concerns
        : [],
    };

    // Update the job with the parsed report
    await ctx.runMutation(api.jobs.updateParsedReport, {
      id: args.jobId,
      parsedReport: normalizedReport,
    });

    return normalizedReport;
  },
});
