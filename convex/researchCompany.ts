import { v } from "convex/values";
import { action } from "./_generated/server";
import { generateContent } from "./lib/llm";
import { getProviderFromId } from "../src/lib/llm-models";

// The deep research prompt template (same as public/DeepResearchPrompt.md)
const RESEARCH_PROMPT_TEMPLATE = `Research the company {COMPANY_NAME} ({COMPANY_WEBSITE}) for a job seeker evaluating the role of {ROLE_TITLE}. Provide a comprehensive report covering:

## Company Financial Health & Stability
- Funding history: rounds, amounts, valuations, investors
- Current runway (if private) or profitability status
- Revenue model and growth trajectory
- Any recent layoffs, restructuring, or "right-sizing" announcements (past 18 months)
- Customer concentration—are they dependent on a small number of large customers?

## Leadership & Culture
- Executive team stability—any notable departures in past 18 months?
- Founder involvement (if applicable)
- Glassdoor review synthesis: overall rating, but more importantly, patterns in positive and negative reviews. Specific attention to comments about management quality, work-life balance, bureaucracy, and pace of work.
- Any signals about remote work culture quality (if relevant)

## Market Position
- Industry the company operates in and whether it's growing or declining
- Competitive landscape and company's position
- Recent news (past 6 months)—product launches, partnerships, or concerning developments

## Public Company Data (if applicable)
- Stock performance over past 12 months
- Recent earnings highlights or concerns
- Analyst sentiment

## Red Flags to Specifically Investigate
- Any mentions of "constant reorgs" or instability
- Signs of slow, bureaucratic decision-making
- Multiple funding rounds at flat or declining valuations
- High executive turnover
- Inability to articulate a clear business model

Conclude with a brief summary of key findings and any concerns a job seeker should investigate further.`;

function fillPromptTemplate(
  companyName: string,
  roleTitle: string,
  companyWebsite?: string
): string {
  return RESEARCH_PROMPT_TEMPLATE.replace(/{COMPANY_NAME}/g, companyName)
    .replace(/{ROLE_TITLE}/g, roleTitle)
    .replace(/{COMPANY_WEBSITE}/g, companyWebsite || "website unknown");
}

export const researchCompanyWithGemini = action({
  args: {
    companyName: v.string(),
    roleTitle: v.string(),
    companyWebsite: v.optional(v.string()),
    modelId: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const prompt = fillPromptTemplate(
      args.companyName,
      args.roleTitle,
      args.companyWebsite
    );

    // Web grounding is Gemini-only; OpenAI runs without it (results may be weaker).
    const provider = args.modelId ? getProviderFromId(args.modelId) : "gemini";

    const { text, modelUsed } = await generateContent({
      modelId: args.modelId,
      prompt,
      enableGoogleSearch: provider === "gemini",
    });

    return {
      rawReport: text,
      modelUsed,
    };
  },
});
