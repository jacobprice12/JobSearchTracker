import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type JobStatus =
  | "researching"
  | "applied"
  | "interviewing"
  | "offer"
  | "rejected"
  | "not_pursuing";

const statusConfig: Record<
  JobStatus,
  { label: string; className: string }
> = {
  researching: {
    label: "Researching",
    className: "bg-slate-100 !text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:!text-slate-300 dark:hover:bg-slate-700",
  },
  applied: {
    label: "Applied",
    className: "bg-blue-100 !text-blue-700 hover:bg-blue-200 dark:bg-blue-900/60 dark:!text-blue-300 dark:hover:bg-blue-800/60",
  },
  interviewing: {
    label: "Interviewing",
    className: "bg-amber-100 !text-amber-700 hover:bg-amber-200 dark:bg-amber-900/60 dark:!text-amber-300 dark:hover:bg-amber-800/60",
  },
  offer: {
    label: "Offer",
    className: "bg-green-100 !text-green-700 hover:bg-green-200 dark:bg-green-900/60 dark:!text-green-300 dark:hover:bg-green-800/60",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-100 !text-red-700 hover:bg-red-200 dark:bg-red-900/60 dark:!text-red-300 dark:hover:bg-red-800/60",
  },
  not_pursuing: {
    label: "Not Pursuing",
    className: "bg-violet-100 !text-violet-700 hover:bg-violet-200 dark:bg-violet-900/60 dark:!text-violet-300 dark:hover:bg-violet-800/60",
  },
};

interface StatusBadgeProps {
  status: JobStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <Badge
      variant="secondary"
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  );
}
