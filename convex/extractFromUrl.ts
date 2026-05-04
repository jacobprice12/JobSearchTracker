import { v } from "convex/values";
import { action } from "./_generated/server";
import { generateContent, extractJson } from "./lib/llm";

// Cost-optimized fast model for URL extraction (Gemini-only by design)
const FAST_MODEL_ID = "gemini:gemini-2.5-flash-lite";

const EXTRACTION_PROMPT = `Extract information from this job listing HTML or text content. Return ONLY a JSON object with this exact structure:
{
  "companyName": "the company name",
  "roleTitle": "the job title or role",
  "companyWebsite": "the company website URL",
  "salaryMin": number or null,
  "salaryMax": number or null,
  "salaryType": "annual" | "hourly" | "contract" | null,
  "listingText": "cleaned job description text"
}

FIELD INSTRUCTIONS:

companyWebsite:
- Look for the company's main website (not the job board URL)
- It's often in links, footer, or "About" sections
- If you can infer it from the company name (e.g., "Acme Corp" -> "acme.com"), include that
- Use the format "example.com" without https://

salaryMin/salaryMax (numbers):
- Parse salary ranges like "$160,000 - $180,000" → salaryMin: 160000, salaryMax: 180000
- Parse hourly like "$75/hr" → salaryMin: 75, salaryMax: 75, salaryType: "hourly"
- Parse "$160K" as 160000
- If only one number, use it for both min and max
- Use null if "Competitive", "DOE", or not mentioned

salaryType:
- "annual" for yearly salaries (default if not specified)
- "hourly" for hourly rates ($/hr, per hour)
- "contract" for contract/day rates
- null if salary info not found

listingText:
- Extract the main job description content
- Include: job summary, responsibilities, requirements, qualifications, benefits, team info
- Exclude: navigation, headers, footers, apply buttons, legal boilerplate, cookie notices
- Clean up HTML artifacts and formatting
- Preserve paragraph structure with newlines

If you cannot determine a field, use null for that field. Return ONLY valid JSON, no other text.

Job listing content:
`;

export const extractFromUrl = action({
  args: { url: v.string() },
  handler: async (_ctx, args) => {
    // Try to extract domain from URL for fallback
    let urlDomain: string | null = null;
    try {
      const parsedUrl = new URL(args.url);
      // Check if this looks like a company careers page (not a job board)
      const hostname = parsedUrl.hostname.toLowerCase();
      const isJobBoard =
        hostname.includes("greenhouse.io") ||
        hostname.includes("lever.co") ||
        hostname.includes("workday.com") ||
        hostname.includes("indeed.com") ||
        hostname.includes("linkedin.com") ||
        hostname.includes("glassdoor.com") ||
        hostname.includes("ziprecruiter.com") ||
        hostname.includes("monster.com") ||
        hostname.includes("jobs.") ||
        hostname.includes("careers.");

      if (!isJobBoard) {
        // This might be a company's own careers page
        urlDomain = hostname.replace(/^www\./, "");
      }
    } catch {
      // Invalid URL, continue without domain fallback
    }

    // Fetch the job listing page
    let html: string;
    try {
      const response = await fetch(args.url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });

      if (!response.ok) {
        return {
          success: false as const,
          error: `Failed to fetch URL: ${response.status} ${response.statusText}`,
          companyName: null,
          roleTitle: null,
          companyWebsite: null,
          salaryMin: null,
          salaryMax: null,
          salaryType: null,
          listingText: null,
        };
      }

      html = await response.text();
    } catch (error) {
      return {
        success: false as const,
        error: `Failed to fetch URL: ${error instanceof Error ? error.message : "Network error"}`,
        companyName: null,
        roleTitle: null,
        companyWebsite: null,
        salaryMin: null,
        salaryMax: null,
        salaryType: null,
        listingText: null,
      };
    }

    const truncatedHtml = html.slice(0, 50000);
    const prompt = EXTRACTION_PROMPT + truncatedHtml;

    try {
      const { text } = await generateContent({
        modelId: FAST_MODEL_ID,
        prompt,
        json: true,
      });

      const parsed = extractJson<{
        companyName?: string | null;
        roleTitle?: string | null;
        companyWebsite?: string | null;
        salaryMin?: number | null;
        salaryMax?: number | null;
        salaryType?: string | null;
        listingText?: string | null;
      }>(text);

      const validSalaryTypes = ["annual", "hourly", "contract"];
      const salaryType = parsed.salaryType && validSalaryTypes.includes(parsed.salaryType)
        ? parsed.salaryType
        : null;

      return {
        success: true as const,
        companyName: parsed.companyName ?? null,
        roleTitle: parsed.roleTitle ?? null,
        companyWebsite: parsed.companyWebsite ?? urlDomain ?? null,
        salaryMin: typeof parsed.salaryMin === "number" ? parsed.salaryMin : null,
        salaryMax: typeof parsed.salaryMax === "number" ? parsed.salaryMax : null,
        salaryType: salaryType as "annual" | "hourly" | "contract" | null,
        listingText: typeof parsed.listingText === "string" ? parsed.listingText : null,
      };
    } catch (e) {
      console.error("Failed to parse extraction response:", e);
    }

    return {
      success: true as const,
      companyName: null,
      roleTitle: null,
      companyWebsite: urlDomain,
      salaryMin: null,
      salaryMax: null,
      salaryType: null,
      listingText: null,
    };
  },
});
