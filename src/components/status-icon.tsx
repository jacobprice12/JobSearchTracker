"use client";

import { cn } from "@/lib/utils";
import {
  IconSearch,
  IconSend,
  IconMessageCircle,
  IconCheck,
  IconX,
  IconMinus,
} from "@tabler/icons-react";
import type { JobStatus } from "@/components/status-badge";

export const statusIconConfig: Record<
  JobStatus,
  {
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    label: string;
  }
> = {
  researching: {
    icon: IconSearch,
    color: "text-slate-500 dark:text-slate-400",
    label: "Researching",
  },
  applied: {
    icon: IconSend,
    color: "text-blue-500 dark:text-blue-400",
    label: "Applied",
  },
  interviewing: {
    icon: IconMessageCircle,
    color: "text-amber-500 dark:text-amber-400",
    label: "Interviewing",
  },
  offer: {
    icon: IconCheck,
    color: "text-emerald-500 dark:text-emerald-400",
    label: "Offer",
  },
  rejected: {
    icon: IconX,
    color: "text-red-500 dark:text-red-400",
    label: "Rejected",
  },
  not_pursuing: {
    icon: IconMinus,
    color: "text-violet-500 dark:text-violet-400",
    label: "Not Pursuing",
  },
};

interface StatusIconProps {
  status: JobStatus;
  size?: "xs" | "sm" | "md";
  className?: string;
}

const sizeClasses = {
  xs: "size-3",
  sm: "size-3.5",
  md: "size-4",
};

export function StatusIcon({ status, size = "sm", className }: StatusIconProps) {
  const config = statusIconConfig[status];
  const Icon = config.icon;

  return (
    <Icon
      className={cn(
        sizeClasses[size],
        config.color,
        "transition-transform duration-300",
        className
      )}
    />
  );
}
