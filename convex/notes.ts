import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listByJob = query({
  args: { jobId: v.id("jobs") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("notes")
      .withIndex("by_job", (q) => q.eq("jobId", args.jobId))
      .collect();
  },
});

export const create = mutation({
  args: {
    jobId: v.id("jobs"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("notes", {
      jobId: args.jobId,
      content: args.content,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("notes"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { content: args.content });
  },
});

export const remove = mutation({
  args: { id: v.id("notes") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
