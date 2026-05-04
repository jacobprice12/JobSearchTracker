/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as activity from "../activity.js";
import type * as compareResume from "../compareResume.js";
import type * as evaluateListing from "../evaluateListing.js";
import type * as extractFromUrl from "../extractFromUrl.js";
import type * as extractResume from "../extractResume.js";
import type * as generateCoverLetter from "../generateCoverLetter.js";
import type * as interviews from "../interviews.js";
import type * as jobs from "../jobs.js";
import type * as lib_llm from "../lib/llm.js";
import type * as notes from "../notes.js";
import type * as parseReport from "../parseReport.js";
import type * as researchCompany from "../researchCompany.js";
import type * as resume from "../resume.js";
import type * as settings from "../settings.js";
import type * as summarizeTranscript from "../summarizeTranscript.js";
import type * as transcripts from "../transcripts.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  activity: typeof activity;
  compareResume: typeof compareResume;
  evaluateListing: typeof evaluateListing;
  extractFromUrl: typeof extractFromUrl;
  extractResume: typeof extractResume;
  generateCoverLetter: typeof generateCoverLetter;
  interviews: typeof interviews;
  jobs: typeof jobs;
  "lib/llm": typeof lib_llm;
  notes: typeof notes;
  parseReport: typeof parseReport;
  researchCompany: typeof researchCompany;
  resume: typeof resume;
  settings: typeof settings;
  summarizeTranscript: typeof summarizeTranscript;
  transcripts: typeof transcripts;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
