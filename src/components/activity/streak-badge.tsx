"use client";

import { cn } from "@/lib/utils";
import { IconFlame } from "@tabler/icons-react";

interface StreakBadgeProps {
  streak: number;
  className?: string;
}

export function StreakBadge({ streak, className }: StreakBadgeProps) {
  const hasStreak = streak > 0;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium transition-all",
        hasStreak
          ? "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
          : "bg-muted/50 text-muted-foreground",
        hasStreak && "animate-pulse-subtle",
        className
      )}
    >
      <IconFlame
        className={cn(
          "size-4",
          hasStreak && "text-amber-500 dark:text-amber-400"
        )}
      />
      <span className="font-mono tabular-nums">{streak}</span>
      <span className="text-xs opacity-70">day{streak !== 1 ? "s" : ""}</span>
    </div>
  );
}
