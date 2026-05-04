"use client";

import { cn } from "@/lib/utils";
import { type DayActivity, getIntensityLevel } from "@/lib/activity-utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { HeatmapTooltip } from "./heatmap-tooltip";

interface HeatmapCellProps {
  day: DayActivity;
  weekIndex: number;
  dayIndex: number;
  cellSize?: number;
}

const intensityClasses = [
  "bg-transparent border border-border/40", // 0
  "bg-purple-500/25 dark:bg-purple-400/20", // 1-2
  "bg-purple-500/50 dark:bg-purple-400/40", // 3-4
  "bg-purple-500/75 dark:bg-purple-400/60", // 5-7
  "bg-purple-500 dark:bg-purple-400", // 8+
];

export function HeatmapCell({ day, weekIndex, dayIndex, cellSize = 12 }: HeatmapCellProps) {
  const intensity = getIntensityLevel(day.total);
  const hasHighActivity = intensity === 4;

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "transition-all duration-150",
          "hover:scale-125 hover:ring-2 hover:ring-purple-400/50 hover:z-10",
          "focus:outline-none focus:ring-2 focus:ring-purple-400/50 focus:z-10",
          "animate-in fade-in zoom-in-90",
          intensityClasses[intensity],
          hasHighActivity && "ring-2 ring-purple-400/30"
        )}
        style={{
          width: cellSize,
          height: cellSize,
          borderRadius: Math.round(cellSize / 4),
          animationDelay: `${(weekIndex * 7 + dayIndex) * 5}ms`,
          animationFillMode: "backwards",
        }}
        aria-label={`${day.total} activities on ${day.date.toDateString()}`}
      />
      <PopoverContent
        side="top"
        align="center"
        sideOffset={8}
        className="w-64 p-3"
      >
        <HeatmapTooltip day={day} />
      </PopoverContent>
    </Popover>
  );
}
