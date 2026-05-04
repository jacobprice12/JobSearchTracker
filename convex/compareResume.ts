import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { generateContent, extractJson } from "./lib/llm";

const COMPARISON_PROMPT = `You are analyzing how well a candidate's resume matches a job listing.

RESUME:
{resumeText}

JOB LISTING:
{listingText}

Analyze the fit across three categories. For each requirement extracted from the job listing, determine how well the resume demonstrates that requirement.

Match Levels:
- "strong": Clear, direct match with specific evidence in the resume
- "partial": Related experience or transferable skills that partially address the requirement
- "missing": No evidence found in the resume for this requirement

Return a JSON object with this exact structure:
{
  "technicalSkills": {
    "requirements": [
      {
        "requirement": "specific technical skill, technology, or tool from the listing",
        "matchLevel": "strong" | "partial" | "missing",
        "resumeEvidence": "direct quote or specific reference from resume showing this skill (null if missing)",
        "explanation": "1-2 sentence explanation of why this is a strong/partial/missing match"
      }
    ],
    "overallScore": 1-10
  },
  "experienceRequirements": {
    "requirements": [
      {
        "requirement": "years of experience, industry, role type, or specific experience requirement",
        "matchLevel": "strong" | "partial" | "missing",
        "resumeEvidence": "evidence from resume (null if missing)",
        "explanation": "analysis of match"
      }
    ],
    "overallScore": 1-10
  },
  "softSkills": {
    "requirements": [
      {
        "requirement": "soft skill, leadership quality, or behavioral requirement",
        "matchLevel": "strong" | "partial" | "missing",
        "resumeEvidence": "evidence from resume (null if missing)",
        "explanation": "analysis of match"
      }
    ],
    "overallScore": 1-10
  },
  "overallMatchScore": 1-100,
  "summary": "2-3 sentence executive summary of overall fit for this specific role",
  "strengths": ["top 3-5 strengths the candidate brings to this role"],
  "gaps": ["top 3-5 gaps or areas where the resume doesn't fully meet requirements"]
}

Guidelines:
- Extract EVERY distinct requirement from the job listing - be thorough
- Technical skills include: programming languages, frameworks, tools, platforms, methodologies
- Experience requirements include: years of experience, industry background, role types, team sizes, project types
- Soft skills include: communication, leadership, collaboration, problem-solving, mentioned qualities
- Be specific with resume evidence - quote relevant sections when possible
- Be honest but constructive about gaps - these help the candidate know what to address
- The overall score should reflect realistic likelihood of getting an interview
- Return ONLY valid JSON, no markdown code blocks`;

interface Requirement {
  requirement: string;
  matchLevel: "strong" | "partial" | "missing";
  resumeEvidence?: string;
  explanation: string;
}

interface Category {
  requirements: Requirement[];
  overallScore: number;
}

interface ComparisonResult {
  technicalSkills: Category;
  experienceRequirements: Category;
  softSkills: Category;
  overallMatchScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
}

function normalizeMatchLevel(
  level: string
): "strong" | "partial" | "missing" {
  const normalized = level?.toLowerCase?.() || "missing";
  if (normalized === "strong") return "strong";
  if (normalized === "partial") return "partial";
  return "missing";
}

function normalizeRequirement(req: Partial<Requirement>): Requirement {
  return {
    requirement: req.requirement || "Unknown requirement",
    matchLevel: normalizeMatchLevel(req.matchLevel || "missing"),
    resumeEvidence: req.resumeEvidence || undefined,
    explanation: req.explanation || "Unable to evaluate",
  };
}

function normalizeCategory(cat: Partial<Category>): Category {
  return {
    requirements: (cat.requirements || []).map(normalizeRequirement),
    overallScore: Math.max(1, Math.min(10, Math.round(cat.overallScore || 5))),
  };
}

function parseAndNormalizeComparison(text: string): ComparisonResult {
  const parsed = extractJson<{
    technicalSkills?: Partial<Category>;
    experienceRequirements?: Partial<Category>;
    softSkills?: Partial<Category>;
    overallMatchScore?: number;
    summary?: string;
    strengths?: unknown;
    gaps?: unknown;
  }>(text);

  return {
    technicalSkills: normalizeCategory(parsed.technicalSkills || {}),
    experienceRequirements: normalizeCategory(parsed.experienceRequirements || {}),
    softSkills: normalizeCategory(parsed.softSkills || {}),
    overallMatchScore: Math.max(1, Math.min(100, Math.round(parsed.overallMatchScore || 50))),
    summary: parsed.summary || "Unable to generate summary",
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    gaps: Array.isArray(parsed.gaps) ? parsed.gaps : [],
  };
}

export const compareWithListing = action({
  args: {
    jobId: v.id("jobs"),
    modelId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const resume = await ctx.runQuery(api.resume.get);
    if (!resume) {
      throw new Error("No resume uploaded. Please upload your resume first.");
    }

    const job = await ctx.runQuery(api.jobs.get, { id: args.jobId });
    if (!job) {
      throw new Error("Job not found");
    }
    if (!job.listingText) {
      throw new Error("Job listing text not found. Please add the listing first.");
    }

    const prompt = COMPARISON_PROMPT
      .replace("{resumeText}", resume.extractedText)
      .replace("{listingText}", job.listingText);

    const { text } = await generateContent({
      modelId: args.modelId,
      prompt,
      json: true,
    });

    // Parse and validate response
    let comparison: ComparisonResult;
    try {
      comparison = parseAndNormalizeComparison(text);
    } catch (e) {
      console.error("Failed to parse comparison response:", text);
      throw new Error(`Failed to parse comparison response: ${e}`);
    }

    // Save to job
    await ctx.runMutation(api.jobs.updateResumeComparison, {
      id: args.jobId,
      resumeComparison: {
        ...comparison,
        comparedAt: Date.now(),
      },
    });

    return comparison;
  },
});
