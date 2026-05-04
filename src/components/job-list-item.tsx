"use client";

import type { JobStatus } from "@/components/status-badge";
import { Id } from "../../convex/_generated/dataModel";
import { useRouter } from "next/navigation";
import type { KeyboardEvent } from "react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { IconChevronRight } from "@tabler/icons-react";
import { StarRating } from "@/components/star-rating";
import { StatusIcon } from "@/components/status-icon";
import { TableCell } from "@/components/ui/table";
import { motion } from "framer-motion";

interface JobListItemProps {
  id: Id<"jobs">;
  companyName: string;
  roleTitle: string;
  status: JobStatus;
  createdAt: number;
  interestLevel?: number;
  resumeMatchScore?: number;
  listingEvaluationScore?: number;
  companyResearchScore?: number;
  rowIndex?: number;
  isInitialLoad?: boolean;
}

// Get score text color based on value
function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 60) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

export function JobListItem({
  id,
  companyName,
  roleTitle,
  status,
  createdAt,
  interestLevel,
  resumeMatchScore,
  listingEvaluationScore,
  companyResearchScore,
  rowIndex,
  isInitialLoad,
}: JobListItemProps) {
  const router = useRouter();
  const timeAgo = formatDistanceToNow(new Date(createdAt), { addSuffix: false });
  const compactTimeAgo = timeAgo
    .replace(' days', 'd').replace(' day', 'd')
    .replace(' weeks', 'w').replace(' week', 'w')
    .replace(' months', 'mo').replace(' month', 'mo')
    .replace(' years', 'y').replace(' year', 'y')
    .replace('about ', '').replace('less than ', '<');

  const handleRowClick = () => {
    router.push(`/jobs/${id}`);
  };

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      router.push(`/jobs/${id}`);
    }
  };

  return (
    <motion.tr
      layout
      initial={isInitialLoad ? { opacity: 0, x: -10 } : false}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{
        layout: { type: "spring", stiffness: 500, damping: 35 },
        opacity: { duration: 0.2, delay: isInitialLoad && rowIndex !== undefined ? rowIndex * 0.02 : 0 },
        x: { duration: 0.2, delay: isInitialLoad && rowIndex !== undefined ? rowIndex * 0.02 : 0 },
      }}
      className={cn(
        "group cursor-pointer border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      )}
      onClick={handleRowClick}
      onKeyDown={handleRowKeyDown}
      tabIndex={0}
      role="link"
      aria-label={`${companyName} ${roleTitle}`}
    >
      {/* Status indicator icon */}
      <TableCell className="w-8 px-4">
        <StatusIcon status={status} size="sm" />
      </TableCell>

      {/* Company & Role */}
      <TableCell className="max-w-0">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="shrink-0 font-medium text-foreground">
            {companyName}
          </span>
          <span className="hidden text-muted-foreground sm:inline shrink-0">·</span>
          <span className="hidden truncate text-sm text-muted-foreground sm:inline">
            {roleTitle}
          </span>
        </div>
        <span className="truncate block text-sm text-muted-foreground sm:hidden">
          {roleTitle}
        </span>
      </TableCell>

      {/* Resume Score */}
      <TableCell className="hidden w-18 md:table-cell">
        <span className={cn(
          "text-sm font-mono tabular-nums",
          resumeMatchScore !== undefined
            ? getScoreColor(resumeMatchScore)
            : "text-muted-foreground/40"
        )}>
          {resumeMatchScore ?? "—"}
        </span>
      </TableCell>

      {/* Listing Score */}
      <TableCell className="hidden w-18 md:table-cell">
        <span className={cn(
          "text-sm font-mono tabular-nums",
          listingEvaluationScore !== undefined
            ? getScoreColor(listingEvaluationScore)
            : "text-muted-foreground/40"
        )}>
          {listingEvaluationScore ?? "—"}
        </span>
      </TableCell>

      {/* Company Score */}
      <TableCell className="hidden w-20 md:table-cell">
        <span className={cn(
          "text-sm font-mono tabular-nums",
          companyResearchScore !== undefined
            ? getScoreColor(companyResearchScore)
            : "text-muted-foreground/40"
        )}>
          {companyResearchScore ?? "—"}
        </span>
      </TableCell>

      {/* Interest stars */}
      <TableCell className="hidden w-28 sm:table-cell">
        <StarRating value={interestLevel} size="sm" readonly />
      </TableCell>

      {/* Time added */}
      <TableCell className="hidden w-16 text-right lg:table-cell">
        <span className="text-xs text-muted-foreground/70">{compactTimeAgo}</span>
      </TableCell>

      {/* Chevron */}
      <TableCell className="w-8 px-4 text-right">
        <IconChevronRight className="size-4 text-muted-foreground/40 transition-all duration-200 group-hover:text-muted-foreground group-hover:translate-x-0.5" />
      </TableCell>
    </motion.tr>
  );
}
