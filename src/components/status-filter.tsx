"use client";

import { cn } from "@/lib/utils";

interface StatusOption {
  value: string;
  label: string;
  dotColor?: string;
}

const STATUS_OPTIONS: StatusOption[] = [
  { value: "all", label: "All" },
  { value: "researching", label: "Researching", dotColor: "bg-slate-400" },
  { value: "applied", label: "Applied", dotColor: "bg-blue-500" },
  { value: "interviewing", label: "Interviewing", dotColor: "bg-amber-500" },
  { value: "offer", label: "Offer", dotColor: "bg-emerald-500" },
  { value: "rejected", label: "Rejected", dotColor: "bg-red-400" },
  { value: "not_pursuing", label: "Not Pursuing", dotColor: "bg-violet-500" },
];

interface StatusFilterProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function StatusFilter({ value, onChange, className }: StatusFilterProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {STATUS_OPTIONS.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-foreground text-background shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
            aria-pressed={isActive}
          >
            {option.dotColor && (
              <span
                className={cn(
                  "size-1.5 rounded-full transition-opacity",
                  option.dotColor,
                  isActive ? "opacity-100" : "opacity-60"
                )}
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export { STATUS_OPTIONS };
export type { StatusOption };
