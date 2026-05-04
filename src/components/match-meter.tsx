"use client";

import { cn } from "@/lib/utils";

interface MatchMeterProps {
  score: number; // 1-100
  size?: "sm" | "md";
  showLabel?: boolean;
  animate?: boolean;
}

function getScoreColor(score: number): {
  gradient: string;
  text: string;
  glow: string;
} {
  if (score >= 70) {
    return {
      gradient: "from-score-high to-[oklch(0.65_0.2_155)]",
      text: "text-emerald-600 dark:text-emerald-400",
      glow: "group-hover:shadow-[0_0_8px_var(--score-high-glow)]",
    };
  }
  if (score >= 40) {
    return {
      gradient: "from-score-mid to-[oklch(0.7_0.18_85)]",
      text: "text-amber-600 dark:text-amber-400",
      glow: "group-hover:shadow-[0_0_8px_var(--score-mid-glow)]",
    };
  }
  return {
    gradient: "from-score-low to-[oklch(0.6_0.2_15)]",
    text: "text-rose-600 dark:text-rose-400",
    glow: "group-hover:shadow-[0_0_8px_var(--score-low-glow)]",
  };
}

export function MatchMeter({
  score,
  size = "md",
  showLabel = false,
  animate = true,
}: MatchMeterProps) {
  const colors = getScoreColor(score);
  const clampedScore = Math.max(0, Math.min(100, score));
  // Minimum height of 4px for score = 0
  const fillPercent = clampedScore === 0 ? 4 : clampedScore;

  return (
    <div
      className={cn(
        "absolute left-2 top-4 bottom-4 flex flex-col justify-end",
        size === "sm" ? "w-[3px]" : "w-1"
      )}
    >
      {/* Track (background) */}
      <div
        className={cn(
          "absolute inset-0 rounded-full bg-muted/50",
          size === "sm" ? "w-[3px]" : "w-1"
        )}
      />
      {/* Fill (the meter) */}
      <div
        className={cn(
          "relative rounded-full bg-gradient-to-t transition-shadow duration-300",
          colors.gradient,
          colors.glow,
          size === "sm" ? "w-[3px]" : "w-1",
          animate && "animate-meter-fill"
        )}
        style={{
          height: `${fillPercent}%`,
        }}
      />
      {/* Optional label */}
      {showLabel && (
        <span
          className={cn(
            "absolute -right-1 top-0 -translate-y-full font-mono text-xs font-semibold tabular-nums",
            colors.text
          )}
        >
          {score}%
        </span>
      )}
    </div>
  );
}

export function getMatchScoreColor(score: number): string {
  if (score >= 70) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 40) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}
