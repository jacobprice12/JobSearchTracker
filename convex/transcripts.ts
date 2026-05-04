import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listByInterview = query({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("interviewTranscripts")
      .withIndex("by_interview", (q) => q.eq("interviewId", args.interviewId))
      .collect();
  },
});

export const get = query({
  args: { id: v.id("interviewTranscripts") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const createSession = mutation({
  args: {
    jobId: v.id("jobs"),
    interviewId: v.id("interviews"),
    title: v.optional(v.string()),
    titleCode: v.string(),
    speakerCount: v.optional(v.number()),
    diarizationUsed: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("interviewTranscripts", {
      jobId: args.jobId,
      interviewId: args.interviewId,
      title: args.title,
      titleCode: args.titleCode,
      status: "recording",
      speakerCount: args.speakerCount,
      diarizationUsed: args.diarizationUsed,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const setStatus = mutation({
  args: {
    id: v.id("interviewTranscripts"),
    status: v.union(
      v.literal("recording"),
      v.literal("transcribing"),
      v.literal("complete"),
      v.literal("failed")
    ),
    title: v.optional(v.string()),
    scriberrRecordingId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});

export const updateFromScriberr = mutation({
  args: {
    id: v.id("interviewTranscripts"),
    title: v.optional(v.string()),
    scriberrRecordingId: v.optional(v.string()),
    content: v.optional(v.string()),
    speakerCount: v.optional(v.number()),
    diarizationUsed: v.optional(v.boolean()),
    status: v.optional(
      v.union(
        v.literal("recording"),
        v.literal("transcribing"),
        v.literal("complete"),
        v.literal("failed")
      )
    ),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );
    await ctx.db.patch(id, {
      ...filteredUpdates,
      updatedAt: Date.now(),
    });
  },
});

export const updateSummary = mutation({
  args: {
    id: v.id("interviewTranscripts"),
    summary: v.string(),
    actionItems: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      summary: args.summary,
      actionItems: args.actionItems,
      updatedAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("interviewTranscripts") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
