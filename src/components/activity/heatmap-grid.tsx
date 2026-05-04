"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { type WeekData } from "@/lib/activity-utils";
import { HeatmapCell } from "./heatmap-cell";

interface HeatmapGridProps {
  weeks: WeekData[];
  cellSize?: number;
  cellGap?: number;
  className?: string;
}

const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];

export function HeatmapGrid({
  weeks,
  cellSize = 12,
  cellGap = 3,
  className,
}: HeatmapGridProps) {
  // Memoize day label positions (show every other label for compactness)
  const dayLabelsToShow = useMemo(
    () => [1, 3, 5], // Mon, Wed, Fri
    []
  );

  return (
    <div className={cn("flex gap-1", className)}>
      {/* Day labels column */}
      <div className="flex flex-col pr-2" style={{ gap: cellGap }}>
        {dayLabels.map((label, index) => (
          <div
            key={index}
            className={cn(
              "flex items-center justify-end text-[10px] text-muted-foreground",
              !dayLabelsToShow.includes(index) && "invisible"
            )}
            style={{ height: cellSize }}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Weeks grid */}
      <div className="flex" style={{ gap: cellGap }}>
        {weeks.map((week) => (
          <div key={week.weekIndex} className="flex flex-col" style={{ gap: cellGap }}>
            {/* Pad with empty cells if week doesn't start on Sunday */}
            {Array.from({ length: 7 }).map((_, dayIndex) => {
              const day = week.days.find(
                (d) => d.date.getDay() === dayIndex
              );

              if (!day) {
                return (
                  <div
                    key={dayIndex}
                    style={{ width: cellSize, height: cellSize }}
                    aria-hidden="true"
                  />
                );
              }

              return (
                <HeatmapCell
                  key={dayIndex}
                  day={day}
                  weekIndex={week.weekIndex}
                  dayIndex={dayIndex}
                  cellSize={cellSize}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
