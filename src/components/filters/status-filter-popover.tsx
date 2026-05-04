"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { IconCheck, IconChevronDown } from "@tabler/icons-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { StatusIcon } from "@/components/status-icon";
import type { JobStatus } from "@/components/status-badge";

export interface StatusOption {
  value: string;
  label: string;
}

export const STATUS_OPTIONS: StatusOption[] = [
  { value: "researching", label: "Researching" },
  { value: "applied", label: "Applied" },
  { value: "interviewing", label: "Interviewing" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
  { value: "not_pursuing", label: "Not Pursuing" },
];

interface StatusFilterPopoverProps {
  value: string[];
  onChange: (value: string[]) => void;
  statusCounts: Record<string, number>;
  className?: string;
}

export function StatusFilterPopover({
  value,
  onChange,
  statusCounts,
  className,
}: StatusFilterPopoverProps) {
  const [open, setOpen] = useState(false);

  const totalCount = statusCounts.all ?? 0;
  const isFiltered = value.length > 0;

  // Calculate combined count for selected statuses
  const currentCount = value.length === 0
    ? totalCount
    : value.reduce((sum, status) => sum + (statusCounts[status] ?? 0), 0);

  // Display label based on selection
  const displayLabel = value.length === 0
    ? "All statuses"
    : value.length === 1
      ? STATUS_OPTIONS.find((opt) => opt.value === value[0])?.label ?? value[0]
      : `${value.length} statuses`;

  const handleSelect = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  const handleClearAll = () => {
    onChange([]);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "inline-flex h-8 items-center gap-2 rounded-full border px-3 text-sm font-medium transition-all duration-200",
          isFiltered
            ? "border-primary/20 bg-primary/5 text-foreground"
            : "border-border/60 bg-background text-foreground hover:border-border hover:bg-accent/50",
          className
        )}
      >
        {value.length === 1 && (
          <StatusIcon
            status={value[0] as JobStatus}
            size="xs"
          />
        )}
        <span>{displayLabel}</span>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {currentCount}
        </span>
        <IconChevronDown
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-64 p-0"
      >
        <div className="px-3 py-2 border-b border-border/60">
          <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Filter by Status
          </span>
        </div>

        <div className="py-1">
          {STATUS_OPTIONS.map((option) => {
            const count = statusCounts[option.value] ?? 0;
            const isSelected = value.includes(option.value);

            return (
              <button
                key={option.value}
                onClick={() => handleSelect(option.value)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2 text-sm transition-colors",
                  "hover:bg-accent hover:text-accent-foreground",
                  isSelected && "bg-accent text-accent-foreground"
                )}
              >
                <StatusIcon
                  status={option.value as JobStatus}
                  size="xs"
                />
                <span className="flex-1 text-left font-medium">{option.label}</span>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {count}
                </span>
                {isSelected && (
                  <IconCheck className="size-4 text-primary" />
                )}
              </button>
            );
          })}
        </div>

        {value.length > 0 && (
          <div className="px-3 py-2 border-t border-border/60">
            <button
              onClick={handleClearAll}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear all
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
