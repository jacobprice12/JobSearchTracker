import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Reusable validator for resume comparison requirement items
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

// Reusable validator for comparison category
const comparisonCategoryValidator = v.object({
  requirements: v.array(requirementValidator),
  overallScore: v.number(),
});

export default defineSchema({
  // Global resume storage (singleton - only one record)
  resume: defineTable({
    pdfStorageId: v.id("_storage"),
    extractedText: v.string(),
    fileName: v.string(),
    fileSize: v.number(),
    uploadedAt: v.number(),
    extractedAt: v.number(),
  }),

  // User settings (singleton - only one record)
  settings: defineTable({
    // Personal info
    fullName: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    linkedIn: v.optional(v.string()),
    github: v.optional(v.string()),

    // Salary preferences
    salaryMin: v.number(), // Target minimum (e.g., 160000)
    salaryMax: v.number(), // Target maximum (e.g., 180000)
    salaryWarning: v.number(), // Warning threshold (e.g., 140000)

    // Location preferences (ordered by preference)
    locations: v.array(v.string()),

    // Work style preferences
    seekingTraits: v.array(v.string()), // e.g., ["High autonomy", "Build end-to-end"]
    values: v.array(v.string()), // e.g., ["Fast-paced", "Minimal bureaucracy"]
    avoids: v.array(v.string()), // e.g., ["Pure coordination", "Micromanagement"]
  }),

  jobs: defineTable({
    companyName: v.string(),
    roleTitle: v.string(),
    status: v.union(
      v.literal("researching"),
      v.literal("applied"),
      v.literal("interviewing"),
      v.literal("offer"),
      v.literal("rejected"),
      v.literal("not_pursuing")
    ),
    applicationDate: v.optional(v.number()),
    rawReport: v.optional(v.string()),
    researchStatus: v.optional(v.union(v.literal("pending"), v.literal("complete"))),
    researchMethod: v.optional(v.union(v.literal("api"), v.literal("deep_research"))),
    researchInitiatedAt: v.optional(v.number()),
    companyWebsite: v.optional(v.string()),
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
        // Category scores (1-10 each) for company research
        categoryScores: v.optional(
          v.object({
            financialStability: v.number(), // Funding, runway, revenue health
            leadershipQuality: v.number(), // Executive stability, culture, Glassdoor signals
            marketStrength: v.number(), // Industry position, competitive landscape, momentum
            riskLevel: v.number(), // Inverse of red flag severity (10 = safe, 1 = risky)
          })
        ),
        overallScore: v.optional(v.number()), // 1-100 computed from category averages
        parsedAt: v.optional(v.number()), // Timestamp when the report was parsed
      })
    ),
    // Job listing evaluation fields
    listingText: v.optional(v.string()),
    listingUrl: v.optional(v.string()),
    listingEvaluation: v.optional(
      v.object({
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
        overallScore: v.optional(v.number()), // 1-100 computed from category averages
        manualEdits: v.optional(
          v.object({
            roleTypeAndAutonomy: v.optional(
              v.object({
                score: v.optional(v.number()),
                explanation: v.optional(v.number()),
              })
            ),
            workLocation: v.optional(
              v.object({
                score: v.optional(v.number()),
                explanation: v.optional(v.number()),
              })
            ),
            compensation: v.optional(
              v.object({
                score: v.optional(v.number()),
                explanation: v.optional(v.number()),
              })
            ),
            paceAndCulture: v.optional(
              v.object({
                score: v.optional(v.number()),
                explanation: v.optional(v.number()),
              })
            ),
            technicalNature: v.optional(
              v.object({
                score: v.optional(v.number()),
                explanation: v.optional(v.number()),
              })
            ),
            aiForwardSignals: v.optional(
              v.object({
                score: v.optional(v.number()),
                explanation: v.optional(v.number()),
              })
            ),
            scheduleAndTravel: v.optional(
              v.object({
                score: v.optional(v.number()),
                explanation: v.optional(v.number()),
              })
            ),
            redFlags: v.optional(
              v.object({
                score: v.optional(v.number()),
                explanation: v.optional(v.number()),
              })
            ),
            summary: v.optional(v.number()),
          })
        ),
      })
    ),
    // Resume comparison results
    resumeComparison: v.optional(
      v.object({
        technicalSkills: comparisonCategoryValidator,
        experienceRequirements: comparisonCategoryValidator,
        softSkills: comparisonCategoryValidator,
        overallMatchScore: v.number(),
        summary: v.string(),
        strengths: v.array(v.string()),
        gaps: v.array(v.string()),
        comparedAt: v.number(),
      })
    ),
    // Cover letter
    coverLetter: v.optional(
      v.object({
        opening: v.string(),
        bodyStrengths: v.string(),
        bodyValue: v.string(),
        closing: v.string(),
        generatedAt: v.number(),
        modelUsed: v.string(),
        manualEdits: v.optional(
          v.object({
            opening: v.optional(v.number()),
            bodyStrengths: v.optional(v.number()),
            bodyValue: v.optional(v.number()),
            closing: v.optional(v.number()),
          })
        ),
      })
    ),
    // Interest tracking
    interestLevel: v.optional(v.number()), // 1-5, null = unrated
    interestNote: v.optional(v.string()), // Short context note
    // Salary/Compensation tracking
    salaryMin: v.optional(v.number()),
    salaryMax: v.optional(v.number()),
    salaryType: v.optional(v.union(
      v.literal("annual"),
      v.literal("hourly"),
      v.literal("contract")
    )),
    equityOffered: v.optional(v.boolean()),
    equityNotes: v.optional(v.string()),
    totalCompNotes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_createdAt", ["createdAt"])
    .index("by_interestLevel", ["interestLevel"]),

  interviews: defineTable({
    jobId: v.id("jobs"),
    type: v.string(),
    scheduledAt: v.number(),
    completedAt: v.optional(v.number()),
    notes: v.optional(v.string()),
    speakers: v.optional(v.array(v.object({ name: v.string(), role: v.string() }))),
    questionsToAsk: v.optional(v.array(v.object({ text: v.string(), asked: v.boolean() }))),
    keyPoints: v.optional(v.array(v.string())),
    keyPointGroups: v.optional(v.array(v.object({
      category: v.string(),
      points: v.array(v.string()),
    }))),
    quickNotes: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_job", ["jobId"]),

  interviewTranscripts: defineTable({
    jobId: v.id("jobs"),
    interviewId: v.id("interviews"),
    title: v.optional(v.string()),
    titleCode: v.string(),
    status: v.union(
      v.literal("recording"),
      v.literal("transcribing"),
      v.literal("complete"),
      v.literal("failed")
    ),
    content: v.optional(v.string()),
    summary: v.optional(v.string()),
    actionItems: v.optional(v.array(v.string())),
    speakerCount: v.optional(v.number()),
    diarizationUsed: v.optional(v.boolean()),
    scriberrRecordingId: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_interview", ["interviewId"])
    .index("by_job", ["jobId"])
    .index("by_status", ["status"]),

  notes: defineTable({
    jobId: v.id("jobs"),
    content: v.string(),
    createdAt: v.number(),
  }).index("by_job", ["jobId"]),
});
