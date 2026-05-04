import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Generate an upload URL for the PDF
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// Save or update the resume record (singleton pattern)
export const save = mutation({
  args: {
    storageId: v.id("_storage"),
    fileName: v.string(),
    fileSize: v.number(),
    extractedText: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("resume").first();
    const now = Date.now();

    const resumeData = {
      pdfStorageId: args.storageId,
      extractedText: args.extractedText,
      fileName: args.fileName,
      fileSize: args.fileSize,
      uploadedAt: now,
      extractedAt: now,
    };

    if (existing) {
      // Delete the old PDF from storage
      await ctx.storage.delete(existing.pdfStorageId);
      // Update existing record
      await ctx.db.patch(existing._id, resumeData);
      return existing._id;
    } else {
      // Create new record
      return await ctx.db.insert("resume", resumeData);
    }
  },
});

// Update just the extracted text (for re-extraction)
export const updateExtractedText = mutation({
  args: {
    extractedText: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("resume").first();
    if (!existing) {
      throw new Error("No resume found to update");
    }

    await ctx.db.patch(existing._id, {
      extractedText: args.extractedText,
      extractedAt: Date.now(),
    });
  },
});

// Get the current resume with PDF URL
export const get = query({
  args: {},
  handler: async (ctx) => {
    const resume = await ctx.db.query("resume").first();
    if (!resume) return null;

    const pdfUrl = await ctx.storage.getUrl(resume.pdfStorageId);
    return { ...resume, pdfUrl };
  },
});

// Check if a resume exists (lightweight query for UI state)
export const exists = query({
  args: {},
  handler: async (ctx) => {
    const resume = await ctx.db.query("resume").first();
    return resume !== null;
  },
});

// Delete the resume
export const remove = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("resume").first();
    if (existing) {
      await ctx.storage.delete(existing.pdfStorageId);
      await ctx.db.delete(existing._id);
    }
  },
});
