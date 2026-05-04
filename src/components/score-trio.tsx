"use client";

import { cn } from "@/lib/utils";
import { getMatchScoreColor } from "@/components/match-meter";

interface ScoreTrioProps {
  resumeMatchScore?: number;
  listingEvaluationScore?: number;
  companyResearchScore?: number;
  size?: "sm" | "md";
  animate?: boolean;
}

interface ScoreCellProps {
  score?: number;
  size: "sm" | "md";
  animate: boolean;
}

function getScoreBarColor(score: number): {
  bg: string;
  glow: string;
} {
  if (score >= 70) {
    return {
      bg: "bg-emerald-500 dark:bg-emerald-400",
      glow: "group-hover/cell:shadow-[0_0_6px_var(--score-high-glow)]",
    };
  }
  if (score >= 40) {
    return {
      bg: "bg-amber-500 dark:bg-amber-400",
      glow: "group-hover/cell:shadow-[0_0_6px_var(--score-mid-glow)]",
    };
  }
  return {
    bg: "bg-rose-500 dark:bg-rose-400",
    glow: "group-hover/cell:shadow-[0_0_6px_var(--score-low-glow)]",
  };
}

function ScoreCell({ score, size, animate }: ScoreCellProps) {
  const hasScore = score !== undefined;
  const barColors = hasScore ? getScoreBarColor(score) : null;
  const textColor = hasScore
    ? getMatchScoreColor(score)
    : "text-muted-foreground/40";

  return (
    <div className="group/cell flex flex-col items-center">
      {/* Score number */}
      <span
        className={cn(
          "font-mono font-bold tabular-nums transition-colors",
          size === "md" ? "text-sm" : "text-[10px]",
          textColor
        )}
      >
        {hasScore ? score : "—"}
      </span>

      {/* Fill bar track */}
      <div
        className={cn(
          "relative mt-0.5 w-full overflow-hidden rounded-full bg-muted/40",
          size === "md" ? "h-[3px]" : "h-[2px]"
        )}
      >
        {/* Fill bar */}
        {hasScore && (
          <div
            className={cn(
              "absolute inset-y-0 left-0 rounded-full transition-shadow",
              barColors?.bg,
              barColors?.glow,
              animate && "animate-score-fill"
            )}
            style={{ width: `${score}%` }}
          />
        )}
      </div>
    </div>
  );
}

export function ScoreTrio({
  resumeMatchScore,
  listingEvaluationScore,
  companyResearchScore,
  size = "md",
  animate = true,
}: ScoreTrioProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-3",
        size === "md" ? "w-[156px] gap-2" : "w-[108px] gap-1"
      )}
    >
      <ScoreCell score={resumeMatchScore} size={size} animate={animate} />
      <ScoreCell score={listingEvaluationScore} size={size} animate={animate} />
      <ScoreCell score={companyResearchScore} size={size} animate={animate} />
    </div>
  );
}
