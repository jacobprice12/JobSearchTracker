import { v } from "convex/values";
import { action } from "./_generated/server";
import { generateContent } from "./lib/llm";

// PDF extraction is Gemini-only (OpenAI doesn't support inline PDFs in this app yet)
const PDF_EXTRACT_MODEL_ID = "gemini:gemini-2.5-flash";

// Helper function for base64 encoding
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const EXTRACTION_PROMPT = `Extract ALL text content from this resume PDF.

Preserve the structure and formatting as much as possible, including:
- Contact information (name, email, phone, location, links)
- Professional summary or objective
- Work experience (company names, titles, dates, descriptions)
- Education (schools, degrees, dates)
- Skills (technical, soft, certifications)
- Any other sections present

Return the extracted text only, maintaining the logical structure with clear section headings.
Do not add any commentary or analysis - just extract the content.`;

export const extractTextFromPdf = action({
  args: {
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const pdfBlob = await ctx.storage.get(args.storageId);
    if (!pdfBlob) {
      throw new Error("PDF not found in storage");
    }

    const arrayBuffer = await pdfBlob.arrayBuffer();
    const base64Data = arrayBufferToBase64(arrayBuffer);

    const { text } = await generateContent({
      modelId: PDF_EXTRACT_MODEL_ID,
      parts: [
        { type: "text", text: EXTRACTION_PROMPT },
        { type: "pdf", base64: base64Data },
      ],
    });

    if (!text || text.trim().length === 0) {
      throw new Error("Failed to extract text from PDF - empty response");
    }

    return text;
  },
});
