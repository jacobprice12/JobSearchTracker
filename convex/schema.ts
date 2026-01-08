import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  jobs: defineTable({
    companyName: v.string(),
    roleTitle: v.string(),
    status: v.union(
      v.literal("researching"),
      v.literal("applied"),
      v.literal("interviewing"),
      v.literal("offer"),
      v.literal("rejected")
    ),
    applicationDate: v.optional(v.number()),
    rawReport: v.string(),
    parsedReport: v.optional(
      v.object({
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
      })
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_status", ["status"]).index("by_createdAt", ["createdAt"]),

  interviews: defineTable({
    jobId: v.id("jobs"),
    type: v.string(),
    scheduledAt: v.number(),
    completedAt: v.optional(v.number()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_job", ["jobId"]),

  notes: defineTable({
    jobId: v.id("jobs"),
    content: v.string(),
    createdAt: v.number(),
  }).index("by_job", ["jobId"]),
});
