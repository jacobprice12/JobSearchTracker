"use client";

import { cn } from "@/lib/utils";
import { IconLayoutGrid, IconLayoutList } from "@tabler/icons-react";

export type ViewMode = "grid" | "list";

interface ViewToggleProps {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
  className?: string;
}

export function ViewToggle({ value, onChange, className }: ViewToggleProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full bg-muted/60 p-0.5",
        className
      )}
    >
      <button
        onClick={() => onChange("grid")}
        className={cn(
          "relative flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200",
          value === "grid"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
        aria-label="Grid view"
        aria-pressed={value === "grid"}
      >
        <IconLayoutGrid className="size-4" />
      </button>
      <button
        onClick={() => onChange("list")}
        className={cn(
          "relative flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200",
          value === "list"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
        aria-label="List view"
        aria-pressed={value === "list"}
      >
        <IconLayoutList className="size-4" />
      </button>
    </div>
  );
}
