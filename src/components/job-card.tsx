"use client";

import { JobStatus } from "@/components/status-badge";
import { Id } from "../../convex/_generated/dataModel";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { IconAlertTriangle, IconClock } from "@tabler/icons-react";
import { StarRating } from "@/components/star-rating";
import { StatusIcon } from "@/components/status-icon";
import { SalaryBadge } from "@/components/salary-badge";
import { MatchMeter } from "@/components/match-meter";
import { ScoreTrio } from "@/components/score-trio";

const statusConfig: Record<
  JobStatus,
  {
    label: string;
    gradient: string;
    hoverGradient: string;
    dotColor: string;
    labelColor: string;
    borderGlow: string;
  }
> = {
  researching: {
    label: "Researching",
    gradient:
      "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-100/60 via-transparent to-transparent dark:from-slate-800/30",
    hoverGradient:
      "group-hover:from-slate-200/70 dark:group-hover:from-slate-700/40",
    dotColor: "bg-slate-400 dark:bg-slate-500",
    labelColor: "text-slate-500 dark:text-slate-400",
    borderGlow:
      "hover:shadow-[0_0_0_1px_var(--status-slate-glow),0_8px_30px_-5px_var(--status-slate-glow-spread)]",
  },
  applied: {
    label: "Applied",
    gradient:
      "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/60 via-transparent to-transparent dark:from-blue-900/25",
    hoverGradient:
      "group-hover:from-blue-200/70 dark:group-hover:from-blue-800/35",
    dotColor: "bg-blue-500 dark:bg-blue-400",
    labelColor: "text-blue-600 dark:text-blue-400",
    borderGlow:
      "hover:shadow-[0_0_0_1px_var(--status-blue-glow),0_8px_30px_-5px_var(--status-blue-glow-spread)]",
  },
  interviewing: {
    label: "Interviewing",
    gradient:
      "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-100/60 via-transparent to-transparent dark:from-amber-900/25",
    hoverGradient:
      "group-hover:from-amber-200/70 dark:group-hover:from-amber-800/35",
    dotColor: "bg-amber-500 dark:bg-amber-400",
    labelColor: "text-amber-600 dark:text-amber-500",
    borderGlow:
      "hover:shadow-[0_0_0_1px_var(--status-amber-glow),0_8px_30px_-5px_var(--status-amber-glow-spread)]",
  },
  offer: {
    label: "Offer",
    gradient:
      "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-100/60 via-transparent to-transparent dark:from-emerald-900/25",
    hoverGradient:
      "group-hover:from-emerald-200/70 dark:group-hover:from-emerald-800/35",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
    labelColor: "text-emerald-600 dark:text-emerald-500",
    borderGlow:
      "hover:shadow-[0_0_0_1px_var(--status-emerald-glow),0_8px_30px_-5px_var(--status-emerald-glow-spread)]",
  },
  rejected: {
    label: "Rejected",
    gradient:
      "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-red-50/50 via-transparent to-transparent dark:from-red-950/20",
    hoverGradient:
      "group-hover:from-red-100/60 dark:group-hover:from-red-900/30",
    dotColor: "bg-red-400 dark:bg-red-500",
    labelColor: "text-red-500/80 dark:text-red-400/80",
    borderGlow:
      "hover:shadow-[0_0_0_1px_var(--status-red-glow),0_8px_30px_-5px_var(--status-red-glow-spread)]",
  },
  not_pursuing: {
    label: "Not Pursuing",
    gradient:
      "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-50/50 via-transparent to-transparent dark:from-violet-950/20",
    hoverGradient:
      "group-hover:from-violet-100/60 dark:group-hover:from-violet-900/30",
    dotColor: "bg-violet-500 dark:bg-violet-400",
    labelColor: "text-violet-500/80 dark:text-violet-400/80",
    borderGlow:
      "hover:shadow-[0_0_0_1px_var(--status-violet-glow),0_8px_30px_-5px_var(--status-violet-glow-spread)]",
  },
};

interface JobCardProps {
  id: Id<"jobs">;
  companyName: string;
  roleTitle: string;
  status: JobStatus;
  applicationDate?: number;
  createdAt: number;
  hasRedFlags?: boolean;
  redFlagCount?: number;
  researchStatus?: "pending" | "complete";
  interestLevel?: number;
  interestNote?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryType?: "annual" | "hourly" | "contract";
  equityOffered?: boolean;
  resumeMatchScore?: number;
  listingEvaluationScore?: number;
  companyResearchScore?: number;
}

// Check if any score exists
function hasAnyScore(
  resumeMatchScore?: number,
  listingEvaluationScore?: number,
  companyResearchScore?: number
): boolean {
  return resumeMatchScore !== undefined ||
         listingEvaluationScore !== undefined ||
         companyResearchScore !== undefined;
}

// Get average score for the match meter (visual indicator)
function getAverageScore(
  resumeMatchScore?: number,
  listingEvaluationScore?: number,
  companyResearchScore?: number
): number | undefined {
  const scores = [resumeMatchScore, listingEvaluationScore, companyResearchScore].filter(
    (s): s is number => s !== undefined
  );
  if (scores.length === 0) return undefined;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export function JobCard({
  id,
  companyName,
  roleTitle,
  status,
  applicationDate,
  createdAt,
  redFlagCount = 0,
  researchStatus,
  interestLevel,
  interestNote,
  salaryMin,
  salaryMax,
  salaryType,
  equityOffered,
  resumeMatchScore,
  listingEvaluationScore,
  companyResearchScore,
}: JobCardProps) {
  const timeAgo = formatDistanceToNow(new Date(createdAt), {
    addSuffix: false,
  });
  const appliedAgo = applicationDate
    ? formatDistanceToNow(new Date(applicationDate), { addSuffix: false })
    : null;
  const config = statusConfig[status];
  const showScores = hasAnyScore(resumeMatchScore, listingEvaluationScore, companyResearchScore);
  const avgScore = getAverageScore(resumeMatchScore, listingEvaluationScore, companyResearchScore);

  return (
    <Link href={`/jobs/${id}`} className="group block h-full">
      <div
        className={cn(
          // Base card
          "relative h-full overflow-hidden rounded-2xl border border-border/50 bg-card",
          "transition-all duration-300 ease-out",
          // Gradient wash for status atmosphere
          config.gradient,
          config.hoverGradient,
          // Hover effects
          "hover:scale-[1.02] hover:border-border/80",
          config.borderGlow,
          // Focus state
          "group-focus-visible:outline-none group-focus-visible:ring-2 group-focus-visible:ring-ring/30 group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background"
        )}
      >
        {/* Match meter - left edge */}
        {avgScore !== undefined && (
          <MatchMeter score={avgScore} size="md" animate />
        )}

        {/* Inner content with padding */}
        <div className={cn(
          "relative flex h-full flex-col p-5 pt-4",
          avgScore !== undefined && "pl-7"
        )}>
          {/* Top row: status icon + score + stars */}
          <div className="mb-4 flex items-center justify-between">
            {/* Status icon */}
            <StatusIcon
              status={status}
              size="md"
              className="group-hover:scale-125"
            />

            {/* Scores and Stars */}
            <div className="flex items-center gap-2">
              {showScores && (
                <ScoreTrio
                  resumeMatchScore={resumeMatchScore}
                  listingEvaluationScore={listingEvaluationScore}
                  companyResearchScore={companyResearchScore}
                  size="sm"
                />
              )}
              <StarRating value={interestLevel} size="sm" readonly />
            </div>
          </div>

          {/* Main content */}
          <div className="flex-1">
            {/* Company name - hero typography */}
            <h3 className="truncate text-lg font-bold tracking-tight text-foreground">
              {companyName}
            </h3>

            {/* Role title */}
            <p className="mt-1 truncate text-sm text-muted-foreground/90">
              {roleTitle}
            </p>
          </div>

          {/* Interest note preview */}
          {interestNote && (
            <p className="mt-3 truncate text-xs italic text-muted-foreground/70">
              {interestNote.length > 50
                ? `${interestNote.slice(0, 50)}...`
                : interestNote}
            </p>
          )}

          {/* Metadata footer */}
          <div className="mt-4 flex items-end justify-between gap-2">
            {/* Time info - monospace for editorial feel */}
            <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground/70">
              <span>{timeAgo} ago</span>
              {appliedAgo && (
                <span className="text-blue-500/70 dark:text-blue-400/70">
                  · applied {appliedAgo}
                </span>
              )}
              {/* Salary badge */}
              {(salaryMin || salaryMax) && (
                <SalaryBadge
                  min={salaryMin}
                  max={salaryMax}
                  type={salaryType}
                  equity={equityOffered}
                  size="sm"
                />
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Awaiting report indicator */}
              {researchStatus === "pending" && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-amber-600/80 dark:text-amber-400/70">
                  <IconClock className="size-3" />
                  Awaiting Report
                </span>
              )}

              {/* Red flags indicator */}
              {redFlagCount > 0 && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-red-500/80 dark:text-red-400/70">
                  <IconAlertTriangle className="size-3" />
                  {redFlagCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
