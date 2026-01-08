import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: {
    status: v.optional(
      v.union(
        v.literal("researching"),
        v.literal("applied"),
        v.literal("interviewing"),
        v.literal("offer"),
        v.literal("rejected")
      )
    ),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("jobs")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .collect();
    }
    return await ctx.db.query("jobs").order("desc").collect();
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
      createdAt: now,
      updatedAt: now,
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
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      parsedReport: args.parsedReport,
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
      v.literal("rejected")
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

    // Delete the job
    await ctx.db.delete(args.id);
  },
});
