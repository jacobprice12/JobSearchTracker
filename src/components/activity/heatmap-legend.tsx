"use client";

import { cn } from "@/lib/utils";

interface HeatmapLegendProps {
  className?: string;
}

const intensityClasses = [
  "bg-transparent border border-border/40",
  "bg-purple-500/25 dark:bg-purple-400/20",
  "bg-purple-500/50 dark:bg-purple-400/40",
  "bg-purple-500/75 dark:bg-purple-400/60",
  "bg-purple-500 dark:bg-purple-400",
];

export function HeatmapLegend({ className }: HeatmapLegendProps) {
  return (
    <div className={cn("flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
      <span>Less</span>
      <div className="flex gap-[3px]">
        {intensityClasses.map((cls, index) => (
          <div
            key={index}
            className={cn("size-3 rounded-[3px]", cls)}
            aria-hidden="true"
          />
        ))}
      </div>
      <span>More</span>
    </div>
  );
}
