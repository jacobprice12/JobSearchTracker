import { query } from "./_generated/server";

export const getActivityData = query({
  handler: async (ctx) => {
    const [jobs, interviews] = await Promise.all([
      ctx.db.query("jobs").collect(),
      ctx.db.query("interviews").collect(),
    ]);

    return {
      jobs: jobs.map((j) => ({
        createdAt: j.createdAt,
        applicationDate: j.applicationDate,
        researchCompletedAt:
          j.researchStatus === "complete" ? j.researchInitiatedAt : undefined,
        evaluatedAt: j.listingEvaluation?.evaluatedAt,
        comparedAt: j.resumeComparison?.comparedAt,
        coverLetterAt: j.coverLetter?.generatedAt,
      })),
      interviews: interviews.map((i) => ({
        createdAt: i.createdAt,
        completedAt: i.completedAt,
      })),
    };
  },
});
