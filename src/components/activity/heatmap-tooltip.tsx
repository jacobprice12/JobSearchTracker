"use client";

import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  type DayActivity,
  type ActivityType,
  activityConfig,
} from "@/lib/activity-utils";
import {
  IconBriefcase,
  IconSend,
  IconSearch,
  IconChecklist,
  IconFileDescription,
  IconMail,
  IconCalendarEvent,
  IconCheck,
} from "@tabler/icons-react";

const iconMap: Record<ActivityType, React.ComponentType<{ className?: string }>> = {
  jobAdded: IconBriefcase,
  applicationSubmitted: IconSend,
  researchCompleted: IconSearch,
  listingEvaluated: IconChecklist,
  resumeCompared: IconFileDescription,
  coverLetterGenerated: IconMail,
  interviewScheduled: IconCalendarEvent,
  interviewCompleted: IconCheck,
};

interface HeatmapTooltipProps {
  day: DayActivity;
}

export function HeatmapTooltip({ day }: HeatmapTooltipProps) {
  return (
    <div className="space-y-2">
      {/* Date header */}
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium">
          {format(day.date, "EEEE, MMM d")}
        </span>
        <span className="font-mono tabular-nums text-sm text-muted-foreground">
          {day.total} {day.total === 1 ? "activity" : "activities"}
        </span>
      </div>

      {/* Activity breakdown */}
      {day.activities.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {day.activities
            .sort((a, b) => b.count - a.count)
            .map((activity) => {
              const config = activityConfig[activity.type];
              const Icon = iconMap[activity.type];

              return (
                <div
                  key={activity.type}
                  className="flex items-center gap-2 text-sm"
                >
                  <div
                    className={cn(
                      "flex size-5 items-center justify-center rounded",
                      config.color.replace("bg-", "bg-") + "/20"
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-3",
                        config.color.replace("bg-", "text-").replace("-500", "-600"),
                        "dark:" + config.color.replace("bg-", "text-").replace("-500", "-400")
                      )}
                    />
                  </div>
                  <span className="flex-1 text-muted-foreground">
                    {config.label}
                  </span>
                  <span className="font-mono tabular-nums">
                    {activity.count}
                  </span>
                </div>
              );
            })}
        </div>
      )}

      {day.total === 0 && (
        <p className="text-sm text-muted-foreground">No activity</p>
      )}
    </div>
  );
}
