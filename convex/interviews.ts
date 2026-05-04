import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listByJob = query({
  args: { jobId: v.id("jobs") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("interviews")
      .withIndex("by_job", (q) => q.eq("jobId", args.jobId))
      .collect();
  },
});

export const create = mutation({
  args: {
    jobId: v.id("jobs"),
    type: v.string(),
    scheduledAt: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("interviews", {
      jobId: args.jobId,
      type: args.type,
      scheduledAt: args.scheduledAt,
      notes: args.notes,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("interviews"),
    type: v.optional(v.string()),
    scheduledAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );
    await ctx.db.patch(id, filteredUpdates);
  },
});

export const remove = mutation({
  args: { id: v.id("interviews") },
  handler: async (ctx, args) => {
    const transcripts = await ctx.db
      .query("interviewTranscripts")
      .withIndex("by_interview", (q) => q.eq("interviewId", args.id))
      .collect();
    for (const transcript of transcripts) {
      await ctx.db.delete(transcript._id);
    }

    await ctx.db.delete(args.id);
  },
});

export const get = query({
  args: { id: v.id("interviews") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getWithJob = query({
  args: { id: v.id("interviews") },
  handler: async (ctx, args) => {
    const interview = await ctx.db.get(args.id);
    if (!interview) return null;
    const job = await ctx.db.get(interview.jobId);
    if (!job) return null;
    return {
      interview,
      job: {
        _id: job._id,
        companyName: job.companyName,
        roleTitle: job.roleTitle,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryType: job.salaryType,
        listingUrl: job.listingUrl,
      },
    };
  },
});

export const getPreviousInChain = query({
  args: { id: v.id("interviews") },
  handler: async (ctx, args) => {
    const current = await ctx.db.get(args.id);
    if (!current) return null;

    const siblings = await ctx.db
      .query("interviews")
      .withIndex("by_job", (q) => q.eq("jobId", current.jobId))
      .collect();

    // Find the most recent interview scheduled before this one
    const previous = siblings
      .filter((i) => i.scheduledAt < current.scheduledAt)
      .sort((a, b) => b.scheduledAt - a.scheduledAt)[0];

    if (!previous) return null;

    const keyPointGroups = previous.keyPointGroups ??
      (previous.keyPoints?.length
        ? [{ category: "General", points: previous.keyPoints }]
        : []);

    return {
      _id: previous._id,
      type: previous.type,
      scheduledAt: previous.scheduledAt,
      keyPointGroups,
      questionsToAsk: previous.questionsToAsk ?? [],
    };
  },
});

export const updateSpeakers = mutation({
  args: {
    id: v.id("interviews"),
    speakers: v.array(v.object({ name: v.string(), role: v.string() })),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { speakers: args.speakers });
  },
});

export const updateQuestionsToAsk = mutation({
  args: {
    id: v.id("interviews"),
    questionsToAsk: v.array(v.object({ text: v.string(), asked: v.boolean() })),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { questionsToAsk: args.questionsToAsk });
  },
});

export const updateKeyPoints = mutation({
  args: {
    id: v.id("interviews"),
    keyPoints: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { keyPoints: args.keyPoints });
  },
});

export const updateKeyPointGroups = mutation({
  args: {
    id: v.id("interviews"),
    keyPointGroups: v.array(v.object({
      category: v.string(),
      points: v.array(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { keyPointGroups: args.keyPointGroups });
  },
});

export const updateQuickNotes = mutation({
  args: {
    id: v.id("interviews"),
    quickNotes: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { quickNotes: args.quickNotes });
  },
});

// Get all upcoming interviews (scheduled in the future, not completed) with job details
export const listUpcoming = query({
  handler: async (ctx) => {
    const now = Date.now();

    // Get all interviews
    const allInterviews = await ctx.db.query("interviews").collect();

    // Filter for upcoming, uncompleted interviews
    const upcomingInterviews = allInterviews.filter(
      (interview) => interview.scheduledAt > now && !interview.completedAt
    );

    // Sort by scheduledAt to get the soonest first
    upcomingInterviews.sort((a, b) => a.scheduledAt - b.scheduledAt);

    // Fetch job details for each interview
    const interviewsWithJobs = await Promise.all(
      upcomingInterviews.map(async (interview) => {
        const job = await ctx.db.get(interview.jobId);
        if (!job) return null;
        return {
          interview,
          job: {
            _id: job._id,
            companyName: job.companyName,
            roleTitle: job.roleTitle,
          },
        };
      })
    );

    // Filter out any null results (where job was deleted)
    return interviewsWithJobs.filter(
      (item): item is NonNullable<typeof item> => item !== null
    );
  },
});
