"use client";

import { api } from "../../convex/_generated/api";
import { cn } from "@/lib/utils";
import { useAppQuery } from "@/hooks/use-app-query";

type SalaryColor = "exceeds" | "close" | "below" | "neutral";

// Default thresholds when settings aren't configured
const DEFAULT_SALARY_MIN = 100000;
const DEFAULT_SALARY_WARNING = 80000;

// Determine salary color based on user's configured thresholds
const getSalaryColor = (
  min?: number,
  max?: number,
  targetMin: number = DEFAULT_SALARY_MIN,
  warningThreshold: number = DEFAULT_SALARY_WARNING
): SalaryColor => {
  if (!min && !max) return "neutral";
  const midpoint = ((min || 0) + (max || min || 0)) / 2;
  if (midpoint >= targetMin) return "exceeds"; // Green - meets or exceeds target
  if (midpoint >= warningThreshold) return "close"; // Yellow - close but below target
  return "below"; // Neutral gray - below warning threshold
};

const salaryColors: Record<SalaryColor, { badge: string }> = {
  exceeds: {
    badge:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  close: {
    badge:
      "bg-amber-500/10 text-amber-600 dark:text-amber-500 border-amber-500/20",
  },
  below: {
    badge: "bg-muted/50 text-muted-foreground border-border/50",
  },
  neutral: {
    badge: "bg-muted/30 text-muted-foreground/60 border-border/30",
  },
};

interface SalaryBadgeProps {
  min?: number;
  max?: number;
  type?: "annual" | "hourly" | "contract";
  equity?: boolean;
  size?: "sm" | "md";
}

export function SalaryBadge({
  min,
  max,
  type = "annual",
  equity,
  size = "sm",
}: SalaryBadgeProps) {
  const settings = useAppQuery(api.settings.get, {});

  // Use user's configured thresholds or defaults
  const targetMin = settings?.salaryMin ?? DEFAULT_SALARY_MIN;
  const warningThreshold = settings?.salaryWarning ?? DEFAULT_SALARY_WARNING;

  const color = getSalaryColor(min, max, targetMin, warningThreshold);
  const config = salaryColors[color];

  const formatSalary = (n: number) => {
    if (type === "hourly") return `$${n}/hr`;
    if (n >= 1000) return `$${Math.round(n / 1000)}K`;
    return `$${n}`;
  };

  const label =
    !min && !max
      ? "Salary TBD"
      : min === max || !max
        ? formatSalary(min!)
        : `${formatSalary(min!)}–${formatSalary(max)}`;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-mono",
        size === "sm" && "px-2 py-0.5 text-[10px]",
        size === "md" && "px-2.5 py-1 text-xs",
        config.badge
      )}
    >
      {label}
      {equity && <span className="text-primary/70">+E</span>}
    </span>
  );
}
