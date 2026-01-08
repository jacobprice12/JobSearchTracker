import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type JobStatus =
  | "researching"
  | "applied"
  | "interviewing"
  | "offer"
  | "rejected";

const statusConfig: Record<
  JobStatus,
  { label: string; className: string }
> = {
  researching: {
    label: "Researching",
    className: "bg-slate-100 text-slate-700 hover:bg-slate-200",
  },
  applied: {
    label: "Applied",
    className: "bg-blue-100 text-blue-700 hover:bg-blue-200",
  },
  interviewing: {
    label: "Interviewing",
    className: "bg-amber-100 text-amber-700 hover:bg-amber-200",
  },
  offer: {
    label: "Offer",
    className: "bg-green-100 text-green-700 hover:bg-green-200",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-100 text-red-700 hover:bg-red-200",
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
