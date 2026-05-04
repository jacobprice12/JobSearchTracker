"use client";

import { cn } from "@/lib/utils";
import { IconArrowsSort } from "@tabler/icons-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SortBy = "createdAt" | "interestLevel";

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "createdAt", label: "Added" },
  { value: "interestLevel", label: "Interest" },
];

interface SortToggleProps {
  value: SortBy;
  onChange: (value: SortBy) => void;
  className?: string;
}

export function SortToggle({ value, onChange, className }: SortToggleProps) {
  const currentLabel = SORT_OPTIONS.find((opt) => opt.value === value)?.label ?? "Newest";

  return (
    <Select value={value} onValueChange={(v) => v && onChange(v as SortBy)}>
      <SelectTrigger
        size="sm"
        className={cn(
          "w-auto gap-1.5 rounded-full border border-border/60 bg-background px-3 hover:border-border hover:bg-accent/50",
          className
        )}
      >
        <IconArrowsSort className="size-3.5 text-muted-foreground" />
        <SelectValue>{currentLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent align="start">
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
