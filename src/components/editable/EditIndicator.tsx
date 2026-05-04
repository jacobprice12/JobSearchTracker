"use client";

import { Badge } from "@/components/ui/badge";

interface EditIndicatorProps {
  editedAt?: number;
}

export function EditIndicator({ editedAt }: EditIndicatorProps) {
  if (!editedAt) return null;

  return (
    <Badge
      variant="outline"
      className="text-[10px] px-1.5 py-0 h-4 bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-700"
    >
      Edited
    </Badge>
  );
}
