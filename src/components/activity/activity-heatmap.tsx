"use client";

import { useMemo } from "react";
import { api } from "../../../convex/_generated/api";
import { cn } from "@/lib/utils";
import {
  aggregateByDay,
  calculateStreak,
  getWeeklyTotal,
  generateWeeksArray,
  getEarliestActivity,
  calculateWeeksNeeded,
  getCellSize,
  getCellGap,
} from "@/lib/activity-utils";
import { HeatmapGrid } from "./heatmap-grid";
import { HeatmapLegend } from "./heatmap-legend";
import { StreakBadge } from "./streak-badge";
import { IconTrendingUp } from "@tabler/icons-react";
import { useAppQuery } from "@/hooks/use-app-query";

interface ActivityHeatmapProps {
  className?: string;
}

const WEEKLY_GOAL = 10;

// Responsive max caps
const MAX_WEEKS = {
  mobile: 13,
  tablet: 26,
  desktop: 52,
};

const MIN_WEEKS = 4;

export function ActivityHeatmap({ className }: ActivityHeatmapProps) {
  const data = useAppQuery(api.activity.getActivityData, {});

  // Compute all derived data with dynamic weeks based on activity range
  const {
    streak,
    weeklyTotal,
    weeks,
    mobileWeeks,
    tabletWeeks,
    mobileCellSize,
    mobileCellGap,
    tabletCellSize,
    tabletCellGap,
    desktopCellSize,
    desktopCellGap,
  } = useMemo(() => {
    if (!data) {
      return {
        streak: 0,
        weeklyTotal: 0,
        weeks: [],
        mobileWeeks: [],
        tabletWeeks: [],
        mobileCellSize: 12,
        mobileCellGap: 3,
        tabletCellSize: 12,
        tabletCellGap: 3,
        desktopCellSize: 12,
        desktopCellGap: 3,
      };
    }

    // Calculate dynamic weeks count based on earliest activity
    const earliest = getEarliestActivity(data);
    const desktopWeeksCount = calculateWeeksNeeded(earliest, MIN_WEEKS, MAX_WEEKS.desktop);
    const tabletWeeksCount = Math.min(desktopWeeksCount, MAX_WEEKS.tablet);
    const mobileWeeksCount = Math.min(desktopWeeksCount, MAX_WEEKS.mobile);

    const dayMap = aggregateByDay(data, desktopWeeksCount);
    const streak = calculateStreak(dayMap);
    const weeklyTotal = getWeeklyTotal(dayMap);
    const weeks = generateWeeksArray(dayMap, desktopWeeksCount);

    // Slice for responsive breakpoints
    const mobileWeeks = weeks.slice(-mobileWeeksCount);
    const tabletWeeks = weeks.slice(-tabletWeeksCount);

    // Calculate cell sizes based on actual weeks displayed at each breakpoint
    const mobileCellSize = getCellSize(mobileWeeks.length);
    const mobileCellGap = getCellGap(mobileCellSize);
    const tabletCellSize = getCellSize(tabletWeeks.length);
    const tabletCellGap = getCellGap(tabletCellSize);
    const desktopCellSize = getCellSize(weeks.length);
    const desktopCellGap = getCellGap(desktopCellSize);

    return {
      streak,
      weeklyTotal,
      weeks,
      mobileWeeks,
      tabletWeeks,
      mobileCellSize,
      mobileCellGap,
      tabletCellSize,
      tabletCellGap,
      desktopCellSize,
      desktopCellGap,
    };
  }, [data]);

  // Don't render if no data yet
  if (!data) {
    return (
      <div
        className={cn(
          "rounded-xl border border-border/60 bg-card p-4",
          className
        )}
      >
        <div className="h-[120px] animate-pulse rounded-lg bg-muted/50" />
      </div>
    );
  }

  const weeklyProgress = Math.min((weeklyTotal / WEEKLY_GOAL) * 100, 100);

  return (
    <div
      className={cn(
        "rounded-xl border border-border/60 bg-card p-4",
        className
      )}
    >
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-medium text-foreground">
            Activity
          </h2>
          <StreakBadge streak={streak} />
        </div>

        {/* Weekly progress */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <IconTrendingUp className="size-4" />
            <span>
              <span className="font-mono tabular-nums">{weeklyTotal}</span>
              <span className="text-muted-foreground/60">/{WEEKLY_GOAL}</span>
              <span className="ml-1">this week</span>
            </span>
          </div>
          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400 transition-all duration-500"
              style={{ width: `${weeklyProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Heatmap Grid - Responsive */}
      {/* Negative margin offsets padding so layout is unchanged, but padding provides overflow space for hover scale */}
      <div className="-mx-1 -my-2 overflow-x-auto px-1 py-2">
        {/* Mobile: 13 weeks */}
        <div className="sm:hidden">
          <HeatmapGrid weeks={mobileWeeks} cellSize={mobileCellSize} cellGap={mobileCellGap} />
        </div>

        {/* Tablet: 26 weeks */}
        <div className="hidden sm:block md:hidden">
          <HeatmapGrid weeks={tabletWeeks} cellSize={tabletCellSize} cellGap={tabletCellGap} />
        </div>

        {/* Desktop: 52 weeks */}
        <div className="hidden md:block">
          <HeatmapGrid weeks={weeks} cellSize={desktopCellSize} cellGap={desktopCellGap} />
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-end">
        <HeatmapLegend />
      </div>
    </div>
  );
}
