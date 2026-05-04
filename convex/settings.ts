import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get the current settings (singleton)
export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("settings").first();
  },
});

// Check if settings exist (lightweight query for UI state)
export const exists = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db.query("settings").first();
    return settings !== null;
  },
});

// Save or update settings (singleton pattern)
export const save = mutation({
  args: {
    fullName: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    linkedIn: v.optional(v.string()),
    github: v.optional(v.string()),
    salaryMin: v.number(),
    salaryMax: v.number(),
    salaryWarning: v.number(),
    locations: v.array(v.string()),
    seekingTraits: v.array(v.string()),
    values: v.array(v.string()),
    avoids: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("settings").first();

    const settingsData = {
      fullName: args.fullName,
      email: args.email,
      phone: args.phone,
      linkedIn: args.linkedIn,
      github: args.github,
      salaryMin: args.salaryMin,
      salaryMax: args.salaryMax,
      salaryWarning: args.salaryWarning,
      locations: args.locations,
      seekingTraits: args.seekingTraits,
      values: args.values,
      avoids: args.avoids,
    };

    if (existing) {
      await ctx.db.patch(existing._id, settingsData);
      return existing._id;
    } else {
      return await ctx.db.insert("settings", settingsData);
    }
  },
});
