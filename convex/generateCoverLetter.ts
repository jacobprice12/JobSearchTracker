import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { generateContent, extractJson } from "./lib/llm";

// Settings type for cover letter generation
interface CoverLetterSettings {
  fullName: string;
  seekingTraits: string[];
  values: string[];
  avoids: string[];
}

// Default settings when user hasn't configured their profile
const DEFAULT_SETTINGS: CoverLetterSettings = {
  fullName: "Candidate",
  seekingTraits: ["Autonomy", "Ownership", "Impact"],
  values: ["Growth", "Fast-paced environment"],
  avoids: ["Micromanagement", "Excessive bureaucracy"],
};

function buildCoverLetterPrompt(settings: CoverLetterSettings): string {
  const firstName = settings.fullName.split(" ")[0];
  const seekingText = settings.seekingTraits.length > 0
    ? settings.seekingTraits.join(", ").toLowerCase()
    : "ownership and autonomy";
  const valuesText = settings.values.length > 0
    ? settings.values.join(", ").toLowerCase()
    : "fast-paced environments and high-caliber teams";
  const avoidsText = settings.avoids.length > 0
    ? settings.avoids.join(", ").toLowerCase()
    : "pure coordination roles and micromanagement";

  return `Write a cover letter for ${settings.fullName}. ${firstName} is pitching something different than most candidates—read carefully.

WHO ${firstName.toUpperCase()} IS:
${firstName} is a high-agency builder looking for ownership of solutions. They value ${seekingText}. They're someone who can own a problem end-to-end, from strategy to shipped product.

THE PITCH:
${firstName} is evaluating companies as much as they're evaluating them. They're looking for roles with real ownership—not coordination, not ticket-taking. The value prop isn't "I have X years of experience"—it's "I can take a problem and ship a solution."

What they seek: ${seekingText}
What they value: ${valuesText}
What they avoid: ${avoidsText}

VOICE & TONE:
Write like a real person having a conversation, not like a cover letter template. This is critical—generic AI-sounding text will get rejected.

- First person, direct statements ("I'm", "I've", "I can")
- Natural, conversational phrases: "From what I can gather", "I'd welcome the opportunity", "That's what drew me to..."
- Mutual evaluation framing—${firstName} is assessing fit, not just selling
- Confident but humble, never desperate or sycophantic
- Short sentences. No filler. ~200 words max total.
- Never reference specific years of experience (no "5 years", "3+ years", etc.)

SOUND HUMAN, NOT ROBOTIC:
- Vary sentence structure. Mix short punchy sentences with slightly longer ones.
- Use contractions naturally (I'm, I've, I'd, that's, it's)
- Avoid stiff formal constructions like "I possess" or "I have demonstrated" or "This position"
- Don't stack buzzwords or string together vague competencies
- Write something a person would actually say out loud, not boilerplate
- Reference specific details from the company/role that show you actually read about them

Examples of ROBOTIC (avoid):
- "I am a results-driven professional with extensive experience..."
- "This role aligns perfectly with my background in..."
- "I have successfully managed cross-functional initiatives..."

Examples of HUMAN (aim for):
- "I've spent most of my career figuring out how to ship things in messy, ambiguous environments."
- "What caught my attention about [Company] was [specific thing]—that's the kind of problem I want to work on."

"OWNERSHIP" IS THE CORE THEME:
The word or concept of ownership should thread through the letter:
- Opening: what ${firstName} is looking for (ownership of solutions)
- Body: what ${firstName} has done (owned projects end-to-end)
- Closing: what ${firstName} can do for them (help them own critical surfaces)

BANNED PHRASES (never use):
- "I'm excited/thrilled/eager to apply"
- "I believe I would be a great fit"
- "leverage my skills/experience"
- "passionate about"
- "unique opportunity"
- "hit the ground running"
- "proven track record"
- "team player"
- Any "I am confident that..."

PARAGRAPH STRUCTURE:

1. Opening (2 sentences):
   - First sentence: Who ${firstName} is and what they're looking for ("I'm a high-agency builder looking for ownership of solutions.")
   - Second sentence: Why this company seems like a fit, framed as ${firstName}'s observation ("From what I can gather about [Company], [specific culture/mission alignment].")

2. Body - Experience (2-3 sentences):
   - Concise career arc highlighting ownership and building
   - Single concrete proof point if available from resume
   - Ownership outcome: "I owned every aspect from concept through production"

3. Body - Fit (1-2 sentences):
   - Pattern match: How ${firstName}'s specific experience patterns align with this role
   - Natural phrasing: "makes me well suited for [role] at [company type]"

4. Closing (2 sentences):
   - Forward-looking value: "I can help [Company] [action verbs: own, ship, iterate, move]."
   - Humble invite: "I'd welcome the opportunity to discuss how my approach could contribute to your success."

OUTPUT FORMAT (return ONLY valid JSON, no markdown):
{
  "opening": "<opening paragraph text>",
  "bodyStrengths": "<experience paragraph>",
  "bodyValue": "<fit paragraph>",
  "closing": "<closing paragraph>"
}

===== CONTEXT FROM REPORTS =====

`;
}

export const generateWithGemini = action({
  args: {
    jobId: v.id("jobs"),
    modelId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Fetch the job to get all context
    const job = await ctx.runQuery(api.jobs.get, { id: args.jobId });
    if (!job) {
      throw new Error("Job not found");
    }

    // Check prerequisites (company research is optional)
    if (!job.listingEvaluation) {
      throw new Error("Listing evaluation is required");
    }
    if (!job.resumeComparison) {
      throw new Error("Resume comparison is required");
    }

    // Build context from all three reports
    let context = "";

    // Company context (always include basic info)
    context += `COMPANY: ${job.companyName}\n`;
    context += `ROLE: ${job.roleTitle}\n\n`;

    // Company research context - include if available
    if (job.parsedReport) {
      context += `COMPANY RESEARCH SUMMARY:\n`;
      context += `${job.parsedReport.summary}\n\n`;

      if (job.parsedReport.leadershipCulture.glassdoorSummary) {
        context += `Culture/Glassdoor: ${job.parsedReport.leadershipCulture.glassdoorSummary}\n`;
      }
      if (job.parsedReport.leadershipCulture.remoteWorkCulture) {
        context += `Remote Work Culture: ${job.parsedReport.leadershipCulture.remoteWorkCulture}\n`;
      }
      if (job.parsedReport.marketPosition.industry) {
        context += `Industry: ${job.parsedReport.marketPosition.industry}\n`;
      }
      if (job.parsedReport.marketPosition.competitiveLandscape) {
        context += `Competitive Landscape: ${job.parsedReport.marketPosition.competitiveLandscape}\n`;
      }
      context += "\n";
    } else {
      context += `NOTE: No detailed company research available. Use your knowledge of ${job.companyName} and the job listing details below.\n\n`;
    }

    // Listing evaluation context
    context += `LISTING EVALUATION SUMMARY:\n`;
    context += `${job.listingEvaluation.summary}\n\n`;

    context += `Key Signals:\n`;
    context += `- Role Type & Autonomy (${job.listingEvaluation.roleTypeAndAutonomy.score}/10): ${job.listingEvaluation.roleTypeAndAutonomy.explanation}\n`;
    context += `- Work Location (${job.listingEvaluation.workLocation.score}/10): ${job.listingEvaluation.workLocation.explanation}\n`;
    context += `- Pace & Culture (${job.listingEvaluation.paceAndCulture.score}/10): ${job.listingEvaluation.paceAndCulture.explanation}\n`;
    context += `- Technical Nature (${job.listingEvaluation.technicalNature.score}/10): ${job.listingEvaluation.technicalNature.explanation}\n`;
    context += "\n";

    // Resume comparison context
    context += `RESUME MATCH ANALYSIS:\n`;
    context += `Overall Match Score: ${job.resumeComparison.overallMatchScore}%\n`;
    context += `${job.resumeComparison.summary}\n\n`;

    context += `Strengths:\n`;
    job.resumeComparison.strengths.forEach((strength) => {
      context += `- ${strength}\n`;
    });
    context += "\n";

    context += `Areas to Address/Gaps:\n`;
    job.resumeComparison.gaps.forEach((gap) => {
      context += `- ${gap}\n`;
    });
    context += "\n";

    // Include original listing text if available
    if (job.listingText) {
      context += `ORIGINAL JOB LISTING:\n${job.listingText.substring(0, 2000)}\n`;
    }

    // Fetch user settings for personalized cover letter
    const settings = await ctx.runQuery(api.settings.get);
    const coverLetterSettings: CoverLetterSettings = settings
      ? {
          fullName: settings.fullName,
          seekingTraits: settings.seekingTraits,
          values: settings.values,
          avoids: settings.avoids,
        }
      : DEFAULT_SETTINGS;

    const prompt = buildCoverLetterPrompt(coverLetterSettings) + context;

    const { text, modelUsed } = await generateContent({
      modelId: args.modelId,
      prompt,
      json: true,
    });

    type RawCoverLetter = {
      opening?: string;
      bodyStrengths?: string;
      bodyValue?: string;
      closing?: string;
    };
    let coverLetter: RawCoverLetter;
    try {
      coverLetter = extractJson<RawCoverLetter>(text);
    } catch (e) {
      console.error("Failed to parse cover letter response:", text);
      throw new Error(`Failed to parse cover letter response: ${e}`);
    }

    const normalizedCoverLetter = {
      opening: coverLetter.opening ?? "Unable to generate opening.",
      bodyStrengths: coverLetter.bodyStrengths ?? "Unable to generate strengths paragraph.",
      bodyValue: coverLetter.bodyValue ?? "Unable to generate value paragraph.",
      closing: coverLetter.closing ?? "Unable to generate closing.",
      generatedAt: Date.now(),
      modelUsed,
    };

    // Save to database
    await ctx.runMutation(api.jobs.updateCoverLetter, {
      id: args.jobId,
      coverLetter: normalizedCoverLetter,
    });

    return normalizedCoverLetter;
  },
});
