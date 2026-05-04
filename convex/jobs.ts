import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: {
    statuses: v.optional(
      v.array(
        v.union(
          v.literal("researching"),
          v.literal("applied"),
          v.literal("interviewing"),
          v.literal("offer"),
          v.literal("rejected"),
          v.literal("not_pursuing")
        )
      )
    ),
    minInterestLevel: v.optional(v.number()), // 1-5 or null for unrated
  },
  handler: async (ctx, args) => {
    // Always return jobs sorted by createdAt desc - sorting is done client-side for instant feedback
    let jobs = await ctx.db.query("jobs").order("desc").collect();

    // Filter by statuses (if provided and not empty)
    if (args.statuses && args.statuses.length > 0) {
      jobs = jobs.filter((job) => args.statuses!.includes(job.status));
    }

    // Filter by minimum interest level
    if (args.minInterestLevel !== undefined) {
      if (args.minInterestLevel === 0) {
        // 0 means "unrated only"
        jobs = jobs.filter((job) => job.interestLevel === undefined);
      } else {
        jobs = jobs.filter(
          (job) =>
            job.interestLevel !== undefined &&
            job.interestLevel >= args.minInterestLevel!
        );
      }
    }

    return jobs;
  },
});

export const get = query({
  args: { id: v.id("jobs") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
    companyName: v.string(),
    roleTitle: v.string(),
    rawReport: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("jobs", {
      companyName: args.companyName,
      roleTitle: args.roleTitle,
      rawReport: args.rawReport,
      status: "researching",
      researchStatus: "complete",
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Create job with minimal info (no research initiated yet)
export const createSimple = mutation({
  args: {
    companyName: v.string(),
    roleTitle: v.string(),
    listingUrl: v.optional(v.string()),
    companyWebsite: v.optional(v.string()),
    salaryMin: v.optional(v.number()),
    salaryMax: v.optional(v.number()),
    salaryType: v.optional(v.union(
      v.literal("annual"),
      v.literal("hourly"),
      v.literal("contract")
    )),
    equityOffered: v.optional(v.boolean()),
    equityNotes: v.optional(v.string()),
    listingText: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("jobs", {
      companyName: args.companyName,
      roleTitle: args.roleTitle,
      listingUrl: args.listingUrl,
      companyWebsite: args.companyWebsite,
      salaryMin: args.salaryMin,
      salaryMax: args.salaryMax,
      salaryType: args.salaryType,
      equityOffered: args.equityOffered,
      equityNotes: args.equityNotes,
      listingText: args.listingText,
      status: "researching",
      // researchStatus is undefined = not started
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Initiate research on existing job (sets pending status)
export const initiateResearch = mutation({
  args: {
    id: v.id("jobs"),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) {
      throw new Error("Job not found");
    }

    const now = Date.now();
    await ctx.db.patch(args.id, {
      researchStatus: "pending",
      researchInitiatedAt: now,
      updatedAt: now,
    });
  },
});

// Cancel pending research (clears pending status without deleting any data)
export const cancelResearch = mutation({
  args: {
    id: v.id("jobs"),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) {
      throw new Error("Job not found");
    }

    await ctx.db.patch(args.id, {
      researchStatus: undefined,
      researchInitiatedAt: undefined,
      updatedAt: Date.now(),
    });
  },
});

// Create job when research is initiated (no report yet)
export const createPendingResearch = mutation({
  args: {
    companyName: v.string(),
    roleTitle: v.string(),
    listingUrl: v.optional(v.string()),
    companyWebsite: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("jobs", {
      companyName: args.companyName,
      roleTitle: args.roleTitle,
      listingUrl: args.listingUrl,
      companyWebsite: args.companyWebsite,
      status: "researching",
      researchStatus: "pending",
      researchInitiatedAt: now,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Upload report to existing job (from manual deep research)
export const uploadReport = mutation({
  args: {
    id: v.id("jobs"),
    rawReport: v.string(),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) {
      throw new Error("Job not found");
    }

    await ctx.db.patch(args.id, {
      rawReport: args.rawReport,
      researchStatus: "complete",
      researchMethod: "deep_research",
      updatedAt: Date.now(),
    });
  },
});

// Save API-generated research to existing job
export const saveApiResearch = mutation({
  args: {
    id: v.id("jobs"),
    rawReport: v.string(),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) {
      throw new Error("Job not found");
    }

    await ctx.db.patch(args.id, {
      rawReport: args.rawReport,
      researchStatus: "complete",
      researchMethod: "api",
      updatedAt: Date.now(),
    });
  },
});

export const updateParsedReport = mutation({
  args: {
    id: v.id("jobs"),
    parsedReport: v.object({
      financialHealth: v.object({
        fundingHistory: v.optional(v.string()),
        runwayOrProfitability: v.optional(v.string()),
        revenueModel: v.optional(v.string()),
        recentLayoffs: v.optional(v.string()),
        customerConcentration: v.optional(v.string()),
      }),
      leadershipCulture: v.object({
        executiveStability: v.optional(v.string()),
        founderInvolvement: v.optional(v.string()),
        glassdoorSummary: v.optional(v.string()),
        remoteWorkCulture: v.optional(v.string()),
      }),
      marketPosition: v.object({
        industry: v.optional(v.string()),
        competitiveLandscape: v.optional(v.string()),
        recentNews: v.optional(v.string()),
      }),
      publicCompanyData: v.optional(
        v.object({
          stockPerformance: v.optional(v.string()),
          earningsHighlights: v.optional(v.string()),
          analystSentiment: v.optional(v.string()),
        })
      ),
      redFlags: v.array(v.string()),
      summary: v.string(),
      concerns: v.array(v.string()),
      categoryScores: v.optional(
        v.object({
          financialStability: v.number(),
          leadershipQuality: v.number(),
          marketStrength: v.number(),
          riskLevel: v.number(),
        })
      ),
      overallScore: v.optional(v.number()),
      parsedAt: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      parsedReport: args.parsedReport,
      updatedAt: Date.now(),
    });
  },
});

export const updateListingEvaluation = mutation({
  args: {
    id: v.id("jobs"),
    listingText: v.string(),
    listingUrl: v.optional(v.string()),
    listingEvaluation: v.object({
      roleTypeAndAutonomy: v.object({
        score: v.number(),
        explanation: v.string(),
      }),
      workLocation: v.object({
        score: v.number(),
        explanation: v.string(),
      }),
      compensation: v.object({
        score: v.number(),
        explanation: v.string(),
      }),
      paceAndCulture: v.object({
        score: v.number(),
        explanation: v.string(),
      }),
      technicalNature: v.object({
        score: v.number(),
        explanation: v.string(),
      }),
      aiForwardSignals: v.object({
        score: v.number(),
        explanation: v.string(),
      }),
      scheduleAndTravel: v.object({
        score: v.number(),
        explanation: v.string(),
      }),
      redFlags: v.object({
        score: v.number(),
        explanation: v.string(),
      }),
      summary: v.string(),
      evaluatedAt: v.number(),
      overallScore: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      listingText: args.listingText,
      listingUrl: args.listingUrl,
      listingEvaluation: args.listingEvaluation,
      updatedAt: Date.now(),
    });
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("jobs"),
    status: v.union(
      v.literal("researching"),
      v.literal("applied"),
      v.literal("interviewing"),
      v.literal("offer"),
      v.literal("rejected"),
      v.literal("not_pursuing")
    ),
    applicationDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const updates: Record<string, unknown> = {
      status: args.status,
      updatedAt: Date.now(),
    };
    if (args.applicationDate !== undefined) {
      updates.applicationDate = args.applicationDate;
    }
    await ctx.db.patch(args.id, updates);
  },
});

// Field-level update mutations for inline editing
const EVALUATION_CATEGORIES = [
  "roleTypeAndAutonomy",
  "workLocation",
  "compensation",
  "paceAndCulture",
  "technicalNature",
  "aiForwardSignals",
  "scheduleAndTravel",
  "redFlags",
] as const;

type EvaluationCategory = (typeof EVALUATION_CATEGORIES)[number];

export const updateEvaluationScore = mutation({
  args: {
    id: v.id("jobs"),
    category: v.string(),
    score: v.number(),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job || !job.listingEvaluation) {
      throw new Error("Job or evaluation not found");
    }

    const category = args.category as EvaluationCategory;
    if (!EVALUATION_CATEGORIES.includes(category)) {
      throw new Error("Invalid category");
    }

    const evaluation = { ...job.listingEvaluation };
    const categoryData = { ...evaluation[category] };
    categoryData.score = Math.max(1, Math.min(10, Math.round(args.score)));
    evaluation[category] = categoryData;

    // Track the manual edit
    const manualEdits = { ...(evaluation.manualEdits || {}) };
    const categoryEdits = { ...(manualEdits[category] || {}) };
    categoryEdits.score = Date.now();
    manualEdits[category] = categoryEdits;
    evaluation.manualEdits = manualEdits;

    await ctx.db.patch(args.id, {
      listingEvaluation: evaluation,
      updatedAt: Date.now(),
    });
  },
});

export const updateEvaluationExplanation = mutation({
  args: {
    id: v.id("jobs"),
    category: v.string(),
    explanation: v.string(),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job || !job.listingEvaluation) {
      throw new Error("Job or evaluation not found");
    }

    const category = args.category as EvaluationCategory;
    if (!EVALUATION_CATEGORIES.includes(category)) {
      throw new Error("Invalid category");
    }

    const evaluation = { ...job.listingEvaluation };
    const categoryData = { ...evaluation[category] };
    categoryData.explanation = args.explanation;
    evaluation[category] = categoryData;

    // Track the manual edit
    const manualEdits = { ...(evaluation.manualEdits || {}) };
    const categoryEdits = { ...(manualEdits[category] || {}) };
    categoryEdits.explanation = Date.now();
    manualEdits[category] = categoryEdits;
    evaluation.manualEdits = manualEdits;

    await ctx.db.patch(args.id, {
      listingEvaluation: evaluation,
      updatedAt: Date.now(),
    });
  },
});

export const updateEvaluationSummary = mutation({
  args: {
    id: v.id("jobs"),
    summary: v.string(),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job || !job.listingEvaluation) {
      throw new Error("Job or evaluation not found");
    }

    const evaluation = { ...job.listingEvaluation };
    evaluation.summary = args.summary;

    // Track the manual edit
    const manualEdits = { ...(evaluation.manualEdits || {}) };
    manualEdits.summary = Date.now();
    evaluation.manualEdits = manualEdits;

    await ctx.db.patch(args.id, {
      listingEvaluation: evaluation,
      updatedAt: Date.now(),
    });
  },
});

// Validator for resume comparison requirement items
const requirementValidator = v.object({
  requirement: v.string(),
  matchLevel: v.union(
    v.literal("strong"),
    v.literal("partial"),
    v.literal("missing")
  ),
  resumeEvidence: v.optional(v.string()),
  explanation: v.string(),
});

// Validator for comparison category
const comparisonCategoryValidator = v.object({
  requirements: v.array(requirementValidator),
  overallScore: v.number(),
});

export const updateResumeComparison = mutation({
  args: {
    id: v.id("jobs"),
    resumeComparison: v.object({
      technicalSkills: comparisonCategoryValidator,
      experienceRequirements: comparisonCategoryValidator,
      softSkills: comparisonCategoryValidator,
      overallMatchScore: v.number(),
      summary: v.string(),
      strengths: v.array(v.string()),
      gaps: v.array(v.string()),
      comparedAt: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      resumeComparison: args.resumeComparison,
      updatedAt: Date.now(),
    });
  },
});

// Cover letter mutations
export const updateCoverLetter = mutation({
  args: {
    id: v.id("jobs"),
    coverLetter: v.object({
      opening: v.string(),
      bodyStrengths: v.string(),
      bodyValue: v.string(),
      closing: v.string(),
      generatedAt: v.number(),
      modelUsed: v.string(),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      coverLetter: args.coverLetter,
      updatedAt: Date.now(),
    });
  },
});

const COVER_LETTER_FIELDS = [
  "opening",
  "bodyStrengths",
  "bodyValue",
  "closing",
] as const;

type CoverLetterField = (typeof COVER_LETTER_FIELDS)[number];

export const updateCoverLetterField = mutation({
  args: {
    id: v.id("jobs"),
    field: v.string(),
    value: v.string(),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job || !job.coverLetter) {
      throw new Error("Job or cover letter not found");
    }

    const field = args.field as CoverLetterField;
    if (!COVER_LETTER_FIELDS.includes(field)) {
      throw new Error("Invalid field");
    }

    const coverLetter = { ...job.coverLetter };
    coverLetter[field] = args.value;

    // Track the manual edit
    const manualEdits = { ...(coverLetter.manualEdits || {}) };
    manualEdits[field] = Date.now();
    coverLetter.manualEdits = manualEdits;

    await ctx.db.patch(args.id, {
      coverLetter,
      updatedAt: Date.now(),
    });
  },
});

export const updateBasicInfo = mutation({
  args: {
    id: v.id("jobs"),
    companyName: v.string(),
    roleTitle: v.string(),
    listingUrl: v.optional(v.string()),
    companyWebsite: v.optional(v.string()),
    salaryMin: v.optional(v.number()),
    salaryMax: v.optional(v.number()),
    salaryType: v.optional(v.union(
      v.literal("annual"),
      v.literal("hourly"),
      v.literal("contract")
    )),
    equityOffered: v.optional(v.boolean()),
    equityNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) throw new Error("Job not found");

    if (!args.companyName.trim() || !args.roleTitle.trim()) {
      throw new Error("Company name and role title are required");
    }

    await ctx.db.patch(args.id, {
      companyName: args.companyName.trim(),
      roleTitle: args.roleTitle.trim(),
      listingUrl: args.listingUrl?.trim() || undefined,
      companyWebsite: args.companyWebsite?.trim() || undefined,
      salaryMin: args.salaryMin,
      salaryMax: args.salaryMax,
      salaryType: args.salaryType,
      equityOffered: args.equityOffered,
      equityNotes: args.equityNotes?.trim() || undefined,
      updatedAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("jobs") },
  handler: async (ctx, args) => {
    // Delete related interviews
    const interviews = await ctx.db
      .query("interviews")
      .withIndex("by_job", (q) => q.eq("jobId", args.id))
      .collect();
    for (const interview of interviews) {
      await ctx.db.delete(interview._id);
    }

    // Delete related notes
    const notes = await ctx.db
      .query("notes")
      .withIndex("by_job", (q) => q.eq("jobId", args.id))
      .collect();
    for (const note of notes) {
      await ctx.db.delete(note._id);
    }

    // Delete related transcripts
    const transcripts = await ctx.db
      .query("interviewTranscripts")
      .withIndex("by_job", (q) => q.eq("jobId", args.id))
      .collect();
    for (const transcript of transcripts) {
      await ctx.db.delete(transcript._id);
    }

    // Delete the job
    await ctx.db.delete(args.id);
  },
});

export const updateInterest = mutation({
  args: {
    id: v.id("jobs"),
    interestLevel: v.optional(v.number()), // 1-5 or undefined to clear
    interestNote: v.optional(v.string()), // Short context note or undefined to clear
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) {
      throw new Error("Job not found");
    }

    // Validate interest level
    if (args.interestLevel !== undefined) {
      if (args.interestLevel < 1 || args.interestLevel > 5) {
        throw new Error("Interest level must be between 1 and 5");
      }
    }

    await ctx.db.patch(args.id, {
      interestLevel: args.interestLevel,
      interestNote: args.interestNote,
      updatedAt: Date.now(),
    });
  },
});

// Backfill mutation to compute overallScore for existing listing evaluations
export const backfillListingEvaluationScores = mutation({
  args: {},
  handler: async (ctx) => {
    const jobs = await ctx.db.query("jobs").collect();
    let updated = 0;

    for (const job of jobs) {
      if (job.listingEvaluation && job.listingEvaluation.overallScore === undefined) {
        const scores = [
          job.listingEvaluation.roleTypeAndAutonomy.score,
          job.listingEvaluation.workLocation.score,
          job.listingEvaluation.compensation.score,
          job.listingEvaluation.paceAndCulture.score,
          job.listingEvaluation.technicalNature.score,
          job.listingEvaluation.aiForwardSignals.score,
          job.listingEvaluation.scheduleAndTravel.score,
          job.listingEvaluation.redFlags.score,
        ];
        const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
        const overallScore = Math.round(avgScore * 10);

        await ctx.db.patch(job._id, {
          listingEvaluation: {
            ...job.listingEvaluation,
            overallScore,
          },
        });
        updated++;
      }
    }

    return { updated, total: jobs.length };
  },
});
