"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { JobStatus } from "@/components/status-badge";
import {
  IconSearch,
  IconSend,
  IconMessageCircle,
  IconCheck,
  IconX,
  IconMinus,
  IconHourglass,
} from "@tabler/icons-react";

// Impure function kept outside component
function getCurrentTimestamp(): number {
  return Date.now();
}

interface Interview {
  _id: string;
  type: string;
  scheduledAt: number;
  completedAt?: number;
}

interface ApplicationTimelineProps {
  createdAt: number;
  status: JobStatus;
  applicationDate?: number;
  interviews: Interview[];
}

// Color and icon mapping for timeline milestones
const milestoneConfig = {
  added: {
    icon: IconSearch,
    color: "text-slate-500 dark:text-slate-400",
  },
  applied: {
    icon: IconSend,
    color: "text-blue-500 dark:text-blue-400",
  },
  interview: {
    icon: IconMessageCircle,
    color: "text-amber-500 dark:text-amber-400",
  },
  interviewPending: {
    icon: IconMessageCircle,
    color: "text-amber-500/50 dark:text-amber-400/50",
  },
  interviewPast: {
    icon: IconMessageCircle,
    color: "text-amber-500 dark:text-amber-400 animate-pulse",
  },
  outcome: {
    offer: {
      icon: IconCheck,
      color: "text-emerald-500 dark:text-emerald-400",
    },
    rejected: {
      icon: IconX,
      color: "text-red-500 dark:text-red-400",
    },
    not_pursuing: {
      icon: IconMinus,
      color: "text-violet-500 dark:text-violet-400",
    },
    pending: {
      icon: IconHourglass,
      color: "text-muted-foreground/50",
    },
  },
};

type Milestone = {
  id: string;
  label: string;
  date?: number;
  sublabel?: string;
  completed: boolean;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  isLast?: boolean;
};

export function ApplicationTimeline({
  createdAt,
  status,
  applicationDate,
  interviews,
}: ApplicationTimelineProps) {
  // Stable timestamp for comparing past interviews
  const [now] = useState(getCurrentTimestamp);

  // Sort interviews by scheduled date
  const sortedInterviews = useMemo(
    () => [...interviews].sort((a, b) => a.scheduledAt - b.scheduledAt),
    [interviews]
  );

  // Determine if we've reached various stages
  const hasApplied = status !== "researching";
  const isTerminal = status === "offer" || status === "rejected" || status === "not_pursuing";

  // Build milestones array
  const milestones = useMemo<Milestone[]>(() => {
    const items: Milestone[] = [];

    // 1. Added milestone (always present)
    items.push({
      id: "added",
      label: "Added",
      date: createdAt,
      completed: true,
      icon: milestoneConfig.added.icon,
      colorClass: milestoneConfig.added.color,
    });

    // 2. Applied milestone
    if (hasApplied || applicationDate) {
      items.push({
        id: "applied",
        label: "Applied",
        date: applicationDate,
        sublabel: !applicationDate ? "Date not set" : undefined,
        completed: hasApplied,
        icon: milestoneConfig.applied.icon,
        colorClass: hasApplied ? milestoneConfig.applied.color : milestoneConfig.outcome.pending.color,
      });
    }

    // 3. Interview milestones
    sortedInterviews.forEach((interview) => {
      const isCompleted = !!interview.completedAt;
      const isPast = interview.scheduledAt < now;

      let config: { icon: typeof IconMessageCircle; color: string };
      if (isCompleted) {
        config = milestoneConfig.interview;
      } else if (isPast) {
        config = milestoneConfig.interviewPast;
      } else {
        config = milestoneConfig.interviewPending;
      }

      items.push({
        id: `interview-${interview._id}`,
        label: interview.type,
        date: interview.scheduledAt,
        sublabel: isCompleted ? "completed" : isPast ? "needs follow-up" : "upcoming",
        completed: isCompleted,
        icon: config.icon,
        colorClass: config.color,
      });
    });

    // 4. Outcome milestone
    const outcomeLabel = isTerminal
      ? status === "offer"
        ? "Offer Received"
        : status === "rejected"
          ? "Rejected"
          : "Not Pursuing"
      : "Outcome";

    const outcomeConfig = isTerminal
      ? milestoneConfig.outcome[status as "offer" | "rejected" | "not_pursuing"]
      : milestoneConfig.outcome.pending;

    items.push({
      id: "outcome",
      label: outcomeLabel,
      sublabel: isTerminal ? undefined : "Pending...",
      completed: isTerminal,
      icon: outcomeConfig.icon,
      colorClass: outcomeConfig.color,
      isLast: true,
    });

    return items;
  }, [createdAt, hasApplied, applicationDate, sortedInterviews, now, status, isTerminal]);

  return (
    <div>
      <h3 className="font-semibold mb-4">Timeline</h3>
      <div className="relative">
        {milestones.map((milestone, idx) => {
          const isLast = idx === milestones.length - 1;
          const nextMilestone = milestones[idx + 1];
          const isNextCompleted = nextMilestone?.completed;

          return (
            <div key={milestone.id} className="relative flex gap-3">
              {/* Timeline track (icon + line) */}
              <div className="flex flex-col items-center">
                {/* Icon */}
                <div className="relative z-10 shrink-0 mt-0.5">
                  <milestone.icon
                    className={cn("size-4", milestone.colorClass)}
                  />
                </div>
                {/* Connecting line */}
                {!isLast && (
                  <div
                    className={cn(
                      "w-px flex-1 min-h-[24px]",
                      milestone.completed && isNextCompleted
                        ? "bg-muted-foreground/30"
                        : "bg-muted-foreground/20 border-l border-dashed border-muted-foreground/30 w-0"
                    )}
                  />
                )}
              </div>

              {/* Content */}
              <div className={cn("pb-4 min-w-0", isLast && "pb-0")}>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium leading-tight">{milestone.label}</span>
                  {milestone.sublabel && (
                    <span className="text-xs text-muted-foreground">
                      ({milestone.sublabel})
                    </span>
                  )}
                </div>
                {milestone.date && (
                  <div className="text-xs text-muted-foreground/70 font-mono tabular-nums mt-0.5">
                    {format(new Date(milestone.date), "MMM d, yyyy")}
                    {milestone.id.startsWith("interview-") && (
                      <span> at {format(new Date(milestone.date), "h:mm a")}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
