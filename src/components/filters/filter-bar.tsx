"use client";

import { cn } from "@/lib/utils";
import { IconX } from "@tabler/icons-react";
import { StatusFilterPopover, STATUS_OPTIONS } from "./status-filter-popover";
import { InterestFilter } from "./interest-filter";
import { SortToggle, type SortBy } from "./sort-toggle";
import { CommandSearchTrigger } from "@/components/command-search";

// Default filter: show only active opportunities (exclude rejected and not_pursuing)
export const DEFAULT_STATUS_FILTER = ["researching", "applied", "interviewing", "offer"];

// Helper to check if a filter matches the default
function isDefaultStatusFilter(filter: string[]): boolean {
  if (filter.length !== DEFAULT_STATUS_FILTER.length) return false;
  return DEFAULT_STATUS_FILTER.every((status) => filter.includes(status));
}

interface FilterBarProps {
  statusFilter: string[];
  onStatusChange: (value: string[]) => void;
  interestFilter: string;
  onInterestChange: (value: string) => void;
  sortBy: SortBy;
  onSortChange: (value: SortBy) => void;
  statusCounts: Record<string, number>;
  onSearchClick: () => void;
  className?: string;
}

export function FilterBar({
  statusFilter,
  onStatusChange,
  interestFilter,
  onInterestChange,
  sortBy,
  onSortChange,
  statusCounts,
  onSearchClick,
  className,
}: FilterBarProps) {
  // Filters are "active" (non-default) if status differs from default OR interest is not "all"
  const hasActiveFilters = !isDefaultStatusFilter(statusFilter) || interestFilter !== "all";

  const handleClearAll = () => {
    onStatusChange(DEFAULT_STATUS_FILTER);
    onInterestChange("all");
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <CommandSearchTrigger onClick={onSearchClick} />

      <StatusFilterPopover
        value={statusFilter}
        onChange={onStatusChange}
        statusCounts={statusCounts}
      />

      <InterestFilter
        value={interestFilter}
        onChange={onInterestChange}
      />

      <SortToggle
        value={sortBy}
        onChange={onSortChange}
      />

      {hasActiveFilters && (
        <button
          onClick={handleClearAll}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium",
            "text-muted-foreground hover:text-foreground",
            "bg-muted/40 hover:bg-muted transition-colors"
          )}
        >
          <IconX className="size-3" />
          Clear
        </button>
      )}
    </div>
  );
}

export { STATUS_OPTIONS };
export type { SortBy };
