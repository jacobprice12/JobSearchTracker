"use client";

import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";

interface InterestFilterProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

const INTEREST_OPTIONS = [
  { value: "all", label: "Any", stars: "" },
  { value: "5", label: "5 Stars", stars: "\u2605\u2605\u2605\u2605\u2605" },
  { value: "4+", label: "4+ Stars", stars: "\u2605\u2605\u2605\u2605\u2606" },
  { value: "3+", label: "3+ Stars", stars: "\u2605\u2605\u2605\u2606\u2606" },
  { value: "unrated", label: "Unrated", stars: "\u2606\u2606\u2606\u2606\u2606" },
];

function getStarsDisplay(value: string): string {
  if (value === "all") return "\u2605";
  if (value === "5") return "\u2605\u2605\u2605\u2605\u2605";
  if (value === "4+") return "\u2605\u2605\u2605\u2605\u2606";
  if (value === "3+") return "\u2605\u2605\u2605\u2606\u2606";
  if (value === "unrated") return "\u2606";
  return "\u2605";
}

function getTriggerLabel(value: string): string {
  if (value === "all") return "Any";
  if (value === "5") return "5";
  if (value === "4+") return "4+";
  if (value === "3+") return "3+";
  if (value === "unrated") return "None";
  return "Any";
}

export function InterestFilter({ value, onChange, className }: InterestFilterProps) {
  const isFiltered = value !== "all";

  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger
        size="sm"
        className={cn(
          "w-auto gap-1.5 rounded-full border px-3",
          isFiltered
            ? "border-primary/20 bg-primary/5"
            : "border-border/60 bg-background hover:border-border hover:bg-accent/50",
          className
        )}
      >
        <span className="text-amber-500 dark:text-amber-400">
          {getStarsDisplay(value)}
        </span>
        <span className="text-sm font-medium">{getTriggerLabel(value)}</span>
      </SelectTrigger>
      <SelectContent>
        {INTEREST_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <span className="inline-flex items-center gap-2">
              <span className="text-amber-500 dark:text-amber-400 w-[70px]">
                {option.stars || "\u2605"}
              </span>
              <span>{option.label}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
