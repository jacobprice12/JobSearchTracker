import { cn } from "@/lib/utils";

type MatchLevel = "strong" | "partial" | "missing";

interface MatchIndicatorProps {
  level: MatchLevel;
  className?: string;
}

const CONFIG = {
  strong: {
    label: "Strong Match",
    shortLabel: "Strong",
    classes:
      "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
  },
  partial: {
    label: "Partial Match",
    shortLabel: "Partial",
    classes:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",
  },
  missing: {
    label: "Gap",
    shortLabel: "Gap",
    classes: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300",
  },
};

export function MatchIndicator({ level, className }: MatchIndicatorProps) {
  const config = CONFIG[level];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        config.classes,
        className
      )}
    >
      {config.shortLabel}
    </span>
  );
}

export function getMatchColor(level: MatchLevel): string {
  switch (level) {
    case "strong":
      return "text-green-600 dark:text-green-400";
    case "partial":
      return "text-yellow-600 dark:text-yellow-400";
    case "missing":
      return "text-red-600 dark:text-red-400";
  }
}

export function getMatchBgColor(level: MatchLevel): string {
  switch (level) {
    case "strong":
      return "bg-green-50 dark:bg-green-950/30";
    case "partial":
      return "bg-yellow-50 dark:bg-yellow-950/30";
    case "missing":
      return "bg-red-50 dark:bg-red-950/30";
  }
}
